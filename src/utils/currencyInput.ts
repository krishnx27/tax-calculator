export interface CurrencyParseOptions {
  /** When true, an empty/whitespace-only string fails validation. */
  required?: boolean;
  /** Label used in validation error messages. */
  fieldLabel?: string;
}

export interface CurrencyParseResult {
  valid: boolean;
  value: number;
  error?: string;
}

/**
 * Strips ₹ symbol, spaces, and Indian/Western grouping commas for editing or parsing.
 */
export function stripCurrencyFormatting(raw: string): string {
  return raw.replace(/[₹,\s]/g, '');
}

/**
 * Parses and validates user-entered currency text.
 * Rejects negative numbers and non-numeric text instead of silently converting to 0.
 */
export function parseCurrencyInput(
  raw: string,
  options: CurrencyParseOptions = {},
): CurrencyParseResult {
  const { required = false, fieldLabel = 'amount' } = options;
  const trimmed = raw.trim();

  if (trimmed === '') {
    if (required) {
      return {
        valid: false,
        value: 0,
        error: `Please enter a valid ${fieldLabel} (enter 0 if none).`,
      };
    }
    return { valid: true, value: 0 };
  }

  const normalized = stripCurrencyFormatting(trimmed);

  if (normalized.startsWith('-')) {
    return {
      valid: false,
      value: 0,
      error: `${capitalize(fieldLabel)} cannot be negative.`,
    };
  }

  // Allow digits with optional single decimal part (e.g. 1200000 or 1200000.50)
  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    return {
      valid: false,
      value: 0,
      error: `Enter numbers only for ${fieldLabel} (e.g., 12,00,000).`,
    };
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) {
    return {
      valid: false,
      value: 0,
      error: `Entered ${fieldLabel} is too large.`,
    };
  }

  return { valid: true, value: Math.round(parsed) };
}

function capitalize(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Clamps a parsed amount against an optional statutory cap and reports whether clamping occurred.
 */
export function applyStatutoryCap(
  amount: number,
  maxAmount: number | null,
): { clamped: number; wasCapped: boolean } {
  if (maxAmount === null || !Number.isFinite(maxAmount)) {
    return { clamped: amount, wasCapped: false };
  }
  if (amount > maxAmount) {
    return { clamped: maxAmount, wasCapped: true };
  }
  return { clamped: amount, wasCapped: false };
}
