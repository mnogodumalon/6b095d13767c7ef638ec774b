/**
 * Field rules — GENERATED from the app metadata. Do not edit.
 *
 * The mechanical truth about every field: what kind it is, whether the
 * platform's base view marks it required, which lookup keys exist, where an
 * applookup points, what the label is. `useStepForm` validates against these
 * rules and phrases its messages with the real labels; `toWirePayload` uses
 * them to shape the create payload; `SHAPES` tells a page which input FORM
 * fits the data (a date pair wants a calendar, not two fields) — it is a
 * signal, not a gate.
 */
import { appLabel, fieldLabel, lookupLabel } from '@/i18n';
import { formatDate, formatDateTime } from '@/lib/formatters';
import { policyLabel } from './policy';
import { LOOKUP_OPTIONS } from '@/types/app';

export type EntityKey = 'personen' | 'qualifikationen' | 'betreute_personen' | 'pflegeplan' | 'zuordnungen' | 'besuche' | 'durchfuehrung_der_massnahmen' | 'protokoll' | 'dokumentationen' | 'aufgaben';

/** The text fields of each entity — what a search may run over (generated;
 *  `never` for an entity without text of its own, e.g. a link table). */
export interface StringFields {
  "personen": "strasse" | "hausnummer" | "plz" | "ort" | "telefon" | "email" | "vorname" | "nachname";
  "qualifikationen": "bezeichnung";
  "betreute_personen": "vorname" | "nachname" | "strasse" | "hausnummer" | "plz" | "ort" | "diagnosen" | "allergien" | "zugangshinweise";
  "pflegeplan": "massnahme" | "beschreibung" | "erforderliche_qualifikation" | "uhrzeit";
  "zuordnungen": "hinweis";
  "besuche": never;
  "durchfuehrung_der_massnahmen": "grund";
  "protokoll": "beschreibung";
  "dokumentationen": "text";
  "aufgaben": "titel" | "beschreibung" | "textstelle";
}
export type StringFieldKey<E extends EntityKey> = E extends keyof StringFields ? StringFields[E] : never;

/** The applookup fields of each entity (generated). A pick stored through
 *  `form.set` on one of these must carry its display name — at compile time
 *  (`StepForm.set`), because the review would otherwise show the id. */
export interface RecordFields {
  "personen": never;
  "qualifikationen": "person";
  "betreute_personen": "ansprechperson" | "ersatz_ansprechperson";
  "pflegeplan": "betreute_person";
  "zuordnungen": "betreute_person" | "betreuungsperson" | "beauftragt_von";
  "besuche": "betreute_person" | "betreuungsperson";
  "durchfuehrung_der_massnahmen": "besuch" | "massnahme";
  "protokoll": "person" | "betreute_person";
  "dokumentationen": "besuch" | "bezug_dokumentation";
  "aufgaben": "betreute_person" | "zustaendig" | "dokumentation";
}
export type RecordFieldKey<E extends EntityKey> = E extends keyof RecordFields ? RecordFields[E] : never;

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'email'
  | 'tel'
  | 'url'
  | 'number'
  | 'bool'
  | 'date'
  | 'datetime'
  | 'lookup'
  | 'multilookup'
  | 'record'
  | 'multirecord'
  | 'file'
  | 'geo';

export interface FieldRule {
  key: string;
  fulltype: string;
  kind: FieldKind;
  /** From the app's base view. A public page may override this per field. */
  required: boolean;
  /** Build-time label — `labelOf()` prefers the runtime i18n bundle. */
  label: string;
  /** Whether a journey may write it as a value. `file` is false: a file is UPLOADED
   *  (`form.file(key)` → FileField; the chosen file travels in the create as a data URL). */
  writable: boolean;
  maxLength?: number;
  /** lookup / multilookup: the ONLY valid write values. */
  options?: string[];
  /** record / multirecord: the target app (always) and its entity key (when inside this appgroup). */
  targetAppId?: string;
  targetEntity?: EntityKey;
  format?: 'currency';
  /** HTML autocomplete token derived from the field name (given-name, email, tel, …). */
  autoComplete?: string;
}

export interface EntityInfo {
  key: EntityKey;
  appId: string;
  label: string;
  /** PascalCase plural — `get<pascal>()` on the service. */
  pascal: string;
  /** The single-record suffix — `create<single>()` on the service. */
  single: string;
}

/** Input-form signals per entity: which data shape each field (pair) has.
 *  `range`  — two date fields that form a stay/period → AvailabilityRangePicker
 *  `choice` — a lookup with few options → ChoiceGroup pills instead of a select
 *  `record` — an applookup → EntitySelectStep with search, never a raw id field
 *  `stock`  — a quantity that has a stock/capacity counterpart → show it, warn on overshoot */
export type Shape =
  | { kind: 'range'; from: string; to: string }
  | { kind: 'choice'; field: string; count: number }
  | { kind: 'record'; field: string; targetEntity?: EntityKey }
  | { kind: 'stock'; field: string };

export const ENTITIES: Record<EntityKey, EntityInfo> = {
  "personen": {
    "key": "personen",
    "appId": "6b095ce02ab7b91ed3f868a1",
    "label": "Personen",
    "pascal": "Personen",
    "single": "PersonenEntry"
  },
  "qualifikationen": {
    "key": "qualifikationen",
    "appId": "6b095ce8af0b7ee6a607494f",
    "label": "Qualifikationen",
    "pascal": "Qualifikationen",
    "single": "QualifikationenEntry"
  },
  "betreute_personen": {
    "key": "betreute_personen",
    "appId": "6b095ce9566b5fa40a5478ca",
    "label": "Betreute Personen",
    "pascal": "BetreutePersonen",
    "single": "BetreutePersonenEntry"
  },
  "pflegeplan": {
    "key": "pflegeplan",
    "appId": "6b095ceae12265af2cbb68b7",
    "label": "Pflegeplan",
    "pascal": "Pflegeplan",
    "single": "PflegeplanEntry"
  },
  "zuordnungen": {
    "key": "zuordnungen",
    "appId": "6b095cea4d769f7b0f30f51c",
    "label": "Zuordnungen",
    "pascal": "Zuordnungen",
    "single": "ZuordnungenEntry"
  },
  "besuche": {
    "key": "besuche",
    "appId": "6b095cebc41f0d2be686c821",
    "label": "Besuche",
    "pascal": "Besuche",
    "single": "BesucheEntry"
  },
  "durchfuehrung_der_massnahmen": {
    "key": "durchfuehrung_der_massnahmen",
    "appId": "6b095cecec6eeac90b28e62f",
    "label": "Durchführung der Maßnahmen",
    "pascal": "DurchfuehrungDerMassnahmen",
    "single": "DurchfuehrungDerMassnahmenEntry"
  },
  "protokoll": {
    "key": "protokoll",
    "appId": "6b095ced1b1ca218989ce881",
    "label": "Protokoll",
    "pascal": "Protokoll",
    "single": "ProtokollEntry"
  },
  "dokumentationen": {
    "key": "dokumentationen",
    "appId": "6b095cedbf2ff6d1b218384d",
    "label": "Dokumentationen",
    "pascal": "Dokumentationen",
    "single": "DokumentationenEntry"
  },
  "aufgaben": {
    "key": "aufgaben",
    "appId": "6b095ceec3d001b249897ab5",
    "label": "Aufgaben",
    "pascal": "Aufgaben",
    "single": "AufgabenEntry"
  }
};

export const FIELD_RULES: Record<EntityKey, Record<string, FieldRule>> = {
  "personen": {
    "systemrolle": {
      "key": "systemrolle",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Rolle im System",
      "writable": true,
      "options": [
        "betreuungsperson",
        "pflegedienstleitung",
        "verwaltung"
      ]
    },
    "strasse": {
      "key": "strasse",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Straße",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-line1"
    },
    "hausnummer": {
      "key": "hausnummer",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Hausnummer",
      "writable": true,
      "maxLength": 4000
    },
    "plz": {
      "key": "plz",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Postleitzahl",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "postal-code"
    },
    "ort": {
      "key": "ort",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Ort",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-level2"
    },
    "telefon": {
      "key": "telefon",
      "fulltype": "string/tel",
      "kind": "tel",
      "required": false,
      "label": "Telefon",
      "writable": true,
      "autoComplete": "tel"
    },
    "email": {
      "key": "email",
      "fulltype": "string/email",
      "kind": "email",
      "required": false,
      "label": "E-Mail",
      "writable": true,
      "autoComplete": "email"
    },
    "aktiv": {
      "key": "aktiv",
      "fulltype": "bool",
      "kind": "bool",
      "required": false,
      "label": "Aktiv",
      "writable": true
    },
    "vorname": {
      "key": "vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Vorname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "nachname": {
      "key": "nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Nachname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "personentyp": {
      "key": "personentyp",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Personentyp",
      "writable": true,
      "options": [
        "mitarbeitende",
        "arzt",
        "angehoerige"
      ]
    }
  },
  "qualifikationen": {
    "person": {
      "key": "person",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Person",
      "writable": true,
      "targetAppId": "6b095ce02ab7b91ed3f868a1",
      "targetEntity": "personen"
    },
    "bezeichnung": {
      "key": "bezeichnung",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Qualifikation",
      "writable": true,
      "maxLength": 4000
    },
    "nachweis": {
      "key": "nachweis",
      "fulltype": "file",
      "kind": "file",
      "required": false,
      "label": "Nachweis",
      "writable": false
    },
    "ausgestellt_am": {
      "key": "ausgestellt_am",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Ausgestellt am",
      "writable": true
    },
    "gueltig_bis": {
      "key": "gueltig_bis",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Gültig bis",
      "writable": true
    }
  },
  "betreute_personen": {
    "vorname": {
      "key": "vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Vorname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "nachname": {
      "key": "nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Nachname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "geburtsdatum": {
      "key": "geburtsdatum",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Geburtsdatum",
      "writable": true,
      "autoComplete": "bday"
    },
    "strasse": {
      "key": "strasse",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Straße",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-line1"
    },
    "hausnummer": {
      "key": "hausnummer",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Hausnummer",
      "writable": true,
      "maxLength": 4000
    },
    "plz": {
      "key": "plz",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Postleitzahl",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "postal-code"
    },
    "ort": {
      "key": "ort",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Ort",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-level2"
    },
    "standort": {
      "key": "standort",
      "fulltype": "geo",
      "kind": "geo",
      "required": false,
      "label": "Standort",
      "writable": true
    },
    "betreuung_von": {
      "key": "betreuung_von",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Betreuung von",
      "writable": true
    },
    "betreuung_bis": {
      "key": "betreuung_bis",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Betreuung bis",
      "writable": true
    },
    "diagnosen": {
      "key": "diagnosen",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Diagnosen",
      "writable": true
    },
    "allergien": {
      "key": "allergien",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Allergien",
      "writable": true
    },
    "zugangshinweise": {
      "key": "zugangshinweise",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Zugangshinweise",
      "writable": true
    },
    "ansprechperson": {
      "key": "ansprechperson",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Ansprechperson",
      "writable": true,
      "targetAppId": "6b095ce02ab7b91ed3f868a1",
      "targetEntity": "personen"
    },
    "ersatz_ansprechperson": {
      "key": "ersatz_ansprechperson",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Ersatz-Ansprechperson",
      "writable": true,
      "targetAppId": "6b095ce02ab7b91ed3f868a1",
      "targetEntity": "personen"
    },
    "letzter_besuch": {
      "key": "letzter_besuch",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": false,
      "label": "Letzter Besuch",
      "writable": true
    }
  },
  "pflegeplan": {
    "betreute_person": {
      "key": "betreute_person",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Betreute Person",
      "writable": true,
      "targetAppId": "6b095ce9566b5fa40a5478ca",
      "targetEntity": "betreute_personen"
    },
    "massnahme": {
      "key": "massnahme",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Maßnahme",
      "writable": true,
      "maxLength": 4000
    },
    "beschreibung": {
      "key": "beschreibung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Beschreibung",
      "writable": true
    },
    "erforderliche_qualifikation": {
      "key": "erforderliche_qualifikation",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Erforderliche Qualifikation",
      "writable": true,
      "maxLength": 4000
    },
    "haeufigkeit": {
      "key": "haeufigkeit",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Häufigkeit",
      "writable": true,
      "options": [
        "taeglich",
        "mehrmals_taeglich",
        "woechentlich",
        "zweiwoechentlich",
        "monatlich",
        "bei_bedarf"
      ]
    },
    "wochentage": {
      "key": "wochentage",
      "fulltype": "multiplelookup/checkbox",
      "kind": "multilookup",
      "required": false,
      "label": "Wochentage",
      "writable": true,
      "options": [
        "montag",
        "dienstag",
        "mittwoch",
        "donnerstag",
        "freitag",
        "samstag",
        "sonntag"
      ]
    },
    "uhrzeit": {
      "key": "uhrzeit",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Uhrzeit",
      "writable": true,
      "maxLength": 4000
    },
    "gueltig_von": {
      "key": "gueltig_von",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Gültig von",
      "writable": true
    },
    "gueltig_bis": {
      "key": "gueltig_bis",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Gültig bis",
      "writable": true
    }
  },
  "zuordnungen": {
    "betreute_person": {
      "key": "betreute_person",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Betreute Person",
      "writable": true,
      "targetAppId": "6b095ce9566b5fa40a5478ca",
      "targetEntity": "betreute_personen"
    },
    "betreuungsperson": {
      "key": "betreuungsperson",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Betreuungsperson",
      "writable": true,
      "targetAppId": "6b095ce02ab7b91ed3f868a1",
      "targetEntity": "personen"
    },
    "art": {
      "key": "art",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Art der Zuordnung",
      "writable": true,
      "options": [
        "hauptbetreuung",
        "vertretung"
      ]
    },
    "gueltig_ab": {
      "key": "gueltig_ab",
      "fulltype": "date/date",
      "kind": "date",
      "required": true,
      "label": "Gültig ab",
      "writable": true
    },
    "gueltig_bis": {
      "key": "gueltig_bis",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Gültig bis",
      "writable": true
    },
    "beauftragt_von": {
      "key": "beauftragt_von",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Beauftragt von",
      "writable": true,
      "targetAppId": "6b095ce02ab7b91ed3f868a1",
      "targetEntity": "personen"
    },
    "hinweis": {
      "key": "hinweis",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Hinweis",
      "writable": true
    }
  },
  "besuche": {
    "betreute_person": {
      "key": "betreute_person",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Betreute Person",
      "writable": true,
      "targetAppId": "6b095ce9566b5fa40a5478ca",
      "targetEntity": "betreute_personen"
    },
    "betreuungsperson": {
      "key": "betreuungsperson",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Betreuungsperson",
      "writable": true,
      "targetAppId": "6b095ce02ab7b91ed3f868a1",
      "targetEntity": "personen"
    },
    "beginn": {
      "key": "beginn",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": false,
      "label": "Beginn",
      "writable": true
    },
    "ende": {
      "key": "ende",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": false,
      "label": "Ende",
      "writable": true
    },
    "auswahlart": {
      "key": "auswahlart",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": false,
      "label": "Gefunden über",
      "writable": true,
      "options": [
        "standort",
        "liste",
        "suche"
      ]
    }
  },
  "durchfuehrung_der_massnahmen": {
    "besuch": {
      "key": "besuch",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Besuch",
      "writable": true,
      "targetAppId": "6b095cebc41f0d2be686c821",
      "targetEntity": "besuche"
    },
    "massnahme": {
      "key": "massnahme",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Maßnahme",
      "writable": true,
      "targetAppId": "6b095ceae12265af2cbb68b7",
      "targetEntity": "pflegeplan"
    },
    "status": {
      "key": "status",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Status",
      "writable": true,
      "options": [
        "erledigt",
        "nicht_durchgefuehrt"
      ]
    },
    "grund": {
      "key": "grund",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Grund",
      "writable": true,
      "maxLength": 4000
    },
    "zeitpunkt": {
      "key": "zeitpunkt",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": false,
      "label": "Zeitpunkt",
      "writable": true
    }
  },
  "protokoll": {
    "ereignisart": {
      "key": "ereignisart",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Ereignisart",
      "writable": true,
      "options": [
        "besuch",
        "dokumentation",
        "aufgabe",
        "entscheidung",
        "schwierigkeit",
        "ansicht"
      ]
    },
    "person": {
      "key": "person",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Ausführende Person",
      "writable": true,
      "targetAppId": "6b095ce02ab7b91ed3f868a1",
      "targetEntity": "personen"
    },
    "betreute_person": {
      "key": "betreute_person",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Betroffene betreute Person",
      "writable": true,
      "targetAppId": "6b095ce9566b5fa40a5478ca",
      "targetEntity": "betreute_personen"
    },
    "beschreibung": {
      "key": "beschreibung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Beschreibung",
      "writable": true
    }
  },
  "dokumentationen": {
    "besuch": {
      "key": "besuch",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Besuch",
      "writable": true,
      "targetAppId": "6b095cebc41f0d2be686c821",
      "targetEntity": "besuche"
    },
    "art": {
      "key": "art",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Art",
      "writable": true,
      "options": [
        "erstfassung",
        "ergaenzung"
      ]
    },
    "text": {
      "key": "text",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": true,
      "label": "Dokumentation",
      "writable": true
    },
    "eingabeart": {
      "key": "eingabeart",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": false,
      "label": "Eingabeart",
      "writable": true,
      "options": [
        "diktiert",
        "getippt"
      ]
    },
    "diktat_geprueft": {
      "key": "diktat_geprueft",
      "fulltype": "bool",
      "kind": "bool",
      "required": false,
      "label": "Diktat geprüft und freigegeben",
      "writable": true
    },
    "analyse_status": {
      "key": "analyse_status",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Status der KI-Analyse",
      "writable": true,
      "options": [
        "ausstehend",
        "abgeschlossen",
        "fehlgeschlagen"
      ]
    },
    "bezug_dokumentation": {
      "key": "bezug_dokumentation",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Ergänzt Dokumentation",
      "writable": true,
      "targetAppId": "6b095cedbf2ff6d1b218384d",
      "targetEntity": "dokumentationen"
    }
  },
  "aufgaben": {
    "betreute_person": {
      "key": "betreute_person",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Betreute Person",
      "writable": true,
      "targetAppId": "6b095ce9566b5fa40a5478ca",
      "targetEntity": "betreute_personen"
    },
    "aufgabenart": {
      "key": "aufgabenart",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Aufgabenart",
      "writable": true,
      "options": [
        "zustand_festhalten",
        "medikation_klaeren",
        "besorgen",
        "behoerdensache",
        "arzt_verstaendigen",
        "naechster_besuch"
      ]
    },
    "titel": {
      "key": "titel",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Titel",
      "writable": true,
      "maxLength": 4000
    },
    "beschreibung": {
      "key": "beschreibung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Beschreibung",
      "writable": true
    },
    "textstelle": {
      "key": "textstelle",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Textstelle als Beleg",
      "writable": true
    },
    "status": {
      "key": "status",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Status",
      "writable": true,
      "options": [
        "vorgeschlagen",
        "aktiviert",
        "zugeordnet",
        "wartet_auf_arzt",
        "erledigt",
        "verworfen"
      ]
    },
    "zustaendig": {
      "key": "zustaendig",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Zuständige Person",
      "writable": true,
      "targetAppId": "6b095ce02ab7b91ed3f868a1",
      "targetEntity": "personen"
    },
    "faellig_bei": {
      "key": "faellig_bei",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": false,
      "label": "Fällig",
      "writable": true,
      "options": [
        "naechster_besuch",
        "datum"
      ]
    },
    "faellig_am": {
      "key": "faellig_am",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Fälligkeitsdatum",
      "writable": true
    },
    "dokumentation": {
      "key": "dokumentation",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Quelle: Dokumentation",
      "writable": true,
      "targetAppId": "6b095cedbf2ff6d1b218384d",
      "targetEntity": "dokumentationen"
    }
  }
};

export const SHAPES: Record<EntityKey, Shape[]> = {
  "personen": [
    {
      "kind": "choice",
      "field": "systemrolle",
      "count": 3
    },
    {
      "kind": "choice",
      "field": "personentyp",
      "count": 3
    }
  ],
  "qualifikationen": [
    {
      "kind": "record",
      "field": "person",
      "targetEntity": "personen"
    }
  ],
  "betreute_personen": [
    {
      "kind": "range",
      "from": "betreuung_von",
      "to": "betreuung_bis"
    },
    {
      "kind": "record",
      "field": "ansprechperson",
      "targetEntity": "personen"
    },
    {
      "kind": "record",
      "field": "ersatz_ansprechperson",
      "targetEntity": "personen"
    }
  ],
  "pflegeplan": [
    {
      "kind": "range",
      "from": "gueltig_von",
      "to": "gueltig_bis"
    },
    {
      "kind": "choice",
      "field": "haeufigkeit",
      "count": 6
    },
    {
      "kind": "record",
      "field": "betreute_person",
      "targetEntity": "betreute_personen"
    }
  ],
  "zuordnungen": [
    {
      "kind": "choice",
      "field": "art",
      "count": 2
    },
    {
      "kind": "record",
      "field": "betreute_person",
      "targetEntity": "betreute_personen"
    },
    {
      "kind": "record",
      "field": "betreuungsperson",
      "targetEntity": "personen"
    },
    {
      "kind": "record",
      "field": "beauftragt_von",
      "targetEntity": "personen"
    }
  ],
  "besuche": [
    {
      "kind": "range",
      "from": "beginn",
      "to": "ende"
    },
    {
      "kind": "choice",
      "field": "auswahlart",
      "count": 3
    },
    {
      "kind": "record",
      "field": "betreute_person",
      "targetEntity": "betreute_personen"
    },
    {
      "kind": "record",
      "field": "betreuungsperson",
      "targetEntity": "personen"
    }
  ],
  "durchfuehrung_der_massnahmen": [
    {
      "kind": "choice",
      "field": "status",
      "count": 2
    },
    {
      "kind": "record",
      "field": "besuch",
      "targetEntity": "besuche"
    },
    {
      "kind": "record",
      "field": "massnahme",
      "targetEntity": "pflegeplan"
    }
  ],
  "protokoll": [
    {
      "kind": "choice",
      "field": "ereignisart",
      "count": 6
    },
    {
      "kind": "record",
      "field": "person",
      "targetEntity": "personen"
    },
    {
      "kind": "record",
      "field": "betreute_person",
      "targetEntity": "betreute_personen"
    }
  ],
  "dokumentationen": [
    {
      "kind": "choice",
      "field": "art",
      "count": 2
    },
    {
      "kind": "choice",
      "field": "eingabeart",
      "count": 2
    },
    {
      "kind": "choice",
      "field": "analyse_status",
      "count": 3
    },
    {
      "kind": "record",
      "field": "besuch",
      "targetEntity": "besuche"
    },
    {
      "kind": "record",
      "field": "bezug_dokumentation",
      "targetEntity": "dokumentationen"
    }
  ],
  "aufgaben": [
    {
      "kind": "choice",
      "field": "aufgabenart",
      "count": 6
    },
    {
      "kind": "choice",
      "field": "status",
      "count": 6
    },
    {
      "kind": "choice",
      "field": "faellig_bei",
      "count": 2
    },
    {
      "kind": "record",
      "field": "betreute_person",
      "targetEntity": "betreute_personen"
    },
    {
      "kind": "record",
      "field": "zustaendig",
      "targetEntity": "personen"
    },
    {
      "kind": "record",
      "field": "dokumentation",
      "targetEntity": "dokumentationen"
    }
  ]
};

/** The fields a record of this entity is recognised by (a person: first and
 *  last name; else its title-like text field) — the same choice the dashboard's
 *  enrichment makes for `<key>Name`. `useRecordSearch` resolves an applookup to
 *  this name (`ctx.ref('gast')` in `toItem`). */
export const DISPLAY_FIELDS: Record<EntityKey, string[]> = {
  "personen": [
    "vorname",
    "nachname"
  ],
  "qualifikationen": [
    "bezeichnung"
  ],
  "betreute_personen": [
    "vorname",
    "nachname"
  ],
  "pflegeplan": [
    "massnahme"
  ],
  "zuordnungen": [
    "hinweis"
  ],
  "besuche": [
    "auswahlart"
  ],
  "durchfuehrung_der_massnahmen": [
    "grund"
  ],
  "protokoll": [
    "beschreibung"
  ],
  "dokumentationen": [
    "text"
  ],
  "aufgaben": [
    "titel"
  ]
};

/** The display name of a record: its display fields joined, else the first
 *  non-empty text value, else ''. */
/** A display-field value as text: strings as they are, a lookup `{ key, label }`
 *  (either door hydrates lookups to objects) by its label — an entity whose
 *  only title-like field is a lookup/select otherwise had no name at all. */
/** A date reads as a date (a target whose only readable fields are `beginn`/`ende` — Doodle KB 6),
 *  a number as a number; a record URL or a bare id is never a name (0.0.389). */
export function displayPart(v: unknown): string {
  if (typeof v === 'string') {
    const s = v.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return formatDate(s);
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return formatDateTime(s);
    if (/^https?:\/\//.test(s) || /^[0-9a-f]{24}$/i.test(s)) return '';
    return s;
  }
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
  if (v && typeof v === 'object' && 'label' in v) {
    const l = (v as { label?: unknown }).label;
    return l === null || l === undefined ? '' : String(l).trim();
  }
  return '';
}

export function displayNameOf(entity: EntityKey, fields: Record<string, unknown>): string {
  const parts = (DISPLAY_FIELDS[entity] ?? [])
    .map(k => displayPart(fields[k]))
    .filter(v => v !== '');
  if (parts.length > 0) return parts.join(' ');
  for (const [k, rule] of Object.entries(FIELD_RULES[entity] ?? {})) {
    if (rule.kind !== 'text' && rule.kind !== 'email') continue;
    const v = fields[k];
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
  }
  return '';
}

export function ruleOf(entity: EntityKey, key: string): FieldRule | undefined {
  return FIELD_RULES[entity]?.[key];
}

/** The field label as the user sees it — the owner's policy label first (a
 *  public page's "Felder anpassen"), runtime bundle second, generated label last. */
export function labelOf(entity: EntityKey, key: string): string {
  const own = policyLabel(entity, key);
  if (own) return own;
  const fromBundle = fieldLabel(entity, key);
  if (fromBundle !== key) return fromBundle;
  return ruleOf(entity, key)?.label ?? key;
}

export function entityLabel(entity: EntityKey): string {
  const fromBundle = appLabel(entity);
  if (fromBundle !== entity) return fromBundle;
  return ENTITIES[entity]?.label ?? entity;
}

/** Lookup options with runtime labels — the only legitimate source of `{key,label}` pairs. */
export function optionsOf(entity: EntityKey, key: string): Array<{ key: string; label: string }> {
  const generated = (LOOKUP_OPTIONS as Record<string, Record<string, Array<{ key: string; label: string }>>>)[entity]?.[key];
  if (generated && generated.length) return generated.map(o => ({ key: o.key, label: o.label }));
  const keys = ruleOf(entity, key)?.options ?? [];
  return keys.map(k => ({ key: k, label: lookupLabel(entity, key, k) ?? k }));
}

/** „Nicht ausgefüllt“ for a required field, by its kind: a checkbox that is
 *  `false` is NOT filled — the person did not consent (live 03.11.2026: a
 *  consent page validated with the box unticked and the grant took it). Every
 *  other kind is isEmptyValue. */
export function isUnfilled(entity: EntityKey, key: string, v: unknown): boolean {
  if (ruleOf(entity, key)?.kind === 'bool') return v !== true;
  return isEmptyValue(v);
}

export function isEmptyValue(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === 'string') return v.trim() === '';
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === 'object' && 'from' in (v as object) && 'to' in (v as object)) {
    const r = v as { from: unknown; to: unknown };
    return isEmptyValue(r.from) && isEmptyValue(r.to);
  }
  return false;
}
