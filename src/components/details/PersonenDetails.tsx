import type { Personen, Qualifikationen, BetreutePersonen, Zuordnungen, Besuche, Protokoll, Aufgaben } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface PersonenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Personen;
  /** 1:N „Qualifikationen" (person): VOLLE Liste — der Block filtert auf diesen Record. */
  qualifikationenList: Qualifikationen[];
  /** Zeilen-Klick → overlay.push auf das Qualifikationen-Detail (nie der Edit-Dialog). */
  onOpenQualifikationen: (record: Qualifikationen) => void;
  /** Kontextuelles „+": öffnet den Qualifikationen-Dialog mit diesem Record vorgesetzt. */
  onAddQualifikationen?: () => void;
  /** 1:N „Betreute Personen" (ansprechperson): VOLLE Liste — der Block filtert auf diesen Record. */
  betreutePersonenAnsprechpersonList: BetreutePersonen[];
  /** Zeilen-Klick → overlay.push auf das BetreutePersonen-Detail (nie der Edit-Dialog). */
  onOpenBetreutePersonenAnsprechperson: (record: BetreutePersonen) => void;
  /** Kontextuelles „+": öffnet den BetreutePersonen-Dialog mit diesem Record vorgesetzt. */
  onAddBetreutePersonenAnsprechperson?: () => void;
  /** 1:N „Betreute Personen" (ersatz_ansprechperson): VOLLE Liste — der Block filtert auf diesen Record. */
  betreutePersonenErsatzAnsprechpersonList: BetreutePersonen[];
  /** Zeilen-Klick → overlay.push auf das BetreutePersonen-Detail (nie der Edit-Dialog). */
  onOpenBetreutePersonenErsatzAnsprechperson: (record: BetreutePersonen) => void;
  /** Kontextuelles „+": öffnet den BetreutePersonen-Dialog mit diesem Record vorgesetzt. */
  onAddBetreutePersonenErsatzAnsprechperson?: () => void;
  /** 1:N „Zuordnungen" (betreuungsperson): VOLLE Liste — der Block filtert auf diesen Record. */
  zuordnungenBetreuungspersonList: Zuordnungen[];
  /** Zeilen-Klick → overlay.push auf das Zuordnungen-Detail (nie der Edit-Dialog). */
  onOpenZuordnungenBetreuungsperson: (record: Zuordnungen) => void;
  /** Kontextuelles „+": öffnet den Zuordnungen-Dialog mit diesem Record vorgesetzt. */
  onAddZuordnungenBetreuungsperson?: () => void;
  /** 1:N „Zuordnungen" (beauftragt_von): VOLLE Liste — der Block filtert auf diesen Record. */
  zuordnungenBeauftragtVonList: Zuordnungen[];
  /** Zeilen-Klick → overlay.push auf das Zuordnungen-Detail (nie der Edit-Dialog). */
  onOpenZuordnungenBeauftragtVon: (record: Zuordnungen) => void;
  /** Kontextuelles „+": öffnet den Zuordnungen-Dialog mit diesem Record vorgesetzt. */
  onAddZuordnungenBeauftragtVon?: () => void;
  /** 1:N „Besuche" (betreuungsperson): VOLLE Liste — der Block filtert auf diesen Record. */
  besucheList: Besuche[];
  /** Zeilen-Klick → overlay.push auf das Besuche-Detail (nie der Edit-Dialog). */
  onOpenBesuche: (record: Besuche) => void;
  /** Kontextuelles „+": öffnet den Besuche-Dialog mit diesem Record vorgesetzt. */
  onAddBesuche?: () => void;
  /** 1:N „Protokoll" (person): VOLLE Liste — der Block filtert auf diesen Record. */
  protokollList: Protokoll[];
  /** Zeilen-Klick → overlay.push auf das Protokoll-Detail (nie der Edit-Dialog). */
  onOpenProtokoll: (record: Protokoll) => void;
  /** Kontextuelles „+": öffnet den Protokoll-Dialog mit diesem Record vorgesetzt. */
  onAddProtokoll?: () => void;
  /** 1:N „Aufgaben" (zustaendig): VOLLE Liste — der Block filtert auf diesen Record. */
  aufgabenList: Aufgaben[];
  /** Zeilen-Klick → overlay.push auf das Aufgaben-Detail (nie der Edit-Dialog). */
  onOpenAufgaben: (record: Aufgaben) => void;
  /** Kontextuelles „+": öffnet den Aufgaben-Dialog mit diesem Record vorgesetzt. */
  onAddAufgaben?: () => void;
}

export function PersonenDetails({
  record,
  qualifikationenList,
  onOpenQualifikationen,
  onAddQualifikationen,
  betreutePersonenAnsprechpersonList,
  onOpenBetreutePersonenAnsprechperson,
  onAddBetreutePersonenAnsprechperson,
  betreutePersonenErsatzAnsprechpersonList,
  onOpenBetreutePersonenErsatzAnsprechperson,
  onAddBetreutePersonenErsatzAnsprechperson,
  zuordnungenBetreuungspersonList,
  onOpenZuordnungenBetreuungsperson,
  onAddZuordnungenBetreuungsperson,
  zuordnungenBeauftragtVonList,
  onOpenZuordnungenBeauftragtVon,
  onAddZuordnungenBeauftragtVon,
  besucheList,
  onOpenBesuche,
  onAddBesuche,
  protokollList,
  onOpenProtokoll,
  onAddProtokoll,
  aufgabenList,
  onOpenAufgaben,
  onAddAufgaben,
}: PersonenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('personen', 'systemrolle')} value={record.fields.systemrolle} format="pill" />
        <RecordField label={fieldLabel('personen', 'strasse')} value={record.fields.strasse} format="text" />
        <RecordField label={fieldLabel('personen', 'hausnummer')} value={record.fields.hausnummer} format="text" />
        <RecordField label={fieldLabel('personen', 'plz')} value={record.fields.plz} format="text" />
        <RecordField label={fieldLabel('personen', 'ort')} value={record.fields.ort} format="text" />
        <RecordField label={fieldLabel('personen', 'telefon')} value={record.fields.telefon} format="text" />
        <RecordField label={fieldLabel('personen', 'email')} value={record.fields.email} format="email" />
        <RecordField label={fieldLabel('personen', 'aktiv')} value={record.fields.aktiv} format="bool" />
        <RecordField label={fieldLabel('personen', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('personen', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('personen', 'personentyp')} value={record.fields.personentyp} format="pill" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('qualifikationen')}
        items={qualifikationenList.filter(r => extractRecordId(r.fields.person) === record.record_id)}
        map={r => ({ name: displayNameOf('qualifikationen', r.fields as Record<string, unknown>) || appLabel('qualifikationen'), meta: displayPart(r.fields.ausgestellt_am) })}
        onOpen={onOpenQualifikationen}
        onAdd={onAddQualifikationen}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={`${appLabel('betreute_personen')} · ${fieldLabel('betreute_personen', 'ansprechperson')}`}
        items={betreutePersonenAnsprechpersonList.filter(r => extractRecordId(r.fields.ansprechperson) === record.record_id)}
        map={r => ({ name: displayNameOf('betreute_personen', r.fields as Record<string, unknown>) || appLabel('betreute_personen'), meta: displayPart(r.fields.geburtsdatum) })}
        onOpen={onOpenBetreutePersonenAnsprechperson}
        onAdd={onAddBetreutePersonenAnsprechperson}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={`${appLabel('betreute_personen')} · ${fieldLabel('betreute_personen', 'ersatz_ansprechperson')}`}
        items={betreutePersonenErsatzAnsprechpersonList.filter(r => extractRecordId(r.fields.ersatz_ansprechperson) === record.record_id)}
        map={r => ({ name: displayNameOf('betreute_personen', r.fields as Record<string, unknown>) || appLabel('betreute_personen'), meta: displayPart(r.fields.geburtsdatum) })}
        onOpen={onOpenBetreutePersonenErsatzAnsprechperson}
        onAdd={onAddBetreutePersonenErsatzAnsprechperson}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={`${appLabel('zuordnungen')} · ${fieldLabel('zuordnungen', 'betreuungsperson')}`}
        items={zuordnungenBetreuungspersonList.filter(r => extractRecordId(r.fields.betreuungsperson) === record.record_id)}
        map={r => ({ name: displayNameOf('zuordnungen', r.fields as Record<string, unknown>) || appLabel('zuordnungen'), meta: displayPart(r.fields.gueltig_ab) })}
        onOpen={onOpenZuordnungenBetreuungsperson}
        onAdd={onAddZuordnungenBetreuungsperson}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={`${appLabel('zuordnungen')} · ${fieldLabel('zuordnungen', 'beauftragt_von')}`}
        items={zuordnungenBeauftragtVonList.filter(r => extractRecordId(r.fields.beauftragt_von) === record.record_id)}
        map={r => ({ name: displayNameOf('zuordnungen', r.fields as Record<string, unknown>) || appLabel('zuordnungen'), meta: displayPart(r.fields.gueltig_ab) })}
        onOpen={onOpenZuordnungenBeauftragtVon}
        onAdd={onAddZuordnungenBeauftragtVon}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('besuche')}
        items={besucheList.filter(r => extractRecordId(r.fields.betreuungsperson) === record.record_id)}
        map={r => ({ name: displayNameOf('besuche', r.fields as Record<string, unknown>) || appLabel('besuche'), meta: displayPart(r.fields.beginn) })}
        onOpen={onOpenBesuche}
        onAdd={onAddBesuche}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('protokoll')}
        items={protokollList.filter(r => extractRecordId(r.fields.person) === record.record_id)}
        map={r => ({ name: displayNameOf('protokoll', r.fields as Record<string, unknown>) || appLabel('protokoll'), meta: undefined })}
        onOpen={onOpenProtokoll}
        onAdd={onAddProtokoll}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('aufgaben')}
        items={aufgabenList.filter(r => extractRecordId(r.fields.zustaendig) === record.record_id)}
        map={r => ({ name: displayNameOf('aufgaben', r.fields as Record<string, unknown>) || appLabel('aufgaben'), meta: displayPart(r.fields.faellig_am) })}
        onOpen={onOpenAufgaben}
        onAdd={onAddAufgaben}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.PERSONEN} recordId={record.record_id} readOnly={!perms.canWrite('personen')} />
    </>
  );
}
