# Interactive Expense & Budget Tracker

> **Live Demo:** `[Add Vercel / Cloudflare Pages URL after deployment]`

A clean, accessible, mobile-first **Expense & Budget Tracker** built with **React (Vite)**, **modern JavaScript (ES6+ with JSDoc)**, **Tailwind CSS**, and **Vitest**. Designed with strict separation of concerns, derived state management, WCAG AA accessibility, and resilient `localStorage` persistence.

---

## Key Features

- **Monthly Budget Tracking:** Set and edit a monthly spending limit with a real-time progress bar that transitions across `< 80%` (On Track), `80%–99%` (Approaching Limit), and `>= 100%` (Over / At Limit), plus a category-level spending breakdown.
- **Full Transaction CRUD:** Add, edit (via an accessible modal with `Escape`-to-close), and delete income/expense transactions with inline validation.
- **Real-Time Filtering:** Search by title or category and filter by transaction type (`All`, `Expenses`, `Income`) or category.
- **Dark Mode with System Fallback:** Class-based Tailwind dark mode (`darkMode: 'class'`) that respects `prefers-color-scheme` on first visit and persists the user's choice in `localStorage`.
- **Native CSV Export:** Downloads filtered or full transaction history as an RFC 4180-compliant `.csv` file using native browser `Blob` and `URL.createObjectURL` APIs—zero external CSV dependencies.
- **Mandatory "Proof States":**
  - **Loading State:** Initial hydration skeleton UI before `localStorage` settles.
  - **Empty States:** Distinct zero-transactions onboarding prompt (with quick-add CTA) and zero-filter-results state (with "Clear filters" CTA).
  - **Validation & Recovery States:** Inline field errors (`role="alert"`) and a dismissible recovery banner if `localStorage` contains corrupted JSON.
  - **Responsive Design:** Verified layout from `375px` mobile to `1440px` desktop in both light and dark modes.

---

## Architecture & State Management

```text
src/
├── components/        # Presentational & interactive UI (no raw math or localStorage calls)
├── hooks/             # Custom hooks (useBudgetTracker, useLocalStorage, useTheme)
├── utils/             # Pure functions (finance.js, filters.js, validation.js, csv.js)
├── constants/         # Storage keys, categories, thresholds, defaults
└── __tests__/         # Vitest unit tests for calculations, filters, validation, CSV
```

### Why Derived State & Custom Hooks?
- **Single Source of Truth:** Only raw `transactions` and `monthlyBudget` are stored in React state. Metrics such as `totalIncome`, `totalExpenses`, `netBalance`, `remainingBudget`, `budgetPercentage`, and `categoryBreakdown` are **never** duplicated in `useState`; they are derived via `useMemo` and pure functions in [`src/utils/finance.js`](src/utils/finance.js). This eliminates state synchronization bugs.
- **Resilient Persistence:** [`src/hooks/useLocalStorage.js`](src/hooks/useLocalStorage.js) wraps `JSON.parse` / `localStorage.setItem` in `try/catch` blocks with runtime shape validation so corrupted browser data gracefully resets to safe defaults and notifies the user.

### How Native CSV Export Works
[`src/utils/csv.js`](src/utils/csv.js) escapes every cell per RFC 4180 (quoting cells containing commas, double quotes, or newlines, and doubling internal quotes), creates an in-memory `Blob` (`text/csv;charset=utf-8;`), triggers a temporary `<a download>` click via `URL.createObjectURL`, and immediately revokes the object URL to prevent memory leaks.

### Trade-offs: `localStorage` vs. a Backend
| Aspect | `localStorage` (Current) | Backend + Database |
| :--- | :--- | :--- |
| **Setup & Latency** | Zero-latency reads/writes, works offline, no auth or server needed | Requires API server, database schema, auth, and network error handling |
| **Data Scope** | Scoped to a single browser/device (~5 MB limit) | Multi-device sync, backups, and shared budgets |
| **Migration Path** | All persistence is isolated behind `useBudgetTracker`—swapping to `fetch` or React Query requires zero changes to UI components or pure utilities | Ready for REST/GraphQL integration |

---

## Getting Started

### Prerequisites
- **Node.js** 18+ and **npm**

### Run Locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (default: `http://localhost:5173`).

### Run Unit Tests
```bash
npm test
```

### Production Build
```bash
npm run build
```
The optimized static bundle is output to `dist/`, ready for one-click deployment to **Vercel** or **Cloudflare Pages** (build command: `npm run build`, output directory: `dist`).

---

## Engineering Standards
Project-wide coding, accessibility, and testing standards are documented in [`agents.md`](agents.md) and [`skills.md`](skills.md).
