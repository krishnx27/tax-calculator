import { useEffect, useRef, useState } from 'react';
import { ACTIVE_TAX_CONFIG } from '../engine/taxConfig';
import { computeTax } from '../engine/taxEngine';
import {
  buildTaxInputFromDraft,
  INITIAL_WIZARD_DRAFT,
  type WizardDraft,
} from '../types/wizard';
import { LiveSidebar } from './LiveSidebar';
import { Step4Results } from './Step4Results';
import { WizardStepper, type WizardStep } from './WizardStepper';
import { Step01Profile } from './steps/Step01Profile';
import { Step02Salary } from './steps/Step02Salary';
import { Step03SalaryComponents } from './steps/Step03SalaryComponents';
import { Step04OtherIncome } from './steps/Step04OtherIncome';
import { Step05RentHra } from './steps/Step05RentHra';
import { Step06Section80C } from './steps/Step06Section80C';
import { Step07Section80D } from './steps/Step07Section80D';
import { Step08LoansNps } from './steps/Step08LoansNps';
import { Step09RegimeReview } from './steps/Step09RegimeReview';
import { Step10TdsPaid } from './steps/Step10TdsPaid';

type WizardView = WizardStep | 'results';

export function TaxWizard() {
  const [view, setView] = useState<WizardView>(1);
  const [draft, setDraft] = useState<WizardDraft>(INITIAL_WIZARD_DRAFT);

  const cardRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    cardRef.current?.focus({ preventScroll: false });
  }, [view]);

  const updateDraft = (patch: Partial<WizardDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleReset = () => {
    setDraft(INITIAL_WIZARD_DRAFT);
    setView(1);
  };

  // Live calculation always computes both regimes for the right-hand Live Sidebar
  const liveComparisonResult = computeTax(
    { ...buildTaxInputFromDraft(draft), regimeChoice: 'both' },
    ACTIVE_TAX_CONFIG,
  );

  // Final report honors user's Step 9 regimeChoice
  const finalResult =
    view === 'results'
      ? computeTax(buildTaxInputFromDraft(draft), ACTIVE_TAX_CONFIG)
      : null;

  if (view === 'results' && finalResult) {
    return (
      <section className="wizard-section" aria-label="Final tax report">
        <div className="card results-container-card" ref={cardRef} tabIndex={-1}>
          <Step4Results
            result={finalResult}
            onCompareBoth={() => updateDraft({ regimeChoice: 'both' })}
            onBackToEdit={() => setView(10)}
            onStartOver={handleReset}
          />
        </div>
      </section>
    );
  }

  return (
    <section className="wizard-section" aria-label="10-step income tax calculator">
      <div className="wizard-two-col">
        <div className="card wizard-main-card" ref={cardRef} tabIndex={-1}>
          <WizardStepper
            currentStep={view as WizardStep}
            onJumpToStep={(step) => {
              if (step <= (view as number)) {
                setView(step);
              }
            }}
          />

          {view === 1 && (
            <Step01Profile
              draft={draft}
              onUpdate={updateDraft}
              onNext={() => setView(2)}
            />
          )}
          {view === 2 && (
            <Step02Salary
              draft={draft}
              onUpdate={updateDraft}
              onBack={() => setView(1)}
              onNext={() => setView(3)}
            />
          )}
          {view === 3 && (
            <Step03SalaryComponents
              draft={draft}
              onUpdate={updateDraft}
              onBack={() => setView(2)}
              onNext={() => setView(4)}
            />
          )}
          {view === 4 && (
            <Step04OtherIncome
              draft={draft}
              onUpdate={updateDraft}
              onBack={() => setView(3)}
              onNext={() => setView(5)}
            />
          )}
          {view === 5 && (
            <Step05RentHra
              draft={draft}
              onUpdate={updateDraft}
              onBack={() => setView(4)}
              onNext={() => setView(6)}
            />
          )}
          {view === 6 && (
            <Step06Section80C
              draft={draft}
              onUpdate={updateDraft}
              onBack={() => setView(5)}
              onNext={() => setView(7)}
            />
          )}
          {view === 7 && (
            <Step07Section80D
              draft={draft}
              onUpdate={updateDraft}
              onBack={() => setView(6)}
              onNext={() => setView(8)}
            />
          )}
          {view === 8 && (
            <Step08LoansNps
              draft={draft}
              onUpdate={updateDraft}
              onBack={() => setView(7)}
              onNext={() => setView(9)}
            />
          )}
          {view === 9 && (
            <Step09RegimeReview
              draft={draft}
              liveResult={liveComparisonResult}
              onUpdate={updateDraft}
              onBack={() => setView(8)}
              onNext={() => setView(10)}
            />
          )}
          {view === 10 && (
            <Step10TdsPaid
              draft={draft}
              liveResult={liveComparisonResult}
              onUpdate={updateDraft}
              onBack={() => setView(9)}
              onFinish={() => setView('results')}
            />
          )}
        </div>

        <LiveSidebar result={liveComparisonResult} />
      </div>
    </section>
  );
}
