import { roundCurrency } from './finance.js';
import { validateTransactionInput } from './validation.js';

/**
 * Escapes a single cell value according to RFC 4180 CSV rules.
 *
 * @param {string | number | null | undefined} value - Raw cell value.
 * @returns {string} Safely escaped CSV cell.
 */
export function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Serializes an array of transactions into an RFC 4180 compliant CSV string.
 *
 * @param {import('./finance.js').Transaction[]} transactions - Transactions to serialize.
 * @returns {string} Complete CSV document string with header row.
 */
export function transactionsToCsv(transactions) {
  const headers = ['Title', 'Amount', 'Category', 'Date', 'Type'];
  const rows = (Array.isArray(transactions) ? transactions : []).map((tx) =>
    [
      escapeCsvCell(tx.title),
      escapeCsvCell(Number(tx.amount).toFixed(2)),
      escapeCsvCell(tx.category),
      escapeCsvCell(tx.date),
      escapeCsvCell(tx.type),
    ].join(',')
  );

  return [headers.join(','), ...rows].join('\r\n');
}

/**
 * Triggers a browser file download for a CSV string using native Blob and URL APIs.
 *
 * @param {string} csvContent - Serialized CSV string.
 * @param {string} [filename='transactions.csv'] - Download filename.
 * @returns {void}
 */
export function downloadCsv(csvContent, filename = 'transactions.csv') {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Parses an RFC 4180 CSV string into a 2D array of string cells.
 *
 * @param {string} csvText - Raw CSV text.
 * @returns {string[][]} Parsed rows and cells.
 */
export function parseCsvRows(csvText) {
  const rows = [];
  let currentRow = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentCell += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentCell += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      currentRow.push(currentCell);
      currentCell = '';
    } else if (char === '\r' || char === '\n') {
      if (char === '\r' && nextChar === '\n') {
        i += 1;
      }
      currentRow.push(currentCell);
      if (currentRow.some((cell) => cell.trim() !== '')) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += char;
    }
  }

  currentRow.push(currentCell);
  if (currentRow.some((cell) => cell.trim() !== '')) {
    rows.push(currentRow);
  }

  return rows;
}

/**
 * Parses and validates a CSV string into transaction input objects.
 * Expected headers: Title, Amount, Category, Date, Type.
 *
 * @param {string} csvText - Raw CSV file contents.
 * @returns {{
 *   transactions: Omit<import('./finance.js').Transaction, 'id'>[],
 *   skippedCount: number,
 *   error: string | null
 * }} Parsed valid transactions, skipped invalid row count, and optional error message.
 */
export function parseCsvToTransactions(csvText) {
  if (!csvText || !csvText.trim()) {
    return {
      transactions: [],
      skippedCount: 0,
      error: 'The selected CSV file is empty.',
    };
  }

  const rows = parseCsvRows(csvText.replace(/^\uFEFF/, ''));
  if (rows.length < 2) {
    return {
      transactions: [],
      skippedCount: 0,
      error: 'CSV file must include a header row and at least one transaction.',
    };
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const expected = ['title', 'amount', 'category', 'date', 'type'];
  const hasValidHeaders = expected.every((col, idx) => headers[idx] === col);

  if (!hasValidHeaders) {
    return {
      transactions: [],
      skippedCount: 0,
      error:
        'Invalid CSV headers. Expected: Title, Amount, Category, Date, Type.',
    };
  }

  const validTransactions = [];
  let skippedCount = 0;

  for (let i = 1; i < rows.length; i += 1) {
    const [rawTitle = '', rawAmount = '', rawCategory = '', rawDate = '', rawType = ''] =
      rows[i];

    const candidate = {
      title: rawTitle.trim(),
      amount: rawAmount.trim(),
      category: rawCategory.trim(),
      date: rawDate.trim(),
      type: rawType.trim().toLowerCase(),
    };

    const validation = validateTransactionInput(candidate);
    if (!validation.isValid) {
      skippedCount += 1;
      continue;
    }

    validTransactions.push({
      title: candidate.title,
      amount: roundCurrency(Number(candidate.amount)),
      category: candidate.category,
      date: candidate.date,
      type: /** @type {'income' | 'expense'} */ (candidate.type),
    });
  }

  if (validTransactions.length === 0) {
    return {
      transactions: [],
      skippedCount,
      error: 'No valid transactions were found in the CSV file.',
    };
  }

  return {
    transactions: validTransactions,
    skippedCount,
    error: null,
  };
}
