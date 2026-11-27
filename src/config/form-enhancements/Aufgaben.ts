// Auto-generated. Per-entity form-enhancements config for "Aufgaben".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["titel", "betreute_person", {"row": ["aufgabenart", "status"], "cols": "1fr 1fr"}, "zustaendig", {"row": ["faellig_bei", "faellig_am"], "cols": "1fr 1fr"}, "dokumentation", "beschreibung", "textstelle"],
  defaults: {
    'status': { kind: 'lookup', key: 'vorgeschlagen', label: 'Vorgeschlagen' },
    'faellig_bei': { kind: 'lookup', key: 'naechster_besuch', label: 'Beim nächsten Besuch' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
