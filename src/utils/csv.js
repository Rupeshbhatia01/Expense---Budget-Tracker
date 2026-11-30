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
