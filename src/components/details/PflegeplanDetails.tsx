import type { Pflegeplan, BetreutePersonen, DurchfuehrungDerMassnahmen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface PflegeplanDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Pflegeplan;
  /** N:1-Ziel „BetreutePersonen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  betreutePersonenList: BetreutePersonen[];
  /** Klick auf die BetreutePersonen-Relation → overlay.push auf dessen Detail. */
  onOpenBetreutePersonen?: (record: BetreutePersonen) => void;
  /** 1:N „Durchführung der Maßnahmen" (massnahme): VOLLE Liste — der Block filtert auf diesen Record. */
  durchfuehrungDerMassnahmenList: DurchfuehrungDerMassnahmen[];
  /** Zeilen-Klick → overlay.push auf das DurchfuehrungDerMassnahmen-Detail (nie der Edit-Dialog). */
  onOpenDurchfuehrungDerMassnahmen: (record: DurchfuehrungDerMassnahmen) => void;
  /** Kontextuelles „+": öffnet den DurchfuehrungDerMassnahmen-Dialog mit diesem Record vorgesetzt. */
  onAddDurchfuehrungDerMassnahmen?: () => void;
}

export function PflegeplanDetails({
  record,
  betreutePersonenList,
  onOpenBetreutePersonen,
  durchfuehrungDerMassnahmenList,
  onOpenDurchfuehrungDerMassnahmen,
  onAddDurchfuehrungDerMassnahmen,
}: PflegeplanDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const betreute_personTarget = betreutePersonenList.find(r => r.record_id === extractRecordId(record.fields.betreute_person));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('pflegeplan', 'massnahme')} value={record.fields.massnahme} format="text" />
        <RecordField label={fieldLabel('pflegeplan', 'beschreibung')} value={record.fields.beschreibung} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('pflegeplan', 'erforderliche_qualifikation')} value={record.fields.erforderliche_qualifikation} format="text" />
        <RecordField label={fieldLabel('pflegeplan', 'haeufigkeit')} value={record.fields.haeufigkeit} format="pill" />
        <RecordField label={fieldLabel('pflegeplan', 'wochentage')} value={Array.isArray(record.fields.wochentage) ? record.fields.wochentage.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('pflegeplan', 'uhrzeit')} value={record.fields.uhrzeit} format="text" />
        <RecordField label={fieldLabel('pflegeplan', 'gueltig_von')} value={record.fields.gueltig_von} format="date" />
        <RecordField label={fieldLabel('pflegeplan', 'gueltig_bis')} value={record.fields.gueltig_bis} format="date" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={1}>
        <RecordRelation
          label={fieldLabel('pflegeplan', 'betreute_person')}
          name={betreute_personTarget ? (displayNameOf('betreute_personen', betreute_personTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[betreute_personTarget?.fields.nachname, betreute_personTarget?.fields.strasse].filter(Boolean).join(' · ') || undefined}
          onClick={betreute_personTarget && onOpenBetreutePersonen ? () => onOpenBetreutePersonen!(betreute_personTarget!) : undefined}
        />
      </RecordSection>

      <SatelliteSection
        title={appLabel('durchfuehrung_der_massnahmen')}
        items={durchfuehrungDerMassnahmenList.filter(r => extractRecordId(r.fields.massnahme) === record.record_id)}
        map={r => ({ name: displayNameOf('durchfuehrung_der_massnahmen', r.fields as Record<string, unknown>) || appLabel('durchfuehrung_der_massnahmen'), meta: displayPart(r.fields.zeitpunkt) })}
        onOpen={onOpenDurchfuehrungDerMassnahmen}
        onAdd={onAddDurchfuehrungDerMassnahmen}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.PFLEGEPLAN} recordId={record.record_id} readOnly={!perms.canWrite('pflegeplan')} />
    </>
  );
}
