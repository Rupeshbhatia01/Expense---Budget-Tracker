import { AlertTriangle, X } from 'lucide-react';

/**
 * Dismissible alert banner shown when localStorage contains corrupted or invalid data.
 *
 * @param {Object} props
 * @param {string | null} props.message - Error message to display, or null if none.
 * @param {() => void} props.onDismiss - Callback to dismiss the alert.
 * @returns {JSX.Element | null} Alert banner or null.
 */
export function StorageAlert({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle
          className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
          aria-hidden="true"
        />
        <p>{message}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss storage warning"
        className="rounded-md p-1 text-amber-700 transition hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-amber-300 dark:hover:bg-amber-900/60"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
