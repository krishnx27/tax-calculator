import { useState, type FormEvent } from 'react';
import { computeHraExemption } from '../../engine/taxEngine';
import { parseCurrencyInput } from '../../utils/currencyInput';
import { formatINR } from '../../utils/formatINR';
import { toAnnualAmount, type WizardDraft } from '../../types/wizard';
import { AmountWithPeriod } from '../AmountWithPeriod';
import { StepFaq } from '../StepFaq';

interface StepProps {
  draft: WizardDraft;
  onUpdate: (patch: Partial<WizardDraft>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step05RentHra({ draft, onUpdate, onBack, onNext }: StepProps) {
  const [error, setError] = useState<string | undefined>(undefined);

  const hraReceived =
    draft.employmentType === 'salaried' && draft.hasHraComponent
      ? toAnnualAmount(draft.hraReceivedRaw, draft.hraPeriod)
      : 0;
  const basicSalary =
    draft.employmentType === 'salaried'
      ? toAnnualAmount(draft.basicSalaryRaw, draft.salaryPeriod)
      : 0;
  const rentPaid = draft.paysRent ? toAnnualAmount(draft.rentPaidRaw, draft.rentPeriod) : 0;

  const estimatedExemption = computeHraExemption({
    hraReceived,
    rentPaid,
    basicSalary,
    isMetroCity: draft.isMetroCity,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (draft.paysRent) {
      const check = parseCurrencyInput(draft.rentPaidRaw, {
        required: true,
        fieldLabel: 'rent paid',
      });
      if (!check.valid) {
        setError(check.error);
        return;
      }
    }
    setError(undefined);
    onNext();
  };

  return (
    <form className="wizard-step-form" onSubmit={handleSubmit} noValidate>
      <div className="step-kicker">HOUSE RENT · STEP 5 OF 10</div>
      <div className="step-intro">
        <h2>Do you pay rent for your accommodation?</h2>
        <p>
          If you pay rent and receive HRA on your salary slip, you can claim Section 10(13A) HRA
          exemption under the Old Regime.
        </p>
      </div>

      <div className="yesno-block">
        <div className="yesno-grid">
          <button
            type="button"
            className={`yesno-btn ${draft.paysRent ? 'is-selected' : ''}`}
            onClick={() => onUpdate({ paysRent: true })}
          >
            Yes
          </button>
          <button
            type="button"
            className={`yesno-btn ${!draft.paysRent ? 'is-selected' : ''}`}
            onClick={() => {
              onUpdate({ paysRent: false });
              setError(undefined);
            }}
          >
            No
          </button>
        </div>
      </div>

      {draft.paysRent && (
        <>
          <AmountWithPeriod
            id="step5-rent-paid"
            label="Actual rent paid"
            required
            value={draft.rentPaidRaw}
            period={draft.rentPeriod}
            placeholder={draft.rentPeriod === 'monthly' ? 'e.g. 20,000' : 'e.g. 2,40,000'}
            error={error}
            onChangeValue={(rentPaidRaw) => {
              onUpdate({ rentPaidRaw });
              if (error) setError(undefined);
            }}
            onChangePeriod={(rentPeriod) => onUpdate({ rentPeriod })}
          />

          <fieldset className="employment-fieldset">
            <legend>City type</legend>
            <div className="radio-cards radio-cards--two" role="radiogroup" aria-label="City type">
              <label className={`radio-card ${draft.isMetroCity ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="cityType"
                  checked={draft.isMetroCity}
                  onChange={() => onUpdate({ isMetroCity: true })}
                />
                <span className="radio-card__title">Metro City (50% of Basic)</span>
                <span className="radio-card__hint">Delhi, Mumbai, Kolkata, or Chennai</span>
              </label>

              <label className={`radio-card ${!draft.isMetroCity ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="cityType"
                  checked={!draft.isMetroCity}
                  onChange={() => onUpdate({ isMetroCity: false })}
                />
                <span className="radio-card__title">Non-Metro City (40% of Basic)</span>
                <span className="radio-card__hint">Bengaluru, Hyderabad, Pune, &amp; all other cities</span>
              </label>
            </div>
          </fieldset>

          {hraReceived === 0 || basicSalary === 0 ? (
            <div className="info-note">
              To auto-compute exact §10(13A) HRA exemption, make sure you entered{' '}
              <strong>Basic Pay</strong> (Step 2) and ticked <strong>HRA</strong> (Step 3).
            </div>
          ) : (
            <div className="total-pill-banner">
              ✓ Calculated Old-Regime HRA Exemption (§10(13A)):{' '}
              <strong>{formatINR(estimatedExemption)}/year</strong>
            </div>
          )}
        </>
      )}

      <div className="wizard-actions">
        <button type="button" className="btn btn--secondary" onClick={onBack}>
          ← Back
        </button>
        <button type="submit" className="btn btn--primary">
          Continue →
        </button>
      </div>

      <StepFaq step={5} />
    </form>
  );
}
