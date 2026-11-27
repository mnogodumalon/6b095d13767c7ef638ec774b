/**
 * Aufgabe bearbeiten — 3-Schritt-Wizard.
 * Steps: 1) Aktivierte Aufgabe wählen → 2) Zuständige Person ändern oder Status setzen → 3) Prüfen & abschließen.
 * Reads: aufgaben, personen. Writes: aufgaben (update, via useAufgabeBearbeitenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldLookup, fieldText } from '@/lib/journey';
import { useAufgabeBearbeitenFlow } from '@/lib/journey/flows/AufgabeBearbeiten';
import { tx } from '@/i18n';

const ELIGIBLE = ['aktiviert', 'zugeordnet', 'wartet_auf_arzt'];

export default function AufgabeBearbeitenPage() {
  const [step, setStep] = useState(1);
  const flow = useAufgabeBearbeitenFlow({
    steps: { aufgaben: 1, zustaendig: 2, status: 2 },
    where: {
      aufgaben: r => ELIGIBLE.includes(fieldLookup(r, 'status')?.key ?? ''),
    },
    items: {
      aufgaben: (r, ctx) => ({
        id: r.id,
        title: fieldText(r, 'titel'),
        subtitle: [ctx.ref('betreute_person'), fieldLookup(r, 'faellig_bei')?.label].filter(Boolean).join(' · '),
        status: fieldLookup(r, 'status') ?? undefined,
      }),
      zustaendig: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: fieldLookup(r, 'personentyp')?.label,
      }),
    },
  });

  return (
    <IntentWizardShell
      title={tx('Aufgabe bearbeiten')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine aktivierte Aufgabe zuordnen, auf „Wartet auf Arzt“ setzen oder erledigen.'),
        needs: [tx('Die Aufgabe, die du bearbeiten willst')],
      }}
    >
      <WizardStep label={tx('Aufgabe')} description={tx('Welche aktivierte Aufgabe willst du bearbeiten?')}>
        <EntitySelectStep
          {...flow.picks.aufgaben.select}
          {...flow.pick('aufgaben')}
          searchPlaceholder={tx('Titel suchen …')}
        />
      </WizardStep>
      <WizardStep
        label={tx('Zuordnung')}
        description={tx('Wähle die zuständige Person und den Status.')}
        needs={['aufgaben']}
      >
        <div className="space-y-6">
          <EntitySelectStep
            {...flow.picks.zustaendig.select}
            {...flow.pick('zustaendig')}
            searchPlaceholder={tx('Name suchen …')}
          />
          <Bound form={flow.forms.aufgaben} name="status" />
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
            variants={flow.actions}
            whatHappensNext={tx('Die Aufgabe erscheint sofort mit dem neuen Status und der zuständigen Person.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          actions={{ copy: false, print: false }}
          next={[
            { label: tx('Weitere Aufgabe bearbeiten'), onClick: () => { flow.reset(); setStep(1); } },
            { label: tx('KI-Vorschläge prüfen'), href: '#/intents/vorschlaege-pruefen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
