/**
 * EntityCrud — pre-generated CRUD + overlay plumbing for the dashboard.
 * Compose it; NEVER re-roll dialog state, submit handlers, an overlay stack
 * or a RecordOverlayHost in the page — this file owns all of it.
 *
 * API at a glance:
 *   const data = useDashboardData();
 *   const crud = useEntityCrud(data, {
 *     // optional — the ONE semantic slot on the overlay: the record's next
 *     // workflow step. Return undefined for types without one.
 *     footer: (top) => top.type === 'personen'
 *       ? { label: …, onClick: () => … }
 *       : undefined,
 *   });
 *
 *   `top.type` is the SAME camelCase key as `crud.<entity>` — one spelling
 *   per entity, everywhere in this API.
 *   …
 *   crud.personen.openCreate({ …defaults })   // create dialog, prefilled — defaults are
 *                                       // shape-tolerant: bare lookup keys / record ids are fine
 *   crud.personen.openEdit(record)            // edit dialog (recordId + defaults wired)
 *   crud.personen.openDetail(record)          // record overlay — pass the RAW record,
 *                                       // enrichment is resolved inside
 *   crud.overlay                         // RecordOverlayStack<OverlayItem> for drills:
 *                                       // push / pop / replace / close
 *   crud.enriched.personen              // the display-ready array for EVERY entity —
 *                                       // Enriched* where relations exist, the raw array
 *                                       // otherwise. Reuse these; never call enrich*()
 *                                       // in the page, and never guess which entity has
 *                                       // one: they all do.
 *   {crud.surfaces}                      // render ONCE at the end of the page JSX:
 *                                       // all entity dialogs + the overlay host
 *
 * Built in (do NOT re-implement): optimistic update + Rückgängig counter-write
 * on edit, fetchAll-on-error, edit-from-overlay, and per-entity overlay bodies
 * (RecordHeader + <{Entity}Details> with every relation reachable and the
 * contextual "+" prefilled; list-field back-references additionally get a
 * "choose existing" picker that links an EXISTING record — built in, do not
 * re-roll). Drag writes (onEventDrop/onCardMove) stay YOURS:
 * optimistic setter first, PATCH in background, undoToast with counter-write.
 *
 * Overlay content per entity (the host renders these — you never compose
 * Details blocks yourself):
 *   personen: systemrolle, strasse, hausnummer, plz, ort, telefon, email, aktiv, …  ·  ← qualifikationen (list + contextual +) · ← betreute_personen (list + contextual +) · ← betreute_personen (list + contextual +) · ← zuordnungen (list + contextual +) · ← zuordnungen (list + contextual +) · ← besuche (list + contextual +) · ← protokoll (list + contextual +) · ← aufgaben (list + contextual +)
 *   qualifikationen: person, bezeichnung, nachweis, ausgestellt_am, gueltig_bis  ·  → personen
 *   betreute_personen: vorname, nachname, geburtsdatum, strasse, hausnummer, plz, ort, standort, …  ·  → personen · ← pflegeplan (list + contextual +) · ← zuordnungen (list + contextual +) · ← besuche (list + contextual +) · ← protokoll (list + contextual +) · ← aufgaben (list + contextual +)
 *   pflegeplan: betreute_person, massnahme, beschreibung, erforderliche_qualifikation, haeufigkeit, wochentage, uhrzeit, gueltig_von, …  ·  → betreute_personen · ← durchfuehrung_der_massnahmen (list + contextual +)
 *   zuordnungen: betreute_person, betreuungsperson, art, gueltig_ab, gueltig_bis, beauftragt_von, hinweis  ·  → betreute_personen · → personen
 *   besuche: betreute_person, betreuungsperson, beginn, ende, auswahlart  ·  → betreute_personen · → personen · ← durchfuehrung_der_massnahmen (list + contextual +) · ← dokumentationen (list + contextual +)
 *   durchfuehrung_der_massnahmen: besuch, massnahme, status, grund, zeitpunkt  ·  → besuche · → pflegeplan
 *   protokoll: ereignisart, person, betreute_person, beschreibung  ·  → personen · → betreute_personen
 *   dokumentationen: besuch, art, text, eingabeart, diktat_geprueft, analyse_status, bezug_dokumentation  ·  → besuche · → dokumentationen · ← aufgaben (list + contextual +)
 *   aufgaben: betreute_person, aufgabenart, titel, beschreibung, textstelle, status, zustaendig, faellig_bei, …  ·  → betreute_personen · → personen · → dokumentationen
 */
import { useState, useMemo, type ReactNode } from 'react';
import type { Personen, Qualifikationen, BetreutePersonen, Pflegeplan, Zuordnungen, Besuche, DurchfuehrungDerMassnahmen, Protokoll, Dokumentationen, Aufgaben } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { enrichQualifikationen, enrichBetreutePersonen, enrichPflegeplan, enrichZuordnungen, enrichBesuche, enrichDurchfuehrungDerMassnahmen, enrichProtokoll, enrichDokumentationen, enrichAufgaben } from '@/lib/enrich';
import type { EnrichedQualifikationen, EnrichedBetreutePersonen, EnrichedPflegeplan, EnrichedZuordnungen, EnrichedBesuche, EnrichedDurchfuehrungDerMassnahmen, EnrichedProtokoll, EnrichedDokumentationen, EnrichedAufgaben } from '@/types/enriched';
import { useDashboardData } from '@/hooks/useDashboardData';
import {
  useRecordOverlayStack, RecordOverlayHost, RecordHeader,
  type RecordOverlayStack,
} from '@/components/widgets/RecordView';
import { PersonenDialog, type PersonenDialogDefaults } from '@/components/dialogs/PersonenDialog';
import { PersonenDetails } from '@/components/details/PersonenDetails';
import { QualifikationenDialog, type QualifikationenDialogDefaults } from '@/components/dialogs/QualifikationenDialog';
import { QualifikationenDetails } from '@/components/details/QualifikationenDetails';
import { BetreutePersonenDialog, type BetreutePersonenDialogDefaults } from '@/components/dialogs/BetreutePersonenDialog';
import { BetreutePersonenDetails } from '@/components/details/BetreutePersonenDetails';
import { PflegeplanDialog, type PflegeplanDialogDefaults } from '@/components/dialogs/PflegeplanDialog';
import { PflegeplanDetails } from '@/components/details/PflegeplanDetails';
import { ZuordnungenDialog, type ZuordnungenDialogDefaults } from '@/components/dialogs/ZuordnungenDialog';
import { ZuordnungenDetails } from '@/components/details/ZuordnungenDetails';
import { BesucheDialog, type BesucheDialogDefaults } from '@/components/dialogs/BesucheDialog';
import { BesucheDetails } from '@/components/details/BesucheDetails';
import { DurchfuehrungDerMassnahmenDialog, type DurchfuehrungDerMassnahmenDialogDefaults } from '@/components/dialogs/DurchfuehrungDerMassnahmenDialog';
import { DurchfuehrungDerMassnahmenDetails } from '@/components/details/DurchfuehrungDerMassnahmenDetails';
import { ProtokollDialog, type ProtokollDialogDefaults } from '@/components/dialogs/ProtokollDialog';
import { ProtokollDetails } from '@/components/details/ProtokollDetails';
import { DokumentationenDialog, type DokumentationenDialogDefaults } from '@/components/dialogs/DokumentationenDialog';
import { DokumentationenDetails } from '@/components/details/DokumentationenDetails';
import { AufgabenDialog, type AufgabenDialogDefaults } from '@/components/dialogs/AufgabenDialog';
import { AufgabenDetails } from '@/components/details/AufgabenDetails';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { t, appLabel } from '@/i18n';
import { undoToast } from '@/lib/polish';
import { usePermissions } from '@/lib/permissions';
import { toast } from 'sonner';
import { syncDoorsAfterWrite } from '@/lib/publicDoors';
import { displayNameOf, displayPart } from '@/lib/journey/rules';
import { formatDate } from '@/lib/formatters';

// The overlay union — one branch per entity, `record` typed the way the data
// flows: Enriched* where enrichment exists, the raw record type otherwise.
// The host resolves enrichment itself; pages pass raw records everywhere.
export type OverlayItem =
  | { type: 'personen'; record: Personen }
  | { type: 'qualifikationen'; record: EnrichedQualifikationen }
  | { type: 'betreutePersonen'; record: EnrichedBetreutePersonen }
  | { type: 'pflegeplan'; record: EnrichedPflegeplan }
  | { type: 'zuordnungen'; record: EnrichedZuordnungen }
  | { type: 'besuche'; record: EnrichedBesuche }
  | { type: 'durchfuehrungDerMassnahmen'; record: EnrichedDurchfuehrungDerMassnahmen }
  | { type: 'protokoll'; record: EnrichedProtokoll }
  | { type: 'dokumentationen'; record: EnrichedDokumentationen }
  | { type: 'aufgaben'; record: EnrichedAufgaben };

/** The useDashboardData() return — pass it in, never re-fetch inside. */
export type EntityCrudData = ReturnType<typeof useDashboardData>;

export interface EntityCrudOptions {
  /** Per-type overlay footer — the record's next workflow step. */
  /** The action may return a sentence — the reason the step was NOT taken; the overlay shows it under the button. */
  footer?: (top: OverlayItem) => ReactNode | { label: ReactNode; onClick: () => void | string | Promise<void | string> } | undefined;
  placement?: 'side' | 'center';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface EntityCrudApi<TRecord, TDefaults> {
  /** Open the create dialog, optionally prefilled (shape-tolerant defaults). */
  openCreate: (defaults?: TDefaults) => void;
  /** Open the edit dialog for a record (recordId + defaults are wired). */
  openEdit: (record: TRecord) => void;
  /** Open the record overlay (raw record is fine — enrichment resolved inside). */
  openDetail: (record: TRecord) => void;
  /** May the signed-in user create/change records of this list? (the
   *  platform's rights — show a „+ Neu“ only when true; openCreate/openEdit
   *  refuse with a notice otherwise). */
  canWrite: boolean;
}

export interface EntityCrud {
  /** The overlay stack for drills: push / pop / replace / close. */
  overlay: RecordOverlayStack<OverlayItem>;
  /** Render ONCE at the end of the page JSX — all dialogs + the overlay host. */
  surfaces: ReactNode;
  personen: EntityCrudApi<Personen, PersonenDialogDefaults>;
  qualifikationen: EntityCrudApi<Qualifikationen, QualifikationenDialogDefaults>;
  betreutePersonen: EntityCrudApi<BetreutePersonen, BetreutePersonenDialogDefaults>;
  pflegeplan: EntityCrudApi<Pflegeplan, PflegeplanDialogDefaults>;
  zuordnungen: EntityCrudApi<Zuordnungen, ZuordnungenDialogDefaults>;
  besuche: EntityCrudApi<Besuche, BesucheDialogDefaults>;
  durchfuehrungDerMassnahmen: EntityCrudApi<DurchfuehrungDerMassnahmen, DurchfuehrungDerMassnahmenDialogDefaults>;
  protokoll: EntityCrudApi<Protokoll, ProtokollDialogDefaults>;
  dokumentationen: EntityCrudApi<Dokumentationen, DokumentationenDialogDefaults>;
  aufgaben: EntityCrudApi<Aufgaben, AufgabenDialogDefaults>;
  /** The display-ready array per entity: Enriched* where an enrich function
   *  exists, the raw array otherwise. One key per entity so no page has to
   *  know which is which. Reuse these; never re-enrich in the page. */
  enriched: { personen: Personen[]; qualifikationen: EnrichedQualifikationen[]; betreutePersonen: EnrichedBetreutePersonen[]; pflegeplan: EnrichedPflegeplan[]; zuordnungen: EnrichedZuordnungen[]; besuche: EnrichedBesuche[]; durchfuehrungDerMassnahmen: EnrichedDurchfuehrungDerMassnahmen[]; protokoll: EnrichedProtokoll[]; dokumentationen: EnrichedDokumentationen[]; aufgaben: EnrichedAufgaben[] };
}

export function useEntityCrud(data: EntityCrudData, options?: EntityCrudOptions): EntityCrud {
  const overlay = useRecordOverlayStack<OverlayItem>();
  // the platform's rights of the signed-in user (lib/permissions.ts) — unknown = allowed
  const perms = usePermissions();
  const refuse = () => { toast.error(t('perm_denied_title'), { description: t('perm_denied_desc') }); };
  const [personenDialog, setPersonenDialog] = useState<{ defaults?: PersonenDialogDefaults; editing?: Personen } | null>(null);
  const [qualifikationenDialog, setQualifikationenDialog] = useState<{ defaults?: QualifikationenDialogDefaults; editing?: Qualifikationen } | null>(null);
  const [betreutePersonenDialog, setBetreutePersonenDialog] = useState<{ defaults?: BetreutePersonenDialogDefaults; editing?: BetreutePersonen } | null>(null);
  const [pflegeplanDialog, setPflegeplanDialog] = useState<{ defaults?: PflegeplanDialogDefaults; editing?: Pflegeplan } | null>(null);
  const [zuordnungenDialog, setZuordnungenDialog] = useState<{ defaults?: ZuordnungenDialogDefaults; editing?: Zuordnungen } | null>(null);
  const [besucheDialog, setBesucheDialog] = useState<{ defaults?: BesucheDialogDefaults; editing?: Besuche } | null>(null);
  const [durchfuehrungDerMassnahmenDialog, setDurchfuehrungDerMassnahmenDialog] = useState<{ defaults?: DurchfuehrungDerMassnahmenDialogDefaults; editing?: DurchfuehrungDerMassnahmen } | null>(null);
  const [protokollDialog, setProtokollDialog] = useState<{ defaults?: ProtokollDialogDefaults; editing?: Protokoll } | null>(null);
  const [dokumentationenDialog, setDokumentationenDialog] = useState<{ defaults?: DokumentationenDialogDefaults; editing?: Dokumentationen } | null>(null);
  const [aufgabenDialog, setAufgabenDialog] = useState<{ defaults?: AufgabenDialogDefaults; editing?: Aufgaben } | null>(null);
  const enrichedQualifikationen = useMemo(() => enrichQualifikationen(data.qualifikationen, { personenMap: data.personenMap }), [data.qualifikationen, data.personenMap]);
  const enrichedBetreutePersonen = useMemo(() => enrichBetreutePersonen(data.betreutePersonen, { personenMap: data.personenMap }), [data.betreutePersonen, data.personenMap]);
  const enrichedPflegeplan = useMemo(() => enrichPflegeplan(data.pflegeplan, { betreutePersonenMap: data.betreutePersonenMap }), [data.pflegeplan, data.betreutePersonenMap]);
  const enrichedZuordnungen = useMemo(() => enrichZuordnungen(data.zuordnungen, { betreutePersonenMap: data.betreutePersonenMap, personenMap: data.personenMap }), [data.zuordnungen, data.betreutePersonenMap, data.personenMap]);
  const enrichedBesuche = useMemo(() => enrichBesuche(data.besuche, { betreutePersonenMap: data.betreutePersonenMap, personenMap: data.personenMap }), [data.besuche, data.betreutePersonenMap, data.personenMap]);
  const enrichedDurchfuehrungDerMassnahmen = useMemo(() => enrichDurchfuehrungDerMassnahmen(data.durchfuehrungDerMassnahmen, { besucheMap: data.besucheMap, pflegeplanMap: data.pflegeplanMap }), [data.durchfuehrungDerMassnahmen, data.besucheMap, data.pflegeplanMap]);
  const enrichedProtokoll = useMemo(() => enrichProtokoll(data.protokoll, { personenMap: data.personenMap, betreutePersonenMap: data.betreutePersonenMap }), [data.protokoll, data.personenMap, data.betreutePersonenMap]);
  const enrichedDokumentationen = useMemo(() => enrichDokumentationen(data.dokumentationen, { besucheMap: data.besucheMap, dokumentationenMap: data.dokumentationenMap }), [data.dokumentationen, data.besucheMap, data.dokumentationenMap]);
  const enrichedAufgaben = useMemo(() => enrichAufgaben(data.aufgaben, { betreutePersonenMap: data.betreutePersonenMap, personenMap: data.personenMap, dokumentationenMap: data.dokumentationenMap }), [data.aufgaben, data.betreutePersonenMap, data.personenMap, data.dokumentationenMap]);

  function detailPersonen(record: Personen, push = false) {
    const item: OverlayItem = { type: 'personen', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitPersonen(fields: Personen['fields']) {
    const editing = personenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setPersonen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updatePersonenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('personen')} — ${t('crud_updated')}`, async () => {
        data.setPersonen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updatePersonenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('personen', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createPersonenEntry(fields);
      undoToast(`${appLabel('personen')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('personen', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailQualifikationen(record: Qualifikationen, push = false) {
    const rec = enrichedQualifikationen.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'qualifikationen', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitQualifikationen(fields: Qualifikationen['fields']) {
    const editing = qualifikationenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setQualifikationen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateQualifikationenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('qualifikationen')} — ${t('crud_updated')}`, async () => {
        data.setQualifikationen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateQualifikationenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('qualifikationen', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createQualifikationenEntry(fields);
      undoToast(`${appLabel('qualifikationen')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('qualifikationen', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailBetreutePersonen(record: BetreutePersonen, push = false) {
    const rec = enrichedBetreutePersonen.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'betreutePersonen', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitBetreutePersonen(fields: BetreutePersonen['fields']) {
    const editing = betreutePersonenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setBetreutePersonen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateBetreutePersonenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('betreute_personen')} — ${t('crud_updated')}`, async () => {
        data.setBetreutePersonen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateBetreutePersonenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('betreute_personen', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createBetreutePersonenEntry(fields);
      undoToast(`${appLabel('betreute_personen')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('betreute_personen', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailPflegeplan(record: Pflegeplan, push = false) {
    const rec = enrichedPflegeplan.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'pflegeplan', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitPflegeplan(fields: Pflegeplan['fields']) {
    const editing = pflegeplanDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setPflegeplan(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updatePflegeplanEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('pflegeplan')} — ${t('crud_updated')}`, async () => {
        data.setPflegeplan(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updatePflegeplanEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('pflegeplan', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createPflegeplanEntry(fields);
      undoToast(`${appLabel('pflegeplan')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('pflegeplan', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailZuordnungen(record: Zuordnungen, push = false) {
    const rec = enrichedZuordnungen.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'zuordnungen', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitZuordnungen(fields: Zuordnungen['fields']) {
    const editing = zuordnungenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setZuordnungen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateZuordnungenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('zuordnungen')} — ${t('crud_updated')}`, async () => {
        data.setZuordnungen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateZuordnungenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('zuordnungen', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createZuordnungenEntry(fields);
      undoToast(`${appLabel('zuordnungen')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('zuordnungen', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailBesuche(record: Besuche, push = false) {
    const rec = enrichedBesuche.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'besuche', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitBesuche(fields: Besuche['fields']) {
    const editing = besucheDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setBesuche(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateBesucheEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('besuche')} — ${t('crud_updated')}`, async () => {
        data.setBesuche(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateBesucheEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('besuche', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createBesucheEntry(fields);
      undoToast(`${appLabel('besuche')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('besuche', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailDurchfuehrungDerMassnahmen(record: DurchfuehrungDerMassnahmen, push = false) {
    const rec = enrichedDurchfuehrungDerMassnahmen.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'durchfuehrungDerMassnahmen', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitDurchfuehrungDerMassnahmen(fields: DurchfuehrungDerMassnahmen['fields']) {
    const editing = durchfuehrungDerMassnahmenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setDurchfuehrungDerMassnahmen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateDurchfuehrungDerMassnahmenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('durchfuehrung_der_massnahmen')} — ${t('crud_updated')}`, async () => {
        data.setDurchfuehrungDerMassnahmen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateDurchfuehrungDerMassnahmenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('durchfuehrung_der_massnahmen', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createDurchfuehrungDerMassnahmenEntry(fields);
      undoToast(`${appLabel('durchfuehrung_der_massnahmen')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('durchfuehrung_der_massnahmen', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailProtokoll(record: Protokoll, push = false) {
    const rec = enrichedProtokoll.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'protokoll', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitProtokoll(fields: Protokoll['fields']) {
    const editing = protokollDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setProtokoll(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateProtokollEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('protokoll')} — ${t('crud_updated')}`, async () => {
        data.setProtokoll(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateProtokollEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('protokoll', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createProtokollEntry(fields);
      undoToast(`${appLabel('protokoll')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('protokoll', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailDokumentationen(record: Dokumentationen, push = false) {
    const rec = enrichedDokumentationen.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'dokumentationen', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitDokumentationen(fields: Dokumentationen['fields']) {
    const editing = dokumentationenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setDokumentationen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateDokumentationenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('dokumentationen')} — ${t('crud_updated')}`, async () => {
        data.setDokumentationen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateDokumentationenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('dokumentationen', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createDokumentationenEntry(fields);
      undoToast(`${appLabel('dokumentationen')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('dokumentationen', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailAufgaben(record: Aufgaben, push = false) {
    const rec = enrichedAufgaben.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'aufgaben', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitAufgaben(fields: Aufgaben['fields']) {
    const editing = aufgabenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setAufgaben(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateAufgabenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('aufgaben')} — ${t('crud_updated')}`, async () => {
        data.setAufgaben(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateAufgabenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('aufgaben', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createAufgabenEntry(fields);
      undoToast(`${appLabel('aufgaben')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('aufgaben', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  const surfaces = (
    <>
      <PersonenDialog
        open={personenDialog !== null}
        onClose={() => setPersonenDialog(null)}
        onSubmit={submitPersonen}
        defaultValues={personenDialog?.defaults}
        recordId={personenDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Personen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Personen']}
      />
      <QualifikationenDialog
        open={qualifikationenDialog !== null}
        onClose={() => setQualifikationenDialog(null)}
        onSubmit={submitQualifikationen}
        defaultValues={qualifikationenDialog?.defaults}
        recordId={qualifikationenDialog?.editing?.record_id}
        personenList={data.personen}
        enablePhotoScan={AI_PHOTO_SCAN['Qualifikationen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Qualifikationen']}
      />
      <BetreutePersonenDialog
        open={betreutePersonenDialog !== null}
        onClose={() => setBetreutePersonenDialog(null)}
        onSubmit={submitBetreutePersonen}
        defaultValues={betreutePersonenDialog?.defaults}
        recordId={betreutePersonenDialog?.editing?.record_id}
        personenList={data.personen}
        enablePhotoScan={AI_PHOTO_SCAN['BetreutePersonen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['BetreutePersonen']}
      />
      <PflegeplanDialog
        open={pflegeplanDialog !== null}
        onClose={() => setPflegeplanDialog(null)}
        onSubmit={submitPflegeplan}
        defaultValues={pflegeplanDialog?.defaults}
        recordId={pflegeplanDialog?.editing?.record_id}
        betreutePersonenList={data.betreutePersonen}
        enablePhotoScan={AI_PHOTO_SCAN['Pflegeplan']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Pflegeplan']}
      />
      <ZuordnungenDialog
        open={zuordnungenDialog !== null}
        onClose={() => setZuordnungenDialog(null)}
        onSubmit={submitZuordnungen}
        defaultValues={zuordnungenDialog?.defaults}
        recordId={zuordnungenDialog?.editing?.record_id}
        betreutePersonenList={data.betreutePersonen}
        personenList={data.personen}
        enablePhotoScan={AI_PHOTO_SCAN['Zuordnungen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Zuordnungen']}
      />
      <BesucheDialog
        open={besucheDialog !== null}
        onClose={() => setBesucheDialog(null)}
        onSubmit={submitBesuche}
        defaultValues={besucheDialog?.defaults}
        recordId={besucheDialog?.editing?.record_id}
        betreutePersonenList={data.betreutePersonen}
        personenList={data.personen}
        enablePhotoScan={AI_PHOTO_SCAN['Besuche']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Besuche']}
      />
      <DurchfuehrungDerMassnahmenDialog
        open={durchfuehrungDerMassnahmenDialog !== null}
        onClose={() => setDurchfuehrungDerMassnahmenDialog(null)}
        onSubmit={submitDurchfuehrungDerMassnahmen}
        defaultValues={durchfuehrungDerMassnahmenDialog?.defaults}
        recordId={durchfuehrungDerMassnahmenDialog?.editing?.record_id}
        besucheList={data.besuche}
        pflegeplanList={data.pflegeplan}
        enablePhotoScan={AI_PHOTO_SCAN['DurchfuehrungDerMassnahmen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['DurchfuehrungDerMassnahmen']}
      />
      <ProtokollDialog
        open={protokollDialog !== null}
        onClose={() => setProtokollDialog(null)}
        onSubmit={submitProtokoll}
        defaultValues={protokollDialog?.defaults}
        recordId={protokollDialog?.editing?.record_id}
        personenList={data.personen}
        betreutePersonenList={data.betreutePersonen}
        enablePhotoScan={AI_PHOTO_SCAN['Protokoll']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Protokoll']}
      />
      <DokumentationenDialog
        open={dokumentationenDialog !== null}
        onClose={() => setDokumentationenDialog(null)}
        onSubmit={submitDokumentationen}
        defaultValues={dokumentationenDialog?.defaults}
        recordId={dokumentationenDialog?.editing?.record_id}
        besucheList={data.besuche}
        dokumentationenList={data.dokumentationen}
        enablePhotoScan={AI_PHOTO_SCAN['Dokumentationen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Dokumentationen']}
      />
      <AufgabenDialog
        open={aufgabenDialog !== null}
        onClose={() => setAufgabenDialog(null)}
        onSubmit={submitAufgaben}
        defaultValues={aufgabenDialog?.defaults}
        recordId={aufgabenDialog?.editing?.record_id}
        betreutePersonenList={data.betreutePersonen}
        personenList={data.personen}
        dokumentationenList={data.dokumentationen}
        enablePhotoScan={AI_PHOTO_SCAN['Aufgaben']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Aufgaben']}
      />
      <RecordOverlayHost
        overlay={overlay}
        placement={options?.placement}
        size={options?.size}
        footer={options?.footer}
        render={(top) => {
          if (top.type === 'personen') {
            return (
              <>
                <RecordHeader title={displayNameOf('personen', top.record.fields as Record<string, unknown>) || appLabel('personen')} subtitle={undefined} />
                <PersonenDetails
                  record={top.record}
                  qualifikationenList={data.qualifikationen}
                  onOpenQualifikationen={(r) => detailQualifikationen(r, true)}
                  onAddQualifikationen={perms.canWrite('qualifikationen') ? () => setQualifikationenDialog({ defaults: { person: createRecordUrl(APP_IDS.PERSONEN, top.record.record_id) } }) : undefined}
                  betreutePersonenAnsprechpersonList={data.betreutePersonen}
                  onOpenBetreutePersonenAnsprechperson={(r) => detailBetreutePersonen(r, true)}
                  onAddBetreutePersonenAnsprechperson={perms.canWrite('betreute_personen') ? () => setBetreutePersonenDialog({ defaults: { ansprechperson: createRecordUrl(APP_IDS.PERSONEN, top.record.record_id) } }) : undefined}
                  betreutePersonenErsatzAnsprechpersonList={data.betreutePersonen}
                  onOpenBetreutePersonenErsatzAnsprechperson={(r) => detailBetreutePersonen(r, true)}
                  onAddBetreutePersonenErsatzAnsprechperson={perms.canWrite('betreute_personen') ? () => setBetreutePersonenDialog({ defaults: { ersatz_ansprechperson: createRecordUrl(APP_IDS.PERSONEN, top.record.record_id) } }) : undefined}
                  zuordnungenBetreuungspersonList={data.zuordnungen}
                  onOpenZuordnungenBetreuungsperson={(r) => detailZuordnungen(r, true)}
                  onAddZuordnungenBetreuungsperson={perms.canWrite('zuordnungen') ? () => setZuordnungenDialog({ defaults: { betreuungsperson: createRecordUrl(APP_IDS.PERSONEN, top.record.record_id) } }) : undefined}
                  zuordnungenBeauftragtVonList={data.zuordnungen}
                  onOpenZuordnungenBeauftragtVon={(r) => detailZuordnungen(r, true)}
                  onAddZuordnungenBeauftragtVon={perms.canWrite('zuordnungen') ? () => setZuordnungenDialog({ defaults: { beauftragt_von: createRecordUrl(APP_IDS.PERSONEN, top.record.record_id) } }) : undefined}
                  besucheList={data.besuche}
                  onOpenBesuche={(r) => detailBesuche(r, true)}
                  onAddBesuche={perms.canWrite('besuche') ? () => setBesucheDialog({ defaults: { betreuungsperson: createRecordUrl(APP_IDS.PERSONEN, top.record.record_id) } }) : undefined}
                  protokollList={data.protokoll}
                  onOpenProtokoll={(r) => detailProtokoll(r, true)}
                  onAddProtokoll={perms.canWrite('protokoll') ? () => setProtokollDialog({ defaults: { person: createRecordUrl(APP_IDS.PERSONEN, top.record.record_id) } }) : undefined}
                  aufgabenList={data.aufgaben}
                  onOpenAufgaben={(r) => detailAufgaben(r, true)}
                  onAddAufgaben={perms.canWrite('aufgaben') ? () => setAufgabenDialog({ defaults: { zustaendig: createRecordUrl(APP_IDS.PERSONEN, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'qualifikationen') {
            return (
              <>
                <RecordHeader title={displayNameOf('qualifikationen', top.record.fields as Record<string, unknown>) || appLabel('qualifikationen')} subtitle={top.record.fields.ausgestellt_am ? formatDate(top.record.fields.ausgestellt_am) : undefined} />
                <QualifikationenDetails
                  record={top.record}
                  personenList={data.personen}
                  onOpenPersonen={(r) => detailPersonen(r, true)}
                />
              </>
            );
          }
          if (top.type === 'betreutePersonen') {
            return (
              <>
                <RecordHeader title={displayNameOf('betreute_personen', top.record.fields as Record<string, unknown>) || appLabel('betreute_personen')} subtitle={top.record.fields.geburtsdatum ? formatDate(top.record.fields.geburtsdatum) : undefined} />
                <BetreutePersonenDetails
                  record={top.record}
                  personenList={data.personen}
                  onOpenPersonen={(r) => detailPersonen(r, true)}
                  pflegeplanList={data.pflegeplan}
                  onOpenPflegeplan={(r) => detailPflegeplan(r, true)}
                  onAddPflegeplan={perms.canWrite('pflegeplan') ? () => setPflegeplanDialog({ defaults: { betreute_person: createRecordUrl(APP_IDS.BETREUTE_PERSONEN, top.record.record_id) } }) : undefined}
                  zuordnungenList={data.zuordnungen}
                  onOpenZuordnungen={(r) => detailZuordnungen(r, true)}
                  onAddZuordnungen={perms.canWrite('zuordnungen') ? () => setZuordnungenDialog({ defaults: { betreute_person: createRecordUrl(APP_IDS.BETREUTE_PERSONEN, top.record.record_id) } }) : undefined}
                  besucheList={data.besuche}
                  onOpenBesuche={(r) => detailBesuche(r, true)}
                  onAddBesuche={perms.canWrite('besuche') ? () => setBesucheDialog({ defaults: { betreute_person: createRecordUrl(APP_IDS.BETREUTE_PERSONEN, top.record.record_id) } }) : undefined}
                  protokollList={data.protokoll}
                  onOpenProtokoll={(r) => detailProtokoll(r, true)}
                  onAddProtokoll={perms.canWrite('protokoll') ? () => setProtokollDialog({ defaults: { betreute_person: createRecordUrl(APP_IDS.BETREUTE_PERSONEN, top.record.record_id) } }) : undefined}
                  aufgabenList={data.aufgaben}
                  onOpenAufgaben={(r) => detailAufgaben(r, true)}
                  onAddAufgaben={perms.canWrite('aufgaben') ? () => setAufgabenDialog({ defaults: { betreute_person: createRecordUrl(APP_IDS.BETREUTE_PERSONEN, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'pflegeplan') {
            return (
              <>
                <RecordHeader title={displayNameOf('pflegeplan', top.record.fields as Record<string, unknown>) || appLabel('pflegeplan')} subtitle={top.record.fields.gueltig_von ? formatDate(top.record.fields.gueltig_von) : undefined} />
                <PflegeplanDetails
                  record={top.record}
                  betreutePersonenList={data.betreutePersonen}
                  onOpenBetreutePersonen={(r) => detailBetreutePersonen(r, true)}
                  durchfuehrungDerMassnahmenList={data.durchfuehrungDerMassnahmen}
                  onOpenDurchfuehrungDerMassnahmen={(r) => detailDurchfuehrungDerMassnahmen(r, true)}
                  onAddDurchfuehrungDerMassnahmen={perms.canWrite('durchfuehrung_der_massnahmen') ? () => setDurchfuehrungDerMassnahmenDialog({ defaults: { massnahme: createRecordUrl(APP_IDS.PFLEGEPLAN, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'zuordnungen') {
            return (
              <>
                <RecordHeader title={displayNameOf('zuordnungen', top.record.fields as Record<string, unknown>) || appLabel('zuordnungen')} subtitle={top.record.fields.gueltig_ab ? formatDate(top.record.fields.gueltig_ab) : undefined} />
                <ZuordnungenDetails
                  record={top.record}
                  betreutePersonenList={data.betreutePersonen}
                  onOpenBetreutePersonen={(r) => detailBetreutePersonen(r, true)}
                  personenList={data.personen}
                  onOpenPersonen={(r) => detailPersonen(r, true)}
                />
              </>
            );
          }
          if (top.type === 'besuche') {
            return (
              <>
                <RecordHeader title={displayNameOf('besuche', top.record.fields as Record<string, unknown>) || appLabel('besuche')} subtitle={top.record.fields.beginn ? formatDate(top.record.fields.beginn) : undefined} />
                <BesucheDetails
                  record={top.record}
                  betreutePersonenList={data.betreutePersonen}
                  onOpenBetreutePersonen={(r) => detailBetreutePersonen(r, true)}
                  personenList={data.personen}
                  onOpenPersonen={(r) => detailPersonen(r, true)}
                  durchfuehrungDerMassnahmenList={data.durchfuehrungDerMassnahmen}
                  onOpenDurchfuehrungDerMassnahmen={(r) => detailDurchfuehrungDerMassnahmen(r, true)}
                  onAddDurchfuehrungDerMassnahmen={perms.canWrite('durchfuehrung_der_massnahmen') ? () => setDurchfuehrungDerMassnahmenDialog({ defaults: { besuch: createRecordUrl(APP_IDS.BESUCHE, top.record.record_id) } }) : undefined}
                  dokumentationenList={data.dokumentationen}
                  onOpenDokumentationen={(r) => detailDokumentationen(r, true)}
                  onAddDokumentationen={perms.canWrite('dokumentationen') ? () => setDokumentationenDialog({ defaults: { besuch: createRecordUrl(APP_IDS.BESUCHE, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'durchfuehrungDerMassnahmen') {
            return (
              <>
                <RecordHeader title={displayNameOf('durchfuehrung_der_massnahmen', top.record.fields as Record<string, unknown>) || appLabel('durchfuehrung_der_massnahmen')} subtitle={top.record.fields.zeitpunkt ? formatDate(top.record.fields.zeitpunkt) : undefined} />
                <DurchfuehrungDerMassnahmenDetails
                  record={top.record}
                  besucheList={data.besuche}
                  onOpenBesuche={(r) => detailBesuche(r, true)}
                  pflegeplanList={data.pflegeplan}
                  onOpenPflegeplan={(r) => detailPflegeplan(r, true)}
                />
              </>
            );
          }
          if (top.type === 'protokoll') {
            return (
              <>
                <RecordHeader title={displayNameOf('protokoll', top.record.fields as Record<string, unknown>) || appLabel('protokoll')} subtitle={undefined} />
                <ProtokollDetails
                  record={top.record}
                  personenList={data.personen}
                  onOpenPersonen={(r) => detailPersonen(r, true)}
                  betreutePersonenList={data.betreutePersonen}
                  onOpenBetreutePersonen={(r) => detailBetreutePersonen(r, true)}
                />
              </>
            );
          }
          if (top.type === 'dokumentationen') {
            return (
              <>
                <RecordHeader title={displayNameOf('dokumentationen', top.record.fields as Record<string, unknown>) || appLabel('dokumentationen')} subtitle={undefined} />
                <DokumentationenDetails
                  record={top.record}
                  besucheList={data.besuche}
                  onOpenBesuche={(r) => detailBesuche(r, true)}
                  dokumentationenList={data.dokumentationen}
                  onOpenDokumentationen={(r) => detailDokumentationen(r, true)}
                  aufgabenList={data.aufgaben}
                  onOpenAufgaben={(r) => detailAufgaben(r, true)}
                  onAddAufgaben={perms.canWrite('aufgaben') ? () => setAufgabenDialog({ defaults: { dokumentation: createRecordUrl(APP_IDS.DOKUMENTATIONEN, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'aufgaben') {
            return (
              <>
                <RecordHeader title={displayNameOf('aufgaben', top.record.fields as Record<string, unknown>) || appLabel('aufgaben')} subtitle={top.record.fields.faellig_am ? formatDate(top.record.fields.faellig_am) : undefined} />
                <AufgabenDetails
                  record={top.record}
                  betreutePersonenList={data.betreutePersonen}
                  onOpenBetreutePersonen={(r) => detailBetreutePersonen(r, true)}
                  personenList={data.personen}
                  onOpenPersonen={(r) => detailPersonen(r, true)}
                  dokumentationenList={data.dokumentationen}
                  onOpenDokumentationen={(r) => detailDokumentationen(r, true)}
                />
              </>
            );
          }
          return null;
        }}
        canEdit={(top) => {
          if (top.type === 'personen') return perms.canWrite('personen');
          if (top.type === 'qualifikationen') return perms.canWrite('qualifikationen');
          if (top.type === 'betreutePersonen') return perms.canWrite('betreute_personen');
          if (top.type === 'pflegeplan') return perms.canWrite('pflegeplan');
          if (top.type === 'zuordnungen') return perms.canWrite('zuordnungen');
          if (top.type === 'besuche') return perms.canWrite('besuche');
          if (top.type === 'durchfuehrungDerMassnahmen') return perms.canWrite('durchfuehrung_der_massnahmen');
          if (top.type === 'protokoll') return perms.canWrite('protokoll');
          if (top.type === 'dokumentationen') return perms.canWrite('dokumentationen');
          if (top.type === 'aufgaben') return perms.canWrite('aufgaben');
          return true;
        }}
        onEdit={(top) => {
          overlay.close();
          if (top.type === 'personen') setPersonenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'qualifikationen') setQualifikationenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'betreutePersonen') setBetreutePersonenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'pflegeplan') setPflegeplanDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'zuordnungen') setZuordnungenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'besuche') setBesucheDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'durchfuehrungDerMassnahmen') setDurchfuehrungDerMassnahmenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'protokoll') setProtokollDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'dokumentationen') setDokumentationenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'aufgaben') setAufgabenDialog({ editing: top.record, defaults: top.record.fields });
        }}
      />
    </>
  );

  return {
    overlay,
    surfaces,
    personen: {
      openCreate: (defaults?: PersonenDialogDefaults) => (perms.canWrite('personen') ? setPersonenDialog({ defaults }) : refuse()),
      openEdit: (record: Personen) => (perms.canWrite('personen') ? setPersonenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Personen) => detailPersonen(record, false),
      canWrite: perms.canWrite('personen'),
    },
    qualifikationen: {
      openCreate: (defaults?: QualifikationenDialogDefaults) => (perms.canWrite('qualifikationen') ? setQualifikationenDialog({ defaults }) : refuse()),
      openEdit: (record: Qualifikationen) => (perms.canWrite('qualifikationen') ? setQualifikationenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Qualifikationen) => detailQualifikationen(record, false),
      canWrite: perms.canWrite('qualifikationen'),
    },
    betreutePersonen: {
      openCreate: (defaults?: BetreutePersonenDialogDefaults) => (perms.canWrite('betreute_personen') ? setBetreutePersonenDialog({ defaults }) : refuse()),
      openEdit: (record: BetreutePersonen) => (perms.canWrite('betreute_personen') ? setBetreutePersonenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: BetreutePersonen) => detailBetreutePersonen(record, false),
      canWrite: perms.canWrite('betreute_personen'),
    },
    pflegeplan: {
      openCreate: (defaults?: PflegeplanDialogDefaults) => (perms.canWrite('pflegeplan') ? setPflegeplanDialog({ defaults }) : refuse()),
      openEdit: (record: Pflegeplan) => (perms.canWrite('pflegeplan') ? setPflegeplanDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Pflegeplan) => detailPflegeplan(record, false),
      canWrite: perms.canWrite('pflegeplan'),
    },
    zuordnungen: {
      openCreate: (defaults?: ZuordnungenDialogDefaults) => (perms.canWrite('zuordnungen') ? setZuordnungenDialog({ defaults }) : refuse()),
      openEdit: (record: Zuordnungen) => (perms.canWrite('zuordnungen') ? setZuordnungenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Zuordnungen) => detailZuordnungen(record, false),
      canWrite: perms.canWrite('zuordnungen'),
    },
    besuche: {
      openCreate: (defaults?: BesucheDialogDefaults) => (perms.canWrite('besuche') ? setBesucheDialog({ defaults }) : refuse()),
      openEdit: (record: Besuche) => (perms.canWrite('besuche') ? setBesucheDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Besuche) => detailBesuche(record, false),
      canWrite: perms.canWrite('besuche'),
    },
    durchfuehrungDerMassnahmen: {
      openCreate: (defaults?: DurchfuehrungDerMassnahmenDialogDefaults) => (perms.canWrite('durchfuehrung_der_massnahmen') ? setDurchfuehrungDerMassnahmenDialog({ defaults }) : refuse()),
      openEdit: (record: DurchfuehrungDerMassnahmen) => (perms.canWrite('durchfuehrung_der_massnahmen') ? setDurchfuehrungDerMassnahmenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: DurchfuehrungDerMassnahmen) => detailDurchfuehrungDerMassnahmen(record, false),
      canWrite: perms.canWrite('durchfuehrung_der_massnahmen'),
    },
    protokoll: {
      openCreate: (defaults?: ProtokollDialogDefaults) => (perms.canWrite('protokoll') ? setProtokollDialog({ defaults }) : refuse()),
      openEdit: (record: Protokoll) => (perms.canWrite('protokoll') ? setProtokollDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Protokoll) => detailProtokoll(record, false),
      canWrite: perms.canWrite('protokoll'),
    },
    dokumentationen: {
      openCreate: (defaults?: DokumentationenDialogDefaults) => (perms.canWrite('dokumentationen') ? setDokumentationenDialog({ defaults }) : refuse()),
      openEdit: (record: Dokumentationen) => (perms.canWrite('dokumentationen') ? setDokumentationenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Dokumentationen) => detailDokumentationen(record, false),
      canWrite: perms.canWrite('dokumentationen'),
    },
    aufgaben: {
      openCreate: (defaults?: AufgabenDialogDefaults) => (perms.canWrite('aufgaben') ? setAufgabenDialog({ defaults }) : refuse()),
      openEdit: (record: Aufgaben) => (perms.canWrite('aufgaben') ? setAufgabenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Aufgaben) => detailAufgaben(record, false),
      canWrite: perms.canWrite('aufgaben'),
    },
    enriched: { personen: data.personen, qualifikationen: enrichedQualifikationen, betreutePersonen: enrichedBetreutePersonen, pflegeplan: enrichedPflegeplan, zuordnungen: enrichedZuordnungen, besuche: enrichedBesuche, durchfuehrungDerMassnahmen: enrichedDurchfuehrungDerMassnahmen, protokoll: enrichedProtokoll, dokumentationen: enrichedDokumentationen, aufgaben: enrichedAufgaben },
  };
}
