import Link from "next/link";
import { Pizza } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-orange-100 bg-white dark:border-stone-800 dark:bg-stone-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-white">
              <Pizza className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">
              Pizza<span className="text-red-600">Fun</span>
            </span>
          </Link>
          <p className="mt-3 max-w-sm text-sm text-stone-500 dark:text-stone-400">
            Fresh pizzas, chotpoti and fuska from local vendors — approved
            dishes, honest prices, and orders you can track in your dashboard.
          </p>
        </div>
        <nav aria-label="Explore">
          <h3 className="text-sm font-semibold">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm text-stone-500 dark:text-stone-400">
            <li><Link href="/browse" className="hover:text-red-600">Browse Pizzas</Link></li>
            <li><Link href="/browse?category=Chotpoti" className="hover:text-red-600">Chotpoti</Link></li>
            <li><Link href="/browse?category=Fuska" className="hover:text-red-600">Fuska</Link></li>
          </ul>
        </nav>
        <nav aria-label="Account">
          <h3 className="text-sm font-semibold">Your account</h3>
          <ul className="mt-3 space-y-2 text-sm text-stone-500 dark:text-stone-400">
            <li><Link href="/dashboard" className="hover:text-red-600">Dashboard</Link></li>
            <li><Link href="/dashboard/premium" className="hover:text-red-600">Vendor Premium</Link></li>
            <li><Link href="/login" className="hover:text-red-600">Log in</Link></li>
            <li><Link href="/signup" className="hover:text-red-600">Create account</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-orange-100 px-4 py-4 text-center text-xs text-stone-400 dark:border-stone-800">
        PizzaFun — customer orders use a clearly labelled Demo Payment (no real
        online payment is taken for food orders).
      </div>
    </footer>
  );
}
