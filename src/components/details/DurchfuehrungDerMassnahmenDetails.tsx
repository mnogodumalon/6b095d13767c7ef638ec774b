import type { DurchfuehrungDerMassnahmen, Besuche, Pflegeplan } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface DurchfuehrungDerMassnahmenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: DurchfuehrungDerMassnahmen;
  /** N:1-Ziel „Besuche": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  besucheList: Besuche[];
  /** Klick auf die Besuche-Relation → overlay.push auf dessen Detail. */
  onOpenBesuche?: (record: Besuche) => void;
  /** N:1-Ziel „Pflegeplan": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  pflegeplanList: Pflegeplan[];
  /** Klick auf die Pflegeplan-Relation → overlay.push auf dessen Detail. */
  onOpenPflegeplan?: (record: Pflegeplan) => void;
}

export function DurchfuehrungDerMassnahmenDetails({
  record,
  besucheList,
  onOpenBesuche,
  pflegeplanList,
  onOpenPflegeplan,
}: DurchfuehrungDerMassnahmenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const besuchTarget = besucheList.find(r => r.record_id === extractRecordId(record.fields.besuch));
  const massnahmeTarget = pflegeplanList.find(r => r.record_id === extractRecordId(record.fields.massnahme));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('durchfuehrung_der_massnahmen', 'status')} value={record.fields.status} format="pill" />
        <RecordField label={fieldLabel('durchfuehrung_der_massnahmen', 'grund')} value={record.fields.grund} format="text" />
        <RecordField label={fieldLabel('durchfuehrung_der_massnahmen', 'zeitpunkt')} value={record.fields.zeitpunkt} format="datetime" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('durchfuehrung_der_massnahmen', 'besuch')}
          name={besuchTarget ? (displayNameOf('besuche', besuchTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={undefined}
          onClick={besuchTarget && onOpenBesuche ? () => onOpenBesuche!(besuchTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('durchfuehrung_der_massnahmen', 'massnahme')}
          name={massnahmeTarget ? (displayNameOf('pflegeplan', massnahmeTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[massnahmeTarget?.fields.erforderliche_qualifikation, massnahmeTarget?.fields.uhrzeit].filter(Boolean).join(' · ') || undefined}
          onClick={massnahmeTarget && onOpenPflegeplan ? () => onOpenPflegeplan!(massnahmeTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.DURCHFUEHRUNG_DER_MASSNAHMEN} recordId={record.record_id} readOnly={!perms.canWrite('durchfuehrung_der_massnahmen')} />
    </>
  );
}
