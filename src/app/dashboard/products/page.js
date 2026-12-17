"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";
import { api, formatMoney, formatDate } from "@/lib/api";
import { PageHeader, StatusBadge, EmptyState, ErrorState, ConfirmModal } from "@/components/dashboard-ui";
import { useToast } from "@/components/toast";

export default function MyProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setProducts(await api.get("/api/products/mine"));
    } catch (err) {
      setError(err.message || "Could not load your products");
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
  useEffect(() => { load(); }, [load]);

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
      <PageHeader
        title="My Products"
        subtitle="Your dishes and their approval status. Editing an approved dish sends it back for review."
        actions={<Link href="/dashboard/products/add" className="btn-primary"><PlusCircle className="h-4 w-4" /> Add product</Link>}
      />
      {loading && <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-20" />)}</div>}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && products.length === 0 && (
        <EmptyState
          title="No products yet"
          message="Premium vendors can add products here. New dishes stay pending until an admin approves them."
          action={<Link href="/dashboard/products/add" className="btn-primary">Add your first product</Link>}
        />
      )}
      {!loading && !error && products.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {products.map((p) => (
            <article key={p._id} className="card-panel flex gap-4 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt={p.name} className="h-24 w-24 shrink-0 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">{p.name}</h2>
                  <StatusBadge status={p.status} />
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-stone-500 dark:text-stone-400">{p.description}</p>
                <p className="mt-1 text-sm text-stone-400">
                  {formatMoney(p.price)} · {p.category} · Added {formatDate(p.createdAt)}
                </p>
                {p.status === "rejected" && p.rejectionReason && (
                  <p className="mt-1 text-xs font-medium text-red-600">Admin note: {p.rejectionReason}</p>
                )}
                <div className="mt-3 flex gap-2">
                  <Link href={`/dashboard/products/${p._id}/edit`} className="btn-secondary !px-3 !py-1.5">
                    <Pencil className="h-4 w-4" /> Edit
                  </Link>
                  <button type="button" onClick={() => setDeleting(p)} className="btn-ghost !text-red-600">
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete this product?"
        message={`${deleting?.name || "This product"} will be permanently removed from the marketplace.`}
        confirmLabel="Delete product"
        busy={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
