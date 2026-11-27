// Auto-generated. Per-entity form-enhancements config for "Pflegeplan".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["betreute_person", "massnahme", "haeufigkeit", "wochentage", "uhrzeit", "erforderliche_qualifikation", {"row": ["gueltig_von", "gueltig_bis"]}, "beschreibung"],
  defaults: {
    'gueltig_von': { kind: 'today' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
