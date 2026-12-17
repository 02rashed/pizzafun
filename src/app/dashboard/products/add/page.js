"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Crown } from "lucide-react";
import { api } from "@/lib/api";
import ProductForm from "@/components/product-form";
import { PageHeader } from "@/components/dashboard-ui";
import { useToast } from "@/components/toast";

export default function AddProductPage() {
  const router = useRouter();
  const toast = useToast();

  async function handleSubmit(payload) {
    await api.post("/api/products", payload);
    toast("Product submitted — it will appear publicly after admin approval.");
    router.push("/dashboard/products");
  }

  return (
    <>
      <PageHeader
        title="Add Product"
        subtitle="Premium vendors only. New products start as pending and need admin approval before they appear in the marketplace."
        actions={<Link href="/dashboard/premium" className="btn-secondary"><Crown className="h-4 w-4" /> Premium status</Link>}
      />
      <div className="card-panel max-w-2xl p-5 sm:p-6">
        <ProductForm
          submitLabel="Submit for approval"
          onSubmit={handleSubmit}
          premiumRequiredError="Your account is not Premium yet, so the server will block this submission until you pay once."
        />
      </div>
    </>
  );
}
