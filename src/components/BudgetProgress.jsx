import { useState, useEffect } from 'react';
import { Pencil, Check, X, RotateCcw } from 'lucide-react';
import { formatCurrency } from '../utils/finance.js';

const STATUS_META = {
  not_set: {
    label: 'Not Set',
    badgeClass:
      'border-slate-300/60 bg-white/60 text-slate-600 dark:border-slate-700/70 dark:bg-slate-800/60 dark:text-slate-300',
    useCustomBar: false,
    barClass: 'bg-slate-400/70',
  },
  safe: {
    label: 'On Track',
    badgeClass: 'accent-pill border border-white/40 dark:border-white/10',
    useCustomBar: true,
    barClass: '',
  },
  warning: {
    label: 'Near Limit',
    badgeClass:
      'border-amber-500/25 bg-amber-500/15 text-amber-800 dark:text-amber-300',
    useCustomBar: false,
    barClass: 'bg-amber-500',
  },
  exceeded: {
    label: 'Limit Reached',
    badgeClass:
      'border-rose-500/25 bg-rose-500/15 text-rose-700 dark:text-rose-300',
    useCustomBar: false,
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
      className="glass-panel animate-card-enter animate-card-delay-1 rounded-2xl p-5 transition-all duration-300 hover:-translate-y-0.5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Monthly Budget
            </h2>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors duration-200 ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
          </div>

          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {formatCurrency(totalExpenses)}
            </span>{' '}
            spent of{' '}
            <span className="font-semibold text-slate-900 tabular-nums dark:text-slate-100">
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
                className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 transition-all duration-200 hover:border-rose-300 hover:bg-rose-500/10 hover:text-rose-600 active:scale-[0.98] dark:text-slate-300 dark:hover:text-rose-400"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleStartEdit}
              className="accent-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-white transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{monthlyBudget > 0 ? 'Edit Limit' : 'Set Budget'}</span>
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="animate-card-enter flex flex-wrap items-center gap-2"
          >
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
              className="glass-panel w-32 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-900 tabular-nums focus:outline-none dark:text-slate-100"
            />
            <button
              type="submit"
              aria-label="Save monthly budget"
              className="accent-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-white transition active:scale-[0.98]"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save</span>
            </button>
            <button
              type="button"
              onClick={handleCancel}
              aria-label="Cancel editing monthly budget"
              className="glass-panel inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-600 transition active:scale-[0.98] dark:text-slate-300"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cancel</span>
            </button>
          </form>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="animate-card-enter mt-2 text-xs font-medium text-rose-600 dark:text-rose-400"
        >
          {error}
        </p>
      )}

      <div
        role="progressbar"
        aria-valuenow={Math.round(clampedWidth)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Monthly budget usage"
        className="mt-3.5 h-3 w-full overflow-hidden rounded-full bg-white/60 p-0.5 ring-1 ring-inset ring-black/5 dark:bg-slate-900/70 dark:ring-white/10"
      >
        <div
          style={{ width: `${clampedWidth}%` }}
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            meta.useCustomBar ? 'accent-bar' : meta.barClass
          }`}
        />
      </div>

      <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span>
          {monthlyBudget <= 0 ? (
            'Click "Set Budget" to define your monthly spending limit'
          ) : remainingBudget >= 0 ? (
            <>
              <strong className="accent-text font-semibold tabular-nums">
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
        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/50 pt-3.5 dark:border-white/10">
          {categoryBreakdown.map((item) => (
            <span
              key={item.category}
              className="glass-panel animate-card-enter inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] text-slate-800 transition dark:text-slate-200"
            >
              <span className="accent-text font-semibold">{item.category}:</span>
              <span className="tabular-nums">{formatCurrency(item.amount)}</span>
              <span className="text-slate-500 tabular-nums dark:text-slate-400">
                ({item.percentage.toFixed(0)}%)
              </span>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
