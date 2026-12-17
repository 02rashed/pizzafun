"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  LayoutDashboard, ShoppingBag, User, Package, PlusCircle, Inbox,
  Crown, Users, Store, BadgeCheck, CreditCard, Settings, Menu, X, LogOut, Pizza,
} from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import { api } from "@/lib/api";
import ThemeToggle from "@/components/theme-toggle";
import { RoleBadge, PremiumBadge } from "@/components/dashboard-ui";

const NAV = {
  user: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/my-orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/profile", label: "Profile Settings", icon: User },
  ],
  vendor: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/products", label: "My Products", icon: Package },
    { href: "/dashboard/products/add", label: "Add Product", icon: PlusCircle },
    { href: "/dashboard/incoming-orders", label: "Incoming Orders", icon: Inbox },
    { href: "/dashboard/premium", label: "Premium Status", icon: Crown },
    { href: "/dashboard/profile", label: "Profile Settings", icon: User },
  ],
  admin: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "All Users", icon: Users },
    { href: "/dashboard/admin/vendors", label: "All Vendors", icon: Store },
    { href: "/dashboard/admin/customers", label: "All Customers", icon: Users },
    { href: "/dashboard/admin/approvals", label: "Product Approvals", icon: BadgeCheck },
    { href: "/dashboard/admin/products", label: "All Products", icon: Package },
    { href: "/dashboard/admin/orders", label: "All Orders", icon: ShoppingBag },
    { href: "/dashboard/admin/payments", label: "Payment Records", icon: CreditCard },
    { href: "/dashboard/admin/settings", label: "Settings", icon: Settings },
  ],
};

function DashboardLayoutInner({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [profile, setProfile] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, session, pathname, router]);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    (async () => {
      try {
        const me = await api.get("/api/users/me");
        if (!cancelled) setProfile(me);
      } catch {
        // Fall back to the Better Auth session user below.
      }
    })();
    return () => { cancelled = true; };
  }, [session]);

  // Mobile menu closes via the nav link onClick handlers below.

  if (isPending || !session?.user) {
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <p className="text-sm text-stone-500">Loading your dashboard…</p>
      </main>
    );
  }

  const role = profile?.role || session.user.role || "user";
  const premium = profile?.premium ?? session.user.premium ?? false;
  const name = profile?.name || session.user.name || "";
  const email = profile?.email || session.user.email || "";
  const image = profile?.image || session.user.image || null;
  const items = NAV[role] || NAV.user;

  async function handleLogout() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-white">
          <Pizza className="h-5 w-5" />
        </span>
        <div>
          <p className="font-bold leading-tight">Pizza<span className="text-red-600">Fun</span></p>
          <p className="text-xs capitalize text-stone-400">{role} dashboard</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Dashboard">
        {items.map((item) => {
          const active = item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={`nav-link ${active ? "nav-link-active" : ""}`}>
              <Icon className="h-4.5 w-4.5 shrink-0" /> {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-orange-100 p-4 dark:border-stone-800">
        <button type="button" onClick={handleLogout} className="nav-link w-full text-left">
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <main className="mx-auto flex w-full max-w-[1400px] flex-1 gap-0 px-0 sm:px-4 lg:px-6 lg:py-6">
      <aside className="card-panel sticky top-24 hidden h-[calc(100vh-7.5rem)] w-64 shrink-0 self-start overflow-hidden lg:block" aria-label="Dashboard sidebar">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button type="button" className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} aria-label="Close dashboard menu" />
          <aside className="card-panel absolute inset-y-0 left-0 w-72 !rounded-none shadow-xl" aria-label="Dashboard sidebar mobile">
            {sidebar}
          </aside>
        </div>
      )}

      <section className="min-w-0 flex-1 px-4 py-6 sm:px-2 lg:px-6 lg:py-0">
        <header className="card-panel mb-6 flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <button type="button" className="btn-ghost !p-2 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open dashboard menu">
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{name}</p>
              <p className="truncate text-xs text-stone-400">{email}</p>
            </div>
            <RoleBadge role={role} />
            {role === "vendor" && <PremiumBadge premium={premium} />}
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt={name} className="h-9 w-9 rounded-full object-cover ring-2 ring-red-100 dark:ring-red-900" />
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">
                {name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase() || "?"}
              </span>
            )}
            <button type="button" onClick={() => setMobileOpen(false)} className="btn-ghost hidden !p-2 lg:hidden" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>
        {children}
      </section>
    </main>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center px-4 py-16"><p className="text-sm text-stone-500">Loading your dashboard…</p></main>}>
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </Suspense>
  );
}
