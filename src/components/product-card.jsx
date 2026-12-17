"use client";

import Link from "next/link";
import { Store } from "lucide-react";
import { formatMoney } from "@/lib/api";

export default function ProductCard({ product, onOrder }) {
  return (
    <article className="card-panel group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/browse/${product._id}`} className="block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={product.name}
          className="h-48 w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
      </Link>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/browse/${product._id}`} className="font-semibold leading-snug text-stone-900 hover:text-red-700 dark:text-stone-50">
            {product.name}
          </Link>
          <span className="badge shrink-0 bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300">
            {formatMoney(product.price)}
          </span>
        </div>
        <p className="mt-1.5 line-clamp-2 text-sm text-stone-500 dark:text-stone-400">{product.description}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-stone-400">
            <Store className="h-3.5 w-3.5" /> {product.vendorName || "PizzaFun Kitchen"}
          </span>
          <span className="badge bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300">{product.category}</span>
        </div>
        <div className="mt-4 flex gap-2">
          <Link href={`/browse/${product._id}`} className="btn-secondary flex-1 !px-3">
            Details
          </Link>
          {onOrder && (
            <button type="button" onClick={() => onOrder(product)} className="btn-primary flex-1 !px-3">
              Order now
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
