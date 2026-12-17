"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Package, ShoppingBag, Clock, CheckCircle2, XCircle, Users, Store, Crown, BadgeCheck, CreditCard } from "lucide-react";
import { api, formatDate, formatMoney } from "@/lib/api";
import { PageHeader, StatCard, StatusBadge, ErrorState } from "@/components/dashboard-ui";

function useStats() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.get("/api/dashboard/stats");
        if (!cancelled) setStats(data);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load dashboard statistics");
      }
    })();
    return () => { cancelled = true; };
  }, []);
  return { stats, error };
}

function RecentOrders({ orders, emptyText }) {
  if (!orders?.length) return <p className="text-sm text-stone-400">{emptyText}</p>;
  return (
    <ul className="divide-y divide-orange-50 dark:divide-stone-800">
      {orders.map((o) => (
        <li key={o._id} className="flex items-center justify-between gap-3 py-3">
          <div className="flex min-w-0 items-center gap-3">
            {o.productImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={o.productImage} alt="" className="h-10 w-10 rounded-lg object-cover" />
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{o.productName}</p>
              <p className="text-xs text-stone-400">×{o.quantity} · {formatMoney(o.totalAmount)} · {formatDate(o.createdAt)}</p>
            </div>
          </div>
          <StatusBadge status={o.status} />
        </li>
      ))}
    </ul>
  );
}

export default function DashboardOverview() {
  const { stats, error } = useStats();

  if (error) return <><PageHeader title="Overview" /><ErrorState message={error} onRetry={() => window.location.reload()} /></>;
  if (!stats) {
    return (
      <>
        <PageHeader title="Overview" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-32" />)}
        </div>
      </>
    );
  }

  if (stats.role === "admin") {
    return (
      <>
        <PageHeader title="Admin overview" subtitle="Live numbers from the marketplace database." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Registered users" value={stats.totalUsers} icon={Users} />
          <StatCard label="Vendors" value={stats.vendors} icon={Store} hint={`${stats.premiumVendors} Premium vendors`} />
          <StatCard label="Customers" value={stats.customers} icon={Users} />
          <StatCard label="Premium revenue" value={formatMoney((stats.revenueCents || 0) / 100)} icon={CreditCard} hint={`${stats.totalPayments} paid checkouts`} />
          <StatCard label="Total products" value={stats.totalProducts} icon={Package} hint={`${stats.approvedProducts} approved`} />
          <StatCard label="Pending approvals" value={stats.pendingProducts} icon={BadgeCheck} />
          <StatCard label="Total orders" value={stats.totalOrders} icon={ShoppingBag} hint={`${stats.pendingOrders} pending`} />
          <StatCard label="Completed orders" value={stats.completedOrders} icon={CheckCircle2} />
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/dashboard/admin/approvals" className="btn-primary">Review pending products</Link>
          <Link href="/dashboard/admin/orders" className="btn-secondary">View all orders</Link>
          <Link href="/dashboard/admin/payments" className="btn-secondary">Payment records</Link>
        </div>
      </>
    );
  }

  if (stats.role === "vendor") {
    return (
      <>
        <PageHeader
          title="Vendor overview"
          subtitle={stats.premium ? "Premium is active — you can create products." : "Activate Premium to create products."}
          actions={!stats.premium ? <Link href="/dashboard/premium" className="btn-primary"><Crown className="h-4 w-4" /> Upgrade to Premium</Link> : null}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="My products" value={stats.totalProducts} icon={Package} hint={`${stats.approvedProducts} approved · ${stats.pendingProducts} pending`} />
          <StatCard label="Incoming orders" value={stats.totalIncomingOrders} icon={InboxIcon} />
          <StatCard label="Pending orders" value={stats.pendingOrders} icon={Clock} />
          <StatCard label="Completed orders" value={stats.completedOrders} icon={CheckCircle2} hint={`${stats.acceptedOrders} accepted · ${stats.cancelledOrders} cancelled`} />
        </div>
        <div className="card-panel mt-6 p-5">
          <h2 className="mb-2 font-semibold">Recent incoming orders</h2>
          <RecentOrders orders={stats.recentOrders} emptyText="No orders for your products yet. Share your approved dishes to get the first order." />
          <Link href="/dashboard/incoming-orders" className="btn-secondary mt-4">Manage incoming orders</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Your overview" subtitle="Track your food orders from pending to completed." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total orders" value={stats.totalOrders} icon={ShoppingBag} />
        <StatCard label="Pending" value={stats.pendingOrders} icon={Clock} />
        <StatCard label="Accepted" value={stats.acceptedOrders} icon={CheckCircle2} />
        <StatCard label="Cancelled" value={stats.cancelledOrders} icon={XCircle} hint={`${stats.completedOrders} completed`} />
      </div>
      <div className="card-panel mt-6 p-5">
        <h2 className="mb-2 font-semibold">Recent orders</h2>
        <RecentOrders orders={stats.recentOrders} emptyText="No orders yet — browse approved dishes and place your first order." />
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/browse" className="btn-primary">Browse Pizzas</Link>
          <Link href="/dashboard/my-orders" className="btn-secondary">See all my orders</Link>
        </div>
      </div>
    </>
  );
}

function InboxIcon(props) {
  return <ShoppingBag {...props} />;
}
