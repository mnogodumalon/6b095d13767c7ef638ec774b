/**
 * Occupancy semantics — DECIDED BY THE PLAN when it has a no_overlap check
 * (rendered below, generator-owned), else by the build agent, never by a
 * heuristic. Without a plan the Phase-2 orchestrator writes its decision to
 * `.intents-staging/occupancy.json` (stay pair, booked resource, statuses
 * that do not occupy); the integration step validates it against the app
 * metadata and renders it into the block below. Do not edit outside the markers.
 *
 * Both doors read this and nothing else: `occupancyFor` (internal flows AND
 * public pages) and the owner service (the public grant's occupancy read).
 * No rule for an entity = no availability calendar, no occupancy claim —
 * a plain date field pair is shown instead.
 *
 * Facts from the metadata — candidates, NOT decisions:
 *   - personen: lookups systemrolle[betreuungsperson|pflegedienstleitung|verwaltung], personentyp[mitarbeitende|arzt|angehoerige]
 *   - qualifikationen: applookups person→personen
 *   - betreute_personen: date pairs betreuung_von+betreuung_bis · applookups ansprechperson→personen, ersatz_ansprechperson→personen
 *   - pflegeplan: date pairs gueltig_von+gueltig_bis · applookups betreute_person→betreute_personen · lookups haeufigkeit[taeglich|mehrmals_taeglich|woechentlich|zweiwoechentlich|monatlich|bei_bedarf]
 *   - zuordnungen: applookups betreute_person→betreute_personen, betreuungsperson→personen, beauftragt_von→personen · lookups art[hauptbetreuung|vertretung]
 *   - besuche: date pairs beginn+ende · applookups betreute_person→betreute_personen, betreuungsperson→personen · lookups auswahlart[standort|liste|suche]
 *   - durchfuehrung_der_massnahmen: applookups besuch→besuche, massnahme→pflegeplan · lookups status[erledigt|nicht_durchgefuehrt]
 *   - protokoll: applookups person→personen, betreute_person→betreute_personen · lookups ereignisart[besuch|dokumentation|aufgabe|entscheidung|schwierigkeit|ansicht]
 *   - dokumentationen: applookups besuch→besuche, bezug_dokumentation→dokumentationen · lookups art[erstfassung|ergaenzung], eingabeart[diktiert|getippt], analyse_status[ausstehend|abgeschlossen|fehlgeschlagen]
 *   - aufgaben: applookups betreute_person→betreute_personen, zustaendig→personen, dokumentation→dokumentationen · lookups aufgabenart[zustand_festhalten|medikation_klaeren|besorgen|behoerdensache|arzt_verstaendigen|naechster_besuch], status[vorgeschlagen|aktiviert|zugeordnet|wartet_auf_arzt|erledigt|verworfen], faellig_bei[naechster_besuch|datum]
 */
import type { EntityKey } from '@/lib/journey/rules';

export interface OccupancyRule {
  /** Arrival / departure fields (the departure day is exclusive). */
  from: string;
  to: string;
  /** applookup field naming the booked RESOURCE (room, vehicle, court).
   *  Omit when the entity itself is the one resource (a single holiday flat). */
  resource?: string;
  /** lookup field + the keys that mean "does NOT occupy" (cancelled, no-show). */
  statusField?: string;
  freeKeys?: string[];
}

export const OCCUPANCY: Partial<Record<EntityKey, OccupancyRule>> = {
  // <custom:occupancy>
  // decided by the plan (its no_overlap checks) — generator-owned, the build agent's decision is ignored
  zuordnungen: { from: 'gueltig_ab', to: 'gueltig_bis', resource: 'betreute_person', statusField: 'art', freeKeys: ['vertretung'] },
  // </custom:occupancy>
};

/**
 * A record of the KEY entity is TAKEN while a record of `entity` points at it
 * through `field` — a slot with a booking, a seat with a ticket. Generated
 * from the plan's blocking `unique` check on that reference (05.10.2026:
 * the salon's public page offered booked slots again). Pickers on both
 * doors leave taken records out (useRecordSearch); a public page reads only
 * `field` of `entity` — never who booked. Generator-owned: no markers.
 */
export interface TakenRule {
  entity: EntityKey;
  field: string;
}

export const TAKEN_BY: Partial<Record<EntityKey, TakenRule>> = {
};
