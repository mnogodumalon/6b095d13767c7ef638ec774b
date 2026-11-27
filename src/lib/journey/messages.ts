/**
 * Required-field messages — WRITTEN BY THE BUILD AGENT, never by a heuristic.
 *
 * The layer knows two things about an empty required field: that it is
 * required and what its label is. Out of that it can only say „„Anreise" ist
 * ein Pflichtfeld". What the person should do instead („Bitte einen Gast
 * auswählen.") is meaning, and meaning is the agent's: the Phase-2 orchestrator
 * writes one short instruction per required field — what is needed, not why — to
 * `.intents-staging/messages.json`, the integration step validates it against
 * the app metadata and renders it into the block below. Scaffold updates keep
 * the block. Do not edit outside the markers.
 *
 * Every door reads this and nothing else: `useStepForm` (flows and public
 * pages), the generated {Entity}Dialog and the public form's server-error line.
 * A field without a sentence falls back to the label sentence — never to a
 * bare „Dieses Feld ist erforderlich".
 *
 * Required fields per entity (from the base view):
 *   - personen: vorname (Vorname), nachname (Nachname), personentyp (Personentyp)
 *   - qualifikationen: person (Person), bezeichnung (Qualifikation)
 *   - betreute_personen: vorname (Vorname), nachname (Nachname)
 *   - pflegeplan: betreute_person (Betreute Person), massnahme (Maßnahme)
 *   - zuordnungen: betreute_person (Betreute Person), betreuungsperson (Betreuungsperson), art (Art der Zuordnung), gueltig_ab (Gültig ab)
 *   - besuche: betreute_person (Betreute Person), betreuungsperson (Betreuungsperson)
 *   - durchfuehrung_der_massnahmen: besuch (Besuch), massnahme (Maßnahme), status (Status)
 *   - protokoll: ereignisart (Ereignisart), person (Ausführende Person)
 *   - dokumentationen: besuch (Besuch), art (Art), text (Dokumentation)
 *   - aufgaben: betreute_person (Betreute Person), aufgabenart (Aufgabenart), titel (Titel), status (Status)
 */
import { t, tx } from '@/i18n';
import { labelOf, type EntityKey } from './rules';

/** The writable fields of each entity — the keys a message may address (generated). */
export interface MessageFields {
  "personen": "systemrolle" | "strasse" | "hausnummer" | "plz" | "ort" | "telefon" | "email" | "aktiv" | "vorname" | "nachname" | "personentyp";
  "qualifikationen": "person" | "bezeichnung" | "ausgestellt_am" | "gueltig_bis";
  "betreute_personen": "vorname" | "nachname" | "geburtsdatum" | "strasse" | "hausnummer" | "plz" | "ort" | "standort" | "betreuung_von" | "betreuung_bis" | "diagnosen" | "allergien" | "zugangshinweise" | "ansprechperson" | "ersatz_ansprechperson" | "letzter_besuch";
  "pflegeplan": "betreute_person" | "massnahme" | "beschreibung" | "erforderliche_qualifikation" | "haeufigkeit" | "wochentage" | "uhrzeit" | "gueltig_von" | "gueltig_bis";
  "zuordnungen": "betreute_person" | "betreuungsperson" | "art" | "gueltig_ab" | "gueltig_bis" | "beauftragt_von" | "hinweis";
  "besuche": "betreute_person" | "betreuungsperson" | "beginn" | "ende" | "auswahlart";
  "durchfuehrung_der_massnahmen": "besuch" | "massnahme" | "status" | "grund" | "zeitpunkt";
  "protokoll": "ereignisart" | "person" | "betreute_person" | "beschreibung";
  "dokumentationen": "besuch" | "art" | "text" | "eingabeart" | "diktat_geprueft" | "analyse_status" | "bezug_dokumentation";
  "aufgaben": "betreute_person" | "aufgabenart" | "titel" | "beschreibung" | "textstelle" | "status" | "zustaendig" | "faellig_bei" | "faellig_am" | "dokumentation";
}
export type MessageFieldKey<E extends EntityKey> = E extends keyof MessageFields ? MessageFields[E] : never;

export const REQUIRED_MESSAGES: { [E in EntityKey]?: Partial<Record<MessageFieldKey<E>, string>> } = {
  // <custom:messages>
  personen: { vorname: "Bitte den Vornamen eingeben.", nachname: "Bitte den Nachnamen eingeben.", personentyp: "Bitte den Personentyp wählen." },
  qualifikationen: { person: "Bitte eine Person auswählen.", bezeichnung: "Bitte die Qualifikation eingeben." },
  betreute_personen: { vorname: "Bitte den Vornamen eingeben.", nachname: "Bitte den Nachnamen eingeben." },
  pflegeplan: { betreute_person: "Bitte eine betreute Person auswählen.", massnahme: "Bitte die Maßnahme eingeben." },
  zuordnungen: { betreute_person: "Bitte eine betreute Person auswählen.", betreuungsperson: "Bitte eine Betreuungsperson auswählen.", art: "Bitte Hauptbetreuung oder Vertretung wählen.", gueltig_ab: "Bitte den Beginn der Zuordnung wählen." },
  besuche: { betreute_person: "Bitte eine betreute Person auswählen.", betreuungsperson: "Bitte eine Betreuungsperson auswählen." },
  durchfuehrung_der_massnahmen: { besuch: "Bitte einen Besuch auswählen.", massnahme: "Bitte eine Maßnahme auswählen.", status: "Bitte erledigt oder nicht durchgeführt wählen." },
  protokoll: { ereignisart: "Bitte die Ereignisart wählen.", person: "Bitte die ausführende Person auswählen." },
  dokumentationen: { besuch: "Bitte einen Besuch auswählen.", art: "Bitte die Art der Dokumentation wählen.", text: "Bitte die Dokumentation diktieren oder tippen." },
  aufgaben: { betreute_person: "Bitte eine betreute Person auswählen.", aufgabenart: "Bitte die Aufgabenart wählen.", titel: "Bitte einen Titel eingeben.", status: "Bitte einen Status wählen." },
  // </custom:messages>
};

/** The sentence shown when `key` of `entity` is required and empty — the
 *  agent's own text (translated at runtime like every page string), else the
 *  label sentence. Call it while rendering, not at module scope. */
export function requiredMessage(entity: EntityKey, key: string): string {
  const own = (REQUIRED_MESSAGES as Record<string, Record<string, string | undefined> | undefined>)[entity]?.[key];
  if (own && own.trim()) return tx(own);
  return t('v_required', { label: labelOf(entity, key) });
}

/** True when the agent wrote a sentence for the field. */
export function hasOwnMessage(entity: EntityKey, key: string): boolean {
  const own = (REQUIRED_MESSAGES as Record<string, Record<string, string | undefined> | undefined>)[entity]?.[key];
  return Boolean(own && own.trim());
}
