import { useEffect, useState } from 'react';
import { BrandLogo } from './components/BrandLogo';
import { TaxRulesPreview } from './components/TaxRulesPreview';
import { TaxWizard } from './components/TaxWizard';
import { ACTIVE_TAX_CONFIG } from './engine/taxConfig';

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const { financialYear, assessmentYear, officialPortalUrl } = ACTIVE_TAX_CONFIG;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="container header-inner">
          <div className="header-top-bar">
            <BrandLogo />
            <div className="header-controls">
              <div className="badges-row">
                <span className="badge badge--scope">
                  All Ages · Resident &amp; NRI · {financialYear} ({assessmentYear})
                </span>
                <span className="badge badge--privacy">
                  100% Browser-Only · Zero Data Leaves Device
                </span>
              </div>
              <button
                type="button"
                className="theme-toggle-btn"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              >
                {theme === 'dark' ? '☀ Light' : '☾ Dark'}
              </button>
            </div>
          </div>
          <p className="hero-subtitle">
            Complete step-by-step Indian income tax calculator — salary, bonus, HRA, bank interest,
            capital gains, 80C/80D/NPS, surcharge, and TDS refund check privately in your browser.
          </p>
        </div>
      </header>

      <main className="container main-content">
        <TaxWizard />

        <div className="secondary-tools">
          <details className="rules-collapsible">
            <summary>
              Reference: {financialYear} Tax Slabs &amp; Deduction Limits (All Ages)
            </summary>
            <div className="rules-collapsible__body">
              <TaxRulesPreview />
            </div>
          </details>
        </div>
      </main>

      <footer className="app-footer">
        <div className="container footer-inner">
          <p>
            <strong>Estimator only</strong> ({financialYear} rules) · Not tax advice · Verify
            official rules at{' '}
            <a href={officialPortalUrl} target="_blank" rel="noopener noreferrer">
              incometax.gov.in
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
