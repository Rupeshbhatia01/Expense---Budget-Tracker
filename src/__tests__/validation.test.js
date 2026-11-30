import { describe, it, expect } from 'vitest';
import {
  validateBudgetInput,
  validateTransactionInput,
} from '../utils/validation.js';

describe('validateTransactionInput', () => {
  it('accepts valid transaction input', () => {
    const result = validateTransactionInput({
      title: 'Groceries',
      amount: '45.20',
      category: 'Food & Dining',
      date: '2026-11-15',
      type: 'expense',
    });
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('rejects empty title and non-positive amounts', () => {
    const result = validateTransactionInput({
      title: '   ',
      amount: '-10',
      category: 'Food & Dining',
      date: '2026-11-15',
      type: 'expense',
    });
    expect(result.isValid).toBe(false);
    expect(result.errors.title).toBeDefined();
    expect(result.errors.amount).toBeDefined();
  });

  it('rejects zero amount and invalid date', () => {
    const result = validateTransactionInput({
      title: 'Coffee',
      amount: '0',
      category: 'Food & Dining',
      date: 'not-a-date',
      type: 'expense',
    });
    expect(result.isValid).toBe(false);
    expect(result.errors.amount).toBeDefined();
    expect(result.errors.date).toBeDefined();
  });
});

describe('validateBudgetInput', () => {
  it('accepts positive numbers and rejects zero or negative values', () => {
    expect(validateBudgetInput('1500').isValid).toBe(true);
    expect(validateBudgetInput('0').isValid).toBe(false);
    expect(validateBudgetInput('-50').isValid).toBe(false);
    expect(validateBudgetInput('').isValid).toBe(false);
  });
});
