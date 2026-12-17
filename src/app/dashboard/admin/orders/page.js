"use client";

import { useCallback, useEffect, useState } from "react";
import { api, formatMoney, formatDate } from "@/lib/api";
import { PageHeader, StatusBadge, EmptyState, ErrorState } from "@/components/dashboard-ui";

export default function AdminOrdersPage() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    try {
      const data = await api.get(`/api/admin/orders?${params.toString()}`);
      setItems(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(err.message || "Could not load orders");
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    const t = window.setTimeout(load, search ? 350 : 0);
    return () => window.clearTimeout(t);
  }, [load, search]);

  return (
    <>
      <PageHeader title="All Orders" subtitle="Every customer order across the marketplace (Demo Payment orders)." />
      <div className="card-panel mb-4 grid gap-3 p-4 md:grid-cols-2">
        <input type="search" value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} placeholder="Search customer, vendor or dish…" className="input" aria-label="Search orders" />
        <select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }} className="input" aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading && <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-16" />)}</div>}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && items.length === 0 && <EmptyState title="No orders found" message="No orders match your filters yet." />}
      {!loading && !error && items.length > 0 && (
        <>
          <p className="mb-2 text-sm text-stone-400">{total} orders found</p>
          <div className="card-panel overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-orange-100 text-xs uppercase tracking-wide text-stone-400 dark:border-stone-800">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Vendor</th>
                  <th className="px-4 py-3 font-medium">Qty</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {items.map((o) => (
                  <tr key={o._id} className="border-b border-orange-50 dark:border-stone-800/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {o.productImage && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={o.productImage} alt="" className="h-10 w-14 rounded-lg object-cover" />
                        )}
                        <span className="font-medium">{o.productName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">{o.customerName}<span className="block text-xs text-stone-400">{o.customerEmail}</span></td>
                    <td className="px-4 py-3">{o.vendorName}</td>
                    <td className="px-4 py-3">{o.quantity}{o.size ? ` · ${o.size}″` : ""}</td>
                    <td className="px-4 py-3 font-medium">{formatMoney(o.totalAmount)}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-stone-500">{formatDate(o.createdAt)}</td>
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
