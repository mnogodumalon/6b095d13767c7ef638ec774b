// Auto-generated. Per-entity form-enhancements config for "Betreute Personen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [{"row": ["vorname", "nachname"], "cols": "1fr 1fr"}, "geburtsdatum", {"row": ["strasse", "hausnummer"], "cols": "2fr 1fr"}, {"row": ["plz", "ort"], "cols": "1fr 2fr"}, {"row": ["betreuung_von", "betreuung_bis"], "cols": "1fr 1fr"}, {"row": ["ansprechperson", "ersatz_ansprechperson"], "cols": "1fr 1fr"}, "letzter_besuch", "diagnosen", "allergien", "zugangshinweise"],
  defaults: {
    'betreuung_von': { kind: 'today' },
  },
  computed: {
    '_betreuung_dauer_tage': { kind: 'dateDiff', from: 'betreuung_von', to: 'betreuung_bis', unit: 'days' },
  },
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
