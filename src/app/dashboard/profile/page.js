"use client";

import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Trash2, KeyRound } from "lucide-react";
import { api, uploadImage } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { PageHeader, RoleBadge, PremiumBadge, ErrorState } from "@/components/dashboard-ui";
import { useToast } from "@/components/toast";

export default function ProfileSettingsPage() {
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef(null);
  const [me, setMe] = useState(null);
  const [name, setName] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.get("/api/users/me");
        if (cancelled) return;
        setMe(data);
        setName(data.name || "");
        setPreview(data.image || "");
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load your profile");
      }
    })();
    return () => { cancelled = true; };
  }, []);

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
    setRemoveImage(false);
  }

  async function saveProfile(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      let image = me?.image || null;
      if (imageFile) {
        const uploaded = await uploadImage(imageFile, "profile");
        image = uploaded.url;
      } else if (removeImage) {
        image = null;
      }
      const updated = await api.patch("/api/users/profile", { name: name.trim(), image });
      setMe(updated);
      setImageFile(null);
      setRemoveImage(false);
      toast("Profile updated");
      router.refresh();
    } catch (err) {
      setError(err.message || "Could not update your profile");
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setError("");
    setPwBusy(true);
    const { error } = await authClient.changePassword({ currentPassword, newPassword });
    setPwBusy(false);
    if (error) {
      setError(error.message || "Could not change your password");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    toast("Password changed");
  }

  if (error && !me) return <><PageHeader title="Profile Settings" /><ErrorState message={error} onRetry={() => window.location.reload()} /></>;
  if (!me) return <div className="skeleton h-96 w-full max-w-2xl" />;

  return (
    <>
      <PageHeader title="Profile Settings" subtitle="Your role and Premium status are managed by the server and cannot be changed here." />
      <div className="grid max-w-3xl gap-6">
        <section className="card-panel p-5 sm:p-6" aria-label="Profile details">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            {preview && !removeImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt={me.name} className="h-16 w-16 rounded-full object-cover ring-2 ring-red-100 dark:ring-red-900" />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 text-lg font-bold text-white">
                {(me.name || "?").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
              </span>
            )}
            <div>
              <p className="font-semibold">{me.name}</p>
              <p className="text-sm text-stone-400">{me.email}</p>
              <div className="mt-1 flex gap-2">
                <RoleBadge role={me.role} />
                {me.role === "vendor" && <PremiumBadge premium={me.premium} />}
              </div>
            </div>
          </div>

          {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}

          <form onSubmit={saveProfile} className="space-y-4">
            <div>
              <label htmlFor="profile-name" className="label">Display name</label>
              <input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} className="input" required minLength={2} maxLength={80} />
            </div>
            <div>
              <span className="label">Profile picture</span>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => pickImage(e.target.files?.[0])} aria-label="Upload a new profile picture" />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary">
                  <ImagePlus className="h-4 w-4" /> {preview ? "Change picture" : "Add picture"}
                </button>
                {(preview || removeImage === false) && me.image && !imageFile && (
                  <button
                    type="button"
                    onClick={() => { setRemoveImage(true); setPreview(""); setImageFile(null); }}
                    className="btn-ghost !text-red-600"
                  >
                    <Trash2 className="h-4 w-4" /> Remove picture
                  </button>
                )}
              </div>
              <p className="mt-2 text-xs text-stone-400">Images are hosted via ImgBB through the Express server. Max 5MB.</p>
            </div>
            <button type="submit" disabled={busy} className="btn-primary">
              {busy ? "Saving…" : "Save profile"}
            </button>
          </form>
        </section>

        <section className="card-panel p-5 sm:p-6" aria-label="Change password">
          <h2 className="flex items-center gap-2 font-semibold"><KeyRound className="h-5 w-5 text-red-600" /> Change password</h2>
          <p className="mt-1 text-sm text-stone-400">For email/password accounts only. Google accounts do not have a PizzaFun password.</p>
          <form onSubmit={changePassword} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="current-password" className="label">Current password</label>
              <input id="current-password" type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="input" autoComplete="current-password" />
            </div>
            <div>
              <label htmlFor="new-password" className="label">New password</label>
              <input id="new-password" type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input" autoComplete="new-password" />
            </div>
            <button type="submit" disabled={pwBusy} className="btn-secondary justify-self-start">
              {pwBusy ? "Changing…" : "Change password"}
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
