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

  const isIncome = type === 'income';

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Animated Sliding Segmented Tabs: Expense / Income */}
      <div>
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Transaction Type
        </span>
        <div
          role="tablist"
          aria-label="Transaction type"
          className="glass-input relative mt-1.5 grid grid-cols-2 rounded-xl p-1"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm transition-transform duration-300 ease-out dark:bg-slate-800 ${
              isIncome ? 'translate-x-[calc(100%+4px)]' : 'translate-x-0'
            }`}
          />

          <button
            type="button"
            role="tab"
            aria-selected={!isIncome}
            onClick={() => handleTypeChange('expense')}
            className={`relative z-10 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors duration-200 ${
              !isIncome
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full bg-rose-500 transition-transform duration-300 ${
                !isIncome ? 'scale-125 animate-pulse' : 'scale-90 opacity-60'
              }`}
            />
            <span>Expense</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={isIncome}
            onClick={() => handleTypeChange('income')}
            className={`relative z-10 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors duration-200 ${
              isIncome
                ? 'accent-text'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <span
              className={`accent-dot h-1.5 w-1.5 rounded-full transition-transform duration-300 ${
                isIncome ? 'scale-125 animate-pulse' : 'scale-90 opacity-60'
              }`}
            />
            <span>Income</span>
          </button>
        </div>
      </div>

      {/* Title */}
      <div>
        <label
          htmlFor={`${idPrefix}-title`}
          className="block text-xs font-medium text-slate-800 dark:text-slate-200"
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
            isIncome
              ? 'e.g., Monthly Salary or Client Project'
              : 'e.g., 20L Water Can or Groceries'
          }
          className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
      </div>

      {/* Amount & Date */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={`${idPrefix}-amount`}
            className="block text-xs font-medium text-slate-800 dark:text-slate-200"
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
            className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-date`}
            className="block text-xs font-medium text-slate-800 dark:text-slate-200"
          >
            Date
          </label>
          <input
            id={`${idPrefix}-date`}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm text-slate-900 tabular-nums dark:text-slate-100"
          />
        </div>
      </div>

      {/* Category: Select Preset OR Type Custom */}
      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor={`${idPrefix}-category`}
            className="block text-xs font-medium text-slate-800 dark:text-slate-200"
          >
            Category
          </label>

          {isCustomCategory ? (
            <button
              type="button"
              onClick={handleSwitchToPresets}
              className="accent-text inline-flex items-center gap-1 text-[11px] font-semibold transition hover:opacity-80"
            >
              <ListFilter className="h-3 w-3" />
              <span>Choose from list</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleDropdownChange(CUSTOM_OPTION_VALUE)}
              className="accent-text text-[11px] font-semibold transition hover:opacity-80"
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
              isIncome
                ? 'Type custom income category (e.g., Rental, Dividends)'
                : 'Type custom expense category (e.g., Pet Care, Gym)'
            }
            autoFocus
            className="glass-input animate-card-enter mt-1 w-full rounded-xl px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        ) : (
          <select
            id={`${idPrefix}-category`}
            value={selectedCategory}
            onChange={(e) => handleDropdownChange(e.target.value)}
            className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          >
            {activePresets.map((cat) => (
              <option key={cat} value={cat} className="bg-white dark:bg-slate-900">
                {cat}
              </option>
            ))}
            <option value={CUSTOM_OPTION_VALUE} className="bg-white dark:bg-slate-900">
              + Custom Category...
            </option>
          </select>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="animate-card-enter rounded-xl border border-rose-300 bg-rose-50/90 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/80 dark:bg-rose-950/60 dark:text-rose-300"
        >
          {error}
        </p>
      )}

      <div className="flex items-center gap-2 pt-1">
        <button
          type="submit"
          className="accent-btn group relative inline-flex flex-1 items-center justify-center gap-1.5 overflow-hidden rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
        >
          <span
            aria-hidden="true"
            className="animate-flow-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
          <Plus className="relative h-4 w-4" aria-hidden="true" />
          <span className="relative">{submitLabel}</span>
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="glass-panel rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-white/80 active:scale-[0.98] dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
