import { Pencil, Trash2, Receipt, SearchX } from 'lucide-react';
import { TRANSACTION_TYPES } from '../constants/budget.js';
import { formatCurrency } from '../utils/finance.js';

/**
 * Renders the transaction list along with mandatory zero-data and zero-filter empty states.
 *
 * @param {Object} props
 * @param {import('../utils/finance.js').Transaction[]} props.transactions - Filtered transactions to display.
 * @param {number} props.totalCount - Total unfiltered transaction count.
 * @param {(tx: import('../utils/finance.js').Transaction) => void} props.onEdit - Callback when edit is clicked.
 * @param {(id: string) => void} props.onDelete - Callback when delete is clicked.
 * @param {() => void} props.onQuickAdd - Callback to focus the add-transaction form from the empty state.
 * @param {() => void} props.onClearFilters - Callback to reset active filters from the no-results state.
 * @returns {JSX.Element} Transaction list or empty state.
 */
export function TransactionList({
  transactions,
  totalCount,
  onEdit,
  onDelete,
  onQuickAdd,
  onClearFilters,
}) {
  if (totalCount === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
          <Receipt className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          No transactions yet
        </h3>
        <p className="mt-1 max-w-sm text-sm text-slate-600 dark:text-slate-400">
          Start tracking your monthly budget by adding your first income or
          expense entry.
        </p>
        <button
          type="button"
          onClick={onQuickAdd}
          className="mt-5 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-600 dark:focus-visible:ring-offset-slate-900"
        >
          Add your first transaction
        </button>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          No matching transactions
        </h3>
        <p className="mt-1 max-w-sm text-sm text-slate-600 dark:text-slate-400">
          No entries match your current search or filter criteria.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-5 inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
        >
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-200 dark:divide-slate-800">
      {transactions.map((tx) => {
        const isIncome = tx.type === TRANSACTION_TYPES.INCOME;

        return (
          <li
            key={tx.id}
            className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-2 last:pb-0"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {tx.title}
                </p>
                <span className="inline-flex shrink-0 items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {tx.category}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {tx.date}
              </p>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <span
                className={`text-sm font-bold tabular-nums ${
                  isIncome
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {isIncome ? '+' : '-'}
                {formatCurrency(tx.amount)}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEdit(tx)}
                  aria-label={`Edit ${tx.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(tx.id)}
                  aria-label={`Delete ${tx.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
