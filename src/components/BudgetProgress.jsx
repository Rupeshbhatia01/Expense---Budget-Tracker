import { useState, useEffect } from 'react';
import { Pencil, Check, X } from 'lucide-react';
import { formatCurrency } from '../utils/finance.js';
import { validateBudgetInput } from '../utils/validation.js';

/**
 * Displays monthly budget progress bar with threshold colors (<80%, 80-99%, >=100%),
 * inline budget editor, and expense category breakdown.
 *
 * @param {Object} props
 * @param {number} props.monthlyBudget - Configured monthly spending limit.
 * @param {number} props.totalExpenses - Total expenses spent.
 * @param {number} props.remainingBudget - Remaining budget (negative if over budget).
 * @param {number} props.budgetPercentage - Percentage of monthly budget used.
 * @param {'safe' | 'warning' | 'danger'} props.budgetStatus - Threshold status.
 * @param {import('../utils/finance.js').CategoryTotal[]} props.categoryBreakdown - Expenses grouped by category.
 * @param {(newBudget: number) => void} props.onUpdateBudget - Callback to save a new monthly budget.
 * @returns {JSX.Element} Budget progress section.
 */
export function BudgetProgress({
  monthlyBudget,
  totalExpenses,
  remainingBudget,
  budgetPercentage,
  budgetStatus,
  categoryBreakdown,
  onUpdateBudget,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget));
  const [error, setError] = useState('');

  useEffect(() => {
    setBudgetInput(String(monthlyBudget));
  }, [monthlyBudget]);

  useEffect(() => {
    if (!isEditing) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsEditing(false);
        setBudgetInput(String(monthlyBudget));
        setError('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEditing, monthlyBudget]);

  const clampedPercentage = Math.min(Math.max(budgetPercentage, 0), 100);

  const barColorClass =
    budgetStatus === 'danger'
      ? 'bg-rose-600 dark:bg-rose-500'
      : budgetStatus === 'warning'
        ? 'bg-amber-500 dark:bg-amber-400'
        : 'bg-emerald-500 dark:bg-emerald-400';

  const statusBadgeClass =
    budgetStatus === 'danger'
      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
      : budgetStatus === 'warning'
        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300';

  const statusLabel =
    budgetStatus === 'danger'
      ? 'Over / At Limit'
      : budgetStatus === 'warning'
        ? 'Approaching Limit'
        : 'On Track';

  const handleSave = (e) => {
    e.preventDefault();
    const validation = validateBudgetInput(budgetInput);
    if (!validation.isValid) {
      setError(validation.error);
      return;
    }
    onUpdateBudget(Number(budgetInput));
    setError('');
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setBudgetInput(String(monthlyBudget));
    setError('');
  };

  return (
    <section
      aria-label="Monthly budget progress"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Monthly Budget
            </h2>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass}`}
            >
              {statusLabel}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {formatCurrency(totalExpenses)} spent of{' '}
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {formatCurrency(monthlyBudget)}
            </span>{' '}
            ({budgetPercentage.toFixed(1)}%)
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit Budget</span>
          </button>
        ) : (
          <form onSubmit={handleSave} className="flex flex-wrap items-start gap-2" noValidate>
            <div>
              <label htmlFor="monthly-budget-input" className="sr-only">
                Monthly budget limit in USD
              </label>
              <input
                id="monthly-budget-input"
                type="number"
                step="0.01"
                min="0"
                value={budgetInput}
                onChange={(e) => {
                  setBudgetInput(e.target.value);
                  if (error) setError('');
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'budget-error' : undefined}
                className="w-32 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                autoFocus
              />
              {error && (
                <p
                  id="budget-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-600 dark:text-rose-400"
                >
                  {error}
                </p>
              )}
            </div>
            <button
              type="submit"
              aria-label="Save monthly budget"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleCancel}
              aria-label="Cancel editing monthly budget"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        )}
      </div>

      <div className="mt-4">
        <div
          role="progressbar"
          aria-label="Monthly budget usage"
          aria-valuenow={Math.round(clampedPercentage)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${barColorClass}`}
            style={{ width: `${clampedPercentage}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span>
            {remainingBudget >= 0
              ? `${formatCurrency(remainingBudget)} remaining`
              : `${formatCurrency(Math.abs(remainingBudget))} over budget`}
          </span>
          <span>80% warning · 100% limit</span>
        </div>
      </div>

      {categoryBreakdown.length > 0 && (
        <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Spending by Category
          </h3>
          <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {categoryBreakdown.map((item) => (
              <li
                key={item.category}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60"
              >
                <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                  {item.category}
                </span>
                <span className="ml-2 shrink-0 font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(item.total)}{' '}
                  <span className="font-normal text-slate-500 dark:text-slate-400">
                    ({item.percentage.toFixed(0)}%)
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
