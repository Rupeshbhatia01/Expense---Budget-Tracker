import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpFromLine,
  ArrowDownToLine,
  SunMedium,
  Moon,
  LogOut,
  RotateCcw,
  Palette,
  X,
} from 'lucide-react';

function BrandMark() {
  return (
    <div className="group relative flex h-10 w-10 items-center justify-center animate-logo-float">
      <span
        aria-hidden="true"
        style={{ backgroundColor: 'var(--accent-glow)' }}
        className="animate-aura-pulse pointer-events-none absolute inset-0 rounded-xl blur-md"
      />
      <div className="glass-panel relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl transition-transform duration-300 group-hover:scale-105">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="accent-text h-5 w-5"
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
  accent,
  accentPresets = [],
  onSelectAccent,
  onCustomAccent,
  onImportCsv,
  onExportCsv,
  onResetAll,
  canReset,
  hasTransactions,
  isFiltered,
}) {
  const fileInputRef = useRef(null);
  const paletteRef = useRef(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    if (!paletteOpen) return;

    const handleOutsideClick = (event) => {
      if (paletteRef.current && !paletteRef.current.contains(event.target)) {
        setPaletteOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setPaletteOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [paletteOpen]);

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

  const handlePresetClick = (preset) => {
    onSelectAccent?.(preset);
    setPaletteOpen(false);
  };

  return (
    <header className="glass-header sticky top-0 z-20 transition-colors">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3.5">
          <BrandMark />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg">
                Expense &amp; Budget Tracker
              </h1>
              <span className="accent-pill hidden rounded-full border border-white/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider dark:border-white/10 sm:inline-block">
                INR
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Glass ledger, custom colors &amp; monthly limit control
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
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-800 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] dark:text-slate-200"
          >
            <ArrowUpFromLine className="accent-text h-3.5 w-3.5" aria-hidden="true" />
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
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-800 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200"
          >
            <ArrowDownToLine className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <span>{isFiltered ? 'Export Filtered' : 'Export CSV'}</span>
          </button>

          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              disabled={!canReset}
              title="Reset all totals, transactions, and monthly budget to ₹0.00"
              className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-800 transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-500/10 hover:text-rose-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 dark:hover:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
              <span>Reset All</span>
            </button>
          ) : (
            <div className="animate-card-enter flex items-center gap-1.5 rounded-xl border border-rose-300/80 bg-rose-500/15 px-2.5 py-1 backdrop-blur-md dark:border-rose-800/70">
              <span className="text-[11px] font-medium text-rose-700 dark:text-rose-300">
                Reset all to ₹0?
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-lg bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white transition hover:bg-rose-500"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="rounded-lg bg-white/80 px-2 py-0.5 text-[11px] font-medium text-slate-700 transition hover:bg-white dark:bg-slate-900 dark:text-slate-300"
              >
                No
              </button>
            </div>
          )}

          {/* Greedy User Color Picker Popover */}
          <div ref={paletteRef} className="relative">
            <button
              type="button"
              onClick={() => setPaletteOpen((prev) => !prev)}
              aria-expanded={paletteOpen}
              aria-label="Choose custom accent color"
              title={`Theme color: ${accent?.name || 'Custom'}`}
              className="glass-panel inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-slate-700 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 dark:text-slate-200"
            >
              <Palette className="accent-text h-3.5 w-3.5" aria-hidden="true" />
              <span
                style={{ backgroundColor: accent?.primary || '#4f46e5' }}
                className="h-3 w-3 rounded-full ring-2 ring-white/80 dark:ring-slate-900"
              />
            </button>

            {paletteOpen && (
              <div className="glass-panel animate-card-enter absolute right-0 z-30 mt-2 w-60 rounded-2xl p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      Pick Your Color
                    </span>
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      {accent?.name}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPaletteOpen(false)}
                    aria-label="Close color picker"
                    className="rounded-lg p-1 text-slate-500 transition hover:bg-black/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-1.5">
                  {accentPresets.map((preset) => {
                    const active = accent?.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handlePresetClick(preset)}
                        title={preset.name}
                        aria-label={preset.name}
                        style={{ backgroundColor: preset.primary }}
                        className={`h-6 w-6 rounded-full transition-transform duration-200 hover:scale-110 ${
                          active
                            ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-slate-900'
                            : 'opacity-85 hover:opacity-100'
                        }`}
                      />
                    );
                  })}
                </div>

                <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl border border-white/60 bg-white/50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white/80 dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-200">
                  <span>Any Custom Color</span>
                  <input
                    type="color"
                    value={accent?.primary || '#4f46e5'}
                    onChange={(e) => onCustomAccent?.(e.target.value)}
                    onBlur={() => setPaletteOpen(false)}
                    aria-label="Pick any custom hex color"
                    className="h-5 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                </label>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            className="glass-panel inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-700 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 dark:text-slate-200"
          >
            {isDark ? (
              <SunMedium className="h-4 w-4 text-amber-300" aria-hidden="true" />
            ) : (
              <Moon className="accent-text h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {user && (
            <div className="flex items-center gap-2 pl-1">
              <div
                title={user.email}
                className="glass-panel hidden items-center gap-2 rounded-xl px-2.5 py-1 md:flex"
              >
                <span
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                  className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                >
                  {getInitials(user.name)}
                </span>
                <span className="max-w-[110px] truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                  {user.name}
                </span>
              </div>

              <button
                type="button"
                onClick={onSignOut}
                title="Sign out"
                aria-label="Sign out"
                className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-500/10 hover:text-rose-600 dark:text-slate-200 dark:hover:text-rose-400"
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
