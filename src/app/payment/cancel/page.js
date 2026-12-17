import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <div className="card-panel w-full p-8">
        <XCircle className="mx-auto h-12 w-12 text-stone-400" />
        <h1 className="mt-4 text-xl font-bold">Checkout cancelled</h1>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
          No payment was taken and your Premium status has not changed. You
          can return to the Premium page whenever you are ready — vendors
          need Premium before creating products.
        </p>
        <Link href="/dashboard/premium" className="btn-primary mt-6 w-full">
          Back to Premium status
        </Link>
        <Link href="/dashboard" className="btn-secondary mt-2 w-full">
          Go to dashboard
        </Link>
      </div>
    </main>
  );
}
