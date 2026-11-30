import { useMemo, useState } from 'react';
import { Repeat, TrendingUp, Layers } from 'lucide-react';
import { formatCurrency } from '../utils/finance.js';

const PRODUCT_GRADIENTS = [
  {
    bar: 'from-emerald-500 via-teal-400 to-emerald-300',
    glow: 'shadow-[0_0_12px_rgba(16,185,129,0.45)]',
    dot: 'bg-emerald-400',
    badge: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    bar: 'from-sky-500 via-cyan-400 to-sky-300',
    glow: 'shadow-[0_0_12px_rgba(56,189,248,0.45)]',
    dot: 'bg-sky-400',
    badge: 'border-sky-500/25 bg-sky-500/10 text-sky-600 dark:text-sky-400',
  },
  {
    bar: 'from-amber-500 via-yellow-400 to-amber-300',
    glow: 'shadow-[0_0_12px_rgba(245,158,11,0.45)]',
    dot: 'bg-amber-400',
    badge: 'border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
  {
    bar: 'from-violet-500 via-purple-400 to-fuchsia-400',
    glow: 'shadow-[0_0_12px_rgba(167,139,250,0.45)]',
    dot: 'bg-violet-400',
    badge: 'border-violet-500/25 bg-violet-500/10 text-violet-600 dark:text-violet-400',
  },
  {
    bar: 'from-rose-500 via-pink-400 to-rose-300',
    glow: 'shadow-[0_0_12px_rgba(251,113,133,0.45)]',
    dot: 'bg-rose-400',
    badge: 'border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400',
  },
];

/**
 * Normalizes titles like "20L Water Can (x4)" or "Fresh Milk Packets (6L)"
 * into a clean product name so recurring purchases group together automatically.
 */
function normalizeProductName(rawTitle = '') {
  const cleaned = rawTitle
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+x\d+\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || rawTitle.trim() || 'Unnamed Item';
}

function calculateCadenceLabel(dates) {
  if (dates.length <= 1) return 'One-time';
  const timestamps = dates
    .map((d) => new Date(d).getTime())
    .filter((t) => Number.isFinite(t))
    .sort((a, b) => a - b);

  if (timestamps.length <= 1) return `${dates.length}x logged`;

  const spanDays = (timestamps[timestamps.length - 1] - timestamps[0]) / (1000 * 60 * 60 * 24);
  const avgGap = Math.round(spanDays / (timestamps.length - 1));

  if (avgGap <= 1) return 'Daily';
  if (avgGap <= 4) return `Every ~${avgGap}d`;
  if (avgGap <= 8) return 'Weekly';
  if (avgGap <= 16) return 'Bi-weekly';
  return `Every ~${avgGap}d`;
}

export function ProductAnalytics({ transactions, monthlyBudget, totalExpenses }) {
  const [metricMode, setMetricMode] = useState('budget'); // 'budget' | 'expenses'
  const [showAll, setShowAll] = useState(false);

  const productStats = useMemo(() => {
    const expenses = (Array.isArray(transactions) ? transactions : []).filter(
      (tx) => tx.type === 'expense'
    );

    if (expenses.length === 0) return [];

    const groups = new Map();

    for (const tx of expenses) {
      const displayName = normalizeProductName(tx.title);
      const key = displayName.toLowerCase();

      if (!groups.has(key)) {
        groups.set(key, {
          name: displayName,
          category: tx.category,
          count: 0,
          totalSpent: 0,
          dates: [],
        });
      }

      const entry = groups.get(key);
      entry.count += 1;
      entry.totalSpent += Number(tx.amount) || 0;
      if (tx.date) entry.dates.push(tx.date);
    }

    return Array.from(groups.values())
      .map((item) => {
        const budgetShare =
          monthlyBudget > 0 ? (item.totalSpent / monthlyBudget) * 100 : 0;
        const expenseShare =
          totalExpenses > 0 ? (item.totalSpent / totalExpenses) * 100 : 0;
        const avgCost = item.count > 0 ? item.totalSpent / item.count : 0;
        const cadence = calculateCadenceLabel(item.dates);
        const isRegular = item.count >= 2;

        return {
          ...item,
          budgetShare,
          expenseShare,
          avgCost,
          cadence,
          isRegular,
        };
      })
      .sort((a, b) => {
        // Prioritize recurring items & highest budget consumption
        if (b.count !== a.count) return b.count - a.count;
        return b.totalSpent - a.totalSpent;
      });
  }, [transactions, monthlyBudget, totalExpenses]);

  if (productStats.length === 0) return null;

  const visibleProducts = showAll ? productStats : productStats.slice(0, 6);
  const regularCount = productStats.filter((p) => p.isRegular).length;
  const maxBarScale = Math.max(
    ...visibleProducts.map((p) =>
      metricMode === 'budget' ? p.budgetShare : p.expenseShare
    ),
    1
  );

  return (
    <section
      aria-label="Regular product usage and budget impact"
      className="rounded-xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800/90 dark:bg-[#121215]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/80 pb-4 dark:border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Regular Product Consumption
            </h2>
            {regularCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                <Repeat className="h-3 w-3" aria-hidden="true" />
                {regularCount} Recurring
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Tracks frequently purchased items and how much of your{' '}
            <span className="font-medium text-zinc-700 tabular-nums dark:text-zinc-300">
              {formatCurrency(monthlyBudget)}
            </span>{' '}
            monthly budget each product consumes
          </p>
        </div>

        {/* Scale Toggle */}
        <div
          role="group"
          aria-label="Consumption percentage basis"
          className="inline-flex rounded-lg border border-zinc-200/80 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <button
            type="button"
            onClick={() => setMetricMode('budget')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
              metricMode === 'budget'
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-[#18181B] dark:text-emerald-400'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            % of Budget
          </button>
          <button
            type="button"
            onClick={() => setMetricMode('expenses')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
              metricMode === 'expenses'
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-[#18181B] dark:text-emerald-400'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            % of Spend
          </button>
        </div>
      </div>

      {/* Animated Product Consumption Lines */}
      <div className="mt-4 space-y-4">
        {visibleProducts.map((product, idx) => {
          const style = PRODUCT_GRADIENTS[idx % PRODUCT_GRADIENTS.length];
          const pctValue =
            metricMode === 'budget' ? product.budgetShare : product.expenseShare;
          // Normalize line length relative to max item so small percentages remain visually clear, while capped at 100%
          const visualWidth = Math.min(
            Math.max((pctValue / maxBarScale) * 100, 6),
            100
          );

          return (
            <div
              key={product.name}
              className="group rounded-lg border border-zinc-200/60 bg-zinc-50/50 p-3.5 transition hover:border-zinc-300/90 dark:border-zinc-800/70 dark:bg-zinc-900/40 dark:hover:border-zinc-700/80"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`}
                    aria-hidden="true"
                  />
                  <span className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {product.name}
                  </span>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                      product.isRegular
                        ? style.badge
                        : 'border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
                    }`}
                  >
                    {product.count}x · {product.cadence}
                  </span>

                  <span className="hidden text-xs text-zinc-400 sm:inline">
                    ({product.category})
                  </span>
                </div>

                <div className="flex items-center gap-3 text-right tabular-nums">
                  <span className="hidden text-xs text-zinc-500 dark:text-zinc-400 md:inline">
                    avg {formatCurrency(product.avgCost)}/order
                  </span>
                  <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {formatCurrency(product.totalSpent)}
                  </span>
                  <span className="min-w-[54px] rounded-md bg-zinc-200/70 px-2 py-0.5 text-center text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                    {pctValue.toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Color-Animated Line Bar */}
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-zinc-800/90">
                <div
                  style={{ width: `${visualWidth}%` }}
                  className={`relative h-full rounded-full bg-gradient-to-r ${style.bar} ${style.glow} transition-all duration-700 ease-out`}
                >
                  {/* Animated Shimmer Flow */}
                  <span
                    aria-hidden="true"
                    className="animate-flow-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Show More / Less Footer */}
      {productStats.length > 6 && (
        <div className="mt-4 flex items-center justify-between border-t border-zinc-200/70 pt-3 text-xs dark:border-zinc-800/70">
          <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Showing {visibleProducts.length} of {productStats.length} distinct products
          </span>
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex items-center gap-1 font-semibold text-emerald-600 transition hover:text-emerald-500 dark:text-emerald-400"
          >
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showAll ? 'Show Top 6' : `View All ${productStats.length} Products`}</span>
          </button>
        </div>
      )}
    </section>
  );
}
