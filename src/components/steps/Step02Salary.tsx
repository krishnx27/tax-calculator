import { useState, type FormEvent } from 'react';
import { parseCurrencyInput } from '../../utils/currencyInput';
import { formatINR } from '../../utils/formatINR';
import { toAnnualAmount, type WizardDraft } from '../../types/wizard';
import { AmountWithPeriod } from '../AmountWithPeriod';
import { CurrencyInput } from '../CurrencyInput';
import { StepFaq } from '../StepFaq';

interface StepProps {
  draft: WizardDraft;
  onUpdate: (patch: Partial<WizardDraft>) => void;
  onBack: () => void;
  onNext: () => void;
}

interface Step2Errors {
  grossSalary?: string;
  basicSalary?: string;
  bonus?: string;
  businessIncome?: string;
}

export function Step02Salary({ draft, onUpdate, onBack, onNext }: StepProps) {
  const [errors, setErrors] = useState<Step2Errors>({});

  const isSalaried = draft.employmentType === 'salaried';
  const isPensioner = draft.employmentType === 'pensioner';
  const isBusiness = draft.employmentType === 'business';
  const isOther = draft.employmentType === 'other';

  const validate = (): Step2Errors => {
    const next: Step2Errors = {};
    if (isSalaried || isPensioner) {
      const salCheck = parseCurrencyInput(draft.grossSalaryRaw, {
        required: true,
        fieldLabel: isPensioner ? 'pension' : 'gross salary',
      });
      if (!salCheck.valid) next.grossSalary = salCheck.error;
    }
    if (isSalaried) {
      const basicCheck = parseCurrencyInput(draft.basicSalaryRaw, {
        required: false,
        fieldLabel: 'basic pay',
      });
      if (!basicCheck.valid) next.basicSalary = basicCheck.error;
    }
    if ((isSalaried || isPensioner) && draft.hasBonus) {
      const bonusCheck = parseCurrencyInput(draft.bonusRaw, {
        required: false,
        fieldLabel: 'bonus / incentive',
      });
      if (!bonusCheck.valid) next.bonus = bonusCheck.error;
    }
    if (isBusiness) {
      const bizCheck = parseCurrencyInput(draft.businessIncomeRaw, {
        required: true,
        fieldLabel: 'business / freelance profit',
      });
      if (!bizCheck.valid) next.businessIncome = bizCheck.error;
    }
    return next;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (!nextErrors.grossSalary && !nextErrors.basicSalary && !nextErrors.bonus && !nextErrors.businessIncome) {
      onNext();
    }
  };

  const annualSalary =
    isSalaried || isPensioner ? toAnnualAmount(draft.grossSalaryRaw, draft.salaryPeriod) : 0;
  const annualBonus =
    (isSalaried || isPensioner) && draft.hasBonus
      ? toAnnualAmount(draft.bonusRaw, draft.bonusPeriod)
      : 0;
  const totalPrimary = annualSalary + annualBonus;

  return (
    <form className="wizard-step-form" onSubmit={handleSubmit} noValidate>
      <div className="step-kicker">PRIMARY INCOME · STEP 2 OF 10</div>
      <div className="step-intro">
        <h2>
          {isBusiness
            ? 'What is your Business / Freelance Profit?'
            : isOther
              ? 'No Primary Salary Needed'
              : isPensioner
                ? 'What does your pension look like?'
                : 'What does your salary look like?'}
        </h2>
        <p>
          {isOther
            ? 'You selected Other / Investor — continue to Step 4 to enter bank interest, rental, or share market gains.'
            : isBusiness
              ? 'Enter your net taxable profit (or 50% presumptive profit u/s 44ADA for professionals).'
              : 'Enter monthly or annual figures — we automatically convert everything to an annual estimate.'}
        </p>
      </div>

      {(isSalaried || isPensioner) && (
        <>
          <AmountWithPeriod
            id="step2-gross-salary"
            label={isPensioner ? 'Gross pension' : 'Gross fixed salary (before tax/PF)'}
            required
            value={draft.grossSalaryRaw}
            period={draft.salaryPeriod}
            placeholder={draft.salaryPeriod === 'monthly' ? 'e.g. 90,000' : 'e.g. 10,80,000'}
            error={errors.grossSalary}
            onChangeValue={(grossSalaryRaw) => {
              onUpdate({ grossSalaryRaw });
              if (errors.grossSalary) setErrors((p) => ({ ...p, grossSalary: undefined }));
            }}
            onChangePeriod={(salaryPeriod) => onUpdate({ salaryPeriod })}
          />

          {isSalaried && (
            <CurrencyInput
              id="step2-basic-pay"
              label={
                draft.salaryPeriod === 'monthly'
                  ? 'Basic pay per month (for HRA & NPS)'
                  : 'Annual Basic pay (for HRA & NPS)'
              }
              required={false}
              fieldLabel="basic pay"
              value={draft.basicSalaryRaw}
              placeholder={draft.salaryPeriod === 'monthly' ? 'e.g. 45,000 (optional)' : 'e.g. 5,40,000 (optional)'}
              helperText="Found on your payslip under Earnings. Needed only if you claim HRA or Employer NPS."
              error={errors.basicSalary}
              onChange={(basicSalaryRaw) => {
                onUpdate({ basicSalaryRaw });
                if (errors.basicSalary) setErrors((p) => ({ ...p, basicSalary: undefined }));
              }}
            />
          )}

          <div className="yesno-block">
            <div className="yesno-question">
              Do you get any extra money apart from your fixed {isPensioner ? 'pension' : 'salary'}?
            </div>
            <div className="yesno-grid">
              <button
                type="button"
                className={`yesno-btn ${draft.hasBonus ? 'is-selected' : ''}`}
                onClick={() => onUpdate({ hasBonus: true })}
              >
                Yes
              </button>
              <button
                type="button"
                className={`yesno-btn ${!draft.hasBonus ? 'is-selected' : ''}`}
                onClick={() => onUpdate({ hasBonus: false })}
              >
                No
              </button>
            </div>
          </div>

          {draft.hasBonus && (
            <AmountWithPeriod
              id="step2-bonus"
              label="Bonus / performance incentive / variable pay"
              value={draft.bonusRaw}
              period={draft.bonusPeriod}
              placeholder={draft.bonusPeriod === 'yearly' ? 'e.g. 50,000' : 'e.g. 5,000'}
              error={errors.bonus}
              onChangeValue={(bonusRaw) => onUpdate({ bonusRaw })}
              onChangePeriod={(bonusPeriod) => onUpdate({ bonusPeriod })}
            />
          )}

          {totalPrimary > 0 && (
            <div className="total-pill-banner">
              ✓ Total annual {isPensioner ? 'pension' : 'salary'} income:{' '}
              <strong>{formatINR(totalPrimary)}</strong>
            </div>
          )}
        </>
      )}

      {isBusiness && (
        <CurrencyInput
          id="step2-business-profit"
          label="Net annual business / freelance profit"
          required
          fieldLabel="business profit"
          value={draft.businessIncomeRaw}
          placeholder="e.g. 15,00,000"
          helperText="Gross receipts minus allowable business expenses (or presumptive u/s 44AD/44ADA)."
          error={errors.businessIncome}
          onChange={(businessIncomeRaw) => {
            onUpdate({ businessIncomeRaw });
            if (errors.businessIncome) setErrors((p) => ({ ...p, businessIncome: undefined }));
          }}
        />
      )}

      {isOther && (
        <div className="info-note">
          Salaried/business primary income skipped. Click Continue to add bank interest, rental, or
          capital gains.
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

      <StepFaq step={2} />
    </form>
  );
}
