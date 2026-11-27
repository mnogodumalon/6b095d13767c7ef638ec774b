/**
 * useVorschlaegePruefenFlow — the plumbing of the flow « KI-Vorschläge prüfen », generated from the plan.
 *
 * Changes `aufgaben`: the record to change is picked (`flow.pick('aufgaben')`), the form is prefilled with its values; asks `status`, `titel`, `beschreibung`, `zustaendig`, `faellig_bei`, `faellig_am`.
 * The hook OWNS: the form(s) with exactly these fields and the plan's required
 * ingredients, one record search per picked field (columns and filter from
 * the plan), and the submit plan with its fixed and derived values. A page
 * that only calls `flow.submit.run()` cannot write a field the plan does not
 * know — there is no way to spell it.
 *
 * YOU decide what a person notices, through the options:
 *   steps     which wizard step asks which field (default: one step per pick,
 *             then one for the typed fields, then "Prüfen" = step 4)
 *   items     how a search hit is displayed per pick (title, subtitle, status …)
 *   initial   prefills for typed fields
 *   messages  the sentence for an empty required field, per field
 *
 *   const flow = useVorschlaegePruefenFlow({
 *     steps: { aufgaben: 1, zustaendig: 2, status: 3, titel: 3, beschreibung: 3, faellig_bei: 3, faellig_am: 3 },
 *     items: { zustaendig: r => ({ id: r.id, title: fieldText(r, 'vorname') }) },
 *   });
 *   <IntentWizardShell forms={flow.forms} draftKey={flow.draftKey} …>
 *     <EntitySelectStep {...flow.picks.zustaendig.select} {...flow.pick('zustaendig')} />
 *     // the record this flow changes: <EntitySelectStep {...flow.picks.aufgaben.select} {...flow.pick('aufgaben')} />
 *     <Bound form={flow.forms.aufgaben} name="status" />
 *     <Bound form={flow.forms.aufgaben} name="titel" />
 *     <Bound form={flow.forms.aufgaben} name="beschreibung" />
 *     <Bound form={flow.forms.aufgaben} name="faellig_bei" />
 *     <Bound form={flow.forms.aufgaben} name="faellig_am" />
 *     <StepNav onNext={() => flow.validateStep(n)} />
 *     {!flow.submit.done && <SummaryStep forms={flow.formList} submit={flow.submit} variants={flow.actions} />}
 *     {flow.submit.result && <SuccessStep result={flow.submit.result} forms={flow.formList} submit={flow.submit} undo={flow.undo} />}
 *   </IntentWizardShell>
 */
import { useEffect, useRef, useState } from 'react';
import { readJourneyExtra, writeJourneyExtra } from '@/lib/journey/draft';
import { DOOR_PARENTS, nounOne } from '@/config/plan';
import { syncDoorsAfterWrite } from '@/lib/publicDoors';
import {
  useStepForm, useJourneySubmit, useRecordSearch,
  fieldText, fieldLookup, fieldLookups, fieldNumber, fieldDate, fieldRef,
  todayIso, nowIso, isEmptyValue, policyFixedValue, withPickPolicy, usePolicyVersion, refFilter, combineFilters,  type StepForm, type JourneyRecord, type RefContext, type SelectItemLike, type FormValues, type PlanStep,} from '@/lib/journey';
import { servicePort } from '@/services/journeyPort';
import { requestWizardStep } from '@/lib/journey/useStepForm';
import { reportReadFailure } from '@/lib/journey/readFailures';
import { pickHint, whereSentence, type PickWhere } from '@/lib/journey/policy';
import { labelOf, optionsOf, type EntityKey } from '@/lib/journey/rules';
import { entityLabel } from '@/lib/journey/rules';

export type VorschlaegePruefenFieldKey = 'aufgaben' | 'beschreibung' | 'faellig_am' | 'faellig_bei' | 'status' | 'titel' | 'zustaendig';

export interface VorschlaegePruefenForms {
  aufgaben: StepForm<'aufgaben'>;
}

// Alias so the option generics stay readable.
type Key = VorschlaegePruefenFieldKey;

export interface VorschlaegePruefenFlowOptions {
  /** field → wizard step that asks it; drives „Ändern“ links and answer chips. */
  steps?: Partial<Record<Key, number>>;
  initial?: Partial<Record<Key, unknown>>;
  messages?: Partial<Record<Key, string>>;
  /** How a search hit reads — the card's title/subtitle/status per pick. */
  items?: {
    zustaendig?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
    aufgaben?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
  };
  /** A page-side narrowing per pick, on top of the plan's filter (J-3): the
   *  questions of the picked event, the open ones — `r => fieldRef(r, 'veranstaltung') === eventId`. */
  where?: {
    zustaendig?: (record: JourneyRecord) => boolean;
    aufgaben?: (record: JourneyRecord) => boolean;
  };
}

const DEFAULT_STEPS: Record<string, number> = {"aufgaben": 1, "beschreibung": 3, "faellig_am": 3, "faellig_bei": 3, "status": 3, "titel": 3, "zustaendig": 2};
export const VORSCHLAEGEPRUEFEN_REVIEW_STEP = 4;
// a label of the plan in the page's language
function labelIn(m: Record<string, string>): string {
  const l = (typeof document !== 'undefined' ? document.documentElement.lang : '') || 'de';
  return m[l.slice(0, 2)] ?? m.de ?? Object.values(m)[0] ?? '';
}
// the ways this flow may END (plan: success.actions) — the review shows one
// button per entry, the chosen one sets these values on the primary record
const ACTION_SETS: Record<string, FormValues> = { 'aktivieren': {"status": "aktiviert"}, 'verwerfen': {"status": "verworfen"} };
// the counter-action (plan: undo) — what puts the changed record back
const UNDO_SETS: Record<string, unknown> = {"status": "vorgeschlagen", "zustaendig": null};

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

export function useVorschlaegePruefenFlow(options: VorschlaegePruefenFlowOptions = {}) {
  const steps = { ...DEFAULT_STEPS, ...(options.steps ?? {}) } as Record<string, number>;
  const variantRef = useRef<string | null>(null);   // the end action the person chose (PV-14)
  const [aufgabenTargetId, setAufgabenTargetId] = useState<string | null>(null);
  const aufgaben = useStepForm('aufgaben', {
    fields: ["status", "titel", "beschreibung", "zustaendig", "faellig_bei", "faellig_am"],
    steps: only(steps, ["status", "titel", "beschreibung", "zustaendig", "faellig_bei", "faellig_am"]) as Record<string, number>,
    initial: only(options.initial as FormValues | undefined, ["status", "titel", "beschreibung", "zustaendig", "faellig_bei", "faellig_am"]),
    messages: only(options.messages as Record<string, string> | undefined, ["status", "titel", "beschreibung", "zustaendig", "faellig_bei", "faellig_am"]),
  });
  // the plan's prefills that follow a choice in this form (PV-19): a field the
  // person did not touch takes the value of the chosen option; switching the
  // choice replaces it, a typed text stays
  const aufgabenPrefilled = useRef<Record<string, unknown>>({});
  const aufgabenChoice = JSON.stringify([aufgaben.get('status')]);
  useEffect(() => {
    const rules = [{"field": "faellig_bei", "value": "naechster_besuch", "when_field": "status", "when_value": "aktiviert"}] as Array<{ when_field: string; when_value: string; field: string; value: string }>;
    const keyOf = (v: unknown) => (typeof v === 'object' && v !== null && 'key' in v ? String((v as { key: unknown }).key) : String(v ?? ''));
    for (const r of rules) {
      if (keyOf(aufgaben.get(r.when_field)) !== r.when_value) continue;
      const now = aufgaben.get(r.field);
      if (isEmptyValue(now) || now === aufgabenPrefilled.current[r.field]) {
        (aufgaben.set as (k: string, v: unknown) => void)(r.field, r.value);
        aufgabenPrefilled.current[r.field] = r.value;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when the choice changes
  }, [aufgabenChoice]);
  const forms: VorschlaegePruefenForms = { aufgaben };
  // the editor of a list is not a record of its own: the review and the success
  // page read the entries (PlanStep.review), never the half-filled editor
  const formList: StepForm[] = [aufgaben];
  // The owner's rules after the build (intent-policies.json): a fixed value
  // for a field this flow sets itself, a narrower or wider pick — read at
  // render time, so a change works on the running application.
  usePolicyVersion();
  // a pick that belongs to another pick's record (A9): server filter + its client twin
  const dependsOn = (dep: unknown, field: string) => (typeof dep === 'string' && /^[a-f0-9]{24}$/i.test(dep) ? refFilter(field, dep) : undefined);
  const dependsWhere = (r: JourneyRecord, field: string, dep: unknown) => typeof dep !== 'string' || dep === '' || fieldRef(r, field) === dep;
  const searches = {
    zustaendig: useRecordSearch(servicePort, 'personen', withPickPolicy('zustaendig', {
      searchFields: ["vorname", "nachname"] as never,
      where: options.where?.zustaendig,
      toItem: options.items?.zustaendig as never,
      claim: 'aufgaben.zustaendig',
    })),
    aufgaben: useRecordSearch(servicePort, 'aufgaben', withPickPolicy('aufgaben', {
      searchFields: ["titel", "beschreibung", "textstelle"] as never,
      // only the aufgaben of the zustaendig picked before
      filter: combineFilters("r.v_status == 'vorgeschlagen'", dependsOn(aufgaben.get("zustaendig"), 'zustaendig')),
      where: (r: JourneyRecord) => ((fieldLookup(r, "status")?.key ?? null) === "vorgeschlagen") && dependsWhere(r, 'zustaendig', aufgaben.get("zustaendig")) && (options.where?.aufgaben?.(r) ?? true),
      toItem: options.items?.aufgaben as never,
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
    `#/verwaltung/anwendung?line=intent:vorschlaege-pruefen:read:${entity}`);
  const picks = {
    zustaendig: { ...searches.zustaendig, select: { ...searches.zustaendig.select, create: true as boolean, hint: hintFor('zustaendig', 'personen', null as PickWhere | null) } },
    aufgaben: { ...searches.aufgaben, select: { ...searches.aufgaben.select, create: false as boolean, hint: hintFor('aufgaben', 'aufgaben', {"conditions": [{"field": "status", "op": "eq", "value": "vorgeschlagen"}], "mode": "all"} as PickWhere | null) } },
  };

  const plan: PlanStep[] = [
    {
      key: 'aufgaben', entity: 'aufgaben', form: aufgaben, label: nounOne('aufgaben', entityLabel('aufgaben')), primary: true,
      updates: () => aufgabenTargetId ?? undefined,
      // the review names the record this step changes; "Ändern" leads back to its pick
      target: () => aufgabenTargetId
        ? { key: 'target:aufgaben', label: nounOne('aufgaben', entityLabel('aufgaben')), value: picks.aufgaben.labelOf(aufgabenTargetId) ?? aufgabenTargetId, step: steps.aufgaben }
        : undefined,
      values: (): FormValues => ({
        ...(variantRef.current ? ACTION_SETS[variantRef.current] ?? {} : {}),
      }),
    },
  ];

  const submit = useJourneySubmit(servicePort, plan, { draftKey: 'vorschlaege-pruefen', onSuccess: (r) => {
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
    { const v = linkedParams.get('status'); if (v !== null && isEmptyValue(aufgaben.get('status'))) (aufgaben.set as (k: string, v: unknown) => void)('status', coerce(aufgaben, 'status', v)); }
    { const v = linkedParams.get('titel'); if (v !== null && isEmptyValue(aufgaben.get('titel'))) (aufgaben.set as (k: string, v: unknown) => void)('titel', coerce(aufgaben, 'titel', v)); }
    { const v = linkedParams.get('beschreibung'); if (v !== null && isEmptyValue(aufgaben.get('beschreibung'))) (aufgaben.set as (k: string, v: unknown) => void)('beschreibung', coerce(aufgaben, 'beschreibung', v)); }
    { const v = linkedParams.get('faellig_bei'); if (v !== null && isEmptyValue(aufgaben.get('faellig_bei'))) (aufgaben.set as (k: string, v: unknown) => void)('faellig_bei', coerce(aufgaben, 'faellig_bei', v)); }
    { const v = linkedParams.get('faellig_am'); if (v !== null && isEmptyValue(aufgaben.get('faellig_am'))) (aufgaben.set as (k: string, v: unknown) => void)('faellig_am', coerce(aufgaben, 'faellig_am', v)); }
    {
      const cur = forms.aufgaben.get('zustaendig');
      const fromLink = linkedParams.get('zustaendig');
      const unnamed = typeof cur === 'string' && cur !== '' && !forms.aufgaben.labels[cur] ? cur : null;
      const id = fromLink && isEmptyValue(cur) ? fromLink : unnamed;
      if (id) void servicePort.get('personen', id).then(rec => {
        if (!on || !rec) return;
        picks.zustaendig.adopt(rec);
        const name = picks.zustaendig.labelOf(rec.id) ?? rec.id;
        (forms.aufgaben.set as (k: string, v: unknown, l?: string) => void)('zustaendig', rec.id, name);
        prefillFrom('zustaendig', rec);
      }).catch(() => undefined);
    }
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per link
  }, []);

  /** The record(s) this flow CHANGES: picked through {...flow.picks.<entity>.select} {...flow.pick('<entity>')};
   *  picking prefills the form with the record's current values, and the plan step updates that record. */
  const targets = {
    aufgaben: {
      selectedId: aufgabenTargetId,
      onSelect: (id: string) => {
        setAufgabenTargetId(id);
        const rec = picks.aufgaben.recordOf(id);
        if (rec) aufgaben.reset({ status: fieldLookup(rec, "status")?.key, titel: fieldText(rec, "titel"), beschreibung: fieldText(rec, "beschreibung"), zustaendig: fieldRef(rec, "zustaendig"), faellig_bei: fieldLookup(rec, "faellig_bei")?.key, faellig_am: fieldDate(rec, "faellig_am"), });
        // survives a reload: in the draft's side data, and as `?record=` in the address (J-8)
        writeJourneyExtra('vorschlaege-pruefen', 'target:aufgaben', id);
        mirrorRecordParam(id);
      },
      get record(): JourneyRecord | undefined { return aufgabenTargetId ? picks.aufgaben.recordOf(aufgabenTargetId) : undefined; },
    },
  };
  // Opened for one record — `#/intents/vorschlaege-pruefen?record=<id>`, the dashboard's
  // flowActionFor(): that record is the one to change. Loaded, taken into the
  // pick and selected — when this flow may change it at all (the pick's rule).
  // After a reload the pick comes back the same way: from the address, else
  // from the draft's side data (J-8).
  const [linkedId] = useState(() => new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('record')
    ?? readJourneyExtra<string>('vorschlaege-pruefen', 'target:aufgaben'));
  useEffect(() => {
    if (!linkedId) return;
    let on = true;
    void servicePort.get('aufgaben', linkedId).then(rec => {
      if (!on || !rec || !((r: JourneyRecord) => (fieldLookup(r, "status")?.key ?? null) === "vorgeschlagen")(rec)) return;
      reportReadFailure('vorschlaege-pruefen:linked', null);
      picks.aufgaben.adopt(rec);
      targets.aufgaben.onSelect(rec.id);
      // the link named the record — start after the steps that pick it, without the start screen
      const after = Math.max(...Object.keys(targets).map(k => steps[k] ?? 1)) + 1;
      if (new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('record') === linkedId) requestWizardStep(after);
    }).catch(() => { if (on) reportReadFailure('vorschlaege-pruefen:linked', 'aufgaben'); });
    return () => { on = false; reportReadFailure('vorschlaege-pruefen:linked', null); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per link
  }, [linkedId]);
  /** Props for a single-record pick step: {...flow.picks.x.select} {...flow.pick('x')} */
  const pick = (field: VorschlaegePruefenFieldKey) => {
    if (field in targets) {
      const t = targets[field as keyof typeof targets];
      return { selectedId: t.selectedId, onSelect: t.onSelect };
    }
    const owner = formList.find(f => f.keys.includes(field)) ?? formList[0];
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
  const pickMany = (field: VorschlaegePruefenFieldKey) => {
    const owner = formList.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined }>)[field];
    return owner.records(field, id => search?.labelOf(id));
  };
  /** Validate every field the wizard asks in step `n` — for StepNav.onNext. */
  const validateStep = (n: number): boolean =>
    formList.every(f => f.validate(f.keys.filter(k => steps[k] === n)))    && Object.entries(targets).every(([k, t]) => steps[k] !== n || !!t.selectedId);
  const reset = () => { submit.reset(); formList.forEach(f => f.reset()); setAufgabenTargetId(null); writeJourneyExtra('vorschlaege-pruefen', 'target:aufgaben', null); mirrorRecordParam(null); };

  /** The ways this flow may end — spread as `variants={flow.actions}` onto <SummaryStep> (PV-14). */
  const flowActions = [
    { id: 'aktivieren', label: labelIn({"de": "Aktivieren", "en": "Activate"}), confirm: () => { variantRef.current = 'aktivieren'; return submit.run(); } },
    { id: 'verwerfen', label: labelIn({"de": "Verwerfen", "en": "Discard"}), confirm: () => { variantRef.current = 'verwerfen'; return submit.run(); } },
  ];
  /** The counter-action of the changed record — `undo={flow.undo}` on <SuccessStep> (PV-15). */
  const flowUndo = aufgabenTargetId
    ? { label: labelIn({"de": "Entscheidung zur\u00fccknehmen", "en": "Undo decision"}), run: async () => {
        const id = aufgabenTargetId;
        await servicePort.update('aufgaben', id, UNDO_SETS);
        // the way back is a write like any other: the record's doors follow (a reopened record
        // takes submissions again, EF-58) and the overview re-reads
        if (Object.values(DOOR_PARENTS).some(d => d.entity === 'aufgaben')) await syncDoorsAfterWrite('aufgaben', id, UNDO_SETS);
        window.dispatchEvent(new CustomEvent('assistant:data-changed'));
      } }
    : undefined;
  return {
    slug: 'vorschlaege-pruefen' as const,
    draftKey: 'vorschlaege-pruefen' as const,    actions: flowActions,    undo: flowUndo,    entity: 'aufgaben' as const,
    form: aufgaben,
    forms, formList, picks, submit, steps, targets,    reviewStep: VORSCHLAEGEPRUEFEN_REVIEW_STEP,
    pick, pickMany, validateStep, reset,    // the door the hook reads through — for what it does not own: availability
    // (useOccupancy(flow.port, …)), a count (useRecordCount(flow.port, …)). A page
    // importing servicePort next to the hook fails gate 3 (fewo 05.10.2026: the
    // gate taught useOccupancy(servicePort, …) and forbade servicePort at once)
    port: servicePort,
  };
}

export type VorschlaegePruefenFlow = ReturnType<typeof useVorschlaegePruefenFlow>;
