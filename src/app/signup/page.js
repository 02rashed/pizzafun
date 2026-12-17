"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Trash2, User, Store } from "lucide-react";
import { signUp, signIn } from "@/lib/auth-client";
import { uploadImage } from "@/lib/api";
import { useToast } from "@/components/toast";

export default function SignupPage() {
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  function pickImage(file) {
    setError("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setError("Profile image must be a JPEG, PNG, WebP or GIF file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Profile image must be 5MB or smaller.");
      return;
    }
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  function removeImage() {
    setImageFile(null);
    setPreview("");
    if (fileRef.current) fileRef.current.value = "";
  }

  async function handleGoogle() {
    setGoogleBusy(true);
    const { error } = await signIn.social({ provider: "google", callbackURL: "/dashboard" });
    if (error) {
      setGoogleBusy(false);
      setError(error.message || "Google sign-up failed. Please try again.");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      let imageUrl;
      if (imageFile) {
        setUploading(true);
        try {
          const uploaded = await uploadImage(imageFile, "profile");
          imageUrl = uploaded.url;
        } catch (err) {
          setError(err.message || "Profile image upload failed. Please try again or remove the image.");
          return;
        } finally {
          setUploading(false);
        }
      }

      const { error } = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        ...(imageUrl ? { image: imageUrl } : {}),
      });
      if (error) {
        setError(error.message || "Could not create your account.");
        return;
      }
      toast("Account created — welcome to PizzaFun");
      router.push("/dashboard");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
      <div className="card-panel p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight">Create your PizzaFun account</h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Customers order dishes. Vendors can unlock Premium to sell theirs.
        </p>

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-950 dark:text-red-200" role="alert">
            {error}
          </p>
        )}

        <button type="button" onClick={handleGoogle} disabled={googleBusy} className="btn-secondary mt-6 w-full">
          <span aria-hidden="true" className="font-bold">G</span>
          {googleBusy ? "Redirecting to Google…" : "Continue with Google"}
        </button>
        <p className="mt-2 text-xs text-stone-400">
          Google accounts start as customers. Vendors: sign up with email so you can choose the vendor role.
        </p>

        <div className="my-5 flex items-center gap-3 text-xs text-stone-400">
          <span className="h-px flex-1 bg-orange-100 dark:bg-stone-700" /> or with email <span className="h-px flex-1 bg-orange-100 dark:bg-stone-700" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span className="label">I am joining as</span>
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Account type">
              <button
                type="button"
                role="radio"
                aria-checked={role === "user"}
                onClick={() => setRole("user")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                  role === "user"
                    ? "border-red-600 bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200"
                    : "border-orange-100 hover:bg-red-50 dark:border-stone-700 dark:hover:bg-red-950"
                }`}
              >
                <User className="h-4 w-4" /> Customer
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={role === "vendor"}
                onClick={() => setRole("vendor")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                  role === "vendor"
                    ? "border-red-600 bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200"
                    : "border-orange-100 hover:bg-red-50 dark:border-stone-700 dark:hover:bg-red-950"
                }`}
              >
                <Store className="h-4 w-4" /> Vendor
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="signup-name" className="label">Full name</label>
            <input id="signup-name" required value={name} onChange={(e) => setName(e.target.value)} className="input" autoComplete="name" placeholder="Your name" />
          </div>
          <div>
            <label htmlFor="signup-email" className="label">Email</label>
            <input id="signup-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" autoComplete="email" placeholder="you@example.com" />
          </div>
          <div>
            <label htmlFor="signup-password" className="label">Password</label>
            <input id="signup-password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="input" autoComplete="new-password" placeholder="At least 8 characters" />
          </div>

          <div>
            <span className="label">Profile picture <span className="font-normal text-stone-400">(optional)</span></span>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => pickImage(e.target.files?.[0])} aria-label="Choose a profile picture" />
            {preview ? (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Profile preview" className="h-16 w-16 rounded-full object-cover ring-2 ring-red-100 dark:ring-red-900" />
                <div className="flex gap-2">
                  <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary !px-3">Change</button>
                  <button type="button" onClick={removeImage} className="btn-ghost !text-red-600">
                    <Trash2 className="h-4 w-4" /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary w-full">
                <ImagePlus className="h-4 w-4" /> Add a profile picture
              </button>
            )}
          </div>

          <button type="submit" disabled={busy || uploading} className="btn-primary w-full">
            {uploading ? "Uploading your picture…" : busy ? "Creating account…" : `Create ${role === "vendor" ? "vendor" : "customer"} account`}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-stone-500 dark:text-stone-400">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-red-600 hover:text-red-700">Log in</Link>
        </p>
      </div>
    </main>
  );
}
