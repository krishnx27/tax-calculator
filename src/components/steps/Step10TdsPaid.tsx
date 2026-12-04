import { useState, type FormEvent } from 'react';
import type { TaxResult } from '../../engine/taxEngine';
import { parseCurrencyInput } from '../../utils/currencyInput';
import { formatINR } from '../../utils/formatINR';
import type { WizardDraft } from '../../types/wizard';
import { CurrencyInput } from '../CurrencyInput';
import { StepFaq } from '../StepFaq';

interface StepProps {
  draft: WizardDraft;
  liveResult: TaxResult;
  onUpdate: (patch: Partial<WizardDraft>) => void;
  onBack: () => void;
  onFinish: () => void;
}

export function Step10TdsPaid({
  draft,
  liveResult,
  onUpdate,
  onBack,
  onFinish,
}: StepProps) {
  const [errors, setErrors] = useState<{ salary?: string; other?: string; adv?: string }>({});

  const activeTotalTax =
    liveResult.recommended === 'old'
      ? (liveResult.old?.totalTax ?? 0)
      : (liveResult.new?.totalTax ?? liveResult.old?.totalTax ?? 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.hasTdsPaid) {
      onFinish();
      return;
    }

    const nextErr: typeof errors = {};
    const c1 = parseCurrencyInput(draft.tdsSalaryRaw, {
      required: false,
      fieldLabel: 'salary TDS',
    });
    if (!c1.valid) nextErr.salary = c1.error;

    const c2 = parseCurrencyInput(draft.tdsOtherRaw, {
      required: false,
      fieldLabel: 'bank/other TDS',
    });
    if (!c2.valid) nextErr.other = c2.error;

    const c3 = parseCurrencyInput(draft.advanceTaxRaw, {
      required: false,
      fieldLabel: 'advance tax',
    });
    if (!c3.valid) nextErr.adv = c3.error;

    setErrors(nextErr);
    if (!nextErr.salary && !nextErr.other && !nextErr.adv) {
      onFinish();
    }
  };

  return (
    <form className="wizard-step-form" onSubmit={handleSubmit} noValidate>
      <div className="step-kicker">TDS DEDUCTED · STEP 10 OF 10</div>
      <div className="step-intro">
        <h2>Almost done! Has any tax already been deducted?</h2>
        <p>
          Your employer (salary Form 16), bank (FD interest), or advance tax challans may have
          already paid part of your tax. Subtracting this tells you your exact{' '}
          <strong>Payable vs Refund</strong>.
        </p>
      </div>

      <div className="yesno-block">
        <div className="yesno-grid">
          <button
            type="button"
            className={`yesno-btn ${draft.hasTdsPaid ? 'is-selected' : ''}`}
            onClick={() => onUpdate({ hasTdsPaid: true })}
          >
            Yes, enter TDS / Tax Paid
          </button>
          <button
            type="button"
            className={`yesno-btn ${!draft.hasTdsPaid ? 'is-selected' : ''}`}
            onClick={() => {
              onUpdate({ hasTdsPaid: false });
              setErrors({});
            }}
          >
            No TDS Paid
          </button>
        </div>
      </div>

      {draft.hasTdsPaid && (
        <div className="stack-md">
          <CurrencyInput
            id="step10-tds-salary"
            label="TDS deducted by employer on Salary (Form 16)"
            value={draft.tdsSalaryRaw}
            placeholder="e.g. 85,000"
            error={errors.salary}
            onChange={(tdsSalaryRaw) => onUpdate({ tdsSalaryRaw })}
          />
          <CurrencyInput
            id="step10-tds-other"
            label="TDS deducted by Bank / Others (FD, Freelance · Form 26AS / AIS)"
            value={draft.tdsOtherRaw}
            placeholder="e.g. 3,000"
            error={errors.other}
            onChange={(tdsOtherRaw) => onUpdate({ tdsOtherRaw })}
          />
          <CurrencyInput
            id="step10-advance-tax"
            label="Advance Tax / Self-Assessment Tax already paid"
            value={draft.advanceTaxRaw}
            placeholder="0"
            error={errors.adv}
            onChange={(advanceTaxRaw) => onUpdate({ advanceTaxRaw })}
          />
        </div>
      )}

      <div className="final-cta-card">
        <div className="final-cta-card__label">
          Your calculated tax liability is <strong>{formatINR(activeTotalTax)}</strong>
        </div>
        <button type="submit" className="btn btn--primary btn--full">
          View Final Result →
        </button>
      </div>

      <div className="wizard-actions">
        <button type="button" className="btn btn--secondary" onClick={onBack}>
          ← Back
        </button>
      </div>

      <StepFaq step={10} />
    </form>
  );
}
