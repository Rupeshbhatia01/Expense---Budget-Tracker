import { useState, useEffect } from 'react';
import { Plus, Check } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TRANSACTION_TYPES,
} from '../constants/budget.js';
import { validateTransactionInput } from '../utils/validation.js';

function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function TransactionForm({
  onSubmit,
  initialValues = null,
  onCancel,
  titleInputRef,
  idPrefix = 'tx',
}) {
  const isEditMode = Boolean(initialValues);

  const [type, setType] = useState(
    initialValues?.type || TRANSACTION_TYPES.EXPENSE
  );
  const [title, setTitle] = useState(initialValues?.title || '');
  const [amount, setAmount] = useState(
    initialValues ? String(initialValues.amount) : ''
  );
  const [category, setCategory] = useState(
    initialValues?.category || EXPENSE_CATEGORIES[0]
  );
  const [date, setDate] = useState(initialValues?.date || getTodayIsoDate());
  const [errors, setErrors] = useState({});

  const availableCategories =
    type === TRANSACTION_TYPES.INCOME ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  useEffect(() => {
    if (initialValues) {
      setType(initialValues.type);
      setTitle(initialValues.title);
      setAmount(String(initialValues.amount));
      setCategory(initialValues.category);
      setDate(initialValues.date);
      setErrors({});
    }
  }, [initialValues]);

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const nextCategories =
      nextType === TRANSACTION_TYPES.INCOME
        ? INCOME_CATEGORIES
        : EXPENSE_CATEGORIES;
    if (!nextCategories.includes(category)) {
      setCategory(nextCategories[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateTransactionInput({
      title,
      amount,
      category,
      date,
      type,
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    onSubmit({
      title: title.trim(),
      amount: Number(amount),
      category,
      date,
      type,
    });

    if (!isEditMode) {
      setTitle('');
      setAmount('');
      setErrors({});
    }
  };

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <span className="block text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Transaction Type
        </span>
        <div
          role="group"
          aria-label="Transaction type"
          className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-lg border border-zinc-200/80 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <button
            type="button"
            onClick={() => handleTypeChange(TRANSACTION_TYPES.EXPENSE)}
            aria-pressed={type === TRANSACTION_TYPES.EXPENSE}
            className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              type === TRANSACTION_TYPES.EXPENSE
                ? 'bg-white text-rose-600 shadow-sm dark:bg-[#18181B] dark:text-rose-400'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                type === TRANSACTION_TYPES.EXPENSE
                  ? 'bg-rose-500'
                  : 'bg-transparent'
              }`}
            />
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange(TRANSACTION_TYPES.INCOME)}
            aria-pressed={type === TRANSACTION_TYPES.INCOME}
            className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              type === TRANSACTION_TYPES.INCOME
                ? 'bg-white text-emerald-600 shadow-sm dark:bg-[#18181B] dark:text-emerald-400'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                type === TRANSACTION_TYPES.INCOME
                  ? 'bg-emerald-500'
                  : 'bg-transparent'
              }`}
            />
            Income
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-title`}
          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          Title
        </label>
        <input
          ref={titleInputRef}
          id={`${idPrefix}-title`}
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            clearFieldError('title');
          }}
          placeholder="e.g., 20L Water Can or Salary"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? `${idPrefix}-title-error` : undefined}
          className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
        />
        {errors.title && (
          <p
            id={`${idPrefix}-title-error`}
            role="alert"
            className="mt-1 text-xs text-rose-600 dark:text-rose-400"
          >
            {errors.title}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${idPrefix}-amount`}
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Amount (INR)
          </label>
          <input
            id={`${idPrefix}-amount`}
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              clearFieldError('amount');
            }}
            placeholder="0.00"
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={
              errors.amount ? `${idPrefix}-amount-error` : undefined
            }
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-sm text-zinc-900 tabular-nums placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
          />
          {errors.amount && (
            <p
              id={`${idPrefix}-amount-error`}
              role="alert"
              className="mt-1 text-xs text-rose-600 dark:text-rose-400"
            >
              {errors.amount}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-date`}
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Date
          </label>
          <input
            id={`${idPrefix}-date`}
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              clearFieldError('date');
            }}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={
              errors.date ? `${idPrefix}-date-error` : undefined
            }
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-sm text-zinc-900 tabular-nums transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
          />
          {errors.date && (
            <p
              id={`${idPrefix}-date-error`}
              role="alert"
              className="mt-1 text-xs text-rose-600 dark:text-rose-400"
            >
              {errors.date}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-category`}
          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          Category
        </label>
        <select
          id={`${idPrefix}-category`}
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            clearFieldError('category');
          }}
          aria-invalid={Boolean(errors.category)}
          aria-describedby={
            errors.category ? `${idPrefix}-category-error` : undefined
          }
          className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-sm text-zinc-900 transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
        >
          {availableCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        {errors.category && (
          <p
            id={`${idPrefix}-category-error`}
            role="alert"
            className="mt-1 text-xs text-rose-600 dark:text-rose-400"
          >
            {errors.category}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 pt-1.5">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#121215] sm:w-auto sm:flex-1"
        >
          {isEditMode ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Save Changes</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Entry</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
