import { roundCurrency } from './finance.js';
import { validateTransactionInput } from './validation.js';

export function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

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
 * Normalizes MM/DD/YYYY or DD/MM/YYYY into YYYY-MM-DD so Excel-edited CSVs import cleanly.
 */
function normalizeDateString(raw) {
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

  const slashMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashMatch) {
    const [, p1, p2, year] = slashMatch;
    const n1 = Number(p1);
    const n2 = Number(p2);
    // If first part > 12, treat as DD/MM/YYYY; otherwise MM/DD/YYYY (Excel default)
    const month = n1 > 12 ? p2.padStart(2, '0') : p1.padStart(2, '0');
    const day = n1 > 12 ? p1.padStart(2, '0') : p2.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return trimmed;
}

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
  const colIndex = {};
  expected.forEach((col) => {
    colIndex[col] = headers.indexOf(col);
  });

  const hasValidHeaders = expected.every((col) => colIndex[col] !== -1);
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
    const row = rows[i];
    const cleanAmount = (row[colIndex.amount] || '')
      .replace(/[₹$,\s]/g, '')
      .trim();

    const candidate = {
      title: (row[colIndex.title] || '').trim(),
      amount: cleanAmount,
      category: (row[colIndex.category] || '').trim(),
      date: normalizeDateString(row[colIndex.date] || ''),
      type: (row[colIndex.type] || '').trim().toLowerCase(),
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
      type: candidate.type,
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
