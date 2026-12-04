import { useState } from 'react';
import {
  ACTIVE_TAX_CONFIG,
  AGE_CATEGORIES,
  getAgeCategoryMeta,
  getDeductionCapsForAge,
  type AgeCategory,
  type TaxSlab,
} from '../engine/taxConfig';
import { formatINR, formatRate, formatSlabRange } from '../utils/formatINR';

interface SlabTableProps {
  title: string;
  slabs: TaxSlab[];
}

function SlabTable({ title, slabs }: SlabTableProps) {
  return (
    <table className="slab-table" aria-label={title}>
      <thead>
        <tr>
          <th scope="col">Taxable income</th>
          <th scope="col" className="align-right">
            Tax rate
          </th>
        </tr>
      </thead>
      <tbody>
        {slabs.map((slab) => {
          const rangeLabel = formatSlabRange(slab.lower, slab.upper);
          return (
            <tr key={`${slab.lower}-${slab.upper ?? 'max'}`}>
              <td>{rangeLabel}</td>
              <td className="align-right rate-cell">{formatRate(slab.rate)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/**
 * Reference viewer: renders slabs, standard deductions, 87A rebates,
 * and age-adjusted old-regime deduction caps directly from taxConfig.ts.
 */
export function TaxRulesPreview() {
  const [selectedAge, setSelectedAge] = useState<AgeCategory>('below60');
  const config = ACTIVE_TAX_CONFIG;
  const cessPercent = Math.round(config.healthAndEducationCessRate * 100);
  const ageMeta = getAgeCategoryMeta(selectedAge);
  const deductionCaps = getDeductionCapsForAge(selectedAge, config);

  return (
    <section className="rules-section" aria-labelledby="rules-heading">
      <div className="section-header">
        <div>
          <h2 id="rules-heading">Active Tax Rules Reference</h2>
          <p className="section-subtitle">
            Loaded live from <code>src/engine/taxConfig.ts</code> ({config.financialYear} /{' '}
            {config.assessmentYear}). {config.note}
          </p>
        </div>
      </div>

      <div className="regime-grid">
        <article className="card regime-card">
          <div className="card-header">
            <span className="regime-pill regime-pill--new">Default Regime</span>
            <h3>New Tax Regime</h3>
            <p className="card-caption">Lower slab rates · Identical for all age groups</p>
          </div>

          <SlabTable title="New tax regime slabs" slabs={config.newRegime.slabs} />

          <dl className="rule-facts">
            <div className="fact-row">
              <dt>Standard deduction (salaried / pensioners)</dt>
              <dd>{formatINR(config.newRegime.standardDeduction)}</dd>
            </div>
            <div className="fact-row">
              <dt>Section 87A rebate</dt>
              <dd>
                Up to {formatINR(config.newRegime.rebate87A.maxRebate)} (taxable income ≤{' '}
                {formatINR(config.newRegime.rebate87A.taxableIncomeLimit)})
              </dd>
            </div>
            <div className="fact-row">
              <dt>87A marginal relief</dt>
              <dd>{config.newRegime.rebate87A.marginalRelief ? 'Enabled' : 'Disabled'}</dd>
            </div>
            <div className="fact-row">
              <dt>Health &amp; Education Cess</dt>
              <dd>{cessPercent}% on tax after rebate</dd>
            </div>
            <div className="fact-row">
              <dt>80C / 80D / HRA / §24(b)</dt>
              <dd className="muted-value">Not available</dd>
            </div>
          </dl>
        </article>

        <article className="card regime-card">
          <div className="card-header">
            <span className="regime-pill regime-pill--old">Optional Regime</span>
            <h3>Old Tax Regime</h3>
            <p className="card-caption">{ageMeta.label} · With deductions</p>
          </div>

          <div className="age-tabs" role="tablist" aria-label="Old regime age slabs">
            {AGE_CATEGORIES.map((age) => (
              <button
                key={age.id}
                type="button"
                role="tab"
                aria-selected={selectedAge === age.id}
                className={`age-tab ${selectedAge === age.id ? 'is-active' : ''}`}
                onClick={() => setSelectedAge(age.id)}
              >
                {age.shortLabel}
              </button>
            ))}
          </div>

          <SlabTable
            title={`Old tax regime slabs (${ageMeta.label})`}
            slabs={config.oldRegime.slabsByAge[selectedAge]}
          />

          <dl className="rule-facts">
            <div className="fact-row">
              <dt>Standard deduction (salaried / pensioners)</dt>
              <dd>{formatINR(config.oldRegime.standardDeduction)}</dd>
            </div>
            <div className="fact-row">
              <dt>Section 87A rebate</dt>
              <dd>
                Up to {formatINR(config.oldRegime.rebate87A.maxRebate)} (taxable income ≤{' '}
                {formatINR(config.oldRegime.rebate87A.taxableIncomeLimit)})
              </dd>
            </div>
            <div className="fact-row">
              <dt>87A marginal relief</dt>
              <dd>{config.oldRegime.rebate87A.marginalRelief ? 'Enabled' : 'Disabled'}</dd>
            </div>
            <div className="fact-row">
              <dt>Health &amp; Education Cess</dt>
              <dd>{cessPercent}% on tax after rebate</dd>
            </div>
          </dl>

          <div className="caps-block">
            <h4>Supported Old-Regime Deductions ({ageMeta.shortLabel})</h4>
            <ul className="caps-list">
              {deductionCaps.map((item) => (
                <li key={item.id} className="cap-item">
                  <div>
                    <span className="cap-label">{item.label}</span>
                    <span className="cap-desc">{item.description}</span>
                  </div>
                  <span className="cap-amount">
                    {item.maxAmount !== null ? `Max ${formatINR(item.maxAmount)}` : 'User-entered'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </section>
  );
}
