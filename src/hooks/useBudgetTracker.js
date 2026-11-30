import { useState, useEffect, useCallback } from 'react';
import {
  DEFAULT_MONTHLY_BUDGET,
  HYDRATION_DELAY_MS,
  STORAGE_KEYS,
} from '../constants/budget.js';
import { useLocalStorage } from './useLocalStorage.js';
import { roundCurrency } from '../utils/finance.js';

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

function isValidBudgetNumber(data) {
  return typeof data === 'number' && Number.isFinite(data) && data > 0;
}

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tx_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function useBudgetTracker(userId = 'default') {
  const [isLoading, setIsLoading] = useState(true);

  const txStorageKey = userId
    ? `${STORAGE_KEYS.TRANSACTIONS}_${userId}`
    : STORAGE_KEYS.TRANSACTIONS;
  const budgetStorageKey = userId
    ? `${STORAGE_KEYS.BUDGET}_${userId}`
    : STORAGE_KEYS.BUDGET;

  const {
    value: transactions,
    setValue: setTransactions,
    storageError: txError,
    dismissStorageError: dismissTxError,
  } = useLocalStorage(txStorageKey, [], isValidTransactionsArray);

  const {
    value: monthlyBudget,
    setValue: setMonthlyBudget,
    storageError: budgetError,
    dismissStorageError: dismissBudgetError,
  } = useLocalStorage(
    budgetStorageKey,
    DEFAULT_MONTHLY_BUDGET,
    isValidBudgetNumber
  );

  useEffect(() => {
    setIsLoading(true);
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, HYDRATION_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [userId]);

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
