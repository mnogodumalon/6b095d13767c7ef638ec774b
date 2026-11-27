import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import type { Personen, Qualifikationen, BetreutePersonen, Pflegeplan, Zuordnungen, Besuche, DurchfuehrungDerMassnahmen, Protokoll, Dokumentationen, Aufgaben } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { t } from '@/i18n';

/** Dashboard data + the OPTIMISTIC-WRITE API.
 *
 *  The per-entity setters (`set<Entity>`) are exported for exactly one job:
 *  optimistic updates on drag writes (onEventDrop / onEventResize /
 *  onCardMove). Call the setter FIRST — the bar/card lands instantly — then
 *  fire the PATCH in the background and call `fetchAll()` ONLY in the catch.
 *  Never await the PATCH before updating state (the UI freezes for the full
 *  round-trip on every drag) and never refetch after a successful write.
 *  There is no other mechanism (no `__optimistic`, no `mutate`).
 */
/** Entities this hook can load — the same keys the journey layer uses. */
export type DashboardEntity = 'personen' | 'qualifikationen' | 'betreute_personen' | 'pflegeplan' | 'zuordnungen' | 'besuche' | 'durchfuehrung_der_massnahmen' | 'protokoll' | 'dokumentationen' | 'aufgaben';

/** Silent re-read interval from the plan (generated): visitors or tools add records. */
const LIVE_MS = 0;
/** The lists a tick re-reads — ONE request each; the rest waits for an event or the tab's return. */
const LIVE_ENTITIES: string[] = [];
/** Marks a list the tick skipped: its rows and its forbidden state stay as they are. */
const SKIP = Symbol('skip');

export interface DashboardDataOptions {
  /** Entities this page does NOT need (picked through useRecordSearch instead).
   *  Every flow page mounts this hook on its own route, so without `omit` a
   *  page that searches 3.000 guests server-side would still pull all 3.000
   *  through the side door. */
  omit?: DashboardEntity[];
}

export function useDashboardData(options: DashboardDataOptions = {}) {
  // A string key, not the array: an inline `omit={['gaeste']}` is a new array
  // on every render and would restart the fetch forever.
  const omitKey = (options.omit ?? []).slice().sort().join('|');
  const [personen, setPersonen] = useState<Personen[]>([]);
  const [qualifikationen, setQualifikationen] = useState<Qualifikationen[]>([]);
  const [betreutePersonen, setBetreutePersonen] = useState<BetreutePersonen[]>([]);
  const [pflegeplan, setPflegeplan] = useState<Pflegeplan[]>([]);
  const [zuordnungen, setZuordnungen] = useState<Zuordnungen[]>([]);
  const [besuche, setBesuche] = useState<Besuche[]>([]);
  const [durchfuehrungDerMassnahmen, setDurchfuehrungDerMassnahmen] = useState<DurchfuehrungDerMassnahmen[]>([]);
  const [protokoll, setProtokoll] = useState<Protokoll[]>([]);
  const [dokumentationen, setDokumentationen] = useState<Dokumentationen[]>([]);
  const [aufgaben, setAufgaben] = useState<Aufgaben[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  /** Lists the signed-in user may not read (403 on the platform). They load as
   *  empty and the rest of the page loads normally — one forbidden list used to
   *  empty the whole dashboard (05.10.2026). Hide a block whose list is here. */
  const [forbidden, setForbidden] = useState<DashboardEntity[]>([]);

  // Every list on its own: a 403 is „not yours“, any other failure is an error.
  const forbiddenRef = useRef<DashboardEntity[]>([]);
  const settle = useCallback((settled: PromiseSettledResult<unknown>[]) => {
    const denied: DashboardEntity[] = [];
    let failure: unknown = null;
    // null = this list failed for another reason, or the tick skipped it: its current data stays
    const pick = <T,>(i: number, key: DashboardEntity): T[] | null => {
      const s = settled[i];
      if (s.status === 'fulfilled') return s.value as T[];
      if (s.reason === SKIP) { if (forbiddenRef.current.includes(key)) denied.push(key); return null; }
      if ((s.reason as { status?: number } | null)?.status === 403) { denied.push(key); return []; }
      failure = failure ?? s.reason;
      return null;
    };
    { const rows = pick<Personen>(0, 'personen'); if (rows) setPersonen(rows); }
    { const rows = pick<Qualifikationen>(1, 'qualifikationen'); if (rows) setQualifikationen(rows); }
    { const rows = pick<BetreutePersonen>(2, 'betreute_personen'); if (rows) setBetreutePersonen(rows); }
    { const rows = pick<Pflegeplan>(3, 'pflegeplan'); if (rows) setPflegeplan(rows); }
    { const rows = pick<Zuordnungen>(4, 'zuordnungen'); if (rows) setZuordnungen(rows); }
    { const rows = pick<Besuche>(5, 'besuche'); if (rows) setBesuche(rows); }
    { const rows = pick<DurchfuehrungDerMassnahmen>(6, 'durchfuehrung_der_massnahmen'); if (rows) setDurchfuehrungDerMassnahmen(rows); }
    { const rows = pick<Protokoll>(7, 'protokoll'); if (rows) setProtokoll(rows); }
    { const rows = pick<Dokumentationen>(8, 'dokumentationen'); if (rows) setDokumentationen(rows); }
    { const rows = pick<Aufgaben>(9, 'aufgaben'); if (rows) setAufgaben(rows); }
    forbiddenRef.current = denied;
    setForbidden(prev => (prev.join('|') === denied.join('|') ? prev : denied));
    return failure;
  }, []);

  const fetchAll = useCallback(async () => {
    setError(null);
    const omit = new Set(omitKey ? omitKey.split('|') : []);
    try {
      const failure = settle(await Promise.allSettled([
        omit.has('personen') ? Promise.resolve([] as Personen[]) : LivingAppsService.getPersonen(),
        omit.has('qualifikationen') ? Promise.resolve([] as Qualifikationen[]) : LivingAppsService.getQualifikationen(),
        omit.has('betreute_personen') ? Promise.resolve([] as BetreutePersonen[]) : LivingAppsService.getBetreutePersonen(),
        omit.has('pflegeplan') ? Promise.resolve([] as Pflegeplan[]) : LivingAppsService.getPflegeplan(),
        omit.has('zuordnungen') ? Promise.resolve([] as Zuordnungen[]) : LivingAppsService.getZuordnungen(),
        omit.has('besuche') ? Promise.resolve([] as Besuche[]) : LivingAppsService.getBesuche(),
        omit.has('durchfuehrung_der_massnahmen') ? Promise.resolve([] as DurchfuehrungDerMassnahmen[]) : LivingAppsService.getDurchfuehrungDerMassnahmen(),
        omit.has('protokoll') ? Promise.resolve([] as Protokoll[]) : LivingAppsService.getProtokoll(),
        omit.has('dokumentationen') ? Promise.resolve([] as Dokumentationen[]) : LivingAppsService.getDokumentationen(),
        omit.has('aufgaben') ? Promise.resolve([] as Aufgaben[]) : LivingAppsService.getAufgaben(),
      ]));
      if (failure) throw failure;
    } catch (err) {
      setError(err instanceof Error ? err : new Error(t('data_load_failed')));
    } finally {
      setLoading(false);
    }
  }, [omitKey, settle]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Silent background refresh (no loading state change → no flicker)
  useEffect(() => {
    const omit = new Set(omitKey ? omitKey.split('|') : []);
    async function silentRefresh() {
      try {
        // a failed list keeps its stale data out of the way: settle() only
        // replaces what loaded or was refused
        settle(await Promise.allSettled([
          omit.has('personen') ? Promise.resolve([] as Personen[]) : LivingAppsService.getPersonen(),
          omit.has('qualifikationen') ? Promise.resolve([] as Qualifikationen[]) : LivingAppsService.getQualifikationen(),
          omit.has('betreute_personen') ? Promise.resolve([] as BetreutePersonen[]) : LivingAppsService.getBetreutePersonen(),
          omit.has('pflegeplan') ? Promise.resolve([] as Pflegeplan[]) : LivingAppsService.getPflegeplan(),
          omit.has('zuordnungen') ? Promise.resolve([] as Zuordnungen[]) : LivingAppsService.getZuordnungen(),
          omit.has('besuche') ? Promise.resolve([] as Besuche[]) : LivingAppsService.getBesuche(),
          omit.has('durchfuehrung_der_massnahmen') ? Promise.resolve([] as DurchfuehrungDerMassnahmen[]) : LivingAppsService.getDurchfuehrungDerMassnahmen(),
          omit.has('protokoll') ? Promise.resolve([] as Protokoll[]) : LivingAppsService.getProtokoll(),
          omit.has('dokumentationen') ? Promise.resolve([] as Dokumentationen[]) : LivingAppsService.getDokumentationen(),
          omit.has('aufgaben') ? Promise.resolve([] as Aufgaben[]) : LivingAppsService.getAufgaben(),
        ]));
      } catch {
        // silently ignore — stale data is better than no data
      }
    }
    function handleRefresh() { void silentRefresh(); }
    // assistant:data-changed comes from the assistant (<la-klar-assistant>)
    // after every mutation. The element additionally fires the legacy
    // dashboard-refresh event for OLD deployed bundles — do NOT subscribe to
    // both here, or every mutation fetches twice.
    window.addEventListener('assistant:data-changed', handleRefresh);
    // Records that arrive without the team (a visitor on a public page, a
    // tool) show up by themselves: a silent re-read every LIVE_MS while the
    // tab is visible, once on return (S-1/W-19, acceptance 4 — the moderation
    // saw new contributions only after a reload). 0 = events only.
    // the tick: only LIVE_ENTITIES, one request each
    const only = new Set(LIVE_ENTITIES);
    async function tick() {
      try {
        settle(await Promise.allSettled([
          !only.has('personen') ? Promise.reject(SKIP) : omit.has('personen') ? Promise.resolve([] as Personen[]) : LivingAppsService.getPersonen(),
          !only.has('qualifikationen') ? Promise.reject(SKIP) : omit.has('qualifikationen') ? Promise.resolve([] as Qualifikationen[]) : LivingAppsService.getQualifikationen(),
          !only.has('betreute_personen') ? Promise.reject(SKIP) : omit.has('betreute_personen') ? Promise.resolve([] as BetreutePersonen[]) : LivingAppsService.getBetreutePersonen(),
          !only.has('pflegeplan') ? Promise.reject(SKIP) : omit.has('pflegeplan') ? Promise.resolve([] as Pflegeplan[]) : LivingAppsService.getPflegeplan(),
          !only.has('zuordnungen') ? Promise.reject(SKIP) : omit.has('zuordnungen') ? Promise.resolve([] as Zuordnungen[]) : LivingAppsService.getZuordnungen(),
          !only.has('besuche') ? Promise.reject(SKIP) : omit.has('besuche') ? Promise.resolve([] as Besuche[]) : LivingAppsService.getBesuche(),
          !only.has('durchfuehrung_der_massnahmen') ? Promise.reject(SKIP) : omit.has('durchfuehrung_der_massnahmen') ? Promise.resolve([] as DurchfuehrungDerMassnahmen[]) : LivingAppsService.getDurchfuehrungDerMassnahmen(),
          !only.has('protokoll') ? Promise.reject(SKIP) : omit.has('protokoll') ? Promise.resolve([] as Protokoll[]) : LivingAppsService.getProtokoll(),
          !only.has('dokumentationen') ? Promise.reject(SKIP) : omit.has('dokumentationen') ? Promise.resolve([] as Dokumentationen[]) : LivingAppsService.getDokumentationen(),
          !only.has('aufgaben') ? Promise.reject(SKIP) : omit.has('aufgaben') ? Promise.resolve([] as Aufgaben[]) : LivingAppsService.getAufgaben(),
        ]));
      } catch {
        // silently ignore — stale data is better than no data
      }
    }
    const timer = LIVE_MS > 0 && only.size > 0 ? window.setInterval(() => { if (!document.hidden) void tick(); }, LIVE_MS) : null;
    const onVisible = () => { if (!document.hidden && LIVE_MS > 0) void silentRefresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('assistant:data-changed', handleRefresh);
      if (timer !== null) window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [omitKey, settle]);

  const personenMap = useMemo(() => {
    const m = new Map<string, Personen>();
    personen.forEach(r => m.set(r.record_id, r));
    return m;
  }, [personen]);

  const betreutePersonenMap = useMemo(() => {
    const m = new Map<string, BetreutePersonen>();
    betreutePersonen.forEach(r => m.set(r.record_id, r));
    return m;
  }, [betreutePersonen]);

  const pflegeplanMap = useMemo(() => {
    const m = new Map<string, Pflegeplan>();
    pflegeplan.forEach(r => m.set(r.record_id, r));
    return m;
  }, [pflegeplan]);

  const besucheMap = useMemo(() => {
    const m = new Map<string, Besuche>();
    besuche.forEach(r => m.set(r.record_id, r));
    return m;
  }, [besuche]);

  const dokumentationenMap = useMemo(() => {
    const m = new Map<string, Dokumentationen>();
    dokumentationen.forEach(r => m.set(r.record_id, r));
    return m;
  }, [dokumentationen]);

  return { personen, setPersonen, qualifikationen, setQualifikationen, betreutePersonen, setBetreutePersonen, pflegeplan, setPflegeplan, zuordnungen, setZuordnungen, besuche, setBesuche, durchfuehrungDerMassnahmen, setDurchfuehrungDerMassnahmen, protokoll, setProtokoll, dokumentationen, setDokumentationen, aufgaben, setAufgaben, loading, error, fetchAll, forbidden, personenMap, betreutePersonenMap, pflegeplanMap, besucheMap, dokumentationenMap };
}

/** The hook's return — the `data` prop of DashboardOverview in the Ready-Wrapper form. */
export type DashboardData = ReturnType<typeof useDashboardData>;