"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { PageHeader, RoleBadge, ErrorState } from "@/components/dashboard-ui";
import { useToast } from "@/components/toast";

export default function AdminSettingsPage() {
  const toast = useToast();
  const [me, setMe] = useState(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.get("/api/users/me");
        if (!cancelled) {
          setMe(data);
          setName(data.name || "");
        }
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load your account");
      }
    })();
    return () => { cancelled = true; };
  }, []);

  async function saveName(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const updated = await api.patch("/api/users/profile", { name: name.trim() });
      setMe(updated);
      toast("Admin profile name updated");
    } catch (err) {
      setError(err.message || "Could not update your name");
    } finally {
      setBusy(false);
    }
  }

  if (error && !me) return <><PageHeader title="Settings" /><ErrorState message={error} onRetry={() => window.location.reload()} /></>;
  if (!me) return <div className="skeleton h-72 w-full max-w-2xl" />;

  return (
    <>
      <PageHeader title="Settings" subtitle="Your admin account and marketplace configuration." />
      <div className="grid max-w-3xl gap-6">
        <section className="card-panel p-5 sm:p-6" aria-label="Admin profile">
          <div className="mb-4 flex items-center gap-3">
            <h2 className="font-semibold">Admin profile</h2>
            <RoleBadge role={me.role} />
          </div>
          <p className="mb-4 text-sm text-stone-400">{me.email}</p>
          {error && <p className="mb-3 text-sm font-medium text-red-600" role="alert">{error}</p>}
          <form onSubmit={saveName} className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-56">
              <label htmlFor="admin-name" className="label">Display name</label>
              <input id="admin-name" value={name} onChange={(e) => setName(e.target.value)} className="input" required minLength={2} maxLength={80} />
            </div>
            <button type="submit" disabled={busy} className="btn-primary">
              {busy ? "Saving…" : "Save name"}
            </button>
          </form>
          <Link href="/dashboard/profile" className="btn-secondary mt-4">Open full profile settings</Link>
        </section>

        <section className="card-panel p-5 sm:p-6" aria-label="Marketplace configuration">
          <h2 className="font-semibold">Marketplace configuration</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-stone-400">API base URL</dt><dd className="truncate font-mono text-xs sm:text-sm">{process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-stone-400">Product approval</dt><dd className="font-medium">Required for every new / edited dish</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-stone-400">Vendor Premium</dt><dd className="font-medium">One-time Stripe payment, verified server-side (no webhooks)</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-stone-400">Customer payments</dt><dd className="font-medium">Demo Payment only — no real food-order charges</dd></div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-stone-400">
            Server secrets (database, Stripe secret, ImgBB key, Better Auth secret)
            live only in environment variables on their respective servers and are
            never shown in this dashboard. See PROJECT_CONTEXT.md for deployment.
          </p>
        </section>
      </div>
    </>
  );
}
