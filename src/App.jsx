import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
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
  link.download = `hr-desk-employee-records-${today}.csv`;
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
  const [leaveType, setLeaveType] = useState(LEAVE_TYPES[0]);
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
    if (!cleanName) {
      setLeaveError('Please enter employee name.');
      return;
    }
    if (!Number.isFinite(days) || days <= 0) {
      setLeaveError('Please enter valid leave days (e.g. 1 or 2.5).');
      return;
    }
    const newLeave = {
      id: `lv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      employee: cleanName,
      days,
      type: leaveType,
      startDate: leaveStartDate,
    };
    setLeaves((prev) => [newLeave, ...prev]);
    setEmpName('');
    setLeaveDays('1');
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
