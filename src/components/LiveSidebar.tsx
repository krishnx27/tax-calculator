import { useState } from 'react';
import { ACTIVE_TAX_CONFIG } from '../engine/taxConfig';
import type { RegimeResult, TaxRegime, TaxResult } from '../engine/taxEngine';
import { formatINR, formatRate } from '../utils/formatINR';

interface LiveSidebarProps {
  result: TaxResult;
  preferredView?: TaxRegime;
}

export function LiveSidebar({ result }: LiveSidebarProps) {
  const [selectedTab, setSelectedTab] = useState<TaxRegime>('new');

  const activeRegime: TaxRegime = selectedTab;
  const activeResult: RegimeResult | null =
    activeRegime === 'new' ? result.new : result.old;
  const bestRegime = result.recommended;

  const hasIncome = (activeResult?.grossIncome ?? 0) > 0;

  return (
    <aside className="live-sidebar" aria-label="Your Live Tax Estimate">
      <div className="card live-sidebar-card">
        <div className="live-sidebar__header">
          <h3>Your Live Tax Estimate</h3>
          <span className="fy-chip">{ACTIVE_TAX_CONFIG.financialYear}</span>
        </div>

        <div className="regime-tabs" role="tablist" aria-label="Preview regime">
          <button
            type="button"
            role="tab"
            aria-selected={activeRegime === 'new'}
            className={`regime-tab ${activeRegime === 'new' ? 'is-active' : ''}`}
            onClick={() => setSelectedTab('new')}
          >
            <span>New</span>
            {hasIncome && bestRegime === 'new' && <span className="best-mini-pill">Best</span>}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeRegime === 'old'}
            className={`regime-tab ${activeRegime === 'old' ? 'is-active' : ''}`}
            onClick={() => setSelectedTab('old')}
          >
            <span>Old</span>
            {hasIncome && bestRegime === 'old' && <span className="best-mini-pill">Best</span>}
          </button>
        </div>

        {!hasIncome || !activeResult ? (
          <div className="live-empty-state">
            <div className="live-empty-icon" aria-hidden="true">
              ₹
            </div>
            <p>Enter your income details to watch your live Old vs New tax estimate update here.</p>
          </div>
        ) : (
          <div className="live-breakdown">
            <div className="live-hero-box">
              <div className="live-hero-box__label">
                Estimated Tax Payable ({activeRegime === 'new' ? 'New' : 'Old'} Regime)
              </div>
              <div className="live-hero-box__amount">{formatINR(activeResult.totalTax)}</div>
              <div className="live-hero-box__sub">
                On gross income of {formatINR(activeResult.grossIncome)}
              </div>
            </div>

            <div className="breakdown-group">
              <div className="breakdown-group__title">A. YOUR INCOME</div>
              {activeResult.incomeItems.map((item) => (
                <div key={item.label} className="breakdown-row">
                  <span>{item.label}</span>
                  <span>{formatINR(item.amount)}</span>
                </div>
              ))}
              <div className="breakdown-row breakdown-row--total">
                <span>= Gross Income</span>
                <span>{formatINR(activeResult.grossIncome)}</span>
              </div>
            </div>

            <div className="breakdown-group">
              <div className="breakdown-group__title">B. DEDUCTIONS (−)</div>
              {activeResult.deductionItems.length > 0 ? (
                activeResult.deductionItems.map((item) => (
                  <div key={item.label} className="breakdown-row breakdown-row--ded">
                    <span>{item.label}</span>
                    <span>−{formatINR(item.amount)}</span>
                  </div>
                ))
              ) : (
                <div className="breakdown-note">
                  {activeRegime === 'new'
                    ? 'New regime: only standard deduction & employer NPS apply.'
                    : 'No deductions added yet.'}
                </div>
              )}
              <div className="breakdown-row breakdown-row--total">
                <span>= Taxable Income</span>
                <span>{formatINR(activeResult.taxableIncome)}</span>
              </div>
            </div>

            <div className="breakdown-group">
              <div className="breakdown-group__title">C. TAX ON SLABS</div>
              <table className="mini-slab-table" aria-label="Live slab tax">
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
                  {activeResult.slabBreakdown.map((s) => (
                    <tr key={s.slab}>
                      <td>{s.slab}</td>
                      <td className="align-right">{formatRate(s.rate)}</td>
                      <td className="align-right">{formatINR(s.taxableSlice)}</td>
                      <td className="align-right">{formatINR(s.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {activeResult.capitalGainsTax > 0 && (
                <div className="breakdown-row">
                  <span>Capital Gains Tax (§111A / §112A)</span>
                  <span>{formatINR(activeResult.capitalGainsTax)}</span>
                </div>
              )}

              <div className="breakdown-row breakdown-row--ded">
                <span>Section 87A Rebate</span>
                <span>
                  {activeResult.rebate87A > 0 ? `−${formatINR(activeResult.rebate87A)}` : '₹0'}
                </span>
              </div>

              {activeResult.surcharge > 0 && (
                <div className="breakdown-row">
                  <span>Surcharge</span>
                  <span>+{formatINR(activeResult.surcharge)}</span>
                </div>
              )}

              <div className="breakdown-row">
                <span>Health &amp; Education Cess (4%)</span>
                <span>{activeResult.cess > 0 ? `+${formatINR(activeResult.cess)}` : '₹0'}</span>
              </div>

              <div className="breakdown-row breakdown-row--hero">
                <span>Total Tax Payable</span>
                <span>{formatINR(activeResult.totalTax)}</span>
              </div>

              {activeResult.totalTaxPaid > 0 && (
                <>
                  <div className="breakdown-row breakdown-row--ded">
                    <span>TDS &amp; Advance Tax Paid</span>
                    <span>−{formatINR(activeResult.totalTaxPaid)}</span>
                  </div>
                  <div className="breakdown-row breakdown-row--total">
                    <span>
                      {activeResult.netPayableOrRefund < 0 ? 'Refund Due' : 'Balance Tax Due'}
                    </span>
                    <span>{formatINR(Math.abs(activeResult.netPayableOrRefund))}</span>
                  </div>
                </>
              )}
            </div>

            {result.old && result.new && (
              <div className="live-savings-banner">
                {result.recommended === 'tie' ? (
                  <span>Both regimes cost the same ({formatINR(result.new.totalTax)})</span>
                ) : result.recommended === 'new' ? (
                  <span>
                    ✓ New Regime saves you <strong>{formatINR(result.savings)}</strong> vs Old (
                    {formatINR(result.old.totalTax)})
                  </span>
                ) : (
                  <span>
                    ✓ Old Regime saves you <strong>{formatINR(result.savings)}</strong> vs New (
                    {formatINR(result.new.totalTax)})
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        <div className="live-sidebar__footer">
          100% Private &amp; Secure · Data never leaves your browser
        </div>
      </div>
    </aside>
  );
}
