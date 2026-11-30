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
      {/* 1. NET BALANCE — Deep Forest Hero Card with Animated Shimmer */}
      <div className="group relative overflow-hidden rounded-2xl border border-[#285E47] bg-gradient-to-br from-[#1B4332] via-[#22523D] to-[#122C21] p-5 text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-[#2E6B50] dark:from-[#163829] dark:via-[#1E4A37] dark:to-[#0E2219]">
        {/* Animated soft ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#9EE870]/20 blur-2xl transition-transform duration-500 group-hover:scale-125"
        />
        {/* Subtle animated light sweep */}
        <div
          aria-hidden="true"
          className="animate-flow-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
        />

        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#9EE870]/20 text-[#9EE870]">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B9DFB0]">
              Net Balance
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              isNegativeBalance
                ? 'bg-rose-500/20 text-rose-200'
                : 'bg-[#9EE870]/20 text-[#9EE870]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isNegativeBalance ? 'bg-rose-400' : 'animate-pulse bg-[#9EE870]'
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

        <p className="relative mt-1.5 text-[11px] text-[#A8C9B5]">
          {totalIncome > 0
            ? 'Live balance after recorded expenses'
            : 'Add income or expenses to track balance'}
        </p>
      </div>

      {/* 2. TOTAL INCOME — Animated Soft Mint-Lime Card */}
      <div className="group relative overflow-hidden rounded-2xl border border-[#C6E5BE] bg-gradient-to-br from-[#F2FAF0] via-[#E5F5E1] to-[#D6EED0] p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-[#244732] dark:from-[#13261B] dark:via-[#173022] dark:to-[#102117]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-[#9EE870]/35 blur-xl transition-transform duration-500 group-hover:scale-125 dark:bg-[#9EE870]/15"
        />

        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1B4332]/10 text-[#1B4332] dark:bg-[#9EE870]/15 dark:text-[#9EE870]">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2D5A42] dark:text-[#9AB5A4]">
              Total Income
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-[#B2DCAA] bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B4332] dark:border-[#2B543B] dark:bg-[#1B3827] dark:text-[#9EE870]">
            ↗ Inflow
          </span>
        </div>

        <p className="relative mt-4 text-2xl font-bold tracking-tight text-[#14532D] tabular-nums sm:text-[28px] dark:text-[#9EE870]">
          {formatCurrency(totalIncome)}
        </p>

        <p className="relative mt-1.5 text-[11px] text-[#3E6B52] dark:text-[#7F9E8B]">
          Total credited salary, freelance &amp; inflows
        </p>
      </div>

      {/* 3. TOTAL EXPENSES — Animated Warm Coral-Sage Card */}
      <div className="group relative overflow-hidden rounded-2xl border border-[#F2D2D5] bg-gradient-to-br from-[#FFF9F9] via-[#FDF1F2] to-[#FCE6E8] p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-[#3D2226] dark:from-[#1D1315] dark:via-[#241619] dark:to-[#191012]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-rose-400/20 blur-xl transition-transform duration-500 group-hover:scale-125 dark:bg-rose-500/15"
        />

        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-900/75 dark:text-rose-200/80">
              Total Expenses
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300">
            ↘ Outflow
          </span>
        </div>

        <p className="relative mt-4 text-2xl font-bold tracking-tight text-rose-600 tabular-nums sm:text-[28px] dark:text-rose-400">
          {formatCurrency(totalExpenses)}
        </p>

        <p className="relative mt-1.5 text-[11px] text-rose-900/60 dark:text-rose-300/60">
          Total spent across all categories
        </p>
      </div>
    </section>
  );
}
