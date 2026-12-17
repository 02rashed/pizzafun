"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, AlertCircle, Crown } from "lucide-react";
import { api } from "@/lib/api";

function SuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [state, setState] = useState("verifying"); // verifying | success | error
  const [message, setMessage] = useState("");
  const started = useRef(false);

  const verify = useCallback(async () => {
    if (!sessionId) {
      setState("error");
      setMessage("No Stripe Checkout Session ID was found in this URL.");
      return;
    }
    setState("verifying");
    setMessage("");
    try {
      const result = await api.post("/api/stripe/verify-payment", { sessionId });
      setState("success");
      setMessage(
        result.alreadyProcessed
          ? "This payment was already verified — Premium is active."
          : "Payment verified with Stripe. Vendor Premium is now active."
      );
    } catch (err) {
      setState("error");
      setMessage(err.message || "We could not verify this payment yet. Please retry.");
    }
  }, [sessionId]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    verify();
  }, [verify]);

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <div className="card-panel w-full p-8">
        {state === "verifying" && (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-red-600" />
            <h1 className="mt-4 text-xl font-bold">Verifying your payment…</h1>
            <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
              We are confirming this checkout directly with Stripe on the server. Premium activates only after that check passes.
            </p>
          </>
        )}
        {state === "success" && (
          <>
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white">
              <Crown className="h-7 w-7" />
            </span>
            <h1 className="mt-4 flex items-center justify-center gap-2 text-xl font-bold">
              Premium activated <CheckCircle2 className="h-5 w-5 text-green-600" />
            </h1>
            <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">{message}</p>
            <Link href="/dashboard/products/add" className="btn-primary mt-6 w-full">
              Add your first product
            </Link>
            <Link href="/dashboard" className="btn-secondary mt-2 w-full">Go to vendor dashboard</Link>
          </>
        )}
        {state === "error" && (
          <>
            <AlertCircle className="mx-auto h-10 w-10 text-red-600" />
            <h1 className="mt-4 text-xl font-bold">Payment not verified yet</h1>
            <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">{message}</p>
            <button type="button" onClick={verify} className="btn-primary mt-6 w-full">
              Retry verification
            </button>
            <Link href="/dashboard/premium" className="btn-secondary mt-2 w-full">Back to Premium status</Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-red-600" /></main>}>
      <SuccessInner />
    </Suspense>
  );
}
