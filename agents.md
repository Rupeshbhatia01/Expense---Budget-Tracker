# Agent Engineering Rules — Interactive Expense & Budget Tracker

This document defines the mandatory engineering standards for all agents working on the **Interactive Expense & Budget Tracker** codebase.

## 1. Tech Stack & Code Style
- **Language:** Modern JavaScript (ES6+) with ESM (`import`/`export`). No TypeScript; use **JSDoc** annotations for all types, component props, custom hooks, and utility functions.
- **Framework:** React (Vite) using functional components and hooks.
- **Styling:** Tailwind CSS with class-based dark mode (`darkMode: 'class'`). Avoid inline `style` attributes except where dynamic values (e.g., progress bar width percentages) cannot be expressed cleanly as static utility classes.
- **Persistence:** Browser `localStorage` wrapped in resilient custom hooks that handle JSON parse failures and corrupted data gracefully.

### JSDoc Standard
Every exported function, custom hook, and React component must include a descriptive JSDoc block:
- Utility functions: `@param` with types and descriptions, `@returns` with type and description.
- Components: `@param {Object} props` (or `@typedef` for props) documenting every prop and callback.
- Custom hooks: `@returns` documenting the returned state and action tuple/object.

## 2. Component Modularity & Separation of Concerns
Strictly separate **presentational UI**, **state/persistence**, and **pure business logic**:

```text
src/
├── components/        # Pure UI & interactive components (no raw math or CSV formatting)
├── hooks/             # Custom hooks (localStorage persistence, theme, debounced/filtered state)
├── utils/             # Pure functions: financial math, filtering, validation, CSV serialization
├── constants/         # Categories, storage keys, budget thresholds, default values
└── __tests__/         # Unit & component tests (Vitest + React Testing Library)
```

- **UI Components (`src/components/`):** Receive data and callbacks via props. Must never contain raw `localStorage` calls, CSV string-building, or complex financial aggregations.
- **Pure Utilities (`src/utils/`):** Side-effect-free functions for:
  - Financial calculations (total income, total expenses, net balance, budget usage percentage, remaining budget, category breakdown).
  - Transaction filtering and search matching.
  - Form validation (non-empty title, positive finite amount, valid date/category/type).
  - CSV generation (escaping quotes/commas/newlines, formula-injection-safe or RFC 4180 compliant quoting) and Blob download helper.
- **Custom Hooks (`src/hooks/`):** Encapsulate `localStorage` read/write, error recovery for corrupted storage, theme toggling (`prefers-color-scheme` fallback), and simulated hydration loading state.

## 3. State Management Rules
- **Single Source of Truth (Derived State):** Store only raw `transactions` array and `monthlyBudget` number in primary state.
- **No Redundant State:** **Never** store `totalIncome`, `totalExpenses`, `balance`, `remainingBudget`, `budgetPercentage`, or `categoryTotals` in `useState`. Always derive them from `transactions` and `monthlyBudget` (using `useMemo` where appropriate) via pure utility functions.
- **Immutable Updates:** Never mutate arrays or objects in state; always return new references (`map`, `filter`, spread).

## 4. Accessibility (a11y) Rules
All UI components must meet WCAG AA standards:
- **Semantic HTML:** Use `<header>`, `<main>`, `<section>`, `<form>`, `<table>` or semantic `<ul>`/`<li>`, `<button type="button">` / `<button type="submit">`, and `<label htmlFor="...">` for every input. Never use clickable `<div>` or `<span>` elements for interactive controls.
- **ARIA Labels & Live Regions:**
  - Icon-only buttons (edit, delete, theme toggle, close modal) must have descriptive `aria-label` attributes.
  - Progress bars must use `role="progressbar"` with `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`, and `aria-label`.
  - Inline validation errors and storage recovery alerts must use `role="alert"` or `aria-live="polite"`.
- **Visible Focus Rings:** Every interactive element must retain a clear focus indicator (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2`). Never use `outline-none` without a replacement `focus-visible:ring-*`.
- **Full Keyboard Navigation:**
  - `Tab` / `Shift+Tab` moves logically through all interactive controls.
  - `Enter` submits forms and activates buttons.
  - `Escape` closes open modals/dialogs (e.g., edit transaction modal or budget editor) and restores focus appropriately.

## 5. Mandatory "Proof States"
Every view must explicitly handle and render:
1. **Loading State:** Initial hydration skeleton UI before `localStorage` data is ready.
2. **Empty State:** Friendly zero-transactions prompt with a quick-action button, plus a distinct "no matching results" state with a "Clear filters" action when filters return 0 items.
3. **Validation & Error States:** Inline field errors for invalid inputs (empty title, `amount <= 0`) and a dismissible recovery banner if `localStorage` contains corrupted JSON.
4. **Responsive Viewports:** Verified clean layout at `375px` (mobile) and `1440px` (desktop) in both light and dark modes with zero horizontal overflow.
