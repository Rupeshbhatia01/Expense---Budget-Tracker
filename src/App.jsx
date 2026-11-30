import { useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { BudgetProgress } from './components/BudgetProgress.jsx';
import { EditTransactionModal } from './components/EditTransactionModal.jsx';
import { FilterBar } from './components/FilterBar.jsx';
import { Header } from './components/Header.jsx';
import { LoadingSkeleton } from './components/LoadingSkeleton.jsx';
import { StorageAlert } from './components/StorageAlert.jsx';
import { SummaryCards } from './components/SummaryCards.jsx';
import { TransactionForm } from './components/TransactionForm.jsx';
import { TransactionList } from './components/TransactionList.jsx';
import { useBudgetTracker } from './hooks/useBudgetTracker.js';
import { useTheme } from './hooks/useTheme.js';
import {
  downloadCsv,
  parseCsvToTransactions,
  transactionsToCsv,
} from './utils/csv.js';
import { filterTransactions } from './utils/filters.js';
import { calculateSummary } from './utils/finance.js';

/** @type {import('./utils/filters.js').TransactionFilters} */
const INITIAL_FILTERS = {
  search: '',
  category: 'all',
  type: 'all',
};

/**
 * Root application component coordinating theme, budget state, derived summaries,
 * filtering, and accessible modal editing.
 *
 * @returns {JSX.Element} Root application UI.
 */
export function App() {
  const { isDark, toggleTheme } = useTheme();
  const {
    transactions,
    monthlyBudget,
    isLoading,
    storageError,
    dismissStorageError,
    addTransaction,
    importTransactions,
    updateTransaction,
    deleteTransaction,
    updateMonthlyBudget,
  } = useBudgetTracker();

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [importStatus, setImportStatus] = useState(null);
  const addTitleInputRef = useRef(null);

  const summary = useMemo(
    () => calculateSummary(transactions, monthlyBudget),
    [transactions, monthlyBudget]
  );

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, filters),
    [transactions, filters]
  );

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.category !== 'all' ||
    filters.type !== 'all';

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleQuickAdd = () => {
    addTitleInputRef.current?.focus();
  };

  const handleExportCsv = () => {
    if (filteredTransactions.length === 0) return;
    const csv = transactionsToCsv(filteredTransactions);
    const today = new Date().toISOString().slice(0, 10);
    const suffix = hasActiveFilters ? 'filtered' : 'all';
    downloadCsv(csv, `expense-tracker-${suffix}-${today}.csv`);
  };

  const handleImportCsv = (csvText) => {
    const result = parseCsvToTransactions(csvText);
    if (result.error) {
      setImportStatus({ type: 'error', message: result.error });
      return;
    }

    importTransactions(result.transactions);
    const skippedNote =
      result.skippedCount > 0
        ? ` (${result.skippedCount} invalid row${result.skippedCount === 1 ? '' : 's'} skipped)`
        : '';
    setImportStatus({
      type: 'success',
      message: `Imported ${result.transactions.length} transaction${result.transactions.length === 1 ? '' : 's'}${skippedNote}.`,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onImportCsv={handleImportCsv}
        onExportCsv={handleExportCsv}
        hasTransactions={filteredTransactions.length > 0}
        isFiltered={hasActiveFilters}
      />

      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <StorageAlert
            message={storageError}
            onDismiss={dismissStorageError}
          />

          {importStatus && (
            <div
              role={importStatus.type === 'error' ? 'alert' : 'status'}
              className={`flex items-start justify-between gap-3 rounded-xl border p-4 text-sm ${
                importStatus.type === 'error'
                  ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {importStatus.type === 'error' ? (
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                    aria-hidden="true"
                  />
                ) : (
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                )}
                <p>{importStatus.message}</p>
              </div>
              <button
                type="button"
                onClick={() => setImportStatus(null)}
                aria-label="Dismiss import notification"
                className="rounded-md p-1 transition hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <SummaryCards
            netBalance={summary.netBalance}
            totalIncome={summary.totalIncome}
            totalExpenses={summary.totalExpenses}
          />

          <BudgetProgress
            monthlyBudget={monthlyBudget}
            totalExpenses={summary.totalExpenses}
            remainingBudget={summary.remainingBudget}
            budgetPercentage={summary.budgetPercentage}
            budgetStatus={summary.budgetStatus}
            categoryBreakdown={summary.categoryBreakdown}
            onUpdateBudget={updateMonthlyBudget}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section
              aria-label="Add transaction"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-4 lg:self-start"
            >
              <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
                Add Transaction
              </h2>
              <TransactionForm
                idPrefix="add-tx"
                titleInputRef={addTitleInputRef}
                onSubmit={addTransaction}
              />
            </section>

            <section
              aria-label="Transaction history"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-8"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Transactions
                </h2>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {filteredTransactions.length} of {transactions.length} shown
                </span>
              </div>

              <FilterBar
                filters={filters}
                onFilterChange={setFilters}
                onClearFilters={handleClearFilters}
                hasActiveFilters={hasActiveFilters}
              />

              <div className="mt-2">
                <TransactionList
                  transactions={filteredTransactions}
                  totalCount={transactions.length}
                  onEdit={setEditingTransaction}
                  onDelete={deleteTransaction}
                  onQuickAdd={handleQuickAdd}
                  onClearFilters={handleClearFilters}
                />
              </div>
            </section>
          </div>
        </main>
      )}

      <EditTransactionModal
        transaction={editingTransaction}
        onSave={updateTransaction}
        onClose={() => setEditingTransaction(null)}
      />
    </div>
  );
}

export default App;
