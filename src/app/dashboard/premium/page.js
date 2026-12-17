"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Crown, CreditCard, ShieldCheck } from "lucide-react";
import { api, formatMoney, formatDate } from "@/lib/api";
import { PageHeader, StatusBadge, ErrorState } from "@/components/dashboard-ui";
import { useToast } from "@/components/toast";

export default function PremiumPage() {
  const toast = useToast();
  const [status, setStatus] = useState(null);
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const [s, p] = await Promise.all([
        api.get("/api/stripe/payment-status"),
        api.get("/api/stripe/payments/mine").catch(() => []),
      ]);
      setStatus(s);
      setPayments(Array.isArray(p) ? p : []);
    } catch (err) {
      setError(err.message || "Could not load your Premium status");
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
  useEffect(() => { load(); }, [load]);

  async function upgrade() {
    setBusy(true);
    try {
      const { url } = await api.post("/api/stripe/create-checkout-session", {});
      if (!url) throw new Error("Stripe did not return a checkout URL");
      window.location.href = url;
    } catch (err) {
      toast(err.message || "Could not start checkout. Please try again.", "error");
      setBusy(false);
    }
  }

  if (error) return <><PageHeader title="Premium Status" /><ErrorState message={error} onRetry={load} /></>;
  if (!status) return <div className="skeleton h-72 w-full" />;

  const price = status.premiumPrice;

  return (
    <>
      <PageHeader title="Premium Status" subtitle="Vendor Premium is a one-time payment that unlocks product creation for life." />
      {status.premium ? (
        <div className="card-panel border-red-200 p-6 dark:border-red-900">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white"><Crown className="h-6 w-6" /></span>
            <div>
              <h2 className="text-lg font-semibold">Premium is active</h2>
              <p className="text-sm text-stone-500 dark:text-stone-400">You can create products — each new dish still goes through admin approval first.</p>
            </div>
            <span className="badge bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200 ml-auto">Active</span>
          </div>
          <Link href="/dashboard/products/add" className="btn-primary mt-5">Add a product</Link>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <div className="overflow-hidden rounded-2xl bg-red-600 p-6 text-white">
            <Crown className="h-8 w-8" />
            <h2 className="mt-3 text-xl font-bold">Unlock product creation</h2>
            <p className="mt-2 text-sm leading-relaxed text-red-50">
              Pay once through secure Stripe Checkout. There is no monthly
              subscription and no webhook magic — this site verifies your
              paid Checkout Session directly with Stripe, then activates
              Premium on your account immediately.
            </p>
            <p className="mt-4 text-3xl font-bold">
              {price ? formatMoney(price.amount, price.currency) : "One-time payment"}
              <span className="ml-2 text-base font-medium text-red-100">once, for life</span>
            </p>
            <button type="button" onClick={upgrade} disabled={busy} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-60">
              <CreditCard className="h-4 w-4" /> {busy ? "Opening Stripe Checkout…" : "Pay with Stripe"}
            </button>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-red-100">
              <ShieldCheck className="h-4 w-4" /> Checkout email is pre-filled from your account — no need to re-enter it.
            </p>
          </div>
          <div className="card-panel p-6">
            <h2 className="font-semibold">What Premium includes</h2>
            <ul className="mt-3 space-y-2 text-sm text-stone-500 dark:text-stone-400">
              <li>Create unlimited products (subject to admin approval)</li>
              <li>Receive customer orders in your dashboard</li>
              <li>One payment — never charged again for Premium</li>
              <li>If you are already Premium, this page will never offer checkout again</li>
            </ul>
          </div>
        </div>
      )}

      <div className="card-panel mt-6 p-5">
        <h2 className="font-semibold">Your payment history</h2>
        {payments.length === 0 ? (
          <p className="mt-2 text-sm text-stone-400">No Premium payments recorded yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-orange-100 text-xs uppercase tracking-wide text-stone-400 dark:border-stone-800">
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 pr-4 font-medium">Amount</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 pr-4 font-medium">Premium</th>
                  <th className="py-2 font-medium">Stripe Session</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p._id} className="border-b border-orange-50 dark:border-stone-800/60">
                    <td className="py-3 pr-4">{formatDate(p.verifiedAt || p.createdAt)}</td>
                    <td className="py-3 pr-4 font-medium">{formatMoney(p.amount, p.currency)}</td>
                    <td className="py-3 pr-4"><StatusBadge status={p.paymentStatus} /></td>
                    <td className="py-3 pr-4">
                      {p.premiumActivated
                        ? <span className="badge bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200">Activated</span>
                        : p.duplicateReview
                          ? <span className="badge bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">Under review</span>
                          : <span className="text-stone-400">—</span>}
                    </td>
                    <td className="py-3 font-mono text-xs text-stone-400">{String(p.stripeSessionId || "").slice(0, 18)}…</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
