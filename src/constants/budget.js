/**
 * Application-wide constants for storage keys, categories, and budget thresholds.
 */

/** @type {{ TRANSACTIONS: string, BUDGET: string, THEME: string }} */
export const STORAGE_KEYS = {
  TRANSACTIONS: 'ebt_transactions_v1',
  BUDGET: 'ebt_monthly_budget_v1',
  THEME: 'ebt_theme_v1',
};

/** @type {{ INCOME: 'income', EXPENSE: 'expense' }} */
export const TRANSACTION_TYPES = {
  INCOME: 'income',
  EXPENSE: 'expense',
};

/** @type {string[]} */
export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Housing',
  'Transportation',
  'Utilities',
  'Entertainment',
  'Healthcare',
  'Shopping',
  'Other',
];

/** @type {string[]} */
export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investments',
  'Gift',
  'Other',
];

/** @type {string[]} */
export const ALL_CATEGORIES = Array.from(
  new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])
);

/** @type {{ WARNING: number, DANGER: number }} */
export const BUDGET_THRESHOLDS = {
  WARNING: 80,
  DANGER: 100,
};

/** @type {number} */
export const DEFAULT_MONTHLY_BUDGET = 2000;

/** @type {number} */
export const HYDRATION_DELAY_MS = 300;
