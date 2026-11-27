/**
 * Besuch durchführen — 6-Schritt-Wizard.
 * Steps: 1) Betreuungsperson wählen → 2) Betreute Person wählen → 3) Besuch beginnen →
 * 4) Allergien, Hinweise & Ansprechperson ansehen → 5) Maßnahmen abhaken (erledigt / nicht durchgeführt + Grund) → 6) Prüfen & beenden.
 * Reads: personen, betreute_personen, pflegeplan. Writes: besuche (create + Ende), durchfuehrung_der_massnahmen (je Maßnahme ein Eintrag).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, Field, ListEntries, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IconAlertTriangle, IconPhone, IconKey } from '@tabler/icons-react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { Field } from '@/components/blocks/Field';
import { ListEntries } from '@/components/blocks/ListEntries';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldDate, fieldRef, fieldLookup, todayIso } from '@/lib/journey';
import { useBesuchDurchfuehrenFlow } from '@/lib/journey/flows/BesuchDurchfuehren';
import { tx } from '@/i18n';

export default function BesuchDurchfuehrenPage() {
  const [step, setStep] = useState(1);
  const [personId, setPersonId] = useState<string | null>(null);

  const flow = useBesuchDurchfuehrenFlow({
    steps: { betreuungsperson: 1, betreute_person: 2, auswahlart: 3, massnahme: 5, status: 5, grund: 5 },
    initial: { auswahlart: 'liste' },
    items: {
      betreuungsperson: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: fieldLookup(r, 'systemrolle')?.label,
      }),
      betreute_person: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: fieldDate(r, 'letzter_besuch')
          ? tx`Letzter Besuch: ${(fieldDate(r, 'letzter_besuch') ?? '').slice(0, 10)}`
          : tx('Noch kein Besuch'),
      }),
      massnahme: r => ({
        id: r.id,
        title: fieldText(r, 'massnahme'),
        subtitle: [fieldText(r, 'uhrzeit'), fieldLookup(r, 'haeufigkeit')?.label].filter(Boolean).join(' · ') || undefined,
      }),
      besuche2: r => ({ id: r.id, title: fieldDate(r, 'beginn') ?? r.id }),
    },
    where: {
      // nur betreute Personen mit laufender Betreuung
      betreute_person: r => {
        const bis = fieldDate(r, 'betreuung_bis');
        return !bis || bis >= todayIso();
      },
      // nur Maßnahmen der gewählten Person
      massnahme: r => !personId || fieldRef(r, 'betreute_person') === personId,
      // nur noch offene Besuche
      besuche2: r => !fieldDate(r, 'ende'),
    },
  });

  const besuch = flow.forms.besuche;
  const bpId = (besuch.get('betreute_person') as string | null) ?? personId;
  const person = bpId ? flow.picks.betreute_person.recordOf(bpId) : undefined;
  const ansprech = person ? flow.picks.betreute_person.refLabel(person, 'ansprechperson') : undefined;
  const ersatz = person ? flow.picks.betreute_person.refLabel(person, 'ersatz_ansprechperson') : undefined;

  return (
    <IntentWizardShell
      title={tx('Besuch durchführen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Besuch beginnen, Maßnahmen abhaken und den Besuch beenden.'),
        needs: [tx('Deine Betreuungsperson'), tx('Die betreute Person')],
      }}
    >
      <WizardStep label={tx('Betreuungsperson')} description={tx('Wer führt den Besuch durch?')}>
        <EntitySelectStep
          {...flow.picks.betreuungsperson.select}
          {...flow.pick('betreuungsperson')}
          avatar="initials"
          searchPlaceholder={tx('Name suchen …')}
        />
      </WizardStep>

      <WizardStep label={tx('Betreute Person')} description={tx('Wen besuchst du jetzt?')} needs={['betreuungsperson']}>
        <EntitySelectStep
          {...flow.picks.betreute_person.select}
          {...flow.pick('betreute_person')}
          onSelect={id => {
            setPersonId(id);
            flow.pick('betreute_person').onSelect(id);
          }}
          avatar="initials"
          searchPlaceholder={tx('Vor- oder Nachname …')}
        />
      </WizardStep>

      <WizardStep label={tx('Besuch beginnen')} description={tx('Wie hast du die Person gefunden?')} needs={['betreute_person']}>
        <div className="space-y-4">
          <Bound form={besuch} name="auswahlart" />
          <p className="text-sm text-muted-foreground">{tx('Der Beginn wird automatisch mit der aktuellen Uhrzeit gesetzt.')}</p>
          <StepNav onBack={() => setStep(2)} onNext={() => flow.validateStep(3)} nextStepLabel={tx('Hinweise')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Hinweise')} description={tx('Das solltest du vor den Maßnahmen wissen.')} needs={['betreute_person']}>
        <div className="space-y-3">
          {person ? (
            <>
              <div className="rounded-2xl border bg-card p-4 overflow-hidden">
                <div className="flex items-center gap-2 font-medium">
                  <IconAlertTriangle size={18} className="shrink-0 text-amber-600" />
                  {tx('Allergien')}
                </div>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm">
                  {fieldText(person, 'allergien') || tx('Keine Allergien eingetragen')}
                </p>
              </div>
              <div className="rounded-2xl border bg-card p-4 overflow-hidden">
                <div className="flex items-center gap-2 font-medium">
                  <IconKey size={18} className="shrink-0 text-muted-foreground" />
                  {tx('Zugangshinweise')}
                </div>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm">
                  {fieldText(person, 'zugangshinweise') || tx('Keine Hinweise eingetragen')}
                </p>
              </div>
              <div className="rounded-2xl border bg-card p-4 overflow-hidden">
                <div className="flex items-center gap-2 font-medium">
                  <IconPhone size={18} className="shrink-0 text-muted-foreground" />
                  {tx('Ansprechperson')}
                </div>
                <p className="mt-1 break-words text-sm">{ansprech ?? tx('Keine Ansprechperson eingetragen')}</p>
                {ersatz && <p className="break-words text-sm text-muted-foreground">{tx`Ersatz: ${ersatz}`}</p>}
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">{tx('Die Angaben zur Person sind nicht geladen. Wähle die Person erneut aus.')}</p>
          )}
          <StepNav onBack={() => setStep(3)} onNext={() => undefined} nextStepLabel={tx('Maßnahmen')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Maßnahmen')} description={tx('Markiere jede Maßnahme als erledigt oder nicht durchgeführt — bei „nicht durchgeführt“ mit kurzem Grund.')} needs={['betreute_person']}>
        <div className="space-y-4">
          <ListEntries list={flow.lists.durchfuehrung_der_massnahmen} addLabel={tx('Maßnahme hinzufügen')}>
            <Field form={flow.forms.durchfuehrung_der_massnahmen} name="massnahme">
              <EntitySelectStep
                {...flow.picks.massnahme.select}
                {...flow.pick('massnahme')}
                avatar="none"
                searchPlaceholder={tx('Maßnahme suchen …')}
              />
            </Field>
            <Bound form={flow.forms.durchfuehrung_der_massnahmen} name="status" />
            <Bound form={flow.forms.durchfuehrung_der_massnahmen} name="grund" hint={tx('Kurz erklären, warum die Maßnahme nicht durchgeführt wurde')} />
          </ListEntries>
          <StepNav onBack={() => setStep(4)} onNext={() => flow.validateStep(5)} nextStepLabel={tx('Prüfen')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')} description={tx('Alles richtig? Dann beende den Besuch.')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            variants={flow.actions}
            whatHappensNext={tx('Der Besuch und alle abgehakten Maßnahmen werden gespeichert, das Ende wird automatisch gesetzt.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Dokumentation erfassen'), href: '#/intents/dokumentation-erfassen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
          whatHappensNext={tx('Halte als Nächstes fest, was beim Besuch passiert ist.')}
        />
      )}
    </IntentWizardShell>
  );
}
