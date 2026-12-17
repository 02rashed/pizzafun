"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, X, BadgeCheck } from "lucide-react";
import { api, formatMoney, formatDate } from "@/lib/api";
import { PageHeader, StatusBadge, EmptyState, ErrorState } from "@/components/dashboard-ui";
import { useToast } from "@/components/toast";

const FILTERS = ["all", "pending", "accepted", "completed", "cancelled"];

export default function IncomingOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (filter !== "all") params.set("status", filter);
      if (search) params.set("search", search);
      const qs = params.toString();
      setOrders(await api.get(`/api/orders/incoming${qs ? `?${qs}` : ""}`));
    } catch (err) {
      setError(err.message || "Could not load incoming orders");
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    const t = window.setTimeout(load, search ? 350 : 0);
    return () => window.clearTimeout(t);
  }, [load, search]);

  async function act(order, action) {
    setBusyId(order._id);
    try {
      await api.patch(`/api/orders/incoming/${order._id}/${action}`, {});
      toast(action === "accept" ? "Order accepted" : action === "complete" ? "Order completed" : "Order cancelled");
      await load();
    } catch (err) {
      toast(err.message || "Could not update this order", "error");
    } finally {
      setBusyId("");
    }
  }

  return (
    <>
      <PageHeader title="Incoming Orders" subtitle="Orders customers placed for your products. Accepting informs the customer in their dashboard." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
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
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer or dish…"
          className="input !w-auto flex-1 min-w-44"
          aria-label="Search incoming orders"
        />
      </div>

      {loading && <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-20" />)}</div>}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && orders.length === 0 && (
        <EmptyState title="No incoming orders" message="When customers order your approved dishes, those orders will appear here for you to accept, cancel, or complete." />
      )}
      {!loading && !error && orders.length > 0 && (
        <div className="space-y-3">
          {orders.map((o) => (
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
                  {o.customerName} ({o.customerEmail}) · Qty {o.quantity}{o.size ? ` · ${o.size}″` : ""} · {formatMoney(o.totalAmount)} · {formatDate(o.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {o.status === "pending" && (
                  <>
                    <button type="button" disabled={busyId === o._id} onClick={() => act(o, "accept")} className="btn-primary !px-3">
                      <Check className="h-4 w-4" /> Accept
                    </button>
                    <button type="button" disabled={busyId === o._id} onClick={() => act(o, "cancel")} className="btn-danger">
                      <X className="h-4 w-4" /> Cancel
                    </button>
                  </>
                )}
                {o.status === "accepted" && (
                  <>
                    <button type="button" disabled={busyId === o._id} onClick={() => act(o, "complete")} className="btn-primary !px-3">
                      <BadgeCheck className="h-4 w-4" /> Mark completed
                    </button>
                    <button type="button" disabled={busyId === o._id} onClick={() => act(o, "cancel")} className="btn-danger">
                      <X className="h-4 w-4" /> Cancel
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
