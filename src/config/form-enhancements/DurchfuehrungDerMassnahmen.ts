// Auto-generated. Per-entity form-enhancements config for "Durchführung der Maßnahmen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [{"row": ["besuch", "massnahme"], "cols": "1fr 1fr"}, {"row": ["status", "zeitpunkt"], "cols": "1fr 1fr"}, "grund"],
  defaults: {
    'zeitpunkt': { kind: 'today', withTime: true },
    'status': { kind: 'lookup', key: 'erledigt', label: 'Erledigt' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
