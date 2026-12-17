"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "@/lib/auth-client";
import { useToast } from "@/components/toast";

function LoginInner() {
  const router = useRouter();
  const toast = useToast();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await signIn.email({ email, password, callbackURL: next });
    setBusy(false);
    if (error) {
      setError(error.message || "Could not log in. Check your email and password.");
      return;
    }
    toast("Welcome back to PizzaFun");
    router.push(next);
    router.refresh();
  }

  async function handleGoogle() {
    setGoogleBusy(true);
    setError("");
    const { error } = await signIn.social({ provider: "google", callbackURL: next });
    if (error) {
      setGoogleBusy(false);
      setError(error.message || "Google login failed. Please try again.");
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
      <div className="card-panel p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight">Log in to PizzaFun</h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Order food, manage your dishes, or run the marketplace.</p>

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-950 dark:text-red-200" role="alert">
            {error}
          </p>
        )}

        <button type="button" onClick={handleGoogle} disabled={googleBusy} className="btn-secondary mt-6 w-full">
          <span aria-hidden="true" className="font-bold">G</span>
          {googleBusy ? "Redirecting to Google…" : "Continue with Google"}
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-stone-400">
          <span className="h-px flex-1 bg-orange-100 dark:bg-stone-700" /> or with email <span className="h-px flex-1 bg-orange-100 dark:bg-stone-700" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="label">Email</label>
            <input id="login-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" autoComplete="email" placeholder="you@example.com" />
          </div>
          <div>
            <label htmlFor="login-password" className="label">Password</label>
            <input id="login-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input" autoComplete="current-password" placeholder="Your password" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-stone-500 dark:text-stone-400">
          New to PizzaFun?{" "}
          <Link href="/signup" className="font-semibold text-red-600 hover:text-red-700">Create an account</Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center"><div className="skeleton h-64 w-full max-w-md" /></main>}>
      <LoginInner />
    </Suspense>
  );
}
