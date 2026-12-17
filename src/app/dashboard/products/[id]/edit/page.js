"use client";

import { Suspense, use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import ProductForm from "@/components/product-form";
import { PageHeader, ErrorState } from "@/components/dashboard-ui";
import { useToast } from "@/components/toast";

function EditProductPageInner({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const toast = useToast();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.get(`/api/products/${id}`);
        if (!cancelled) setProduct(data);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load this product");
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  async function handleSubmit(payload) {
    const updated = await api.patch(`/api/products/${id}`, payload);
    toast(
      updated.status === "pending"
        ? "Product updated and sent back for admin approval."
        : "Product updated."
    );
    router.push("/dashboard/products");
  }

  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!product) return <div className="skeleton h-96 w-full max-w-2xl" />;

  return (
    <>
      <PageHeader title="Edit Product" subtitle="Changes to an approved dish require admin re-approval before they go public again." />
      <div className="card-panel max-w-2xl p-5 sm:p-6">
        <ProductForm initial={product} submitLabel="Save changes" onSubmit={handleSubmit} />
      </div>
    </>
  );
}

export default function EditProductPage(props) {
  return (
    <Suspense fallback={<div className="skeleton h-96 w-full max-w-2xl" />}>
      <EditProductPageInner {...props} />
    </Suspense>
  );
}
