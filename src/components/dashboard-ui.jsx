"use client";

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, hint }) {
  return (
    <div className="card-panel p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-stone-500 dark:text-stone-400">{label}</p>
        {Icon && (
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950">
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">{value ?? 0}</p>
      {hint && <p className="mt-1 text-xs text-stone-400">{hint}</p>}
    </div>
  );
}

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
  approved: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200",
  accepted: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
  cancelled: "bg-stone-200 text-stone-700 dark:bg-stone-700 dark:text-stone-200",
  completed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  paid: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200",
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200";
  return <span className={`badge capitalize ${style}`}>{status || "—"}</span>;
}

export function RoleBadge({ role }) {
  const styles = {
    admin: "bg-red-600 text-white",
    vendor: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
    user: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200",
  };
  return <span className={`badge capitalize ${styles[role] || styles.user}`}>{role}</span>;
}

export function PremiumBadge({ premium }) {
  return premium ? (
    <span className="badge bg-red-600 text-white">Premium</span>
  ) : (
    <span className="badge bg-stone-200 text-stone-600 dark:bg-stone-700 dark:text-stone-300">Free</span>
  );
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="card-panel flex flex-col items-center justify-center px-6 py-14 text-center">
      <h3 className="text-base font-semibold text-stone-900 dark:text-stone-50">{title}</h3>
      {message && <p className="mt-1 max-w-md text-sm text-stone-500 dark:text-stone-400">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card-panel border-red-200 px-6 py-10 text-center dark:border-red-900" role="alert">
      <h3 className="font-semibold text-red-700 dark:text-red-300">Something went wrong</h3>
      <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-4">
          Try again
        </button>
      )}
    </div>
  );
}

export function ConfirmModal({ open, title, message, confirmLabel = "Delete", onConfirm, onCancel, busy }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true">
      <div className="card-panel w-full max-w-md p-6">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">{title}</h2>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} disabled={busy} className="btn-secondary">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={busy} className="btn-primary">
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-3" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton h-16 w-full" />
      ))}
    </div>
  );
}
