import {
  Plus,
  SearchX,
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Tag,
} from 'lucide-react';
import { formatCurrency } from '../utils/finance.js';

export function TransactionList({
  transactions = [],
  totalCount = 0,
  onEdit,
  onDelete,
  onQuickAdd,
  onClearFilters,
}) {
  if (transactions.length === 0) {
    const isFilteredEmpty = totalCount > 0;

    return (
      <div className="glass-panel animate-card-enter flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 px-6 py-12 text-center dark:border-slate-700/70">
        <div className="accent-pill animate-soft-bob flex h-12 w-12 items-center justify-center rounded-2xl border border-white/60 dark:border-white/10">
          {isFilteredEmpty ? (
            <SearchX className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Plus className="h-5 w-5" aria-hidden="true" />
          )}
        </div>

        <h3 className="mt-3.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
          {isFilteredEmpty
            ? 'No matching transactions'
            : 'No ledger entries yet'}
        </h3>

        <p className="mt-1 max-w-sm text-xs text-slate-600 dark:text-slate-400">
          {isFilteredEmpty
            ? 'Try adjusting your search query, category, or type filter to see more entries.'
            : 'Record your first income or expense item, or import a CSV statement above.'}
        </p>

        {isFilteredEmpty ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="accent-btn mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <span>Clear filters</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onQuickAdd}
            className="accent-btn mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add first entry</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <ul className="space-y-2.5" aria-label="Transactions list">
      {transactions.map((tx) => {
        const isIncome = tx.type === 'income';
        return (
          <li
            key={tx.id}
            className="glass-panel animate-card-enter group flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 transition-all duration-200 hover:-translate-y-0.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                  isIncome
                    ? 'border-cyan-500/25 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                    : 'border-rose-500/25 bg-rose-500/15 text-rose-600 dark:text-rose-400'
                }`}
              >
                {isIncome ? (
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                )}
              </span>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {tx.title}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="accent-pill inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium">
                    <Tag className="h-2.5 w-2.5" aria-hidden="true" />
                    {tx.category}
                  </span>
                  {tx.date && (
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="h-3 w-3" aria-hidden="true" />
                      {tx.date}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`text-sm font-bold tabular-nums ${
                  isIncome
                    ? 'text-cyan-700 dark:text-cyan-300'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {isIncome ? '+' : '-'}
                {formatCurrency(tx.amount)}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEdit?.(tx)}
                  aria-label={`Edit ${tx.title}`}
                  title="Edit transaction"
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete?.(tx.id)}
                  aria-label={`Delete ${tx.title}`}
                  title="Delete transaction"
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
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
