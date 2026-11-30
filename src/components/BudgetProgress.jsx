import { useState, useEffect } from 'react';
import { Pencil, Check, X, RotateCcw } from 'lucide-react';
import { formatCurrency } from '../utils/finance.js';

const STATUS_META = {
  not_set: {
    label: 'Not Set',
    badgeClass:
      'border-zinc-300/80 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
    barClass: 'bg-zinc-400',
  },
  safe: {
    label: 'On Track',
    badgeClass:
      'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    barClass: 'bg-emerald-500',
  },
  warning: {
    label: 'Near Limit',
    badgeClass:
      'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400',
    barClass: 'bg-amber-500',
  },
  exceeded: {
    label: 'Limit Reached',
    badgeClass:
      'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-400',
    barClass: 'bg-rose-500',
  },
};

export function BudgetProgress({
  monthlyBudget,
  totalExpenses,
  remainingBudget,
  budgetPercentage,
  budgetStatus,
  categoryBreakdown = [],
  onUpdateBudget,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftBudget, setDraftBudget] = useState(
    monthlyBudget > 0 ? String(monthlyBudget) : ''
  );
  const [error, setError] = useState('');

  useEffect(() => {
    setDraftBudget(monthlyBudget > 0 ? String(monthlyBudget) : '');
    setError('');
  }, [monthlyBudget]);

  const meta = STATUS_META[budgetStatus] || STATUS_META.not_set;
  const clampedWidth =
    monthlyBudget > 0 ? Math.min(Math.max(budgetPercentage, 0), 100) : 0;

  const handleStartEdit = () => {
    setDraftBudget(monthlyBudget > 0 ? String(monthlyBudget) : '');
    setError('');
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
    setDraftBudget(monthlyBudget > 0 ? String(monthlyBudget) : '');
  };

  const handleSave = (e) => {
    e.preventDefault();
    const parsed = Number(draftBudget);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setError('Please enter a valid monthly budget (₹0 or greater).');
      return;
    }
    onUpdateBudget(parsed);
    setIsEditing(false);
    setError('');
  };

  const handleResetBudget = () => {
    onUpdateBudget(0);
    setIsEditing(false);
    setError('');
  };

  return (
    <section
      aria-label="Monthly budget progress"
      className="rounded-xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800/90 dark:bg-[#121215]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Monthly Budget
            </h2>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
          </div>

          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {formatCurrency(totalExpenses)}
            </span>{' '}
            spent of{' '}
            <span className="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {formatCurrency(monthlyBudget)}
            </span>{' '}
            ({budgetPercentage.toFixed(1)}%)
          </p>
        </div>

        {!isEditing ? (
          <div className="flex items-center gap-2">
            {monthlyBudget > 0 && (
              <button
                type="button"
                onClick={handleResetBudget}
                title="Reset monthly budget to ₹0.00"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-rose-900/70 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
            >
              <Pencil className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>{monthlyBudget > 0 ? 'Edit Limit' : 'Set Budget'}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="flex flex-wrap items-center gap-2">
            <label htmlFor="monthly-budget-input" className="sr-only">
              Monthly budget limit in INR
            </label>
            <input
              id="monthly-budget-input"
              type="number"
              step="0.01"
              min="0"
              autoFocus
              value={draftBudget}
              onChange={(e) => setDraftBudget(e.target.value)}
              placeholder="e.g. 5000"
              className="w-32 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-900 tabular-nums focus:border-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <button
              type="submit"
              aria-label="Save monthly budget"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save</span>
            </button>
            <button
              type="button"
              onClick={handleCancel}
              aria-label="Cancel editing monthly budget"
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cancel</span>
            </button>
          </form>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}

      <div
        role="progressbar"
        aria-valuenow={Math.round(clampedWidth)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Monthly budget usage"
        className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800/90"
      >
        <div
          style={{ width: `${clampedWidth}%` }}
          className={`h-full rounded-full transition-all duration-300 ${meta.barClass}`}
        />
      </div>

      <div className="mt-2 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span>
          {monthlyBudget <= 0 ? (
            'Click "Set Budget" to define your monthly spending limit'
          ) : remainingBudget >= 0 ? (
            <>
              <strong className="font-medium text-zinc-700 tabular-nums dark:text-zinc-300">
                {formatCurrency(remainingBudget)}
              </strong>{' '}
              remaining
            </>
          ) : (
            <span className="font-medium text-rose-600 tabular-nums dark:text-rose-400">
              Over budget by {formatCurrency(Math.abs(remainingBudget))}
            </span>
          )}
        </span>
        <span>80% warning · 100% limit</span>
      </div>

      {categoryBreakdown.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-zinc-200/70 pt-3.5 dark:border-zinc-800/80">
          {categoryBreakdown.map((item) => (
            <span
              key={item.category}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200/80 bg-zinc-50/80 px-2.5 py-1 text-[11px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300"
            >
              <span className="font-medium">{item.category}:</span>
              <span className="tabular-nums">{formatCurrency(item.amount)}</span>
              <span className="text-zinc-400 tabular-nums">
                ({item.percentage.toFixed(0)}%)
              </span>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
