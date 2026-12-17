"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, formatMoney, formatDate } from "@/lib/api";
import { PageHeader, StatusBadge, EmptyState, ErrorState } from "@/components/dashboard-ui";
import { useToast } from "@/components/toast";

const FILTERS = ["all", "pending", "accepted", "completed", "cancelled"];

export default function MyOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setOrders(await api.get("/api/orders/mine"));
    } catch (err) {
      setError(err.message || "Could not load your orders");
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
  useEffect(() => { load(); }, [load]);

  async function cancelOrder(order) {
    setBusyId(order._id);
    try {
      await api.patch(`/api/orders/mine/${order._id}/cancel`, {});
      toast("Order cancelled");
      await load();
    } catch (err) {
      toast(err.message || "This order can no longer be cancelled", "error");
    } finally {
      setBusyId("");
    }
  }

  const visible = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <>
      <PageHeader title="My Orders" subtitle="Orders use a Demo Payment — no real online payment is taken. The vendor confirms each order." />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Filter orders by status">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={filter === f ? "btn-primary !px-4 !py-1.5 capitalize" : "btn-secondary !px-4 !py-1.5 capitalize"}
          >
            {f}
          </button>
        ))}
      </div>

      {loading && <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-20" />)}</div>}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && visible.length === 0 && (
        <EmptyState
          title={orders.length === 0 ? "No orders yet" : `No ${filter} orders`}
          message={orders.length === 0 ? "When you order a dish, it will show up here with live status updates from the vendor." : "Try a different status filter."}
          action={orders.length === 0 ? <Link href="/browse" className="btn-primary">Browse Pizzas</Link> : null}
        />
      )}
      {!loading && !error && visible.length > 0 && (
        <div className="space-y-3">
          {visible.map((o) => (
            <article key={o._id} className="card-panel flex flex-wrap items-center gap-4 p-4">
              {o.productImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={o.productImage} alt="" className="h-16 w-16 rounded-2xl object-cover" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">{o.productName}</h2>
                  <StatusBadge status={o.status} />
                </div>
                <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                  {o.vendorName} · Qty {o.quantity}{o.size ? ` · ${o.size}″` : ""} · {formatMoney(o.totalAmount)} · {formatDate(o.createdAt)}
                </p>
                <p className="text-xs text-stone-400">Demo Payment — pay on delivery</p>
              </div>
              {(o.status === "pending" || o.status === "accepted") && (
                <button type="button" disabled={busyId === o._id} onClick={() => cancelOrder(o)} className="btn-danger">
                  {busyId === o._id ? "Cancelling…" : "Cancel order"}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
