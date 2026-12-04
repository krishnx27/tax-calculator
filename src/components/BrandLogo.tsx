/**
 * Custom inline SVG fintech emblem (shield + Rupee ₹ motif) — zero external requests.
 */
export function BrandLogo() {
  return (
    <div className="brand-lockup">
      <svg
        className="brand-emblem"
        width="44"
        height="44"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="shieldGrad" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#0ea5e9" />
          </linearGradient>
        </defs>
        <path
          d="M24 3L41 9.5V22.5C41 33.4 33.7 41.8 24 45C14.3 41.8 7 33.4 7 22.5V9.5L24 3Z"
          fill="#0f172a"
          stroke="url(#shieldGrad)"
          strokeWidth="2.5"
        />
        <path
          d="M24 6.5L37.5 11.7V22.3C37.5 31.1 31.6 37.9 24 40.7C16.4 37.9 10.5 31.1 10.5 22.3V11.7L24 6.5Z"
          fill="url(#shieldGrad)"
          fillOpacity="0.16"
        />
        <path
          d="M17.5 15.5H30.5M17.5 20.5H30.5M22.5 15.5C25.3 15.5 27.2 17.2 27.2 19.8C27.2 22.6 25.1 24.5 21.8 24.5H18L27.5 33.5"
          stroke="#ecfdf5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div>
        <span className="brand-kicker">TaxShield IN · Private Tax Estimator</span>
        <h1>Indian Income Tax Calculator</h1>
      </div>
    </div>
  );
}
