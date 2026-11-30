import { useState, useEffect } from 'react';
import { PlusCircle, Save } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TRANSACTION_TYPES,
} from '../constants/budget.js';
import { validateTransactionInput } from '../utils/validation.js';

/**
 * Returns today's local date in YYYY-MM-DD format.
 *
 * @returns {string} ISO date string.
 */
function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Reusable form for adding a new transaction or editing an existing one.
 *
 * @param {Object} props
 * @param {(data: Omit<import('../utils/finance.js').Transaction, 'id'>) => void} props.onSubmit - Submit handler called with validated transaction data.
 * @param {import('../utils/finance.js').Transaction | null} [props.initialValues=null] - Existing transaction when editing.
 * @param {() => void} [props.onCancel] - Optional cancel callback (shown in edit mode).
 * @param {import('react').RefObject<HTMLInputElement>} [props.titleInputRef] - Optional ref for focusing the title input.
 * @param {string} [props.idPrefix='tx'] - Prefix for input IDs to prevent duplicate IDs when mounted twice.
 * @returns {JSX.Element} Transaction form element.
 */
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
        <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          Transaction Type
        </span>
        <div
          role="group"
          aria-label="Transaction type"
          className="mt-1.5 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
        >
          <button
            type="button"
            onClick={() => handleTypeChange(TRANSACTION_TYPES.EXPENSE)}
            aria-pressed={type === TRANSACTION_TYPES.EXPENSE}
            className={`rounded-md py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              type === TRANSACTION_TYPES.EXPENSE
                ? 'bg-white text-rose-600 shadow-sm dark:bg-slate-900 dark:text-rose-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange(TRANSACTION_TYPES.INCOME)}
            aria-pressed={type === TRANSACTION_TYPES.INCOME}
            className={`rounded-md py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              type === TRANSACTION_TYPES.INCOME
                ? 'bg-white text-emerald-600 shadow-sm dark:bg-slate-900 dark:text-emerald-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Income
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-title`}
          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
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
          placeholder="e.g., Grocery shopping"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? `${idPrefix}-title-error` : undefined}
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${idPrefix}-amount`}
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Amount (USD)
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
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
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
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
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
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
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
          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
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
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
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

      <div className="flex items-center justify-end gap-2 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-600 dark:focus-visible:ring-offset-slate-900 sm:w-auto sm:flex-1"
        >
          {isEditMode ? (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Changes</span>
            </>
          ) : (
            <>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>Add Transaction</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
