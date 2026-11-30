import { useRef } from 'react';
import { ArrowUpFromLine, ArrowDownToLine, SunMedium, Moon } from 'lucide-react';

/**
 * Custom geometric brand mark replacing generic icon-in-a-box AI templates.
 */
function BrandMark() {
  return (
    <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 via-emerald-600/10 to-zinc-900 shadow-inner">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5 text-emerald-500 dark:text-emerald-400"
        aria-hidden="true"
      >
        <path
          d="M4 7.5L12 3L20 7.5L12 12L4 7.5Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M4 12L12 16.5L20 12"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.65"
        />
        <path
          d="M4 16.5L12 21L20 16.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.35"
        />
      </svg>
    </div>
  );
}

export function Header({
  isDark,
  onToggleTheme,
  onImportCsv,
  onExportCsv,
  hasTransactions,
  isFiltered,
}) {
  const fileInputRef = useRef(null);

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

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#09090B]/85">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3.5">
          <BrandMark />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-lg">
                Expense &amp; Budget Tracker
              </h1>
              <span className="hidden rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 sm:inline-block">
                INR
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/80"
          >
            <ArrowUpFromLine className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/80"
          >
            <ArrowDownToLine className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
            <span>{isFiltered ? 'Export Filtered' : 'Export CSV'}</span>
          </button>

          <div className="mx-0.5 h-5 w-px bg-zinc-200 dark:bg-zinc-800" aria-hidden="true" />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-600 transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            {isDark ? (
              <SunMedium className="h-4 w-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-zinc-700" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
