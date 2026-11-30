import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { TransactionForm } from './TransactionForm.jsx';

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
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
        className="w-full max-w-md rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#121215]"
      >
        <div className="mb-5 flex items-center justify-between border-b border-zinc-200/80 pb-3.5 dark:border-zinc-800/80">
          <div>
            <h2
              id="edit-modal-title"
              className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
            >
              Edit Transaction
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Update entry details or category classification
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-zinc-500 transition hover:border-zinc-200 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-zinc-400 dark:hover:border-zinc-800 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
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
