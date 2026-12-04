import {
  ACTIVE_TAX_CONFIG,
  type AgeCategory,
  type Rebate87AConfig,
  type ResidencyStatus,
  type SurchargeSlab,
  type TaxSlab,
  type TaxYearConfig,
} from './taxConfig';
import { formatSlabRange } from '../utils/formatINR';

export type EmploymentType = 'salaried' | 'pensioner' | 'business' | 'other';
export type TaxRegime = 'old' | 'new';
export type RegimeChoice = TaxRegime | 'both';

export interface TaxInput {
  residencyStatus?: ResidencyStatus;
  ageCategory: AgeCategory;
  employmentType: EmploymentType;

  // Primary income (annual INR)
  grossSalary: number;
  basicSalary?: number;
  bonusIncome?: number;
  hraReceived?: number;
  professionalTax?: number;
  employerNps?: number;

  // Other income heads (annual INR)
  fdInterest?: number;
  savingsInterest?: number;
  rentalIncome?: number;
  businessIncome?: number;
  otherIncome: number;
  stcgEquity?: number;
  ltcgEquity?: number;

  // House rent (for §10(13A) HRA calculation)
  rentPaid?: number;
  isMetroCity?: boolean;

  // Old-regime & eligible deductions (annual INR)
  deduction80C: number;
  deduction80D: number;
  deduction80DParents?: number;
  parentsSenior?: boolean;
  hraExemption: number;
  homeLoanInterest: number;
  nps80CCD1B?: number;
  educationLoan80E?: number;

  // Regime choice
  regimeChoice: RegimeChoice;

  // Taxes already paid (annual INR)
  tdsSalary?: number;
  tdsOther?: number;
  advanceTaxPaid?: number;
}

export interface SlabBreakdownItem {
  slab: string;
  rate: number;
  taxableSlice: number;
  amount: number;
}

export interface LineItem {
  label: string;
  amount: number;
}

export interface TaxableIncomeSummary {
  grossIncome: number;
  normalGrossIncome: number;
  capitalGainsGross: number;
  deductions: number;
  taxableIncome: number;
  normalTaxableIncome: number;
  stcgTaxable: number;
  ltcgTaxable: number;
  incomeItems: LineItem[];
  deductionItems: LineItem[];
}

export interface RegimeResult {
  grossIncome: number;
  deductions: number;
  taxableIncome: number;
  normalTaxableIncome: number;
  capitalGainsTax: number;
  taxBeforeRebate: number;
  rebate87A: number;
  taxAfterRebate: number;
  surcharge: number;
  cess: number;
  totalTax: number;
  totalTaxPaid: number;
  netPayableOrRefund: number;
  slabBreakdown: SlabBreakdownItem[];
  incomeItems: LineItem[];
  deductionItems: LineItem[];
}

export interface TaxResult {
  ageCategory: AgeCategory;
  residencyStatus: ResidencyStatus;
  old: RegimeResult | null;
  new: RegimeResult | null;
  recommended: TaxRegime | 'tie';
  savings: number;
}

function sanitizeRupees(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.round(value));
}

export function computeHraExemption(params: {
  hraReceived: number;
  rentPaid: number;
  basicSalary: number;
  isMetroCity: boolean;
  config?: TaxYearConfig;
}): number {
  const {
    hraReceived,
    rentPaid,
    basicSalary,
    isMetroCity,
    config = ACTIVE_TAX_CONFIG,
  } = params;

  if (hraReceived <= 0 || rentPaid <= 0 || basicSalary <= 0) {
    return 0;
  }

  const cityPct = isMetroCity
    ? config.oldRegime.hraMetroPercent
    : config.oldRegime.hraNonMetroPercent;
  const rentExcess = rentPaid - config.oldRegime.hraBasicThresholdPercent * basicSalary;
  const capByCity = cityPct * basicSalary;

  return Math.max(0, Math.round(Math.min(hraReceived, rentExcess, capByCity)));
}

/**
 * Computes gross income, itemized income heads, applicable deductions, and taxable income
 * for a given regime ('old' or 'new').
 */
export function computeTaxableIncome(
  input: TaxInput,
  regime: TaxRegime,
  config: TaxYearConfig = ACTIVE_TAX_CONFIG,
): TaxableIncomeSummary {
  const residency: ResidencyStatus = input.residencyStatus ?? 'resident';
  const isSalariedOrPensioner =
    input.employmentType === 'salaried' || input.employmentType === 'pensioner';

  const fixedSalary = isSalariedOrPensioner ? sanitizeRupees(input.grossSalary) : 0;
  const bonusIncome = isSalariedOrPensioner ? sanitizeRupees(input.bonusIncome) : 0;
  const salaryTotal = fixedSalary + bonusIncome;

  const grossRental = sanitizeRupees(input.rentalIncome);
  const netRental =
    grossRental > 0 ? Math.round(grossRental * (1 - config.rentalStandardDeductionRate)) : 0;
  const businessIncome = sanitizeRupees(input.businessIncome);
  const fdInterest = sanitizeRupees(input.fdInterest);
  const savingsInterest = sanitizeRupees(input.savingsInterest);
  const miscOtherIncome = sanitizeRupees(input.otherIncome);

  const stcgEquity = sanitizeRupees(input.stcgEquity);
  const ltcgEquity = sanitizeRupees(input.ltcgEquity);
  const capitalGainsGross = stcgEquity + ltcgEquity;

  const normalGrossIncome =
    salaryTotal + netRental + businessIncome + fdInterest + savingsInterest + miscOtherIncome;
  const grossIncome = normalGrossIncome + capitalGainsGross;

  const incomeItems: LineItem[] = [];
  if (fixedSalary > 0) {
    incomeItems.push({
      label: input.employmentType === 'pensioner' ? 'Annual pension' : 'Fixed annual salary',
      amount: fixedSalary,
    });
  }
  if (bonusIncome > 0) {
    incomeItems.push({ label: 'Bonus / incentive', amount: bonusIncome });
  }
  if (netRental > 0) {
    incomeItems.push({ label: 'Net rental income (after 30% std ded.)', amount: netRental });
  }
  if (businessIncome > 0) {
    incomeItems.push({ label: 'Business / freelance profit', amount: businessIncome });
  }
  if (fdInterest > 0) {
    incomeItems.push({ label: 'FD / RD interest', amount: fdInterest });
  }
  if (savingsInterest > 0) {
    incomeItems.push({ label: 'Savings account interest', amount: savingsInterest });
  }
  if (miscOtherIncome > 0) {
    incomeItems.push({ label: 'Other taxable income', amount: miscOtherIncome });
  }
  if (stcgEquity > 0) {
    incomeItems.push({ label: 'STCG on shares / equity MF (§111A)', amount: stcgEquity });
  }
  if (ltcgEquity > 0) {
    incomeItems.push({ label: 'LTCG on shares / equity MF (§112A)', amount: ltcgEquity });
  }

  const stcgTaxable = stcgEquity;
  const ltcgTaxable = Math.max(0, ltcgEquity - config.capitalGains.ltcgEquity112AExemption);

  if (grossIncome === 0) {
    return {
      grossIncome: 0,
      normalGrossIncome: 0,
      capitalGainsGross: 0,
      deductions: 0,
      taxableIncome: 0,
      normalTaxableIncome: 0,
      stcgTaxable: 0,
      ltcgTaxable: 0,
      incomeItems,
      deductionItems: [],
    };
  }

  const deductionItems: LineItem[] = [];
  let remainingNormal = normalGrossIncome;

  const applyDeduction = (label: string, requestedAmount: number) => {
    const allowed = Math.max(0, Math.min(remainingNormal, Math.round(requestedAmount)));
    if (allowed > 0) {
      deductionItems.push({ label, amount: allowed });
      remainingNormal -= allowed;
    }
    return allowed;
  };

  // 1. Standard deduction u/s 16(ia)
  if (isSalariedOrPensioner && salaryTotal > 0) {
    const stdLimit =
      regime === 'new' ? config.newRegime.standardDeduction : config.oldRegime.standardDeduction;
    applyDeduction('Standard deduction', Math.min(salaryTotal, stdLimit));
  }

  // 2. Employer NPS u/s 80CCD(2) — available in BOTH regimes for salaried employees
  const basicSalary = sanitizeRupees(input.basicSalary);
  const employerNpsInput = sanitizeRupees(input.employerNps);
  if (input.employmentType === 'salaried' && employerNpsInput > 0) {
    const pct =
      regime === 'new'
        ? config.newRegime.employerNpsPercentOfBasic
        : config.oldRegime.employerNpsPercentOfBasic;
    // If basicSalary isn't explicitly given, fall back to salaryTotal as cap ceiling
    const basicCeiling = basicSalary > 0 ? basicSalary : salaryTotal;
    const maxEmployerNps = Math.round(basicCeiling * pct);
    applyDeduction('Employer NPS (§80CCD(2))', Math.min(employerNpsInput, maxEmployerNps));
  }

  // 3. Old-regime-only deductions & exemptions
  if (regime === 'old') {
    // HRA exemption §10(13A)
    const hraReceived = sanitizeRupees(input.hraReceived);
    const rentPaid = sanitizeRupees(input.rentPaid);
    const calculatedHra =
      hraReceived > 0 && rentPaid > 0 && basicSalary > 0
        ? computeHraExemption({
            hraReceived,
            rentPaid,
            basicSalary,
            isMetroCity: Boolean(input.isMetroCity),
            config,
          })
        : 0;
    const directHra = sanitizeRupees(input.hraExemption);
    const effectiveHra = Math.min(salaryTotal, calculatedHra > 0 ? calculatedHra : directHra);
    applyDeduction('HRA exemption (§10(13A))', effectiveHra);

    // Professional Tax §16(iii)
    if (input.employmentType === 'salaried') {
      const profTax = Math.min(
        salaryTotal,
        sanitizeRupees(input.professionalTax),
        config.oldRegime.professionalTaxMax,
      );
      applyDeduction('Professional tax (§16(iii))', profTax);
    }

    // Section 80C
    const d80C = Math.min(sanitizeRupees(input.deduction80C), config.oldRegime.section80CMax);
    applyDeduction('Section 80C investments', d80C);

    // Personal NPS §80CCD(1B)
    const nps1B = Math.min(
      sanitizeRupees(input.nps80CCD1B),
      config.oldRegime.personalNps80CCD1BMax,
    );
    applyDeduction('Personal NPS (§80CCD(1B))', nps1B);

    // Section 80D (Self + Parents)
    const self80DCap = config.oldRegime.section80DMaxByAge[input.ageCategory];
    const self80D = Math.min(sanitizeRupees(input.deduction80D), self80DCap);
    const parents80DCap = input.parentsSenior
      ? config.oldRegime.section80DParentsMax.senior
      : config.oldRegime.section80DParentsMax.below60;
    const parents80D = Math.min(sanitizeRupees(input.deduction80DParents), parents80DCap);
    applyDeduction('Section 80D health insurance', self80D + parents80D);

    // Home loan interest §24(b)
    const d24b = Math.min(
      sanitizeRupees(input.homeLoanInterest),
      config.oldRegime.homeLoan24bMax,
    );
    applyDeduction('Home loan interest (§24(b))', d24b);

    // Education loan interest §80E
    applyDeduction('Education loan interest (§80E)', sanitizeRupees(input.educationLoan80E));

    // Savings / FD Interest deduction (§80TTA vs §80TTB)
    const isResidentSenior = residency === 'resident' && input.ageCategory !== 'below60';
    if (isResidentSenior && fdInterest + savingsInterest > 0) {
      applyDeduction(
        'Senior interest deduction (§80TTB)',
        Math.min(fdInterest + savingsInterest, config.oldRegime.section80TTBMax),
      );
    } else if (savingsInterest > 0) {
      applyDeduction(
        'Savings interest deduction (§80TTA)',
        Math.min(savingsInterest, config.oldRegime.section80TTAMax),
      );
    }
  }

  const totalDeductions = deductionItems.reduce((sum, item) => sum + item.amount, 0);
  const normalTaxableIncome = Math.max(0, normalGrossIncome - totalDeductions);
  const taxableIncome = normalTaxableIncome + stcgTaxable + ltcgTaxable;

  return {
    grossIncome,
    normalGrossIncome,
    capitalGainsGross,
    deductions: totalDeductions,
    taxableIncome,
    normalTaxableIncome,
    stcgTaxable,
    ltcgTaxable,
    incomeItems,
    deductionItems,
  };
}

function applyRebate87A(
  normalSlabTax: number,
  normalTaxableIncome: number,
  residencyStatus: ResidencyStatus,
  rebateConfig: Rebate87AConfig,
): { rebate87A: number; normalTaxAfterRebate: number } {
  // NRIs are not eligible for Section 87A rebate.
  if (residencyStatus === 'nri' || normalSlabTax <= 0) {
    return { rebate87A: 0, normalTaxAfterRebate: normalSlabTax };
  }

  if (normalTaxableIncome <= rebateConfig.taxableIncomeLimit) {
    const rebate87A = Math.min(normalSlabTax, rebateConfig.maxRebate);
    return {
      rebate87A,
      normalTaxAfterRebate: Math.max(0, normalSlabTax - rebate87A),
    };
  }

  if (rebateConfig.marginalRelief) {
    const excessIncome = normalTaxableIncome - rebateConfig.taxableIncomeLimit;
    const normalTaxAfterRebate = Math.min(normalSlabTax, excessIncome);
    const rebate87A = Math.max(0, normalSlabTax - normalTaxAfterRebate);
    return { rebate87A, normalTaxAfterRebate };
  }

  return { rebate87A: 0, normalTaxAfterRebate: normalSlabTax };
}

function computeSlabs(
  taxableIncome: number,
  slabs: TaxSlab[],
): { normalSlabTax: number; slabBreakdown: SlabBreakdownItem[] } {
  let rawTotal = 0;
  const slabBreakdown: SlabBreakdownItem[] = slabs.map((slab) => {
    const upper = slab.upper ?? Infinity;
    const taxableSlice = Math.max(0, Math.min(taxableIncome, upper) - slab.lower);
    const rawAmount = taxableSlice * slab.rate;
    rawTotal += rawAmount;
    return {
      slab: formatSlabRange(slab.lower, slab.upper),
      rate: slab.rate,
      taxableSlice,
      amount: Math.round(rawAmount),
    };
  });

  return {
    normalSlabTax: Math.round(rawTotal),
    slabBreakdown,
  };
}

function findSurchargeRate(totalTaxableIncome: number, slabs: SurchargeSlab[]): number {
  for (const slab of slabs) {
    const upper = slab.upper ?? Infinity;
    if (totalTaxableIncome > slab.lower && totalTaxableIncome <= upper) {
      return slab.rate;
    }
  }
  return 0;
}

function computeSurcharge(
  totalTaxableIncome: number,
  normalTaxAfterRebate: number,
  capitalGainsTax: number,
  surchargeSlabs: SurchargeSlab[],
  maxCgSurchargeRate: number,
): number {
  const rate = findSurchargeRate(totalTaxableIncome, surchargeSlabs);
  if (rate <= 0) {
    return 0;
  }

  const cgRate = Math.min(rate, maxCgSurchargeRate);
  const rawSurcharge = normalTaxAfterRebate * rate + capitalGainsTax * cgRate;

  // Apply marginal relief at the active surcharge slab lower bound
  const activeSlab = surchargeSlabs.find(
    (s) => totalTaxableIncome > s.lower && totalTaxableIncome <= (s.upper ?? Infinity),
  );
  if (activeSlab && activeSlab.lower > 0) {
    const threshold = activeSlab.lower;
    const excessIncome = totalTaxableIncome - threshold;
    const prevRate = findSurchargeRate(threshold, surchargeSlabs);
    const prevCgRate = Math.min(prevRate, maxCgSurchargeRate);

    // Approximate base tax at threshold conservatively against current tax proportions
    const totalTaxAtCurrent = normalTaxAfterRebate + capitalGainsTax;
    const prevSurchargeAtThreshold =
      (normalTaxAfterRebate * prevRate + capitalGainsTax * prevCgRate) *
      (threshold / totalTaxableIncome);
    const maxAllowedTotalWithSurcharge = totalTaxAtCurrent + prevSurchargeAtThreshold + excessIncome;

    if (totalTaxAtCurrent + rawSurcharge > maxAllowedTotalWithSurcharge) {
      return Math.max(0, Math.round(maxAllowedTotalWithSurcharge - totalTaxAtCurrent));
    }
  }

  return Math.round(rawSurcharge);
}

/**
 * Computes full tax breakdown for a single regime ('old' or 'new').
 */
export function computeRegimeTax(
  input: TaxInput,
  regime: TaxRegime,
  config: TaxYearConfig = ACTIVE_TAX_CONFIG,
): RegimeResult {
  const residency: ResidencyStatus = input.residencyStatus ?? 'resident';
  const summary = computeTaxableIncome(input, regime, config);

  // NRIs use below-60 basic exemption slabs in Old Regime regardless of age.
  const effectiveOldAge: AgeCategory =
    residency === 'nri' ? 'below60' : input.ageCategory;

  const slabs =
    regime === 'new'
      ? config.newRegime.slabs
      : config.oldRegime.slabsByAge[effectiveOldAge];
  const rebateConfig =
    regime === 'new' ? config.newRegime.rebate87A : config.oldRegime.rebate87A;
  const surchargeSlabs =
    regime === 'new' ? config.newRegime.surchargeSlabs : config.oldRegime.surchargeSlabs;

  const { normalSlabTax, slabBreakdown } = computeSlabs(summary.normalTaxableIncome, slabs);

  const stcgTax = Math.round(summary.stcgTaxable * config.capitalGains.stcgEquity111ARate);
  const ltcgTax = Math.round(summary.ltcgTaxable * config.capitalGains.ltcgEquity112ARate);
  const capitalGainsTax = stcgTax + ltcgTax;

  const { rebate87A, normalTaxAfterRebate } = applyRebate87A(
    normalSlabTax,
    summary.normalTaxableIncome,
    residency,
    rebateConfig,
  );

  const taxBeforeRebate = normalSlabTax + capitalGainsTax;
  const taxAfterRebate = normalTaxAfterRebate + capitalGainsTax;

  const surcharge = computeSurcharge(
    summary.taxableIncome,
    normalTaxAfterRebate,
    capitalGainsTax,
    surchargeSlabs,
    config.capitalGains.maxSurchargeRate,
  );

  const cess = Math.round((taxAfterRebate + surcharge) * config.healthAndEducationCessRate);
  const totalTax = taxAfterRebate + surcharge + cess;

  const totalTaxPaid =
    sanitizeRupees(input.tdsSalary) +
    sanitizeRupees(input.tdsOther) +
    sanitizeRupees(input.advanceTaxPaid);
  const netPayableOrRefund = totalTax - totalTaxPaid;

  return {
    grossIncome: summary.grossIncome,
    deductions: summary.deductions,
    taxableIncome: summary.taxableIncome,
    normalTaxableIncome: summary.normalTaxableIncome,
    capitalGainsTax,
    taxBeforeRebate,
    rebate87A,
    taxAfterRebate,
    surcharge,
    cess,
    totalTax,
    totalTaxPaid,
    netPayableOrRefund,
    slabBreakdown,
    incomeItems: summary.incomeItems,
    deductionItems: summary.deductionItems,
  };
}

/**
 * Pure entry point: computes Old, New, or Both regimes per input.regimeChoice
 * and determines the recommended regime and savings.
 */
export function computeTax(
  input: TaxInput,
  config: TaxYearConfig = ACTIVE_TAX_CONFIG,
): TaxResult {
  const residencyStatus: ResidencyStatus = input.residencyStatus ?? 'resident';
  const includeOld = input.regimeChoice === 'old' || input.regimeChoice === 'both';
  const includeNew = input.regimeChoice === 'new' || input.regimeChoice === 'both';

  const oldResult = includeOld ? computeRegimeTax(input, 'old', config) : null;
  const newResult = includeNew ? computeRegimeTax(input, 'new', config) : null;

  if (oldResult && newResult) {
    if (oldResult.totalTax === newResult.totalTax) {
      return {
        ageCategory: input.ageCategory,
        residencyStatus,
        old: oldResult,
        new: newResult,
        recommended: 'tie',
        savings: 0,
      };
    }
    if (newResult.totalTax < oldResult.totalTax) {
      return {
        ageCategory: input.ageCategory,
        residencyStatus,
        old: oldResult,
        new: newResult,
        recommended: 'new',
        savings: oldResult.totalTax - newResult.totalTax,
      };
    }
    return {
      ageCategory: input.ageCategory,
      residencyStatus,
      old: oldResult,
      new: newResult,
      recommended: 'old',
      savings: newResult.totalTax - oldResult.totalTax,
    };
  }

  return {
    ageCategory: input.ageCategory,
    residencyStatus,
    old: oldResult,
    new: newResult,
    recommended: newResult ? 'new' : 'old',
    savings: 0,
  };
}
