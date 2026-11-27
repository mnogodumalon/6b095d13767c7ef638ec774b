import type { EnrichedAufgaben, EnrichedBesuche, EnrichedBetreutePersonen, EnrichedDokumentationen, EnrichedDurchfuehrungDerMassnahmen, EnrichedPflegeplan, EnrichedProtokoll, EnrichedQualifikationen, EnrichedZuordnungen } from '@/types/enriched';
import type { Aufgaben, Besuche, BetreutePersonen, Dokumentationen, DurchfuehrungDerMassnahmen, Personen, Pflegeplan, Protokoll, Qualifikationen, Zuordnungen } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { displayPart } from '@/lib/journey/rules';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => displayPart(r.fields[f])).filter(Boolean).join(' ').trim();
}

interface QualifikationenMaps {
  personenMap: Map<string, Personen>;
}

export function enrichQualifikationen(
  qualifikationen: Qualifikationen[],
  maps: QualifikationenMaps
): EnrichedQualifikationen[] {
  return qualifikationen.map(r => ({
    ...r,
    personName: resolveDisplay(r.fields.person, maps.personenMap, 'vorname', 'nachname'),
  }));
}

interface BetreutePersonenMaps {
  personenMap: Map<string, Personen>;
}

export function enrichBetreutePersonen(
  betreutePersonen: BetreutePersonen[],
  maps: BetreutePersonenMaps
): EnrichedBetreutePersonen[] {
  return betreutePersonen.map(r => ({
    ...r,
    ansprechpersonName: resolveDisplay(r.fields.ansprechperson, maps.personenMap, 'vorname', 'nachname'),
    ersatz_ansprechpersonName: resolveDisplay(r.fields.ersatz_ansprechperson, maps.personenMap, 'vorname', 'nachname'),
  }));
}

interface PflegeplanMaps {
  betreutePersonenMap: Map<string, BetreutePersonen>;
}

export function enrichPflegeplan(
  pflegeplan: Pflegeplan[],
  maps: PflegeplanMaps
): EnrichedPflegeplan[] {
  return pflegeplan.map(r => ({
    ...r,
    betreute_personName: resolveDisplay(r.fields.betreute_person, maps.betreutePersonenMap, 'vorname', 'nachname'),
  }));
}

interface ZuordnungenMaps {
  betreutePersonenMap: Map<string, BetreutePersonen>;
  personenMap: Map<string, Personen>;
}

export function enrichZuordnungen(
  zuordnungen: Zuordnungen[],
  maps: ZuordnungenMaps
): EnrichedZuordnungen[] {
  return zuordnungen.map(r => ({
    ...r,
    betreute_personName: resolveDisplay(r.fields.betreute_person, maps.betreutePersonenMap, 'vorname', 'nachname'),
    betreuungspersonName: resolveDisplay(r.fields.betreuungsperson, maps.personenMap, 'vorname', 'nachname'),
    beauftragt_vonName: resolveDisplay(r.fields.beauftragt_von, maps.personenMap, 'vorname', 'nachname'),
  }));
}

interface BesucheMaps {
  betreutePersonenMap: Map<string, BetreutePersonen>;
  personenMap: Map<string, Personen>;
}

export function enrichBesuche(
  besuche: Besuche[],
  maps: BesucheMaps
): EnrichedBesuche[] {
  return besuche.map(r => ({
    ...r,
    betreute_personName: resolveDisplay(r.fields.betreute_person, maps.betreutePersonenMap, 'vorname', 'nachname'),
    betreuungspersonName: resolveDisplay(r.fields.betreuungsperson, maps.personenMap, 'vorname', 'nachname'),
  }));
}

interface DurchfuehrungDerMassnahmenMaps {
  besucheMap: Map<string, Besuche>;
  pflegeplanMap: Map<string, Pflegeplan>;
}

export function enrichDurchfuehrungDerMassnahmen(
  durchfuehrungDerMassnahmen: DurchfuehrungDerMassnahmen[],
  maps: DurchfuehrungDerMassnahmenMaps
): EnrichedDurchfuehrungDerMassnahmen[] {
  return durchfuehrungDerMassnahmen.map(r => ({
    ...r,
    besuchName: resolveDisplay(r.fields.besuch, maps.besucheMap, 'auswahlart'),
    massnahmeName: resolveDisplay(r.fields.massnahme, maps.pflegeplanMap, 'massnahme'),
  }));
}

interface ProtokollMaps {
  personenMap: Map<string, Personen>;
  betreutePersonenMap: Map<string, BetreutePersonen>;
}

export function enrichProtokoll(
  protokoll: Protokoll[],
  maps: ProtokollMaps
): EnrichedProtokoll[] {
  return protokoll.map(r => ({
    ...r,
    personName: resolveDisplay(r.fields.person, maps.personenMap, 'vorname', 'nachname'),
    betreute_personName: resolveDisplay(r.fields.betreute_person, maps.betreutePersonenMap, 'vorname', 'nachname'),
  }));
}

interface DokumentationenMaps {
  besucheMap: Map<string, Besuche>;
  dokumentationenMap: Map<string, Dokumentationen>;
}

export function enrichDokumentationen(
  dokumentationen: Dokumentationen[],
  maps: DokumentationenMaps
): EnrichedDokumentationen[] {
  return dokumentationen.map(r => ({
    ...r,
    besuchName: resolveDisplay(r.fields.besuch, maps.besucheMap, 'auswahlart'),
    bezug_dokumentationName: resolveDisplay(r.fields.bezug_dokumentation, maps.dokumentationenMap, 'text'),
  }));
}

interface AufgabenMaps {
  betreutePersonenMap: Map<string, BetreutePersonen>;
  personenMap: Map<string, Personen>;
  dokumentationenMap: Map<string, Dokumentationen>;
}

export function enrichAufgaben(
  aufgaben: Aufgaben[],
  maps: AufgabenMaps
): EnrichedAufgaben[] {
  return aufgaben.map(r => ({
    ...r,
    betreute_personName: resolveDisplay(r.fields.betreute_person, maps.betreutePersonenMap, 'vorname', 'nachname'),
    zustaendigName: resolveDisplay(r.fields.zustaendig, maps.personenMap, 'vorname', 'nachname'),
    dokumentationName: resolveDisplay(r.fields.dokumentation, maps.dokumentationenMap, 'text'),
  }));
}
