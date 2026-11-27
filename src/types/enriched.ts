import type { Aufgaben, Besuche, BetreutePersonen, Dokumentationen, DurchfuehrungDerMassnahmen, Pflegeplan, Protokoll, Qualifikationen, Zuordnungen } from './app';

export type EnrichedQualifikationen = Qualifikationen & {
  personName: string;
};

export type EnrichedBetreutePersonen = BetreutePersonen & {
  ansprechpersonName: string;
  ersatz_ansprechpersonName: string;
};

export type EnrichedPflegeplan = Pflegeplan & {
  betreute_personName: string;
};

export type EnrichedZuordnungen = Zuordnungen & {
  betreute_personName: string;
  betreuungspersonName: string;
  beauftragt_vonName: string;
};

export type EnrichedBesuche = Besuche & {
  betreute_personName: string;
  betreuungspersonName: string;
};

export type EnrichedDurchfuehrungDerMassnahmen = DurchfuehrungDerMassnahmen & {
  besuchName: string;
  massnahmeName: string;
};

export type EnrichedProtokoll = Protokoll & {
  personName: string;
  betreute_personName: string;
};

export type EnrichedDokumentationen = Dokumentationen & {
  besuchName: string;
  bezug_dokumentationName: string;
};

export type EnrichedAufgaben = Aufgaben & {
  betreute_personName: string;
  zustaendigName: string;
  dokumentationName: string;
};
