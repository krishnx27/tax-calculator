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

export function Step07Section80D({ draft, onUpdate, onBack, onNext }: StepProps) {
  const [errors, setErrors] = useState<{ self?: string; parents?: string }>({});

  const selfCap = ACTIVE_TAX_CONFIG.oldRegime.section80DMaxByAge[draft.ageCategory];
  const parentsCap = draft.parentsSenior
    ? ACTIVE_TAX_CONFIG.oldRegime.section80DParentsMax.senior
    : ACTIVE_TAX_CONFIG.oldRegime.section80DParentsMax.below60;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.has80D) {
      onNext();
      return;
    }

    const nextErr: typeof errors = {};
    const selfCheck = parseCurrencyInput(draft.self80DRaw, {
      required: false,
      fieldLabel: 'self & family health insurance',
    });
    if (!selfCheck.valid) nextErr.self = selfCheck.error;

    if (draft.hasParentsHealth) {
      const pCheck = parseCurrencyInput(draft.parents80DRaw, {
        required: false,
        fieldLabel: 'parents health insurance',
      });
      if (!pCheck.valid) nextErr.parents = pCheck.error;
    }

    setErrors(nextErr);
    if (!nextErr.self && !nextErr.parents) {
      onNext();
    }
  };

  return (
    <form className="wizard-step-form" onSubmit={handleSubmit} noValidate>
      <div className="step-kicker">HEALTH INSURANCE · STEP 7 OF 10</div>
      <div className="step-intro">
        <h2>Do you pay Health Insurance premiums (Section 80D)?</h2>
        <p>
          Deductible under the Old Regime for self/family (up to {formatINR(selfCap)} for your age
          group) plus parents’ medical insurance.
        </p>
      </div>

      <div className="yesno-block">
        <div className="yesno-grid">
          <button
            type="button"
            className={`yesno-btn ${draft.has80D ? 'is-selected' : ''}`}
            onClick={() => onUpdate({ has80D: true })}
          >
            Yes
          </button>
          <button
            type="button"
            className={`yesno-btn ${!draft.has80D ? 'is-selected' : ''}`}
            onClick={() => {
              onUpdate({ has80D: false });
              setErrors({});
            }}
          >
            No
          </button>
        </div>
      </div>

      {draft.has80D && (
        <div className="stack-md">
          <CurrencyInput
            id="step7-self-80d"
            label="Self, spouse & children premium (incl. preventive checkup)"
            value={draft.self80DRaw}
            placeholder={`e.g. ${formatINR(selfCap, { showSymbol: false })}`}
            helperText={`Old Regime cap for your age: ${formatINR(selfCap)}`}
            error={errors.self}
            onChange={(self80DRaw) => onUpdate({ self80DRaw })}
          />

          <div className={`check-card ${draft.hasParentsHealth ? 'is-checked' : ''}`}>
            <label className="check-card__toggle">
              <input
                type="checkbox"
                checked={draft.hasParentsHealth}
                onChange={(e) => onUpdate({ hasParentsHealth: e.target.checked })}
              />
              <div>
                <div className="check-card__title-row">
                  <strong>Parents’ Health Insurance</strong>
                  <span className="section-chip">EXTRA 80D LIMIT</span>
                </div>
                <span className="check-card__desc">
                  Claim an additional ₹25,000 (or ₹50,000 if either parent is 60+).
                </span>
              </div>
            </label>

            {draft.hasParentsHealth && (
              <div className="check-card__body stack-sm">
                <label className="inline-check">
                  <input
                    type="checkbox"
                    checked={draft.parentsSenior}
                    onChange={(e) => onUpdate({ parentsSenior: e.target.checked })}
                  />
                  <span>At least one parent is a Senior Citizen (60+ years) — raises cap to ₹50,000</span>
                </label>

                <CurrencyInput
                  id="step7-parents-80d"
                  label="Parents’ annual health insurance premium"
                  value={draft.parents80DRaw}
                  placeholder={`e.g. ${formatINR(parentsCap, { showSymbol: false })}`}
                  helperText={`Parents cap: ${formatINR(parentsCap)}`}
                  error={errors.parents}
                  onChange={(parents80DRaw) => onUpdate({ parents80DRaw })}
                />
              </div>
            )}
          </div>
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

      <StepFaq step={7} />
    </form>
  );
}
