import type { Zuordnungen, BetreutePersonen, Personen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface ZuordnungenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Zuordnungen;
  /** N:1-Ziel „BetreutePersonen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  betreutePersonenList: BetreutePersonen[];
  /** Klick auf die BetreutePersonen-Relation → overlay.push auf dessen Detail. */
  onOpenBetreutePersonen?: (record: BetreutePersonen) => void;
  /** N:1-Ziel „Personen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  personenList: Personen[];
  /** Klick auf die Personen-Relation → overlay.push auf dessen Detail. */
  onOpenPersonen?: (record: Personen) => void;
}

export function ZuordnungenDetails({
  record,
  betreutePersonenList,
  onOpenBetreutePersonen,
  personenList,
  onOpenPersonen,
}: ZuordnungenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const betreute_personTarget = betreutePersonenList.find(r => r.record_id === extractRecordId(record.fields.betreute_person));
  const betreuungspersonTarget = personenList.find(r => r.record_id === extractRecordId(record.fields.betreuungsperson));
  const beauftragt_vonTarget = personenList.find(r => r.record_id === extractRecordId(record.fields.beauftragt_von));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('zuordnungen', 'art')} value={record.fields.art} format="pill" />
        <RecordField label={fieldLabel('zuordnungen', 'gueltig_ab')} value={record.fields.gueltig_ab} format="date" />
        <RecordField label={fieldLabel('zuordnungen', 'gueltig_bis')} value={record.fields.gueltig_bis} format="date" />
        <RecordField label={fieldLabel('zuordnungen', 'hinweis')} value={record.fields.hinweis} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('zuordnungen', 'betreute_person')}
          name={betreute_personTarget ? (displayNameOf('betreute_personen', betreute_personTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[betreute_personTarget?.fields.nachname, betreute_personTarget?.fields.strasse].filter(Boolean).join(' · ') || undefined}
          onClick={betreute_personTarget && onOpenBetreutePersonen ? () => onOpenBetreutePersonen!(betreute_personTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('zuordnungen', 'betreuungsperson')}
          name={betreuungspersonTarget ? (displayNameOf('personen', betreuungspersonTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[betreuungspersonTarget?.fields.telefon, betreuungspersonTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={betreuungspersonTarget && onOpenPersonen ? () => onOpenPersonen!(betreuungspersonTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('zuordnungen', 'beauftragt_von')}
          name={beauftragt_vonTarget ? (displayNameOf('personen', beauftragt_vonTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[beauftragt_vonTarget?.fields.telefon, beauftragt_vonTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={beauftragt_vonTarget && onOpenPersonen ? () => onOpenPersonen!(beauftragt_vonTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.ZUORDNUNGEN} recordId={record.record_id} readOnly={!perms.canWrite('zuordnungen')} />
    </>
  );
}
