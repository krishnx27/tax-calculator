import { describe, expect, it } from 'vitest';
import {
  applyStatutoryCap,
  parseCurrencyInput,
  stripCurrencyFormatting,
} from '../src/utils/currencyInput';

describe('parseCurrencyInput', () => {
  it('parses plain and Indian-formatted numbers cleanly', () => {
    expect(parseCurrencyInput('1200000')).toEqual({ valid: true, value: 12_00_000 });
    expect(parseCurrencyInput('12,75,000')).toEqual({ valid: true, value: 12_75_000 });
    expect(parseCurrencyInput('₹5,00,000')).toEqual({ valid: true, value: 5_00_000 });
    expect(parseCurrencyInput('0')).toEqual({ valid: true, value: 0 });
  });

  it('rounds decimal rupee inputs to nearest integer', () => {
    expect(parseCurrencyInput('100000.6')).toEqual({ valid: true, value: 1_00_001 });
  });

  it('handles empty input based on required flag', () => {
    expect(parseCurrencyInput('', { required: false })).toEqual({ valid: true, value: 0 });
    const req = parseCurrencyInput('   ', { required: true, fieldLabel: 'gross salary' });
    expect(req.valid).toBe(false);
    expect(req.error).toContain('gross salary');
  });

  it('rejects negative and non-numeric inputs instead of silent zero', () => {
    const neg = parseCurrencyInput('-500', { fieldLabel: 'salary' });
    expect(neg.valid).toBe(false);
    expect(neg.error).toContain('negative');

    const alpha = parseCurrencyInput('abc', { fieldLabel: 'salary' });
    expect(alpha.valid).toBe(false);
    expect(alpha.error).toContain('numbers only');

    const mixed = parseCurrencyInput('12abc');
    expect(mixed.valid).toBe(false);
  });

  it('strips formatting characters cleanly for focus editing', () => {
    expect(stripCurrencyFormatting('₹12,75,000')).toBe('1275000');
  });
});

describe('applyStatutoryCap', () => {
  it('clamps amounts exceeding maxAmount and flags wasCapped', () => {
    expect(applyStatutoryCap(2_00_000, 1_50_000)).toEqual({
      clamped: 1_50_000,
      wasCapped: true,
    });
    expect(applyStatutoryCap(1_50_000, 1_50_000)).toEqual({
      clamped: 1_50_000,
      wasCapped: false,
    });
    expect(applyStatutoryCap(5_00_000, null)).toEqual({
      clamped: 5_00_000,
      wasCapped: false,
    });
  });
});
