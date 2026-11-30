/**
 * @typedef {Object} TransactionFilters
 * @property {string} search - Case-insensitive search query matched against title.
 * @property {string} category - Category filter ('all' or exact category name).
 * @property {'all' | 'income' | 'expense'} type - Transaction type filter.
 */

/**
 * Filters and sorts transactions by date descending without mutating the source array.
 *
 * @param {import('./finance.js').Transaction[]} transactions - Raw transaction list.
 * @param {TransactionFilters} filters - Active filter criteria.
 * @returns {import('./finance.js').Transaction[]} Filtered and sorted transactions.
 */
export function filterTransactions(transactions, filters) {
  if (!Array.isArray(transactions)) return [];

  const searchQuery = (filters?.search || '').trim().toLowerCase();
  const categoryFilter = filters?.category || 'all';
  const typeFilter = filters?.type || 'all';

  return transactions
    .filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) {
        return false;
      }
      if (searchQuery) {
        const titleMatch = (tx.title || '').toLowerCase().includes(searchQuery);
        const categoryMatch = (tx.category || '')
          .toLowerCase()
          .includes(searchQuery);
        if (!titleMatch && !categoryMatch) {
          return false;
        }
      }
      return true;
    })
    .slice()
    .sort((a, b) => {
      const dateCompare = (b.date || '').localeCompare(a.date || '');
      if (dateCompare !== 0) return dateCompare;
      return (b.id || '').localeCompare(a.id || '');
    });
}
