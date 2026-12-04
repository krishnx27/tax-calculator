import { formatINR } from '../utils/formatINR';
import type { PeriodUnit } from '../types/wizard';
import { toAnnualAmount } from '../types/wizard';
import { CurrencyInput } from './CurrencyInput';

interface AmountWithPeriodProps {
  id: string;
  label: string;
  value: string;
  period: PeriodUnit;
  onChangeValue: (val: string) => void;
  onChangePeriod: (period: PeriodUnit) => void;
  placeholder?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  fieldLabel?: string;
  onValidateBlur?: () => void;
}

export function AmountWithPeriod({
  id,
  label,
  value,
  period,
  onChangeValue,
  onChangePeriod,
  placeholder = '0',
  helperText,
  error,
  required = false,
  fieldLabel,
  onValidateBlur,
}: AmountWithPeriodProps) {
  const annualEquivalent = toAnnualAmount(value, period);

  return (
    <div className="period-field-wrap">
      <div className="period-field-header">
        <span className="period-field-title">{label}</span>
        <div className="period-toggle" role="group" aria-label={`${label} frequency`}>
          <button
            type="button"
            className={`period-btn ${period === 'monthly' ? 'is-active' : ''}`}
            onClick={() => onChangePeriod('monthly')}
          >
            Monthly
          </button>
          <button
            type="button"
            className={`period-btn ${period === 'yearly' ? 'is-active' : ''}`}
            onClick={() => onChangePeriod('yearly')}
          >
            Per year
          </button>
        </div>
      </div>

      <CurrencyInput
        id={id}
        label={period === 'monthly' ? 'Amount per month' : 'Amount per year'}
        value={value}
        placeholder={placeholder}
        helperText={
          period === 'monthly' && annualEquivalent > 0
            ? `Annualized: ${formatINR(annualEquivalent)}/year${helperText ? ` · ${helperText}` : ''}`
            : helperText
        }
        error={error}
        required={required}
        fieldLabel={fieldLabel ?? label}
        onChange={onChangeValue}
        onValidateBlur={onValidateBlur}
      />
    </div>
  );
}
