import type { FormEvent } from 'react';
import { ACTIVE_TAX_CONFIG } from '../../engine/taxConfig';
import type { RegimeChoice, TaxResult } from '../../engine/taxEngine';
import { formatINR } from '../../utils/formatINR';
import type { WizardDraft } from '../../types/wizard';
import { StepFaq } from '../StepFaq';

interface StepProps {
  draft: WizardDraft;
  liveResult: TaxResult;
  onUpdate: (patch: Partial<WizardDraft>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step09RegimeReview({
  draft,
  liveResult,
  onUpdate,
  onBack,
  onNext,
}: StepProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onNext();
  };

  const options: {
    value: RegimeChoice;
    badge?: string;
    title: string;
    description: string;
  }[] = [
    {
      value: 'both',
      badge: 'Recommended',
      title: 'Compare both & pick the lowest tax',
      description:
        'Shows New vs Old side by side in your final report and recommends whichever saves you more.',
    },
    {
      value: 'new',
      title: 'New Tax Regime only',
      description: `Lower slab rates, ${formatINR(ACTIVE_TAX_CONFIG.newRegime.standardDeduction)} standard deduction, and ${formatINR(ACTIVE_TAX_CONFIG.newRegime.rebate87A.taxableIncomeLimit)} 87A rebate (for residents).`,
    },
    {
      value: 'old',
      title: 'Old Tax Regime only',
      description:
        'Uses all your HRA, 80C, 80D, NPS, home loan §24(b), and interest deductions.',
    },
  ];

  const hasHighIncomeSurcharge =
    (liveResult.new?.surcharge ?? 0) > 0 || (liveResult.old?.surcharge ?? 0) > 0;

  return (
    <form className="wizard-step-form" onSubmit={handleSubmit} noValidate>
      <div className="step-kicker">REGIME CHOICE &amp; SURCHARGE · STEP 9 OF 10</div>
      <div className="step-intro">
        <h2>Which Tax Regime do you want in your final report?</h2>
        <p>
          Review your live comparison on the right. Most taxpayers keep{' '}
          <strong>Compare both</strong> selected.
        </p>
      </div>

      <fieldset className="employment-fieldset">
        <legend>Report mode</legend>
        <div className="regime-choice-list" role="radiogroup" aria-label="Tax regime choice">
          {options.map((opt) => (
            <label
              key={opt.value}
              className={`radio-card radio-card--row ${
                draft.regimeChoice === opt.value ? 'is-selected' : ''
              }`}
            >
              <input
                type="radio"
                name="regimeChoice"
                value={opt.value}
                checked={draft.regimeChoice === opt.value}
                onChange={() => onUpdate({ regimeChoice: opt.value })}
              />
              <div className="radio-card__header-line">
                <span className="radio-card__title">{opt.title}</span>
                {opt.badge && <span className="recommended-pill">{opt.badge}</span>}
              </div>
              <span className="radio-card__hint">{opt.description}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {hasHighIncomeSurcharge && (
        <div className="info-note">
          <strong>High-income Surcharge applied:</strong> Taxable income exceeds ₹50,00,000, so
          applicable Surcharge (with marginal relief and 15% cap on equity capital gains) + 4% Cess
          is included automatically.
        </div>
      )}

      <div className="wizard-actions">
        <button type="button" className="btn btn--secondary" onClick={onBack}>
          ← Back
        </button>
        <button type="submit" className="btn btn--primary">
          Continue to TDS →
        </button>
      </div>

      <StepFaq step={9} />
    </form>
  );
}
