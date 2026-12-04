# Indian Income Tax Calculator (FY 2025-26 / AY 2026-27)

A 100% client-side, privacy-first web application that compares your income tax liability under India's **Old** and **New** tax regimes and recommends the option that saves you more.

- **Zero backend / zero network calls:** All calculations run locally in your browser. No salary or deduction numbers ever leave your device.
- **Offline & `file://` ready:** Production builds bundle into a single self-contained `dist/index.html` via `vite-plugin-singlefile`.
- **Scope (MVP):** Resident individuals **below 60 years of age** under FY 2025-26 (AY 2026-27) rules. *(New regime slabs, ₹75,000 standard deduction, and ₹12 lakh 87A rebate continue unchanged for FY 2026-27.)*

---

## Project Structure

```text
src/
  engine/
    taxConfig.ts       # Single source of truth for slabs, caps, rebates & cess
    taxEngine.ts       # Pure, DOM-free tax calculation functions
  components/
    TaxWizard.tsx      # 3-step wizard state & flow
    Step1Income.tsx    # Employment type, salary/pension, other income, age scope
    Step2Deductions.tsx# 80C, 80D, HRA, §24(b) & auto standard deduction
    Step3Regime.tsx    # Regime choice (Both / Old / New)
    Step4Results.tsx   # Recommendation card, 8-row comparison, slab breakdown, copy
    TaxRulesPreview.tsx# Reference viewer for active taxConfig values
    CurrencyInput.tsx  # INR input with focus unformat & blur grouping
    WizardStepper.tsx  # Progress bar & step indicators
  utils/
    formatINR.ts       # Indian digit grouping formatter (₹1,23,456)
    currencyInput.ts   # Input parsing, validation & statutory cap clamping
    formatSummaryText.ts# Plain-text summary formatter for clipboard export
tests/
  taxEngine.test.ts    # Unit tests for PRD §10 cases & §9 edge cases
  currencyInput.test.ts
  formatSummaryText.test.ts
```

---

## Running Locally

### 1. Open the Prebuilt Offline App (No Server Needed)
Open `dist/index.html` directly in any modern browser (`file://`), or serve `dist/` with any static server:
```powershell
cd dist
python -m http.server 8080
```

### 2. Development Mode
```powershell
npm install
npm run dev
```

### 3. Build Production Bundle
```powershell
npm run build
```
This runs `tsc --noEmit` and outputs a self-contained single-file `dist/index.html`.

### 4. Run Tests & Typecheck
```powershell
npm test
npm run typecheck
```

---

## Updating Rules After a Future Union Budget

All tax constants live in `src/engine/taxConfig.ts` inside `TAX_CONFIG_FY_2025_26` (or a new exported `TaxYearConfig` assigned to `ACTIVE_TAX_CONFIG`).

1. **Metadata:** Update `financialYear`, `assessmentYear`, and `note`.
2. **New Regime:** Update `newRegime.slabs`, `newRegime.standardDeduction`, and `newRegime.rebate87A` (`taxableIncomeLimit`, `maxRebate`, `marginalRelief`).
3. **Old Regime:** Update `oldRegime.slabsByAge.below60`, `oldRegime.standardDeduction`, `oldRegime.rebate87A`, and `oldRegime.deductionCaps`.
4. **Cess:** Update `healthAndEducationCessRate` if changed.
5. **Verify:** Update golden assertions in `tests/taxEngine.test.ts`, then run `npm test` and `npm run build`.

---

## Privacy Checklist

- Zero `fetch`, `XMLHttpRequest`, `WebSocket`, or `navigator.sendBeacon` calls in runtime source.
- Zero third-party analytics, ad scripts, external fonts, or cookies.
- State stays strictly in browser memory and clears on **Start over** or page reload.

> **Disclaimer:** Estimates only · FY 2025-26 (AY 2026-27) rules · Not tax advice. Always verify official rules at [incometax.gov.in](https://www.incometax.gov.in).
