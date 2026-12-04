import { useState, type FormEvent } from 'react';
import { parseCurrencyInput } from '../../utils/currencyInput';
import type { WizardDraft } from '../../types/wizard';
import { AmountWithPeriod } from '../AmountWithPeriod';
import { CurrencyInput } from '../CurrencyInput';
import { StepFaq } from '../StepFaq';

interface StepProps {
  draft: WizardDraft;
  onUpdate: (patch: Partial<WizardDraft>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step03SalaryComponents({ draft, onUpdate, onBack, onNext }: StepProps) {
  const [errors, setErrors] = useState<{ hra?: string; profTax?: string; nps?: string }>({});
  const isSalaried = draft.employmentType === 'salaried';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isSalaried) {
      onNext();
      return;
    }

    const nextErr: typeof errors = {};
    if (draft.hasHraComponent) {
      const c = parseCurrencyInput(draft.hraReceivedRaw, { required: false, fieldLabel: 'HRA received' });
      if (!c.valid) nextErr.hra = c.error;
    }
    if (draft.hasProfTax) {
      const c = parseCurrencyInput(draft.profTaxRaw, { required: false, fieldLabel: 'professional tax' });
      if (!c.valid) nextErr.profTax = c.error;
    }
    if (draft.hasEmployerNps) {
      const c = parseCurrencyInput(draft.employerNpsRaw, { required: false, fieldLabel: 'employer NPS' });
      if (!c.valid) nextErr.nps = c.error;
    }

    setErrors(nextErr);
    if (!nextErr.hra && !nextErr.profTax && !nextErr.nps) {
      onNext();
    }
  };

  return (
    <form className="wizard-step-form" onSubmit={handleSubmit} noValidate>
      <div className="step-kicker">SALARY COMPONENTS · STEP 3 OF 10</div>
      <div className="step-intro">
        <h2>Does your salary slip show any of these?</h2>
        <p>
          {isSalaried
            ? 'Tick all components present on your payslip. Leave unused items unchecked and continue.'
            : 'These salary-slip allowances apply to salaried employees only — click Continue.'}
        </p>
      </div>

      {isSalaried ? (
        <div className="checklist-cards">
          <div className={`check-card ${draft.hasHraComponent ? 'is-checked' : ''}`}>
            <label className="check-card__toggle">
              <input
                type="checkbox"
                checked={draft.hasHraComponent}
                onChange={(e) => onUpdate({ hasHraComponent: e.target.checked })}
              />
              <div>
                <div className="check-card__title-row">
                  <strong>HRA — House Rent Allowance</strong>
                  <span className="section-chip">SECTION 10(13A)</span>
                </div>
                <span className="check-card__desc">
                  Part of your salary meant for rent. Can be tax-exempt in the Old Regime if you pay rent.
                </span>
              </div>
            </label>
            {draft.hasHraComponent && (
              <div className="check-card__body">
                <AmountWithPeriod
                  id="step3-hra-received"
                  label="How much HRA do you receive?"
                  value={draft.hraReceivedRaw}
                  period={draft.hraPeriod}
                  placeholder={draft.hraPeriod === 'monthly' ? 'e.g. 15,000' : 'e.g. 1,80,000'}
                  error={errors.hra}
                  onChangeValue={(hraReceivedRaw) => onUpdate({ hraReceivedRaw })}
                  onChangePeriod={(hraPeriod) => onUpdate({ hraPeriod })}
                />
              </div>
            )}
          </div>

          <div className={`check-card ${draft.hasProfTax ? 'is-checked' : ''}`}>
            <label className="check-card__toggle">
              <input
                type="checkbox"
                checked={draft.hasProfTax}
                onChange={(e) => onUpdate({ hasProfTax: e.target.checked })}
              />
              <div>
                <div className="check-card__title-row">
                  <strong>Professional Tax</strong>
                  <span className="section-chip">SECTION 16(III)</span>
                </div>
                <span className="check-card__desc">
                  State govt tax deducted from salary (usually ₹200/month, max ₹2,500/year · Old Regime).
                </span>
              </div>
            </label>
            {draft.hasProfTax && (
              <div className="check-card__body">
                <CurrencyInput
                  id="step3-prof-tax"
                  label="Annual Professional Tax deducted"
                  value={draft.profTaxRaw}
                  placeholder="2,400"
                  helperText="Capped at ₹2,500 per year."
                  error={errors.profTax}
                  onChange={(profTaxRaw) => onUpdate({ profTaxRaw })}
                />
              </div>
            )}
          </div>

          <div className={`check-card ${draft.hasEmployerNps ? 'is-checked' : ''}`}>
            <label className="check-card__toggle">
              <input
                type="checkbox"
                checked={draft.hasEmployerNps}
                onChange={(e) => onUpdate({ hasEmployerNps: e.target.checked })}
              />
              <div>
                <div className="check-card__title-row">
                  <strong>Employer NPS Contribution</strong>
                  <span className="section-chip section-chip--both">BOTH REGIMES · 80CCD(2)</span>
                </div>
                <span className="check-card__desc">
                  Company contribution to your NPS Tier-I (deductible up to 14% of Basic in New, 10% in Old).
                </span>
              </div>
            </label>
            {draft.hasEmployerNps && (
              <div className="check-card__body">
                <CurrencyInput
                  id="step3-employer-nps"
                  label="Annual Employer NPS contribution"
                  value={draft.employerNpsRaw}
                  placeholder="e.g. 60,000"
                  error={errors.nps}
                  onChange={(employerNpsRaw) => onUpdate({ employerNpsRaw })}
                />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="info-note">
          Skipped automatically for non-salaried profiles. Click Continue to add other income sources.
        </div>
      )}

      <div className="wizard-actions">
        <button type="button" className="btn btn--secondary" onClick={onBack}>
          ← Back
        </button>
        <button type="submit" className="btn btn--primary">
          Continue →
        </button>
      </div>

      <StepFaq step={3} />
    </form>
  );
}
