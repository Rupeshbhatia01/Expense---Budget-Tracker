import { Search, RotateCcw } from 'lucide-react';
import { ALL_CATEGORIES } from '../constants/budget.js';

/**
 * Filter controls for searching transactions by text, type, and category.
 *
 * @param {Object} props
 * @param {import('../utils/filters.js').TransactionFilters} props.filters - Current filter values.
 * @param {(next: import('../utils/filters.js').TransactionFilters) => void} props.onFilterChange - Filter update callback.
 * @param {() => void} props.onClearFilters - Resets all filters to default.
 * @param {boolean} props.hasActiveFilters - Whether any filter is currently applied.
 * @returns {JSX.Element} Filter bar component.
 */
export function FilterBar({
  filters,
  onFilterChange,
  onClearFilters,
  hasActiveFilters,
}) {
  return (
    <div className="space-y-3 border-b border-slate-200 pb-4 dark:border-slate-800">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <label htmlFor="tx-search" className="sr-only">
            Search transactions
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="tx-search"
            type="search"
            value={filters.search}
            onChange={(e) =>
              onFilterChange({ ...filters, search: e.target.value })
            }
            placeholder="Search by title or category..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="tx-type-filter" className="sr-only">
            Filter by transaction type
          </label>
          <select
            id="tx-type-filter"
            value={filters.type}
            onChange={(e) =>
              onFilterChange({ ...filters, type: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="all">All Types</option>
            <option value="expense">Expenses</option>
            <option value="income">Income</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="tx-category-filter" className="sr-only">
            Filter by category
          </label>
          <select
            id="tx-category-filter"
            value={filters.category}
            onChange={(e) =>
              onFilterChange({ ...filters, category: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="all">All Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 transition hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        </div>
      )}
    </div>
  );
}
