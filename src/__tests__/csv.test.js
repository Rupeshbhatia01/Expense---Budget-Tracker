import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  downloadCsv,
  escapeCsvCell,
  parseCsvToTransactions,
  transactionsToCsv,
} from '../utils/csv.js';

describe('escapeCsvCell', () => {
  it('leaves plain strings untouched', () => {
    expect(escapeCsvCell('Groceries')).toBe('Groceries');
    expect(escapeCsvCell(42.5)).toBe('42.5');
  });

  it('quotes cells containing commas, quotes, or newlines per RFC 4180', () => {
    expect(escapeCsvCell('Coffee, Tea')).toBe('"Coffee, Tea"');
    expect(escapeCsvCell('Bob\'s "Best" Cafe')).toBe('"Bob\'s ""Best"" Cafe"');
    expect(escapeCsvCell('Line 1\nLine 2')).toBe('"Line 1\nLine 2"');
  });

  it('handles null and undefined as empty string', () => {
    expect(escapeCsvCell(null)).toBe('');
    expect(escapeCsvCell(undefined)).toBe('');
  });
});

describe('transactionsToCsv', () => {
  it('generates header-only CSV for empty arrays', () => {
    expect(transactionsToCsv([])).toBe('Title,Amount,Category,Date,Type');
  });

  it('serializes transactions with formatted amounts and escaped titles', () => {
    const csv = transactionsToCsv([
      {
        id: '1',
        title: 'Lunch, "Special"',
        amount: 14.5,
        category: 'Food & Dining',
        date: '2026-11-12',
        type: 'expense',
      },
    ]);

    expect(csv).toBe(
      'Title,Amount,Category,Date,Type\r\n"Lunch, ""Special""",14.50,Food & Dining,2026-11-12,expense'
    );
  });
});

describe('downloadCsv', () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    vi.restoreAllMocks();
  });

  it('creates an object URL, triggers download link click, and revokes URL', () => {
    const createObjectURL = vi.fn().mockReturnValue('blob:mock-url');
    const revokeObjectURL = vi.fn();
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    downloadCsv('Title,Amount\r\nCoffee,4.50', 'test.csv');

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
  });
});

describe('parseCsvToTransactions', () => {
  it('parses valid RFC 4180 CSV including quoted commas and quotes', () => {
    const csv = [
      'Title,Amount,Category,Date,Type',
      '"Lunch, ""Special""",249.50,Food & Dining,2026-11-12,expense',
      'Salary,50000.00,Salary,2026-11-01,income',
    ].join('\r\n');

    const result = parseCsvToTransactions(csv);
    expect(result.error).toBeNull();
    expect(result.skippedCount).toBe(0);
    expect(result.transactions).toEqual([
      {
        title: 'Lunch, "Special"',
        amount: 249.5,
        category: 'Food & Dining',
        date: '2026-11-12',
        type: 'expense',
      },
      {
        title: 'Salary',
        amount: 50000,
        category: 'Salary',
        date: '2026-11-01',
        type: 'income',
      },
    ]);
  });

  it('rejects empty CSV or invalid headers', () => {
    expect(parseCsvToTransactions('').error).toBeDefined();
    expect(
      parseCsvToTransactions('Name,Price\r\nCoffee,100').error
    ).toContain('Invalid CSV headers');
  });

  it('skips malformed rows and reports skippedCount', () => {
    const csv = [
      'Title,Amount,Category,Date,Type',
      'Coffee,120,Food & Dining,2026-11-15,expense',
      ',-50,Food & Dining,2026-11-15,expense',
    ].join('\n');

    const result = parseCsvToTransactions(csv);
    expect(result.error).toBeNull();
    expect(result.transactions).toHaveLength(1);
    expect(result.skippedCount).toBe(1);
  });
});
