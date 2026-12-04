import type { AgeCategory, ResidencyStatus } from '../engine/taxConfig';
import type { EmploymentType, RegimeChoice, TaxInput } from '../engine/taxEngine';
import { parseCurrencyInput } from '../utils/currencyInput';

export type PeriodUnit = 'monthly' | 'yearly';

export interface WizardDraft {
  // Step 1: Age, Residency & Employment
  residencyStatus: ResidencyStatus;
  ageCategory: AgeCategory;
  employmentType: EmploymentType;

  // Step 2: Salary & Bonus
  salaryPeriod: PeriodUnit;
  grossSalaryRaw: string;
  basicSalaryRaw: string;
  hasBonus: boolean;
  bonusPeriod: PeriodUnit;
  bonusRaw: string;

  // Step 3: Salary Components
  hasHraComponent: boolean;
  hraPeriod: PeriodUnit;
  hraReceivedRaw: string;
  hasProfTax: boolean;
  profTaxRaw: string;
  hasEmployerNps: boolean;
  employerNpsRaw: string;

  // Step 4: Other Income (Bank Interest, Rental, Business, Capital Gains)
  hasBankInterest: boolean;
  fdPeriod: PeriodUnit;
  fdInterestRaw: string;
  savingsPeriod: PeriodUnit;
  savingsInterestRaw: string;
  hasRentalIncome: boolean;
  rentalPeriod: PeriodUnit;
  rentalIncomeRaw: string;
  hasBusinessIncome: boolean;
  businessIncomeRaw: string;
  hasCapitalGains: boolean;
  stcgEquityRaw: string;
  ltcgEquityRaw: string;
  otherIncomeRaw: string;

  // Step 5: Rent & HRA
  paysRent: boolean;
  rentPeriod: PeriodUnit;
  rentPaidRaw: string;
  isMetroCity: boolean;

  // Step 6: Section 80C Investments (Itemized)
  has80C: boolean;
  epf80CRaw: string;
  lic80CRaw: string;
  ppf80CRaw: string;
  elss80CRaw: string;
  tuition80CRaw: string;
  homeLoanPrincipal80CRaw: string;
  nscFd80CRaw: string;

  // Step 7: Health Insurance (Section 80D)
  has80D: boolean;
  self80DRaw: string;
  hasParentsHealth: boolean;
  parentsSenior: boolean;
  parents80DRaw: string;

  // Step 8: Home Loan, Education Loan & Personal NPS
  hasHomeLoan: boolean;
  homeLoanInterestRaw: string;
  hasPersonalNps: boolean;
  nps80CCD1BRaw: string;
  hasEducationLoan: boolean;
  educationLoan80ERaw: string;

  // Step 9: Regime Choice
  regimeChoice: RegimeChoice;

  // Step 10: TDS & Advance Tax Paid
  hasTdsPaid: boolean;
  tdsSalaryRaw: string;
  tdsOtherRaw: string;
  advanceTaxRaw: string;
}

export const INITIAL_WIZARD_DRAFT: WizardDraft = {
  residencyStatus: 'resident',
  ageCategory: 'below60',
  employmentType: 'salaried',

  salaryPeriod: 'monthly',
  grossSalaryRaw: '',
  basicSalaryRaw: '',
  hasBonus: false,
  bonusPeriod: 'yearly',
  bonusRaw: '',

  hasHraComponent: false,
  hraPeriod: 'monthly',
  hraReceivedRaw: '',
  hasProfTax: false,
  profTaxRaw: '2,400',
  hasEmployerNps: false,
  employerNpsRaw: '',

  hasBankInterest: false,
  fdPeriod: 'yearly',
  fdInterestRaw: '',
  savingsPeriod: 'yearly',
  savingsInterestRaw: '',
  hasRentalIncome: false,
  rentalPeriod: 'monthly',
  rentalIncomeRaw: '',
  hasBusinessIncome: false,
  businessIncomeRaw: '',
  hasCapitalGains: false,
  stcgEquityRaw: '',
  ltcgEquityRaw: '',
  otherIncomeRaw: '',

  paysRent: false,
  rentPeriod: 'monthly',
  rentPaidRaw: '',
  isMetroCity: true,

  has80C: false,
  epf80CRaw: '',
  lic80CRaw: '',
  ppf80CRaw: '',
  elss80CRaw: '',
  tuition80CRaw: '',
  homeLoanPrincipal80CRaw: '',
  nscFd80CRaw: '',

  has80D: false,
  self80DRaw: '',
  hasParentsHealth: false,
  parentsSenior: false,
  parents80DRaw: '',

  hasHomeLoan: false,
  homeLoanInterestRaw: '',
  hasPersonalNps: false,
  nps80CCD1BRaw: '',
  hasEducationLoan: false,
  educationLoan80ERaw: '',

  regimeChoice: 'both',

  hasTdsPaid: false,
  tdsSalaryRaw: '',
  tdsOtherRaw: '',
  advanceTaxRaw: '',
};

export function toAnnualAmount(raw: string, period: PeriodUnit = 'yearly'): number {
  const parsed = parseCurrencyInput(raw, { required: false });
  if (!parsed.valid) return 0;
  return period === 'monthly' ? parsed.value * 12 : parsed.value;
}

export function sumSection80CDraft(draft: WizardDraft): number {
  if (!draft.has80C) return 0;
  return (
    toAnnualAmount(draft.epf80CRaw) +
    toAnnualAmount(draft.lic80CRaw) +
    toAnnualAmount(draft.ppf80CRaw) +
    toAnnualAmount(draft.elss80CRaw) +
    toAnnualAmount(draft.tuition80CRaw) +
    toAnnualAmount(draft.homeLoanPrincipal80CRaw) +
    toAnnualAmount(draft.nscFd80CRaw)
  );
}

export function buildTaxInputFromDraft(draft: WizardDraft): TaxInput {
  const isSalariedOrPensioner =
    draft.employmentType === 'salaried' || draft.employmentType === 'pensioner';

  return {
    residencyStatus: draft.residencyStatus,
    ageCategory: draft.ageCategory,
    employmentType: draft.employmentType,

    grossSalary: isSalariedOrPensioner
      ? toAnnualAmount(draft.grossSalaryRaw, draft.salaryPeriod)
      : 0,
    basicSalary:
      draft.employmentType === 'salaried'
        ? toAnnualAmount(draft.basicSalaryRaw, draft.salaryPeriod)
        : 0,
    bonusIncome:
      isSalariedOrPensioner && draft.hasBonus
        ? toAnnualAmount(draft.bonusRaw, draft.bonusPeriod)
        : 0,
    hraReceived:
      draft.employmentType === 'salaried' && draft.hasHraComponent
        ? toAnnualAmount(draft.hraReceivedRaw, draft.hraPeriod)
        : 0,
    professionalTax:
      draft.employmentType === 'salaried' && draft.hasProfTax
        ? toAnnualAmount(draft.profTaxRaw)
        : 0,
    employerNps:
      draft.employmentType === 'salaried' && draft.hasEmployerNps
        ? toAnnualAmount(draft.employerNpsRaw)
        : 0,

    fdInterest: draft.hasBankInterest ? toAnnualAmount(draft.fdInterestRaw, draft.fdPeriod) : 0,
    savingsInterest: draft.hasBankInterest
      ? toAnnualAmount(draft.savingsInterestRaw, draft.savingsPeriod)
      : 0,
    rentalIncome: draft.hasRentalIncome
      ? toAnnualAmount(draft.rentalIncomeRaw, draft.rentalPeriod)
      : 0,
    businessIncome:
      draft.employmentType === 'business' || draft.hasBusinessIncome
        ? toAnnualAmount(draft.businessIncomeRaw)
        : 0,
    otherIncome: toAnnualAmount(draft.otherIncomeRaw),
    stcgEquity: draft.hasCapitalGains ? toAnnualAmount(draft.stcgEquityRaw) : 0,
    ltcgEquity: draft.hasCapitalGains ? toAnnualAmount(draft.ltcgEquityRaw) : 0,

    rentPaid: draft.paysRent ? toAnnualAmount(draft.rentPaidRaw, draft.rentPeriod) : 0,
    isMetroCity: draft.isMetroCity,

    deduction80C: sumSection80CDraft(draft),
    deduction80D: draft.has80D ? toAnnualAmount(draft.self80DRaw) : 0,
    deduction80DParents:
      draft.has80D && draft.hasParentsHealth ? toAnnualAmount(draft.parents80DRaw) : 0,
    parentsSenior: draft.parentsSenior,
    hraExemption: 0,
    homeLoanInterest: draft.hasHomeLoan ? toAnnualAmount(draft.homeLoanInterestRaw) : 0,
    nps80CCD1B: draft.hasPersonalNps ? toAnnualAmount(draft.nps80CCD1BRaw) : 0,
    educationLoan80E: draft.hasEducationLoan ? toAnnualAmount(draft.educationLoan80ERaw) : 0,

    regimeChoice: draft.regimeChoice,

    tdsSalary: draft.hasTdsPaid ? toAnnualAmount(draft.tdsSalaryRaw) : 0,
    tdsOther: draft.hasTdsPaid ? toAnnualAmount(draft.tdsOtherRaw) : 0,
    advanceTaxPaid: draft.hasTdsPaid ? toAnnualAmount(draft.advanceTaxRaw) : 0,
  };
}
