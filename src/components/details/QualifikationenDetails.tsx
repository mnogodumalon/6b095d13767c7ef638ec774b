import type { Qualifikationen, Personen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MediaThumbnail } from '@/components/widgets/MediaViewer';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface QualifikationenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Qualifikationen;
  /** N:1-Ziel „Personen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  personenList: Personen[];
  /** Klick auf die Personen-Relation → overlay.push auf dessen Detail. */
  onOpenPersonen?: (record: Personen) => void;
}

export function QualifikationenDetails({
  record,
  personenList,
  onOpenPersonen,
}: QualifikationenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const personTarget = personenList.find(r => r.record_id === extractRecordId(record.fields.person));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('qualifikationen', 'bezeichnung')} value={record.fields.bezeichnung} format="text" />
        <RecordField label={fieldLabel('qualifikationen', 'nachweis')} className="md:col-span-2">
          {record.fields.nachweis ? (
            <MediaThumbnail src={record.fields.nachweis as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('qualifikationen', 'ausgestellt_am')} value={record.fields.ausgestellt_am} format="date" />
        <RecordField label={fieldLabel('qualifikationen', 'gueltig_bis')} value={record.fields.gueltig_bis} format="date" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={1}>
        <RecordRelation
          label={fieldLabel('qualifikationen', 'person')}
          name={personTarget ? (displayNameOf('personen', personTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[personTarget?.fields.telefon, personTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={personTarget && onOpenPersonen ? () => onOpenPersonen!(personTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.QUALIFIKATIONEN} recordId={record.record_id} readOnly={!perms.canWrite('qualifikationen')} />
    </>
  );
}
