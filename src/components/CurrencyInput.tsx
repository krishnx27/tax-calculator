import { useState } from 'react';
import { formatINR } from '../utils/formatINR';
import { parseCurrencyInput, stripCurrencyFormatting } from '../utils/currencyInput';

export interface CurrencyInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextRaw: string) => void;
  placeholder?: string;
  helperText?: string;
  capNotice?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  disabledTitle?: string;
  fieldLabel?: string;
  onValidateBlur?: () => void;
}

/**
 * Accessible INR currency text field:
 * - Unformats commas/₹ on focus for easy editing
 * - Formats with Indian digit grouping (e.g., 12,75,000) on blur when valid
 * - Preserves invalid text so inline errors never silently turn into 0
 */
export function CurrencyInput({
  id,
  label,
  value,
  onChange,
  placeholder = '0',
  helperText,
  capNotice,
  error,
  required = false,
  disabled = false,
  disabledTitle,
  fieldLabel,
  onValidateBlur,
}: CurrencyInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

  const handleFocus = () => {
    setIsFocused(true);
    if (value.trim() !== '') {
      const stripped = stripCurrencyFormatting(value);
      if (stripped !== value) {
        onChange(stripped);
      }
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (value.trim() !== '') {
      const parsed = parseCurrencyInput(value, { required, fieldLabel });
      if (parsed.valid) {
        onChange(formatINR(parsed.value, { showSymbol: false }));
      }
    }
    onValidateBlur?.();
  };

  return (
    <div className="wizard-field">
      <label className="wizard-field__label" htmlFor={id}>
        <span>{label}</span>
        {required ? (
          <span className="required-tag">Required</span>
        ) : (
          <span className="optional-tag">Optional</span>
        )}
      </label>

      <div
        title={disabled ? disabledTitle : undefined}
        className={`currency-input-wrap ${isFocused ? 'is-focused' : ''} ${
          error ? 'has-error' : ''
        } ${disabled ? 'is-disabled' : ''}`}
      >
        <span className="currency-prefix" aria-hidden="true">
          ₹
        </span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          disabled={disabled}
          value={value}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>

      {error && (
        <p id={errorId} className="field-error" role="alert">
          {error}
        </p>
      )}
      {!error && capNotice && (
        <p className="field-cap-notice" role="status">
          {capNotice}
        </p>
      )}
      {helperText && (
        <p id={helperId} className="field-helper">
          {helperText}
        </p>
      )}
    </div>
  );
}
