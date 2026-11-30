import { ArrowDownRight, ArrowUpRight, Scale } from 'lucide-react';
import { formatCurrency } from '../utils/finance.js';

/**
 * Displays derived net balance, total income, and total expenses cards.
 *
 * @param {Object} props
 * @param {number} props.netBalance - Total income minus total expenses.
 * @param {number} props.totalIncome - Sum of all income transactions.
 * @param {number} props.totalExpenses - Sum of all expense transactions.
 * @returns {JSX.Element} Summary cards grid.
 */
export function SummaryCards({ netBalance, totalIncome, totalExpenses }) {
  const isNegativeBalance = netBalance < 0;

  return (
    <section
      aria-label="Financial summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Net Balance
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Scale className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p
          className={`mt-2 text-2xl font-bold tracking-tight ${
            isNegativeBalance
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-slate-900 dark:text-slate-100'
          }`}
        >
          {formatCurrency(netBalance)}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Total Income
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
          {formatCurrency(totalIncome)}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Total Expenses
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400">
          {formatCurrency(totalExpenses)}
        </p>
      </div>
    </section>
  );
}
