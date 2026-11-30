import { useRef, useState } from 'react';
import {
  ArrowUpFromLine,
  ArrowDownToLine,
  SunMedium,
  Moon,
  LogOut,
  RotateCcw,
} from 'lucide-react';

function BrandMark() {
  return (
    <div className="group relative flex h-10 w-10 items-center justify-center animate-logo-float">
      {/* Soft glowing sage/lime aura behind the icon */}
      <span
        aria-hidden="true"
        className="animate-aura-pulse pointer-events-none absolute inset-0 rounded-xl bg-[#9EE870]/45 blur-md dark:bg-[#9EE870]/25"
      />

      {/* Rounded square container matching the app symbol */}
      <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-[#B9DFB0] bg-gradient-to-br from-[#EAF5E6] via-white to-[#DCE7DC] shadow-sm transition-transform duration-300 group-hover:scale-105 dark:border-[#2B543B] dark:from-[#183323] dark:via-[#121C16] dark:to-[#0F1913]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5 text-[#1B4332] dark:text-[#9EE870]"
          aria-hidden="true"
        >
          <rect
            x="3.5"
            y="3.5"
            width="17"
            height="17"
            rx="4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeOpacity="0.45"
          />
          <path
            d="M7 14.5L10.5 11L13 13.5L17 8.5M14 8.5H17V11.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-trend-glint"
          />
        </svg>
      </div>
    </div>
  );
}

function getInitials(name = 'U') {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function Header({
  user,
  onSignOut,
  isDark,
  onToggleTheme,
  onImportCsv,
  onExportCsv,
  onResetAll,
  canReset,
  hasTransactions,
  isFiltered,
}) {
  const fileInputRef = useRef(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onImportCsv(text);
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmReset = () => {
    onResetAll?.();
    setConfirmingReset(false);
  };

  return (
    <header className="sticky top-0 z-20 border-b border-[#DCE7DC] bg-white/85 backdrop-blur-md dark:border-[#1E2E24] dark:bg-[#0B120E]/85">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3.5">
          <BrandMark />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-[#14261C] dark:text-[#ECF3EE] sm:text-lg">
                Expense &amp; Budget Tracker
              </h1>
              <span className="hidden rounded-full border border-[#B9DFB0] bg-[#EAF5E6] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#1B4332] dark:border-[#2B543B] dark:bg-[#183323] dark:text-[#9EE870] sm:inline-block">
                INR
              </span>
            </div>
            <p className="text-xs text-[#4A6154] dark:text-[#8DA897]">
              Cashflow ledger, category analytics &amp; monthly limit control
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            aria-label="Choose CSV file to import"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7DC] bg-[#F4F7F4] px-3 py-1.5 text-xs font-medium text-[#14261C] transition hover:border-[#B9DFB0] hover:bg-[#EAF5E6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] dark:border-[#243B2D] dark:bg-[#172B1F] dark:text-[#DCEAE1] dark:hover:border-[#2B543B] dark:hover:bg-[#1E3628]"
          >
            <ArrowUpFromLine className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#9EE870]" aria-hidden="true" />
            <span>Import CSV</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={!hasTransactions}
            aria-label={
              isFiltered
                ? 'Export filtered transactions to CSV'
                : 'Export all transactions to CSV'
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7DC] bg-[#F4F7F4] px-3 py-1.5 text-xs font-medium text-[#14261C] transition hover:border-[#B9DFB0] hover:bg-[#EAF5E6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#243B2D] dark:bg-[#172B1F] dark:text-[#DCEAE1] dark:hover:border-[#2B543B] dark:hover:bg-[#1E3628]"
          >
            <ArrowDownToLine className="h-3.5 w-3.5 text-[#4A6154] dark:text-[#8DA897]" aria-hidden="true" />
            <span>{isFiltered ? 'Export Filtered' : 'Export CSV'}</span>
          </button>

          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              disabled={!canReset}
              title="Reset all totals, transactions, and monthly budget to ₹0.00"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7DC] bg-[#F4F7F4] px-3 py-1.5 text-xs font-medium text-[#14261C] transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#243B2D] dark:bg-[#172B1F] dark:text-[#DCEAE1] dark:hover:border-rose-900/70 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
              <span>Reset All</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-2 py-1 dark:border-rose-900/80 dark:bg-rose-950/60">
              <span className="text-[11px] font-medium text-rose-700 dark:text-rose-300">
                Reset all to ₹0?
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white transition hover:bg-rose-500"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700 transition hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-300"
              >
                No
              </button>
            </div>
          )}

          <div className="mx-0.5 h-5 w-px bg-[#DCE7DC] dark:bg-[#1E2E24]" aria-hidden="true" />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE7DC] bg-[#F4F7F4] text-[#4A6154] transition hover:bg-[#EAF5E6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] dark:border-[#243B2D] dark:bg-[#172B1F] dark:text-[#9AB5A4] dark:hover:bg-[#1E3628]"
          >
            {isDark ? (
              <SunMedium className="h-4 w-4 text-[#9EE870]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#1B4332]" aria-hidden="true" />
            )}
          </button>

          {user && (
            <div className="flex items-center gap-2 pl-1">
              <div
                title={user.email}
                className="hidden items-center gap-2 rounded-lg border border-[#DCE7DC] bg-[#F4F7F4] px-2.5 py-1 dark:border-[#243B2D] dark:bg-[#172B1F] md:flex"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1B4332] text-[10px] font-bold text-[#9EE870] dark:bg-[#9EE870] dark:text-[#0B120E]">
                  {getInitials(user.name)}
                </span>
                <span className="max-w-[110px] truncate text-xs font-medium text-[#14261C] dark:text-[#DCEAE1]">
                  {user.name}
                </span>
              </div>

              <button
                type="button"
                onClick={onSignOut}
                title="Sign out"
                aria-label="Sign out"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7DC] bg-[#F4F7F4] px-2.5 py-1.5 text-xs font-medium text-[#4A6154] transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-[#243B2D] dark:bg-[#172B1F] dark:text-[#9AB5A4] dark:hover:border-rose-900/70 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
