import { useState, useEffect } from 'react';
import { Pencil, Check, X, RotateCcw } from 'lucide-react';
import { formatCurrency } from '../utils/finance.js';

const STATUS_META = {
  not_set: {
    label: 'Not Set',
    badgeClass:
      'border-[#D4E6D1] bg-[#F4F7F4] text-[#4A6154] dark:border-[#243B2D] dark:bg-[#172B1F] dark:text-[#9AB5A4]',
    barClass: 'bg-[#9BB5A5]',
  },
  safe: {
    label: 'On Track',
    badgeClass:
      'border-[#B9DFB0] bg-[#EAF5E6] text-[#1B4332] dark:border-[#2B543B] dark:bg-[#183323] dark:text-[#9EE870]',
    barClass: 'bg-[#1B4332] dark:bg-[#9EE870]',
  },
  warning: {
    label: 'Near Limit',
    badgeClass:
      'border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-300',
    barClass: 'bg-amber-500',
  },
  exceeded: {
    label: 'Limit Reached',
    badgeClass:
      'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300',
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
      className="animate-card-enter animate-card-delay-1 rounded-2xl border border-[#DCE7DC] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B9DFB0] hover:shadow-md dark:border-[#1E2E24] dark:bg-[#121C16] dark:hover:border-[#2E6B50]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-[#14261C] dark:text-[#ECF3EE]">
              Monthly Budget
            </h2>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors duration-200 ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
          </div>

          <p className="mt-1 text-xs text-[#4A6154] dark:text-[#8DA897]">
            <span className="font-semibold text-[#14261C] tabular-nums dark:text-[#ECF3EE]">
              {formatCurrency(totalExpenses)}
            </span>{' '}
            spent of{' '}
            <span className="font-semibold text-[#14261C] tabular-nums dark:text-[#ECF3EE]">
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7DC] bg-[#F4F7F4] px-3 py-1.5 text-xs font-medium text-[#4A6154] transition-all duration-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-[#243B2D] dark:bg-[#172B1F] dark:text-[#9AB5A4] dark:hover:border-rose-900/70 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B4332] bg-[#1B4332] px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] dark:border-[#9EE870] dark:bg-[#9EE870] dark:text-[#0B120E] dark:hover:bg-[#89DB56]"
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
              className="w-32 rounded-lg border border-[#B9DFB0] bg-[#F4F7F4] px-2.5 py-1.5 text-xs font-medium text-[#14261C] tabular-nums transition focus:border-[#1B4332] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/30 dark:border-[#2B543B] dark:bg-[#0F1913] dark:text-[#ECF3EE]"
            />
            <button
              type="submit"
              aria-label="Save monthly budget"
              className="inline-flex items-center gap-1 rounded-lg bg-[#1B4332] px-2.5 py-1.5 text-xs font-semibold text-white transition active:scale-[0.98] hover:bg-[#143326] dark:bg-[#9EE870] dark:text-[#0B120E] dark:hover:bg-[#89DB56]"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save</span>
            </button>
            <button
              type="button"
              onClick={handleCancel}
              aria-label="Cancel editing monthly budget"
              className="inline-flex items-center gap-1 rounded-lg border border-[#DCE7DC] bg-[#F4F7F4] px-2.5 py-1.5 text-xs font-medium text-[#4A6154] transition active:scale-[0.98] hover:bg-[#E6EFE6] dark:border-[#243B2D] dark:bg-[#172B1F] dark:text-[#9AB5A4]"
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
        className="mt-3.5 h-3 w-full overflow-hidden rounded-full bg-[#EAF5E6] dark:bg-[#172B1F]"
      >
        <div
          style={{ width: `${clampedWidth}%` }}
          className={`h-full rounded-full transition-all duration-500 ease-out ${meta.barClass}`}
        />
      </div>

      <div className="mt-2 flex items-center justify-between text-xs text-[#4A6154] dark:text-[#8DA897]">
        <span>
          {monthlyBudget <= 0 ? (
            'Click "Set Budget" to define your monthly spending limit'
          ) : remainingBudget >= 0 ? (
            <>
              <strong className="font-semibold text-[#1B4332] tabular-nums dark:text-[#9EE870]">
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
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#DCE7DC] pt-3.5 dark:border-[#1E2E24]">
          {categoryBreakdown.map((item) => (
            <span
              key={item.category}
              className="animate-card-enter inline-flex items-center gap-1.5 rounded-lg border border-[#D4E6D1] bg-[#F4F7F4] px-2.5 py-1 text-[11px] text-[#14261C] transition hover:border-[#B9DFB0] dark:border-[#243B2D] dark:bg-[#172B1F] dark:text-[#DCEAE1]"
            >
              <span className="font-medium text-[#1B4332] dark:text-[#9EE870]">
                {item.category}:
              </span>
              <span className="tabular-nums">{formatCurrency(item.amount)}</span>
              <span className="text-[#5C7365] tabular-nums dark:text-[#7D9687]">
                ({item.percentage.toFixed(0)}%)
              </span>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
