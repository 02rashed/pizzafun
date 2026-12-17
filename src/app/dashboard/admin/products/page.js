"use client";

import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { api, formatMoney, formatDate } from "@/lib/api";
import { PageHeader, StatusBadge, EmptyState, ErrorState, ConfirmModal } from "@/components/dashboard-ui";
import { useToast } from "@/components/toast";

export default function AdminProductsPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ limit: "50" });
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    try {
      const data = await api.get(`/api/admin/products?${params.toString()}`);
      setItems(data.items || []);
    } catch (err) {
      setError(err.message || "Could not load products");
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    const t = window.setTimeout(load, search ? 350 : 0);
    return () => window.clearTimeout(t);
  }, [load, search]);

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.delete(`/api/products/${deleting._id}`);
      toast("Product deleted");
      setDeleting(null);
      await load();
    } catch (err) {
      toast(err.message || "Could not delete this product", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="All Products" subtitle="Every marketplace product, whatever its approval status." />
      <div className="card-panel mb-4 grid gap-3 p-4 md:grid-cols-2">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search dish, vendor or email…" className="input" aria-label="Search products" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input" aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading && <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-16" />)}</div>}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && items.length === 0 && <EmptyState title="No products found" message="No products match your filters." />}
      {!loading && !error && items.length > 0 && (
        <div className="card-panel overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-orange-100 text-xs uppercase tracking-wide text-stone-400 dark:border-stone-800">
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Vendor</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Added</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p._id} className="border-b border-orange-50 dark:border-stone-800/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt="" className="h-10 w-14 rounded-lg object-cover" />
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-stone-400">{p.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{p.vendorName}{p.vendorEmail ? <span className="block text-xs text-stone-400">{p.vendorEmail}</span> : null}</td>
                  <td className="px-4 py-3 font-medium">{formatMoney(p.price)}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3 text-stone-500">{formatDate(p.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => setDeleting(p)} className="btn-ghost !text-red-600" aria-label={`Delete ${p.name}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete this product?"
        message={`"${deleting?.name}" will be permanently removed.`}
        confirmLabel="Delete product"
        busy={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
