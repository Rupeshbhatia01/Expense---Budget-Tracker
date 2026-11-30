# Agent Workflows & Skills — Interactive Expense & Budget Tracker

This document defines standard operating workflows for agents building, testing, and verifying the **Interactive Expense & Budget Tracker**.

---

## Skill 1: Responsive Mobile-First Layout & Light/Dark Theme Contrast

### Goal
Build clean, accessible interfaces that adapt seamlessly from `375px` mobile screens to `1440px` desktop viewports with high contrast in both light and dark themes.

### Workflow
1. **Mobile-First Breakpoints:**
   - Author base Tailwind classes for `375px` mobile viewports first (single-column stacked layout, full-width buttons/inputs, readable `>= 14px` body text).
   - Layer `sm:`, `md:`, and `lg:` utilities progressively to expand into multi-column summary cards, side-by-side form/list layouts, and wider containers at `1440px`.
   - Ensure tables or transaction rows never cause horizontal page overflow (`overflow-x-hidden` on root, responsive card/row stacking on mobile).
2. **Class-Based Dark Mode (`darkMode: 'class'`):**
   - Toggle the `dark` class on `document.documentElement` (`<html>`).
   - On initial load, read the persisted theme from `localStorage`; if absent, fall back to `window.matchMedia('(prefers-color-scheme: dark)').matches`.
   - Pair every surface, border, text, and focus-ring utility with a `dark:` variant:
     - Page background: `bg-slate-50 dark:bg-slate-950`
     - Card surface: `bg-white dark:bg-slate-900`
     - Primary text: `text-slate-900 dark:text-slate-100`
     - Secondary/muted text: `text-slate-600 dark:text-slate-400`
     - Borders: `border-slate-200 dark:border-slate-800`
3. **Contrast & Visual Thresholds:**
   - Budget progress bar states must remain clearly distinguishable in both themes:
     - `< 80%`: Emerald/green (`bg-emerald-500`)
     - `80% – 99%`: Amber/warning (`bg-amber-500`)
     - `>= 100%`: Rose/danger (`bg-rose-600`)
   - Verify WCAG AA contrast (`>= 4.5:1` for normal text, `>= 3:1` for large text/UI components) in both light and dark modes.

---

## Skill 2: Unit Testing Financial Calculations & CSV Export Helpers

### Goal
Guarantee 100% deterministic accuracy for all financial math, filtering logic, validation, and CSV export helpers using **Vitest** and **React Testing Library**.

### Workflow
1. **Keep Logic Pure:** Place all math, filtering, validation, and CSV formatting in `src/utils/` with zero DOM or `localStorage` side effects (except the thin Blob download trigger).
2. **Financial Calculation Tests:**
   - Test `calculateSummary(transactions, monthlyBudget)` with:
     - Empty array (`0` income, `0` expenses, `0` balance, `0%` budget used).
     - Mixed income and expense transactions.
     - Floating-point precision edge cases (e.g., `19.99 + 0.01`).
     - Budget percentage math: `0` budget limit (avoid `NaN`/`Infinity`), `< 80%`, `80%–99%`, `100%`, and `> 100%` (over-budget).
     - Category breakdown totals.
3. **Filter & Search Tests:**
   - Filter by transaction type (`all`, `income`, `expense`).
   - Filter by category (`all` or specific category).
   - Case-insensitive substring search on transaction title.
   - Combined filters returning empty results.
4. **CSV Export Helper Tests:**
   - Verify header row (`Title,Amount,Category,Date,Type` or matching schema).
   - Verify RFC 4180 escaping for titles containing commas (`"Coffee, Tea"`), double quotes (`"Bob's ""Best"" Lunch"`), and newlines.
   - Verify empty transaction list produces header-only CSV (or expected safe output).
   - Mock `URL.createObjectURL` / `URL.revokeObjectURL` when testing the download trigger if needed.
5. **Run & Verify:**
   - Execute `npx vitest run` and confirm all tests pass with zero warnings or skipped assertions.

---

## Skill 3: Verifying UI States in the Browser

### Goal
Verify real user flows, persistence, responsive layouts, and console cleanliness in a live browser using the browser agent (and/or Playwright).

### Workflow
1. **Start Dev Server:** Launch Vite (`npm run dev`) and open the running app URL in the browser.
2. **Verify Proof States:**
   - **Loading State:** Observe initial hydration skeleton on first load.
   - **Empty State:** Confirm friendly empty-state message and quick-action CTA appear when no transactions exist.
   - **Validation State:** Submit invalid form inputs (empty title, `0` or negative amount) and verify inline error messages appear with `role="alert"`.
   - **Corrupted Storage State:** Seed `localStorage` with invalid JSON, reload, and verify graceful fallback + error/recovery notice without crashing.
3. **Verify Core Interactive Flows:**
   - Set/update monthly budget limit and watch the progress bar color transition (`< 80%` → `>= 80%` → `>= 100%`).
   - Add an income and an expense transaction, edit a transaction (including closing modal with `Escape`), and delete a transaction.
   - Filter by category, type, and search text; verify "no results" empty state and filter reset.
   - Toggle Dark Mode and verify visual contrast + `dark` class on `<html>`.
   - Trigger **Export to CSV** and verify download succeeds without errors.
4. **Persistence & Responsive Checks:**
   - Reload the page and confirm transactions, monthly budget, and dark mode preference persist via `localStorage`.
   - Test viewports at `375x812` (mobile) and `1440x900` (desktop) in both light and dark modes.
   - Inspect browser console logs and confirm **zero** runtime errors or React warnings.
