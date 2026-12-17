"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, formatMoney } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useToast } from "./toast";

export default function OrderModal({ product, onClose }) {
  const router = useRouter();
  const toast = useToast();
  const { data: session } = useSession();
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState(product?.sizes?.[0] ?? 6);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!product) return null;

  const total = (Number(product.price) || 0) * quantity;

  async function placeOrder() {
    if (!session?.user) {
      router.push(`/login?next=${encodeURIComponent(`/browse/${product._id}`)}`);
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api.post("/api/orders", { productId: product._id, quantity, size });
      toast("Order placed — the vendor will confirm it shortly (Demo Payment).");
      onClose();
      router.push("/dashboard/my-orders");
    } catch (err) {
      setError(err.message || "Could not place this order");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label={`Order ${product.name}`}>
      <div className="card-panel w-full max-w-md p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">{product.name}</h2>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              {product.vendorName || "PizzaFun Kitchen"} · {formatMoney(product.price)} each
            </p>
          </div>
          <button type="button" onClick={onClose} className="btn-ghost !p-2" aria-label="Close">✕</button>
        </div>

        <div className="mt-5 space-y-4">
          {Array.isArray(product.sizes) && product.sizes.length > 0 && (
            <div>
              <label htmlFor="order-size" className="label">Size</label>
              <select id="order-size" className="input" value={size} onChange={(e) => setSize(Number(e.target.value))}>
                {product.sizes.map((s) => (
                  <option key={s} value={s}>{s}″</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label htmlFor="order-qty" className="label">Quantity</label>
            <input
              id="order-qty"
              type="number"
              min={1}
              max={50}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
              className="input"
            />
          </div>
          <div className="flex items-center justify-between rounded-xl bg-red-50 px-4 py-3 text-sm dark:bg-red-950">
            <span className="font-medium">Total (Demo Payment — pay on delivery)</span>
            <span className="font-bold text-red-700 dark:text-red-300">{formatMoney(total)}</span>
          </div>
          {error && <p className="text-sm font-medium text-red-600" role="alert">{error}</p>}
          {!session?.user && (
            <p className="text-sm text-stone-500 dark:text-stone-400">You will be asked to log in before this order is placed.</p>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={busy} className="btn-secondary">Cancel</button>
          <button type="button" onClick={placeOrder} disabled={busy} className="btn-primary">
            {busy ? "Placing order…" : "Place order"}
          </button>
        </div>
      </div>
    </div>
  );
}
