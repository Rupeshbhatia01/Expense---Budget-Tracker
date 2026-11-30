import { useState } from 'react';
import { Plus, ListFilter } from 'lucide-react';

const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Utilities',
  'Transport',
  'Housing & Rent',
  'Healthcare',
  'Shopping',
  'Entertainment',
  'Other',
];

const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Business',
  'Investments',
  'Gift / Bonus',
  'Other',
];

const CUSTOM_OPTION_VALUE = '__custom__';

export function TransactionForm({
  idPrefix = 'tx',
  titleInputRef,
  onSubmit,
  initialValues = null,
  submitLabel = 'Add Transaction',
  onCancel = null,
}) {
  const initialType = initialValues?.type || 'expense';
  const presetList =
    initialType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const initialCat = initialValues?.category || presetList[0];
  const startsAsCustom =
    Boolean(initialValues?.category) && !presetList.includes(initialValues.category);

  const [type, setType] = useState(initialType);
  const [title, setTitle] = useState(initialValues?.title || '');
  const [amount, setAmount] = useState(
    initialValues?.amount ? String(initialValues.amount) : ''
  );
  const [isCustomCategory, setIsCustomCategory] = useState(startsAsCustom);
  const [selectedCategory, setSelectedCategory] = useState(
    startsAsCustom ? CUSTOM_OPTION_VALUE : initialCat
  );
  const [customCategory, setCustomCategory] = useState(
    startsAsCustom ? initialCat : ''
  );
  const [date, setDate] = useState(
    initialValues?.date || new Date().toISOString().slice(0, 10)
  );
  const [error, setError] = useState('');

  const activePresets =
    type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType) => {
    setType(nextType);
    setError('');
    if (!isCustomCategory) {
      const nextList =
        nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      setSelectedCategory(nextList[0]);
    }
  };

  const handleDropdownChange = (value) => {
    if (value === CUSTOM_OPTION_VALUE) {
      setIsCustomCategory(true);
      setSelectedCategory(CUSTOM_OPTION_VALUE);
      setCustomCategory('');
    } else {
      setIsCustomCategory(false);
      setSelectedCategory(value);
    }
  };

  const handleSwitchToPresets = () => {
    setIsCustomCategory(false);
    setSelectedCategory(activePresets[0]);
    setCustomCategory('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const cleanTitle = title.trim();
    const numericAmount = Number(amount);
    const finalCategory = isCustomCategory
      ? customCategory.trim()
      : selectedCategory;

    if (!cleanTitle) {
      setError('Please enter a title or description.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }
    if (!finalCategory) {
      setError('Please select or type a category name.');
      return;
    }
    if (!date) {
      setError('Please select a valid date.');
      return;
    }

    onSubmit({
      title: cleanTitle,
      amount: numericAmount,
      category: finalCategory,
      date,
      type,
    });

    if (!initialValues) {
      setTitle('');
      setAmount('');
      if (isCustomCategory) {
        setCustomCategory('');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Transaction Type Toggle */}
      <div>
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Transaction Type
        </span>
        <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-lg border border-zinc-200/80 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition ${
              type === 'expense'
                ? 'bg-white text-rose-600 shadow-sm dark:bg-[#18181B] dark:text-rose-400'
                : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            <span>Expense</span>
          </button>

          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition ${
              type === 'income'
                ? 'bg-white text-emerald-600 shadow-sm dark:bg-[#18181B] dark:text-emerald-400'
                : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>Income</span>
          </button>
        </div>
      </div>

      {/* Title */}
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
          onChange={(e) => setTitle(e.target.value)}
          placeholder={
            type === 'income'
              ? 'e.g., Monthly Salary or Client Project'
              : 'e.g., 20L Water Can or Groceries'
          }
          className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
        />
      </div>

      {/* Amount & Date */}
      <div className="grid grid-cols-2 gap-3">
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
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-sm text-zinc-900 tabular-nums placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
          />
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
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-sm text-zinc-900 tabular-nums transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
          />
        </div>
      </div>

      {/* Category: Select Preset OR Type Custom */}
      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor={`${idPrefix}-category`}
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Category
          </label>

          {isCustomCategory ? (
            <button
              type="button"
              onClick={handleSwitchToPresets}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 hover:underline dark:text-emerald-400"
            >
              <ListFilter className="h-3 w-3" />
              <span>Choose from list</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleDropdownChange(CUSTOM_OPTION_VALUE)}
              className="text-[11px] font-medium text-emerald-600 hover:underline dark:text-emerald-400"
            >
              + Type custom
            </button>
          )}
        </div>

        {isCustomCategory ? (
          <input
            id={`${idPrefix}-category`}
            type="text"
            value={customCategory}
            onChange={(e) => setCustomCategory(e.target.value)}
            placeholder={
              type === 'income'
                ? 'Type custom income category (e.g., Rental, Dividends)'
                : 'Type custom expense category (e.g., Pet Care, Gym)'
            }
            autoFocus
            className="mt-1 w-full rounded-lg border border-emerald-500/60 bg-zinc-50/70 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-emerald-500/50 dark:bg-zinc-900/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-900"
          />
        ) : (
          <select
            id={`${idPrefix}-category`}
            value={selectedCategory}
            onChange={(e) => handleDropdownChange(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-sm text-zinc-900 transition focus:border-emerald-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100 dark:focus:border-emerald-500 dark:focus:bg-zinc-900"
          >
            {activePresets.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
            <option value={CUSTOM_OPTION_VALUE}>+ Custom Category...</option>
          </select>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/80 dark:bg-rose-950/50 dark:text-rose-300"
        >
          {error}
        </p>
      )}

      <div className="flex items-center gap-2 pt-1">
        <button
          type="submit"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{submitLabel}</span>
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
