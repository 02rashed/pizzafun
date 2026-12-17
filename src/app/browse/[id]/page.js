"use client";

import Link from "next/link";
import { Suspense, use, useEffect, useState } from "react";
import { ArrowLeft, Store } from "lucide-react";
import { api, formatMoney } from "@/lib/api";
import OrderModal from "@/components/order-modal";
import { ErrorState } from "@/components/dashboard-ui";

function ProductDetailPageInner({ params }) {
  const { id } = use(params);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ordering, setOrdering] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      setProduct(await api.publicGet(`/api/products/${id}`));
    } catch (err) {
      setError(err.message || "Could not load this dish");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <div className="skeleton h-96 w-full" />
      </main>
    );
  }
  if (error || !product) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <ErrorState message={error || "This dish is not available."} onRetry={load} />
        <Link href="/browse" className="btn-secondary mt-4">Back to Browse Pizzas</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/browse" className="inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-700">
        <ArrowLeft className="h-4 w-4" /> Back to Browse Pizzas
      </Link>
      <div className="mt-5 grid gap-8 md:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.image} alt={product.name} className="aspect-[4/3] w-full rounded-3xl object-cover shadow-md" />
        <div>
          <span className="badge bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300">{product.category}</span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">{product.name}</h1>
          <p className="mt-1 inline-flex items-center gap-1 text-sm text-stone-400">
            <Store className="h-4 w-4" /> Sold by {product.vendorName || "PizzaFun Kitchen"}
          </p>
          <p className="mt-4 leading-relaxed text-stone-600 dark:text-stone-300">{product.description}</p>
          {Array.isArray(product.sizes) && product.sizes.length > 0 && (
            <p className="mt-4 text-sm text-stone-500">
              Available sizes: <span className="font-medium text-stone-700 dark:text-stone-200">{product.sizes.map((s) => `${s}″`).join(", ")}</span>
            </p>
          )}
          {Array.isArray(product.toppings) && product.toppings.length > 0 && (
            <div className="mt-4">
              <h2 className="text-sm font-semibold">Toppings</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.toppings.map((t) => (
                  <span key={t} className="badge bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300">{t}</span>
                ))}
              </div>
            </div>
          )}
          <p className="mt-6 text-3xl font-bold text-red-700 dark:text-red-300">{formatMoney(product.price)}</p>
          <button type="button" onClick={() => setOrdering(true)} className="btn-primary mt-4 !px-6 !py-3">
            Order now
          </button>
          <p className="mt-3 text-xs text-stone-400">
            Demo Payment: this order does not charge a real card. The vendor confirms your order in your dashboard feed.
          </p>
        </div>
      </div>
      {ordering && <OrderModal product={product} onClose={() => setOrdering(false)} />}
    </main>
  );
}

export default function ProductDetailPage(props) {
  return (
    <Suspense fallback={
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <div className="skeleton h-96 w-full" />
      </main>
    }>
      <ProductDetailPageInner {...props} />
    </Suspense>
  );
}
