"use client";

import { useCallback, useEffect, useState } from "react";
import { api, formatDate } from "@/lib/api";
import { PageHeader, RoleBadge, PremiumBadge, EmptyState, ErrorState } from "@/components/dashboard-ui";
import { useToast } from "@/components/toast";

export default function AdminUsers({ presetRole, title, subtitle }) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState(presetRole || "");
  const [premium, setPremium] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [detailBusy, setDetailBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (role) params.set("role", role);
    if (premium) params.set("premium", premium);
    if (search) params.set("search", search);
    try {
      const data = await api.get(`/api/admin/users?${params.toString()}`);
      setItems(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(err.message || "Could not load users");
    } finally {
      setLoading(false);
    }
  }, [page, role, premium, search]);

  useEffect(() => {
    const t = window.setTimeout(load, search ? 350 : 0);
    return () => window.clearTimeout(t);
  }, [load, search]);

  async function viewUser(user) {
    setDetailBusy(true);
    try {
      setSelected(await api.get(`/api/admin/users/${user._id}`));
    } catch (err) {
      toast(err.message || "Could not load this user", "error");
    } finally {
      setDetailBusy(false);
    }
  }

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <div className="card-panel mb-4 grid gap-3 p-4 md:grid-cols-3">
        <input
          type="search"
          value={search}
          onChange={(e) => { setPage(1); setSearch(e.target.value); }}
          placeholder="Search by name or email…"
          className="input"
          aria-label="Search users"
        />
        {!presetRole && (
          <select value={role} onChange={(e) => { setPage(1); setRole(e.target.value); }} className="input" aria-label="Filter by role">
            <option value="">All roles</option>
            <option value="user">Customers</option>
            <option value="vendor">Vendors</option>
            <option value="admin">Admins</option>
          </select>
        )}
        <select value={premium} onChange={(e) => { setPage(1); setPremium(e.target.value); }} className="input" aria-label="Filter by Premium">
          <option value="">All Premium states</option>
          <option value="true">Premium only</option>
          <option value="false">Not Premium</option>
        </select>
      </div>

      {loading && <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-16" />)}</div>}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && items.length === 0 && (
        <EmptyState title="No users found" message="No accounts match your current search and filters." />
      )}
      {!loading && !error && items.length > 0 && (
        <>
          <p className="mb-2 text-sm text-stone-400">{total} user{total === 1 ? "" : "s"} found</p>
          <div className="card-panel overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-orange-100 text-xs uppercase tracking-wide text-stone-400 dark:border-stone-800">
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Premium</th>
                  <th className="px-4 py-3 font-medium">Registered</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((u) => (
                  <tr key={u._id} className="border-b border-orange-50 dark:border-stone-800/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {u.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={u.image} alt="" className="h-9 w-9 rounded-full object-cover" />
                        ) : (
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-50 text-xs font-bold text-red-700 dark:bg-red-950 dark:text-red-200">
                            {(u.name || "?").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                          </span>
                        )}
                        <div>
                          <p className="font-medium">{u.name}</p>
                          <p className="text-xs text-stone-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                    <td className="px-4 py-3"><PremiumBadge premium={u.premium} /></td>
                    <td className="px-4 py-3 text-stone-500">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => viewUser(u)} disabled={detailBusy} className="btn-secondary !px-3 !py-1.5">
                        View
                      </button>
                    </td>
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

      {selected && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label={`User ${selected.name}`}>
          <div className="card-panel w-full max-w-md p-6">
            <div className="flex items-center gap-3">
              {selected.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selected.image} alt="" className="h-14 w-14 rounded-full object-cover" />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 font-bold text-white">
                  {(selected.name || "?").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                </span>
              )}
              <div>
                <h2 className="font-semibold">{selected.name}</h2>
                <p className="text-sm text-stone-400">{selected.email}</p>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-stone-400">Role</dt><dd className="mt-1"><RoleBadge role={selected.role} /></dd></div>
              <div><dt className="text-stone-400">Premium</dt><dd className="mt-1"><PremiumBadge premium={selected.premium} /></dd></div>
              <div><dt className="text-stone-400">Products</dt><dd className="font-medium">{selected.productCount ?? 0}</dd></div>
              <div><dt className="text-stone-400">Orders involved</dt><dd className="font-medium">{selected.orderCount ?? 0}</dd></div>
              <div className="col-span-2"><dt className="text-stone-400">Registered</dt><dd className="font-medium">{formatDate(selected.createdAt)}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-stone-400">Passwords, tokens and session data are never shown here.</p>
            <button type="button" onClick={() => setSelected(null)} className="btn-primary mt-5 w-full">Close</button>
          </div>
        </div>
      )}
    </>
  );
}
