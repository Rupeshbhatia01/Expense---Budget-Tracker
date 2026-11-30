import { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  SunMedium,
  Moon,
  KeyRound,
  Sparkles,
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
        className="animate-aura-pulse pointer-events-none absolute inset-0 rounded-xl bg-[#9EE870]/45 blur-md dark:bg-[#9EE870]/25"
      />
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

export function AuthScreen({ isDark, onToggleTheme, onSignIn, onSignUp }) {
  const [mode, setMode] = useState('signin');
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
        setError(res.error || 'Unable to sign in with shared account.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#F4F7F4] px-4 py-8 text-[#14261C] transition-colors dark:bg-[#0B120E] dark:text-[#ECF3EE] sm:px-6">
      {/* Ambient floating sage/lime glow orbs */}
      <div
        aria-hidden="true"
        className="animate-aura-pulse pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#9EE870]/25 blur-3xl dark:bg-[#1B4332]/35"
      />
      <div
        aria-hidden="true"
        className="animate-aura-pulse pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#B9DFB0]/30 blur-3xl dark:bg-[#245741]/30"
      />

      {/* Top Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <BrandMark />
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold tracking-tight text-[#14261C] dark:text-[#ECF3EE]">
              Expense &amp; Budget Tracker
            </span>
            <span className="hidden rounded-full border border-[#B9DFB0] bg-[#EAF5E6] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#1B4332] dark:border-[#2B543B] dark:bg-[#183323] dark:text-[#9EE870] sm:inline-block">
              INR
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE7DC] bg-white/90 text-[#4A6154] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B9DFB0] hover:bg-[#EAF5E6] active:scale-95 dark:border-[#243B2D] dark:bg-[#121C16] dark:text-[#9AB5A4] dark:hover:border-[#2E6B50] dark:hover:bg-[#172B1F]"
        >
          {isDark ? (
            <SunMedium className="h-4 w-4 text-[#9EE870]" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-[#1B4332]" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Main Auth Card */}
      <div className="relative z-10 mx-auto my-8 w-full max-w-md">
        <div className="animate-card-enter rounded-3xl border border-[#DCE7DC] bg-white/95 p-6 shadow-xl shadow-[#1B4332]/[0.04] backdrop-blur-sm transition-all duration-300 hover:border-[#B9DFB0] dark:border-[#1E2E24] dark:bg-[#121C16]/95 dark:shadow-black/40 dark:hover:border-[#2E6B50] sm:p-8">
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B9DFB0] bg-[#EAF5E6] px-3 py-1 text-[11px] font-semibold text-[#1B4332] dark:border-[#2B543B] dark:bg-[#183323] dark:text-[#9EE870]">
              <Sparkles className="h-3 w-3 animate-pulse" aria-hidden="true" />
              Personal Finance Workspace
            </span>
            <h1
              key={mode}
              className="animate-card-enter mt-3 text-xl font-bold tracking-tight text-[#14261C] dark:text-[#ECF3EE] sm:text-2xl"
            >
              {isSignUp ? 'Create your ledger account' : 'Welcome back'}
            </h1>
            <p className="mt-1 text-xs text-[#4A6154] dark:text-[#8DA897] sm:text-sm">
              {isSignUp
                ? 'Set up a fresh workspace to track expenses, budgets, and CSV reports.'
                : 'Sign in with your account or use the shared general credentials below.'}
            </p>
          </div>

          {/* Animated Sliding Pill Tabs: Sign In / Sign Up */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="relative mb-5 grid grid-cols-2 rounded-xl border border-[#DCE7DC] bg-[#F4F7F4] p-1 dark:border-[#243B2D] dark:bg-[#0F1913]"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm ring-1 ring-black/5 transition-transform duration-300 ease-out dark:bg-[#183323] dark:ring-[#2E6B50]/60 ${
                isSignUp ? 'translate-x-[calc(100%+4px)]' : 'translate-x-0'
              }`}
            />

            <button
              type="button"
              role="tab"
              aria-selected={!isSignUp}
              onClick={() => switchMode('signin')}
              className={`relative z-10 rounded-lg py-2 text-xs font-semibold transition-colors duration-200 ${
                !isSignUp
                  ? 'text-[#1B4332] dark:text-[#9EE870]'
                  : 'text-[#5C7365] hover:text-[#14261C] dark:text-[#7D9687] dark:hover:text-[#ECF3EE]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSignUp}
              onClick={() => switchMode('signup')}
              className={`relative z-10 rounded-lg py-2 text-xs font-semibold transition-colors duration-200 ${
                isSignUp
                  ? 'text-[#1B4332] dark:text-[#9EE870]'
                  : 'text-[#5C7365] hover:text-[#14261C] dark:text-[#7D9687] dark:hover:text-[#ECF3EE]'
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="animate-card-enter mb-4 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900/80 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {isSignUp && (
              <div className="animate-card-enter">
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-[#14261C] dark:text-[#DCEAE1]"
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
                  className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F4F7F4]/70 px-3 py-2.5 text-sm text-[#14261C] placeholder:text-[#7D9687] transition-all duration-200 hover:border-[#B9DFB0] focus:border-[#1B4332] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/25 dark:border-[#243B2D] dark:bg-[#0F1913] dark:text-[#ECF3EE] dark:placeholder:text-[#5C7365] dark:hover:border-[#2E6B50] dark:focus:border-[#9EE870]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-[#14261C] dark:text-[#DCEAE1]"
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
                className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F4F7F4]/70 px-3 py-2.5 text-sm text-[#14261C] placeholder:text-[#7D9687] transition-all duration-200 hover:border-[#B9DFB0] focus:border-[#1B4332] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/25 dark:border-[#243B2D] dark:bg-[#0F1913] dark:text-[#ECF3EE] dark:placeholder:text-[#5C7365] dark:hover:border-[#2E6B50] dark:focus:border-[#9EE870]"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-[#14261C] dark:text-[#DCEAE1]"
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
                  className="w-full rounded-xl border border-[#DCE7DC] bg-[#F4F7F4]/70 py-2.5 pl-3 pr-10 text-sm text-[#14261C] placeholder:text-[#7D9687] transition-all duration-200 hover:border-[#B9DFB0] focus:border-[#1B4332] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/25 dark:border-[#243B2D] dark:bg-[#0F1913] dark:text-[#ECF3EE] dark:placeholder:text-[#5C7365] dark:hover:border-[#2E6B50] dark:focus:border-[#9EE870]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#5C7365] transition hover:bg-[#EAF5E6] hover:text-[#1B4332] dark:text-[#7D9687] dark:hover:bg-[#172B1F] dark:hover:text-[#9EE870]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Primary Forest-Green CTA with Shimmer & Arrow Slide */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#1B4332] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] hover:shadow-md active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] disabled:opacity-60 dark:bg-[#9EE870] dark:text-[#0B120E] dark:hover:bg-[#89DB56]"
            >
              <span
                aria-hidden="true"
                className="animate-flow-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent"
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
            <div className="h-px flex-1 bg-[#DCE7DC] dark:bg-[#1E2E24]" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#5C7365] dark:text-[#7D9687]">
              or general access
            </span>
            <div className="h-px flex-1 bg-[#DCE7DC] dark:bg-[#1E2E24]" />
          </div>

          {/* Interactive Shared Guest Credentials Box */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSharedLogin}
            className="group flex w-full flex-col items-center justify-center gap-1 rounded-2xl border border-[#DCE7DC] bg-[#F4F7F4]/80 px-4 py-3 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1B4332]/40 hover:bg-[#EAF5E6] hover:shadow-sm active:translate-y-0 active:scale-[0.99] dark:border-[#243B2D] dark:bg-[#0F1913] dark:hover:border-[#9EE870]/40 dark:hover:bg-[#172B1F]"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14261C] dark:text-[#ECF3EE]">
              <KeyRound
                className="h-3.5 w-3.5 text-[#1B4332] transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110 dark:text-[#9EE870]"
                aria-hidden="true"
              />
              <span>Sign In with Shared General Account</span>
            </span>
            <span className="text-[11px] text-[#4A6154] dark:text-[#8DA897]">
              {SHARED_CREDENTIALS.email} · {SHARED_CREDENTIALS.password}
            </span>
          </button>
        </div>
      </div>

      <p className="relative z-10 text-center text-xs text-[#5C7365] dark:text-[#7D9687]">
        Starts with a clean ₹0.00 workspace on every new general login.
      </p>
    </div>
  );
}
