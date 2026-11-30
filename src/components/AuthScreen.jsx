import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, SunMedium, Moon, KeyRound } from 'lucide-react';

const SHARED_CREDENTIALS = {
  email: 'guest@ledgerflow.app',
  password: 'Guest@1234',
};

export function AuthScreen({ isDark, onToggleTheme, onSignIn, onSignUp }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSignUp = mode === 'signup';

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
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
        setError(
          res.error ||
            'Shared account not initialized yet. Please sign up with guest@ledgerflow.app once.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-[#FAFAFA] px-4 py-8 text-zinc-900 transition-colors dark:bg-[#09090B] dark:text-zinc-100 sm:px-6">
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 via-emerald-600/10 to-zinc-950">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5 text-emerald-500 dark:text-emerald-400"
              aria-hidden="true"
            >
              <rect
                x="3.5"
                y="4.5"
                width="17"
                height="15"
                rx="3.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeOpacity="0.35"
              />
              <path
                d="M7 14.5L10.5 11L13 13.5L17 8.5M14 8.5H17V11.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Expense &amp; Budget Tracker
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          {isDark ? (
            <SunMedium className="h-4 w-4 text-amber-400" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-zinc-700" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Center Auth Card */}
      <div className="mx-auto my-8 w-full max-w-md">
        <div className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-xl dark:border-zinc-800/90 dark:bg-[#121215] sm:p-8">
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
              Personal Finance Workspace
            </span>
            <h1 className="mt-3 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
              {isSignUp ? 'Create your ledger account' : 'Welcome back'}
            </h1>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm">
              {isSignUp
                ? 'Set up a private workspace to track expenses, budgets, and CSV reports.'
                : 'Sign in with your account or use the shared general credentials below.'}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-zinc-200/80 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`rounded-md py-1.5 text-xs font-semibold transition ${
                !isSignUp
                  ? 'bg-white text-zinc-900 shadow-sm dark:bg-[#18181B] dark:text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`rounded-md py-1.5 text-xs font-semibold transition ${
                isSignUp
                  ? 'bg-white text-zinc-900 shadow-sm dark:bg-[#18181B] dark:text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900/80 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {isSignUp && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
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
                  className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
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
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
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
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50/70 py-2 pl-3 pr-10 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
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
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-60"
            >
              <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              or general access
            </span>
            <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSharedLogin}
            className="flex w-full flex-col items-center justify-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-left transition hover:border-emerald-500/40 hover:bg-emerald-500/5 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-500/40"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              <KeyRound className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              <span>Sign In with Shared General Account</span>
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {SHARED_CREDENTIALS.email} · {SHARED_CREDENTIALS.password}
            </span>
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-zinc-500 dark:text-zinc-500">
        Synced securely with the central ledger database.
      </p>
    </div>
  );
}
