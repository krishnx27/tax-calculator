import { ACTIVE_TAX_CONFIG, getAgeCategoryMeta } from '../engine/taxConfig';
import type { RegimeResult, TaxResult } from '../engine/taxEngine';
import { formatINR } from './formatINR';

function formatRegimeBlock(label: string, r: RegimeResult): string[] {
  const lines = [
    `${label}:`,
    `  Gross total income:      ${formatINR(r.grossIncome)}`,
    `  Deductions & exemptions: ${formatINR(r.deductions)}`,
    `  Taxable income:          ${formatINR(r.taxableIncome)}`,
    `  Tax before rebate:       ${formatINR(r.taxBeforeRebate)}`,
    `  Section 87A rebate:      ${r.rebate87A > 0 ? `-${formatINR(r.rebate87A)}` : formatINR(0)}`,
    `  Tax after rebate:        ${formatINR(r.taxAfterRebate)}`,
  ];

  if (r.surcharge > 0) {
    lines.push(`  Surcharge:               +${formatINR(r.surcharge)}`);
  }

  lines.push(
    `  H&E Cess (4%):           ${r.cess > 0 ? `+${formatINR(r.cess)}` : formatINR(0)}`,
    `  Total tax payable:       ${formatINR(r.totalTax)}`,
  );

  if (r.totalTaxPaid > 0) {
    lines.push(`  TDS / Advance Tax Paid:  -${formatINR(r.totalTaxPaid)}`);
    if (r.netPayableOrRefund < 0) {
      lines.push(`  Refund Due:              ${formatINR(Math.abs(r.netPayableOrRefund))}`);
    } else if (r.netPayableOrRefund > 0) {
      lines.push(`  Remaining Tax Due:       ${formatINR(r.netPayableOrRefund)}`);
    } else {
      lines.push(`  Balance:                 ₹0 (Settled)`);
    }
  }

  return lines;
}

/**
 * Formats a TaxResult as clean plain text for the local "Copy summary" button.
 */
export function formatSummaryText(result: TaxResult): string {
  const { financialYear, assessmentYear } = ACTIVE_TAX_CONFIG;
  const residencyLabel = result.residencyStatus === 'nri' ? 'NRI' : 'Resident Indian';
  const lines: string[] = [
    `TaxShield IN — Indian Income Tax Estimate (${financialYear} / ${assessmentYear})`,
    `Profile: ${residencyLabel} · ${getAgeCategoryMeta(result.ageCategory).label}`,
    '------------------------------------------------------------',
  ];

  if (result.old && result.new) {
    if (result.recommended === 'tie') {
      lines.push(`Result: Both regimes cost the same (${formatINR(result.new.totalTax)})`);
    } else {
      const winner = result.recommended === 'new' ? 'New regime' : 'Old regime';
      lines.push(`Result: ${winner} saves you ${formatINR(result.savings)}`);
    }
  } else if (result.new) {
    lines.push(`New regime tax payable: ${formatINR(result.new.totalTax)}`);
  } else if (result.old) {
    lines.push(`Old regime tax payable: ${formatINR(result.old.totalTax)}`);
  }

  if (result.old) {
    const ageLabel =
      result.residencyStatus === 'nri'
        ? 'NRI · ₹2.5L basic limit'
        : getAgeCategoryMeta(result.ageCategory).label;
    lines.push('', ...formatRegimeBlock(`Old Regime (${ageLabel})`, result.old));
  }
  if (result.new) {
    lines.push('', ...formatRegimeBlock('New Regime', result.new));
  }

  lines.push(
    '',
    'Generated 100% locally in browser · Estimates only, not tax advice.',
  );

  return lines.join('\n');
}
