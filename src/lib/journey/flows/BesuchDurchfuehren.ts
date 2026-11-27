/**
 * useBesuchDurchfuehrenFlow — the plumbing of the flow « Besuch durchführen », generated from the plan.
 *
 * Writes `besuche`: asks `betreute_person`, `betreuungsperson`, `auswahlart`; sets `beginn` itself.
Writes `durchfuehrung_der_massnahmen` SEVERAL times — one record per entry of `flow.lists.durchfuehrung_der_massnahmen`; the form is the editor of one entry: asks `massnahme`, `status`, `grund`; sets `zeitpunkt` itself; links `besuch` ← the created `besuche`.
Changes `besuche` (only when the person fills it): the record to change is picked (`flow.pick('besuche2')`), the form is prefilled with its values; ; sets `ende` itself.
 * The hook OWNS: the form(s) with exactly these fields and the plan's required
 * ingredients, one record search per picked field (columns and filter from
 * the plan), and the submit plan with its fixed and derived values. A page
 * that only calls `flow.submit.run()` cannot write a field the plan does not
 * know — there is no way to spell it.
 *
 * YOU decide what a person notices, through the options:
 *   steps     which wizard step asks which field (default: one step per pick,
 *             then one for the typed fields, then "Prüfen" = step 7)
 *   items     how a search hit is displayed per pick (title, subtitle, status …)
 *   initial   prefills for typed fields
 *   messages  the sentence for an empty required field, per field
 *
 *   Lists (several records of one entity per run): `flow.lists.<key>` holds the
 *   entries — `add()` validates the editor form and takes its values as one more
 *   record, `remove(id)`, `edit(id)` (back into the editor), `entries`, `count`.
 *   Render the editor's fields INSIDE <ListEntries list={flow.lists.<key>}> (the
 *   block adds „Hinzufügen“ and the entry list); „Weiter“ on that step takes a
 *   filled editor as one more entry and needs at least one entry.
 *
 *   const flow = useBesuchDurchfuehrenFlow({
 *     steps: { besuche2: 1, betreute_person: 2, betreuungsperson: 3, massnahme: 4, auswahlart: 5, status: 6, grund: 6 },
 *     items: { betreute_person: r => ({ id: r.id, title: fieldText(r, 'vorname') }) },
 *   });
 *   <IntentWizardShell forms={flow.forms} draftKey={flow.draftKey} …>
 *     <EntitySelectStep {...flow.picks.betreute_person.select} {...flow.pick('betreute_person')} />
 *     <EntitySelectStep {...flow.picks.betreuungsperson.select} {...flow.pick('betreuungsperson')} />
 *     <EntitySelectStep {...flow.picks.massnahme.select} {...flow.pick('massnahme')} />
 *     // the record this flow changes: <EntitySelectStep {...flow.picks.besuche2.select} {...flow.pick('besuche2')} />
 *     <Bound form={flow.forms.besuche} name="auswahlart" />
 *     <ListEntries list={flow.lists.durchfuehrung_der_massnahmen}><Bound form={flow.forms.durchfuehrung_der_massnahmen} name="status" /><Bound form={flow.forms.durchfuehrung_der_massnahmen} name="grund" /></ListEntries>
 *     <StepNav onNext={() => flow.validateStep(n)} />
 *     {!flow.submit.done && <SummaryStep forms={flow.formList} submit={flow.submit} variants={flow.actions} />}
 *     {flow.submit.result && <SuccessStep result={flow.submit.result} forms={flow.formList} submit={flow.submit} />}
 *   </IntentWizardShell>
 */
import { useEffect, useRef, useState } from 'react';
import { readJourneyExtra, writeJourneyExtra } from '@/lib/journey/draft';
import { DOOR_PARENTS, nounOne } from '@/config/plan';
import { syncDoorsAfterWrite } from '@/lib/publicDoors';
import {
  useStepForm, useJourneySubmit, useRecordSearch,
  fieldText, fieldLookup, fieldLookups, fieldNumber, fieldDate, fieldRef,
  todayIso, nowIso, isEmptyValue, policyFixedValue, withPickPolicy, usePolicyVersion, refFilter, combineFilters,  type StepForm, type JourneyRecord, type RefContext, type SelectItemLike, type FormValues, type PlanStep, type SummaryItem,} from '@/lib/journey';
import { servicePort } from '@/services/journeyPort';
import { requestWizardStep } from '@/lib/journey/useStepForm';
import { reportReadFailure } from '@/lib/journey/readFailures';
import { pickHint, whereSentence, type PickWhere } from '@/lib/journey/policy';
import { labelOf, optionsOf, type EntityKey } from '@/lib/journey/rules';
import { entityLabel } from '@/lib/journey/rules';

export type BesuchDurchfuehrenFieldKey = 'auswahlart' | 'besuche2' | 'betreute_person' | 'betreuungsperson' | 'grund' | 'massnahme' | 'status';

export interface BesuchDurchfuehrenForms {
  besuche: StepForm<'besuche'>;
  durchfuehrung_der_massnahmen: StepForm<'durchfuehrung_der_massnahmen'>;
  besuche2: StepForm<'besuche'>;
}

// Alias so the option generics stay readable.
type Key = BesuchDurchfuehrenFieldKey;

export interface BesuchDurchfuehrenFlowOptions {
  /** field → wizard step that asks it; drives „Ändern“ links and answer chips. */
  steps?: Partial<Record<Key, number>>;
  initial?: Partial<Record<Key, unknown>>;
  messages?: Partial<Record<Key, string>>;
  /** How a search hit reads — the card's title/subtitle/status per pick. */
  items?: {
    betreute_person?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
    betreuungsperson?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
    massnahme?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
    besuche2?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
  };
  /** A page-side narrowing per pick, on top of the plan's filter (J-3): the
   *  questions of the picked event, the open ones — `r => fieldRef(r, 'veranstaltung') === eventId`. */
  where?: {
    betreute_person?: (record: JourneyRecord) => boolean;
    betreuungsperson?: (record: JourneyRecord) => boolean;
    massnahme?: (record: JourneyRecord) => boolean;
    besuche2?: (record: JourneyRecord) => boolean;
  };
}

/** One entry of a list the flow creates several records from (`flow.lists.<key>`). */
export interface ListEntry { id: string; values: FormValues; labels: Record<string, string>; rows: SummaryItem[] }

const DEFAULT_STEPS: Record<string, number> = {"auswahlart": 5, "besuche2": 1, "betreute_person": 2, "betreuungsperson": 3, "grund": 6, "massnahme": 4, "status": 6};
export const BESUCHDURCHFUEHREN_REVIEW_STEP = 7;
// a label of the plan in the page's language
function labelIn(m: Record<string, string>): string {
  const l = (typeof document !== 'undefined' ? document.documentElement.lang : '') || 'de';
  return m[l.slice(0, 2)] ?? m.de ?? Object.values(m)[0] ?? '';
}
// the ways this flow may END (plan: success.actions) — the review shows one
// button per entry, the chosen one sets these values on the primary record
const ACTION_SETS: Record<string, FormValues> = { 'besuch-beenden': {}, 'speichern-und-dokumentieren': {} };

function fromPick<T>(pick: { recordOf(id: string): JourneyRecord | undefined }, form: StepForm, field: string, read: (r: JourneyRecord) => T): T | undefined {
  const id = form.get(field);
  const rec = typeof id === 'string' && id ? pick.recordOf(id) : undefined;
  return rec ? read(rec) : undefined;
}
// local calendar day — the ISO-string of a Date is UTC and flips the date in the evening (J-7)
function isoDaysFromToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Returns T, not Partial<T>: a Record's index signature is already "maybe
// absent", and Partial<Record<string, string>> does not assign to the
// Record<string, string> useStepForm wants (tsc, live 23.09.2026 — eight
// errors, one per hook, caught only in the sandbox build).
function only<T extends Record<string, unknown>>(obj: T | undefined, keys: string[]): T | undefined {
  if (!obj) return undefined;
  const out: Record<string, unknown> = {};
  for (const k of keys) if (k in obj) out[k] = obj[k];
  return out as T;
}

function hasValues(form: StepForm): boolean {
  return form.keys.some(k => !isEmptyValue(form.values[k]));
}
// The picked record as `?record=<id>` in the address — a reload or a shared
// address opens the flow on the same record (J-8). replaceState: no navigation.
function mirrorRecordParam(id: string | null): void {
  try {
    const [base, query = ''] = window.location.hash.split('?');
    const q = new URLSearchParams(query);
    if (id) q.set('record', id); else q.delete('record');
    const qs = q.toString();
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${base}${qs ? `?${qs}` : ''}`);
  } catch {
    /* ignore */
  }
}

export function useBesuchDurchfuehrenFlow(options: BesuchDurchfuehrenFlowOptions = {}) {
  const steps = { ...DEFAULT_STEPS, ...(options.steps ?? {}) } as Record<string, number>;
  const variantRef = useRef<string | null>(null);   // the end action the person chose (PV-14)
  const [besuche2TargetId, setBesuche2TargetId] = useState<string | null>(null);
  const besuche = useStepForm('besuche', {
    fields: ["betreute_person", "betreuungsperson", "auswahlart"],
    steps: only(steps, ["betreute_person", "betreuungsperson", "auswahlart"]) as Record<string, number>,
    initial: only(options.initial as FormValues | undefined, ["betreute_person", "betreuungsperson", "auswahlart"]),
    messages: only(options.messages as Record<string, string> | undefined, ["betreute_person", "betreuungsperson", "auswahlart"]),
  });
  const durchfuehrung_der_massnahmen = useStepForm('durchfuehrung_der_massnahmen', {
    fields: ["massnahme", "status", "grund"],
    steps: only(steps, ["massnahme", "status", "grund"]) as Record<string, number>,
    initial: only(options.initial as FormValues | undefined, ["massnahme", "status", "grund"]),
    messages: only(options.messages as Record<string, string> | undefined, ["massnahme", "status", "grund"]),
  });
  const besuche2 = useStepForm('besuche', {
    fields: [],
    steps: only(steps, []) as Record<string, number>,
    initial: only(options.initial as FormValues | undefined, []),
    messages: only(options.messages as Record<string, string> | undefined, []),
  });
  const [durchfuehrung_der_massnahmenEntries, setDurchfuehrungDerMassnahmenEntries] = useState<ListEntry[]>(() => readJourneyExtra<ListEntry[]>('besuch-durchfuehren', 'list:durchfuehrung_der_massnahmen') ?? []);
  useEffect(() => { writeJourneyExtra('besuch-durchfuehren', 'list:durchfuehrung_der_massnahmen', durchfuehrung_der_massnahmenEntries.length ? durchfuehrung_der_massnahmenEntries : null); }, [durchfuehrung_der_massnahmenEntries]);
  const forms: BesuchDurchfuehrenForms = { besuche, durchfuehrung_der_massnahmen, besuche2 };
  // the editor of a list is not a record of its own: the review and the success
  // page read the entries (PlanStep.review), never the half-filled editor
  const formList: StepForm[] = [besuche, besuche2];
  const allForms: StepForm[] = [besuche, durchfuehrung_der_massnahmen, besuche2];
  // The owner's rules after the build (intent-policies.json): a fixed value
  // for a field this flow sets itself, a narrower or wider pick — read at
  // render time, so a change works on the running application.
  usePolicyVersion();
  // a pick that belongs to another pick's record (A9): server filter + its client twin
  const dependsOn = (dep: unknown, field: string) => (typeof dep === 'string' && /^[a-f0-9]{24}$/i.test(dep) ? refFilter(field, dep) : undefined);
  const dependsWhere = (r: JourneyRecord, field: string, dep: unknown) => typeof dep !== 'string' || dep === '' || fieldRef(r, field) === dep;
  const searches = {
    betreute_person: useRecordSearch(servicePort, 'betreute_personen', withPickPolicy('betreute_person', {
      searchFields: ["vorname", "nachname", "allergien", "zugangshinweise"] as never,
      where: options.where?.betreute_person,
      toItem: options.items?.betreute_person as never,
      claim: 'besuche.betreute_person',
    })),
    betreuungsperson: useRecordSearch(servicePort, 'personen', withPickPolicy('betreuungsperson', {
      searchFields: ["vorname", "nachname"] as never,
      where: options.where?.betreuungsperson,
      toItem: options.items?.betreuungsperson as never,
      claim: 'besuche.betreuungsperson',
    })),
    massnahme: useRecordSearch(servicePort, 'pflegeplan', withPickPolicy('massnahme', {
      searchFields: ["massnahme", "beschreibung", "uhrzeit"] as never,
      // only the pflegeplan of the betreute_person picked before
      filter: combineFilters("r.v_gueltig_bis >= today()", dependsOn(besuche.get("betreute_person"), 'betreute_person')),
      where: (r: JourneyRecord) => ((fieldDate(r, "gueltig_bis") ?? '') >= isoDaysFromToday(0)) && dependsWhere(r, 'betreute_person', besuche.get("betreute_person")) && (options.where?.massnahme?.(r) ?? true),
      toItem: options.items?.massnahme as never,
      claim: 'durchfuehrung_der_massnahmen.massnahme',
    })),
    besuche2: useRecordSearch(servicePort, 'besuche', withPickPolicy('besuche2', {
      searchFields: [] as never,
      // only the besuche of the betreute_person picked before
      filter: combineFilters(undefined, dependsOn(besuche.get("betreute_person"), 'betreute_person')),
      where: (r: JourneyRecord) => (true) && dependsWhere(r, 'betreute_person', besuche.get("betreute_person")) && (options.where?.besuche2?.(r) ?? true),
      toItem: options.items?.besuche2 as never,
      includeTaken: true,
    })),
  };
  // Whether a pick offers „Neu anlegen“ is the plan's call: off for the record
  // this flow changes, for multi picks, for a catalogue entity and for an
  // entity with its own flow. The page spreads `.select` and writes no `create=`.
  // what the person sees under the search field: the rule that narrows the
  // pick (the owner's, else the plan's) — and the link that changes it
  const hintFor = (key: string, entity: EntityKey, planned: PickWhere | null) => pickHint(key, planned,
    w => whereSentence(w, f => labelOf(entity, f), (f, v) => optionsOf(entity, f).find(o => o.key === String(v))?.label ?? String(v)),
    `#/verwaltung/anwendung?line=intent:besuch-durchfuehren:read:${entity}`);
  const picks = {
    betreute_person: { ...searches.betreute_person, select: { ...searches.betreute_person.select, create: true as boolean, hint: hintFor('betreute_person', 'betreute_personen', null as PickWhere | null) } },
    betreuungsperson: { ...searches.betreuungsperson, select: { ...searches.betreuungsperson.select, create: true as boolean, hint: hintFor('betreuungsperson', 'personen', null as PickWhere | null) } },
    massnahme: { ...searches.massnahme, select: { ...searches.massnahme.select, create: true as boolean, hint: hintFor('massnahme', 'pflegeplan', {"conditions": [{"field": "gueltig_bis", "op": "gte", "value": {"rel": "today"}}], "mode": "all"} as PickWhere | null) } },
    besuche2: { ...searches.besuche2, select: { ...searches.besuche2.select, create: false as boolean, hint: hintFor('besuche2', 'besuche', null as PickWhere | null) } },
  };

  const besuche2Filled = hasValues(besuche2);
  // Lists — several records of one entity in one run („ein paar Termine“): the
  // editor form takes one entry at a time, `add()` validates it and puts it on
  // the list, the plan creates one record per entry (02.11.2026: the wish said
  // several, the flow made exactly one and nobody reported the difference)
  const lists = {
    durchfuehrung_der_massnahmen: {
      entries: durchfuehrung_der_massnahmenEntries,
      count: durchfuehrung_der_massnahmenEntries.length,
      label: nounOne('durchfuehrung_der_massnahmen', entityLabel('durchfuehrung_der_massnahmen')),
      /** Validates the editor and takes its values as one more `durchfuehrung_der_massnahmen`; false when a required field is empty. */
      add: (): boolean => {
        if (!durchfuehrung_der_massnahmen.validate()) return false;
        const rows = durchfuehrung_der_massnahmen.summary().filter(r => r.value !== '—');
        const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        // the snapshot is taken HERE, never inside the updater: React may run the updater in the
        // next render, after reset() below emptied the editor — and payload() reads the latest
        // values (EF-38), so every entry arrived without its dates (EF-41, Doodle KB 5)
        const values = durchfuehrung_der_massnahmen.payload();
        const labels = { ...durchfuehrung_der_massnahmen.labels };
        setDurchfuehrungDerMassnahmenEntries(list => [...list, { id, values, labels, rows }]);
        durchfuehrung_der_massnahmen.reset();
        return true;
      },
      remove: (id: string) => setDurchfuehrungDerMassnahmenEntries(list => list.filter(e => e.id !== id)),
      /** Takes an entry back into the editor to change it. */
      edit: (id: string) => {
        const e = durchfuehrung_der_massnahmenEntries.find(x => x.id === id);
        if (!e) return;
        setDurchfuehrungDerMassnahmenEntries(list => list.filter(x => x.id !== id));
        durchfuehrung_der_massnahmen.reset(e.values, e.labels);
      },
    },
  };
  const plan: PlanStep[] = [
    {
      key: 'besuche', entity: 'besuche', form: besuche, label: nounOne('besuche', entityLabel('besuche')), primary: true,
      values: (): FormValues => ({
        beginn: policyFixedValue('besuche', 'beginn') ?? nowIso(),
        ...(variantRef.current ? ACTION_SETS[variantRef.current] ?? {} : {}),
      }),
    },
    ...durchfuehrung_der_massnahmenEntries.map((entry, i) => ({
      key: `durchfuehrung_der_massnahmen:${entry.id}`, entity: 'durchfuehrung_der_massnahmen', label: `${nounOne('durchfuehrung_der_massnahmen', entityLabel('durchfuehrung_der_massnahmen'))} ${i + 1}`,
      needs: ['besuche'],
      link: { besuch: 'besuche' },
      values: (): FormValues => ({
        ...entry.values,
        zeitpunkt: policyFixedValue('durchfuehrung_der_massnahmen', 'zeitpunkt') ?? nowIso(),
      }),
      // the review lists every entry („1. Termin: …“); „Ändern“ leads back to the list's step
      review: () => entry.rows.map(r => ({ ...r, key: `durchfuehrung_der_massnahmen:${entry.id}:${r.key}`, label: `${i + 1}. ${r.label}`, step: steps[r.key] })),
    } as PlanStep)),
    ...(besuche2Filled ? [{
      key: 'besuche2', entity: 'besuche', form: besuche2, label: nounOne('besuche', entityLabel('besuche')),
      updates: () => besuche2TargetId ?? undefined,
      // the review names the record this step changes; "Ändern" leads back to its pick
      target: () => besuche2TargetId
        ? { key: 'target:besuche2', label: nounOne('besuche', entityLabel('besuche')), value: picks.besuche2.labelOf(besuche2TargetId) ?? besuche2TargetId, step: steps.besuche2 }
        : undefined,
      values: (): FormValues => ({
        ende: policyFixedValue('besuche', 'ende') ?? nowIso(),
      }),
    } as PlanStep] : []),
  ];

  const submit = useJourneySubmit(servicePort, plan, { draftKey: 'besuch-durchfuehren', onSuccess: (r) => {
    // EF-51: a created or changed parent record keeps its pair of doors in step (made, closed, reopened)
    for (const [k, rec] of Object.entries(r.records)) {
      const ent = plan.find(s => s.key === k)?.entity;
      if (ent && Object.values(DOOR_PARENTS).some(d => d.entity === ent)) void syncDoorsAfterWrite(ent, rec.id, rec.fields);
    }
  } });

  // A typed field the plan prefills from the picked record (`user:from_pick`),
  // still the person's to change: filled once, only while empty (PV-12)
  const prefillFrom = (pickKey: string, rec: JourneyRecord) => {
    void pickKey; void rec;
  };

  // Opened with `?<field>=<value>` for a field this flow asks — a dashboard
  // link that pre-picks the event, a form that hands the question on (J-2):
  // a typed field takes the value while it is empty (a draft wins), a pick
  // loads the record, takes it into the pick and selects it WITH its name.
  // `initial` with a bare record id gets its name the same way.
  const [linkedParams] = useState(() => new URLSearchParams(window.location.hash.split('?')[1] ?? ''));
  useEffect(() => {
    let on = true;
    const coerce = (form: StepForm, key: string, raw: string): unknown => {
      const kind = form.rules[key]?.kind;
      if (kind === 'number') { const n = Number(raw); return Number.isFinite(n) ? n : raw; }
      if (kind === 'bool') return raw === 'true' || raw === '1' || raw === 'ja';
      return raw;
    };
    { const v = linkedParams.get('auswahlart'); if (v !== null && isEmptyValue(besuche.get('auswahlart'))) (besuche.set as (k: string, v: unknown) => void)('auswahlart', coerce(besuche, 'auswahlart', v)); }
    {
      const cur = forms.besuche.get('betreute_person');
      const fromLink = linkedParams.get('betreute_person');
      const unnamed = typeof cur === 'string' && cur !== '' && !forms.besuche.labels[cur] ? cur : null;
      const id = fromLink && isEmptyValue(cur) ? fromLink : unnamed;
      if (id) void servicePort.get('betreute_personen', id).then(rec => {
        if (!on || !rec) return;
        picks.betreute_person.adopt(rec);
        const name = picks.betreute_person.labelOf(rec.id) ?? rec.id;
        (forms.besuche.set as (k: string, v: unknown, l?: string) => void)('betreute_person', rec.id, name);
        prefillFrom('betreute_person', rec);
      }).catch(() => undefined);
    }
    {
      const cur = forms.besuche.get('betreuungsperson');
      const fromLink = linkedParams.get('betreuungsperson');
      const unnamed = typeof cur === 'string' && cur !== '' && !forms.besuche.labels[cur] ? cur : null;
      const id = fromLink && isEmptyValue(cur) ? fromLink : unnamed;
      if (id) void servicePort.get('personen', id).then(rec => {
        if (!on || !rec) return;
        picks.betreuungsperson.adopt(rec);
        const name = picks.betreuungsperson.labelOf(rec.id) ?? rec.id;
        (forms.besuche.set as (k: string, v: unknown, l?: string) => void)('betreuungsperson', rec.id, name);
        prefillFrom('betreuungsperson', rec);
      }).catch(() => undefined);
    }
    {
      const cur = forms.durchfuehrung_der_massnahmen.get('massnahme');
      const fromLink = linkedParams.get('massnahme');
      const unnamed = typeof cur === 'string' && cur !== '' && !forms.durchfuehrung_der_massnahmen.labels[cur] ? cur : null;
      const id = fromLink && isEmptyValue(cur) ? fromLink : unnamed;
      if (id) void servicePort.get('pflegeplan', id).then(rec => {
        if (!on || !rec) return;
        picks.massnahme.adopt(rec);
        const name = picks.massnahme.labelOf(rec.id) ?? rec.id;
        (forms.durchfuehrung_der_massnahmen.set as (k: string, v: unknown, l?: string) => void)('massnahme', rec.id, name);
        prefillFrom('massnahme', rec);
      }).catch(() => undefined);
    }
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per link
  }, []);

  /** The record(s) this flow CHANGES: picked through {...flow.picks.<entity>.select} {...flow.pick('<entity>')};
   *  picking prefills the form with the record's current values, and the plan step updates that record. */
  const targets = {
    besuche2: {
      selectedId: besuche2TargetId,
      onSelect: (id: string) => {
        setBesuche2TargetId(id);
        const rec = picks.besuche2.recordOf(id);
        if (rec) besuche2.reset({ });
        // survives a reload: in the draft's side data, and as `?record=` in the address (J-8)
        writeJourneyExtra('besuch-durchfuehren', 'target:besuche2', id);
        mirrorRecordParam(id);
      },
      get record(): JourneyRecord | undefined { return besuche2TargetId ? picks.besuche2.recordOf(besuche2TargetId) : undefined; },
    },
  };
  // Opened for one record — `#/intents/besuch-durchfuehren?record=<id>`, the dashboard's
  // flowActionFor(): that record is the one to change. Loaded, taken into the
  // pick and selected — when this flow may change it at all (the pick's rule).
  // After a reload the pick comes back the same way: from the address, else
  // from the draft's side data (J-8).
  const [linkedId] = useState(() => new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('record')
    ?? readJourneyExtra<string>('besuch-durchfuehren', 'target:besuche2'));
  useEffect(() => {
    if (!linkedId) return;
    let on = true;
    void servicePort.get('besuche', linkedId).then(rec => {
      if (!on || !rec) return;
      reportReadFailure('besuch-durchfuehren:linked', null);
      picks.besuche2.adopt(rec);
      targets.besuche2.onSelect(rec.id);
      // the link named the record — start after the steps that pick it, without the start screen
      const after = Math.max(...Object.keys(targets).map(k => steps[k] ?? 1)) + 1;
      if (new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('record') === linkedId) requestWizardStep(after);
    }).catch(() => { if (on) reportReadFailure('besuch-durchfuehren:linked', 'besuche'); });
    return () => { on = false; reportReadFailure('besuch-durchfuehren:linked', null); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per link
  }, [linkedId]);
  /** Props for a single-record pick step: {...flow.picks.x.select} {...flow.pick('x')} */
  const pick = (field: BesuchDurchfuehrenFieldKey) => {
    if (field in targets) {
      const t = targets[field as keyof typeof targets];
      return { selectedId: t.selectedId, onSelect: t.onSelect };
    }
    const owner = allForms.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined; recordOf?(id: string): JourneyRecord | undefined }>)[field];
    return {
      selectedId: (typeof owner.get(field) === 'string' ? (owner.get(field) as string) : null) || null,
      // `field as never` collapsed the conditional SetArgs<E, never> to never and
      // no argument was assignable any more (tsc, live 23.09.2026); widen `set`
      // itself instead — the label stays a required third argument.
      onSelect: (id: string) => {
        (owner.set as (k: string, v: unknown, l?: string) => void)(field, id, search?.labelOf(id));
        const rec = search?.recordOf?.(id);
        if (rec) prefillFrom(field, rec);
      },
    };
  };
  /** Props for a multi-record pick step: {...flow.picks.x.select} {...flow.pickMany('x')} */
  const pickMany = (field: BesuchDurchfuehrenFieldKey) => {
    const owner = allForms.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined }>)[field];
    return owner.records(field, id => search?.labelOf(id));
  };
  /** Validate every field the wizard asks in step `n` — for StepNav.onNext. */
  const validateStep = (n: number): boolean =>
    formList.every(f => f.validate(f.keys.filter(k => steps[k] === n)))    // the list's step: a filled editor is taken as one more entry; at least one entry is needed
    && (steps['massnahme'] !== n || (hasValues(durchfuehrung_der_massnahmen) ? lists.durchfuehrung_der_massnahmen.add() : durchfuehrung_der_massnahmenEntries.length > 0 || durchfuehrung_der_massnahmen.validate()))    && Object.entries(targets).every(([k, t]) => steps[k] !== n || !!t.selectedId);
  const reset = () => { submit.reset(); formList.forEach(f => f.reset()); durchfuehrung_der_massnahmen.reset(); setDurchfuehrungDerMassnahmenEntries([]); setBesuche2TargetId(null); writeJourneyExtra('besuch-durchfuehren', 'target:besuche2', null); mirrorRecordParam(null); };

  /** The ways this flow may end — spread as `variants={flow.actions}` onto <SummaryStep> (PV-14). */
  const flowActions = [
    { id: 'besuch-beenden', label: labelIn({"de": "Besuch beenden", "en": "End visit"}), confirm: () => { variantRef.current = 'besuch-beenden'; return submit.run(); } },
    { id: 'speichern-und-dokumentieren', label: labelIn({"de": "Speichern und Dokumentation starten", "en": "Save and start documentation"}), confirm: () => { variantRef.current = 'speichern-und-dokumentieren'; return submit.run(); } },
  ];
  return {
    slug: 'besuch-durchfuehren' as const,
    draftKey: 'besuch-durchfuehren' as const,    actions: flowActions,    entity: 'besuche' as const,
    form: besuche,
    forms, formList, picks, submit, steps, targets, lists,    reviewStep: BESUCHDURCHFUEHREN_REVIEW_STEP,
    pick, pickMany, validateStep, reset,    // the door the hook reads through — for what it does not own: availability
    // (useOccupancy(flow.port, …)), a count (useRecordCount(flow.port, …)). A page
    // importing servicePort next to the hook fails gate 3 (fewo 05.10.2026: the
    // gate taught useOccupancy(servicePort, …) and forbade servicePort at once)
    port: servicePort,
  };
}

export type BesuchDurchfuehrenFlow = ReturnType<typeof useBesuchDurchfuehrenFlow>;
