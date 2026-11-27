// Auto-generated. Per-entity form-enhancements config for "Zuordnungen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [{"row": ["betreute_person", "betreuungsperson"], "cols": "1fr 1fr"}, "art", {"row": ["gueltig_ab", "gueltig_bis"], "cols": "1fr 1fr"}, "beauftragt_von", "hinweis"],
  defaults: {
    'gueltig_ab': { kind: 'today' },
    'art': { kind: 'lookup', key: 'hauptbetreuung', label: 'Hauptbetreuung' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
