/**
 * The INTERNAL door of the journey port — authenticated, via LivingAppsService.
 * GENERATED: one lister and one creator per entity. Do not edit.
 *
 *   import { servicePort } from '@/services/journeyPort';
 *
 * Intent pages hand this to `useJourneySubmit` and to shared step blocks. It
 * exposes only list · create · ref — the public subset — so a step written
 * against it also runs on a public page. Undo, edit and delete stay on the
 * page itself (LivingAppsService), never inside a shared step.
 */
import { LivingAppsService, createRecordUrl, type RecordQuery } from '@/services/livingAppsService';
import { toWirePayload, type InternalJourneyPort, type JourneyRecord } from '@/lib/journey/port';
import { buildSearchFilter, byIdFilter, combineFilters } from '@/lib/journey/search';
import type { EntityKey } from '@/lib/journey/rules';

type RawRecord = { record_id: string; fields: Record<string, unknown>; createdat?: string | null };
type RawMutation = { record_id: string; fields?: Record<string, unknown>; created_at?: string | null };

const listers: Record<EntityKey, () => Promise<RawRecord[]>> = {
  'personen': () => LivingAppsService.getPersonen() as Promise<RawRecord[]>,
  'qualifikationen': () => LivingAppsService.getQualifikationen() as Promise<RawRecord[]>,
  'betreute_personen': () => LivingAppsService.getBetreutePersonen() as Promise<RawRecord[]>,
  'pflegeplan': () => LivingAppsService.getPflegeplan() as Promise<RawRecord[]>,
  'zuordnungen': () => LivingAppsService.getZuordnungen() as Promise<RawRecord[]>,
  'besuche': () => LivingAppsService.getBesuche() as Promise<RawRecord[]>,
  'durchfuehrung_der_massnahmen': () => LivingAppsService.getDurchfuehrungDerMassnahmen() as Promise<RawRecord[]>,
  'protokoll': () => LivingAppsService.getProtokoll() as Promise<RawRecord[]>,
  'dokumentationen': () => LivingAppsService.getDokumentationen() as Promise<RawRecord[]>,
  'aufgaben': () => LivingAppsService.getAufgaben() as Promise<RawRecord[]>,
};

/** The query/count half — the REST parameters the plain listers never send. */
const queriers: Record<EntityKey, (q: RecordQuery) => Promise<RawRecord[]>> = {
  'personen': q => LivingAppsService.queryPersonen(q) as Promise<RawRecord[]>,
  'qualifikationen': q => LivingAppsService.queryQualifikationen(q) as Promise<RawRecord[]>,
  'betreute_personen': q => LivingAppsService.queryBetreutePersonen(q) as Promise<RawRecord[]>,
  'pflegeplan': q => LivingAppsService.queryPflegeplan(q) as Promise<RawRecord[]>,
  'zuordnungen': q => LivingAppsService.queryZuordnungen(q) as Promise<RawRecord[]>,
  'besuche': q => LivingAppsService.queryBesuche(q) as Promise<RawRecord[]>,
  'durchfuehrung_der_massnahmen': q => LivingAppsService.queryDurchfuehrungDerMassnahmen(q) as Promise<RawRecord[]>,
  'protokoll': q => LivingAppsService.queryProtokoll(q) as Promise<RawRecord[]>,
  'dokumentationen': q => LivingAppsService.queryDokumentationen(q) as Promise<RawRecord[]>,
  'aufgaben': q => LivingAppsService.queryAufgaben(q) as Promise<RawRecord[]>,
};

const counters: Record<EntityKey, (filter?: string, signal?: AbortSignal) => Promise<number>> = {
  'personen': (filter, signal) => LivingAppsService.countPersonen(filter, signal),
  'qualifikationen': (filter, signal) => LivingAppsService.countQualifikationen(filter, signal),
  'betreute_personen': (filter, signal) => LivingAppsService.countBetreutePersonen(filter, signal),
  'pflegeplan': (filter, signal) => LivingAppsService.countPflegeplan(filter, signal),
  'zuordnungen': (filter, signal) => LivingAppsService.countZuordnungen(filter, signal),
  'besuche': (filter, signal) => LivingAppsService.countBesuche(filter, signal),
  'durchfuehrung_der_massnahmen': (filter, signal) => LivingAppsService.countDurchfuehrungDerMassnahmen(filter, signal),
  'protokoll': (filter, signal) => LivingAppsService.countProtokoll(filter, signal),
  'dokumentationen': (filter, signal) => LivingAppsService.countDokumentationen(filter, signal),
  'aufgaben': (filter, signal) => LivingAppsService.countAufgaben(filter, signal),
};

const creators: Record<EntityKey, (fields: Record<string, unknown>) => Promise<RawMutation>> = {
  'personen': fields => LivingAppsService.createPersonenEntry(fields as never),
  'qualifikationen': fields => LivingAppsService.createQualifikationenEntry(fields as never),
  'betreute_personen': fields => LivingAppsService.createBetreutePersonenEntry(fields as never),
  'pflegeplan': fields => LivingAppsService.createPflegeplanEntry(fields as never),
  'zuordnungen': fields => LivingAppsService.createZuordnungenEntry(fields as never),
  'besuche': fields => LivingAppsService.createBesucheEntry(fields as never),
  'durchfuehrung_der_massnahmen': fields => LivingAppsService.createDurchfuehrungDerMassnahmenEntry(fields as never),
  'protokoll': fields => LivingAppsService.createProtokollEntry(fields as never),
  'dokumentationen': fields => LivingAppsService.createDokumentationenEntry(fields as never),
  'aufgaben': fields => LivingAppsService.createAufgabenEntry(fields as never),
};

const updaters: Record<EntityKey, (id: string, fields: Record<string, unknown>) => Promise<RawMutation>> = {
  'personen': (id, fields) => LivingAppsService.updatePersonenEntry(id, fields as never),
  'qualifikationen': (id, fields) => LivingAppsService.updateQualifikationenEntry(id, fields as never),
  'betreute_personen': (id, fields) => LivingAppsService.updateBetreutePersonenEntry(id, fields as never),
  'pflegeplan': (id, fields) => LivingAppsService.updatePflegeplanEntry(id, fields as never),
  'zuordnungen': (id, fields) => LivingAppsService.updateZuordnungenEntry(id, fields as never),
  'besuche': (id, fields) => LivingAppsService.updateBesucheEntry(id, fields as never),
  'durchfuehrung_der_massnahmen': (id, fields) => LivingAppsService.updateDurchfuehrungDerMassnahmenEntry(id, fields as never),
  'protokoll': (id, fields) => LivingAppsService.updateProtokollEntry(id, fields as never),
  'dokumentationen': (id, fields) => LivingAppsService.updateDokumentationenEntry(id, fields as never),
  'aufgaben': (id, fields) => LivingAppsService.updateAufgabenEntry(id, fields as never),
};

function toJourneyRecord(r: RawRecord): JourneyRecord {
  return { id: r.record_id, fields: r.fields ?? {}, createdAt: r.createdat ?? null };
}

export const servicePort: InternalJourneyPort = {
  door: 'internal',
  async list(entity, opts) {
    // Only a bare list(entity) (or an empty options object) takes the historic
    // load-everything path. ANY explicit option — `limit` included — goes to the
    // server: useRecordSearch's first page of a big entity must not pull the
    // whole table (live 2026-09-02: all 263 employees travelled for a limit-50
    // first page because `limit` alone did not count as a query).
    const usesQuery = !!opts && (opts.search !== undefined || opts.offset !== undefined
      || opts.orderby !== undefined || opts.fields !== undefined || opts.signal !== undefined
      || opts.limit !== undefined || opts.filter !== undefined);
    if (!usesQuery) {
      const rows = await listers[entity]();
      const limited = opts?.limit ? rows.slice(0, opts.limit) : rows;
      return limited.map(toJourneyRecord);
    }
    const filter = combineFilters(opts.filter, opts.search ? buildSearchFilter(opts.search.query, opts.search.fields) : undefined);
    const rows = await queriers[entity]({
      filter, orderby: opts.orderby, limit: opts.limit, offset: opts.offset, fields: opts.fields, signal: opts.signal,
    });
    return rows.map(toJourneyRecord);
  },
  async count(entity, opts) {
    const filter = combineFilters(opts?.filter, opts?.search ? buildSearchFilter(opts.search.query, opts.search.fields) : undefined);
    return counters[entity](filter, opts?.signal);
  },
  async get(entity, id) {
    // One query on the server, not the whole table: `r.id` is the vSQL name
    // of the record id (a live page wrote `r.record_id` and got a 400).
    const rows = await queriers[entity]({ filter: byIdFilter(id), limit: 1 });
    return rows[0] ? toJourneyRecord(rows[0]) : null;
  },
  async create(entity, values) {
    const r = await creators[entity](toWirePayload(entity, values, servicePort));
    return { id: r.record_id, fields: r.fields ?? {}, createdAt: r.created_at ?? null };
  },
  // The same payload rules as create — plain ids in, references shaped here.
  async update(entity, id, values) {
    const r = await updaters[entity](id, toWirePayload(entity, values, servicePort));
    return { id: r.record_id || id, fields: r.fields ?? {}, createdAt: r.created_at ?? null };
  },
  ref: (appId, recordId) => createRecordUrl(appId, recordId),
};
