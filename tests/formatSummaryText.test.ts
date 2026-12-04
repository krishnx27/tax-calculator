import { describe, expect, it } from 'vitest';
import { computeTax, type TaxInput } from '../src/engine/taxEngine';
import { formatSummaryText } from '../src/utils/formatSummaryText';

const SAMPLE_INPUT: TaxInput = {
  employmentType: 'salaried',
  grossSalary: 12_75_000,
  otherIncome: 0,
  ageCategory: 'below60',
  deduction80C: 0,
  deduction80D: 0,
  hraExemption: 0,
  homeLoanInterest: 0,
  regimeChoice: 'both',
};

describe('formatSummaryText', () => {
  it('includes recommendation, savings, and both regime totals', () => {
    const result = computeTax(SAMPLE_INPUT);
    const summary = formatSummaryText(result);
    expect(summary).toContain('New regime saves you ₹1,87,200');
    expect(summary).toContain('Old Regime (Below 60 years):');
    expect(summary).toContain('New Regime:');
    expect(summary).toContain('₹1,87,200');
  });

  it('handles tie case without negative savings', () => {
    const result = computeTax({ ...SAMPLE_INPUT, grossSalary: 5_10_000 });
    const summary = formatSummaryText(result);
    expect(summary).toContain('Both regimes cost the same (₹0)');
  });
});
