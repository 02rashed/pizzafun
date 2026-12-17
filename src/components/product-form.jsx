"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ImagePlus, Trash2, Crown } from "lucide-react";
import { uploadImage } from "@/lib/api";

const CATEGORIES = ["Pizza", "Chotpoti", "Fuska", "Sides", "Drinks"];
const SIZES = [6, 8, 12];

export default function ProductForm({
  initial = {},
  submitLabel,
  onSubmit,
  premiumRequiredError,
  onUpgrade,
}) {
  const fileRef = useRef(null);
  const [name, setName] = useState(initial.name || "");
  const [description, setDescription] = useState(initial.description || "");
  const [price, setPrice] = useState(initial.price ?? "");
  const [category, setCategory] = useState(initial.category || "Pizza");
  const [sizes, setSizes] = useState(initial.sizes?.length ? initial.sizes : [6, 8, 12]);
  const [imageUrl, setImageUrl] = useState(initial.image || "");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(initial.image || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function toggleSize(size) {
    setSizes((prev) => (prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size].sort((a, b) => a - b)));
  }

  function pickFile(file) {
    setError("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setError("Product image must be a JPEG, PNG, WebP or GIF file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Product image must be 5MB or smaller.");
      return;
    }
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      let image = imageUrl.trim();
      if (imageFile) {
        const uploaded = await uploadImage(imageFile, "product");
        image = uploaded.url;
      }
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        category,
        sizes,
        image,
      });
    } catch (err) {
      if (err.status === 403 && (err.body?.code === "PREMIUM_REQUIRED" || /premium/i.test(err.message))) {
        setError("premium-required");
      } else {
        setError(err.message || "Could not save this product");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error === "premium-required" ? (
        <div className="rounded-2xl bg-red-600 p-5 text-white" role="alert">
          <h2 className="flex items-center gap-2 font-semibold"><Crown className="h-5 w-5" /> Vendor Premium required</h2>
          <p className="mt-1 text-sm text-red-50">
            Creating products needs a one-time Premium payment. {premiumRequiredError}
          </p>
          <Link href="/dashboard/premium" onClick={onUpgrade} className="mt-4 inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-red-700">
            View Premium options
          </Link>
        </div>
      ) : error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>
      ) : null}

      <div>
        <label htmlFor="product-name" className="label">Product name</label>
        <input id="product-name" required value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Margherita Pizza" />
      </div>
      <div>
        <label htmlFor="product-description" className="label">Description</label>
        <textarea id="product-description" required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className="input" placeholder="Tell customers what makes this dish special…" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="product-price" className="label">Price (USD)</label>
          <input id="product-price" required type="number" min="0.01" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="input" placeholder="12.99" />
        </div>
        <div>
          <label htmlFor="product-category" className="label">Category</label>
          <select id="product-category" value={category} onChange={(e) => setCategory(e.target.value)} className="input">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <fieldset>
        <legend className="label">Available sizes</legend>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <label key={size} className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${sizes.includes(size) ? "border-red-600 bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200" : "border-orange-100 dark:border-stone-700"}`}>
              <input type="checkbox" checked={sizes.includes(size)} onChange={() => toggleSize(size)} className="accent-red-600" />
              {size}″
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <span className="label">Product image</span>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => pickFile(e.target.files?.[0])} aria-label="Upload a product image" />
        {preview ? (
          <div className="flex flex-wrap items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Product preview" className="h-28 w-40 rounded-2xl object-cover" />
            <div className="flex gap-2">
              <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary !px-3">
                <ImagePlus className="h-4 w-4" /> Change image
              </button>
              <button
                type="button"
                onClick={() => { setImageFile(null); setPreview(""); setImageUrl(""); if (fileRef.current) fileRef.current.value = ""; }}
                className="btn-ghost !text-red-600"
              >
                <Trash2 className="h-4 w-4" /> Remove
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary">
            <ImagePlus className="h-4 w-4" /> Upload product image
          </button>
        )}
        <input
          type="url"
          value={imageUrl}
          onChange={(e) => { setImageUrl(e.target.value); if (!imageFile) setPreview(e.target.value); }}
          placeholder="…or paste an https image URL"
          className="input mt-3"
          aria-label="Product image URL"
        />
      </div>
      <button type="submit" disabled={busy || sizes.length === 0} className="btn-primary w-full sm:w-auto">
        {busy ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
