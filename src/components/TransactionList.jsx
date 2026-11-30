import { Pencil, Trash2 } from 'lucide-react';
import { TRANSACTION_TYPES } from '../constants/budget.js';
import { formatCurrency } from '../utils/finance.js';

function getCategoryMonogram(category = '') {
  const words = category
    .replace(/&/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return category.slice(0, 2).toUpperCase() || 'TX';
}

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
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 py-12 text-center dark:border-zinc-800">
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path
              d="M12 5V19M5 12H19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <h3 className="mt-3.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          No ledger entries yet
        </h3>
        <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
          Record your first income or expense item, or import a CSV statement above.
        </p>
        <button
          type="button"
          onClick={onQuickAdd}
          className="mt-4 inline-flex items-center rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          Add first entry
        </button>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 py-12 text-center dark:border-zinc-800">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          No matching entries
        </h3>
        <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
          No transactions match your current search or filter selection.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Reset filters
        </button>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
      {transactions.map((tx) => {
        const isIncome = tx.type === TRANSACTION_TYPES.INCOME;
        const monogram = getCategoryMonogram(tx.category);

        return (
          <li
            key={tx.id}
            className="group flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-xs font-bold tracking-tight ${
                  isIncome
                    ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                }`}
                aria-hidden="true"
              >
                {monogram}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {tx.title}
                  </p>
                  <span className="inline-flex shrink-0 items-center rounded-md border border-zinc-200/80 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-400">
                    {tx.category}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-500 tabular-nums dark:text-zinc-500">
                  {tx.date}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <span
                className={`text-sm font-semibold tabular-nums ${
                  isIncome
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-zinc-900 dark:text-zinc-100'
                }`}
              >
                {isIncome ? '+' : '-'}
                {formatCurrency(tx.amount)}
              </span>

              <div className="flex items-center gap-1 opacity-80 transition group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => onEdit(tx)}
                  aria-label={`Edit ${tx.title}`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(tx.id)}
                  aria-label={`Delete ${tx.title}`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-zinc-400 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
