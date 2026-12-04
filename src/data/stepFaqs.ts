export interface FaqItem {
  q: string;
  a: string;
}

export const STEP_FAQS: Record<number, FaqItem[]> = {
  1: [
    {
      q: 'Why does Residency Status (Resident vs NRI) matter?',
      a: 'NRIs are not eligible for the Section 87A tax rebate (up to ₹12L in New Regime / ₹5L in Old Regime) and get ₹2.5L basic exemption in the Old Regime regardless of age.',
    },
    {
      q: 'Which age category should I choose?',
      a: 'Use your age as on 31 March 2026 (end of FY 2025-26). Senior citizens (60–79) and Super Seniors (80+) get higher basic exemption slabs and ₹50,000 Section 80D & 80TTB limits in the Old Regime.',
    },
  ],
  2: [
    {
      q: 'Where do I find my Gross Salary and Basic Pay?',
      a: 'Check the "Earnings" column on your monthly payslip or Form 16 Part B. Basic Pay is used only to calculate your HRA exemption and Employer NPS limit.',
    },
    {
      q: 'Do bonuses or incentives count as taxable income?',
      a: 'Yes, performance bonuses, joining bonuses, and annual incentives are added to your salary income for the financial year.',
    },
  ],
  3: [
    {
      q: 'Why is Employer NPS (80CCD(2)) special?',
      a: 'Unlike 80C or 80D, Employer NPS contribution is deductible under BOTH the Old Regime (up to 10% of Basic) and the New Regime (up to 14% of Basic).',
    },
    {
      q: 'How much Professional Tax is usually deducted?',
      a: 'Most states deduct ₹200/month (₹2,400/year; max ₹2,500/year). It is deductible under the Old Regime.',
    },
  ],
  4: [
    {
      q: 'Do I have to report small savings account interest?',
      a: 'Yes, all bank FD and savings interest must be reported under Income from Other Sources. In the Old Regime, ₹10,000 (80TTA) or ₹50,000 for resident seniors (80TTB) is deducted.',
    },
    {
      q: 'How are equity shares & mutual fund gains taxed?',
      a: 'Short-term gains (§111A, held ≤ 12 months) are taxed at 20%. Long-term gains (§112A, held > 12 months) above ₹1,25,000 are taxed at 12.5%, outside the 87A rebate.',
    },
  ],
  5: [
    {
      q: 'How is HRA exemption calculated?',
      a: 'Under Section 10(13A), it is the lowest of: (1) Actual HRA received, (2) Rent paid minus 10% of Basic Salary, or (3) 50% of Basic in Metro cities (Delhi, Mumbai, Kolkata, Chennai) / 40% elsewhere.',
    },
    {
      q: 'What if I pay rent to my parents?',
      a: 'You can claim HRA if you actually pay rent via bank transfer/cheque and your parents report the rent in their own ITR.',
    },
  ],
  6: [
    {
      q: 'What is the maximum limit under Section 80C?',
      a: 'The combined limit across EPF, PPF, LIC, ELSS, tuition fees, home loan principal, and NSC/tax-saver FD is ₹1,50,000 per year (Old Regime only).',
    },
  ],
  7: [
    {
      q: 'Can I claim my parents’ health insurance separately?',
      a: 'Yes! Under Section 80D (Old Regime), you get ₹25,000/₹50,000 for yourself & family PLUS an additional ₹25,000 (if parents are below 60) or ₹50,000 (if parents are 60+).',
    },
  ],
  8: [
    {
      q: 'Can I claim Personal NPS ₹50,000 over and above 80C?',
      a: 'Yes, under Section 80CCD(1B) in the Old Regime, your own voluntary Tier-I NPS contribution gets an extra ₹50,000 deduction beyond the ₹1.5L 80C limit.',
    },
  ],
  9: [
    {
      q: 'Which regime is better if I have minimal deductions?',
      a: 'For FY 2025-26, the New Regime makes income up to ₹12,00,000 (₹12,75,000 salaried after ₹75k standard deduction) effectively zero-tax via Section 87A rebate.',
    },
  ],
  10: [
    {
      q: 'Where do I check how much TDS was already cut?',
      a: 'Check your Form 16 (from your employer), Form 26AS, or AIS (Annual Information Statement) on incometax.gov.in for total salary, FD, and advance tax paid.',
    },
  ],
};
