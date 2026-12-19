"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, ArrowLeft } from "lucide-react";
import { useCartStore } from "@/store/usecartStore";

const ROUTE_TITLES: Record<string, string> = {
  "/bag": "Your Bag",
  "/coupons": "Coupons",
  "/checkout": "Checkout",
  "/success": "Order Confirmed",
};

const BACK_TARGETS: Record<string, string> = {
  "/bag": "/",
  "/coupons": "/bag",
  "/checkout": "/bag",
};

export default function Header() {
  const pathname = usePathname();
  const items = useCartStore(s => s.items);
  const hasHydrated = useCartStore(s => s._hasHydrated);

  const itemCount = hasHydrated
    ? items.reduce((total, item) => total + item.qty, 0)
    : 0;

  const isHome = pathname === "/";
  const backHref = BACK_TARGETS[pathname];
  const pageTitle = ROUTE_TITLES[pathname];

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-[#FAF8F5]/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* Left: Brand on home, Back + Title on inner screens */}
        <div className="flex min-w-0 items-center gap-3">
          {backHref ? (
            <Link
              href={backHref}
              aria-label="Go back"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-900 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B]"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
          ) : null}

          {isHome ? (
            <Link
              href="/"
              className="font-display text-xl font-bold tracking-tight text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B] focus-visible:ring-offset-2"
            >
              Quickeee<span className="text-[#E05A2B]">.</span>
            </Link>
          ) : (
            <div className="flex min-w-0 items-baseline gap-2">
              <span className="truncate font-display text-lg font-semibold text-neutral-950">
                {pageTitle ?? "Quickeee."}
              </span>
            </div>
          )}
        </div>

        {/* Right: Live Bag icon (hidden on /success after order is done) */}
        {pathname !== "/success" && (
          <Link
            href="/bag"
            aria-label={`Shopping bag with ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
            className="relative flex h-11 items-center gap-2 rounded-full border border-neutral-900 bg-neutral-950 px-4 text-sm font-medium text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span
              className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E05A2B] px-1.5 text-[11px] font-bold text-white"
              aria-live="polite"
            >
              {itemCount}
            </span>
          </Link>
        )}
      </div>
    </header>
  );
}
