/**
 * Single source of truth for FY 2025-26 (AY 2026-27) Indian Income Tax rules.
 * All slab bounds, rates, deduction caps, 87A rebate limits, surcharge tiers,
 * capital gains rates, and cess rates live here.
 */

export type AgeCategory = 'below60' | 'senior60to79' | 'superSenior80Plus';
export type ResidencyStatus = 'resident' | 'nri';

export interface AgeCategoryMeta {
  id: AgeCategory;
  label: string;
  shortLabel: string;
  hint: string;
}

export const AGE_CATEGORIES: AgeCategoryMeta[] = [
  {
    id: 'below60',
    label: 'Below 60 years',
    shortLabel: 'Below 60',
    hint: 'Old basic exemption ₹2.5L · 80D self max ₹25k',
  },
  {
    id: 'senior60to79',
    label: '60 – 79 years (Senior)',
    shortLabel: '60–79 Senior',
    hint: 'Old basic exemption ₹3L · 80D self max ₹50k · 80TTB ₹50k',
  },
  {
    id: 'superSenior80Plus',
    label: '80+ years (Super Senior)',
    shortLabel: '80+ Super Senior',
    hint: 'Old basic exemption ₹5L · 80D self max ₹50k · 80TTB ₹50k',
  },
];

export interface TaxSlab {
  lower: number;
  upper: number | null;
  rate: number;
}

export interface SurchargeSlab {
  lower: number;
  upper: number | null;
  rate: number;
}

export interface Rebate87AConfig {
  taxableIncomeLimit: number;
  maxRebate: number;
  marginalRelief: boolean;
}

export interface DeductionCapConfig {
  id: 'section80C' | 'section80D' | 'hraExemption' | 'homeLoanInterest';
  label: string;
  description: string;
  maxAmount: number | null;
}

export interface TaxYearConfig {
  financialYear: string;
  assessmentYear: string;
  note: string;
  officialPortalUrl: string;
  newRegime: {
    slabs: TaxSlab[];
    standardDeduction: number;
    employerNpsPercentOfBasic: number;
    rebate87A: Rebate87AConfig;
    surchargeSlabs: SurchargeSlab[];
  };
  oldRegime: {
    slabsByAge: Record<AgeCategory, TaxSlab[]>;
    standardDeduction: number;
    professionalTaxMax: number;
    employerNpsPercentOfBasic: number;
    personalNps80CCD1BMax: number;
    section80CMax: number;
    section80DMaxByAge: Record<AgeCategory, number>;
    section80DParentsMax: { below60: number; senior: number };
    homeLoan24bMax: number;
    section80TTAMax: number;
    section80TTBMax: number;
    hraMetroPercent: number;
    hraNonMetroPercent: number;
    hraBasicThresholdPercent: number;
    rebate87A: Rebate87AConfig;
    surchargeSlabs: SurchargeSlab[];
    deductionCaps: DeductionCapConfig[];
  };
  rentalStandardDeductionRate: number;
  capitalGains: {
    stcgEquity111ARate: number;
    ltcgEquity112ARate: number;
    ltcgEquity112AExemption: number;
    maxSurchargeRate: number;
  };
  healthAndEducationCessRate: number;
}

export const TAX_CONFIG_FY_2025_26: TaxYearConfig = {
  financialYear: 'FY 2025-26',
  assessmentYear: 'AY 2026-27',
  note: 'New regime slabs, ₹75,000 standard deduction, and ₹12 lakh rebate limit continue unchanged for FY 2026-27.',
  officialPortalUrl: 'https://www.incometax.gov.in',
  newRegime: {
    slabs: [
      { lower: 0, upper: 4_00_000, rate: 0 },
      { lower: 4_00_000, upper: 8_00_000, rate: 0.05 },
      { lower: 8_00_000, upper: 12_00_000, rate: 0.1 },
      { lower: 12_00_000, upper: 16_00_000, rate: 0.15 },
      { lower: 16_00_000, upper: 20_00_000, rate: 0.2 },
      { lower: 20_00_000, upper: 24_00_000, rate: 0.25 },
      { lower: 24_00_000, upper: null, rate: 0.3 },
    ],
    standardDeduction: 75_000,
    employerNpsPercentOfBasic: 0.14,
    rebate87A: {
      taxableIncomeLimit: 12_00_000,
      maxRebate: 60_000,
      marginalRelief: true,
    },
    surchargeSlabs: [
      { lower: 0, upper: 50_00_000, rate: 0 },
      { lower: 50_00_000, upper: 1_00_00_000, rate: 0.1 },
      { lower: 1_00_00_000, upper: 2_00_00_000, rate: 0.15 },
      { lower: 2_00_00_000, upper: null, rate: 0.25 },
    ],
  },
  oldRegime: {
    slabsByAge: {
      below60: [
        { lower: 0, upper: 2_50_000, rate: 0 },
        { lower: 2_50_000, upper: 5_00_000, rate: 0.05 },
        { lower: 5_00_000, upper: 10_00_000, rate: 0.2 },
        { lower: 10_00_000, upper: null, rate: 0.3 },
      ],
      senior60to79: [
        { lower: 0, upper: 3_00_000, rate: 0 },
        { lower: 3_00_000, upper: 5_00_000, rate: 0.05 },
        { lower: 5_00_000, upper: 10_00_000, rate: 0.2 },
        { lower: 10_00_000, upper: null, rate: 0.3 },
      ],
      superSenior80Plus: [
        { lower: 0, upper: 5_00_000, rate: 0 },
        { lower: 5_00_000, upper: 10_00_000, rate: 0.2 },
        { lower: 10_00_000, upper: null, rate: 0.3 },
      ],
    },
    standardDeduction: 50_000,
    professionalTaxMax: 2_500,
    employerNpsPercentOfBasic: 0.1,
    personalNps80CCD1BMax: 50_000,
    section80CMax: 1_50_000,
    section80DMaxByAge: {
      below60: 25_000,
      senior60to79: 50_000,
      superSenior80Plus: 50_000,
    },
    section80DParentsMax: {
      below60: 25_000,
      senior: 50_000,
    },
    homeLoan24bMax: 2_00_000,
    section80TTAMax: 10_000,
    section80TTBMax: 50_000,
    hraMetroPercent: 0.5,
    hraNonMetroPercent: 0.4,
    hraBasicThresholdPercent: 0.1,
    rebate87A: {
      taxableIncomeLimit: 5_00_000,
      maxRebate: 12_500,
      marginalRelief: true,
    },
    surchargeSlabs: [
      { lower: 0, upper: 50_00_000, rate: 0 },
      { lower: 50_00_000, upper: 1_00_00_000, rate: 0.1 },
      { lower: 1_00_00_000, upper: 2_00_00_000, rate: 0.15 },
      { lower: 2_00_00_000, upper: 5_00_00_000, rate: 0.25 },
      { lower: 5_00_00_000, upper: null, rate: 0.37 },
    ],
    deductionCaps: [
      {
        id: 'section80C',
        label: 'Section 80C',
        description: 'EPF, PPF, ELSS, LIC, tuition fees, home loan principal',
        maxAmount: 1_50_000,
      },
      {
        id: 'section80D',
        label: 'Section 80D',
        description: 'Health insurance (self & family)',
        maxAmount: 25_000,
      },
      {
        id: 'hraExemption',
        label: 'HRA exemption',
        description: 'Exempted House Rent Allowance (§10(13A))',
        maxAmount: null,
      },
      {
        id: 'homeLoanInterest',
        label: 'Home loan interest (§24(b))',
        description: 'Self-occupied house property interest',
        maxAmount: 2_00_000,
      },
    ],
  },
  rentalStandardDeductionRate: 0.3,
  capitalGains: {
    stcgEquity111ARate: 0.2,
    ltcgEquity112ARate: 0.125,
    ltcgEquity112AExemption: 1_25_000,
    maxSurchargeRate: 0.15,
  },
  healthAndEducationCessRate: 0.04,
};

export const ACTIVE_TAX_CONFIG = TAX_CONFIG_FY_2025_26;

export function getDeductionCapsForAge(
  ageCategory: AgeCategory,
  config: TaxYearConfig = ACTIVE_TAX_CONFIG,
): DeductionCapConfig[] {
  const max80D = config.oldRegime.section80DMaxByAge[ageCategory];
  const isSenior = ageCategory !== 'below60';

  return config.oldRegime.deductionCaps.map((cap) => {
    if (cap.id !== 'section80D') {
      return cap;
    }
    return {
      ...cap,
      description: isSenior
        ? 'Health insurance (self & family, senior citizen)'
        : 'Health insurance (self & family, below 60)',
      maxAmount: max80D,
    };
  });
}

export function getAgeCategoryMeta(ageCategory: AgeCategory): AgeCategoryMeta {
  return AGE_CATEGORIES.find((item) => item.id === ageCategory) ?? AGE_CATEGORIES[0];
}
