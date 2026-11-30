import { describe, it, expect } from 'vitest';
import { filterTransactions } from '../utils/filters.js';

const sampleTransactions = [
  {
    id: '1',
    title: 'Monthly Salary',
    amount: 4000,
    category: 'Salary',
    date: '2026-11-01',
    type: 'income',
  },
  {
    id: '2',
    title: 'Trader Joes Groceries',
    amount: 85.5,
    category: 'Food & Dining',
    date: '2026-11-10',
    type: 'expense',
  },
  {
    id: '3',
    title: 'Electric Bill',
    amount: 120,
    category: 'Utilities',
    date: '2026-11-05',
    type: 'expense',
  },
];

describe('filterTransactions', () => {
  it('returns all transactions sorted by date descending without mutating input', () => {
    const originalOrder = sampleTransactions.map((t) => t.id);
    const result = filterTransactions(sampleTransactions, {
      search: '',
      category: 'all',
      type: 'all',
    });

    expect(result.map((t) => t.id)).toEqual(['2', '3', '1']);
    expect(sampleTransactions.map((t) => t.id)).toEqual(originalOrder);
  });

  it('filters by transaction type', () => {
    const expenses = filterTransactions(sampleTransactions, {
      search: '',
      category: 'all',
      type: 'expense',
    });
    expect(expenses).toHaveLength(2);
    expect(expenses.every((t) => t.type === 'expense')).toBe(true);
  });

  it('filters by category', () => {
    const utilities = filterTransactions(sampleTransactions, {
      search: '',
      category: 'Utilities',
      type: 'all',
    });
    expect(utilities).toHaveLength(1);
    expect(utilities[0].id).toBe('3');
  });

  it('filters by case-insensitive search text and returns empty array when unmatched', () => {
    const matched = filterTransactions(sampleTransactions, {
      search: '  grocer ',
      category: 'all',
      type: 'all',
    });
    expect(matched).toHaveLength(1);
    expect(matched[0].id).toBe('2');

    const unmatched = filterTransactions(sampleTransactions, {
      search: 'nonexistent',
      category: 'all',
      type: 'all',
    });
    expect(unmatched).toEqual([]);
  });
});
