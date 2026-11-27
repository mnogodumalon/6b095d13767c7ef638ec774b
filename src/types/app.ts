import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Personen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    systemrolle?: LookupValue;
    strasse?: string;
    hausnummer?: string;
    plz?: string;
    ort?: string;
    telefon?: string;
    email?: string;
    aktiv?: boolean;
    vorname?: string;
    nachname?: string;
    personentyp?: LookupValue;
  };
}

export interface Qualifikationen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    person?: RecordUrl; // applookup -> URL zu 'Personen' Record
    bezeichnung?: string;
    nachweis?: string;
    ausgestellt_am?: string; // Format: YYYY-MM-DD oder ISO String
    gueltig_bis?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export interface BetreutePersonen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    geburtsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    strasse?: string;
    hausnummer?: string;
    plz?: string;
    ort?: string;
    standort?: GeoLocation; // { lat, long, info }
    betreuung_von?: string; // Format: YYYY-MM-DD oder ISO String
    betreuung_bis?: string; // Format: YYYY-MM-DD oder ISO String
    diagnosen?: string;
    allergien?: string;
    zugangshinweise?: string;
    ansprechperson?: RecordUrl; // applookup -> URL zu 'Personen' Record
    ersatz_ansprechperson?: RecordUrl; // applookup -> URL zu 'Personen' Record
    letzter_besuch?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export interface Pflegeplan {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    betreute_person?: RecordUrl; // applookup -> URL zu 'BetreutePersonen' Record
    massnahme?: string;
    beschreibung?: string;
    erforderliche_qualifikation?: string;
    haeufigkeit?: LookupValue;
    wochentage?: LookupValue[];
    uhrzeit?: string;
    gueltig_von?: string; // Format: YYYY-MM-DD oder ISO String
    gueltig_bis?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export interface Zuordnungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    betreute_person?: RecordUrl; // applookup -> URL zu 'BetreutePersonen' Record
    betreuungsperson?: RecordUrl; // applookup -> URL zu 'Personen' Record
    art?: LookupValue;
    gueltig_ab?: string; // Format: YYYY-MM-DD oder ISO String
    gueltig_bis?: string; // Format: YYYY-MM-DD oder ISO String
    beauftragt_von?: RecordUrl; // applookup -> URL zu 'Personen' Record
    hinweis?: string;
  };
}

export interface Besuche {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    betreute_person?: RecordUrl; // applookup -> URL zu 'BetreutePersonen' Record
    betreuungsperson?: RecordUrl; // applookup -> URL zu 'Personen' Record
    beginn?: string; // Format: YYYY-MM-DD oder ISO String
    ende?: string; // Format: YYYY-MM-DD oder ISO String
    auswahlart?: LookupValue;
  };
}

export interface DurchfuehrungDerMassnahmen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    besuch?: RecordUrl; // applookup -> URL zu 'Besuche' Record
    massnahme?: RecordUrl; // applookup -> URL zu 'Pflegeplan' Record
    status?: LookupValue;
    grund?: string;
    zeitpunkt?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export interface Protokoll {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    ereignisart?: LookupValue;
    person?: RecordUrl; // applookup -> URL zu 'Personen' Record
    betreute_person?: RecordUrl; // applookup -> URL zu 'BetreutePersonen' Record
    beschreibung?: string;
  };
}

export interface Dokumentationen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    besuch?: RecordUrl; // applookup -> URL zu 'Besuche' Record
    art?: LookupValue;
    text?: string;
    eingabeart?: LookupValue;
    diktat_geprueft?: boolean;
    analyse_status?: LookupValue;
    bezug_dokumentation?: RecordUrl; // applookup -> URL zu 'Dokumentationen' Record
  };
}

export interface Aufgaben {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    betreute_person?: RecordUrl; // applookup -> URL zu 'BetreutePersonen' Record
    aufgabenart?: LookupValue;
    titel?: string;
    beschreibung?: string;
    textstelle?: string;
    status?: LookupValue;
    zustaendig?: RecordUrl; // applookup -> URL zu 'Personen' Record
    faellig_bei?: LookupValue;
    faellig_am?: string; // Format: YYYY-MM-DD oder ISO String
    dokumentation?: RecordUrl; // applookup -> URL zu 'Dokumentationen' Record
  };
}

export const APP_IDS = {
  PERSONEN: '6b095ce02ab7b91ed3f868a1',
  QUALIFIKATIONEN: '6b095ce8af0b7ee6a607494f',
  BETREUTE_PERSONEN: '6b095ce9566b5fa40a5478ca',
  PFLEGEPLAN: '6b095ceae12265af2cbb68b7',
  ZUORDNUNGEN: '6b095cea4d769f7b0f30f51c',
  BESUCHE: '6b095cebc41f0d2be686c821',
  DURCHFUEHRUNG_DER_MASSNAHMEN: '6b095cecec6eeac90b28e62f',
  PROTOKOLL: '6b095ced1b1ca218989ce881',
  DOKUMENTATIONEN: '6b095cedbf2ff6d1b218384d',
  AUFGABEN: '6b095ceec3d001b249897ab5',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'personen': {
    systemrolle: [{ key: "betreuungsperson", get label() { return lookupLabel('personen', 'systemrolle', "betreuungsperson") ?? "Betreuungsperson"; } }, { key: "pflegedienstleitung", get label() { return lookupLabel('personen', 'systemrolle', "pflegedienstleitung") ?? "Pflegedienstleitung"; } }, { key: "verwaltung", get label() { return lookupLabel('personen', 'systemrolle', "verwaltung") ?? "Verwaltung"; } }],
    personentyp: [{ key: "mitarbeitende", get label() { return lookupLabel('personen', 'personentyp', "mitarbeitende") ?? "Mitarbeitende"; } }, { key: "arzt", get label() { return lookupLabel('personen', 'personentyp', "arzt") ?? "Arzt"; } }, { key: "angehoerige", get label() { return lookupLabel('personen', 'personentyp', "angehoerige") ?? "Angehörige"; } }],
  },
  'pflegeplan': {
    haeufigkeit: [{ key: "taeglich", get label() { return lookupLabel('pflegeplan', 'haeufigkeit', "taeglich") ?? "Täglich"; } }, { key: "mehrmals_taeglich", get label() { return lookupLabel('pflegeplan', 'haeufigkeit', "mehrmals_taeglich") ?? "Mehrmals täglich"; } }, { key: "woechentlich", get label() { return lookupLabel('pflegeplan', 'haeufigkeit', "woechentlich") ?? "Wöchentlich"; } }, { key: "zweiwoechentlich", get label() { return lookupLabel('pflegeplan', 'haeufigkeit', "zweiwoechentlich") ?? "Alle zwei Wochen"; } }, { key: "monatlich", get label() { return lookupLabel('pflegeplan', 'haeufigkeit', "monatlich") ?? "Monatlich"; } }, { key: "bei_bedarf", get label() { return lookupLabel('pflegeplan', 'haeufigkeit', "bei_bedarf") ?? "Bei Bedarf"; } }],
    wochentage: [{ key: "montag", get label() { return lookupLabel('pflegeplan', 'wochentage', "montag") ?? "Montag"; } }, { key: "dienstag", get label() { return lookupLabel('pflegeplan', 'wochentage', "dienstag") ?? "Dienstag"; } }, { key: "mittwoch", get label() { return lookupLabel('pflegeplan', 'wochentage', "mittwoch") ?? "Mittwoch"; } }, { key: "donnerstag", get label() { return lookupLabel('pflegeplan', 'wochentage', "donnerstag") ?? "Donnerstag"; } }, { key: "freitag", get label() { return lookupLabel('pflegeplan', 'wochentage', "freitag") ?? "Freitag"; } }, { key: "samstag", get label() { return lookupLabel('pflegeplan', 'wochentage', "samstag") ?? "Samstag"; } }, { key: "sonntag", get label() { return lookupLabel('pflegeplan', 'wochentage', "sonntag") ?? "Sonntag"; } }],
  },
  'zuordnungen': {
    art: [{ key: "hauptbetreuung", get label() { return lookupLabel('zuordnungen', 'art', "hauptbetreuung") ?? "Hauptbetreuung"; } }, { key: "vertretung", get label() { return lookupLabel('zuordnungen', 'art', "vertretung") ?? "Vertretung"; } }],
  },
  'besuche': {
    auswahlart: [{ key: "standort", get label() { return lookupLabel('besuche', 'auswahlart', "standort") ?? "Standort"; } }, { key: "liste", get label() { return lookupLabel('besuche', 'auswahlart', "liste") ?? "Eigene Liste"; } }, { key: "suche", get label() { return lookupLabel('besuche', 'auswahlart', "suche") ?? "Suche"; } }],
  },
  'durchfuehrung_der_massnahmen': {
    status: [{ key: "erledigt", get label() { return lookupLabel('durchfuehrung_der_massnahmen', 'status', "erledigt") ?? "Erledigt"; } }, { key: "nicht_durchgefuehrt", get label() { return lookupLabel('durchfuehrung_der_massnahmen', 'status', "nicht_durchgefuehrt") ?? "Nicht durchgeführt"; } }],
  },
  'protokoll': {
    ereignisart: [{ key: "besuch", get label() { return lookupLabel('protokoll', 'ereignisart', "besuch") ?? "Besuch"; } }, { key: "dokumentation", get label() { return lookupLabel('protokoll', 'ereignisart', "dokumentation") ?? "Dokumentation"; } }, { key: "aufgabe", get label() { return lookupLabel('protokoll', 'ereignisart', "aufgabe") ?? "Aufgabe"; } }, { key: "entscheidung", get label() { return lookupLabel('protokoll', 'ereignisart', "entscheidung") ?? "Entscheidung"; } }, { key: "schwierigkeit", get label() { return lookupLabel('protokoll', 'ereignisart', "schwierigkeit") ?? "Schwierigkeit"; } }, { key: "ansicht", get label() { return lookupLabel('protokoll', 'ereignisart', "ansicht") ?? "Ansicht einer betreuten Person"; } }],
  },
  'dokumentationen': {
    art: [{ key: "erstfassung", get label() { return lookupLabel('dokumentationen', 'art', "erstfassung") ?? "Erstfassung"; } }, { key: "ergaenzung", get label() { return lookupLabel('dokumentationen', 'art', "ergaenzung") ?? "Ergänzung"; } }],
    eingabeart: [{ key: "diktiert", get label() { return lookupLabel('dokumentationen', 'eingabeart', "diktiert") ?? "Diktiert"; } }, { key: "getippt", get label() { return lookupLabel('dokumentationen', 'eingabeart', "getippt") ?? "Getippt"; } }],
    analyse_status: [{ key: "ausstehend", get label() { return lookupLabel('dokumentationen', 'analyse_status', "ausstehend") ?? "Ausstehend"; } }, { key: "abgeschlossen", get label() { return lookupLabel('dokumentationen', 'analyse_status', "abgeschlossen") ?? "Abgeschlossen"; } }, { key: "fehlgeschlagen", get label() { return lookupLabel('dokumentationen', 'analyse_status', "fehlgeschlagen") ?? "Fehlgeschlagen"; } }],
  },
  'aufgaben': {
    aufgabenart: [{ key: "zustand_festhalten", get label() { return lookupLabel('aufgaben', 'aufgabenart', "zustand_festhalten") ?? "Zustand festhalten"; } }, { key: "medikation_klaeren", get label() { return lookupLabel('aufgaben', 'aufgabenart', "medikation_klaeren") ?? "Medikation mit Arzt klären"; } }, { key: "besorgen", get label() { return lookupLabel('aufgaben', 'aufgabenart', "besorgen") ?? "Etwas besorgen"; } }, { key: "behoerdensache", get label() { return lookupLabel('aufgaben', 'aufgabenart', "behoerdensache") ?? "Behördensache erledigen"; } }, { key: "arzt_verstaendigen", get label() { return lookupLabel('aufgaben', 'aufgabenart', "arzt_verstaendigen") ?? "Arzt verständigen"; } }, { key: "naechster_besuch", get label() { return lookupLabel('aufgaben', 'aufgabenart', "naechster_besuch") ?? "Für nächsten Besuch vormerken"; } }],
    status: [{ key: "vorgeschlagen", get label() { return lookupLabel('aufgaben', 'status', "vorgeschlagen") ?? "Vorgeschlagen"; } }, { key: "aktiviert", get label() { return lookupLabel('aufgaben', 'status', "aktiviert") ?? "Aktiviert"; } }, { key: "zugeordnet", get label() { return lookupLabel('aufgaben', 'status', "zugeordnet") ?? "Zugeordnet"; } }, { key: "wartet_auf_arzt", get label() { return lookupLabel('aufgaben', 'status', "wartet_auf_arzt") ?? "Wartet auf Arzt"; } }, { key: "erledigt", get label() { return lookupLabel('aufgaben', 'status', "erledigt") ?? "Erledigt"; } }, { key: "verworfen", get label() { return lookupLabel('aufgaben', 'status', "verworfen") ?? "Verworfen"; } }],
    faellig_bei: [{ key: "naechster_besuch", get label() { return lookupLabel('aufgaben', 'faellig_bei', "naechster_besuch") ?? "Beim nächsten Besuch"; } }, { key: "datum", get label() { return lookupLabel('aufgaben', 'faellig_bei', "datum") ?? "Zu einem Datum"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'personen': {
    'systemrolle': 'lookup/select',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'plz': 'string/text',
    'ort': 'string/text',
    'telefon': 'string/tel',
    'email': 'string/email',
    'aktiv': 'bool',
    'vorname': 'string/text',
    'nachname': 'string/text',
    'personentyp': 'lookup/radio',
  },
  'qualifikationen': {
    'person': 'applookup/select',
    'bezeichnung': 'string/text',
    'nachweis': 'file',
    'ausgestellt_am': 'date/date',
    'gueltig_bis': 'date/date',
  },
  'betreute_personen': {
    'vorname': 'string/text',
    'nachname': 'string/text',
    'geburtsdatum': 'date/date',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'plz': 'string/text',
    'ort': 'string/text',
    'standort': 'geo',
    'betreuung_von': 'date/date',
    'betreuung_bis': 'date/date',
    'diagnosen': 'string/textarea',
    'allergien': 'string/textarea',
    'zugangshinweise': 'string/textarea',
    'ansprechperson': 'applookup/select',
    'ersatz_ansprechperson': 'applookup/select',
    'letzter_besuch': 'date/datetimeminute',
  },
  'pflegeplan': {
    'betreute_person': 'applookup/select',
    'massnahme': 'string/text',
    'beschreibung': 'string/textarea',
    'erforderliche_qualifikation': 'string/text',
    'haeufigkeit': 'lookup/select',
    'wochentage': 'multiplelookup/checkbox',
    'uhrzeit': 'string/text',
    'gueltig_von': 'date/date',
    'gueltig_bis': 'date/date',
  },
  'zuordnungen': {
    'betreute_person': 'applookup/select',
    'betreuungsperson': 'applookup/select',
    'art': 'lookup/radio',
    'gueltig_ab': 'date/date',
    'gueltig_bis': 'date/date',
    'beauftragt_von': 'applookup/select',
    'hinweis': 'string/textarea',
  },
  'besuche': {
    'betreute_person': 'applookup/select',
    'betreuungsperson': 'applookup/select',
    'beginn': 'date/datetimeminute',
    'ende': 'date/datetimeminute',
    'auswahlart': 'lookup/radio',
  },
  'durchfuehrung_der_massnahmen': {
    'besuch': 'applookup/select',
    'massnahme': 'applookup/select',
    'status': 'lookup/radio',
    'grund': 'string/text',
    'zeitpunkt': 'date/datetimeminute',
  },
  'protokoll': {
    'ereignisart': 'lookup/select',
    'person': 'applookup/select',
    'betreute_person': 'applookup/select',
    'beschreibung': 'string/textarea',
  },
  'dokumentationen': {
    'besuch': 'applookup/select',
    'art': 'lookup/radio',
    'text': 'string/textarea',
    'eingabeart': 'lookup/radio',
    'diktat_geprueft': 'bool',
    'analyse_status': 'lookup/select',
    'bezug_dokumentation': 'applookup/select',
  },
  'aufgaben': {
    'betreute_person': 'applookup/select',
    'aufgabenart': 'lookup/select',
    'titel': 'string/text',
    'beschreibung': 'string/textarea',
    'textstelle': 'string/textarea',
    'status': 'lookup/select',
    'zustaendig': 'applookup/select',
    'faellig_bei': 'lookup/radio',
    'faellig_am': 'date/date',
    'dokumentation': 'applookup/select',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
  'personen': [
    { field: 'person', entity: 'qualifikationen' },
    { field: 'ansprechperson', entity: 'betreute_personen' },
    { field: 'ersatz_ansprechperson', entity: 'betreute_personen' },
    { field: 'betreuungsperson', entity: 'zuordnungen' },
    { field: 'beauftragt_von', entity: 'zuordnungen' },
    { field: 'betreuungsperson', entity: 'besuche' },
    { field: 'person', entity: 'protokoll' },
    { field: 'zustaendig', entity: 'aufgaben' },
  ],
  'betreute_personen': [
    { field: 'betreute_person', entity: 'pflegeplan' },
    { field: 'betreute_person', entity: 'zuordnungen' },
    { field: 'betreute_person', entity: 'besuche' },
    { field: 'betreute_person', entity: 'protokoll' },
    { field: 'betreute_person', entity: 'aufgaben' },
  ],
};

// Aliases for the pre-0.0.279 app keys (see 4c).
LOOKUP_OPTIONS['durchfuehrung_der_maßnahmen'] = LOOKUP_OPTIONS['durchfuehrung_der_massnahmen'];
FIELD_TYPES['durchfuehrung_der_maßnahmen'] = FIELD_TYPES['durchfuehrung_der_massnahmen'];

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreatePersonen = StripLookup<Personen['fields']>;
export type CreateQualifikationen = StripLookup<Qualifikationen['fields']>;
export type CreateBetreutePersonen = StripLookup<BetreutePersonen['fields']>;
export type CreatePflegeplan = StripLookup<Pflegeplan['fields']>;
export type CreateZuordnungen = StripLookup<Zuordnungen['fields']>;
export type CreateBesuche = StripLookup<Besuche['fields']>;
export type CreateDurchfuehrungDerMassnahmen = StripLookup<DurchfuehrungDerMassnahmen['fields']>;
export type CreateProtokoll = StripLookup<Protokoll['fields']>;
export type CreateDokumentationen = StripLookup<Dokumentationen['fields']>;
export type CreateAufgaben = StripLookup<Aufgaben['fields']>;