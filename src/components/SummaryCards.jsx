import { Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatCurrency } from '../utils/finance.js';

export function SummaryCards({
  netBalance = 0,
  totalIncome = 0,
  totalExpenses = 0,
}) {
  const isNegativeBalance = netBalance < 0;
  const retentionRate =
    totalIncome > 0
      ? Math.max(0, Math.round(((totalIncome - totalExpenses) / totalIncome) * 100))
      : 0;

  return (
    <section
      aria-label="Financial summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      {/* 1. NET BALANCE — Frosted Accent Glass Hero Card */}
      <div
        style={{
          background: `linear-gradient(135deg, var(--accent-primary), #0f172a)`,
          boxShadow: `0 16px 34px -10px var(--accent-glow)`,
        }}
        className="animate-card-enter group relative overflow-hidden rounded-2xl border border-white/25 p-5 text-white transition-all duration-300 hover:-translate-y-1"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/20 blur-2xl transition-transform duration-500 group-hover:scale-125"
        />
        <div
          aria-hidden="true"
          className="animate-flow-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent"
        />

        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 text-white backdrop-blur-sm">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-white/85">
              Net Balance
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm ${
              isNegativeBalance
                ? 'bg-rose-500/30 text-rose-100'
                : 'bg-white/20 text-white'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isNegativeBalance ? 'bg-rose-300' : 'animate-pulse bg-cyan-200'
              }`}
            />
            {isNegativeBalance
              ? 'Deficit'
              : totalIncome > 0
                ? `${retentionRate}% retained`
                : 'Available'}
          </span>
        </div>

        <p
          className={`relative mt-4 text-2xl font-bold tracking-tight tabular-nums sm:text-[28px] ${
            isNegativeBalance ? 'text-rose-200' : 'text-white'
          }`}
        >
          {formatCurrency(netBalance)}
        </p>

        <p className="relative mt-1.5 text-[11px] text-white/75">
          {totalIncome > 0
            ? 'Live balance after recorded expenses'
            : 'Add income or expenses to track balance'}
        </p>
      </div>

      {/* 2. TOTAL INCOME — Frosted Cyan-Indigo Glass Card */}
      <div className="glass-panel animate-card-enter animate-card-delay-1 group relative overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-cyan-400/25 blur-xl transition-transform duration-500 group-hover:scale-125 dark:bg-cyan-400/15"
        />

        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-700 dark:text-cyan-300">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Total Income
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
            ↗ Inflow
          </span>
        </div>

        <p className="relative mt-4 text-2xl font-bold tracking-tight text-cyan-700 tabular-nums sm:text-[28px] dark:text-cyan-300">
          {formatCurrency(totalIncome)}
        </p>

        <p className="relative mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          Total credited salary, freelance &amp; inflows
        </p>
      </div>

      {/* 3. TOTAL EXPENSES — Frosted Rose-Violet Glass Card */}
      <div className="glass-panel animate-card-enter animate-card-delay-2 group relative overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-rose-400/25 blur-xl transition-transform duration-500 group-hover:scale-125 dark:bg-rose-500/15"
        />

        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400">
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Total Expenses
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/20 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
            ↘ Outflow
          </span>
        </div>

        <p className="relative mt-4 text-2xl font-bold tracking-tight text-rose-600 tabular-nums sm:text-[28px] dark:text-rose-400">
          {formatCurrency(totalExpenses)}
        </p>

        <p className="relative mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          Total spent across all categories
        </p>
      </div>
    </section>
  );
}
