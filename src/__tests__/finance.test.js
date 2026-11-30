import { describe, it, expect } from 'vitest';
import {
  calculateSummary,
  formatCurrency,
  roundCurrency,
} from '../utils/finance.js';

describe('formatCurrency', () => {
  it('formats numbers as INR currency', () => {
    expect(formatCurrency(1234.5)).toBe('₹1,234.50');
    expect(formatCurrency(0)).toBe('₹0.00');
  });
});

describe('roundCurrency', () => {
  it('handles floating-point precision cleanly', () => {
    expect(roundCurrency(0.1 + 0.2)).toBe(0.3);
    expect(roundCurrency(19.99 + 0.01)).toBe(20);
  });

  it('returns 0 for non-finite inputs', () => {
    expect(roundCurrency(NaN)).toBe(0);
    expect(roundCurrency(Infinity)).toBe(0);
  });
});

describe('calculateSummary', () => {
  it('returns zeroed metrics for an empty transaction list', () => {
    const summary = calculateSummary([], 2000);
    expect(summary).toEqual({
      totalIncome: 0,
      totalExpenses: 0,
      netBalance: 0,
      remainingBudget: 2000,
      budgetPercentage: 0,
      budgetStatus: 'safe',
      categoryBreakdown: [],
    });
  });

  it('computes totals, net balance, remaining budget, and category breakdown', () => {
    const transactions = [
      {
        id: '1',
        title: 'Salary',
        amount: 3000,
        category: 'Salary',
        date: '2026-11-01',
        type: 'income',
      },
      {
        id: '2',
        title: 'Rent',
        amount: 1200,
        category: 'Housing',
        date: '2026-11-02',
        type: 'expense',
      },
      {
        id: '3',
        title: 'Groceries',
        amount: 300,
        category: 'Food & Dining',
        date: '2026-11-03',
        type: 'expense',
      },
      {
        id: '4',
        title: 'Coffee',
        amount: 100,
        category: 'Food & Dining',
        date: '2026-11-04',
        type: 'expense',
      },
    ];

    const summary = calculateSummary(transactions, 2000);
    expect(summary.totalIncome).toBe(3000);
    expect(summary.totalExpenses).toBe(1600);
    expect(summary.netBalance).toBe(1400);
    expect(summary.remainingBudget).toBe(400);
    expect(summary.budgetPercentage).toBe(80);
    expect(summary.budgetStatus).toBe('warning');
    expect(summary.categoryBreakdown).toEqual([
      { category: 'Housing', total: 1200, percentage: 75 },
      { category: 'Food & Dining', total: 400, percentage: 25 },
    ]);
  });

  it('marks budgetStatus as danger when expenses reach or exceed 100%', () => {
    const transactions = [
      {
        id: '1',
        title: 'Laptop',
        amount: 2500,
        category: 'Shopping',
        date: '2026-11-05',
        type: 'expense',
      },
    ];

    const summary = calculateSummary(transactions, 2000);
    expect(summary.budgetPercentage).toBe(125);
    expect(summary.remainingBudget).toBe(-500);
    expect(summary.budgetStatus).toBe('danger');
  });

  it('handles zero monthlyBudget safely without NaN or Infinity', () => {
    const transactions = [
      {
        id: '1',
        title: 'Lunch',
        amount: 25,
        category: 'Food & Dining',
        date: '2026-11-05',
        type: 'expense',
      },
    ];

    const summary = calculateSummary(transactions, 0);
    expect(summary.budgetPercentage).toBe(100);
    expect(summary.remainingBudget).toBe(-25);
    expect(summary.budgetStatus).toBe('danger');
  });
});
