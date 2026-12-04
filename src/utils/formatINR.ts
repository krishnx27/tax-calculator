const inrNumberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export interface FormatINROptions {
  /** Include the ₹ prefix (default: true). */
  showSymbol?: boolean;
  /** Prefix positive amounts with '+' and negative with '−' (default: false). */
  showSign?: boolean;
}

/**
 * Formats a numeric rupee amount using Indian digit grouping (e.g., ₹1,23,456).
 * Non-finite inputs (NaN, Infinity) safely fall back to ₹0.
 */
export function formatINR(amount: number, options: FormatINROptions = {}): string {
  const { showSymbol = true, showSign = false } = options;

  if (!Number.isFinite(amount)) {
    return showSymbol ? '₹0' : '0';
  }

  const rounded = Math.round(amount);
  const absFormatted = inrNumberFormatter.format(Math.abs(rounded));
  const symbol = showSymbol ? '₹' : '';

  if (rounded < 0) {
    return `−${symbol}${absFormatted}`;
  }
  if (rounded > 0 && showSign) {
    return `+${symbol}${absFormatted}`;
  }
  return `${symbol}${absFormatted}`;
}

/**
 * Formats a tax slab range for display (e.g., "₹4,00,001 – ₹8,00,000" or "Above ₹24,00,000").
 */
export function formatSlabRange(lower: number, upper: number | null): string {
  if (upper === null || !Number.isFinite(upper)) {
    return `Above ${formatINR(lower)}`;
  }
  const displayLower = lower === 0 ? 0 : lower + 1;
  return `${formatINR(displayLower)} – ${formatINR(upper)}`;
}

/**
 * Formats a decimal tax rate as a human-readable percentage or "Nil".
 */
export function formatRate(rate: number): string {
  if (!Number.isFinite(rate) || rate <= 0) {
    return 'Nil';
  }
  return `${Math.round(rate * 100)}%`;
}
