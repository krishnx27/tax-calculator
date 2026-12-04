export type WizardStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export const STEP_TITLES: Record<WizardStep, string> = {
  1: 'Age & Status',
  2: 'Salary Details',
  3: 'Salary Components',
  4: 'Other Income',
  5: 'Rent & HRA',
  6: 'Section 80C',
  7: 'Health Insurance (80D)',
  8: 'Loans & NPS',
  9: 'Tax Regime',
  10: 'TDS & Tax Paid',
};

interface WizardStepperProps {
  currentStep: WizardStep;
  onJumpToStep?: (step: WizardStep) => void;
}

export function WizardStepper({ currentStep, onJumpToStep }: WizardStepperProps) {
  const steps: WizardStep[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const progressPct = Math.round((currentStep / 10) * 100);

  return (
    <div className="wizard-stepper" aria-label="Wizard progress">
      <div className="wizard-stepper__meta">
        <span className="step-counter">
          Step {currentStep} of 10 · {STEP_TITLES[currentStep]}
        </span>
        <div className="step-dots" aria-hidden="true">
          {steps.map((s) => (
            <button
              key={s}
              type="button"
              tabIndex={s <= currentStep ? 0 : -1}
              title={`Step ${s}: ${STEP_TITLES[s]}`}
              disabled={s > currentStep && !onJumpToStep}
              className={`step-dot ${
                s === currentStep ? 'is-current' : s < currentStep ? 'is-done' : ''
              }`}
              onClick={() => onJumpToStep?.(s)}
            />
          ))}
        </div>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={10}
        aria-valuenow={currentStep}
        aria-valuetext={`Step ${currentStep} of 10: ${STEP_TITLES[currentStep]}`}
      >
        <div className="progress-fill" style={{ width: `${progressPct}%` }} />
      </div>
    </div>
  );
}
