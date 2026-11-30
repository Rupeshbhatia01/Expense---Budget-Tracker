import { useState, useEffect, useCallback } from 'react';
import {
  DEFAULT_MONTHLY_BUDGET,
  HYDRATION_DELAY_MS,
  STORAGE_KEYS,
} from '../constants/budget.js';
import { useLocalStorage } from './useLocalStorage.js';
import { roundCurrency } from '../utils/finance.js';

/**
 * Validates that parsed transactions storage is an array of valid-looking objects.
 *
 * @param {unknown} data - Parsed JSON data from localStorage.
 * @returns {boolean} True if data is a valid transactions array.
 */
function isValidTransactionsArray(data) {
  if (!Array.isArray(data)) return false;
  return data.every(
    (item) =>
      item &&
      typeof item === 'object' &&
      typeof item.id === 'string' &&
      typeof item.title === 'string' &&
      typeof item.amount === 'number' &&
      Number.isFinite(item.amount) &&
      item.amount > 0
  );
}

/**
 * Validates that parsed monthly budget storage is a positive finite number.
 *
 * @param {unknown} data - Parsed JSON data from localStorage.
 * @returns {boolean} True if data is a valid positive budget number.
 */
function isValidBudgetNumber(data) {
  return typeof data === 'number' && Number.isFinite(data) && data > 0;
}

/**
 * Generates a unique transaction ID.
 *
 * @returns {string} Unique identifier string.
 */
function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tx_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Primary state hook managing raw transactions, monthly budget, hydration loading state,
 * and immutable CRUD operations.
 *
 * @returns {{
 *   transactions: import('../utils/finance.js').Transaction[],
 *   monthlyBudget: number,
 *   isLoading: boolean,
 *   storageError: string | null,
 *   dismissStorageError: () => void,
 *   addTransaction: (input: Omit<import('../utils/finance.js').Transaction, 'id'>) => void,
 *   importTransactions: (items: Omit<import('../utils/finance.js').Transaction, 'id'>[]) => void,
 *   updateTransaction: (id: string, updates: Omit<import('../utils/finance.js').Transaction, 'id'>) => void,
 *   deleteTransaction: (id: string) => void,
 *   updateMonthlyBudget: (newBudget: number) => void
 * }} Tracker state and action handlers.
 */
export function useBudgetTracker() {
  const [isLoading, setIsLoading] = useState(true);

  const {
    value: transactions,
    setValue: setTransactions,
    storageError: txError,
    dismissStorageError: dismissTxError,
  } = useLocalStorage(STORAGE_KEYS.TRANSACTIONS, [], isValidTransactionsArray);

  const {
    value: monthlyBudget,
    setValue: setMonthlyBudget,
    storageError: budgetError,
    dismissStorageError: dismissBudgetError,
  } = useLocalStorage(
    STORAGE_KEYS.BUDGET,
    DEFAULT_MONTHLY_BUDGET,
    isValidBudgetNumber
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, HYDRATION_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const addTransaction = useCallback(
    (input) => {
      const newTx = {
        id: generateId(),
        title: input.title.trim(),
        amount: roundCurrency(Number(input.amount)),
        category: input.category,
        date: input.date,
        type: input.type,
      };
      setTransactions((prev) => [newTx, ...prev]);
    },
    [setTransactions]
  );

  const importTransactions = useCallback(
    (items) => {
      if (!Array.isArray(items) || items.length === 0) return;
      const newEntries = items.map((item) => ({
        id: generateId(),
        title: item.title.trim(),
        amount: roundCurrency(Number(item.amount)),
        category: item.category,
        date: item.date,
        type: item.type,
      }));
      setTransactions((prev) => [...newEntries, ...prev]);
    },
    [setTransactions]
  );

  const updateTransaction = useCallback(
    (id, updates) => {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.id === id
            ? {
                ...tx,
                title: updates.title.trim(),
                amount: roundCurrency(Number(updates.amount)),
                category: updates.category,
                date: updates.date,
                type: updates.type,
              }
            : tx
        )
      );
    },
    [setTransactions]
  );

  const deleteTransaction = useCallback(
    (id) => {
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    },
    [setTransactions]
  );

  const updateMonthlyBudget = useCallback(
    (newBudget) => {
      setMonthlyBudget(roundCurrency(Number(newBudget)));
    },
    [setMonthlyBudget]
  );

  const storageError = txError || budgetError;
  const dismissStorageError = useCallback(() => {
    dismissTxError();
    dismissBudgetError();
  }, [dismissTxError, dismissBudgetError]);

  return {
    transactions,
    monthlyBudget,
    isLoading,
    storageError,
    dismissStorageError,
    addTransaction,
    importTransactions,
    updateTransaction,
    deleteTransaction,
    updateMonthlyBudget,
  };
}
