import { useState, useEffect } from 'react';
import { Pencil, Check, X } from 'lucide-react';
import { formatCurrency } from '../utils/finance.js';
import { validateBudgetInput } from '../utils/validation.js';

const CHART_PALETTE = [
  { hex: '#10B981', bg: 'bg-emerald-500', text: 'text-emerald-400' },
  { hex: '#38BDF8', bg: 'bg-sky-400', text: 'text-sky-400' },
  { hex: '#F59E0B', bg: 'bg-amber-500', text: 'text-amber-400' },
  { hex: '#A78BFA', bg: 'bg-violet-400', text: 'text-violet-400' },
  { hex: '#FB7185', bg: 'bg-rose-400', text: 'text-rose-400' },
  { hex: '#2DD4BF', bg: 'bg-teal-400', text: 'text-teal-400' },
];

function CategoryDonutChart({ categoryBreakdown, totalExpenses }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const size = 148;
  const strokeWidth = 18;
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercent = 0;
  const activeItem =
    hoveredIndex !== null ? categoryBreakdown[hoveredIndex] : null;

  return (
    <div className="relative flex shrink-0 items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 transform"
        role="img"
        aria-label="Spending breakdown donut chart"
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-zinc-100 dark:text-zinc-800/90"
        />
        {categoryBreakdown.map((item, idx) => {
          const color = CHART_PALETTE[idx % CHART_PALETTE.length];
          const slicePercent = Math.max(item.percentage, 0);
          const strokeDasharray = `${(slicePercent / 100) * circumference} ${circumference}`;
          const strokeDashoffset = -((accumulatedPercent / 100) * circumference);
          accumulatedPercent += slicePercent;
          const isHovered = hoveredIndex === idx;

          return (
            <circle
              key={item.category}
              cx={center}
              cy={center}
              r={radius}
              fill="transparent"
              stroke={color.hex}
              strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="butt"
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="cursor-pointer transition-all duration-200"
            />
          );
        })}
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
        <span className="max-w-[84px] truncate text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          {activeItem ? activeItem.category : 'Total Spent'}
        </span>
        <span className="mt-0.5 text-xs font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
          {activeItem
            ? `${activeItem.percentage.toFixed(0)}%`
            : formatCurrency(totalExpenses)}
        </span>
      </div>
    </div>
  );
}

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

  const statusBadgeClass =
    budgetStatus === 'danger'
      ? 'border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400'
      : budgetStatus === 'warning'
        ? 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400'
        : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';

  const statusLabel =
    budgetStatus === 'danger'
      ? 'Limit Reached'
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
      className="rounded-xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800/90 dark:bg-[#121215]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Monthly Budget
            </h2>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass}`}
            >
              {statusLabel}
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-500 tabular-nums dark:text-zinc-400">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              {formatCurrency(totalExpenses)}
            </span>{' '}
            spent of{' '}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {formatCurrency(monthlyBudget)}
            </span>{' '}
            ({budgetPercentage.toFixed(1)}%)
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Pencil className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
            <span>Edit Limit</span>
          </button>
        ) : (
          <form onSubmit={handleSave} className="flex flex-wrap items-start gap-2" noValidate>
            <div>
              <label htmlFor="monthly-budget-input" className="sr-only">
                Monthly budget limit in INR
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
                className="w-32 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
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
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleCancel}
              aria-label="Cancel editing monthly budget"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        )}
      </div>

      {/* Multi-Segment Budget Progress Bar */}
      <div className="mt-4">
        <div
          role="progressbar"
          aria-label="Monthly budget usage"
          aria-valuenow={Math.round(clampedPercentage)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800/90"
        >
          {categoryBreakdown.length > 0 && monthlyBudget > 0 ? (
            categoryBreakdown.map((item, idx) => {
              const color = CHART_PALETTE[idx % CHART_PALETTE.length];
              const widthPct = Math.min((item.total / monthlyBudget) * 100, 100);
              return (
                <div
                  key={item.category}
                  style={{ width: `${widthPct}%` }}
                  title={`${item.category}: ${formatCurrency(item.total)}`}
                  className={`h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full ${color.bg}`}
                />
              );
            })
          ) : (
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${clampedPercentage}%` }}
            />
          )}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
          <span>
            {remainingBudget >= 0
              ? `${formatCurrency(remainingBudget)} remaining`
              : `${formatCurrency(Math.abs(remainingBudget))} over budget`}
          </span>
          <span>80% warning · 100% limit</span>
        </div>
      </div>

      {/* Visual Category Analytics (Donut Chart + Breakdown Cards) */}
      {categoryBreakdown.length > 0 && (
        <div className="mt-5 border-t border-zinc-200/80 pt-5 dark:border-zinc-800/80">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Spending Analytics by Category
          </h3>

          <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <CategoryDonutChart
              categoryBreakdown={categoryBreakdown}
              totalExpenses={totalExpenses}
            />

            <ul className="grid w-full flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2">
              {categoryBreakdown.map((item, idx) => {
                const color = CHART_PALETTE[idx % CHART_PALETTE.length];
                return (
                  <li
                    key={item.category}
                    className="flex items-center justify-between rounded-lg border border-zinc-200/70 bg-zinc-50/70 px-3.5 py-2.5 text-xs dark:border-zinc-800/80 dark:bg-zinc-900/60"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${color.bg}`}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium text-zinc-700 dark:text-zinc-200">
                        {item.category}
                      </span>
                    </div>
                    <div className="ml-3 shrink-0 text-right tabular-nums">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(item.total)}
                      </span>
                      <span className="ml-1.5 rounded bg-zinc-200/70 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                        {item.percentage.toFixed(0)}%
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
