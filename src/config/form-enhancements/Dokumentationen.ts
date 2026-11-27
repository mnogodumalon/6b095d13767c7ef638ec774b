// Auto-generated. Per-entity form-enhancements config for "Dokumentationen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["besuch", {"row": ["art", "eingabeart"], "cols": "1fr 1fr"}, "analyse_status", "bezug_dokumentation", "diktat_geprueft", "text"],
  defaults: {
    'art': { kind: 'lookup', key: 'erstfassung', label: 'Erstfassung' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
