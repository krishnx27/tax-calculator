import { useState } from 'react';
import { ACTIVE_TAX_CONFIG, getAgeCategoryMeta } from '../engine/taxConfig';
import type { RegimeResult, TaxResult } from '../engine/taxEngine';
import { formatINR, formatRate } from '../utils/formatINR';
import { formatSummaryText } from '../utils/formatSummaryText';

interface Step4ResultsProps {
  result: TaxResult;
  onCompareBoth: () => void;
  onBackToEdit: () => void;
  onStartOver: () => void;
}

function DetailedRegimeCard({
  title,
  subtitle,
  isRecommended,
  regimeResult,
}: {
  title: string;
  subtitle: string;
  isRecommended: boolean;
  regimeResult: RegimeResult;
}) {
  return (
    <article className={`detailed-card ${isRecommended ? 'is-recommended' : ''}`}>
      <div className="detailed-card__head">
        <div>
          <div className="detailed-card__title-row">
            <h3>{title}</h3>
            {isRecommended && <span className="recommended-pill">RECOMMENDED</span>}
          </div>
          <p className="detailed-card__sub">{subtitle}</p>
        </div>
        <div className="detailed-card__hero">{formatINR(regimeResult.totalTax)}</div>
      </div>

      <div className="breakdown-group">
        <div className="breakdown-group__title">A. YOUR INCOME</div>
        {regimeResult.incomeItems.length > 0 ? (
          regimeResult.incomeItems.map((item) => (
            <div key={item.label} className="breakdown-row">
              <span>{item.label}</span>
              <span>{formatINR(item.amount)}</span>
            </div>
          ))
        ) : (
          <div className="breakdown-row">
            <span>Income</span>
            <span>₹0</span>
          </div>
        )}
        <div className="breakdown-row breakdown-row--total">
          <span>= Gross Total Income</span>
          <span>{formatINR(regimeResult.grossIncome)}</span>
        </div>
      </div>

      <div className="breakdown-group">
        <div className="breakdown-group__title">B. DEDUCTIONS (−)</div>
        {regimeResult.deductionItems.length > 0 ? (
          regimeResult.deductionItems.map((item) => (
            <div key={item.label} className="breakdown-row breakdown-row--ded">
              <span>{item.label}</span>
              <span>−{formatINR(item.amount)}</span>
            </div>
          ))
        ) : (
          <div className="breakdown-note">No deductions applied</div>
        )}
        <div className="breakdown-row breakdown-row--total">
          <span>= Taxable Income</span>
          <span>{formatINR(regimeResult.taxableIncome)}</span>
        </div>
      </div>

      <details className="slab-accordion">
        <summary>
          <span>C. Slab-by-slab tax calculation</span>
          <span className="slab-accordion__total">{formatINR(regimeResult.taxBeforeRebate)}</span>
        </summary>
        <div className="slab-accordion__body">
          <table className="slab-table slab-table--compact" aria-label={`${title} slab calculation`}>
            <thead>
              <tr>
                <th scope="col">Slab</th>
                <th scope="col" className="align-right">
                  Rate
                </th>
                <th scope="col" className="align-right">
                  Income
                </th>
                <th scope="col" className="align-right">
                  Tax
                </th>
              </tr>
            </thead>
            <tbody>
              {regimeResult.slabBreakdown.map((item) => (
                <tr key={item.slab}>
                  <td>{item.slab}</td>
                  <td className="align-right">{formatRate(item.rate)}</td>
                  <td className="align-right">{formatINR(item.taxableSlice)}</td>
                  <td className="align-right rate-cell">{formatINR(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <div className="breakdown-group">
        <div className="breakdown-group__title">D. REBATE, SURCHARGE &amp; CESS</div>
        {regimeResult.capitalGainsTax > 0 && (
          <div className="breakdown-row">
            <span>Capital Gains Tax (§111A / §112A)</span>
            <span>{formatINR(regimeResult.capitalGainsTax)}</span>
          </div>
        )}
        <div className="breakdown-row breakdown-row--ded">
          <span>Section 87A Rebate (incl. marginal relief)</span>
          <span>
            {regimeResult.rebate87A > 0 ? `−${formatINR(regimeResult.rebate87A)}` : '₹0'}
          </span>
        </div>
        {regimeResult.surcharge > 0 && (
          <div className="breakdown-row">
            <span>Surcharge</span>
            <span>+{formatINR(regimeResult.surcharge)}</span>
          </div>
        )}
        <div className="breakdown-row">
          <span>
            Health &amp; Education Cess ({Math.round(ACTIVE_TAX_CONFIG.healthAndEducationCessRate * 100)}%)
          </span>
          <span>{regimeResult.cess > 0 ? `+${formatINR(regimeResult.cess)}` : '₹0'}</span>
        </div>
        <div className="breakdown-row breakdown-row--hero">
          <span>Total Tax Payable</span>
          <span>{formatINR(regimeResult.totalTax)}</span>
        </div>
      </div>
    </article>
  );
}

export function Step4Results({
  result,
  onCompareBoth,
  onBackToEdit,
  onStartOver,
}: Step4ResultsProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const ageMeta = getAgeCategoryMeta(result.ageCategory);
  const isComparison = Boolean(result.old && result.new);

  const primaryRegimeResult =
    result.recommended === 'old'
      ? (result.old ?? result.new!)
      : (result.new ?? result.old!);

  const primaryLabel =
    result.recommended === 'tie'
      ? 'Recommended Regime (Tie)'
      : result.recommended === 'old'
        ? 'Old Regime (Recommended)'
        : 'New Regime (Recommended)';

  const netDiff = primaryRegimeResult.netPayableOrRefund;

  let tdsTitle = 'Perfectly Balanced';
  let tdsSub = 'Your TDS and advance tax exactly match your tax liability. No refund, no due.';
  let tdsTone: 'refund' | 'due' | 'balanced' = 'balanced';

  if (netDiff < 0) {
    tdsTitle = `Refund Due: ${formatINR(Math.abs(netDiff))}`;
    tdsSub = 'You paid more TDS / advance tax than your final tax liability — you can claim this refund when filing ITR.';
    tdsTone = 'refund';
  } else if (netDiff > 0) {
    tdsTitle = `Remaining Tax to Pay: ${formatINR(netDiff)}`;
    tdsSub =
      primaryRegimeResult.totalTaxPaid > 0
        ? 'This balance remains payable via self-assessment tax before filing your ITR.'
        : 'Total estimated tax payable for the financial year.';
    tdsTone = 'due';
  }

  const handleCopySummary = async () => {
    const text = formatSummaryText(result);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        setCopyStatus('copied');
        return;
      }
    } catch {
      // Fallback for file://
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopyStatus(copied ? 'copied' : 'failed');
    } catch {
      setCopyStatus('failed');
    }
  };

  return (
    <div className="results-screen" aria-live="polite">
      {/* Winner Headline */}
      <div
        className={`headline-card headline-card--${
          isComparison ? result.recommended : 'single'
        }`}
      >
        <div className="headline-card__top">
          <span className="headline-badge">
            {isComparison
              ? result.recommended === 'tie'
                ? '= Tie · Equal Tax'
                : result.recommended === 'new'
                  ? '✓ Recommended · New Regime'
                  : '✓ Recommended · Old Regime'
              : 'Selected Regime Report'}
          </span>
          {!isComparison && (
            <button type="button" className="btn-link" onClick={onCompareBoth}>
              Compare both regimes side by side
            </button>
          )}
        </div>
        <h2 className="headline-card__title">
          {isComparison
            ? result.recommended === 'tie'
              ? 'Both regimes cost the same.'
              : result.recommended === 'new'
                ? `New regime saves you ${formatINR(result.savings)} compared to Old regime`
                : `Old regime saves you ${formatINR(result.savings)} compared to New regime`
            : `Total tax payable: ${formatINR(primaryRegimeResult.totalTax)}`}
        </h2>
        <p className="headline-card__sub">
          Profile: {result.residencyStatus === 'nri' ? 'NRI (Non-Resident)' : 'Resident Indian'} ·{' '}
          {ageMeta.label} · {ACTIVE_TAX_CONFIG.financialYear}
        </p>
      </div>

      {/* Tax & TDS Summary Card */}
      <section className="tds-summary-card" aria-label="Tax and TDS summary">
        <h3>Tax &amp; TDS Summary ({primaryLabel})</h3>
        <div className="tds-summary-rows">
          <div className="breakdown-row">
            <span>Total Tax Payable</span>
            <strong>{formatINR(primaryRegimeResult.totalTax)}</strong>
          </div>
          <div className="breakdown-row">
            <span>Total TDS &amp; Advance Tax Paid</span>
            <strong>−{formatINR(primaryRegimeResult.totalTaxPaid)}</strong>
          </div>
        </div>
        <div className={`tds-status-banner tds-status-banner--${tdsTone}`}>
          <strong>{tdsTitle}</strong>
          <span>{tdsSub}</span>
        </div>
      </section>

      {/* Detailed Side-by-Side Breakdown */}
      <section aria-label="Detailed tax breakdown">
        <div className="detailed-header">
          <h3>Detailed Tax Breakdown</h3>
          <p>Here is exactly how the math works out for each regime.</p>
        </div>

        <div className="detailed-grid">
          {result.new && (
            <DetailedRegimeCard
              title="New Regime"
              subtitle="Default FY 2025-26 slabs with ₹75,000 standard deduction"
              isRecommended={isComparison && result.recommended === 'new'}
              regimeResult={result.new}
            />
          )}
          {result.old && (
            <DetailedRegimeCard
              title={`Old Regime (${result.residencyStatus === 'nri' ? 'NRI' : ageMeta.shortLabel})`}
              subtitle="With all your eligible exemptions & deductions"
              isRecommended={isComparison && result.recommended === 'old'}
              regimeResult={result.old}
            />
          )}
        </div>
      </section>

      {/* Actions */}
      <div className="results-actions">
        <button type="button" className="btn btn--secondary" onClick={onBackToEdit}>
          ← Back to edit
        </button>

        <div className="results-actions__right">
          <button type="button" className="btn btn--secondary" onClick={handleCopySummary}>
            {copyStatus === 'copied'
              ? '✓ Copied summary'
              : copyStatus === 'failed'
                ? 'Copy unavailable'
                : 'Copy summary as text'}
          </button>
          <button type="button" className="btn btn--secondary" onClick={() => window.print()}>
            Print / Save PDF
          </button>
          <button type="button" className="btn btn--primary" onClick={onStartOver}>
            Start over
          </button>
        </div>
      </div>
    </div>
  );
}
