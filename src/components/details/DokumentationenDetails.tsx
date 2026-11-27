import type { Dokumentationen, Besuche, Aufgaben } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface DokumentationenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Dokumentationen;
  /** N:1-Ziel „Besuche": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  besucheList: Besuche[];
  /** Klick auf die Besuche-Relation → overlay.push auf dessen Detail. */
  onOpenBesuche?: (record: Besuche) => void;
  /** N:1-Ziel „Dokumentationen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  dokumentationenList: Dokumentationen[];
  /** Klick auf die Dokumentationen-Relation → overlay.push auf dessen Detail. */
  onOpenDokumentationen?: (record: Dokumentationen) => void;
  /** 1:N „Aufgaben" (dokumentation): VOLLE Liste — der Block filtert auf diesen Record. */
  aufgabenList: Aufgaben[];
  /** Zeilen-Klick → overlay.push auf das Aufgaben-Detail (nie der Edit-Dialog). */
  onOpenAufgaben: (record: Aufgaben) => void;
  /** Kontextuelles „+": öffnet den Aufgaben-Dialog mit diesem Record vorgesetzt. */
  onAddAufgaben?: () => void;
}

export function DokumentationenDetails({
  record,
  besucheList,
  onOpenBesuche,
  dokumentationenList,
  onOpenDokumentationen,
  aufgabenList,
  onOpenAufgaben,
  onAddAufgaben,
}: DokumentationenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const besuchTarget = besucheList.find(r => r.record_id === extractRecordId(record.fields.besuch));
  const bezug_dokumentationTarget = dokumentationenList.find(r => r.record_id === extractRecordId(record.fields.bezug_dokumentation));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('dokumentationen', 'art')} value={record.fields.art} format="pill" />
        <RecordField label={fieldLabel('dokumentationen', 'text')} value={record.fields.text} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('dokumentationen', 'eingabeart')} value={record.fields.eingabeart} format="pill" />
        <RecordField label={fieldLabel('dokumentationen', 'diktat_geprueft')} value={record.fields.diktat_geprueft} format="bool" />
        <RecordField label={fieldLabel('dokumentationen', 'analyse_status')} value={record.fields.analyse_status} format="pill" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('dokumentationen', 'besuch')}
          name={besuchTarget ? (displayNameOf('besuche', besuchTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={undefined}
          onClick={besuchTarget && onOpenBesuche ? () => onOpenBesuche!(besuchTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('dokumentationen', 'bezug_dokumentation')}
          name={bezug_dokumentationTarget ? (displayNameOf('dokumentationen', bezug_dokumentationTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={undefined}
          onClick={bezug_dokumentationTarget && onOpenDokumentationen ? () => onOpenDokumentationen!(bezug_dokumentationTarget!) : undefined}
        />
      </RecordSection>

      <SatelliteSection
        title={appLabel('aufgaben')}
        items={aufgabenList.filter(r => extractRecordId(r.fields.dokumentation) === record.record_id)}
        map={r => ({ name: displayNameOf('aufgaben', r.fields as Record<string, unknown>) || appLabel('aufgaben'), meta: displayPart(r.fields.faellig_am) })}
        onOpen={onOpenAufgaben}
        onAdd={onAddAufgaben}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.DOKUMENTATIONEN} recordId={record.record_id} readOnly={!perms.canWrite('dokumentationen')} />
    </>
  );
}
