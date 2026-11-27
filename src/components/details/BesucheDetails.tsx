import type { Besuche, BetreutePersonen, Personen, DurchfuehrungDerMassnahmen, Dokumentationen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface BesucheDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Besuche;
  /** N:1-Ziel „BetreutePersonen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  betreutePersonenList: BetreutePersonen[];
  /** Klick auf die BetreutePersonen-Relation → overlay.push auf dessen Detail. */
  onOpenBetreutePersonen?: (record: BetreutePersonen) => void;
  /** N:1-Ziel „Personen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  personenList: Personen[];
  /** Klick auf die Personen-Relation → overlay.push auf dessen Detail. */
  onOpenPersonen?: (record: Personen) => void;
  /** 1:N „Durchführung der Maßnahmen" (besuch): VOLLE Liste — der Block filtert auf diesen Record. */
  durchfuehrungDerMassnahmenList: DurchfuehrungDerMassnahmen[];
  /** Zeilen-Klick → overlay.push auf das DurchfuehrungDerMassnahmen-Detail (nie der Edit-Dialog). */
  onOpenDurchfuehrungDerMassnahmen: (record: DurchfuehrungDerMassnahmen) => void;
  /** Kontextuelles „+": öffnet den DurchfuehrungDerMassnahmen-Dialog mit diesem Record vorgesetzt. */
  onAddDurchfuehrungDerMassnahmen?: () => void;
  /** 1:N „Dokumentationen" (besuch): VOLLE Liste — der Block filtert auf diesen Record. */
  dokumentationenList: Dokumentationen[];
  /** Zeilen-Klick → overlay.push auf das Dokumentationen-Detail (nie der Edit-Dialog). */
  onOpenDokumentationen: (record: Dokumentationen) => void;
  /** Kontextuelles „+": öffnet den Dokumentationen-Dialog mit diesem Record vorgesetzt. */
  onAddDokumentationen?: () => void;
}

export function BesucheDetails({
  record,
  betreutePersonenList,
  onOpenBetreutePersonen,
  personenList,
  onOpenPersonen,
  durchfuehrungDerMassnahmenList,
  onOpenDurchfuehrungDerMassnahmen,
  onAddDurchfuehrungDerMassnahmen,
  dokumentationenList,
  onOpenDokumentationen,
  onAddDokumentationen,
}: BesucheDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const betreute_personTarget = betreutePersonenList.find(r => r.record_id === extractRecordId(record.fields.betreute_person));
  const betreuungspersonTarget = personenList.find(r => r.record_id === extractRecordId(record.fields.betreuungsperson));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('besuche', 'beginn')} value={record.fields.beginn} format="datetime" />
        <RecordField label={fieldLabel('besuche', 'ende')} value={record.fields.ende} format="datetime" />
        <RecordField label={fieldLabel('besuche', 'auswahlart')} value={record.fields.auswahlart} format="pill" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('besuche', 'betreute_person')}
          name={betreute_personTarget ? (displayNameOf('betreute_personen', betreute_personTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[betreute_personTarget?.fields.nachname, betreute_personTarget?.fields.strasse].filter(Boolean).join(' · ') || undefined}
          onClick={betreute_personTarget && onOpenBetreutePersonen ? () => onOpenBetreutePersonen!(betreute_personTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('besuche', 'betreuungsperson')}
          name={betreuungspersonTarget ? (displayNameOf('personen', betreuungspersonTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[betreuungspersonTarget?.fields.telefon, betreuungspersonTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={betreuungspersonTarget && onOpenPersonen ? () => onOpenPersonen!(betreuungspersonTarget!) : undefined}
        />
      </RecordSection>

      <SatelliteSection
        title={appLabel('durchfuehrung_der_massnahmen')}
        items={durchfuehrungDerMassnahmenList.filter(r => extractRecordId(r.fields.besuch) === record.record_id)}
        map={r => ({ name: displayNameOf('durchfuehrung_der_massnahmen', r.fields as Record<string, unknown>) || appLabel('durchfuehrung_der_massnahmen'), meta: displayPart(r.fields.zeitpunkt) })}
        onOpen={onOpenDurchfuehrungDerMassnahmen}
        onAdd={onAddDurchfuehrungDerMassnahmen}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('dokumentationen')}
        items={dokumentationenList.filter(r => extractRecordId(r.fields.besuch) === record.record_id)}
        map={r => ({ name: displayNameOf('dokumentationen', r.fields as Record<string, unknown>) || appLabel('dokumentationen'), meta: undefined })}
        onOpen={onOpenDokumentationen}
        onAdd={onAddDokumentationen}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.BESUCHE} recordId={record.record_id} readOnly={!perms.canWrite('besuche')} />
    </>
  );
}
