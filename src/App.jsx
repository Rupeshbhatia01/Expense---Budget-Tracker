import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDownRight,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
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
  StickyNote,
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
  LEAVES_PREFIX: 'ebt_scratch_leaves_',
  NOTES_PREFIX: 'ebt_scratch_notes_',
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
  name: 'HR Admin',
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
const LEAVE_TYPES = ['Casual Leave', 'Sick Leave', 'Annual Leave', 'Work From Home', 'Unpaid Leave'];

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
  const headers = ['Date', 'Title', 'Merchant / Vendor', 'Category', 'Type', 'Amount (INR)'];
  const escapeCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const rows = transactions.map((tx) =>
    [
      tx.date || '',
      tx.title || '',
      tx.vendor || '',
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
  link.download = `hr-desk-expenses-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function exportLeavesCsv(leaves) {
  if (!leaves.length) return;
  const headers = ['Employee Name', 'Leave Days', 'Leave Type', 'Start Date'];
  const escapeCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const rows = leaves.map((lv) =>
    [
      lv.employee || '',
      lv.days ?? '',
      lv.type || '',
      lv.startDate || '',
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
  link.download = `hr-desk-on-leave-employees-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function ThemedSelect({ value, options, onChange, className = '', ariaLabel = 'Select option' }) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0, openUp: false });
  const wrapRef = useRef(null);
  const menuRef = useRef(null);

  const updateCoords = () => {
    if (!wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 240 && rect.top > 240;
    setCoords({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left: rect.left,
      width: rect.width,
      openUp,
    });
  };

  useEffect(() => {
    if (!open) return;
    updateCoords();
    const onDocClick = (e) => {
      const inBtn = wrapRef.current && wrapRef.current.contains(e.target);
      const inMenu = menuRef.current && menuRef.current.contains(e.target);
      if (!inBtn && !inMenu) setOpen(false);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onScrollOrResize = () => updateCoords();
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className="glass-input flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-left text-sm transition focus:outline-none"
      >
        <span className="truncate">{value}</span>
        <ChevronDown
          className={`accent-text h-4 w-4 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open &&
        createPortal(
          <ul
            ref={menuRef}
            role="listbox"
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              transform: coords.openUp ? 'translateY(-100%)' : 'none',
            }}
            className="themed-scrollbar z-[9999] max-h-56 overflow-auto rounded-2xl border border-slate-200/80 bg-white/95 p-1.5 shadow-2xl backdrop-blur-2xl dark:border-white/15 dark:bg-slate-900/95"
          >
            {options.map((opt) => {
              const isSelected = opt === value;
              return (
                <li key={opt} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt);
                      setOpen(false);
                    }}
                    style={
                      isSelected
                        ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }
                        : undefined
                    }
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                      isSelected
                        ? 'font-semibold'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    <span className="truncate">{opt}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>,
          document.body
        )}
    </div>
  );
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

  // Ledger, budget, leaves & notes state
  const [transactions, setTransactions] = useState([]);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [leaves, setLeaves] = useState([]);
  const [notes, setNotes] = useState([]);
  const [confirmReset, setConfirmReset] = useState(false);

  const [budgetPrompt, setBudgetPrompt] = useState(null);

  // Edit transaction state
  const [editingTxId, setEditingTxId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editVendor, setEditVendor] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editReturnAmount, setEditReturnAmount] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editAddLeftToBudget, setEditAddLeftToBudget] = useState(false);
  const [editWasAdjusted, setEditWasAdjusted] = useState(false);
  const [editError, setEditError] = useState('');

  // Leave form state
  const [empName, setEmpName] = useState('');
  const [leaveDays, setLeaveDays] = useState('1');
  const [customLeaveMode, setCustomLeaveMode] = useState(false);
  const [leaveType, setLeaveType] = useState(LEAVE_TYPES[0]);
  const [customLeaveType, setCustomLeaveType] = useState('');
  const [leaveStartDate, setLeaveStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [leaveError, setLeaveError] = useState('');

  // Note form state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteError, setNoteError] = useState('');

  useEffect(() => {
    if (!user?.id) {
      setTransactions([]);
      setMonthlyBudget(0);
      setLeaves([]);
      setNotes([]);
      return;
    }
    try {
      const rawTx = window.localStorage.getItem(`${STORAGE.TX_PREFIX}${user.id}`);
      const rawBudget = window.localStorage.getItem(`${STORAGE.BUDGET_PREFIX}${user.id}`);
      const rawLeaves = window.localStorage.getItem(`${STORAGE.LEAVES_PREFIX}${user.id}`);
      const rawNotes = window.localStorage.getItem(`${STORAGE.NOTES_PREFIX}${user.id}`);
      setTransactions(rawTx ? JSON.parse(rawTx) : []);
      setMonthlyBudget(rawBudget !== null ? roundMoney(JSON.parse(rawBudget)) : 0);
      setLeaves(rawLeaves ? JSON.parse(rawLeaves) : []);
      setNotes(rawNotes ? JSON.parse(rawNotes) : []);
    } catch {
      setTransactions([]);
      setMonthlyBudget(0);
      setLeaves([]);
      setNotes([]);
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

  useEffect(() => {
    if (!user?.id) return;
    try {
      window.localStorage.setItem(`${STORAGE.LEAVES_PREFIX}${user.id}`, JSON.stringify(leaves));
    } catch {
      // ignore
    }
  }, [leaves, user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    try {
      window.localStorage.setItem(`${STORAGE.NOTES_PREFIX}${user.id}`, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes, user?.id]);

  // Budget editor state
  const [editingBudget, setEditingBudget] = useState(false);
  const [draftBudget, setDraftBudget] = useState('');

  // Add transaction form state
  const [txType, setTxType] = useState('expense');
  const [title, setTitle] = useState('');
  const [vendor, setVendor] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [customCatMode, setCustomCatMode] = useState(false);
  const [category, setCategory] = useState(EXPENSE_CATS[0]);
  const [customCategory, setCustomCategory] = useState('');
  const [formError, setFormError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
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
    const cleanVendor = vendor.trim();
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
      vendor: cleanVendor,
      amount: numAmount,
      category: finalCategory,
      date,
      type: txType,
    };

    setTransactions((prev) => [newItem, ...prev]);
    setTitle('');
    setVendor('');
    setAmount('');
    setCustomCategory('');

    if (txType === 'income') {
      setBudgetPrompt({
        mode: 'create',
        title: cleanTitle,
        amount: numAmount,
        wasAdjusted: false,
      });
    }
  };

  const startEditingTx = (tx) => {
    setEditingTxId(tx.id);
    setEditTitle(tx.title);
    setEditVendor(tx.vendor || '');
    setEditAmount(String(tx.amount));
    setEditReturnAmount('');
    setEditCategory(tx.category);
    setEditDate(tx.date || new Date().toISOString().slice(0, 10));
    setEditAddLeftToBudget(false);
    setEditWasAdjusted(false);
    setEditError('');
  };

  const cancelEditingTx = () => {
    setEditingTxId(null);
    setEditVendor('');
    setEditError('');
    setEditReturnAmount('');
    setEditAddLeftToBudget(false);
    setEditWasAdjusted(false);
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
    const leftAmount = roundMoney(current - returned);
    setEditAmount(String(leftAmount));
    setEditReturnAmount('');
    setEditWasAdjusted(true);
    if (!editTitle.includes('(left after return)')) {
      setEditTitle(`${editTitle.trim()} (left after return)`);
    }
  };

  const handleSaveEditedTx = (e, txId) => {
    e.preventDefault();
    setEditError('');
    const cleanTitle = editTitle.trim();
    const cleanVendor = editVendor.trim();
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

    const existingTx = transactions.find((item) => item.id === txId);
    const updatedFields = {
      title: cleanTitle,
      vendor: cleanVendor,
      amount: finalAmt,
      category: cleanCat,
      date: editDate || existingTx?.date,
    };

    setTransactions((prev) =>
      prev.map((item) => (item.id === txId ? { ...item, ...updatedFields } : item))
    );

    const shouldAddDirectly = existingTx?.type === 'income' && editAddLeftToBudget && finalAmt > 0;
    const wasAdjusted = editWasAdjusted;

    setEditingTxId(null);
    setEditVendor('');
    setEditReturnAmount('');
    setEditAddLeftToBudget(false);
    setEditWasAdjusted(false);

    if (shouldAddDirectly) {
      setMonthlyBudget((prev) => roundMoney(prev + finalAmt));
      return;
    }

    if (existingTx?.type === 'income' && finalAmt > 0) {
      setBudgetPrompt({
        mode: 'edit',
        title: cleanTitle,
        amount: finalAmt,
        wasAdjusted,
      });
    }
  };

  const handleDeleteTx = (txId) => {
    setTransactions((prev) => prev.filter((item) => item.id !== txId));
    if (editingTxId === txId) cancelEditingTx();
  };

  const handleAddLeave = (e) => {
    e.preventDefault();
    setLeaveError('');
    const cleanName = empName.trim();
    const days = Number(leaveDays);
    const finalLeaveType = customLeaveMode ? customLeaveType.trim() : leaveType;
    if (!cleanName) {
      setLeaveError('Please enter employee name.');
      return;
    }
    if (!Number.isFinite(days) || days <= 0) {
      setLeaveError('Please enter valid leave days (e.g. 1 or 2.5).');
      return;
    }
    if (!finalLeaveType) {
      setLeaveError('Please choose or enter a leave type.');
      return;
    }
    const newLeave = {
      id: `lv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      employee: cleanName,
      days,
      type: finalLeaveType,
      startDate: leaveStartDate,
    };
    setLeaves((prev) => [newLeave, ...prev]);
    setEmpName('');
    setLeaveDays('1');
    setCustomLeaveType('');
  };

  const handleDeleteLeave = (leaveId) => {
    setLeaves((prev) => prev.filter((item) => item.id !== leaveId));
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    setNoteError('');
    const cleanBody = noteBody.trim();
    if (!cleanBody) {
      setNoteError('Please enter a note.');
      return;
    }
    const newNote = {
      id: `nt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: noteTitle.trim() || 'HR Note',
      body: cleanBody,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    setNotes((prev) => [newNote, ...prev]);
    setNoteTitle('');
    setNoteBody('');
  };

  const handleDeleteNote = (noteId) => {
    setNotes((prev) => prev.filter((item) => item.id !== noteId));
  };

  const handleConfirmAddIncomeToBudget = () => {
    if (!budgetPrompt) return;
    setMonthlyBudget((prev) => roundMoney(prev + budgetPrompt.amount));
    setBudgetPrompt(null);
  };

  const handleDeclineAddIncomeToBudget = () => {
    setBudgetPrompt(null);
  };

  const handleSaveBudget = (e) => {
    e.preventDefault();
    const parsed = roundMoney(draftBudget);
    if (Number.isFinite(parsed) && parsed >= 0) {
      setMonthlyBudget(parsed);
    }
    setEditingBudget(false);
  };

  const handleResetAll = () => {
    setTransactions([]);
    setMonthlyBudget(0);
    setLeaves([]);
    setNotes([]);
    setEditingBudget(false);
    setDraftBudget('');
    setEditingTxId(null);
    setBudgetPrompt(null);
    setConfirmReset(false);
    if (user?.id) {
      try {
        window.localStorage.removeItem(`${STORAGE.TX_PREFIX}${user.id}`);
        window.localStorage.removeItem(`${STORAGE.BUDGET_PREFIX}${user.id}`);
        window.localStorage.removeItem(`${STORAGE.LEAVES_PREFIX}${user.id}`);
        window.localStorage.removeItem(`${STORAGE.NOTES_PREFIX}${user.id}`);
      } catch {
        // ignore
      }
    }
  };

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter((tx) =>
      [tx.title, tx.vendor, tx.category, tx.date]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [transactions, searchQuery]);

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
              <span className="text-sm font-semibold tracking-tight">HR Desk</span>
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
              HR Desk
            </span>

            <h1 key={authMode} className="animate-card-enter mt-3 text-2xl font-bold tracking-tight">
              {isSignUp ? 'Create your HR Desk account' : 'Welcome back'}
            </h1>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              {isSignUp
                ? 'Set up a workspace to manage expenses, employee leaves, and HR notes.'
                : 'Sign in with your account or use the shared guest account below.'}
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
                or guest access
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
                <span>Sign In as Guest</span>
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {SHARED_GUEST.email} · {SHARED_GUEST.password}
              </span>
            </button>
          </div>
        </div>

        <p className="relative z-10 text-center text-xs text-slate-500 dark:text-slate-400">
          Saved locally in your browser.
        </p>
      </div>
    );
  }

  const isIncomeTab = txType === 'income';
  const clampedBudget = monthlyBudget > 0 ? Math.min(Math.max(totals.pct, 0), 100) : 0;

  return (
    <div className="relative min-h-screen overflow-x-hidden text-slate-900 dark:text-slate-100">
      <div
        aria-hidden="true"
        style={{ backgroundColor: 'var(--accent-glow)' }}
        className="animate-aura-pulse pointer-events-none fixed -left-24 top-16 -z-10 h-96 w-96 rounded-full opacity-50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="animate-aura-pulse pointer-events-none fixed -bottom-24 -right-24 -z-10 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl dark:bg-sky-500/20"
      />
      {budgetPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="budget-prompt-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 px-4 backdrop-blur-sm"
        >
          <div className="glass-panel animate-card-enter w-full max-w-md rounded-3xl p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="accent-pill rounded-full border border-white/80 px-3 py-1 text-[11px] font-semibold dark:border-white/10">
                {budgetPrompt.mode === 'edit'
                  ? budgetPrompt.wasAdjusted
                    ? 'Adjusted / Left Income'
                    : 'Edited Income'
                  : 'Income Received'}
              </span>
              <button
                type="button"
                onClick={handleDeclineAddIncomeToBudget}
                aria-label="Close budget popup"
                className="rounded-lg p-1 text-slate-500 transition hover:bg-black/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 id="budget-prompt-title" className="mt-3 text-lg font-bold tracking-tight">
              Add {formatINR(budgetPrompt.amount)} to Monthly Budget?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Do you want to add this{' '}
              {budgetPrompt.mode === 'edit'
                ? budgetPrompt.wasAdjusted
                  ? 'adjusted / left income amount'
                  : 'edited income amount'
                : 'received income amount'}{' '}
              of <strong className="accent-text tabular-nums">{formatINR(budgetPrompt.amount)}</strong>{' '}
              (&ldquo;{budgetPrompt.title}&rdquo;) to your Monthly Budget of{' '}
              <strong className="tabular-nums">{formatINR(monthlyBudget)}</strong>?
            </p>

            <div className="neu-inset mt-4 flex items-center justify-between rounded-2xl px-4 py-3 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Monthly Budget if Yes:</span>
              <span className="accent-text text-sm font-bold tabular-nums">
                {formatINR(roundMoney(monthlyBudget + budgetPrompt.amount))}
              </span>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleDeclineAddIncomeToBudget}
                className="glass-panel rounded-xl px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white/90 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                No, Keep As Is
              </button>
              <button
                type="button"
                onClick={handleConfirmAddIncomeToBudget}
                className="accent-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Yes, Add to Budget</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="glass-header sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight sm:text-lg">
                  HR Desk — Expense &amp; Leave Tracker
                </h1>
                <span className="accent-pill rounded-full border border-white/80 px-2 py-0.5 text-[10px] font-semibold uppercase dark:border-white/10">
                  INR
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Office expenses, employee leaves &amp; HR notes
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportTransactionsCsv(transactions)}
              disabled={transactions.length === 0}
              title="Download transactions as CSV"
              className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition hover:-translate-y-0.5 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowDownToLine className="accent-text h-3.5 w-3.5" aria-hidden="true" />
              <span>Export Expenses CSV</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={
                  transactions.length === 0 &&
                  monthlyBudget === 0 &&
                  leaves.length === 0 &&
                  notes.length === 0
                }
                className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition hover:-translate-y-0.5 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-rose-400"
              >
                <RotateCcw className="h-3.5 w-3.5 text-rose-500" />
                <span>Reset All</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-500/15 px-2.5 py-1">
                <span className="text-[11px] font-medium text-rose-700 dark:text-rose-300">Reset all?</span>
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
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <ArrowUpRight className="h-4 w-4 text-emerald-500" /> Total Income
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                Inflow
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 sm:text-[28px]">
              {formatINR(totals.income)}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Recorded income entries
            </p>
          </div>

          <div className="glass-panel animate-card-enter rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <ArrowDownRight className="h-4 w-4 text-rose-500" /> Total Expenses
              </span>
              <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                Outflow
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400 sm:text-[28px]">
              {formatINR(totals.expense)}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {transactions.filter((t) => t.type !== 'income').length} expense entries
            </p>
          </div>
        </section>

        {/* Monthly Budget Limit */}
        <section className="glass-panel animate-card-enter rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">Monthly Budget Limit</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {monthlyBudget > 0
                  ? `${totals.pct}% used · ${formatINR(totals.remaining)} remaining`
                  : 'Set your monthly spending limit in INR'}
              </p>
            </div>

            {!editingBudget ? (
              <div className="flex items-center gap-2">
                <span className="accent-text text-base font-bold tabular-nums">
                  {formatINR(monthlyBudget)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDraftBudget(String(monthlyBudget || ''));
                    setEditingBudget(true);
                  }}
                  className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition hover:-translate-y-0.5"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit Limit</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveBudget} className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={draftBudget}
                  onChange={(e) => setDraftBudget(e.target.value)}
                  placeholder="Amount (₹)"
                  className="glass-input w-36 rounded-xl px-3 py-1.5 text-xs"
                  autoFocus
                />
                <button
                  type="submit"
                  className="accent-btn rounded-xl px-3 py-1.5 text-xs font-semibold"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingBudget(false)}
                  className="glass-panel rounded-xl px-3 py-1.5 text-xs font-medium"
                >
                  Cancel
                </button>
              </form>
            )}
          </div>

          <div className="neu-inset mt-4 h-3 w-full overflow-hidden rounded-full p-0.5">
            <div
              style={{
                width: `${clampedBudget}%`,
                backgroundColor: totals.pct > 100 ? '#e11d48' : 'var(--accent-primary)',
              }}
              className="h-full rounded-full transition-all duration-500"
            />
          </div>
        </section>

        {/* Add Transaction + Ledger */}
        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="glass-panel animate-card-enter rounded-2xl p-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Add Transaction</h2>
              <div className="neu-inset grid grid-cols-2 rounded-xl p-1 text-xs">
                <button
                  type="button"
                  onClick={() => handleTxTypeChange('expense')}
                  className={`rounded-lg px-3 py-1 font-semibold transition ${
                    !isIncomeTab
                      ? 'bg-white text-rose-600 shadow-sm dark:bg-slate-800 dark:text-rose-400'
                      : 'text-slate-500'
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => handleTxTypeChange('income')}
                  className={`rounded-lg px-3 py-1 font-semibold transition ${
                    isIncomeTab
                      ? 'bg-white text-emerald-600 shadow-sm dark:bg-slate-800 dark:text-emerald-400'
                      : 'text-slate-500'
                  }`}
                >
                  Income
                </button>
              </div>
            </div>

            {formError && (
              <div className="mt-3 rounded-xl border border-rose-300 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddTransaction} className="mt-4 space-y-3.5" noValidate>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Title
                </label>
                <input
                  ref={titleRef}
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={isIncomeTab ? 'e.g. Monthly Budget Allocation' : 'e.g. Office Supplies'}
                  className="glass-input mt-1 w-full rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Merchant / Vendor
                </label>
                <input
                  type="text"
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  placeholder={isIncomeTab ? 'e.g. Finance Dept / Client' : 'e.g. BigBasket, Swiggy, Amazon'}
                  className="glass-input mt-1 w-full rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="glass-input mt-1 w-full rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="glass-input mt-1 w-full rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Category
                  </label>
                  <button
                    type="button"
                    onClick={() => setCustomCatMode((m) => !m)}
                    className="accent-text text-[11px] font-semibold hover:underline"
                  >
                    {customCatMode ? 'Use presets' : '+ Custom category'}
                  </button>
                </div>

                {!customCatMode ? (
                  <ThemedSelect
                    className="mt-1"
                    value={category}
                    options={isIncomeTab ? INCOME_CATS : EXPENSE_CATS}
                    onChange={setCategory}
                    ariaLabel="Select category"
                  />
                ) : (
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Enter custom category"
                    className="glass-input mt-1 w-full rounded-xl px-3.5 py-2 text-sm"
                  />
                )}
              </div>

              <button
                type="submit"
                className="accent-btn inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" />
                <span>Add {isIncomeTab ? 'Income' : 'Expense'}</span>
              </button>
            </form>
          </div>

          {/* Transaction History */}
          <div className="glass-panel animate-card-enter rounded-2xl p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold">Transactions</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {filteredTransactions.length} of {transactions.length} entries
                </p>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, vendor, category..."
                className="glass-input w-full rounded-xl px-3 py-1.5 text-xs sm:w-56"
              />
            </div>

            {filteredTransactions.length === 0 ? (
              <div className="neu-inset mt-4 rounded-2xl p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                {transactions.length === 0
                  ? 'No transactions yet. Add an expense or income on the left.'
                  : 'No transactions match your search.'}
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {filteredTransactions.map((tx) => {
                  const isInc = tx.type === 'income';
                  const isEditing = editingTxId === tx.id;

                  if (isEditing) {
                    return (
                      <li key={tx.id} className="neu-inset rounded-2xl p-4">
                        <form onSubmit={(e) => handleSaveEditedTx(e, tx.id)} className="space-y-3">
                          {editError && (
                            <p className="text-xs font-medium text-rose-500">{editError}</p>
                          )}
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              placeholder="Title"
                              className="glass-input rounded-xl px-3 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              value={editVendor}
                              onChange={(e) => setEditVendor(e.target.value)}
                              placeholder="Merchant / Vendor"
                              className="glass-input rounded-xl px-3 py-1.5 text-xs"
                            />
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={editAmount}
                              onChange={(e) => setEditAmount(e.target.value)}
                              placeholder="Amount (₹)"
                              className="glass-input rounded-xl px-3 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value)}
                              placeholder="Category"
                              className="glass-input rounded-xl px-3 py-1.5 text-xs"
                            />
                            <input
                              type="date"
                              value={editDate}
                              onChange={(e) => setEditDate(e.target.value)}
                              className="glass-input rounded-xl px-3 py-1.5 text-xs"
                            />
                          </div>

                          {isInc && (
                            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/20 p-2.5 text-xs">
                              <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={editReturnAmount}
                                onChange={(e) => setEditReturnAmount(e.target.value)}
                                placeholder="Return / deduct ₹"
                                className="glass-input w-36 rounded-lg px-2.5 py-1 text-xs"
                              />
                              <button
                                type="button"
                                onClick={handleApplyReturnDeduction}
                                className="glass-panel rounded-lg px-2.5 py-1 text-xs font-semibold"
                              >
                                Deduct Return
                              </button>
                              <label className="ml-auto inline-flex items-center gap-1.5 text-[11px]">
                                <input
                                  type="checkbox"
                                  checked={editAddLeftToBudget}
                                  onChange={(e) => setEditAddLeftToBudget(e.target.checked)}
                                />
                                Add left amount to budget
                              </label>
                            </div>
                          )}

                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={cancelEditingTx}
                              className="glass-panel rounded-xl px-3 py-1.5 text-xs font-medium"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="accent-btn rounded-xl px-3 py-1.5 text-xs font-semibold"
                            >
                              Save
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
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                            isInc
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : 'bg-rose-500/15 text-rose-500'
                          }`}
                        >
                          {isInc ? (
                            <ArrowUpRight className="h-4 w-4" />
                          ) : (
                            <ArrowDownRight className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{tx.title}</p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {tx.vendor && (
                              <span className="accent-pill rounded-full px-2 py-0.5 font-medium">
                                {tx.vendor}
                              </span>
                            )}
                            <span className="rounded-full bg-slate-500/10 px-2 py-0.5 font-medium">
                              {tx.category}
                            </span>
                            <span>{tx.date}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm font-bold tabular-nums ${
                            isInc
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {isInc ? '+' : '-'}
                          {formatINR(tx.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => startEditingTx(tx)}
                          aria-label="Edit transaction"
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-black/5 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTx(tx.id)}
                          aria-label="Delete transaction"
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* HR Desk: Employee Leave Tracker & Notes */}
        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Employee Leave Tracker */}
          <div className="glass-panel animate-card-enter rounded-2xl p-5 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarDays className="accent-text h-4 w-4" />
                <h2 className="text-sm font-semibold">Employee Leave Tracker</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="accent-pill rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                  {leaves.length} on leave
                </span>
                <button
                  type="button"
                  onClick={() => exportLeavesCsv(leaves)}
                  disabled={leaves.length === 0}
                  title="Export on-leave employees to CSV"
                  className="glass-panel inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-medium transition hover:-translate-y-0.5 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowDownToLine className="accent-text h-3 w-3" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {leaveError && (
              <div className="mt-3 rounded-xl border border-rose-300 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
                {leaveError}
              </div>
            )}

            <form onSubmit={handleAddLeave} className="mt-4 space-y-3" noValidate>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={empName}
                  onChange={(e) => setEmpName(e.target.value)}
                  placeholder="Employee name"
                  className="glass-input rounded-xl px-3 py-2 text-sm sm:col-span-2"
                />
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={leaveDays}
                  onChange={(e) => setLeaveDays(e.target.value)}
                  placeholder="Days"
                  className="glass-input rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Leave Category
                    </label>
                    <button
                      type="button"
                      onClick={() => setCustomLeaveMode((m) => !m)}
                      className="accent-text text-[11px] font-semibold hover:underline"
                    >
                      {customLeaveMode ? 'Use presets' : '+ Custom category'}
                    </button>
                  </div>
                  {!customLeaveMode ? (
                    <ThemedSelect
                      value={leaveType}
                      options={LEAVE_TYPES}
                      onChange={setLeaveType}
                      ariaLabel="Select leave category"
                    />
                  ) : (
                    <input
                      type="text"
                      value={customLeaveType}
                      onChange={(e) => setCustomLeaveType(e.target.value)}
                      placeholder="Enter custom leave type"
                      className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={leaveStartDate}
                    onChange={(e) => setLeaveStartDate(e.target.value)}
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="accent-btn inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Leave Entry</span>
              </button>
            </form>

            {leaves.length === 0 ? (
              <div className="neu-inset mt-4 rounded-2xl p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No employees on leave right now.
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {leaves.map((lv) => (
                  <li
                    key={lv.id}
                    className="glass-panel flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold">{lv.employee}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="accent-pill rounded-full px-2 py-0.5 font-medium">
                          {lv.days} {lv.days === 1 ? 'day' : 'days'}
                        </span>
                        <span className="rounded-full bg-slate-500/10 px-2 py-0.5 font-medium">
                          {lv.type}
                        </span>
                        <span>From {lv.startDate}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteLeave(lv.id)}
                      aria-label="Remove leave entry"
                      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* HR Notes */}
          <div className="glass-panel animate-card-enter rounded-2xl p-5 lg:col-span-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <StickyNote className="accent-text h-4 w-4" />
                <h2 className="text-sm font-semibold">HR Notes</h2>
              </div>
              <span className="accent-pill rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              </span>
            </div>

            {noteError && (
              <div className="mt-3 rounded-xl border border-rose-300 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
                {noteError}
              </div>
            )}

            <form onSubmit={handleAddNote} className="mt-4 space-y-3" noValidate>
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title (optional, e.g. Onboarding Reminder)"
                className="glass-input w-full rounded-xl px-3.5 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Write a quick HR note or follow-up..."
                className="glass-input w-full resize-none rounded-xl px-3.5 py-2 text-sm"
              />
              <button
                type="submit"
                className="accent-btn inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" />
                <span>Save Note</span>
              </button>
            </form>

            {notes.length === 0 ? (
              <div className="neu-inset mt-4 rounded-2xl p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No notes saved yet.
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {notes.map((nt) => (
                  <li
                    key={nt.id}
                    className="glass-panel flex items-start justify-between gap-3 rounded-2xl px-4 py-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold">{nt.title}</p>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {nt.createdAt}
                        </span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-300">
                        {nt.body}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(nt.id)}
                      aria-label="Delete note"
                      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --accent-primary: #4f46e5;
  --accent-hover: #4338ca;
  --accent-soft: rgba(79, 70, 229, 0.12);
  --accent-glow: rgba(99, 102, 241, 0.25);
  --accent-dark-text: #a5b4fc;

  --lg-surface: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.78) 0%,
    rgba(248, 250, 252, 0.62) 55%,
    rgba(255, 255, 255, 0.72) 100%
  );
  --lg-header: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.86) 0%,
    rgba(248, 250, 252, 0.72) 100%
  );
  --lg-inset: rgba(241, 245, 249, 0.72);
  --lg-border: rgba(148, 163, 184, 0.28);
  --lg-shadow:
    0 12px 30px -12px rgba(15, 23, 42, 0.12),
    0 2px 8px -2px rgba(15, 23, 42, 0.05),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.dark {
  --lg-surface: linear-gradient(
    145deg,
    rgba(30, 41, 59, 0.62) 0%,
    rgba(15, 23, 42, 0.48) 55%,
    rgba(30, 41, 59, 0.56) 100%
  );
  --lg-header: linear-gradient(
    180deg,
    rgba(15, 23, 42, 0.82) 0%,
    rgba(15, 23, 42, 0.62) 100%
  );
  --lg-inset: rgba(2, 6, 23, 0.48);
  --lg-border: rgba(255, 255, 255, 0.15);
  --lg-shadow:
    0 18px 38px -12px rgba(0, 0, 0, 0.6),
    inset 0 1px 0 rgba(255, 255, 255, 0.16);
}

body {
  min-height: 100vh;
  background:
    radial-gradient(circle at 12% 14%, var(--accent-soft), transparent 45%),
    radial-gradient(circle at 86% 24%, rgba(100, 116, 139, 0.14), transparent 45%),
    linear-gradient(135deg, #e2e8f0 0%, #f1f5f9 50%, #e5e9f2 100%);
  background-attachment: fixed;
  -webkit-font-smoothing: antialiased;
}

.dark body {
  background:
    radial-gradient(circle at 12% 14%, var(--accent-soft), transparent 45%),
    radial-gradient(circle at 86% 22%, rgba(30, 58, 138, 0.18), transparent 45%),
    linear-gradient(135deg, #020617 0%, #0b1120 55%, #0f172a 100%);
  background-attachment: fixed;
}

.glass-panel {
  background: var(--lg-surface);
  backdrop-filter: blur(22px) saturate(135%);
  -webkit-backdrop-filter: blur(22px) saturate(135%);
  border: 1px solid var(--lg-border);
  box-shadow: var(--lg-shadow);
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease;
}

.glass-header {
  background: var(--lg-header);
  backdrop-filter: blur(26px) saturate(140%);
  -webkit-backdrop-filter: blur(26px) saturate(140%);
  border-bottom: 1px solid var(--lg-border);
  box-shadow: 0 8px 24px -12px rgba(15, 23, 42, 0.12);
}

.glass-input {
  background: var(--lg-inset);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--lg-border);
  box-shadow: inset 0 1px 3px rgba(15, 23, 42, 0.06);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.glass-input:focus {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.neu-inset {
  background: var(--lg-inset);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--lg-border);
  box-shadow: inset 0 2px 6px rgba(15, 23, 42, 0.07);
}

.accent-text {
  color: var(--accent-primary);
}

.dark .accent-text {
  color: var(--accent-dark-text);
}

.accent-pill {
  background: var(--accent-soft);
  color: var(--accent-primary);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.dark .accent-pill {
  color: var(--accent-dark-text);
}

.accent-btn {
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-hover));
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.35);
  box-shadow:
    0 10px 24px -8px var(--accent-glow),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease, filter 0.2s ease;
}

.accent-btn:hover {
  filter: brightness(1.06);
  box-shadow: 0 14px 28px -8px var(--accent-glow);
}

@keyframes cardEnter {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes auraPulse {
  0%, 100% {
    opacity: 0.35;
    transform: scale(1);
  }
  50% {
    opacity: 0.55;
    transform: scale(1.05);
  }
}

@keyframes logoFloat {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-2px);
  }
}

@keyframes flowShimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

.animate-card-enter {
  animation: cardEnter 0.25s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.animate-aura-pulse {
  animation: auraPulse 7s ease-in-out infinite;
}

.animate-logo-float {
  animation: logoFloat 4s ease-in-out infinite;
}

.animate-flow-shimmer {
  animation: flowShimmer 3.2s infinite;
}

.themed-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.themed-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.themed-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.35);
  border-radius: 9999px;
}

.themed-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(148, 163, 184, 0.6);
}
