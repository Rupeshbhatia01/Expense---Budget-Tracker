import { useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen.jsx';
import { BudgetProgress } from './components/BudgetProgress.jsx';
import { EditTransactionModal } from './components/EditTransactionModal.jsx';
import { FilterBar } from './components/FilterBar.jsx';
import { Header } from './components/Header.jsx';
import { LoadingSkeleton } from './components/LoadingSkeleton.jsx';
import { ProductAnalytics } from './components/ProductAnalytics.jsx';
import { StorageAlert } from './components/StorageAlert.jsx';
import { SummaryCards } from './components/SummaryCards.jsx';
import { TransactionForm } from './components/TransactionForm.jsx';
import { TransactionList } from './components/TransactionList.jsx';
import { useAuth } from './hooks/useAuth.js';
import { useBudgetTracker } from './hooks/useBudgetTracker.js';
import { useTheme } from './hooks/useTheme.js';
import {
  downloadCsv,
  parseCsvToTransactions,
  transactionsToCsv,
} from './utils/csv.js';
import { filterTransactions } from './utils/filters.js';
import { calculateSummary, formatCurrency } from './utils/finance.js';

const INITIAL_FILTERS = {
  search: '',
  category: 'all',
  type: 'all',
};

function DailyCashflowBars({ transactions }) {
  const dailyData = useMemo(() => {
    const map = new Map();
    for (const tx of transactions) {
      if (!tx.date) continue;
      const entry = map.get(tx.date) || { date: tx.date, income: 0, expense: 0 };
      if (tx.type === 'income') entry.income += Number(tx.amount) || 0;
      else entry.expense += Number(tx.amount) || 0;
      map.set(tx.date, entry);
    }
    return Array.from(map.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-10);
  }, [transactions]);

  if (dailyData.length === 0) return null;

  const maxVal = Math.max(
    ...dailyData.map((d) => Math.max(d.income, d.expense)),
    1
  );

  return (
    <div className="mb-4 rounded-lg border border-zinc-200/70 bg-zinc-50/70 p-3.5 dark:border-zinc-800/80 dark:bg-zinc-900/50">
      <div className="mb-2.5 flex items-center justify-between text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
        <span>Recent Daily Cashflow</span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Income
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-500" /> Expense
          </span>
        </div>
      </div>

      <div className="flex h-20 items-end gap-2 pt-2">
        {dailyData.map((day) => {
          const incH = Math.round((day.income / maxVal) * 100);
          const expH = Math.round((day.expense / maxVal) * 100);
          return (
            <div
              key={day.date}
              className="group flex flex-1 flex-col items-center gap-1"
              title={`${day.date} · In: ${formatCurrency(day.income)} | Out: ${formatCurrency(day.expense)}`}
            >
              <div className="flex h-14 w-full items-end justify-center gap-0.5">
                {day.income > 0 && (
                  <div
                    style={{ height: `${Math.max(incH, 10)}%` }}
                    className="w-2 rounded-t bg-emerald-500/90 transition-all group-hover:bg-emerald-400"
                  />
                )}
                {day.expense > 0 && (
                  <div
                    style={{ height: `${Math.max(expH, 10)}%` }}
                    className="w-2 rounded-t bg-rose-500/90 transition-all group-hover:bg-rose-400"
                  />
                )}
              </div>
              <span className="text-[10px] text-zinc-400 tabular-nums">
                {day.date.slice(5)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function App() {
  const { isDark, toggleTheme } = useTheme();
  const { user, signIn, signUp, signInDemo, signOut } = useAuth();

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
    resetAllData,
  } = useBudgetTracker(user?.id);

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

  if (!user) {
    return (
      <AuthScreen
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onSignIn={signIn}
        onSignUp={signUp}
        onSignInDemo={signInDemo}
      />
    );
  }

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

  const handleResetAll = () => {
    resetAllData();
    setFilters(INITIAL_FILTERS);
    setImportStatus({
      type: 'success',
      message: 'All totals, transactions, and monthly budget have been reset to ₹0.00.',
    });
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
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 transition-colors dark:bg-[#09090B] dark:text-zinc-100">
      <Header
        user={user}
        onSignOut={() => {
          setImportStatus(null);
          setFilters(INITIAL_FILTERS);
          signOut();
        }}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onImportCsv={handleImportCsv}
        onExportCsv={handleExportCsv}
        onResetAll={handleResetAll}
        canReset={transactions.length > 0 || monthlyBudget > 0}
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
                  ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-900/80 dark:bg-rose-950/50 dark:text-rose-200'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-900/80 dark:bg-emerald-950/50 dark:text-emerald-200'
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
                className="rounded-md p-1 transition hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:bg-white/10"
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

          <ProductAnalytics
            transactions={transactions}
            monthlyBudget={monthlyBudget}
            totalExpenses={summary.totalExpenses}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section
              aria-label="Add transaction"
              className="rounded-xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800/90 dark:bg-[#121215] lg:col-span-4 lg:self-start"
            >
              <h2 className="mb-4 text-base font-semibold text-zinc-900 dark:text-zinc-100">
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
              className="rounded-xl border border-zinc-200/90 bg-white p-5 shadow-sm dark:border-zinc-800/90 dark:bg-[#121215] lg:col-span-8"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Transactions
                </h2>
                <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 tabular-nums dark:bg-zinc-900 dark:text-zinc-400">
                  {filteredTransactions.length} of {transactions.length} shown
                </span>
              </div>

              <DailyCashflowBars transactions={filteredTransactions} />

              <FilterBar
                filters={filters}
                onFilterChange={setFilters}
                onClearFilters={handleClearFilters}
                hasActiveFilters={hasActiveFilters}
                transactions={transactions}
              />

              <div className="mt-3">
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
