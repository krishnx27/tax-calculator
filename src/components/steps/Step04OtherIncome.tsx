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

export function Step04OtherIncome({ draft, onUpdate, onBack, onNext }: StepProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErr: Record<string, string> = {};

    const checks: [boolean, string, string, string][] = [
      [draft.hasBankInterest, 'fd', draft.fdInterestRaw, 'FD interest'],
      [draft.hasBankInterest, 'savings', draft.savingsInterestRaw, 'savings interest'],
      [draft.hasRentalIncome, 'rental', draft.rentalIncomeRaw, 'rental income'],
      [
        draft.employmentType !== 'business' && draft.hasBusinessIncome,
        'biz',
        draft.businessIncomeRaw,
        'freelance / side business profit',
      ],
      [draft.hasCapitalGains, 'stcg', draft.stcgEquityRaw, 'short-term capital gains'],
      [draft.hasCapitalGains, 'ltcg', draft.ltcgEquityRaw, 'long-term capital gains'],
      [true, 'other', draft.otherIncomeRaw, 'other income'],
    ];

    for (const [enabled, key, raw, label] of checks) {
      if (!enabled) continue;
      const res = parseCurrencyInput(raw, { required: false, fieldLabel: label });
      if (!res.valid && res.error) nextErr[key] = res.error;
    }

    setErrors(nextErr);
    if (Object.keys(nextErr).length === 0) {
      onNext();
    }
  };

  return (
    <form className="wizard-step-form" onSubmit={handleSubmit} noValidate>
      <div className="step-kicker">OTHER INCOME · STEP 4 OF 10</div>
      <div className="step-intro">
        <h2>Did you earn bank interest, rent, freelance, or share gains?</h2>
        <p>
          Indian tax rules require reporting FD/savings interest, rental income, side income, and
          capital gains along with your salary.
        </p>
      </div>

      {/* 1. Bank Interest */}
      <div className={`check-card ${draft.hasBankInterest ? 'is-checked' : ''}`}>
        <div className="yesno-inline">
          <div>
            <strong>Fixed Deposit (FD) &amp; Savings Bank Interest</strong>
            <span className="check-card__desc">
              Interest earned on bank accounts or FDs (Old Regime deducts ₹10k 80TTA / ₹50k senior 80TTB).
            </span>
          </div>
          <div className="yesno-mini">
            <button
              type="button"
              className={`period-btn ${draft.hasBankInterest ? 'is-active' : ''}`}
              onClick={() => onUpdate({ hasBankInterest: true })}
            >
              Yes
            </button>
            <button
              type="button"
              className={`period-btn ${!draft.hasBankInterest ? 'is-active' : ''}`}
              onClick={() => onUpdate({ hasBankInterest: false })}
            >
              No
            </button>
          </div>
        </div>
        {draft.hasBankInterest && (
          <div className="check-card__body stack-sm">
            <AmountWithPeriod
              id="step4-fd"
              label="FD / RD interest earned"
              value={draft.fdInterestRaw}
              period={draft.fdPeriod}
              placeholder="e.g. 30,000"
              error={errors.fd}
              onChangeValue={(fdInterestRaw) => onUpdate({ fdInterestRaw })}
              onChangePeriod={(fdPeriod) => onUpdate({ fdPeriod })}
            />
            <AmountWithPeriod
              id="step4-savings"
              label="Savings account interest earned"
              value={draft.savingsInterestRaw}
              period={draft.savingsPeriod}
              placeholder="e.g. 3,000"
              error={errors.savings}
              onChangeValue={(savingsInterestRaw) => onUpdate({ savingsInterestRaw })}
              onChangePeriod={(savingsPeriod) => onUpdate({ savingsPeriod })}
            />
          </div>
        )}
      </div>

      {/* 2. Rental Income */}
      <div className={`check-card ${draft.hasRentalIncome ? 'is-checked' : ''}`}>
        <div className="yesno-inline">
          <div>
            <strong>Rental Income from House Property</strong>
            <span className="check-card__desc">
              30% statutory maintenance deduction (§24(a)) is auto-applied on gross rent.
            </span>
          </div>
          <div className="yesno-mini">
            <button
              type="button"
              className={`period-btn ${draft.hasRentalIncome ? 'is-active' : ''}`}
              onClick={() => onUpdate({ hasRentalIncome: true })}
            >
              Yes
            </button>
            <button
              type="button"
              className={`period-btn ${!draft.hasRentalIncome ? 'is-active' : ''}`}
              onClick={() => onUpdate({ hasRentalIncome: false })}
            >
              No
            </button>
          </div>
        </div>
        {draft.hasRentalIncome && (
          <div className="check-card__body">
            <AmountWithPeriod
              id="step4-rental"
              label="Gross rent received"
              value={draft.rentalIncomeRaw}
              period={draft.rentalPeriod}
              placeholder={draft.rentalPeriod === 'monthly' ? 'e.g. 20,000' : 'e.g. 2,40,000'}
              helperText="70% is added to taxable income after 30% standard deduction."
              error={errors.rental}
              onChangeValue={(rentalIncomeRaw) => onUpdate({ rentalIncomeRaw })}
              onChangePeriod={(rentalPeriod) => onUpdate({ rentalPeriod })}
            />
          </div>
        )}
      </div>

      {/* 3. Side Business / Freelance (if not already Business primary) */}
      {draft.employmentType !== 'business' && (
        <div className={`check-card ${draft.hasBusinessIncome ? 'is-checked' : ''}`}>
          <div className="yesno-inline">
            <div>
              <strong>Freelance / Side Business Profit</strong>
              <span className="check-card__desc">
                Net consulting, freelancing, or side-business profit for the year.
              </span>
            </div>
            <div className="yesno-mini">
              <button
                type="button"
                className={`period-btn ${draft.hasBusinessIncome ? 'is-active' : ''}`}
                onClick={() => onUpdate({ hasBusinessIncome: true })}
              >
                Yes
              </button>
              <button
                type="button"
                className={`period-btn ${!draft.hasBusinessIncome ? 'is-active' : ''}`}
                onClick={() => onUpdate({ hasBusinessIncome: false })}
              >
                No
              </button>
            </div>
          </div>
          {draft.hasBusinessIncome && (
            <div className="check-card__body">
              <CurrencyInput
                id="step4-biz"
                label="Net annual freelance / business profit"
                value={draft.businessIncomeRaw}
                placeholder="e.g. 1,50,000"
                error={errors.biz}
                onChange={(businessIncomeRaw) => onUpdate({ businessIncomeRaw })}
              />
            </div>
          )}
        </div>
      )}

      {/* 4. Shares & Mutual Funds Capital Gains */}
      <div className={`check-card ${draft.hasCapitalGains ? 'is-checked' : ''}`}>
        <div className="yesno-inline">
          <div>
            <strong>Shares &amp; Equity Mutual Fund Gains</strong>
            <span className="check-card__desc">
              STCG (§111A @ 20%) and LTCG (§112A @ 12.5% above ₹1.25L exemption). Excluded from 87A rebate.
            </span>
          </div>
          <div className="yesno-mini">
            <button
              type="button"
              className={`period-btn ${draft.hasCapitalGains ? 'is-active' : ''}`}
              onClick={() => onUpdate({ hasCapitalGains: true })}
            >
              Yes
            </button>
            <button
              type="button"
              className={`period-btn ${!draft.hasCapitalGains ? 'is-active' : ''}`}
              onClick={() => onUpdate({ hasCapitalGains: false })}
            >
              No
            </button>
          </div>
        </div>
        {draft.hasCapitalGains && (
          <div className="check-card__body stack-sm">
            <CurrencyInput
              id="step4-stcg"
              label="Short-Term Capital Gains (STCG · held ≤ 12 months)"
              value={draft.stcgEquityRaw}
              placeholder="0 (optional)"
              helperText="Taxed at 20% u/s 111A."
              error={errors.stcg}
              onChange={(stcgEquityRaw) => onUpdate({ stcgEquityRaw })}
            />
            <CurrencyInput
              id="step4-ltcg"
              label="Long-Term Capital Gains (LTCG · held > 12 months)"
              value={draft.ltcgEquityRaw}
              placeholder="0 (optional)"
              helperText="First ₹1,25,000 is exempt; balance taxed at 12.5% u/s 112A."
              error={errors.ltcg}
              onChange={(ltcgEquityRaw) => onUpdate({ ltcgEquityRaw })}
            />
          </div>
        )}
      </div>

      {/* 5. Any other miscellaneous income */}
      <CurrencyInput
        id="step4-other-misc"
        label="Any other taxable income (dividends, gifts, etc.)"
        value={draft.otherIncomeRaw}
        placeholder="0 (optional)"
        error={errors.other}
        onChange={(otherIncomeRaw) => onUpdate({ otherIncomeRaw })}
      />

      <div className="wizard-actions">
        <button type="button" className="btn btn--secondary" onClick={onBack}>
          ← Back
        </button>
        <button type="submit" className="btn btn--primary">
          Continue →
        </button>
      </div>

      <StepFaq step={4} />
    </form>
  );
}
