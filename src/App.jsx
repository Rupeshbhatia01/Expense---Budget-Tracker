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
    const spaceBelow =
