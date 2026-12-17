"use client";

import { useCallback, useEffect, useState } from "react";
import { api, formatMoney, formatDate } from "@/lib/api";
import { PageHeader, StatusBadge, EmptyState, ErrorState } from "@/components/dashboard-ui";

export default function AdminPaymentsPage() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (search) params.set("search", search);
    try {
      const data = await api.get(`/api/admin/payments?${params.toString()}`);
      setItems(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(err.message || "Could not load payment records");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const t = window.setTimeout(load, search ? 350 : 0);
    return () => window.clearTimeout(t);
  }, [load, search]);

  return (
    <>
      <PageHeader title="Payment Records" subtitle="Vendor Premium payments verified with Stripe (no webhooks). Records are read-only — Premium is never activated from this page." />
      <div className="card-panel mb-4 p-4">
        <input type="search" value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} placeholder="Search vendor email, user ID or Stripe session…" className="input" aria-label="Search payments" />
      </div>

      {loading && <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-16" />)}</div>}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && items.length === 0 && <EmptyState title="No payment records yet" message="Verified Premium payments will appear here with their Stripe references." />}
      {!loading && !error && items.length > 0 && (
        <>
          <p className="mb-2 text-sm text-stone-400">{total} payment records</p>
          <div className="card-panel overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead>
                <tr className="border-b border-orange-100 text-xs uppercase tracking-wide text-stone-400 dark:border-stone-800">
                  <th className="px-4 py-3 font-medium">Vendor</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Premium</th>
                  <th className="px-4 py-3 font-medium">Stripe Session</th>
                  <th className="px-4 py-3 font-medium">Payment Intent</th>
                  <th className="px-4 py-3 font-medium">Verified</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p._id} className="border-b border-orange-50 dark:border-stone-800/60">
                    <td className="px-4 py-3">{p.userEmail}<span className="block font-mono text-xs text-stone-400">{p.userId}</span></td>
                    <td className="px-4 py-3 font-medium">{formatMoney(p.amount, p.currency)}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.paymentStatus} /></td>
                    <td className="px-4 py-3">
                      {p.premiumActivated ? (
                        <span className="badge bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200">Activated</span>
                      ) : p.duplicateReview ? (
                        <span className="badge bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">Duplicate — review</span>
                      ) : (
                        <span className="text-stone-400">—</span>
                      )}
                    </td>
                    <td className="max-w-44 truncate px-4 py-3 font-mono text-xs text-stone-400" title={p.stripeSessionId}>{p.stripeSessionId}</td>
                    <td className="max-w-44 truncate px-4 py-3 font-mono text-xs text-stone-400" title={p.stripePaymentIntentId || ""}>{p.stripePaymentIntentId || "—"}</td>
                    <td className="px-4 py-3 text-stone-500">{formatDate(p.verifiedAt || p.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-center gap-3">
              <button type="button" className="btn-secondary" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</button>
              <span className="text-sm text-stone-500">Page {page} of {totalPages}</span>
              <button type="button" className="btn-secondary" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
