import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { TransactionForm } from './TransactionForm.jsx';

/**
 * Accessible modal dialog for editing an existing transaction.
 * Supports closing via Escape key, backdrop click, or close button.
 *
 * @param {Object} props
 * @param {import('../utils/finance.js').Transaction | null} props.transaction - Transaction being edited, or null when closed.
 * @param {(id: string, updates: Omit<import('../utils/finance.js').Transaction, 'id'>) => void} props.onSave - Save callback.
 * @param {() => void} props.onClose - Close callback.
 * @returns {JSX.Element | null} Modal dialog or null.
 */
export function EditTransactionModal({ transaction, onSave, onClose }) {
  const titleInputRef = useRef(null);

  useEffect(() => {
    if (!transaction) return;

    titleInputRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [transaction, onClose]);

  if (!transaction) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-modal-title"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="edit-modal-title"
            className="text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            Edit Transaction
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <TransactionForm
          idPrefix="edit-tx"
          initialValues={transaction}
          titleInputRef={titleInputRef}
          onCancel={onClose}
          onSubmit={(updates) => {
            onSave(transaction.id, updates);
            onClose();
          }}
        />
      </div>
    </div>
  );
}
