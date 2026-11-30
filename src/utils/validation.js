import { TRANSACTION_TYPES } from '../constants/budget.js';

/**
 * @typedef {Object} ValidationResult
 * @property {boolean} isValid - Whether all fields passed validation.
 * @property {Record<string, string>} errors - Map of field names to error messages.
 */

/**
 * Validates transaction form fields.
 *
 * @param {Object} input - Raw form input values.
 * @param {string} input.title - Transaction title.
 * @param {string | number} input.amount - Transaction amount.
 * @param {string} input.category - Selected category.
 * @param {string} input.date - Date string (YYYY-MM-DD).
 * @param {string} input.type - Transaction type ('income' | 'expense').
 * @returns {ValidationResult} Validation status and field-level error messages.
 */
export function validateTransactionInput({ title, amount, category, date, type }) {
  /** @type {Record<string, string>} */
  const errors = {};

  if (!title || !String(title).trim()) {
    errors.title = 'Please enter a transaction title.';
  } else if (String(title).trim().length > 80) {
    errors.title = 'Title must be 80 characters or fewer.';
  }

  const parsedAmount = Number(amount);
  if (amount === '' || amount === null || amount === undefined) {
    errors.amount = 'Please enter an amount.';
  } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    errors.amount = 'Amount must be greater than zero.';
  }

  if (!category || !String(category).trim()) {
    errors.category = 'Please select a category.';
  }

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(String(date))) {
    errors.date = 'Please choose a valid date.';
  }

  if (
    type !== TRANSACTION_TYPES.INCOME &&
    type !== TRANSACTION_TYPES.EXPENSE
  ) {
    errors.type = 'Transaction type must be income or expense.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates a monthly budget input value.
 *
 * @param {string | number} value - Proposed monthly budget amount.
 * @returns {{ isValid: boolean, error: string }} Validation result.
 */
export function validateBudgetInput(value) {
  const parsed = Number(value);
  if (value === '' || value === null || value === undefined) {
    return { isValid: false, error: 'Please enter a monthly budget.' };
  }
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return { isValid: false, error: 'Monthly budget must be greater than zero.' };
  }
  return { isValid: true, error: '' };
}
