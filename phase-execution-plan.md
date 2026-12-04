# Phase Execution Plan — Indian Income Tax Calculator

> **Source PRD:** `indian-tax-calculator-prd.md` (v1.0, FY 2025-26 / AY 2026-27; valid for FY 2026-27)
> **Planning Principle:** Each phase is scoped to **one focused session** and ends with a **runnable, visually inspectable app** in your browser. After every phase, you can open the app, test what was built, and decide whether to continue, adjust, or stop.
> **Scope:** Planning document only — no code is included here.

---

## How This Plan Adapts the PRD

The PRD's original Section 8 puts the entire calculation engine in a non-visual CLI-only phase (Phase 1) and bundles multi-day UI work into Phases 2 and 3. To ensure **every single phase leaves you with something runnable you can open and see**, this plan slices the work into **vertical, demoable increments**:

| Phase | Session Goal | What You Can Open & See When Done | Est. Session |
|---|---|---|---|
| **Pre-Phase** | Lock 4 quick decisions | Confirmed stack & PRD §11 choices | 5 mins |
| **Phase 1** | App shell + Tax Config Viewer | Live web page displaying FY 2025-26 slabs & caps from config, formatted in `₹` | 1 session |
| **Phase 2** | Tax Engine + Interactive Quick-Check Sandbox | Live browser tester with 10 PRD preset buttons & custom salary input showing real Old vs New math | 1 session |
| **Phase 3** | Wizard Step 1 (Income) + Stepper Navigation | Real multi-step wizard opening screen with validation, `₹` blur formatting & Back/Next state | 1 session |
| **Phase 4** | Wizard Steps 2 & 3 (Deductions + Regime) + Basic Summary | Complete 3-step input wizard flowing end-to-end into a basic tax summary | 1 session |
| **Phase 5** | Full Results Screen & Slab Breakdown | Polished winner card, 8-row comparison table, expandable slab breakdown, Copy & Start Over | 1 session |
| **Phase 6** | Privacy Audit, Offline/`file://` & Accessibility Polish | Production-ready offline app passing §7.3 privacy checklist, WCAG AA & Lighthouse ≥ 90 | 1 session |
| **Phase 7** | Optional Stretch Goals *(only if desired)* | Senior slabs, surcharge (>₹50L), TDS/refund, full HRA, dark mode, Hindi, PDF export | Per feature |

---

## Pre-Phase — Decisions to Confirm Before Phase 1

Confirm these four items from PRD §7.1, §7.3, and §11 before starting Phase 1:

1. **Tech Stack (PRD §7.1):**
   - **Option A (PRD Recommended):** React + Vite + TypeScript.
     *Note on `file://` requirement (§7.3):* Standard Vite builds emit `<script type="module">`, which browsers block over `file://` due to CORS. If you want double-clicking `dist/index.html` over `file://` to work directly without running a local server, plan to include a single-file bundle plugin (e.g., `vite-plugin-singlefile`) in Phase 1 or Phase 6.
   - **Option B:** Vanilla HTML + CSS + ES modules (or single `index.html` bundle).
2. **Project Location:** Decide whether the code will live inside `c:\Users\mahaj\Desktop\taxapp` or in a new workspace folder.
3. **PRD §11 Open Questions (recommended defaults):**
   - *New-regime-only selected:* Show Step 2 (Deductions) greyed out/disabled with tooltip (recommended) vs skipping Step 2.
   - *HRA exemption:* Single simplified exempted-amount field for MVP (recommended) vs full HRA calculator (Phase 7).
   - *Shareable state:* Keep strictly ephemeral in-memory for MVP, or add URL-encoded client-side state / `localStorage` later.

---

## Phase 1 — Project Scaffold, Tax Config & Live Slab Viewer

### Objective
Set up the repository structure, Indian currency formatter, and configuration-driven tax rules (`taxConfig.ts`), wrapped in a minimal runnable web shell so you can immediately launch and inspect the app in a browser.

### Deliverables
- Repository scaffold following PRD §8 folder structure:
  - `src/engine/taxConfig.ts` — All FY 2025-26 slabs (New regime §6.1, Old regime below 60 §6.2), deduction caps (§6.3), 87A rebate thresholds & caps (§6.4), and 4% cess rate (§6.5). Zero magic numbers outside this file.
  - `src/utils/formatINR.ts` — Indian numbering system formatter (`₹1,23,456`), handling zero, rounding, and large numbers gracefully (`≥ ₹99 crore`, no `NaN`/`Infinity`).
  - Minimal app shell UI rendering:
    - App title, "Below 60 · FY 2025-26 (AY 2026-27)" scope badge, and privacy notice ("100% browser-only — zero data leaves your device").
    - A clean **"Active Tax Rules Preview"** card rendering the slabs and deduction limits directly from `taxConfig.ts` using `formatINR`.
    - Disclaimer footer linking to `incometax.gov.in`.

### How to Run & Inspect
- Start the local dev server (or open the built HTML file).
- Open the URL in your browser.

### What You Will See
- A clean, working single-page app showing the branding, privacy promise, and a structured view of the FY 2025-26 Old & New tax slabs and deduction limits formatted in `₹` (e.g., `₹4,00,000`, `₹1,50,000`).

### Acceptance Checklist
- [ ] App builds/starts cleanly with zero console errors.
- [ ] All rupee values render with Indian digit grouping (`12,00,000`, not `1,200,000`).
- [ ] Changing any slab rate or cap in `taxConfig.ts` updates the values displayed in the UI (proves UI & future engine are config-driven).

### Decision Gate
> *Do the layout, typography direction, tech stack, and FY 2025-26 config numbers look right? If yes, proceed to Phase 2.*

---

## Phase 2 — Pure Calculation Engine & Interactive Quick-Check Sandbox

### Objective
Implement and lock down the math before building the multi-step wizard. Build the pure, DOM-free calculation engine and expose a temporary **"Quick-Check Sandbox"** right inside the running app so you can verify every calculation visually in the browser alongside automated unit tests.

### Deliverables
- `src/engine/taxEngine.ts` (zero DOM dependencies):
  - `computeTaxableIncome(input, regime)` — applies standard deduction (`₹50,000` old / `₹75,000` new for salaried/pensioners; `₹0` for `other`), enforces old-regime deduction caps, ignores old-regime deductions under new regime, floors taxable income at `₹0`, rounds decimals to nearest rupee.
  - `computeTax(input) → TaxResult` — computes slab-by-slab breakdown, Section 87A rebate with marginal relief (§6.4), 4% H&E cess rounded to nearest rupee (§6.5/§7.4), comparison winner (`old` | `new` | `tie`), and savings amount.
- `tests/taxEngine.test.ts`:
  - Unit tests covering all 10 cases in PRD §10 and all 7 edge cases in PRD §9.
  - **Explicit Pre-Assertion Step (per PRD §10 note):** Hand-compute and lock down golden values for **Cases 5, 6, 9, and 10** before writing test assertions (e.g., resolving Case 5's old-regime calculation note `₹72,800` vs "Tie" typo in PRD, Case 9's `₹4.6L` taxable income under old regime, and Case 10's exact §6 calculation without surcharge).
- **UI Addition (Temporary Sandbox Panel):**
  - A simple single-screen tester inside the app with quick numeric fields (Salary, Other Income, 80C, 80D, HRA, §24(b)) plus **10 one-click preset buttons** for PRD Cases 1–10, displaying the raw Old vs New output and slab breakdown live.

### How to Run & Inspect
- Run the unit test command in terminal (`npm test` / Node test runner).
- Open the app in your browser and interact with the Quick-Check Sandbox.

### What You Will See
- A working interactive calculator sandbox on the page: click "Case 2: ₹12.75L" or "Case 8: ₹12.10L (Marginal Relief)", or type custom numbers, and watch the Old vs New tax numbers and slab math update immediately.

### Acceptance Checklist
- [ ] All 10 test cases in PRD §10 pass in automated unit tests with verified golden values.
- [ ] All §9 edge cases pass (₹0 income, deductions > income, exact slab boundaries, ₹12,00,001 marginal relief, ≥ ₹99 Cr, decimal rounding).
- [ ] Clicking presets or typing inputs in the browser sandbox matches the unit test outputs.

### Decision Gate
> *Are you confident the tax math, marginal relief, and rounding are 100% accurate? If yes, proceed to Phase 3 (we'll replace/hide the raw sandbox as the real wizard takes shape).*

---

## Phase 3 — Wizard Frame & Step 1 (Income Details)

### Objective
Build the multi-step wizard shell and the first real user-facing step (**Step 1 — Income**) with smooth validation, keyboard navigation, and Indian currency formatting.

### Deliverables
- Wizard container & state management:
  - Progress indicator (`Step 1 of 3` / step pills).
  - `Next` / `Back` navigation preserving all entered values in memory.
  - Step 2 & Step 3 placeholder panels (so clicking `Next` lets you test state retention and navigation right away, even before Steps 2–3 are built).
- **Step 1 — Income (PRD §5.1):**
  - Employment type selector: `Salaried` / `Pensioner` / `Other`.
  - Gross annual salary or pension (`₹`) — hidden or contextualized cleanly when `Other` is selected.
  - Other annual income (`₹`) — interest, freelance, rental.
  - Age confirmation badge/toggle: `Below 60` (with clear note that senior slabs are out of MVP scope).
  - Input behavior: inline validation errors (negative numbers, non-numeric text) blocking `Next` (never silently converting invalid text to zero), plus `₹` Indian grouping on blur.
- Option to toggle or collapse the Phase 2 Quick-Check Sandbox so both the new wizard and math sanity-check remain accessible.

### How to Run & Inspect
- Open the app in your browser and walk through Step 1.

### What You Will See
- The real onboarding experience: a clean "Step 1 of 3 — Income" card where you pick your employment type, type your salary, see it format as `₹12,75,000` when leaving the field, test invalid input errors, and click `Next` / `Back` without losing data.

### Acceptance Checklist
- [ ] Entering negative or non-numeric input displays an inline error and blocks `Next`.
- [ ] Valid numeric input formats with Indian commas on blur (and remains easy to edit on focus).
- [ ] Switching Employment Type updates the gross salary/pension prompt appropriately.
- [ ] Clicking `Next` to the Step 2 placeholder and then `Back` retains all Step 1 values.
- [ ] Full Step 1 controls are operable via keyboard (`Tab`, `Enter`, arrow keys).

### Decision Gate
> *Does Step 1 feel effortless, clear, and uncluttered? If yes, proceed to Phase 4.*

---

## Phase 4 — Wizard Steps 2 & 3 (Deductions & Regime Choice) + End-to-End Flow

### Objective
Complete the remaining two steps of the wizard and wire `[Calculate →]` to the Phase 2 engine with a minimal results preview, making the entire user input journey work end-to-end.

### Deliverables
- **Step 2 — Deductions (PRD §5.1 & §6.3):**
  - Auto-applied Standard Deduction display (`₹50,000` Old / `₹75,000` New for Salaried & Pensioners; `₹0` for Other).
  - Section 80C input (cap `₹1,50,000`, helper text `"Max ₹1.5L · PPF, EPF, ELSS, LIC, tuition"`).
  - Section 80D input (cap `₹25,000`, helper text `"Max ₹25,000 · Health insurance, self & family"`).
  - HRA exemption input (simplified single field, optional).
  - Home loan interest §24(b) input (cap `₹2,00,000`, helper text `"Max ₹2L"`).
  - Input cap clamping + clear inline helper feedback when a user enters above the statutory cap.
  - Graceful handling if the user selected New Regime only (greyed-out/disabled state with tooltip explaining these deductions don't apply under the New Regime, per PRD §5.1 & §11.1).
- **Step 3 — Regime Choice (PRD §5.1):**
  - Radio card group:
    1. `Show me both and recommend the best one` **(default)**.
    2. `Old regime (with my deductions)`.
    3. `New regime (lower slabs, no 80C/80D)`.
  - Plain-language explanation under each option + `[Calculate →]` button.
- **Minimal End-to-End Preview (Step 4 stub):**
  - Clicking `[Calculate →]` runs `computeTax()` and shows a clean summary card (winner + Old/New totals + "Edit Inputs" back button), proving the whole 3-step flow connects cleanly.

### How to Run & Inspect
- Open the app in your browser and complete Steps 1 → 2 → 3 → Calculate.

### What You Will See
- The entire 3-step wizard (`Income` → `Deductions` → `Regime Choice`) working smoothly in ≤ 6 clicks, ending in an accurate preliminary tax summary.

### Acceptance Checklist
- [ ] Happy path (enter salary → Next → Next → Calculate) completes in ≤ 6 clicks.
- [ ] Deduction inputs enforce caps (`80C ≤ ₹1.5L`, `80D ≤ ₹25k`, `§24(b) ≤ ₹2L`) with clear helper feedback.
- [ ] Navigating Back from Step 3 → Step 2 → Step 1 preserves every input.
- [ ] Selecting "Other" in Step 1 reflects `₹0` standard deduction in Step 2 and in the calculated output.
- [ ] Clicking `[Calculate →]` outputs exact engine figures for your entered inputs.

### Decision Gate
> *Is the 3-step wizard flow intuitive and fast enough (< 3 minutes)? Any tweaks to field labels or helper text before building the full Results screen? If satisfied, proceed to Phase 5.*

---

## Phase 5 — Full Results Screen, Comparison Table & Slab Breakdown

### Objective
Build the polished **Step 4 — Results** experience (PRD §5.3) and retire the temporary Phase 2 sandbox UI so the app looks and behaves like the finished product.

### Deliverables
- **Headline Recommendation Card:**
  - Clear, color-coded winner banner: `"New regime saves you ₹X,XXX"` / `"Old regime saves you ₹X,XXX"` / `"Both regimes cost the same"` (for ties), paired with a non-color indicator (icon/badge/text) for accessibility.
  - Shows percentage saved where applicable.
  - If user chose only one regime in Step 3, displays that regime's result clearly (or offers a one-click toggle to reveal the comparison).
- **Side-by-Side Comparison Table (PRD §5.3):**
  - All 8 required rows:
    1. Gross total income
    2. Deductions & exemptions
    3. **Taxable income**
    4. Tax before rebate
    5. 87A rebate (`−₹…`)
    6. Tax after rebate
    7. H&E Cess (4%) (`+₹…`)
    8. **Total tax payable**
  - Semantic HTML table (`<th scope="col">`, `<th scope="row">`) for screen readers.
- **Expandable Slab-by-Slab Breakdown:**
  - Collapsible/expandable per regime (e.g., `₹4,00,001 – ₹8,00,000 @ 5% → ₹20,000`), showing how every rupee of `Tax before rebate` was computed.
- **Actions & Cleanup:**
  - `"Back to edit"` (adjust inputs without resetting) and `"Start over"` (clears all state back to Step 1).
  - `"Copy summary as text"` button using the browser's local Clipboard API with a subtle `"Copied!"` confirmation.
  - Remove temporary Phase 2 sandbox/stub views.

### How to Run & Inspect
- Open the app, enter multiple PRD §10 test scenarios manually through the wizard, and inspect the Results screen.

### What You Will See
- The complete Indian Income Tax Calculator: 3-step wizard leading to a clear winner card, full 8-row Old vs New comparison table, expandable slab math, copy-to-clipboard, and Start Over.

### Acceptance Checklist
- [ ] Manual wizard entries for §10 scenarios (e.g., ₹8L tie, ₹12.75L New win, ₹12.10L marginal relief, ₹25L with deductions) match unit-test engine outputs to the rupee.
- [ ] Tie scenario renders `"Both regimes cost the same"` (no broken percentage or negative savings).
- [ ] Expandable slab breakdown sums accurately to `Tax before rebate`.
- [ ] `"Copy summary"` copies clean plain text locally; `"Start over"` clears all inputs cleanly.
- [ ] Winner indication never relies on color alone.

### Decision Gate
> *Is the comparison table clear enough to verify your tax math at a glance? If the core features feel complete, proceed to Phase 6 for privacy, offline, and polish hardening.*

---

## Phase 6 — Privacy Audit, Offline/`file://` Verification, Accessibility & Documentation

### Objective
Verify every non-functional, privacy, offline, and accessibility requirement in PRD §7.3 and §7.4, and prepare documentation for long-term maintenance across future Union Budgets.

### Deliverables
- **Privacy Audit (PRD §7.3):**
  - Codebase scan confirming zero occurrences of `fetch`, `XMLHttpRequest`, `WebSocket`, `navigator.sendBeacon`, third-party analytics, ad scripts, or remote font/CDN calls at runtime.
  - Confirm zero cookies are set.
- **Offline & `file://` Verification:**
  - Verify the production build runs identically via static HTTP server (`python -m http.server` / preview) and via `file://` (if configured as a self-contained bundle).
  - Verify offline behavior (load page, disconnect network / enable Offline in DevTools, complete a calculation and reload).
- **Accessibility & Responsive Polish (PRD §7.4):**
  - Full keyboard-only walkthrough (Steps 1–3 + expandable slab accordions + Copy/Start Over).
  - Mobile responsiveness check (small phone viewport, clean wrapping/scrolling on the comparison table).
  - Lighthouse audit targeting **≥ 90** in Performance, Accessibility, and Best Practices.
  - Verify disclaimer footer (`"Estimates only · FY 2025-26 rules · Not tax advice · incometax.gov.in"`).
- **Documentation (`README.md`):**
  - How to run locally, how to run unit tests, how to build for static hosting / offline use, and a step-by-step guide on updating `taxConfig.ts` after future February Union Budgets.

### How to Run & Inspect
- Open the production build in your browser, open DevTools (`Network` tab + `Lighthouse`), disable network, and run through a full calculation.

### What You Will See
- Your final, fast, private, mobile-friendly tax calculator running with **0 network requests** after page load and clean audit scores.

### Acceptance Checklist
- [ ] DevTools Network tab shows **0 requests** during wizard input, calculation, copy, and start-over.
- [ ] Grep/search confirms zero network APIs (`fetch`/`XHR`/`WebSocket`/`sendBeacon`) in app source/bundle.
- [ ] Lighthouse scores ≥ 90 on Performance, Accessibility, and Best Practices.
- [ ] Works offline after initial load and via local static server / `file://`.
- [ ] `README.md` clearly documents run, test, and annual budget-update steps.

### Decision Gate
> *MVP complete! You can stop here with a finished, private tax calculator—or continue to Phase 7 if you want stretch features.*

---

## Phase 7 — Optional Stretch Goals *(Unscheduled — Pick Individually If Desired)*

Each item below can be executed as its own standalone mini-phase after Phase 6:

- **Phase 7A — Age Categories (60–79 Senior & 80+ Super Senior):** Add age selector in Step 1 and populate senior/super-senior old-regime slabs + higher 80D cap (`₹50,000`) in `taxConfig.ts`.
- **Phase 7B — High-Income Surcharge & Full HRA Calculator:** Add surcharge slabs above `₹50,00,000` (with surcharge marginal relief and 25% new-regime cap) and an optional Rent / Basic Salary / Metro-tier HRA helper.
- **Phase 7C — TDS Reconciliation & UX Extras:** Add TDS / advance tax already paid ("Tax Payable vs Refund"), `localStorage` draft persistence (explicitly opt-in/clearable), dark mode, Hindi i18n, or printable PDF summary.
