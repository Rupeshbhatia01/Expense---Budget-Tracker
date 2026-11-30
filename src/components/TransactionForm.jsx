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
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#4A6154] dark:text-[#8DA897]">
          Transaction Type
        </span>
        <div
          role="tablist"
          aria-label="Transaction type"
          className="relative mt-1.5 grid grid-cols-2 rounded-xl border border-[#DCE7DC] bg-[#F4F7F4] p-1 dark:border-[#243B2D] dark:bg-[#0F1913]"
        >
          {/* Sliding active pill */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm ring-1 ring-black/5 transition-transform duration-300 ease-out dark:bg-[#183323] dark:ring-[#2E6B50]/60 ${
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
                : 'text-[#5C7365] hover:text-[#14261C] dark:text-[#7D9687] dark:hover:text-[#ECF3EE]'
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
                ? 'text-[#1B4332] dark:text-[#9EE870]'
                : 'text-[#5C7365] hover:text-[#14261C] dark:text-[#7D9687] dark:hover:text-[#ECF3EE]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full bg-[#1B4332] transition-transform duration-300 dark:bg-[#9EE870] ${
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
          className="block text-xs font-medium text-[#14261C] dark:text-[#DCEAE1]"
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
          className="mt-1 w-full rounded-xl border border-[#DCE7DC] bg-[#F4F7F4]/70 px-3 py-2 text-sm text-[#14261C] placeholder:text-[#7D9687] transition-all duration-200 hover:border-[#B9DFB0] focus:border-[#1B4332] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/25 dark:border-[#243B2D] dark:bg-[#0F1913] dark:text-[#ECF3EE] dark:placeholder:text-[#5C7365] dark:hover:border-[#2E6B50] dark:focus:border-[#9EE870] dark:focus:ring-[#9EE870]/20"
        />
      </div>

      {/* Amount & Date */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={`${idPrefix}-amount`}
            className="block text-xs font-medium text-[#14261C] dark:text-[#DCEAE1]"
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
            className="mt-1 w-full rounded-xl border border-[#DCE7DC] bg-[#F4F7F4]/70 px-3 py-2 text-sm text-[#14261C] tabular-nums placeholder:text-[#7D9687] transition-all duration-200 hover:border-[#B9DFB0] focus:border-[#1B4332] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/25 dark:border-[#243B2D] dark:bg-[#0F1913] dark:text-[#ECF3EE] dark:placeholder:text-[#5C7365] dark:hover:border-[#2E6B50] dark:focus:border-[#9EE870] dark:focus:ring-[#9EE870]/20"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-date`}
            className="block text-xs font-medium text-[#14261C] dark:text-[#DCEAE1]"
          >
            Date
          </label>
          <input
            id={`${idPrefix}-date`}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DCE7DC] bg-[#F4F7F4]/70 px-3 py-2 text-sm text-[#14261C] tabular-nums transition-all duration-200 hover:border-[#B9DFB0] focus:border-[#1B4332] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/25 dark:border-[#243B2D] dark:bg-[#0F1913] dark:text-[#ECF3EE] dark:hover:border-[#2E6B50] dark:focus:border-[#9EE870] dark:focus:ring-[#9EE870]/20"
          />
        </div>
      </div>

      {/* Category: Select Preset OR Type Custom */}
      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor={`${idPrefix}-category`}
            className="block text-xs font-medium text-[#14261C] dark:text-[#DCEAE1]"
          >
            Category
          </label>

          {isCustomCategory ? (
            <button
              type="button"
              onClick={handleSwitchToPresets}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B4332] transition hover:opacity-80 dark:text-[#9EE870]"
            >
              <ListFilter className="h-3 w-3" />
              <span>Choose from list</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleDropdownChange(CUSTOM_OPTION_VALUE)}
              className="text-[11px] font-semibold text-[#1B4332] transition hover:opacity-80 dark:text-[#9EE870]"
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
            className="animate-card-enter mt-1 w-full rounded-xl border border-[#1B4332]/50 bg-[#EAF5E6]/50 px-3 py-2 text-sm text-[#14261C] placeholder:text-[#5C7365] transition-all duration-200 focus:border-[#1B4332] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/25 dark:border-[#9EE870]/50 dark:bg-[#172B1F] dark:text-[#ECF3EE] dark:placeholder:text-[#7D9687] dark:focus:border-[#9EE870]"
          />
        ) : (
          <select
            id={`${idPrefix}-category`}
            value={selectedCategory}
            onChange={(e) => handleDropdownChange(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DCE7DC] bg-[#F4F7F4]/70 px-3 py-2 text-sm text-[#14261C] transition-all duration-200 hover:border-[#B9DFB0] focus:border-[#1B4332] focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/25 dark:border-[#243B2D] dark:bg-[#0F1913] dark:text-[#ECF3EE] dark:hover:border-[#2E6B50] dark:focus:border-[#9EE870]"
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
          className="animate-card-enter rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/80 dark:bg-rose-950/50 dark:text-rose-300"
        >
          {error}
        </p>
      )}

      <div className="flex items-center gap-2 pt-1">
        <button
          type="submit"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1B4332] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326] hover:shadow-md active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] dark:bg-[#9EE870] dark:text-[#0B120E] dark:hover:bg-[#89DB56]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{submitLabel}</span>
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#DCE7DC] bg-[#F4F7F4] px-3.5 py-2.5 text-sm font-medium text-[#4A6154] transition hover:bg-[#E6EFE6] active:scale-[0.98] dark:border-[#243B2D] dark:bg-[#172B1F] dark:text-[#9AB5A4]"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
