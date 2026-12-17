"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { api, formatMoney, formatDate } from "@/lib/api";
import { PageHeader, StatusBadge, EmptyState, ErrorState } from "@/components/dashboard-ui";
import { useToast } from "@/components/toast";

const TABS = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All products" },
];

export default function ProductApprovalsPage() {
  const toast = useToast();
  const [tab, setTab] = useState("pending");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (tab === "pending") {
        setProducts(await api.get("/api/admin/products/pending"));
      } else {
        const qs = tab === "all" ? "limit=50" : `status=${tab}&limit=50`;
        const data = await api.get(`/api/admin/products?${qs}`);
        setProducts(data.items || []);
      }
    } catch (err) {
      setError(err.message || "Could not load products");
    } finally {
      setLoading(false);
    }
  }, [tab]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount/tab change
  useEffect(() => { load(); }, [load]);

  async function approve(product) {
    setBusyId(product._id);
    try {
      await api.patch(`/api/admin/products/${product._id}/approve`, {});
      toast(`"${product.name}" is now live in the marketplace`);
      await load();
    } catch (err) {
      toast(err.message || "Could not approve this product", "error");
    } finally {
      setBusyId("");
    }
  }

  async function confirmReject() {
    if (!rejecting) return;
    setBusyId(rejecting._id);
    try {
      await api.patch(`/api/admin/products/${rejecting._id}/reject`, { reason: reason.trim() });
      toast("Product rejected — the vendor can edit and resubmit it");
      setRejecting(null);
      setReason("");
      await load();
    } catch (err) {
      toast(err.message || "Could not reject this product", "error");
    } finally {
      setBusyId("");
    }
  }

  return (
    <>
      <PageHeader title="Product Approvals" subtitle="New vendor products stay pending until you approve them. Only approved dishes appear in Browse Pizzas." />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Filter products">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={tab === t.key ? "btn-primary !px-4 !py-1.5" : "btn-secondary !px-4 !py-1.5"}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-24" />)}</div>}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && products.length === 0 && (
        <EmptyState title={tab === "pending" ? "No pending products" : "No products here"} message={tab === "pending" ? "Everything submitted by vendors has been reviewed." : "Try another tab."} />
      )}
      {!loading && !error && products.length > 0 && (
        <div className="space-y-3">
          {products.map((p) => (
            <article key={p._id} className="card-panel flex flex-wrap gap-4 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt={p.name} className="h-24 w-32 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">{p.name}</h2>
                  <StatusBadge status={p.status} />
                  <span className="badge bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300">{p.category}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-stone-500 dark:text-stone-400">{p.description}</p>
                <p className="mt-1 text-sm text-stone-400">
                  {p.vendorName} ({p.vendorEmail || "seeded kitchen"}) · {formatMoney(p.price)} · Sizes {(p.sizes || []).join(", ")} · Submitted {formatDate(p.createdAt)}
                </p>
                {p.rejectionReason && <p className="mt-1 text-xs font-medium text-red-600">Rejection note: {p.rejectionReason}</p>}
              </div>
              {p.status === "pending" && (
                <div className="flex flex-wrap items-start gap-2">
                  <button type="button" disabled={busyId === p._id} onClick={() => approve(p)} className="btn-primary !px-3">
                    <Check className="h-4 w-4" /> Approve
                  </button>
                  <button type="button" disabled={busyId === p._id} onClick={() => setRejecting(p)} className="btn-danger">
                    <X className="h-4 w-4" /> Reject
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {rejecting && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label="Reject product">
          <div className="card-panel w-full max-w-md p-6">
            <h2 className="text-lg font-semibold">Reject “{rejecting.name}”</h2>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">The vendor will see this note and can edit the dish to resubmit it.</p>
            <label htmlFor="reject-reason" className="label mt-4">Reason (optional)</label>
            <textarea id="reject-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="input" placeholder="e.g. Description is too short" />
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setRejecting(null)} className="btn-secondary">Cancel</button>
              <button type="button" onClick={confirmReject} disabled={busyId === rejecting._id} className="btn-primary">
                {busyId === rejecting._id ? "Rejecting…" : "Reject product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
