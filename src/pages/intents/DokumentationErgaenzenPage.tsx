/**
 * Dokumentation ergänzen — 3-Schritt-Wizard.
 * Steps: 1) Gespeicherte Dokumentation wählen → 2) Ergänzenden Text diktieren oder tippen → 3) Prüfen & speichern.
 * Reads: dokumentationen (Auswahl). Writes: dokumentationen (art = ergaenzung, bezug_dokumentation = Auswahl).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup } from '@/lib/journey';
import { useDokumentationErgaenzenFlow } from '@/lib/journey/flows/DokumentationErgaenzen';
import { tx } from '@/i18n';

export default function DokumentationErgaenzenPage() {
  const [step, setStep] = useState(1);
  const flow = useDokumentationErgaenzenFlow({
    steps: { bezug_dokumentation: 1, besuch: 2, text: 2, eingabeart: 2, diktat_geprueft: 2 },
    items: {
      bezug_dokumentation: (r, ctx) => ({
        id: r.id,
        title: fieldText(r, 'text').slice(0, 80) || tx('Dokumentation ohne Text'),
        subtitle: [ctx.ref('besuch'), fieldLookup(r, 'art')?.label].filter(Boolean).join(' · '),
      }),
    },
  });

  return (
    <IntentWizardShell
      title={tx('Dokumentation ergänzen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine gespeicherte Dokumentation durch einen neuen Text ergänzen.'),
        needs: [tx('Die bestehende Dokumentation'), tx('Den ergänzenden Text')],
      }}
    >
      <WizardStep label={tx('Dokumentation')} description={tx('Welche gespeicherte Dokumentation willst du ergänzen?')}>
        <EntitySelectStep
          {...flow.picks.bezug_dokumentation.select}
          {...flow.pick('bezug_dokumentation')}
          searchPlaceholder={tx('Text durchsuchen …')}
        />
      </WizardStep>
      <WizardStep
        label={tx('Ergänzung')}
        description={tx('Diktiere oder tippe, was ergänzt werden soll.')}
        needs={['bezug_dokumentation']}
      >
        <div className="space-y-4">
          <Bound form={flow.forms.dokumentationen} name="besuch" />
          <Bound form={flow.forms.dokumentationen} name="text" rows={6} />
          <Bound form={flow.forms.dokumentationen} name="eingabeart" />
          <Bound form={flow.forms.dokumentationen} name="diktat_geprueft" />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>
      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'art', label: tx('Art'), value: tx('Ergänzung') }]}
            whatHappensNext={tx('Die Ergänzung wird als eigene Dokumentation gespeichert, die ursprüngliche bleibt unverändert.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          title={tx('Ergänzung gespeichert')}
          next={[
            { label: tx('KI-Vorschläge prüfen'), href: '#/intents/vorschlaege-pruefen' },
            { label: tx('Dokumentation erfassen'), href: '#/intents/dokumentation-erfassen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
