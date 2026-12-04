import type { FormEvent } from 'react';
import { AGE_CATEGORIES, type ResidencyStatus } from '../../engine/taxConfig';
import type { EmploymentType } from '../../engine/taxEngine';
import type { WizardDraft } from '../../types/wizard';
import { StepFaq } from '../StepFaq';

interface StepProps {
  draft: WizardDraft;
  onUpdate: (patch: Partial<WizardDraft>) => void;
  onNext: () => void;
}

const RESIDENCY_OPTIONS: { value: ResidencyStatus; title: string; hint: string }[] = [
  {
    value: 'resident',
    title: 'Resident Indian',
    hint: 'Stayed in India 182+ days in FY 2025-26. Eligible for 87A rebate & senior limits.',
  },
  {
    value: 'nri',
    title: 'NRI (Non-Resident)',
    hint: 'Taxed on India-sourced income. No 87A rebate; ₹2.5L basic exemption in Old Regime.',
  },
];

const EMPLOYMENT_OPTIONS: { value: EmploymentType; title: string; hint: string }[] = [
  {
    value: 'salaried',
    title: 'Salaried',
    hint: 'Standard deduction ₹50k/₹75k + HRA & Employer NPS',
  },
  {
    value: 'pensioner',
    title: 'Pensioner',
    hint: 'Eligible for Standard Deduction ₹50k / ₹75k',
  },
  {
    value: 'business',
    title: 'Business / Freelance',
    hint: 'Consulting, profession, or business profit',
  },
  {
    value: 'other',
    title: 'Other / Investor',
    hint: 'Interest, rental, shares & capital gains only',
  },
];

export function Step01Profile({ draft, onUpdate, onNext }: StepProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onNext();
  };

  return (
    <form className="wizard-step-form" onSubmit={handleSubmit} noValidate>
      <div className="step-kicker">ABOUT YOU · STEP 1 OF 10</div>
      <div className="step-intro">
        <h2>Age, Residency &amp; Income Type</h2>
        <p>Your age and residency status determine your tax-free exemption limit and rebate eligibility.</p>
      </div>

      <fieldset className="employment-fieldset">
        <legend>Residency status (FY 2025-26)</legend>
        <div className="radio-cards radio-cards--two" role="radiogroup" aria-label="Residency status">
          {RESIDENCY_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={`radio-card ${draft.residencyStatus === opt.value ? 'is-selected' : ''}`}
            >
              <input
                type="radio"
                name="residencyStatus"
                value={opt.value}
                checked={draft.residencyStatus === opt.value}
                onChange={() => onUpdate({ residencyStatus: opt.value })}
              />
              <span className="radio-card__title">{opt.title}</span>
              <span className="radio-card__hint">{opt.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="employment-fieldset">
        <legend>Your age category</legend>
        <div className="radio-cards" role="radiogroup" aria-label="Age category">
          {AGE_CATEGORIES.map((age) => (
            <label
              key={age.id}
              className={`radio-card ${draft.ageCategory === age.id ? 'is-selected' : ''}`}
            >
              <input
                type="radio"
                name="ageCategory"
                value={age.id}
                checked={draft.ageCategory === age.id}
                onChange={() => onUpdate({ ageCategory: age.id })}
              />
              <span className="radio-card__title">{age.label}</span>
              <span className="radio-card__hint">{age.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="employment-fieldset">
        <legend>Primary employment type</legend>
        <div className="radio-cards radio-cards--two" role="radiogroup" aria-label="Employment type">
          {EMPLOYMENT_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={`radio-card ${draft.employmentType === opt.value ? 'is-selected' : ''}`}
            >
              <input
                type="radio"
                name="employmentType"
                value={opt.value}
                checked={draft.employmentType === opt.value}
                onChange={() => onUpdate({ employmentType: opt.value })}
              />
              <span className="radio-card__title">{opt.title}</span>
              <span className="radio-card__hint">{opt.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="wizard-actions">
        <span className="wizard-actions__spacer" />
        <button type="submit" className="btn btn--primary">
          Continue →
        </button>
      </div>

      <StepFaq step={1} />
    </form>
  );
}
