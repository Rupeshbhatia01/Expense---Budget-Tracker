import { useRef } from 'react';
import { Download, Moon, Sun, Upload, Wallet } from 'lucide-react';

/**
 * Application header with branding, CSV import/export actions, and dark mode toggle.
 *
 * @param {Object} props
 * @param {boolean} props.isDark - Whether dark mode is currently active.
 * @param {() => void} props.onToggleTheme - Callback to toggle light/dark theme.
 * @param {(csvText: string) => void} props.onImportCsv - Callback invoked with raw CSV file contents.
 * @param {() => void} props.onExportCsv - Callback to export visible/filtered transactions as CSV.
 * @param {boolean} props.hasTransactions - Whether there are transactions available to export.
 * @param {boolean} props.isFiltered - Whether filters are currently active.
 * @returns {JSX.Element} Header element.
 */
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
    <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm dark:bg-indigo-500">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-xl">
              Expense &amp; Budget Tracker
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              Track income, control monthly spending, and export reports
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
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
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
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
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{isFiltered ? 'Export Filtered CSV' : 'Export CSV'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
          >
            {isDark ? (
              <Sun className="h-5 w-5 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5 text-slate-700" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
