import type { Aufgaben, BetreutePersonen, Personen, Dokumentationen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface AufgabenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Aufgaben;
  /** N:1-Ziel „BetreutePersonen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  betreutePersonenList: BetreutePersonen[];
  /** Klick auf die BetreutePersonen-Relation → overlay.push auf dessen Detail. */
  onOpenBetreutePersonen?: (record: BetreutePersonen) => void;
  /** N:1-Ziel „Personen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  personenList: Personen[];
  /** Klick auf die Personen-Relation → overlay.push auf dessen Detail. */
  onOpenPersonen?: (record: Personen) => void;
  /** N:1-Ziel „Dokumentationen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  dokumentationenList: Dokumentationen[];
  /** Klick auf die Dokumentationen-Relation → overlay.push auf dessen Detail. */
  onOpenDokumentationen?: (record: Dokumentationen) => void;
}

export function AufgabenDetails({
  record,
  betreutePersonenList,
  onOpenBetreutePersonen,
  personenList,
  onOpenPersonen,
  dokumentationenList,
  onOpenDokumentationen,
}: AufgabenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const betreute_personTarget = betreutePersonenList.find(r => r.record_id === extractRecordId(record.fields.betreute_person));
  const zustaendigTarget = personenList.find(r => r.record_id === extractRecordId(record.fields.zustaendig));
  const dokumentationTarget = dokumentationenList.find(r => r.record_id === extractRecordId(record.fields.dokumentation));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('aufgaben', 'aufgabenart')} value={record.fields.aufgabenart} format="pill" />
        <RecordField label={fieldLabel('aufgaben', 'titel')} value={record.fields.titel} format="text" />
        <RecordField label={fieldLabel('aufgaben', 'beschreibung')} value={record.fields.beschreibung} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('aufgaben', 'textstelle')} value={record.fields.textstelle} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('aufgaben', 'status')} value={record.fields.status} format="pill" />
        <RecordField label={fieldLabel('aufgaben', 'faellig_bei')} value={record.fields.faellig_bei} format="pill" />
        <RecordField label={fieldLabel('aufgaben', 'faellig_am')} value={record.fields.faellig_am} format="date" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('aufgaben', 'betreute_person')}
          name={betreute_personTarget ? (displayNameOf('betreute_personen', betreute_personTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[betreute_personTarget?.fields.nachname, betreute_personTarget?.fields.strasse].filter(Boolean).join(' · ') || undefined}
          onClick={betreute_personTarget && onOpenBetreutePersonen ? () => onOpenBetreutePersonen!(betreute_personTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('aufgaben', 'zustaendig')}
          name={zustaendigTarget ? (displayNameOf('personen', zustaendigTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[zustaendigTarget?.fields.telefon, zustaendigTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={zustaendigTarget && onOpenPersonen ? () => onOpenPersonen!(zustaendigTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('aufgaben', 'dokumentation')}
          name={dokumentationTarget ? (displayNameOf('dokumentationen', dokumentationTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={undefined}
          onClick={dokumentationTarget && onOpenDokumentationen ? () => onOpenDokumentationen!(dokumentationTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.AUFGABEN} recordId={record.record_id} readOnly={!perms.canWrite('aufgaben')} />
    </>
  );
}
