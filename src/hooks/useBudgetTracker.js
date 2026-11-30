import { useState, useEffect, useCallback } from 'react';
import { DEFAULT_MONTHLY_BUDGET, STORAGE_KEYS } from '../constants/budget.js';
import { roundCurrency } from '../utils/finance.js';

export function useBudgetTracker(user) {
  const userId = typeof user === 'string' ? user : user?.id || '';

  const [transactions, setTransactions] = useState([]);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [storageError, setStorageError] = useState(null);

  useEffect(() => {
    if (!userId) {
      setTransactions([]);
      setMonthlyBudget(0);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setStorageError(null);

    try {
      const rawTx = window.localStorage.getItem(
        `${STORAGE_KEYS.TRANSACTIONS}_${userId}`
      );
      const rawBudget = window.localStorage.getItem(
        `${STORAGE_KEYS.BUDGET}_${userId}`
      );

      setTransactions(rawTx ? JSON.parse(rawTx) : []);

      const parsedBudget =
        rawBudget !== null ? Number(JSON.parse(rawBudget)) : 0;
      setMonthlyBudget(Number.isFinite(parsedBudget) ? parsedBudget : 0);
    } catch {
      setTransactions([]);
      setMonthlyBudget(0);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId || isLoading) return;
    try {
      window.localStorage.setItem(
        `${STORAGE_KEYS.TRANSACTIONS}_${userId}`,
        JSON.stringify(transactions)
      );
    } catch {
      setStorageError('Unable to save transactions to browser storage.');
    }
  }, [transactions, userId, isLoading]);

  const addTransaction = useCallback((input) => {
    const newTx = {
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title: input.title.trim(),
      amount: roundCurrency(Number(input.amount)),
      category: input.category.trim(),
      date: input.date,
      type: input.type,
    };
    setTransactions((prev) => [newTx, ...prev]);
  }, []);

  const importTransactions = useCallback((items) => {
    if (!Array.isArray(items) || items.length === 0) return;
    const formatted = items.map((item, idx) => ({
      id: `tx_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      title: item.title.trim(),
      amount: roundCurrency(Number(item.amount)),
      category: item.category.trim(),
      date: item.date,
      type: item.type,
    }));
    setTransactions((prev) => [...formatted, ...prev]);
  }, []);

  const updateTransaction = useCallback((id, updates) => {
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === id
          ? {
              ...tx,
              title: updates.title.trim(),
              amount: roundCurrency(Number(updates.amount)),
              category: updates.category.trim(),
              date: updates.date,
              type: updates.type,
            }
          : tx
      )
    );
  }, []);

  const deleteTransaction = useCallback((id) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }, []);

  const updateMonthlyBudget = useCallback(
    (newBudget) => {
      const cleanBudget = roundCurrency(Math.max(0, Number(newBudget) || 0));
      setMonthlyBudget(cleanBudget);
      try {
        window.localStorage.setItem(
          `${STORAGE_KEYS.BUDGET}_${userId}`,
          JSON.stringify(cleanBudget)
        );
      } catch {
        setStorageError('Unable to save budget limit to browser storage.');
      }
    },
    [userId]
  );

  const resetAllData = useCallback(() => {
    setTransactions([]);
    setMonthlyBudget(0);

    try {
      if (userId) {
        window.localStorage.setItem(
          `${STORAGE_KEYS.TRANSACTIONS}_${userId}`,
          JSON.stringify([])
        );
        window.localStorage.setItem(
          `${STORAGE_KEYS.BUDGET}_${userId}`,
          JSON.stringify(0)
        );
      }

      // Also clear any legacy / demo / un-prefixed keys so nothing comes back
      const keysToRemove = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (
          key &&
          (key.startsWith(STORAGE_KEYS.TRANSACTIONS) ||
            key.startsWith(STORAGE_KEYS.BUDGET) ||
            key.includes('transactions') ||
            key.includes('budget'))
        ) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => window.localStorage.removeItem(key));
    } catch {
      setStorageError('Unable to reset browser storage.');
    }
  }, [userId]);

  const dismissStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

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
    resetAllData,
  };
}
