/**
 * Dokumentation erfassen — 4-Schritt-Wizard.
 * Steps: 1) Besuch wählen → 2) Text diktieren oder tippen → 3) Diktat prüfen und freigeben → 4) Prüfen & speichern.
 * Reads: besuche (Person, Beginn, Ende). Writes: dokumentationen (art = erstfassung, vom Hook gesetzt).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 * Hinweis: Das Datenmodell kennt kein Datei-Feld an Dokumentationen — Anhänge werden hier nicht geschrieben.
 */
import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldDate } from '@/lib/journey';
import { useDokumentationErfassenFlow } from '@/lib/journey/flows/DokumentationErfassen';
import { tx } from '@/i18n';

function shortDateTime(iso: string | null): string {
  if (!iso) return '';
  try {
    return format(parseISO(iso), 'dd.MM.yyyy HH:mm');
  } catch {
    return iso;
  }
}

export default function DokumentationErfassenPage() {
  const [step, setStep] = useState(1);
  const flow = useDokumentationErfassenFlow({
    steps: { besuch: 1, text: 2, eingabeart: 2, diktat_geprueft: 3 },
    items: {
      besuch: (b, ctx) => {
        const beginn = shortDateTime(fieldDate(b, 'beginn'));
        const ende = shortDateTime(fieldDate(b, 'ende'));
        return {
          id: b.id,
          title: ctx.ref('betreute_person') ?? tx('Besuch'),
          subtitle: [beginn, ende].filter(Boolean).join(' – '),
        };
      },
    },
  });
  const form = flow.forms.dokumentationen;
  const text = String(form.get('text') ?? '');

  return (
    <IntentWizardShell
      title={tx('Dokumentation erfassen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Halte nach dem Besuch fest, was passiert ist — nach dem Speichern bleibt der Text unverändert.'),
        needs: [tx('Den Besuch, zu dem du dokumentierst'), tx('Dein Diktat oder deinen Text')],
      }}
    >
      <WizardStep label={tx('Besuch')} description={tx('Zu welchem Besuch gehört die Dokumentation?')}>
        <EntitySelectStep
          {...flow.picks.besuch.select}
          {...flow.pick('besuch')}
          searchPlaceholder={tx('Besuch suchen …')}
        />
      </WizardStep>

      <WizardStep label={tx('Text')} description={tx('Diktiere oder tippe, was beim Besuch war.')} needs={['besuch']}>
        <div className="space-y-4">
          <Bound form={form} name="eingabeart" />
          <Bound form={form} name="text" rows={10} />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Prüfen und freigeben')}
          />
        </div>
      </WizardStep>

      <WizardStep
        label={tx('Freigabe')}
        description={tx('Lies den Text noch einmal durch. Nach dem Speichern kannst du ihn nicht mehr ändern.')}
        needs={['besuch', 'text']}
      >
        <div className="space-y-4">
          <div className="max-h-72 overflow-auto whitespace-pre-wrap rounded-2xl border bg-secondary/40 p-4 text-sm">
            {text || tx('Noch kein Text erfasst.')}
          </div>
          <Bound form={form} name="diktat_geprueft" />
          <StepNav
            onBack={() => setStep(2)}
            onNext={() => flow.validateStep(3)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Speichern')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'art', label: tx('Art'), value: tx('Erstfassung') }]}
            whatHappensNext={tx('Die Dokumentation wird dem Besuch zugeordnet und ist danach unveränderlich.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('KI-Vorschläge prüfen'), href: '#/intents/vorschlaege-pruefen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
          whatHappensNext={tx('Aus deinem Text kann die KI Aufgabenvorschläge ableiten.')}
        />
      )}
    </IntentWizardShell>
  );
}
