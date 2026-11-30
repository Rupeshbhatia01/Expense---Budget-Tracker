import { BUDGET_THRESHOLDS, TRANSACTION_TYPES } from '../constants/budget.js';

/**
 * @typedef {Object} Transaction
 * @property {string} id - Unique transaction identifier.
 * @property {string} title - Description of the transaction.
 * @property {number} amount - Positive monetary amount.
 * @property {string} category - Category name.
 * @property {string} date - ISO date string (YYYY-MM-DD).
 * @property {'income' | 'expense'} type - Transaction type.
 */

/**
 * @typedef {Object} CategoryTotal
 * @property {string} category - Expense category name.
 * @property {number} total - Total amount spent in this category.
 * @property {number} percentage - Share of total expenses (0-100).
 */

/**
 * @typedef {Object} FinancialSummary
 * @property {number} totalIncome - Sum of all income transactions.
 * @property {number} totalExpenses - Sum of all expense transactions.
 * @property {number} netBalance - totalIncome minus totalExpenses.
 * @property {number} remainingBudget - monthlyBudget minus totalExpenses.
 * @property {number} budgetPercentage - Percentage of monthlyBudget used (0+).
 * @property {'safe' | 'warning' | 'danger'} budgetStatus - Threshold status.
 * @property {CategoryTotal[]} categoryBreakdown - Expense totals grouped by category.
 */

/**
 * Rounds a number to two decimal places to avoid floating-point drift.
 *
 * @param {number} value - Raw numeric value.
 * @returns {number} Value rounded to 2 decimal places.
 */
export function roundCurrency(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Formats a numeric amount as INR currency.
 *
 * @param {number} amount - Monetary value to format.
 * @returns {string} Formatted currency string (e.g., "₹1,234.50").
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(Number.isFinite(amount) ? amount : 0);
}

/**
 * Derives all financial metrics and category breakdowns from raw transactions and budget.
 *
 * @param {Transaction[]} transactions - Raw list of transactions.
 * @param {number} monthlyBudget - Monthly spending limit.
 * @returns {FinancialSummary} Derived financial summary.
 */
export function calculateSummary(transactions, monthlyBudget) {
  const safeTransactions = Array.isArray(transactions) ? transactions : [];
  const safeBudget =
    Number.isFinite(monthlyBudget) && monthlyBudget > 0 ? monthlyBudget : 0;

  let totalIncome = 0;
  let totalExpenses = 0;
  /** @type {Record<string, number>} */
  const categoryMap = {};

  for (const tx of safeTransactions) {
    const amount = Number(tx?.amount);
    if (!Number.isFinite(amount) || amount <= 0) continue;

    if (tx.type === TRANSACTION_TYPES.INCOME) {
      totalIncome = roundCurrency(totalIncome + amount);
    } else if (tx.type === TRANSACTION_TYPES.EXPENSE) {
      totalExpenses = roundCurrency(totalExpenses + amount);
      const cat = tx.category || 'Other';
      categoryMap[cat] = roundCurrency((categoryMap[cat] || 0) + amount);
    }
  }

  const netBalance = roundCurrency(totalIncome - totalExpenses);
  const remainingBudget = roundCurrency(safeBudget - totalExpenses);

  let budgetPercentage = 0;
  if (safeBudget > 0) {
    budgetPercentage = roundCurrency((totalExpenses / safeBudget) * 100);
  } else if (totalExpenses > 0) {
    budgetPercentage = 100;
  }

  /** @type {'safe' | 'warning' | 'danger'} */
  let budgetStatus = 'safe';
  if (budgetPercentage >= BUDGET_THRESHOLDS.DANGER) {
    budgetStatus = 'danger';
  } else if (budgetPercentage >= BUDGET_THRESHOLDS.WARNING) {
    budgetStatus = 'warning';
  }

  const categoryBreakdown = Object.entries(categoryMap)
    .map(([category, total]) => ({
      category,
      total,
      percentage:
        totalExpenses > 0 ? roundCurrency((total / totalExpenses) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    totalIncome,
    totalExpenses,
    netBalance,
    remainingBudget,
    budgetPercentage,
    budgetStatus,
    categoryBreakdown,
  };
}
