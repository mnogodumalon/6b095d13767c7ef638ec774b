/**
 * useDokumentationErgaenzenFlow — the plumbing of the flow « Dokumentation ergänzen », generated from the plan.
 *
 * Writes `dokumentationen`: asks `besuch`, `bezug_dokumentation`, `text`, `eingabeart`, `diktat_geprueft`; sets `art` itself.
 * The hook OWNS: the form(s) with exactly these fields and the plan's required
 * ingredients, one record search per picked field (columns and filter from
 * the plan), and the submit plan with its fixed and derived values. A page
 * that only calls `flow.submit.run()` cannot write a field the plan does not
 * know — there is no way to spell it.
 *
 * YOU decide what a person notices, through the options:
 *   steps     which wizard step asks which field (default: one step per pick,
 *             then one for the typed fields, then "Prüfen" = step 3)
 *   items     how a search hit is displayed per pick (title, subtitle, status …)
 *   initial   prefills for typed fields
 *   messages  the sentence for an empty required field, per field
 *
 *   const flow = useDokumentationErgaenzenFlow({
 *     steps: { bezug_dokumentation: 1, besuch: 2, text: 2, eingabeart: 2, diktat_geprueft: 2 },
 *     items: { bezug_dokumentation: r => ({ id: r.id, title: fieldText(r, 'text') }) },
 *   });
 *   <IntentWizardShell forms={flow.forms} draftKey={flow.draftKey} …>
 *     <EntitySelectStep {...flow.picks.bezug_dokumentation.select} {...flow.pick('bezug_dokumentation')} />
 *     <Bound form={flow.forms.dokumentationen} name="besuch" />
 *     <Bound form={flow.forms.dokumentationen} name="text" />
 *     <Bound form={flow.forms.dokumentationen} name="eingabeart" />
 *     <Bound form={flow.forms.dokumentationen} name="diktat_geprueft" />
 *     <StepNav onNext={() => flow.validateStep(n)} />
 *     {!flow.submit.done && <SummaryStep forms={flow.formList} submit={flow.submit} />}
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
  todayIso, nowIso, isEmptyValue, policyFixedValue, withPickPolicy, usePolicyVersion,  type StepForm, type JourneyRecord, type RefContext, type SelectItemLike, type FormValues, type PlanStep, type SummaryItem,} from '@/lib/journey';
import { servicePort } from '@/services/journeyPort';
import { pickHint, whereSentence, type PickWhere } from '@/lib/journey/policy';
import { labelOf, optionsOf, type EntityKey } from '@/lib/journey/rules';
import { entityLabel, displayNameOf } from '@/lib/journey/rules';

export type DokumentationErgaenzenFieldKey = 'besuch' | 'bezug_dokumentation' | 'diktat_geprueft' | 'eingabeart' | 'text';

export interface DokumentationErgaenzenForms {
  dokumentationen: StepForm<'dokumentationen'>;
}

// Alias so the option generics stay readable.
type Key = DokumentationErgaenzenFieldKey;

export interface DokumentationErgaenzenFlowOptions {
  /** field → wizard step that asks it; drives „Ändern“ links and answer chips. */
  steps?: Partial<Record<Key, number>>;
  initial?: Partial<Record<Key, unknown>>;
  messages?: Partial<Record<Key, string>>;
  /** How a search hit reads — the card's title/subtitle/status per pick. */
  items?: {
    bezug_dokumentation?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
  };
  /** A page-side narrowing per pick, on top of the plan's filter (J-3): the
   *  questions of the picked event, the open ones — `r => fieldRef(r, 'veranstaltung') === eventId`. */
  where?: {
    bezug_dokumentation?: (record: JourneyRecord) => boolean;
  };
}

const DEFAULT_STEPS: Record<string, number> = {"besuch": 2, "bezug_dokumentation": 1, "diktat_geprueft": 2, "eingabeart": 2, "text": 2};
export const DOKUMENTATIONERGAENZEN_REVIEW_STEP = 3;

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

export function useDokumentationErgaenzenFlow(options: DokumentationErgaenzenFlowOptions = {}) {
  const steps = { ...DEFAULT_STEPS, ...(options.steps ?? {}) } as Record<string, number>;
  const dokumentationen = useStepForm('dokumentationen', {
    fields: ["besuch", "bezug_dokumentation", "text", "eingabeart", "diktat_geprueft"],
    steps: only(steps, ["besuch", "bezug_dokumentation", "text", "eingabeart", "diktat_geprueft"]) as Record<string, number>,
    initial: only(options.initial as FormValues | undefined, ["besuch", "bezug_dokumentation", "text", "eingabeart", "diktat_geprueft"]),
    messages: only(options.messages as Record<string, string> | undefined, ["besuch", "bezug_dokumentation", "text", "eingabeart", "diktat_geprueft"]),
  });
  const forms: DokumentationErgaenzenForms = { dokumentationen };
  // the editor of a list is not a record of its own: the review and the success
  // page read the entries (PlanStep.review), never the half-filled editor
  const formList: StepForm[] = [dokumentationen];
  // The owner's rules after the build (intent-policies.json): a fixed value
  // for a field this flow sets itself, a narrower or wider pick — read at
  // render time, so a change works on the running application.
  usePolicyVersion();
  const searches = {
    bezug_dokumentation: useRecordSearch(servicePort, 'dokumentationen', withPickPolicy('bezug_dokumentation', {
      searchFields: ["text"] as never,
      filter: "r.v_art == 'erstfassung'",
      where: (r: JourneyRecord) => ((fieldLookup(r, "art")?.key ?? null) === "erstfassung") && (options.where?.bezug_dokumentation?.(r) ?? true),
      toItem: options.items?.bezug_dokumentation as never,
      claim: 'dokumentationen.bezug_dokumentation',
    })),
  };
  // Whether a pick offers „Neu anlegen“ is the plan's call: off for the record
  // this flow changes, for multi picks, for a catalogue entity and for an
  // entity with its own flow. The page spreads `.select` and writes no `create=`.
  // what the person sees under the search field: the rule that narrows the
  // pick (the owner's, else the plan's) — and the link that changes it
  const hintFor = (key: string, entity: EntityKey, planned: PickWhere | null) => pickHint(key, planned,
    w => whereSentence(w, f => labelOf(entity, f), (f, v) => optionsOf(entity, f).find(o => o.key === String(v))?.label ?? String(v)),
    `#/verwaltung/anwendung?line=intent:dokumentation-ergaenzen:read:${entity}`);
  // a fixed value the flow sets itself, as a review row with the link that changes it
  const setting = (entity: EntityKey, field: string, value: unknown): SummaryItem => ({
    key: `setting:${entity}.${field}`, label: labelOf(entity, field),
    value: optionsOf(entity, field).find(o => o.key === String(value))?.label ?? String(value ?? ''),
    href: `#/verwaltung/anwendung?line=intent:dokumentation-ergaenzen:write:${entity}.${field}`,
  });
  // the numbers a choice is made with: how many `aufgaben` point at each card, per `faellig_bei`
  const [tally_bezug_dokumentation, setTally_bezug_dokumentation] = useState<Record<string, Record<string, number>>>({});
  useEffect(() => {
    let alive = true;
    servicePort.list('aufgaben').then(rows => {
      const out: Record<string, Record<string, number>> = {};
      for (const r of rows) {
        const id = fieldRef(r, 'dokumentation');
        const k = fieldLookup(r, 'faellig_bei')?.key;
        if (!id || !k) continue;
        (out[id] ??= {})[k] = (out[id][k] ?? 0) + 1;
      }
      if (alive) setTally_bezug_dokumentation(out);
    }).catch(() => { /* the cards stay without numbers — the pick itself still works */ });
    return () => { alive = false; };
  }, []);
  const withTally_bezug_dokumentation = <T extends { id: string; stats?: { label: string; value: string | number }[] }>(items: T[]): T[] => items.map(it => ({
    ...it,
    stats: [...optionsOf('aufgaben', 'faellig_bei').slice(0, 3).map(o => ({ label: o.label, value: tally_bezug_dokumentation[it.id]?.[o.key] ?? 0 })), ...(it.stats ?? [])],
  }));
  const picks = {
    bezug_dokumentation: { ...searches.bezug_dokumentation, select: { ...searches.bezug_dokumentation.select, items: withTally_bezug_dokumentation(searches.bezug_dokumentation.select.items), create: false as boolean, hint: hintFor('bezug_dokumentation', 'dokumentationen', {"conditions": [{"field": "art", "op": "eq", "value": "erstfassung"}], "mode": "all"} as PickWhere | null) } },
  };

  const plan: PlanStep[] = [
    {
      key: 'dokumentationen', entity: 'dokumentationen', form: dokumentationen, label: nounOne('dokumentationen', entityLabel('dokumentationen')), primary: true,
      values: (): FormValues => ({
        art: policyFixedValue('dokumentationen', 'art') ?? "ergaenzung",
      }),

      // the review shows what this step sets itself — changeable on „Deine Anwendung“, not here
      settings: () => [setting('dokumentationen', 'art', policyFixedValue('dokumentationen', 'art') ?? "ergaenzung")],
    },
  ];

  const submit = useJourneySubmit(servicePort, plan, { draftKey: 'dokumentation-ergaenzen', onSuccess: (r) => {
    // EF-51: a created or changed parent record keeps its pair of doors in step (made, closed, reopened)
    for (const [k, rec] of Object.entries(r.records)) {
      const ent = plan.find(s => s.key === k)?.entity;
      if (ent && Object.values(DOOR_PARENTS).some(d => d.entity === ent)) void syncDoorsAfterWrite(ent, rec.id, rec.fields);
    }
  } });

  // A typed field the plan prefills from the picked record (`user:from_pick`),
  // still the person's to change: filled once, only while empty (PV-12)
  // a path prefill follows the references one record at a time (J-10)
  const followRefs = async (rec: JourneyRecord, hops: [string, EntityKey][]): Promise<JourneyRecord | null> => {
    let cur: JourneyRecord | null = rec;
    for (const [field, entity] of hops) {
      const id: string | null = cur ? fieldRef(cur, field) : null;
      cur = id ? await servicePort.get(entity, id).catch(() => null) : null;
      if (!cur) return null;
    }
    return cur;
  };
  // a reference lands with its name — the review never shows an id
  const prefillRef = (form: StepForm, field: string, entity: EntityKey, id: string | null) => {
    if (!id) return;
    void servicePort.get(entity, id).then(t => {
      if (t && isEmptyValue(form.get(field))) (form.set as (k: string, v: unknown, l?: string) => void)(field, id, displayNameOf(entity, t.fields) || undefined);
    }).catch(() => undefined);
  };
  const prefillFrom = (pickKey: string, rec: JourneyRecord) => {
    if (pickKey === 'bezug_dokumentation' && isEmptyValue(forms.dokumentationen.get('besuch'))) prefillRef(forms.dokumentationen, 'besuch', 'besuche', fieldRef(rec, 'besuch'));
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
    { const v = linkedParams.get('besuch'); if (v !== null && isEmptyValue(dokumentationen.get('besuch'))) (dokumentationen.set as (k: string, v: unknown) => void)('besuch', coerce(dokumentationen, 'besuch', v)); }
    { const v = linkedParams.get('text'); if (v !== null && isEmptyValue(dokumentationen.get('text'))) (dokumentationen.set as (k: string, v: unknown) => void)('text', coerce(dokumentationen, 'text', v)); }
    { const v = linkedParams.get('eingabeart'); if (v !== null && isEmptyValue(dokumentationen.get('eingabeart'))) (dokumentationen.set as (k: string, v: unknown) => void)('eingabeart', coerce(dokumentationen, 'eingabeart', v)); }
    { const v = linkedParams.get('diktat_geprueft'); if (v !== null && isEmptyValue(dokumentationen.get('diktat_geprueft'))) (dokumentationen.set as (k: string, v: unknown) => void)('diktat_geprueft', coerce(dokumentationen, 'diktat_geprueft', v)); }
    {
      const cur = forms.dokumentationen.get('bezug_dokumentation');
      const fromLink = linkedParams.get('bezug_dokumentation');
      const unnamed = typeof cur === 'string' && cur !== '' && !forms.dokumentationen.labels[cur] ? cur : null;
      const id = fromLink && isEmptyValue(cur) ? fromLink : unnamed;
      if (id) void servicePort.get('dokumentationen', id).then(rec => {
        if (!on || !rec) return;
        picks.bezug_dokumentation.adopt(rec);
        const name = picks.bezug_dokumentation.labelOf(rec.id) ?? rec.id;
        (forms.dokumentationen.set as (k: string, v: unknown, l?: string) => void)('bezug_dokumentation', rec.id, name);
        prefillFrom('bezug_dokumentation', rec);
      }).catch(() => undefined);
    }
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per link
  }, []);

  /** Props for a single-record pick step: {...flow.picks.x.select} {...flow.pick('x')} */
  const pick = (field: DokumentationErgaenzenFieldKey) => {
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
  const pickMany = (field: DokumentationErgaenzenFieldKey) => {
    const owner = formList.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined }>)[field];
    return owner.records(field, id => search?.labelOf(id));
  };
  /** Validate every field the wizard asks in step `n` — for StepNav.onNext. */
  const validateStep = (n: number): boolean =>
    formList.every(f => f.validate(f.keys.filter(k => steps[k] === n)));
  const reset = () => { submit.reset(); formList.forEach(f => f.reset()); };

  return {
    slug: 'dokumentation-ergaenzen' as const,
    draftKey: 'dokumentation-ergaenzen' as const,    entity: 'dokumentationen' as const,
    form: dokumentationen,
    forms, formList, picks, submit, steps,    reviewStep: DOKUMENTATIONERGAENZEN_REVIEW_STEP,
    pick, pickMany, validateStep, reset,    // the door the hook reads through — for what it does not own: availability
    // (useOccupancy(flow.port, …)), a count (useRecordCount(flow.port, …)). A page
    // importing servicePort next to the hook fails gate 3 (fewo 05.10.2026: the
    // gate taught useOccupancy(servicePort, …) and forbade servicePort at once)
    port: servicePort,
  };
}

export type DokumentationErgaenzenFlow = ReturnType<typeof useDokumentationErgaenzenFlow>;
