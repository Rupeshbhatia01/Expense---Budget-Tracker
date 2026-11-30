import { useMemo } from 'react';
import { Search, X } from 'lucide-react';

const DEFAULT_CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Utilities',
  'Transport',
  'Housing & Rent',
  'Healthcare',
  'Shopping',
  'Entertainment',
  'Salary',
  'Freelance',
  'Business',
  'Investments',
  'Gift / Bonus',
  'Other',
];

export function FilterBar({
  filters,
  onFilterChange,
  onClearFilters,
  hasActiveFilters,
  transactions = [],
}) {
  const categoryOptions = useMemo(() => {
    const set = new Set(DEFAULT_CATEGORIES);
    for (const tx of transactions) {
      if (tx.category && tx.category.trim()) {
        set.add(tx.category.trim());
      }
    }
    return Array.from(set);
  }, [transactions]);

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
          aria-hidden="true"
        />
        <input
          type="text"
          value={filters.search}
          onChange={(e) =>
            onFilterChange((prev) => ({ ...prev, search: e.target.value }))
          }
          placeholder="Search by title or category..."
          aria-label="Search transactions by title or category"
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50/70 py-2 pl-9 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
        />
      </div>

      <div className="flex items-center gap-2">
        <select
          value={filters.type}
          onChange={(e) =>
            onFilterChange((prev) => ({ ...prev, type: e.target.value }))
          }
          aria-label="Filter by transaction type"
          className="rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-xs font-medium text-zinc-700 transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
        >
          <option value="all">All Types</option>
          <option value="expense">Expenses</option>
          <option value="income">Income</option>
        </select>

        <select
          value={filters.category}
          onChange={(e) =>
            onFilterChange((prev) => ({ ...prev, category: e.target.value }))
          }
          aria-label="Filter by category"
          className="rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-xs font-medium text-zinc-700 transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
        >
          <option value="all">All Categories</option>
          {categoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            aria-label="Clear active filters"
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-100 px-2.5 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-200 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}
