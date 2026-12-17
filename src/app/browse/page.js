"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { api } from "@/lib/api";
import ProductCard from "@/components/product-card";
import OrderModal from "@/components/order-modal";
import { ErrorState } from "@/components/dashboard-ui";

const CATEGORIES = ["All", "Pizza", "Chotpoti", "Fuska", "Sides", "Drinks"];

function BrowseInner() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ordering, setOrdering] = useState(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(search), 400);
    return () => window.clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "9");
      params.set("sort", sort);
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (category && category !== "All") params.set("category", category);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      try {
        const result = await api.publicGet(`/api/products/public?${params.toString()}`);
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load products");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [debouncedSearch, category, minPrice, maxPrice, sort, page]);

  const resetPage = (fn) => (...args) => { setPage(1); fn(...args); };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Browse Menu</h1>
      <p className="mt-2 max-w-2xl text-sm text-stone-500 dark:text-stone-400">
        Approved pizzas, chotpoti, fuska and sides from PizzaFun vendors.
        Prices include the vendor&apos;s standard size — pick a size when you order.
      </p>

      <div className="card-panel mt-6 grid gap-3 p-4 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => resetPage(setSearch)(e.target.value)}
            placeholder="Search by name…"
            className="input !pl-9"
            aria-label="Search products by name"
          />
        </div>
        <select value={category} onChange={(e) => resetPage(setCategory)(e.target.value)} className="input" aria-label="Category">
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c === "All" ? "All categories" : c}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <input type="number" min="0" value={minPrice} onChange={(e) => resetPage(setMinPrice)(e.target.value)} placeholder="Min $" className="input" aria-label="Minimum price" />
          <input type="number" min="0" value={maxPrice} onChange={(e) => resetPage(setMaxPrice)(e.target.value)} placeholder="Max $" className="input" aria-label="Maximum price" />
        </div>
        <select value={sort} onChange={(e) => resetPage(setSort)(e.target.value)} className="input" aria-label="Sort products">
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="name_asc">Name A–Z</option>
        </select>
        <Link href="/browse" className="btn-secondary self-end" onClick={() => { setSearch(""); setCategory("All"); setMinPrice(""); setMaxPrice(""); setSort("newest"); setPage(1); }}>
          Clear filters
        </Link>
      </div>

      <p className="mt-4 text-sm text-stone-400" aria-live="polite">
        {loading ? "Loading dishes…" : `${data.total} approved dish${data.total === 1 ? "" : "es"} found`}
        {debouncedSearch ? ` for “${debouncedSearch}”` : ""}
      </p>

      {loading && (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading products">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-80" />
          ))}
        </div>
      )}
      {!loading && error && <div className="mt-4"><ErrorState message={error} onRetry={() => window.location.reload()} /></div>}
      {!loading && !error && data.items.length === 0 && (
        <div className="card-panel mt-4 px-6 py-14 text-center">
          <h2 className="font-semibold">No dishes match your filters</h2>
          <p className="mt-1 text-sm text-stone-500">Try a different search, category, or price range.</p>
        </div>
      )}
      {!loading && !error && data.items.length > 0 && (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((p) => (
            <ProductCard key={p._id} product={p} onOrder={setOrdering} />
          ))}
        </div>
      )}

      {data.totalPages > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
          <button type="button" className="btn-secondary" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            Previous
          </button>
          <span className="text-sm text-stone-500">Page {page} of {data.totalPages}</span>
          <button type="button" className="btn-secondary" disabled={page >= data.totalPages} onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}>
            Next
          </button>
        </nav>
      )}

      {ordering && <OrderModal product={ordering} onClose={() => setOrdering(null)} />}
    </main>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-7xl px-4 py-10"><div className="skeleton h-96" /></main>}>
      <BrowseInner />
    </Suspense>
  );
}
