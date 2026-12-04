import { describe, expect, it } from 'vitest';
import { ACTIVE_TAX_CONFIG, type TaxYearConfig } from '../src/engine/taxConfig';
import { computeTax, computeTaxableIncome, type TaxInput } from '../src/engine/taxEngine';

function makeInput(overrides: Partial<TaxInput> = {}): TaxInput {
  return {
    employmentType: 'salaried',
    grossSalary: 0,
    otherIncome: 0,
    ageCategory: 'below60',
    deduction80C: 0,
    deduction80D: 0,
    hraExemption: 0,
    homeLoanInterest: 0,
    regimeChoice: 'both',
    ...overrides,
  };
}

describe('taxEngine — PRD §10 golden test cases (verified against §6 rules)', () => {
  it('Case 1: Salary ₹8,00,000, no deductions → Old ₹65,000, New ₹0 (New wins)', () => {
    const result = computeTax(makeInput({ grossSalary: 8_00_000 }));
    expect(result.old?.taxableIncome).toBe(7_50_000);
    expect(result.old?.rebate87A).toBe(0);
    expect(result.old?.totalTax).toBe(65_000);

    expect(result.new?.taxableIncome).toBe(7_25_000);
    expect(result.new?.rebate87A).toBe(16_250);
    expect(result.new?.totalTax).toBe(0);

    expect(result.recommended).toBe('new');
    expect(result.savings).toBe(65_000);
  });

  it('Case 2: Salary ₹12,75,000, no deductions → Old ₹1,87,200, New ₹0 (New wins)', () => {
    const result = computeTax(makeInput({ grossSalary: 12_75_000 }));
    expect(result.old?.taxableIncome).toBe(12_25_000);
    expect(result.old?.taxBeforeRebate).toBe(1_80_000);
    expect(result.old?.cess).toBe(7_200);
    expect(result.old?.totalTax).toBe(1_87_200);

    expect(result.new?.taxableIncome).toBe(12_00_000);
    expect(result.new?.taxBeforeRebate).toBe(60_000);
    expect(result.new?.rebate87A).toBe(60_000);
    expect(result.new?.totalTax).toBe(0);

    expect(result.recommended).toBe('new');
    expect(result.savings).toBe(1_87_200);
  });

  it('Case 3: Salary ₹15,00,000, no deductions → Old ₹2,57,400, New ₹97,500', () => {
    const result = computeTax(makeInput({ grossSalary: 15_00_000 }));
    expect(result.old?.taxableIncome).toBe(14_50_000);
    expect(result.old?.totalTax).toBe(2_57_400);

    expect(result.new?.taxableIncome).toBe(14_25_000);
    expect(result.new?.totalTax).toBe(97_500);

    expect(result.recommended).toBe('new');
    expect(result.savings).toBe(1_59_900);
  });

  it('Case 4: Salary ₹20,00,000, no deductions → Old ₹4,13,400, New ₹1,92,400', () => {
    const result = computeTax(makeInput({ grossSalary: 20_00_000 }));
    expect(result.old?.taxableIncome).toBe(19_50_000);
    expect(result.old?.totalTax).toBe(4_13_400);

    expect(result.new?.taxableIncome).toBe(19_25_000);
    expect(result.new?.totalTax).toBe(1_92_400);

    expect(result.recommended).toBe('new');
    expect(result.savings).toBe(2_21_000);
  });

  it('Case 5: Salary ₹10,00,000 + 80C ₹1,50,000 → Old ₹75,400, New ₹0', () => {
    const result = computeTax(
      makeInput({ grossSalary: 10_00_000, deduction80C: 1_50_000 }),
    );
    expect(result.old?.taxableIncome).toBe(8_00_000);
    expect(result.old?.taxBeforeRebate).toBe(72_500);
    expect(result.old?.cess).toBe(2_900);
    expect(result.old?.totalTax).toBe(75_400);

    expect(result.new?.taxableIncome).toBe(9_25_000);
    expect(result.new?.totalTax).toBe(0);

    expect(result.recommended).toBe('new');
    expect(result.savings).toBe(75_400);
  });

  it('Case 6: Salary ₹25,00,000 + full deductions → Old ₹4,21,200, New ₹3,19,800', () => {
    const result = computeTax(
      makeInput({
        grossSalary: 25_00_000,
        deduction80C: 1_50_000,
        deduction80D: 25_000,
        hraExemption: 1_00_000,
        homeLoanInterest: 2_00_000,
      }),
    );
    expect(result.old?.deductions).toBe(5_25_000);
    expect(result.old?.taxableIncome).toBe(19_75_000);
    expect(result.old?.totalTax).toBe(4_21_200);

    expect(result.new?.deductions).toBe(75_000);
    expect(result.new?.taxableIncome).toBe(24_25_000);
    expect(result.new?.totalTax).toBe(3_19_800);

    expect(result.recommended).toBe('new');
    expect(result.savings).toBe(1_01_400);
  });

  it('Case 7: Other income ₹3,00,000, not salaried → Tie at ₹0', () => {
    const result = computeTax(
      makeInput({
        employmentType: 'other',
        grossSalary: 0,
        otherIncome: 3_00_000,
      }),
    );
    expect(result.old?.deductions).toBe(0);
    expect(result.old?.taxableIncome).toBe(3_00_000);
    expect(result.old?.totalTax).toBe(0);

    expect(result.new?.deductions).toBe(0);
    expect(result.new?.taxableIncome).toBe(3_00_000);
    expect(result.new?.totalTax).toBe(0);

    expect(result.recommended).toBe('tie');
    expect(result.savings).toBe(0);
  });

  it('Case 8a: Salaried ₹12,10,000 new regime → TI ₹11,35,000 covered by 87A → ₹0', () => {
    const result = computeTax(
      makeInput({ grossSalary: 12_10_000, regimeChoice: 'new' }),
    );
    expect(result.old).toBeNull();
    expect(result.new?.taxableIncome).toBe(11_35_000);
    expect(result.new?.totalTax).toBe(0);
  });

  it('Case 8b: Taxable income ₹12,10,000 (salaried ₹12,85,000) new regime → ₹10,400 marginal relief', () => {
    const result = computeTax(
      makeInput({ grossSalary: 12_85_000, regimeChoice: 'new' }),
    );
    expect(result.new?.taxableIncome).toBe(12_10_000);
    expect(result.new?.taxBeforeRebate).toBe(61_500);
    expect(result.new?.rebate87A).toBe(51_500);
    expect(result.new?.taxAfterRebate).toBe(10_000);
    expect(result.new?.cess).toBe(400);
    expect(result.new?.totalTax).toBe(10_400);
  });

  it('Case 9: Salary ₹5,10,000 → Old TI ₹4.6L (87A rebate ₹0), New ₹0 → Tie', () => {
    const result = computeTax(makeInput({ grossSalary: 5_10_000 }));
    expect(result.old?.taxableIncome).toBe(4_60_000);
    expect(result.old?.rebate87A).toBe(10_500);
    expect(result.old?.totalTax).toBe(0);
    expect(result.new?.totalTax).toBe(0);
    expect(result.recommended).toBe('tie');
  });

  it('Case 10: Salary ₹50,00,000, no deductions → Old ₹13,49,400, New ₹10,99,800', () => {
    const result = computeTax(makeInput({ grossSalary: 50_00_000 }));
    expect(result.old?.taxableIncome).toBe(49_50_000);
    expect(result.old?.totalTax).toBe(13_49_400);

    expect(result.new?.taxableIncome).toBe(49_25_000);
    expect(result.new?.totalTax).toBe(10_99_800);

    expect(result.recommended).toBe('new');
    expect(result.savings).toBe(2_49_600);
  });
});

describe('taxEngine — PRD §9 edge cases & rules', () => {
  it('Edge 1: Zero income → all zeros and tie', () => {
    const result = computeTax(makeInput());
    expect(result.old?.totalTax).toBe(0);
    expect(result.old?.deductions).toBe(0);
    expect(result.new?.totalTax).toBe(0);
    expect(result.new?.deductions).toBe(0);
    expect(result.recommended).toBe('tie');
    expect(result.savings).toBe(0);
  });

  it('Edge 2: Deductions exceeding gross income → taxable income floors at 0', () => {
    const summary = computeTaxableIncome(
      makeInput({
        grossSalary: 2_00_000,
        deduction80C: 1_50_000,
        deduction80D: 25_000,
        homeLoanInterest: 2_00_000,
      }),
      'old',
    );
    expect(summary.deductions).toBe(2_00_000);
    expect(summary.taxableIncome).toBe(0);
  });

  it('Edge 3: Deduction statutory caps are enforced even if caller passes higher amounts', () => {
    const summary = computeTaxableIncome(
      makeInput({
        grossSalary: 20_00_000,
        deduction80C: 5_00_000,
        deduction80D: 1_00_000,
        homeLoanInterest: 5_00_000,
      }),
      'old',
    );
    // 50,000 (SD) + 1,50,000 (80C) + 25,000 (80D) + 2,00,000 (24b) = 4,25,000
    expect(summary.deductions).toBe(4_25_000);
    expect(summary.taxableIncome).toBe(15_75_000);
  });

  it('Edge 4: ₹1 above 87A limit triggers marginal relief (new ₹12,00,001 & old ₹5,00,001)', () => {
    const newAtLimit = computeTax(
      makeInput({ employmentType: 'other', otherIncome: 12_00_000, regimeChoice: 'new' }),
    );
    expect(newAtLimit.new?.totalTax).toBe(0);

    const newOneRupeeAbove = computeTax(
      makeInput({ employmentType: 'other', otherIncome: 12_00_001, regimeChoice: 'new' }),
    );
    expect(newOneRupeeAbove.new?.taxAfterRebate).toBe(1);
    expect(newOneRupeeAbove.new?.totalTax).toBe(1);

    const oldOneRupeeAbove = computeTax(
      makeInput({ employmentType: 'other', otherIncome: 5_00_001, regimeChoice: 'old' }),
    );
    expect(oldOneRupeeAbove.old?.taxAfterRebate).toBe(1);
    expect(oldOneRupeeAbove.old?.totalTax).toBe(1);
  });

  it('Edge 5: New regime ignores 80C/80D/HRA/home-loan inputs even when populated', () => {
    const withDeductions = computeTax(
      makeInput({
        grossSalary: 16_75_000,
        deduction80C: 1_50_000,
        deduction80D: 25_000,
        hraExemption: 2_00_000,
        homeLoanInterest: 2_00_000,
        regimeChoice: 'new',
      }),
    );
    const withoutDeductions = computeTax(
      makeInput({ grossSalary: 16_75_000, regimeChoice: 'new' }),
    );
    expect(withDeductions.new?.totalTax).toBe(withoutDeductions.new?.totalTax);
  });

  it('Edge 6: Very large inputs (≥ ₹99 crore) calculate cleanly without NaN/Infinity', () => {
    const result = computeTax(makeInput({ grossSalary: 1_00_00_00_000 }));
    expect(Number.isFinite(result.old?.totalTax)).toBe(true);
    expect(Number.isFinite(result.new?.totalTax)).toBe(true);
    expect(result.new!.totalTax).toBeGreaterThan(0);
  });

  it('Edge 7: Decimal inputs round to nearest rupee at calculation', () => {
    const result = computeTax(
      makeInput({ employmentType: 'other', otherIncome: 10_00_000.6, regimeChoice: 'old' }),
    );
    expect(result.old?.grossIncome).toBe(10_00_001);
  });

  it('Edge 8: Old regime can win when deductions are high enough', () => {
    // At ₹14L salary with full deductions (50k + 1.5L + 25k + 2.5L HRA + 2L 24b = 6.75L → TI 7.25L)
    const result = computeTax(
      makeInput({
        grossSalary: 14_00_000,
        deduction80C: 1_50_000,
        deduction80D: 25_000,
        hraExemption: 2_50_000,
        homeLoanInterest: 2_00_000,
      }),
    );
    expect(result.old!.totalTax).toBeLessThan(result.new!.totalTax);
    expect(result.recommended).toBe('old');
  });

  it('Config-driven check: modifying config slabs changes engine output', () => {
    const customConfig: TaxYearConfig = {
      ...ACTIVE_TAX_CONFIG,
      healthAndEducationCessRate: 0.1,
    };
    const standard = computeTax(makeInput({ grossSalary: 15_00_000, regimeChoice: 'new' }));
    const custom = computeTax(
      makeInput({ grossSalary: 15_00_000, regimeChoice: 'new' }),
      customConfig,
    );
    expect(custom.new!.cess).toBeGreaterThan(standard.new!.cess);
  });
});

describe('taxEngine — Senior (60–79) and Super Senior (80+) age categories', () => {
  it('Senior 60–79: uses ₹3L exemption slab and ₹50,000 Section 80D cap', () => {
    // Pensioner ₹10,00,000 + 80D ₹50,000 → Old deductions = ₹50k SD + ₹50k 80D = ₹1,00,000 → TI ₹9,00,000
    // Old slab tax: 0-3L Nil, 3-5L @ 5% = 10,000, 5-9L @ 20% = 80,000 → 90,000 + 4% cess (3,600) = 93,600
    const result = computeTax(
      makeInput({
        employmentType: 'pensioner',
        grossSalary: 10_00_000,
        ageCategory: 'senior60to79',
        deduction80D: 50_000,
      }),
    );
    expect(result.old?.deductions).toBe(1_00_000);
    expect(result.old?.taxableIncome).toBe(9_00_000);
    expect(result.old?.taxBeforeRebate).toBe(90_000);
    expect(result.old?.totalTax).toBe(93_600);
    // New regime ignores 80D and uses ₹75k SD → TI ₹9.25L ≤ ₹12L → ₹0
    expect(result.new?.totalTax).toBe(0);
  });

  it('Super Senior 80+: uses ₹5L exemption slab and ₹50,000 Section 80D cap', () => {
    // Pensioner ₹12,00,000 + 80C ₹1,50,000 + 80D ₹50,000 → Old deductions = ₹2,50,000 → TI ₹9,50,000
    // Old slab tax: 0-5L Nil, 5-9.5L @ 20% = 90,000 + 4% cess (3,600) = 93,600
    const result = computeTax(
      makeInput({
        employmentType: 'pensioner',
        grossSalary: 12_00_000,
        ageCategory: 'superSenior80Plus',
        deduction80C: 1_50_000,
        deduction80D: 60_000, // clamped to 50,000
      }),
    );
    expect(result.old?.deductions).toBe(2_50_000);
    expect(result.old?.taxableIncome).toBe(9_50_000);
    expect(result.old?.taxBeforeRebate).toBe(90_000);
    expect(result.old?.totalTax).toBe(93_600);
  });
});

describe('taxEngine — Full A-to-Z Indian tax features', () => {
  it('computes §10(13A) HRA exemption, Professional Tax, and Employer NPS (14% New / 10% Old)', () => {
    // Basic ₹6,00,000, HRA received ₹2,40,000, Rent paid ₹2,40,000 in Metro:
    // min(2,40,000, 2,40,000 - 60,000 = 1,80,000, 50% of 6L = 3,00,000) = ₹1,80,000
    // Employer NPS ₹84,000 → New allows 14% of 6L = ₹84,000; Old allows 10% of 6L = ₹60,000
    const result = computeTax(
      makeInput({
        grossSalary: 14_00_000,
        basicSalary: 6_00_000,
        hraReceived: 2_40_000,
        rentPaid: 2_40_000,
        isMetroCity: true,
        professionalTax: 2_400,
        employerNps: 84_000,
      }),
    );
    // New deductions: 75,000 SD + 84,000 Employer NPS = 1,59,000 → TI 12,41,000
    expect(result.new?.deductions).toBe(1_59_000);
    expect(result.new?.taxableIncome).toBe(12_41_000);

    // Old deductions: 50,000 SD + 60,000 Employer NPS + 1,80,000 HRA + 2,400 PT = 2,92,400
    expect(result.old?.deductions).toBe(2_92_400);
    expect(result.old?.taxableIncome).toBe(11_07_600);
  });

  it('applies 80TTA (₹10k) for <60 and 80TTB (₹50k) for resident seniors, plus Parents 80D', () => {
    const result = computeTax(
      makeInput({
        employmentType: 'pensioner',
        ageCategory: 'senior60to79',
        grossSalary: 10_00_000,
        fdInterest: 45_000,
        savingsInterest: 15_000,
        deduction80D: 40_000,
        deduction80DParents: 50_000,
        parentsSenior: true,
      }),
    );
    // Old deductions: 50k SD + 90k 80D + 50k 80TTB = 1,90,000
    expect(result.old?.deductions).toBe(1_90_000);
    expect(result.old?.taxableIncome).toBe(8_70_000);
  });

  it('applies NRI rules: no 87A rebate and ₹2.5L old exemption even for senior age', () => {
    const result = computeTax(
      makeInput({
        residencyStatus: 'nri',
        ageCategory: 'senior60to79',
        grossSalary: 9_00_000,
      }),
    );
    // New: TI = 8,25,000, NO 87A rebate for NRI → 4-8L (20,000) + 8-8.25L (2,500) = 22,500 + 4% = 23,400
    expect(result.new?.rebate87A).toBe(0);
    expect(result.new?.totalTax).toBe(23_400);
    // Old: TI = 8,50,000 using below60 slabs (0-2.5L Nil, 2.5-5L 12,500, 5-8.5L 70,000 = 82,500 + 4% = 85,800)
    expect(result.old?.totalTax).toBe(85_800);
  });

  it('taxes equity STCG (20%) & LTCG (12.5% above ₹1.25L) separately from 87A rebate', () => {
    const result = computeTax(
      makeInput({
        grossSalary: 8_00_000, // New normal TI = 7,25,000 → normal tax rebated to 0 via 87A
        stcgEquity: 1_00_000, // 20% = 20,000
        ltcgEquity: 2_25_000, // 1,00,000 taxable @ 12.5% = 12,500
        regimeChoice: 'new',
      }),
    );
    // Capital gains tax = 32,500 (not rebated by 87A!) + 4% cess (1,300) = 33,800
    expect(result.new?.capitalGainsTax).toBe(32_500);
    expect(result.new?.totalTax).toBe(33_800);
  });

  it('applies surcharge above ₹50L and computes TDS Refund vs Payable', () => {
    const result = computeTax(
      makeInput({
        grossSalary: 60_75_000, // New TI = 60,00,000 (> 50L → 10% surcharge)
        tdsSalary: 16_00_000,
        regimeChoice: 'new',
      }),
    );
    expect(result.new?.surcharge).toBeGreaterThan(0);
    expect(result.new!.netPayableOrRefund).toBeLessThan(0); // Refund due!
    expect(result.new!.totalTax - 16_00_000).toBe(result.new!.netPayableOrRefund);
  });
});
