import type { BetreutePersonen, Personen, Pflegeplan, Zuordnungen, Besuche, Protokoll, Aufgaben } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MapRouteLinks } from '@/components/widgets/MapWidget';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface BetreutePersonenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: BetreutePersonen;
  /** N:1-Ziel „Personen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  personenList: Personen[];
  /** Klick auf die Personen-Relation → overlay.push auf dessen Detail. */
  onOpenPersonen?: (record: Personen) => void;
  /** 1:N „Pflegeplan" (betreute_person): VOLLE Liste — der Block filtert auf diesen Record. */
  pflegeplanList: Pflegeplan[];
  /** Zeilen-Klick → overlay.push auf das Pflegeplan-Detail (nie der Edit-Dialog). */
  onOpenPflegeplan: (record: Pflegeplan) => void;
  /** Kontextuelles „+": öffnet den Pflegeplan-Dialog mit diesem Record vorgesetzt. */
  onAddPflegeplan?: () => void;
  /** 1:N „Zuordnungen" (betreute_person): VOLLE Liste — der Block filtert auf diesen Record. */
  zuordnungenList: Zuordnungen[];
  /** Zeilen-Klick → overlay.push auf das Zuordnungen-Detail (nie der Edit-Dialog). */
  onOpenZuordnungen: (record: Zuordnungen) => void;
  /** Kontextuelles „+": öffnet den Zuordnungen-Dialog mit diesem Record vorgesetzt. */
  onAddZuordnungen?: () => void;
  /** 1:N „Besuche" (betreute_person): VOLLE Liste — der Block filtert auf diesen Record. */
  besucheList: Besuche[];
  /** Zeilen-Klick → overlay.push auf das Besuche-Detail (nie der Edit-Dialog). */
  onOpenBesuche: (record: Besuche) => void;
  /** Kontextuelles „+": öffnet den Besuche-Dialog mit diesem Record vorgesetzt. */
  onAddBesuche?: () => void;
  /** 1:N „Protokoll" (betreute_person): VOLLE Liste — der Block filtert auf diesen Record. */
  protokollList: Protokoll[];
  /** Zeilen-Klick → overlay.push auf das Protokoll-Detail (nie der Edit-Dialog). */
  onOpenProtokoll: (record: Protokoll) => void;
  /** Kontextuelles „+": öffnet den Protokoll-Dialog mit diesem Record vorgesetzt. */
  onAddProtokoll?: () => void;
  /** 1:N „Aufgaben" (betreute_person): VOLLE Liste — der Block filtert auf diesen Record. */
  aufgabenList: Aufgaben[];
  /** Zeilen-Klick → overlay.push auf das Aufgaben-Detail (nie der Edit-Dialog). */
  onOpenAufgaben: (record: Aufgaben) => void;
  /** Kontextuelles „+": öffnet den Aufgaben-Dialog mit diesem Record vorgesetzt. */
  onAddAufgaben?: () => void;
}

export function BetreutePersonenDetails({
  record,
  personenList,
  onOpenPersonen,
  pflegeplanList,
  onOpenPflegeplan,
  onAddPflegeplan,
  zuordnungenList,
  onOpenZuordnungen,
  onAddZuordnungen,
  besucheList,
  onOpenBesuche,
  onAddBesuche,
  protokollList,
  onOpenProtokoll,
  onAddProtokoll,
  aufgabenList,
  onOpenAufgaben,
  onAddAufgaben,
}: BetreutePersonenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const ansprechpersonTarget = personenList.find(r => r.record_id === extractRecordId(record.fields.ansprechperson));
  const ersatz_ansprechpersonTarget = personenList.find(r => r.record_id === extractRecordId(record.fields.ersatz_ansprechperson));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('betreute_personen', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('betreute_personen', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('betreute_personen', 'geburtsdatum')} value={record.fields.geburtsdatum} format="date" />
        <RecordField label={fieldLabel('betreute_personen', 'strasse')} value={record.fields.strasse} format="text" />
        <RecordField label={fieldLabel('betreute_personen', 'hausnummer')} value={record.fields.hausnummer} format="text" />
        <RecordField label={fieldLabel('betreute_personen', 'plz')} value={record.fields.plz} format="text" />
        <RecordField label={fieldLabel('betreute_personen', 'ort')} value={record.fields.ort} format="text" />
        <RecordField label={fieldLabel('betreute_personen', 'standort')}>
          {record.fields.standort ? (
            <div className="space-y-1">
              <div>{record.fields.standort.info ?? `${record.fields.standort.lat}, ${record.fields.standort.long}`}</div>
              {/* Directions links — the map popup is hover-fleeting; the overlay
                  is the only mobile-reachable place for navigation. */}
              <MapRouteLinks lat={record.fields.standort.lat} long={record.fields.standort.long} />
            </div>
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('betreute_personen', 'betreuung_von')} value={record.fields.betreuung_von} format="date" />
        <RecordField label={fieldLabel('betreute_personen', 'betreuung_bis')} value={record.fields.betreuung_bis} format="date" />
        <RecordField label={fieldLabel('betreute_personen', 'diagnosen')} value={record.fields.diagnosen} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('betreute_personen', 'allergien')} value={record.fields.allergien} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('betreute_personen', 'zugangshinweise')} value={record.fields.zugangshinweise} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('betreute_personen', 'letzter_besuch')} value={record.fields.letzter_besuch} format="datetime" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('betreute_personen', 'ansprechperson')}
          name={ansprechpersonTarget ? (displayNameOf('personen', ansprechpersonTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[ansprechpersonTarget?.fields.telefon, ansprechpersonTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={ansprechpersonTarget && onOpenPersonen ? () => onOpenPersonen!(ansprechpersonTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('betreute_personen', 'ersatz_ansprechperson')}
          name={ersatz_ansprechpersonTarget ? (displayNameOf('personen', ersatz_ansprechpersonTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[ersatz_ansprechpersonTarget?.fields.telefon, ersatz_ansprechpersonTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={ersatz_ansprechpersonTarget && onOpenPersonen ? () => onOpenPersonen!(ersatz_ansprechpersonTarget!) : undefined}
        />
      </RecordSection>

      <SatelliteSection
        title={appLabel('pflegeplan')}
        items={pflegeplanList.filter(r => extractRecordId(r.fields.betreute_person) === record.record_id)}
        map={r => ({ name: displayNameOf('pflegeplan', r.fields as Record<string, unknown>) || appLabel('pflegeplan'), meta: displayPart(r.fields.gueltig_von) })}
        onOpen={onOpenPflegeplan}
        onAdd={onAddPflegeplan}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('zuordnungen')}
        items={zuordnungenList.filter(r => extractRecordId(r.fields.betreute_person) === record.record_id)}
        map={r => ({ name: displayNameOf('zuordnungen', r.fields as Record<string, unknown>) || appLabel('zuordnungen'), meta: displayPart(r.fields.gueltig_ab) })}
        onOpen={onOpenZuordnungen}
        onAdd={onAddZuordnungen}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('besuche')}
        items={besucheList.filter(r => extractRecordId(r.fields.betreute_person) === record.record_id)}
        map={r => ({ name: displayNameOf('besuche', r.fields as Record<string, unknown>) || appLabel('besuche'), meta: displayPart(r.fields.beginn) })}
        onOpen={onOpenBesuche}
        onAdd={onAddBesuche}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('protokoll')}
        items={protokollList.filter(r => extractRecordId(r.fields.betreute_person) === record.record_id)}
        map={r => ({ name: displayNameOf('protokoll', r.fields as Record<string, unknown>) || appLabel('protokoll'), meta: undefined })}
        onOpen={onOpenProtokoll}
        onAdd={onAddProtokoll}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('aufgaben')}
        items={aufgabenList.filter(r => extractRecordId(r.fields.betreute_person) === record.record_id)}
        map={r => ({ name: displayNameOf('aufgaben', r.fields as Record<string, unknown>) || appLabel('aufgaben'), meta: displayPart(r.fields.faellig_am) })}
        onOpen={onOpenAufgaben}
        onAdd={onAddAufgaben}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.BETREUTE_PERSONEN} recordId={record.record_id} readOnly={!perms.canWrite('betreute_personen')} />
    </>
  );
}
