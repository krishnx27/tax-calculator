import { useState, type FormEvent } from 'react';
import { ACTIVE_TAX_CONFIG } from '../../engine/taxConfig';
import { parseCurrencyInput } from '../../utils/currencyInput';
import { formatINR } from '../../utils/formatINR';
import type { WizardDraft } from '../../types/wizard';
import { CurrencyInput } from '../CurrencyInput';
import { StepFaq } from '../StepFaq';

interface StepProps {
  draft: WizardDraft;
  onUpdate: (patch: Partial<WizardDraft>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step08LoansNps({ draft, onUpdate, onBack, onNext }: StepProps) {
  const [errors, setErrors] = useState<{ home?: string; nps?: string; edu?: string }>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErr: typeof errors = {};

    if (draft.hasHomeLoan) {
      const c = parseCurrencyInput(draft.homeLoanInterestRaw, {
        required: false,
        fieldLabel: 'home loan interest',
      });
      if (!c.valid) nextErr.home = c.error;
    }
    if (draft.hasPersonalNps) {
      const c = parseCurrencyInput(draft.nps80CCD1BRaw, {
        required: false,
        fieldLabel: 'personal NPS',
      });
      if (!c.valid) nextErr.nps = c.error;
    }
    if (draft.hasEducationLoan) {
      const c = parseCurrencyInput(draft.educationLoan80ERaw, {
        required: false,
        fieldLabel: 'education loan interest',
      });
      if (!c.valid) nextErr.edu = c.error;
    }

    setErrors(nextErr);
    if (!nextErr.home && !nextErr.nps && !nextErr.edu) {
      onNext();
    }
  };

  return (
    <form className="wizard-step-form" onSubmit={handleSubmit} noValidate>
      <div className="step-kicker">LOANS &amp; VOLUNTARY NPS · STEP 8 OF 10</div>
      <div className="step-intro">
        <h2>Home Loan Interest, Education Loan, or Personal NPS?</h2>
        <p>
          Optional deductions available under the Old Regime (new regime skips these in exchange for
          lower slab rates).
        </p>
      </div>

      <div className="checklist-cards">
        <div className={`check-card ${draft.hasHomeLoan ? 'is-checked' : ''}`}>
          <label className="check-card__toggle">
            <input
              type="checkbox"
              checked={draft.hasHomeLoan}
              onChange={(e) => onUpdate({ hasHomeLoan: e.target.checked })}
            />
            <div>
              <div className="check-card__title-row">
                <strong>Home Loan Interest (Self-Occupied)</strong>
                <span className="section-chip">SECTION 24(B)</span>
              </div>
              <span className="check-card__desc">
                Interest paid on housing loan, capped at{' '}
                {formatINR(ACTIVE_TAX_CONFIG.oldRegime.homeLoan24bMax)}/year.
              </span>
            </div>
          </label>
          {draft.hasHomeLoan && (
            <div className="check-card__body">
              <CurrencyInput
                id="step8-homeloan"
                label="Annual home loan interest paid"
                value={draft.homeLoanInterestRaw}
                placeholder="e.g. 2,00,000"
                helperText={`Max ${formatINR(ACTIVE_TAX_CONFIG.oldRegime.homeLoan24bMax)}`}
                error={errors.home}
                onChange={(homeLoanInterestRaw) => onUpdate({ homeLoanInterestRaw })}
              />
            </div>
          )}
        </div>

        <div className={`check-card ${draft.hasPersonalNps ? 'is-checked' : ''}`}>
          <label className="check-card__toggle">
            <input
              type="checkbox"
              checked={draft.hasPersonalNps}
              onChange={(e) => onUpdate({ hasPersonalNps: e.target.checked })}
            />
            <div>
              <div className="check-card__title-row">
                <strong>Personal NPS Contribution</strong>
                <span className="section-chip">SECTION 80CCD(1B)</span>
              </div>
              <span className="check-card__desc">
                Extra deduction up to {formatINR(ACTIVE_TAX_CONFIG.oldRegime.personalNps80CCD1BMax)}{' '}
                over and above Section 80C.
              </span>
            </div>
          </label>
          {draft.hasPersonalNps && (
            <div className="check-card__body">
              <CurrencyInput
                id="step8-nps1b"
                label="Annual personal NPS Tier-I deposit"
                value={draft.nps80CCD1BRaw}
                placeholder="e.g. 50,000"
                helperText={`Max ${formatINR(ACTIVE_TAX_CONFIG.oldRegime.personalNps80CCD1BMax)}`}
                error={errors.nps}
                onChange={(nps80CCD1BRaw) => onUpdate({ nps80CCD1BRaw })}
              />
            </div>
          )}
        </div>

        <div className={`check-card ${draft.hasEducationLoan ? 'is-checked' : ''}`}>
          <label className="check-card__toggle">
            <input
              type="checkbox"
              checked={draft.hasEducationLoan}
              onChange={(e) => onUpdate({ hasEducationLoan: e.target.checked })}
            />
            <div>
              <div className="check-card__title-row">
                <strong>Education Loan Interest</strong>
                <span className="section-chip">SECTION 80E</span>
              </div>
              <span className="check-card__desc">
                100% of interest paid on higher-education loan (no upper rupee cap).
              </span>
            </div>
          </label>
          {draft.hasEducationLoan && (
            <div className="check-card__body">
              <CurrencyInput
                id="step8-edu80e"
                label="Annual education loan interest paid"
                value={draft.educationLoan80ERaw}
                placeholder="e.g. 40,000"
                error={errors.edu}
                onChange={(educationLoan80ERaw) => onUpdate({ educationLoan80ERaw })}
              />
            </div>
          )}
        </div>
      </div>

      <div className="wizard-actions">
        <button type="button" className="btn btn--secondary" onClick={onBack}>
          ← Back
        </button>
        <button type="submit" className="btn btn--primary">
          Continue →
        </button>
      </div>

      <StepFaq step={8} />
    </form>
  );
}
