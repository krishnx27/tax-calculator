# Product Requirements Document (PRD)
## Indian Income Tax Calculator — Browser-Based, Client-Side Only

| | |
|---|---|
| **Document version** | 1.0 |
| **Date** | 2026-12-03 |
| **Product owner** | (You) |
| **Audience** | AI coding tool / developer building the app |
| **Financial year covered** | FY 2025-26 (AY 2026-27). Slabs verified against Union Budget 2025-26; the new regime slab structure, standard deduction (₹75,000), and rebate limit (₹12 lakh / ₹60,000) continue unchanged for FY 2026-27, so this app remains valid for the next FY as well. |

---

## 1. Overview

### 1.1 Problem
An Indian taxpayer wants to know how much income tax they owe and whether the **old** or **new** tax regime saves them more money. Existing online calculators are cluttered, show ads, and — critically — send income data to remote servers.

### 1.2 Solution
A single-page web application that:
1. Gathers the user's income and deduction details through a **step-by-step wizard**.
2. Computes tax under **both regimes** using the official FY 2025-26 slabs.
3. Presents a **clear, side-by-side comparison** showing which regime is better and by how much.
4. Runs **100% in the user's browser**. No backend, no server calls, no data ever leaves the device.

### 1.3 Why client-side only is a hard requirement
Income figures are sensitive financial data. The user's requirement — and this PRD — mandates:
- Zero network requests after the page loads (all assets can be local or CDN, but **no API calls carrying user data**).
- No analytics, trackers, or third-party scripts that observe user input.
- Works fully offline after first load.

---

## 2. Goals & Success Criteria

| Goal | Success measure |
|---|---|
| Accurate tax calculation | Matches hand-computed results for the 10 test cases in §10 |
| Easy step-by-step flow | A first-time user completes input in under 3 minutes |
| Clear comparison | User can immediately see which regime saves more and by how much |
| Privacy | Zero data transmission; passes checklist in §7.3 |

---

## 3. Scope

### 3.1 In scope (MVP)
- Salaried individual, resident in India, **below 60 years of age** (see §3.2).
- Income: gross annual salary (or pension) + other income (interest, freelance, etc.) as a single lump-sum field.
- Deductions under old regime: 80C, 80D, HRA (optional simplified), home-loan interest §24(b).
- Standard deduction auto-applied for salaried income.
- Regime selection step (user may pick, or let the app recommend based on comparison).
- Side-by-side summary + winner callout.
- Slab-by-slab breakdown table per regime.
- Input validation and ₹ (INR) formatting everywhere.

### 3.2 Out of scope (MVP) — documented for future phases
- Senior citizen (60–79) and very-senior (80+) old-regime slabs.
- Capital gains (special-rate income — exempt from 87A rebate, taxed separately).
- Business/professional income (44ADA/44AD presumptive taxation).
- Surcharge calculation above ₹50 lakh (optional stretch, see §9.4).
- TDS/payable-vs-refund reconciliation, Form 16 parsing, PDF export (stretch goal).
- CII indexation, agriculture income, NRI rules, HUF.

> **Important honesty requirement:** the UI must clearly label the app as an **estimator for the general case below 60**, not tax advice, and link to incometax.gov.in.

### 3.3 Key assumption to confirm
The user's age category. The MVP targets **below 60 years** (the most common case). Senior-citizen slabs should be built as a data-driven config (§8.1) so they can be added later without refactoring.

---

## 4. User Stories

1. As a salaried user, I want to enter my gross salary step by step so I don't feel overwhelmed.
2. As a user with investments, I want to enter 80C/80D amounts under the old regime so the calculator compares fairly.
3. As an indecisive user, I want the app to show both regimes and recommend the cheaper one.
4. As a privacy-conscious user, I want zero data to leave my browser (no account, no cloud).
5. As a user, I want a slab-wise breakdown so I can verify the math myself.

---

## 5. Functional Requirements

### 5.1 Wizard flow (3 steps + summary)

```
Step 1 — Income
  ├─ Employment type: [Salaried / Pensioner / Other]
  ├─ Gross annual salary or pension (₹)
  ├─ Other annual income, if any (₹)  — interest, freelance, rental
  └─ Age confirmation: [Below 60]

Step 2 — Deductions (old regime only; new regime fields hidden/disabled with tooltip)
  ├─ Section 80C (PPF, EPF, ELSS, LIC, tuition fees…) — cap ₹1,50,000
  ├─ Section 80D (health insurance, self+family) — cap ₹25,000 (₹50,000 if senior, out of scope)
  ├─ HRA exemption (optional, simplified: enter exempted amount)
  ├─ Home loan interest (§24(b)) — cap ₹2,00,000
  └─ Standard deduction auto-applied (₹50,000 old / ₹75,000 new, salaried/pensioners only)

Step 3 — Regime choice
  ├─ [ ] Old regime (with my deductions)
  ├─ [ ] New regime (lower slabs, no 80C/80D)
  ├─ [✓] Show me both and recommend the best one   ← default
  └─ [Calculate →]

Step 4 — Results (auto-shown if "both" selected)
```

Rules:
- User can navigate **Back** without losing data.
- Each step has **progress indicator** (e.g., "Step 2 of 3").
- Invalid input blocks progression with an inline message, never a silent zero.

### 5.2 Calculation engine (see §6 for full spec)
- Pure functions, zero side effects: `calculate(input) → result`.
- Must compute, for **each regime**:
  - Gross total income
  - Total deductions & exemptions
  - Taxable income (floor at ₹0)
  - Tax before rebate (slab-wise)
  - Section 87A rebate (with marginal relief)
  - Tax after rebate
  - 4% Health & Education Cess
  - **Final tax payable**
- Comparison: difference, winner regime, % saved.

### 5.3 Results screen — required elements
1. **Headline card**: "New regime saves you ₹X,XXX" (or "Old regime saves…" / "Both regimes equal").
2. **Comparison table** (side-by-side):
   | | Old regime | New regime |
   |---|---|---|
   | Gross total income | ₹… | ₹… |
   | Deductions & exemptions | ₹… | ₹… |
   | **Taxable income** | **₹…** | **₹…** |
   | Tax before rebate | ₹… | ₹… |
   | 87A rebate | −₹… | −₹… |
   | Tax after rebate | ₹… | ₹… |
   | H&E Cess (4%) | +₹… | +₹… |
   | **Total tax payable** | **₹…** | **₹…** |
3. **Slab-wise breakdown**: expandable rows per regime (e.g., "₹4L–₹8L @ 5% → ₹20,000").
4. **CTA**: "Start over" (clears all data). Optional: "Copy summary as text".

---

## 6. Tax Calculation Specification (FY 2025-26 / AY 2026-27)

> Source of truth: Union Budget 2025-26 slabs (PIB release, Ministry of Finance). All rates below are hardcoded as **config**, never scattered in logic.

### 6.1 New regime slabs (all ages)
| Taxable income (₹) | Rate |
|---|---|
| 0 – 4,00,000 | Nil |
| 4,00,001 – 8,00,000 | 5% |
| 8,00,001 – 12,00,000 | 10% |
| 12,00,001 – 16,00,000 | 15% |
| 16,00,001 – 20,00,000 | 20% |
| 20,00,001 – 24,00,000 | 25% |
| Above 24,00,000 | 30% |

### 6.2 Old regime slabs (below 60 years — MVP)
| Taxable income (₹) | Rate |
|---|---|
| 0 – 2,50,000 | Nil |
| 2,50,001 – 5,00,000 | 5% |
| 5,00,001 – 10,00,000 | 20% |
| Above 10,00,000 | 30% |

### 6.3 Deductions & exemptions
| Item | Old regime | New regime |
|---|---|---|
| Standard deduction (salaried/pensioners) | ₹50,000 | ₹75,000 |
| Section 80C | up to ₹1,50,000 | ❌ not available |
| Section 80D (self & family) | up to ₹25,000 | ❌ not available |
| HRA exemption | user-entered amount | ❌ not available |
| Home loan interest §24(b) | up to ₹2,00,000 | ❌ not available |

Rules:
- Deduction caps are enforced at input time (clamp + helper text "Max ₹1.5L").
- Total deductions can never exceed gross income; taxable income floors at 0.

### 6.4 Section 87A rebate (with marginal relief)
Applied **after** slab tax, **before** cess.

**New regime:**
- If taxable income ≤ ₹12,00,000 → rebate = min(slab tax, ₹60,000) → effectively ₹0 tax.
- If taxable income > ₹12,00,000 → marginal relief: additional tax above ₹12L is capped at additional income.
  `taxPayable = min(slabTax, taxableIncome − 12,00,000)` *(this formula implements marginal relief for the 87A threshold)*.

**Old regime:**
- If taxable income ≤ ₹5,00,000 → rebate = min(slab tax, ₹12,500).
- Marginal relief above ₹5L applies similarly.

### 6.5 Cess
`cess = 4% × (tax after rebate)`  →  `finalTax = taxAfterRebate × 1.04`

### 6.6 Reference pseudocode
```text
function computeTax(taxableIncome, slabs, rebate):
    tax = 0
    for each slab in slabs:
        tax += max(0, min(taxableIncome, slab.upper) - slab.lower) * slab.rate
    tax = applyRebate(tax, taxableIncome, rebate)   // §6.4
    cess = tax * 0.04
    return { taxBeforeRebate, rebate, taxAfterRebate, cess, final: taxAfterRebate + cess }
```

---

## 7. Technical Requirements

### 7.1 Architecture
- **Single-page static web app.** No backend, no build server, no database.
- Acceptable stacks (pick one):
  - **Option A (recommended):** React (Vite) + TypeScript, or
  - **Option B:** Vanilla HTML + CSS + ES modules (single `index.html` with linked JS/CSS for maximal simplicity).
- Calculation engine in a **separate, pure module** (`taxEngine.js` / `taxEngine.ts`) with **zero DOM dependencies**, so it can be unit-tested in Node.

### 7.2 Data model (TypeScript-style)
```ts
interface TaxInput {
  employmentType: 'salaried' | 'pensioner' | 'other';
  grossSalary: number;        // annual
  otherIncome: number;        // annual
  ageBelow60: true;           // MVP fixed; config later
  // old-regime deductions:
  deduction80C: number;       // 0–150_000
  deduction80D: number;       // 0–25_000
  hraExemption: number;
  homeLoanInterest: number;   // 0–200_000
  regimeChoice: 'old' | 'new' | 'both';
}

interface RegimeResult {
  grossIncome: number;
  deductions: number;
  taxableIncome: number;
  taxBeforeRebate: number;
  rebate87A: number;
  taxAfterRebate: number;
  cess: number;
  totalTax: number;
  slabBreakdown: { slab: string; rate: number; amount: number }[];
}

interface TaxResult {
  old: RegimeResult | null;
  new: RegimeResult | null;
  recommended: 'old' | 'new' | 'tie';
  savings: number;
}
```

### 7.3 Privacy & offline checklist (must pass)
- [ ] No `fetch`/`XHR`/`WebSocket`/`navigator.sendBeacon` anywhere in runtime code.
- [ ] No third-party analytics or ad scripts.
- [ ] No cookies; if state persistence is added (stretch), use `localStorage` only.
- [ ] All logic executes locally; opening the file via `file://` or `python -m http.server` works identically.

### 7.4 Non-functional requirements
| Area | Requirement |
|---|---|
| Performance | First input interactive < 1s on a 4G phone; calculation < 16ms |
| Browser support | Last 2 versions of Chrome, Firefox, Safari, Edge |
| Accessibility | WCAG AA: labeled inputs, keyboard-navigable wizard, screen-reader-friendly results table |
| Formatting | Indian digit grouping everywhere (₹1,23,456); consistent rounding (round cess to nearest ₹) |
| Language | English (Hindi stretch goal) |

---

## 8. Build Plan — Phases

> Build strictly in order. Each phase ends with a verifiable acceptance checklist. Do not start phase N+1 until phase N passes.

### Phase 0 — Project scaffold & config (½ day)
**Deliverables**
- Repo scaffold (chosen stack), folder layout:
  ```
  /src
    /engine/taxConfig.ts      ← slabs, caps, rebates (ALL numbers live here)
    /engine/taxEngine.ts      ← pure calculation functions
    /components/...           ← wizard steps, results
    /utils/formatINR.ts       ← Indian grouping formatter
  /tests/taxEngine.test.ts
  ```
- `taxConfig.ts` populated with §6 tables.

**Acceptance**
- [ ] App serves and renders a placeholder.
- [ ] Changing a slab rate in `taxConfig.ts` changes output (proves config-driven).

### Phase 1 — Calculation engine (1 day)
**Deliverables**
- `computeTaxableIncome(input, regime)` and `computeTax(input) → TaxResult` (§7.2).
- §6.6 pseudocode implemented; §6.4 marginal relief implemented.
- `formatINR` utility with Indian grouping.

**Acceptance — all 10 test cases in §10 pass in unit tests.**

### Phase 2 — Input wizard UI (1–2 days)
**Deliverables**
- 3-step wizard per §5.1 with progress bar, Back/Next, per-field validation (numeric, non-negative, caps), ₹ formatting on blur.
- Deductions step greyed out when "new regime" pre-selected logic applies; clear helper text for caps ("80C · max ₹1.5L").
- Step 3 regime choice radio group with plain-language explanation of each regime.

**Acceptance**
- [ ] Full happy-path flow completes in ≤ 6 clicks.
- [ ] Going Back preserves all entered values.
- [ ] Invalid input shows inline error and blocks Next.

### Phase 3 — Results screen (1–2 days)
**Deliverables**
- Headline recommendation card (color-coded winner).
- Full comparison table (§5.3, all 8 rows).
- Expandable slab-by-slab breakdown per regime.
- "Start over" clears state. Optional "Copy summary" (clipboard API, still local).

**Acceptance**
- [ ] Results match engine output for §10 cases when entered manually.
- [ ] Tie case renders "Both regimes cost the same."
- [ ] Accessible: table uses proper `<th scope>`, color is not the only winner indicator.

### Phase 4 — Hardening, privacy audit & launch (½–1 day)
**Deliverables**
- §7.3 checklist verified (grep for network APIs; test with DevTools Network tab showing 0 requests post-load).
- Disclaimer footer: "Estimates only · FY 2025-26 rules · Not tax advice · incometax.gov.in".
- Lighthouse pass ≥ 90 (Performance, Accessibility, Best Practices).

**Acceptance**
- [ ] Works offline (load once, go offline, reload → still works if static-hosted with cache; at minimum file:// works).
- [ ] README documents how to run and how to update slabs for next budget.

### Phase 5 — Stretch goals (optional, unscheduled)
- Senior citizen slabs (60–79, 80+) — data already config-driven.
- Surcharge above ₹50L (10% >50L–1Cr, 15% >1–2Cr, 25% >2Cr; new-regime cap 25%).
- Breakdown of other income types; TDS input; "amount payable / refund" view.
- Hindi i18n; dark mode; PDF/text export of summary.

---

## 9. Edge Cases & Business Rules
1. Zero income → all zeros, both regimes ₹0 tax, "tie".
2. Deductions exceeding income → taxable income = 0, not negative.
3. Income exactly at slab boundaries (4L, 8L, 12L…) — tax on the portion *above* each threshold.
4. Income exactly ₹12,00,000 (new) / ₹5,00,000 (old) → rebate makes tax zero; ₹1 above triggers marginal relief (never pay more tax than the extra income earns).
5. New regime ignores 80C/80D/HRA/home-loan inputs even if populated.
6. Very large inputs (≥ ₹99 crore): format gracefully, no `Infinity`/`NaN`.
7. Decimal input → round to nearest rupee at calculation.

## 10. Test Cases (unit-test the engine against these)

| # | Inputs | Old regime tax (incl. 4% cess) | New regime tax (incl. 4% cess) | Winner |
|---|---|---|---|---|
| 1 | Salary ₹8,00,000, no deductions | ₹0 (rebate 87A) | ₹0 (rebate 87A) | Tie |
| 2 | Salary ₹12,75,000, no deductions | ₹1,79,400 | ₹0 (SD 75k → TI 12L → rebate) | New (₹1,79,400) |
| 3 | Salary ₹15,00,000, no deductions | ₹2,73,000 | ₹1,09,200 | New (₹1,63,800) |
| 4 | Salary ₹20,00,000, no deductions | ₹4,29,000 | ₹2,08,000 | New (₹2,21,000) |
| 5 | Salary ₹10,00,000; 80C ₹1,50,000 | ₹0 (SD 50k + 80C → TI 8L; rebate only if TI ≤5L → tax = ₹72,800) | ₹0 (SD 75k → TI 9.25L → rebate) | Tie — *note: verify old calc* |
| 6 | Salary ₹25,00,000; 80C ₹1.5L; 80D ₹25k; HRA ₹1L; §24(b) ₹2L | compute per §6 | ₹3,43,200 | TBD (engine decides) |
| 7 | Other income ₹3,00,000, not salaried | ₹0 (TI 3L < 5L rebate) | ₹0 (TI 3L < 4L) | Tie |
| 8 | Salary ₹12,10,000, new regime | n/a | ₹10,000 + 4% cess = ₹10,400 (marginal relief) | New |
| 9 | Salary ₹5,10,000, old regime, no deductions | Marginal relief: TI 4.6L; tax ₹10,500 → but TI ≤5L? TI = 5.1L−0.5L = 4.6L → rebate applies → ₹0 | ₹0 | Tie |
| 10 | Salary ₹50,00,000, no deductions | old ≈ ₹13,16,400 (no surcharge in MVP scope — see §5.3.2/9.4) | ₹8,58,800 | New |

*Cases 5, 6, 9, 10 marked for verification: lock them down by hand-computing §6 rules before writing test assertions, then treat the hand-computed numbers as golden.*

---

## 11. Open Questions (answer before Phase 2)
1. Should the deductions step appear at all when the user only wants the new regime? (Recommend: yes, greyed out, so users see what they'd give up — but confirm.)
2. Simplified single-field HRA, or full HRA calculation (rent, city tier, basic %)? (Recommend: simplified field, Phase 5 for full calc.)
3. Should results be shareable (e.g., URL with encoded inputs — still client-side)?

---

*Prepared with tax rules as per Union Budget 2025-26 (FY 2025-26 / AY 2026-27). Slab and rebate figures should be reviewed each February after the Union Budget, with updates made only in `taxConfig.ts`.*
