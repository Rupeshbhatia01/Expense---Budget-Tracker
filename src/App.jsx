import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Moon,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  SunMedium,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';

const STORAGE = {
  THEME: 'ebt_scratch_theme_v1',
  ACCENT: 'ebt_scratch_accent_v1',
  USERS: 'ebt_scratch_users_v1',
  SESSION: 'ebt_scratch_session_v1',
  TX_PREFIX: 'ebt_scratch_tx_',
  BUDGET_PREFIX: 'ebt_scratch_budget_',
};

const ACCENT_PRESETS = [
  {
    id: 'indigo',
    name: 'Indigo Violet',
    primary: '#4f46e5',
    hover: '#4338ca',
    soft: 'rgba(79, 70, 229, 0.14)',
    glow: 'rgba(99, 102, 241, 0.35)',
    darkText: '#a5b4fc',
  },
  {
    id: 'sky',
    name: 'Electric Sky',
    primary: '#0284c7',
    hover: '#0369a1',
    soft: 'rgba(2, 132, 199, 0.14)',
    glow: 'rgba(56, 189, 248, 0.35)',
    darkText: '#7dd3fc',
  },
  {
    id: 'orchid',
    name: 'Royal Orchid',
    primary: '#7c3aed',
    hover: '#6d28d9',
    soft: 'rgba(124, 58, 237, 0.14)',
    glow: 'rgba(167, 139, 250, 0.35)',
    darkText: '#c4b5fd',
  },
  {
    id: 'coral',
    name: 'Sunset Coral',
    primary: '#e11d48',
    hover: '#be123c',
    soft: 'rgba(225, 29, 72, 0.14)',
    glow: 'rgba(251, 113, 133, 0.35)',
    darkText: '#fda4af',
  },
  {
    id: 'amber',
    name: 'Solar Amber',
    primary: '#d97706',
    hover: '#b45309',
    soft: 'rgba(217, 119, 6, 0.16)',
    glow: 'rgba(251, 191, 36, 0.35)',
    darkText: '#fcd34d',
  },
];

const SHARED_GUEST = {
  id: 'guest_shared',
  name: 'Guest User',
  email: 'guest@ledgerflow.app',
  password: 'Guest@1234',
};

const EXPENSE_CATS = [
  'Food & Dining',
  'Groceries',
  'Utilities',
  'Transport',
  'Housing & Rent',
  'Shopping',
  'Entertainment',
  'Other',
];

const INCOME_CATS = ['Salary', 'Cash Received', 'Freelance', 'Business', 'Investments', 'Other'];

function roundMoney(num) {
  return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
}

function hexToRgba(hex, alpha) {
  const clean = (hex || '').replace('#', '');
  if (clean.length !== 6) return `rgba(79, 70, 229, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return `rgba(79, 70, 229, ${alpha})`;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function formatINR(val) {
  const num = roundMoney(val);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

function exportTransactionsCsv(transactions) {
  if (!transactions.length) return;
  const headers = ['Date', 'Title', 'Category', 'Type', 'Amount (INR)'];
  const escapeCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const rows = transactions.map((tx) =>
    [
      tx.date || '',
      tx.title || '',
      tx.category || '',
      tx.type === 'income' ? 'Income' : 'Expense',
      roundMoney(tx.amount).toFixed(2),
    ]
      .map(escapeCell)
      .join(',')
  );
  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `expense-budget-tracker-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function BrandMark() {
  return (
    <div className="group relative flex h-10 w-10 items-center justify-center animate-logo-float">
      <span
        aria-hidden="true"
        style={{ backgroundColor: 'var(--accent-glow)' }}
        className="animate-aura-pulse pointer-events-none absolute inset-0 rounded-xl blur-md"
      />
      <div className="glass-panel relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl transition-transform duration-300 group-hover:scale-105">
        <svg viewBox="0 0 24 24" fill="none" className="accent-text h-5 w-5" aria-hidden="true">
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

function ColorPickerButton({ accent, onSelectPreset, onCustomHex }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Pick theme color"
        title={`Theme color: ${accent.name}`}
        className="glass-panel inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-slate-700 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 dark:text-slate-200"
      >
        <Palette className="accent-text h-3.5 w-3.5" aria-hidden="true" />
        <span
          style={{ backgroundColor: accent.primary }}
          className="h-3 w-3 rounded-full ring-2 ring-white dark:ring-slate-900"
        />
      </button>

      {open && (
        <div className="glass-panel animate-card-enter absolute right-0 z-30 mt-2 w-60 rounded-2xl p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Pick Your Color
              </span>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                {accent.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close color picker"
              className="rounded-lg p-1 text-slate-500 transition hover:bg-black/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between gap-1.5">
            {ACCENT_PRESETS.map((preset) => {
              const isSelected = accent.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onSelectPreset(preset);
                    setOpen(false);
                  }}
                  title={preset.name}
                  aria-label={preset.name}
                  style={{ backgroundColor: preset.primary }}
                  className={`h-6 w-6 rounded-full transition-transform duration-200 hover:scale-110 ${
                    isSelected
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
              value={accent.primary}
              onChange={(e) => onCustomHex(e.target.value)}
              onBlur={() => setOpen(false)}
              aria-label="Pick any custom hex color"
              className="h-5 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
            />
          </label>
        </div>
      )}
    </div>
  );
}

export function App() {
  const [isDark, setIsDark] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE.THEME) === 'dark';
    } catch {
      return false;
    }
  });

  const [accent, setAccent] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE.ACCENT);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return ACCENT_PRESETS[0];
  });

  const [user, setUser] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE.SESSION);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(STORAGE.THEME, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent-primary', accent.primary);
    root.style.setProperty('--accent-hover', accent.hover || accent.primary);
    root.style.setProperty('--accent-soft', accent.soft || hexToRgba(accent.primary, 0.14));
    root.style.setProperty('--accent-glow', accent.glow || hexToRgba(accent.primary, 0.35));
    root.style.setProperty('--accent-dark-text', accent.darkText || '#a5b4fc');
    try {
      window.localStorage.setItem(STORAGE.ACCENT, JSON.stringify(accent));
    } catch {
      // ignore
    }
  }, [accent]);

  const handleCustomHex = (hex) => {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    setAccent({
      id: 'custom',
      name: `Custom (${hex.toUpperCase()})`,
      primary: hex,
      hover: hex,
      soft: hexToRgba(hex, 0.15),
      glow: hexToRgba(hex, 0.36),
      darkText: hex,
    });
  };

  // Auth state
  const [authMode, setAuthMode] = useState('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const loginUser = (profile) => {
    const sessionUser = { id: profile.id, name: profile.name, email: profile.email };
    setUser(sessionUser);
    try {
      window.localStorage.setItem(STORAGE.SESSION, JSON.stringify(sessionUser));
    } catch {
      // ignore
    }
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    const emailClean = authEmail.trim().toLowerCase();
    if (!emailClean || !emailClean.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (authPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }

    let users = [];
    try {
      users = JSON.parse(window.localStorage.getItem(STORAGE.USERS) || '[]');
    } catch {
      users = [];
    }

    if (authMode === 'signup') {
      if (!authName.trim()) {
        setAuthError('Please enter your full name.');
        return;
      }
      if (users.some((u) => u.email === emailClean)) {
        setAuthError('An account with this email already exists.');
        return;
      }
      const created = {
        id: `u_${Date.now()}`,
        name: authName.trim(),
        email: emailClean,
        password: authPassword,
      };
      users.push(created);
      window.localStorage.setItem(STORAGE.USERS, JSON.stringify(users));
      loginUser(created);
    } else {
      if (emailClean === SHARED_GUEST.email && authPassword === SHARED_GUEST.password) {
        loginUser(SHARED_GUEST);
        return;
      }
      const match = users.find((u) => u.email === emailClean && u.password === authPassword);
      if (!match) {
        setAuthError('Invalid email or password.');
        return;
      }
      loginUser(match);
    }
  };

  const handleSignOut = () => {
    setUser(null);
    setAuthName('');
    setAuthEmail('');
    setAuthPassword('');
    setAuthError('');
    try {
      window.localStorage.removeItem(STORAGE.SESSION);
    } catch {
      // ignore
    }
  };

  // Ledger & budget state
  const [transactions, setTransactions] = useState([]);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  // Edit transaction state (supports editing received cash/income or expenses, plus quick return deduction)
  const [editingTxId, setEditingTxId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editReturnAmount, setEditReturnAmount] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editError, setEditError] = useState('');

  useEffect(() => {
    if (!user?.id) {
      setTransactions([]);
      setMonthlyBudget(0);
      return;
    }
    try {
      const rawTx = window.localStorage.getItem(`${STORAGE.TX_PREFIX}${user.id}`);
      const rawBudget = window.localStorage.getItem(`${STORAGE.BUDGET_PREFIX}${user.id}`);
      setTransactions(rawTx ? JSON.parse(rawTx) : []);
      setMonthlyBudget(rawBudget !== null ? roundMoney(JSON.parse(rawBudget)) : 0);
    } catch {
      setTransactions([]);
      setMonthlyBudget(0);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    try {
      window.localStorage.setItem(`${STORAGE.TX_PREFIX}${user.id}`, JSON.stringify(transactions));
    } catch {
      // ignore
    }
  }, [transactions, user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    try {
      window.localStorage.setItem(`${STORAGE.BUDGET_PREFIX}${user.id}`, JSON.stringify(monthlyBudget));
    } catch {
      // ignore
    }
  }, [monthlyBudget, user?.id]);

  // Budget editor state
  const [editingBudget, setEditingBudget] = useState(false);
  const [draftBudget, setDraftBudget] = useState('');

  // Add transaction form state
  const [txType, setTxType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [customCatMode, setCustomCatMode] = useState(false);
  const [category, setCategory] = useState(EXPENSE_CATS[0]);
  const [customCategory, setCustomCategory] = useState('');
  const [formError, setFormError] = useState('');
  const titleRef = useRef(null);

  const handleTxTypeChange = (nextType) => {
    setTxType(nextType);
    setFormError('');
    if (!customCatMode) {
      setCategory(nextType === 'income' ? INCOME_CATS[0] : EXPENSE_CATS[0]);
    }
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    setFormError('');
    const cleanTitle = title.trim();
    const numAmount = roundMoney(amount);
    const finalCategory = customCatMode ? customCategory.trim() : category;

    if (!cleanTitle) {
      setFormError('Please enter a title.');
      return;
    }
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setFormError('Please enter an amount greater than 0.');
      return;
    }
    if (!finalCategory) {
      setFormError('Please choose or enter a category.');
      return;
    }

    const newItem = {
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      amount: numAmount,
      category: finalCategory,
      date,
      type: txType,
    };
    setTransactions((prev) => [newItem, ...prev]);
    setTitle('');
    setAmount('');
    setCustomCategory('');
  };

  const startEditingTx = (tx) => {
    setEditingTxId(tx.id);
    setEditTitle(tx.title);
    setEditAmount(String(tx.amount));
    setEditReturnAmount('');
    setEditCategory(tx.category);
    setEditDate(tx.date || new Date().toISOString().slice(0, 10));
    setEditError('');
  };

  const cancelEditingTx = () => {
    setEditingTxId(null);
    setEditError('');
    setEditReturnAmount('');
  };

  const handleApplyReturnDeduction = () => {
    setEditError('');
    const current = roundMoney(editAmount);
    const returned = roundMoney(editReturnAmount);
    if (!Number.isFinite(returned) || returned <= 0) {
      setEditError('Enter a valid amount to return/deduct.');
      return;
    }
    if (returned > current) {
      setEditError('Returned amount cannot exceed the received amount.');
      return;
    }
    const updated = roundMoney(current - returned);
    setEditAmount(String(updated));
    setEditReturnAmount('');
    if (!editTitle.includes('(adjusted)')) {
      setEditTitle(`${editTitle.trim()} (adjusted)`);
    }
  };

  const handleSaveEditedTx = (e, txId) => {
    e.preventDefault();
    setEditError('');
    const cleanTitle = editTitle.trim();
    const finalAmt = roundMoney(editAmount);
    const cleanCat = editCategory.trim();

    if (!cleanTitle) {
      setEditError('Title cannot be empty.');
      return;
    }
    if (!Number.isFinite(finalAmt) || finalAmt < 0) {
      setEditError('Amount must be 0 or greater.');
      return;
    }
    if (!cleanCat) {
      setEditError('Category cannot be empty.');
      return;
    }

    setTransactions((prev) =>
      prev.map((item) =>
        item.id === txId
          ? {
              ...item,
              title: cleanTitle,
              amount: finalAmt,
              category: cleanCat,
              date: editDate || item.date,
            }
          : item
      )
    );
    setEditingTxId(null);
    setEditReturnAmount('');
  };

  const handleResetAll = () => {
    setTransactions([]);
    setMonthlyBudget(0);
    setEditingBudget(false);
    setDraftBudget('');
    setEditingTxId(null);
    setConfirmReset(false);
    if (user?.id) {
      try {
        window.localStorage.removeItem(`${STORAGE.TX_PREFIX}${user.id}`);
        window.localStorage.removeItem(`${STORAGE.BUDGET_PREFIX}${user.id}`);
      } catch {
        // ignore
      }
    }
  };

  // Net Balance = Monthly Budget - Total Expenses
  const totals = useMemo(() => {
    let incomePaise = 0;
    let expensePaise = 0;
    for (const tx of transactions) {
      const paise = Math.round((Number(tx.amount) || 0) * 100);
      if (tx.type === 'income') incomePaise += paise;
      else expensePaise += paise;
    }
    const budgetPaise = Math.round((Number(monthlyBudget) || 0) * 100);
    const income = incomePaise / 100;
    const expense = expensePaise / 100;
    const remaining = (budgetPaise - expensePaise) / 100;
    const netBalance = remaining;
    const pct =
      budgetPaise > 0
        ? Math.round(((expensePaise / budgetPaise) * 100 + Number.EPSILON) * 10) / 10
        : 0;

    return { income, expense, netBalance, pct, remaining };
  }, [transactions, monthlyBudget]);

  if (!user) {
    const isSignUp = authMode === 'signup';
    return (
      <div className="relative flex min-h-screen flex-col justify-between overflow-hidden px-4 py-8 text-slate-900 dark:text-slate-100 sm:px-6">
        <div
          aria-hidden="true"
          style={{ backgroundColor: 'var(--accent-glow)' }}
          className="animate-aura-pulse pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-aura-pulse pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-500/15"
        />

        <div className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight">Expense &amp; Budget Tracker</span>
              <span className="accent-pill hidden rounded-full border border-white/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider dark:border-white/10 sm:inline-block">
                INR
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ColorPickerButton
              accent={accent}
              onSelectPreset={setAccent}
              onCustomHex={handleCustomHex}
            />
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label="Toggle theme"
              className="glass-panel inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 dark:text-slate-200"
            >
              {isDark ? <SunMedium className="h-4 w-4 text-amber-300" /> : <Moon className="accent-text h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="relative z-10 mx-auto my-8 w-full max-w-md">
          <div className="glass-panel animate-card-enter rounded-3xl p-6 sm:p-8">
            <span className="accent-pill inline-flex items-center gap-1.5 rounded-full border border-white/80 px-3 py-1 text-[11px] font-semibold dark:border-white/10">
              <Sparkles className="h-3 w-3 animate-pulse" />
              Personal Finance Workspace
            </span>

            <h1 key={authMode} className="animate-card-enter mt-3 text-2xl font-bold tracking-tight">
              {isSignUp ? 'Create your ledger account' : 'Welcome back'}
            </h1>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              {isSignUp
                ? 'Set up a fresh workspace to track expenses and monthly limits.'
                : 'Sign in with your account or use the shared general credentials below.'}
            </p>

            <div role="tablist" className="neu-inset relative my-5 grid grid-cols-2 rounded-2xl p-1.5">
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-1.5 left-1.5 top-1.5 w-[calc(50%-6px)] rounded-xl bg-white shadow-md shadow-slate-900/5 transition-transform duration-300 ease-out dark:bg-slate-800 ${
                  isSignUp ? 'translate-x-full' : 'translate-x-0'
                }`}
              />
              <button
                type="button"
                role="tab"
                aria-selected={!isSignUp}
                onClick={() => {
                  setAuthMode('signin');
                  setAuthError('');
                }}
                className={`relative z-10 rounded-xl py-2 text-xs font-semibold transition-colors ${
                  !isSignUp ? 'accent-text' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isSignUp}
                onClick={() => {
                  setAuthMode('signup');
                  setAuthError('');
                }}
                className={`relative z-10 rounded-xl py-2 text-xs font-semibold transition-colors ${
                  isSignUp ? 'accent-text' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Sign Up
              </button>
            </div>

            {authError && (
              <div className="mb-4 rounded-xl border border-rose-300 bg-rose-50/90 px-3.5 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/80 dark:bg-rose-950/60 dark:text-rose-300">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4" noValidate>
              {isSignUp && (
                <div>
                  <label htmlFor="name" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Full Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Your Name"
                    className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="glass-input w-full rounded-xl py-2.5 pl-3.5 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 hover:bg-white/70 dark:hover:bg-slate-800"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="accent-btn group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-2.5 text-sm font-semibold hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <span
                  aria-hidden="true"
                  className="animate-flow-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />
                <span className="relative">{isSignUp ? 'Create Account' : 'Sign In'}</span>
                <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200/90 dark:bg-slate-700/70" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                or general access
              </span>
              <div className="h-px flex-1 bg-slate-200/90 dark:bg-slate-700/70" />
            </div>

            <button
              type="button"
              onClick={() => loginUser(SHARED_GUEST)}
              className="glass-panel group flex w-full flex-col items-center justify-center gap-1 rounded-2xl px-4 py-3.5 text-center transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99]"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                <KeyRound className="accent-text h-3.5 w-3.5 transition-transform group-hover:-rotate-12" />
                <span>Sign In with Shared General Account</span>
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {SHARED_GUEST.email} · {SHARED_GUEST.password}
              </span>
            </button>
          </div>
        </div>

        <p className="relative z-10 text-center text-xs text-slate-500 dark:text-slate-400">
          Clean ₹0.00 workspace stored locally in your browser.
        </p>
      </div>
    );
  }

  const isIncomeTab = txType === 'income';
  const clampedBudget = monthlyBudget > 0 ? Math.min(Math.max(totals.pct, 0), 100) : 0;

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100">
      <header className="glass-header sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight sm:text-lg">
                  Expense &amp; Budget Tracker
                </h1>
                <span className="accent-pill rounded-full border border-white/80 px-2 py-0.5 text-[10px] font-semibold uppercase dark:border-white/10">
                  INR
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Glassmorphic ledger &amp; monthly budget limit
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Export CSV Button */}
            <button
              type="button"
              onClick={() => exportTransactionsCsv(transactions)}
              disabled={transactions.length === 0}
              title="Download transactions as CSV"
              className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition hover:-translate-y-0.5 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowDownToLine className="accent-text h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={transactions.length === 0 && monthlyBudget === 0}
                className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition hover:-translate-y-0.5 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-rose-400"
              >
                <RotateCcw className="h-3.5 w-3.5 text-rose-500" />
                <span>Reset All</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-500/15 px-2.5 py-1">
                <span className="text-[11px] font-medium text-rose-700 dark:text-rose-300">Reset to ₹0?</span>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="rounded-lg bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg bg-white/80 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  No
                </button>
              </div>
            )}

            <ColorPickerButton
              accent={accent}
              onSelectPreset={setAccent}
              onCustomHex={handleCustomHex}
            />

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label="Toggle theme"
              className="glass-panel inline-flex h-9 w-9 items-center justify-center rounded-xl transition hover:-translate-y-0.5 active:scale-95"
            >
              {isDark ? <SunMedium className="h-4 w-4 text-amber-300" /> : <Moon className="accent-text h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition hover:-translate-y-0.5 hover:text-rose-600 dark:hover:text-rose-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{user.name} · Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Net Balance = Monthly Budget - Total Expenses */}
          <div
            style={{
              background: 'linear-gradient(135deg, var(--accent-primary), #0f172a)',
              boxShadow: '0 16px 34px -10px var(--accent-glow)',
            }}
            className="animate-card-enter group relative overflow-hidden rounded-2xl border border-white/25 p-5 text-white transition-all duration-300 hover:-translate-y-1"
          >
            <div className="animate-flow-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
            <div className="relative flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/85">
                <Wallet className="h-4 w-4" /> Net Balance
              </span>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold">
                {monthlyBudget <= 0 ? 'No Budget' : totals.netBalance < 0 ? 'Over Limit' : 'Available'}
              </span>
            </div>
            <p className="relative mt-4 text-2xl font-bold tabular-nums sm:text-[28px]">
              {formatINR(totals.netBalance)}
            </p>
            <p className="relative mt-1 text-[11px] text-white/80 tabular-nums">
              Budget ({formatINR(monthlyBudget)}) − Expenses ({formatINR(totals.expense)})
            </p>
          </div>

          <div className="glass-panel animate-card-enter rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                <ArrowUpRight className="h-4 w-4 text-sky-600 dark:text-sky-400" /> Total Income
              </span>
              <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                ↗ Received
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold text-sky-700 tabular-nums dark:text-sky-300 sm:text-[28px]">
              {formatINR(totals.income)}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Total received cash &amp; inflows
            </p>
          </div>

          <div className="glass-panel animate-card-enter rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                <ArrowDownRight className="h-4 w-4 text-rose-600 dark:text-rose-400" /> Total Expenses
              </span>
              <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                ↘ Outflow
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold text-rose-600 tabular-nums dark:text-rose-400 sm:text-[28px]">
              {formatINR(totals.expense)}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Total recorded spending
            </p>
          </div>
        </section>

        {/* Monthly Budget */}
        <section className="glass-panel animate-card-enter rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-semibold">Monthly Budget</h2>
                <span className="accent-pill rounded-full px-2.5 py-0.5 text-xs font-medium">
                  {monthlyBudget <= 0 ? 'Not Set' : totals.pct >= 100 ? 'Limit Reached' : 'On Track'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                <strong className="tabular-nums">{formatINR(totals.expense)}</strong> spent of{' '}
                <strong className="tabular-nums">{formatINR(monthlyBudget)}</strong> ({totals.pct.toFixed(1)}%)
              </p>
            </div>

            {!editingBudget ? (
              <div className="flex items-center gap-2">
                {monthlyBudget > 0 && (
                  <button
                    type="button"
                    onClick={() => setMonthlyBudget(0)}
                    className="glass-panel inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium transition hover:text-rose-600"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDraftBudget(monthlyBudget > 0 ? String(monthlyBudget) : '');
                    setEditingBudget(true);
                  }}
                  className="accent-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>{monthlyBudget > 0 ? 'Edit Limit' : 'Set Budget'}</span>
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsed = Math.max(0, roundMoney(draftBudget));
                  setMonthlyBudget(parsed);
                  setEditingBudget(false);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  autoFocus
                  value={draftBudget}
                  onChange={(e) => setDraftBudget(e.target.value)}
                  placeholder="5000"
                  className="glass-input w-28 rounded-xl px-2.5 py-1.5 text-xs tabular-nums"
                />
                <button type="submit" className="accent-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold">
                  <Check className="h-3.5 w-3.5" /> Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingBudget(false)}
                  className="glass-panel rounded-xl px-2.5 py-1.5 text-xs font-medium"
                >
                  Cancel
                </button>
              </form>
            )}
          </div>

          <div className="neu-inset mt-3.5 h-3 w-full overflow-hidden rounded-full p-0.5">
            <div style={{ width: `${clampedBudget}%` }} className="accent-bar h-full rounded-full" />
          </div>

          <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>
              {monthlyBudget <= 0 ? (
                'Click "Set Budget" to define your monthly limit'
              ) : totals.remaining >= 0 ? (
                <>
                  <strong className="accent-text tabular-nums">{formatINR(totals.remaining)}</strong> remaining{' '}
                  <span className="text-[11px] opacity-80">
                    ({formatINR(monthlyBudget)} − {formatINR(totals.expense)})
                  </span>
                </>
              ) : (
                <span className="font-medium text-rose-600 tabular-nums dark:text-rose-400">
                  Over budget by {formatINR(Math.abs(totals.remaining))}
                </span>
              )}
            </span>
            <span>100% limit</span>
          </div>
        </section>

        {/* Form + Transactions */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="glass-panel animate-card-enter rounded-2xl p-5 lg:col-span-4 lg:self-start">
            <h2 className="mb-4 text-base font-semibold">Add Transaction</h2>

            <form onSubmit={handleAddTransaction} className="space-y-4" noValidate>
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Transaction Type
                </span>
                <div role="tablist" className="neu-inset relative mt-1.5 grid grid-cols-2 rounded-xl p-1">
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm transition-transform duration-300 ease-out dark:bg-slate-800 ${
                      isIncomeTab ? 'translate-x-full' : 'translate-x-0'
                    }`}
                  />
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!isIncomeTab}
                    onClick={() => handleTxTypeChange('expense')}
                    className={`relative z-10 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold ${
                      !isIncomeTab ? 'text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                    <span>Expense</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isIncomeTab}
                    onClick={() => handleTxTypeChange('income')}
                    className={`relative z-10 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold ${
                      isIncomeTab ? 'accent-text' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="accent-dot h-1.5 w-1.5 rounded-full" />
                    <span>Income</span>
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="tx-title" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Title
                </label>
                <input
                  ref={titleRef}
                  id="tx-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={isIncomeTab ? 'e.g., Cash Received from Management' : 'e.g., Groceries or Water Cans'}
                  className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="tx-amount" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Amount (INR)
                  </label>
                  <input
                    id="tx-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="tx-date" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Date
                  </label>
                  <input
                    id="tx-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="tx-cat" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Category
                  </label>
                  <button
                    type="button"
                    onClick={() => setCustomCatMode((c) => !c)}
                    className="accent-text text-[11px] font-semibold"
                  >
                    {customCatMode ? 'Choose from list' : '+ Type custom'}
                  </button>
                </div>

                {customCatMode ? (
                  <input
                    id="tx-cat"
                    type="text"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Custom category name"
                    className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                  />
                ) : (
                  <select
                    id="tx-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                  >
                    {(isIncomeTab ? INCOME_CATS : EXPENSE_CATS).map((c) => (
                      <option key={c} value={c} className="bg-white dark:bg-slate-900">
                        {c}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {formError && (
                <p className="rounded-xl border border-rose-300 bg-rose-50/90 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/80 dark:bg-rose-950/60 dark:text-rose-300">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="accent-btn group relative inline-flex w-full items-center justify-center gap-1.5 overflow-hidden rounded-xl px-4 py-2.5 text-sm font-semibold hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <span
                  aria-hidden="true"
                  className="animate-flow-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                />
                <Plus className="relative h-4 w-4" />
                <span className="relative">Add Transaction</span>
              </button>
            </form>
          </section>

          <section className="glass-panel animate-card-enter rounded-2xl p-5 lg:col-span-8">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">Transactions</h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Click the pencil icon on any entry to edit or deduct returned cash
                </p>
              </div>
              <span className="accent-pill rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums">
                {transactions.length} entries
              </span>
            </div>

            {transactions.length === 0 ? (
              <div className="neu-inset flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 px-6 py-12 text-center dark:border-slate-700/70">
                <div className="accent-pill flex h-12 w-12 items-center justify-center rounded-2xl">
                  <Plus className="h-5 w-5" />
                </div>
                <h3 className="mt-3.5 text-sm font-semibold">No ledger entries yet</h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Add your first income or expense entry on the left.
                </p>
                <button
                  type="button"
                  onClick={() => titleRef.current?.focus()}
                  className="accent-btn mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add first entry</span>
                </button>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {transactions.map((tx) => {
                  const inc = tx.type === 'income';
                  const isEditingThis = editingTxId === tx.id;

                  if (isEditingThis) {
                    return (
                      <li key={tx.id} className="glass-panel animate-card-enter rounded-2xl p-4">
                        <form onSubmit={(e) => handleSaveEditedTx(e, tx.id)} className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="accent-pill rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                              Editing {inc ? 'Received Income' : 'Expense'}
                            </span>
                            <button
                              type="button"
                              onClick={cancelEditingTx}
                              aria-label="Cancel editing"
                              className="rounded-lg p-1 text-slate-500 hover:bg-black/5 dark:hover:bg-white/10"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            <div className="sm:col-span-2">
                              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                Title / Note
                              </label>
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                className="glass-input mt-1 w-full rounded-xl px-3 py-1.5 text-xs"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                Updated Amount (INR)
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={editAmount}
                                onChange={(e) => setEditAmount(e.target.value)}
                                className="glass-input mt-1 w-full rounded-xl px-3 py-1.5 text-xs tabular-nums"
                              />
                            </div>
                          </div>

                          {/* Quick Return / Give-Back Deductor for Received Cash */}
                          {inc && (
                            <div className="neu-inset rounded-xl p-2.5">
                              <span className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                                Returned / Given Back Cash (Optional)
                              </span>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                Received {formatINR(tx.amount)}? Enter how much you gave back (e.g. 3000) to deduct it automatically.
                              </p>
                              <div className="mt-2 flex items-center gap-2">
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0.01"
                                  value={editReturnAmount}
                                  onChange={(e) => setEditReturnAmount(e.target.value)}
                                  placeholder="Amount given back (e.g. 3000)"
                                  className="glass-input flex-1 rounded-xl px-2.5 py-1.5 text-xs tabular-nums"
                                />
                                <button
                                  type="button"
                                  onClick={handleApplyReturnDeduction}
                                  className="accent-pill rounded-xl px-3 py-1.5 text-xs font-semibold transition hover:opacity-85"
                                >
                                  Deduct Returned
                                </button>
                              </div>
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                Category
                              </label>
                              <input
                                type="text"
                                value={editCategory}
                                onChange={(e) => setEditCategory(e.target.value)}
                                className="glass-input mt-1 w-full rounded-xl px-3 py-1.5 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                Date
                              </label>
                              <input
                                type="date"
                                value={editDate}
                                onChange={(e) => setEditDate(e.target.value)}
                                className="glass-input mt-1 w-full rounded-xl px-3 py-1.5 text-xs tabular-nums"
                              />
                            </div>
                          </div>

                          {editError && (
                            <p className="rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                              {editError}
                            </p>
                          )}

                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={cancelEditingTx}
                              className="glass-panel rounded-xl px-3 py-1.5 text-xs font-medium"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="accent-btn inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Save Changes</span>
                            </button>
                          </div>
                        </form>
                      </li>
                    );
                  }

                  return (
                    <li
                      key={tx.id}
                      className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 transition hover:-translate-y-0.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{tx.title}</p>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="accent-pill rounded-md px-2 py-0.5 font-medium">
                            {tx.category}
                          </span>
                          <span className="tabular-nums">{tx.date}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span
                          className={`text-sm font-bold tabular-nums ${
                            inc ? 'text-sky-700 dark:text-sky-300' : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {inc ? '+' : '-'}
                          {formatINR(tx.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => startEditingTx(tx)}
                          aria-label={`Edit ${tx.title}`}
                          title="Edit or adjust amount"
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-black/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setTransactions((prev) => prev.filter((item) => item.id !== tx.id))}
                          aria-label={`Delete ${tx.title}`}
                          title="Delete entry"
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
