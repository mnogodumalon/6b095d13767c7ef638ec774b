import type { Protokoll, Personen, BetreutePersonen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface ProtokollDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Protokoll;
  /** N:1-Ziel „Personen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  personenList: Personen[];
  /** Klick auf die Personen-Relation → overlay.push auf dessen Detail. */
  onOpenPersonen?: (record: Personen) => void;
  /** N:1-Ziel „BetreutePersonen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  betreutePersonenList: BetreutePersonen[];
  /** Klick auf die BetreutePersonen-Relation → overlay.push auf dessen Detail. */
  onOpenBetreutePersonen?: (record: BetreutePersonen) => void;
}

export function ProtokollDetails({
  record,
  personenList,
  onOpenPersonen,
  betreutePersonenList,
  onOpenBetreutePersonen,
}: ProtokollDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const personTarget = personenList.find(r => r.record_id === extractRecordId(record.fields.person));
  const betreute_personTarget = betreutePersonenList.find(r => r.record_id === extractRecordId(record.fields.betreute_person));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('protokoll', 'ereignisart')} value={record.fields.ereignisart} format="pill" />
        <RecordField label={fieldLabel('protokoll', 'beschreibung')} value={record.fields.beschreibung} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('protokoll', 'person')}
          name={personTarget ? (displayNameOf('personen', personTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[personTarget?.fields.telefon, personTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={personTarget && onOpenPersonen ? () => onOpenPersonen!(personTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('protokoll', 'betreute_person')}
          name={betreute_personTarget ? (displayNameOf('betreute_personen', betreute_personTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[betreute_personTarget?.fields.nachname, betreute_personTarget?.fields.strasse].filter(Boolean).join(' · ') || undefined}
          onClick={betreute_personTarget && onOpenBetreutePersonen ? () => onOpenBetreutePersonen!(betreute_personTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.PROTOKOLL} recordId={record.record_id} readOnly={!perms.canWrite('protokoll')} />
    </>
  );
}
