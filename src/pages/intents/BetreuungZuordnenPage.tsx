/**
 * Betreuung zuordnen — 3-Schritt-Wizard mit Prüfen-Schritt.
 * Steps: 1) Betreute Person wählen → 2) Betreuungsperson wählen → 3) Art, Gültigkeit, Auftraggeber und Hinweis → 4) Prüfen & anlegen.
 * Reads: betreute_personen, personen, qualifikationen. Writes: zuordnungen (via useBetreuungZuordnenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, Field, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { Field } from '@/components/blocks/Field';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup, fieldDate, todayIso } from '@/lib/journey';
import { useBetreuungZuordnenFlow } from '@/lib/journey/flows/BetreuungZuordnen';
import { tx } from '@/i18n';

export default function BetreuungZuordnenPage() {
  const [step, setStep] = useState(1);
  const heute = todayIso();

  const flow = useBetreuungZuordnenFlow({
    steps: { betreute_person: 1, betreuungsperson: 2, beauftragt_von: 3, art: 3, gueltig_ab: 3, gueltig_bis: 3, hinweis: 3 },
    items: {
      betreute_person: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: [fieldText(r, 'plz'), fieldText(r, 'ort')].filter(Boolean).join(' '),
      }),
      betreuungsperson: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: fieldLookup(r, 'systemrolle')?.label,
      }),
      beauftragt_von: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: fieldLookup(r, 'systemrolle')?.label,
      }),
    },
    where: {
      // nur Personen, deren Betreuungszeitraum noch läuft (kein Ende oder Ende nicht vor heute)
      betreute_person: r => {
        const bis = fieldDate(r, 'betreuung_bis');
        return !bis || bis >= heute;
      },
    },
  });

  return (
    <IntentWizardShell
      title={tx('Betreuung zuordnen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Einer betreuten Person eine Hauptbetreuung oder Vertretung zuordnen.'),
        needs: [tx('Betreute Person'), tx('Betreuungsperson mit gültiger Qualifikation'), tx('Beginn der Zuordnung')],
      }}
    >
      <WizardStep label={tx('Betreute Person')} description={tx('Für wen soll eine Betreuung zugeordnet werden?')}>
        <EntitySelectStep
          {...flow.picks.betreute_person.select}
          {...flow.pick('betreute_person')}
          searchPlaceholder={tx('Name suchen …')}
        />
      </WizardStep>

      <WizardStep label={tx('Betreuungsperson')} description={tx('Wer übernimmt die Betreuung? Nur Personen mit gültiger Qualifikation sind zulässig.')} needs={['betreute_person']}>
        <EntitySelectStep
          {...flow.picks.betreuungsperson.select}
          {...flow.pick('betreuungsperson')}
          searchPlaceholder={tx('Name suchen …')}
        />
      </WizardStep>

      <WizardStep label={tx('Details')} description={tx('Art und Zeitraum festlegen, optional mit Hinweis.')} needs={['betreute_person', 'betreuungsperson']}>
        <div className="space-y-4">
          <Bound form={flow.forms.zuordnungen} name="art" />
          <Bound form={flow.forms.zuordnungen} name="gueltig_ab" />
          <Bound form={flow.forms.zuordnungen} name="gueltig_bis" />
          <Field form={flow.forms.zuordnungen} name="beauftragt_von">
            <EntitySelectStep
              {...flow.picks.beauftragt_von.select}
              {...flow.pick('beauftragt_von')}
              searchPlaceholder={tx('Name suchen …')}
            />
          </Field>
          <Bound form={flow.forms.zuordnungen} name="hinweis" rows={3} />
          <StepNav
            onBack={() => setStep(2)}
            onNext={() => flow.validateStep(3)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Die Zuordnung gilt ab dem gewählten Datum für die betreute Person.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Besuch durchführen'), href: '#/intents/besuch-durchfuehren' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
