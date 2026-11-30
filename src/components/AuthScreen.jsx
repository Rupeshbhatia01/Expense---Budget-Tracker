import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  SunMedium,
  Moon,
  KeyRound,
  Sparkles,
  Palette,
  X,
} from 'lucide-react';

const SHARED_CREDENTIALS = {
  email: 'guest@ledgerflow.app',
  password: 'Guest@1234',
};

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

export function AuthScreen({
  isDark,
  onToggleTheme,
  accent,
  accentPresets = [],
  onSelectAccent,
  onCustomAccent,
  onSignIn,
  onSignUp,
}) {
  const [mode, setMode] = useState('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const paletteRef = useRef(null);
  const isSignUp = mode === 'signup';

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

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handlePresetClick = (preset) => {
    onSelectAccent?.(preset);
    setPaletteOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const res = isSignUp
        ? await onSignUp({ name, email, password })
        : await onSignIn({ email, password });

      if (!res.ok) {
        setError(res.error || 'Authentication failed.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSharedLogin = async () => {
    setError('');
    setIsSubmitting(true);
    try {
      const res = await onSignIn(SHARED_CREDENTIALS);
      if (!res.ok) {
        setError(res.error || 'Unable to sign in with shared account.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden px-4 py-8 text-slate-900 transition-colors dark:text-slate-100 sm:px-6">
      {/* Soft floating glass ambient orbs matching the dashboard */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: 'var(--accent-glow)' }}
        className="animate-aura-pulse pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="animate-aura-pulse pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-500/15"
      />

      {/* Top Glass Header Bar */}
      <div className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <BrandMark />
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Expense &amp; Budget Tracker
            </span>
            <span className="accent-pill hidden rounded-full border border-white/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider dark:border-white/10 sm:inline-block">
              INR
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Synced Theme Color Picker Popover */}
          <div ref={paletteRef} className="relative">
            <button
              type="button"
              onClick={() => setPaletteOpen((prev) => !prev)}
              aria-expanded={paletteOpen}
              aria-label="Choose theme color"
              title={`Theme color: ${accent?.name || 'Custom'}`}
              className="glass-panel inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-slate-700 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 dark:text-slate-200"
            >
              <Palette className="accent-text h-3.5 w-3.5" aria-hidden="true" />
              <span
                style={{ backgroundColor: accent?.primary || '#4f46e5' }}
                className="h-3 w-3 rounded-full ring-2 ring-white dark:ring-slate-900"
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

                <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl border border-white/80 bg-white/70 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-200">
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
            className="glass-panel inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 dark:text-slate-200"
          >
            {isDark ? (
              <SunMedium className="h-4 w-4 text-amber-300" aria-hidden="true" />
            ) : (
              <Moon className="accent-text h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Main Whitish Glass + Neumorphic Card */}
      <div className="relative z-10 mx-auto my-8 w-full max-w-md">
        <div className="glass-panel animate-card-enter rounded-3xl p-6 transition-all duration-300 sm:p-8">
          <div className="mb-6">
            <span className="accent-pill inline-flex items-center gap-1.5 rounded-full border border-white/80 px-3 py-1 text-[11px] font-semibold dark:border-white/10">
              <Sparkles className="h-3 w-3 animate-pulse" aria-hidden="true" />
              Personal Finance Workspace
            </span>
            <h1
              key={mode}
              className="animate-card-enter mt-3 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-2xl"
            >
              {isSignUp ? 'Create your ledger account' : 'Welcome back'}
            </h1>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              {isSignUp
                ? 'Set up a fresh workspace to track expenses, budgets, and CSV reports.'
                : 'Sign in with your account or use the shared general credentials below.'}
            </p>
          </div>

          {/* Recessed Neumorphic Sliding Tabs: Sign In / Sign Up */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="neu-inset relative mb-5 grid grid-cols-2 rounded-2xl p-1.5"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-1.5 top-1.5 w-[calc(50%-6px)] rounded-xl bg-white shadow-md shadow-slate-900/5 transition-transform duration-300 ease-out dark:bg-slate-800 ${
                isSignUp ? 'translate-x-[calc(100%+6px)]' : 'translate-x-0'
              }`}
            />

            <button
              type="button"
              role="tab"
              aria-selected={!isSignUp}
              onClick={() => switchMode('signin')}
              className={`relative z-10 rounded-xl py-2 text-xs font-semibold transition-colors duration-200 ${
                !isSignUp
                  ? 'accent-text'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSignUp}
              onClick={() => switchMode('signup')}
              className={`relative z-10 rounded-xl py-2 text-xs font-semibold transition-colors duration-200 ${
                isSignUp
                  ? 'accent-text'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="animate-card-enter mb-4 rounded-xl border border-rose-300 bg-rose-50/90 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900/80 dark:bg-rose-950/60 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {isSignUp && (
              <div className="animate-card-enter">
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignUp ? 'Min. 6 characters' : 'Enter your password'}
                  className="glass-input w-full rounded-xl py-2.5 pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 transition hover:bg-white/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="accent-btn group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:opacity-60"
            >
              <span
                aria-hidden="true"
                className="animate-flow-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />
              <span className="relative">
                {isSignUp ? 'Create Account' : 'Sign In'}
              </span>
              <ArrowRight
                className="relative h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200/90 dark:bg-slate-700/70" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              or general access
            </span>
            <div className="h-px flex-1 bg-slate-200/90 dark:bg-slate-700/70" />
          </div>

          {/* Soft Neumorphic + Frosted Glass Guest Access Card */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSharedLogin}
            className="glass-panel group flex w-full flex-col items-center justify-center gap-1 rounded-2xl px-4 py-3.5 text-center transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
              <KeyRound
                className="accent-text h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110"
                aria-hidden="true"
              />
              <span>Sign In with Shared General Account</span>
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {SHARED_CREDENTIALS.email} · {SHARED_CREDENTIALS.password}
            </span>
          </button>
        </div>
      </div>

      <p className="relative z-10 text-center text-xs text-slate-500 dark:text-slate-400">
        Starts with a clean ₹0.00 workspace on every new general login.
      </p>
    </div>
  );
}
