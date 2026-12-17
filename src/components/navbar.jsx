"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pizza, Menu, X, LayoutDashboard, LogOut } from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import ThemeToggle from "./theme-toggle";
import { useToast } from "./toast";

function initials(name = "?") {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function Navbar() {
  const router = useRouter();
  const toast = useToast();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const user = session?.user;

  async function handleLogout() {
    await signOut();
    toast("You have been logged out");
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-orange-100 bg-[#fff8f1]/90 backdrop-blur dark:border-stone-800 dark:bg-[#17100e]/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-white">
            <Pizza className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-stone-900 dark:text-stone-50">
            Pizza<span className="text-red-600">Fun</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <Link href="/browse" className="btn-ghost">Browse Pizzas</Link>
          <Link href="/browse?category=Chotpoti" className="btn-ghost">Chotpoti</Link>
          <Link href="/browse?category=Fuska" className="btn-ghost">Fuska</Link>
          {user && (
            <Link href="/dashboard" className="btn-ghost">
              <LayoutDashboard className="h-4 w-4" /> Dashboard
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          {!isPending && !user && (
            <>
              <Link href="/login" className="btn-ghost hidden sm:inline-flex">Log in</Link>
              <Link href="/signup" className="btn-primary !px-4">Sign up</Link>
            </>
          )}
          {user && (
            <div className="flex items-center gap-2">
              <Link href="/dashboard" className="flex items-center gap-2" title={user.email}>
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt={user.name} className="h-9 w-9 rounded-full object-cover ring-2 ring-red-100 dark:ring-red-900" />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">
                    {initials(user.name)}
                  </span>
                )}
                <span className="hidden max-w-32 truncate text-sm font-medium lg:block">{user.name}</span>
              </Link>
              <button type="button" onClick={handleLogout} className="btn-ghost hidden sm:inline-flex" aria-label="Log out">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
          <button
            type="button"
            className="btn-ghost !p-2.5 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-orange-100 px-4 py-3 dark:border-stone-800 md:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-1">
            <Link href="/browse" onClick={() => setOpen(false)} className="nav-link">Browse Pizzas</Link>
            <Link href="/browse?category=Chotpoti" onClick={() => setOpen(false)} className="nav-link">Chotpoti</Link>
            <Link href="/browse?category=Fuska" onClick={() => setOpen(false)} className="nav-link">Fuska</Link>
            {user ? (
              <>
                <Link href="/dashboard" onClick={() => setOpen(false)} className="nav-link">
                  <LayoutDashboard className="h-4 w-4" /> Dashboard
                </Link>
                <button type="button" onClick={handleLogout} className="nav-link text-left">
                  <LogOut className="h-4 w-4" /> Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="nav-link">Log in</Link>
                <Link href="/signup" onClick={() => setOpen(false)} className="nav-link">Sign up</Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
