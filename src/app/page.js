"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Crown, ShoppingBag, Store, BadgeCheck } from "lucide-react";
import { api } from "@/lib/api";
import ProductCard from "@/components/product-card";
import OrderModal from "@/components/order-modal";
import { ErrorState } from "@/components/dashboard-ui";

const CATEGORIES = [
  { name: "Pizza", blurb: "Wood-fired style classics and signatures" },
  { name: "Chotpoti", blurb: "Spiced chickpea chaat, street-food style" },
  { name: "Fuska", blurb: "Crisp shells, tangy water, fresh toppings" },
  { name: "Sides", blurb: "Garlic bites, fries and more to share" },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.publicGet("/api/products/public?limit=4&sort=newest");
        if (!cancelled) setProducts(data.items || []);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load products");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(200,30,30,0.16),_transparent_55%)]" aria-hidden="true" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-2 lg:pt-20">
          <div>
            <h1 className="text-4xl font-bold leading-[1.05] tracking-tight text-stone-900 sm:text-5xl lg:text-6xl dark:text-stone-50">
              Hot pizza, street-style chotpoti &amp; fuska —<br />
              <span className="text-red-600">from vendors near you.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-500 sm:text-lg dark:text-stone-400">
              Browse dishes that local vendors have had approved, place an
              order in seconds, and follow it from pending to completed in
              your dashboard.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/browse" className="btn-primary !px-6 !py-3 text-base">
                Browse Pizzas <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/browse?category=Chotpoti" className="btn-secondary !px-6 !py-3 text-base">
                <ShoppingBag className="h-4 w-4" /> Order chotpoti &amp; fuska
              </Link>
            </div>
            <dl className="mt-10 flex flex-wrap gap-8 text-sm">
              <div>
                <dt className="text-stone-400">Approved dishes</dt>
                <dd className="text-xl font-bold">{loading ? "…" : products.length ? `${products.length}+` : "Fresh daily"}</dd>
              </div>
              <div>
                <dt className="text-stone-400">Vendor Premium</dt>
                <dd className="text-xl font-bold">One-time</dd>
              </div>
              <div>
                <dt className="text-stone-400">Food orders</dt>
                <dd className="text-xl font-bold">Demo Payment</dd>
              </div>
            </dl>
          </div>
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1400&q=80"
              alt="Freshly baked pizza with melted cheese and basil"
              className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-xl"
            />
            <div className="card-panel absolute -bottom-5 left-5 flex items-center gap-3 px-4 py-3 shadow-lg">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white">
                <BadgeCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">Every dish is approved</p>
                <p className="text-xs text-stone-400">New vendor products wait for admin review</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-label="Categories">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/browse?category=${encodeURIComponent(cat.name)}`}
              className="card-panel group p-5 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h2 className="text-lg font-semibold group-hover:text-red-700">{cat.name}</h2>
              <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{cat.blurb}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-red-600">
                Browse {cat.name} <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6" aria-label="Featured products">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Featured right now</h2>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">The newest approved dishes from PizzaFun vendors.</p>
          </div>
          <Link href="/browse" className="btn-secondary hidden sm:inline-flex">View all <ArrowRight className="h-4 w-4" /></Link>
        </div>

        {loading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading products">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-72" />
            ))}
          </div>
        )}
        {!loading && error && <ErrorState message={error} onRetry={() => window.location.reload()} />}
        {!loading && !error && products.length === 0 && (
          <div className="card-panel px-6 py-12 text-center">
            <h3 className="font-semibold">No approved dishes yet</h3>
            <p className="mt-1 text-sm text-stone-500">Check back soon — new vendor dishes appear here after admin approval.</p>
          </div>
        )}
        {!loading && !error && products.length > 0 && (
          <div className="grid gap-5 pb-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} onOrder={setOrdering} />
            ))}
          </div>
        )}
      </section>

      {/* How it works / vendor CTA */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6" aria-label="How PizzaFun works">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card-panel p-6">
            <ShoppingBag className="h-7 w-7 text-red-600" />
            <h2 className="mt-3 font-semibold">Order in a minute</h2>
            <p className="mt-1 text-sm leading-relaxed text-stone-500 dark:text-stone-400">
              Pick a dish, choose a size and quantity, and place your order.
              Customer food orders use a clearly labelled Demo Payment — no
              real card is charged.
            </p>
          </div>
          <div className="card-panel p-6">
            <Store className="h-7 w-7 text-red-600" />
            <h2 className="mt-3 font-semibold">Sell as a vendor</h2>
            <p className="mt-1 text-sm leading-relaxed text-stone-500 dark:text-stone-400">
              Register as a vendor, activate one-time Premium, then add your
              dishes. Each new dish is reviewed by an admin before it goes
              public.
            </p>
          </div>
          <div className="overflow-hidden rounded-2xl bg-red-600 p-6 text-white">
            <Crown className="h-7 w-7" />
            <h2 className="mt-3 font-semibold">Vendor Premium, once</h2>
            <p className="mt-1 text-sm leading-relaxed text-red-50">
              A single one-time payment unlocks product creation for life —
              no monthly subscription.
            </p>
            <Link href="/signup" className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50">
              Become a vendor <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {ordering && <OrderModal product={ordering} onClose={() => setOrdering(null)} />}
    </main>
  );
}
