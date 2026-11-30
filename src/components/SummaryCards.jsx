import { formatCurrency } from '../utils/finance.js';

export function SummaryCards({ netBalance, totalIncome, totalExpenses }) {
  const isNegativeBalance = netBalance < 0;
  const savingsRate =
    totalIncome > 0
      ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100)
      : null;

  return (
    <section
      aria-label="Financial summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      {/* Net Balance */}
      <div className="relative overflow-hidden rounded-xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800/90 dark:bg-[#121215]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Net Balance
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              isNegativeBalance
                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isNegativeBalance ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
            />
            {isNegativeBalance
              ? 'Deficit'
              : savingsRate !== null
                ? `${savingsRate}% retained`
                : 'Available'}
          </span>
        </div>
        <p
          className={`mt-3 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl ${
            isNegativeBalance
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-zinc-900 dark:text-zinc-50'
          }`}
        >
          {formatCurrency(netBalance)}
        </p>
      </div>

      {/* Total Income */}
      <div className="relative overflow-hidden rounded-xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800/90 dark:bg-[#121215]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Total Income
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden="true">
              <path
                d="M2.5 8.5L9.5 3.5M9.5 3.5H4.5M9.5 3.5V8.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Inflow
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-emerald-600 tabular-nums dark:text-emerald-400 sm:text-3xl">
          {formatCurrency(totalIncome)}
        </p>
      </div>

      {/* Total Expenses */}
      <div className="relative overflow-hidden rounded-xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800/90 dark:bg-[#121215]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Total Expenses
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
            <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden="true">
              <path
                d="M2.5 3.5L9.5 8.5M9.5 8.5H4.5M9.5 8.5V3.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Outflow
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-rose-600 tabular-nums dark:text-rose-400 sm:text-3xl">
          {formatCurrency(totalExpenses)}
        </p>
      </div>
    </section>
  );
}
