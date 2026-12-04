import { useState, type FormEvent } from 'react';
import { ACTIVE_TAX_CONFIG } from '../../engine/taxConfig';
import { parseCurrencyInput } from '../../utils/currencyInput';
import { formatINR } from '../../utils/formatINR';
import { sumSection80CDraft, type WizardDraft } from '../../types/wizard';
import { CurrencyInput } from '../CurrencyInput';
import { StepFaq } from '../StepFaq';

interface StepProps {
  draft: WizardDraft;
  onUpdate: (patch: Partial<WizardDraft>) => void;
  onBack: () => void;
  onNext: () => void;
}

type Key80C =
  | 'epf80CRaw'
  | 'lic80CRaw'
  | 'ppf80CRaw'
  | 'elss80CRaw'
  | 'tuition80CRaw'
  | 'homeLoanPrincipal80CRaw'
  | 'nscFd80CRaw';

const ITEMS_80C: { key: Key80C; title: string; subtitle: string }[] = [
  { key: 'epf80CRaw', title: 'EPF (Employee)', subtitle: 'Your 12% PF contribution' },
  { key: 'lic80CRaw', title: 'Life Insurance (LIC)', subtitle: 'Term or endowment policy premium' },
  { key: 'ppf80CRaw', title: 'PPF', subtitle: 'Public Provident Fund deposit' },
  { key: 'elss80CRaw', title: 'ELSS Mutual Funds', subtitle: '3-year lock-in tax-saving funds' },
  { key: 'tuition80CRaw', title: 'Children’s Tuition Fees', subtitle: 'School/college fees (max 2 children)' },
  { key: 'homeLoanPrincipal80CRaw', title: 'Home Loan Principal', subtitle: 'Principal repayment portion only' },
  { key: 'nscFd80CRaw', title: 'NSC / Tax-Saving FD', subtitle: '5-year lock-in bank/post deposits' },
];

export function Step06Section80C({ draft, onUpdate, onBack, onNext }: StepProps) {
  const [errors, setErrors] = useState<Partial<Record<Key80C, string>>>({});

  const cap = ACTIVE_TAX_CONFIG.oldRegime.section80CMax;
  const total80C = sumSection80CDraft(draft);
  const usedCapped = Math.min(total80C, cap);
  const meterPct = Math.round((usedCapped / cap) * 100);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.has80C) {
      onNext();
      return;
    }

    const nextErr: Partial<Record<Key80C, string>> = {};
    for (const item of ITEMS_80C) {
      const check = parseCurrencyInput(draft[item.key], {
        required: false,
        fieldLabel: item.title,
      });
      if (!check.valid && check.error) {
        nextErr[item.key] = check.error;
      }
    }

    setErrors(nextErr);
    if (Object.keys(nextErr).length === 0) {
      onNext();
    }
  };

  return (
    <form className="wizard-step-form" onSubmit={handleSubmit} noValidate>
      <div className="step-kicker">SECTION 80C · STEP 6 OF 10</div>
      <div className="step-intro">
        <h2>Do you have any Section 80C investments?</h2>
        <p>
          Section 80C lets you deduct up to <strong>{formatINR(cap)}</strong> in the Old Regime
          across EPF, LIC, PPF, ELSS, tuition fees, and home loan principal.
        </p>
      </div>

      <div className="yesno-block">
        <div className="yesno-grid">
          <button
            type="button"
            className={`yesno-btn ${draft.has80C ? 'is-selected' : ''}`}
            onClick={() => onUpdate({ has80C: true })}
          >
            Yes, I have 80C investments
          </button>
          <button
            type="button"
            className={`yesno-btn ${!draft.has80C ? 'is-selected' : ''}`}
            onClick={() => {
              onUpdate({ has80C: false });
              setErrors({});
            }}
          >
            No / Skip
          </button>
        </div>
      </div>

      {draft.has80C && (
        <>
          <div className="grid-80c">
            {ITEMS_80C.map((item) => (
              <div key={item.key} className="tile-80c">
                <div className="tile-80c__head">
                  <strong>{item.title}</strong>
                  <span>{item.subtitle}</span>
                </div>
                <CurrencyInput
                  id={`step6-${item.key}`}
                  label="Annual amount"
                  value={draft[item.key]}
                  placeholder="0"
                  fieldLabel={item.title}
                  error={errors[item.key]}
                  onChange={(val) => {
                    onUpdate({ [item.key]: val });
                    if (errors[item.key]) setErrors((p) => ({ ...p, [item.key]: undefined }));
                  }}
                />
              </div>
            ))}
          </div>

          <div className="meter-80c">
            <div className="meter-80c__head">
              <span>80C LIMIT: {formatINR(cap)}</span>
              <span>
                Used: <strong>{formatINR(usedCapped)}</strong>
                {total80C > cap && ` (entered ${formatINR(total80C)}, capped at ${formatINR(cap)})`}
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${meterPct}%` }} />
            </div>
          </div>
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

      <StepFaq step={6} />
    </form>
  );
}
