/**
 * Initial hydration skeleton UI displayed while localStorage state settles.
 *
 * @returns {JSX.Element} Accessible loading skeleton.
 */
export function LoadingSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your budget dashboard"
      className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8"
    >
      <span className="sr-only">Loading budget tracker...</span>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 h-7 w-32 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
      <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-4" />
        <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-8" />
      </div>
    </div>
  );
}
