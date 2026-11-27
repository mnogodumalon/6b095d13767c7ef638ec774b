/**
 * KI-Vorschläge prüfen — 4-Schritt-Wizard.
 * Steps: 1) Vorschlag wählen → 2) Textstelle prüfen & Aufgabe anpassen → 3) Zuordnen / wartet auf Arzt → 4) Aktivieren oder Verwerfen.
 * Reads: aufgaben (Status „vorgeschlagen“), personen. Writes: aufgaben (update, über useVorschlaegePruefenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, ChoiceGroup, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup } from '@/lib/journey';
import { useVorschlaegePruefenFlow } from '@/lib/journey/flows/VorschlaegePruefen';
import { tx } from '@/i18n';

export default function VorschlaegePruefenPage() {
  const [step, setStep] = useState(1);
  const flow = useVorschlaegePruefenFlow({
    steps: { aufgaben: 1, titel: 2, beschreibung: 2, faellig_bei: 2, faellig_am: 2, zustaendig: 3, status: 3 },
    items: {
      aufgaben: (a, ctx) => ({
        id: a.id,
        title: fieldText(a, 'titel') || tx('Ohne Titel'),
        subtitle: [ctx.ref('betreute_person'), fieldLookup(a, 'aufgabenart')?.label].filter(Boolean).join(' · '),
      }),
      zustaendig: p => ({
        id: p.id,
        title: `${fieldText(p, 'vorname')} ${fieldText(p, 'nachname')}`.trim(),
        subtitle: fieldLookup(p, 'personentyp')?.label,
      }),
    },
  });

  const aufgabe = flow.targets.aufgaben?.record;
  const textstelle = aufgabe ? fieldText(aufgabe, 'textstelle') : '';
  const faelligBei = flow.forms.aufgaben.get('faellig_bei');
  const faelligBeiKey = typeof faelligBei === 'string' ? faelligBei : (faelligBei as { key?: string } | null)?.key;

  return (
    <IntentWizardShell
      title={tx('KI-Vorschläge prüfen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{ description: tx('Prüfe jeden Vorschlag der KI mit seiner Textstelle und entscheide, was daraus wird.') }}
    >
      <WizardStep label={tx('Vorschlag')} description={tx('Welchen Vorschlag der KI möchtest du prüfen?')}>
        <EntitySelectStep
          {...flow.picks.aufgaben.select}
          {...flow.pick('aufgaben')}
          searchPlaceholder={tx('Titel suchen …')}
          emptyText={tx('Aktuell gibt es keine offenen Vorschläge zu prüfen.')}
        />
      </WizardStep>

      <WizardStep
        label={tx('Prüfen')}
        needs={['aufgaben']}
        description={tx('Lies die Textstelle und passe Titel, Beschreibung und Fälligkeit bei Bedarf an.')}
      >
        <div className="space-y-4">
          <div className="rounded-2xl border bg-secondary/40 p-4 overflow-hidden">
            <p className="text-xs font-medium text-muted-foreground">{tx('Textstelle als Beleg')}</p>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-foreground">
              {textstelle || tx('Zu diesem Vorschlag liegt keine Textstelle vor.')}
            </p>
          </div>
          <Bound form={flow.forms.aufgaben} name="titel" />
          <Bound form={flow.forms.aufgaben} name="beschreibung" rows={3} />
          <Bound form={flow.forms.aufgaben} name="faellig_bei" />
          {faelligBeiKey === 'datum' && <Bound form={flow.forms.aufgaben} name="faellig_am" />}
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Zuordnen')}
          />
        </div>
      </WizardStep>

      <WizardStep
        label={tx('Zuordnen')}
        needs={['aufgaben']}
        description={tx('Optional: Ordne die Aufgabe jemand anderem zu oder setze sie auf „wartet auf Arzt“.')}
      >
        <div className="space-y-4">
          <EntitySelectStep
            {...flow.picks.zustaendig.select}
            {...flow.pick('zustaendig')}
            searchPlaceholder={tx('Name suchen …')}
          />
          <Bound form={flow.forms.aufgaben} name="status" />
          <StepNav
            onBack={() => setStep(2)}
            onNext={() => flow.validateStep(3)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Entscheiden')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            variants={flow.actions}
            whatHappensNext={tx('Aktivierte Aufgaben liegen bei der zuständigen Person und sind für den nächsten Besuch fällig. Verworfene Vorschläge werden nicht weiterverfolgt.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          next={[
            { label: tx('Nächsten Vorschlag prüfen'), onClick: () => { flow.reset(); setStep(1); } },
            { label: tx('Aufgabe zuordnen oder erledigen'), href: '#/intents/aufgabe-bearbeiten' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
