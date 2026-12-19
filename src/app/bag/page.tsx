/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { COUPONS } from "@/data/coupons";
import { useCartStore } from "@/store/usecartStore";
import { calculatePricing, type CartItem } from "@/lib/pricing";
import { formatINR } from "@/lib/format";
import PriceBreakdown from "@/components/PriceBreakdown";

export default function BagPage() {
  const items = useCartStore(s => s.items);
  const appliedCouponCode = useCartStore(s => s.appliedCouponCode);
  const hasHydrated = useCartStore(s => s._hasHydrated);
  const updateQty = useCartStore(s => s.updateQty);
  const changeVariant = useCartStore(s => s.changeVariant);
  const removeItem = useCartStore(s => s.removeItem);
  const addItem = useCartStore(s => s.addItem);
  const removeCoupon = useCartStore(s => s.removeCoupon);

  const [removedItem, setRemovedItem] = useState<CartItem | null>(null);
  const [evictionMsg, setEvictionMsg] = useState<string | null>(null);

  const appliedCoupon = useMemo(
    () =>
      COUPONS.find(c => c.code === appliedCouponCode && !c.isExpired) ?? null,
    [appliedCouponCode],
  );

  const pricing = useMemo(
    () => calculatePricing(items, appliedCoupon),
    [items, appliedCoupon],
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items],
  );

  // Auto-evict applied coupon if bag subtotal drops below minOrder
  useEffect(() => {
    if (!hasHydrated || !appliedCoupon) return;
    if (pricing.subtotal < appliedCoupon.minOrder) {
      setEvictionMsg(
        `Coupon ${appliedCoupon.code} was removed because your bag dropped below ${formatINR(
          appliedCoupon.minOrder,
        )}.`,
      );
      removeCoupon();
    }
  }, [hasHydrated, appliedCoupon, pricing.subtotal, removeCoupon]);

  const handleRemove = (item: CartItem) => {
    setRemovedItem(item);
    removeItem(item.productId, item.variant);
  };

  const handleUndo = () => {
    if (!removedItem) return;
    for (let i = 0; i < removedItem.qty; i++) {
      addItem({
        productId: removedItem.productId,
        name: removedItem.name,
        brand: removedItem.brand,
        image: removedItem.image,
        variant: removedItem.variant,
        mrp: removedItem.mrp,
        price: removedItem.price,
      });
    }
    setRemovedItem(null);
  };

  // Prevent flicker before localStorage rehydrates
  if (!hasHydrated) {
    return (
      <div
        className="space-y-4 py-8"
        aria-label="Loading your bag"
        role="status"
      >
        <div className="h-28 animate-pulse rounded-2xl bg-neutral-200/80" />
        <div className="h-28 animate-pulse rounded-2xl bg-neutral-200/80" />
      </div>
    );
  }

  // Empty Bag State
  if (items.length === 0) {
    return (
      <section className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
        {removedItem && (
          <div className="mb-6 flex w-full items-center justify-between gap-2 rounded-xl bg-neutral-950 px-3.5 py-2.5 text-left text-xs text-white">
            <span className="truncate">Removed {removedItem.name}</span>
            <button
              type="button"
              onClick={handleUndo}
              className="flex shrink-0 items-center gap-1 font-bold text-[#E05A2B] hover:underline"
            >
              <Undo2 className="h-3.5 w-3.5" />
              Undo
            </button>
          </div>
        )}

        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF8F5] text-neutral-500">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold text-neutral-950">
          Your bag is empty
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Looks like you haven&apos;t added anything yet. Explore Drop 04 to
          find your next favorite piece.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-neutral-950 px-6 text-sm font-semibold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B]"
        >
          Start shopping
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      {/* Undo Remove Toast Banner */}
      {removedItem && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-xl bg-neutral-950 px-4 py-3 text-sm text-white"
        >
          <span className="truncate">
            Removed <strong>{removedItem.name}</strong> ({removedItem.variant})
          </span>
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={handleUndo}
              className="flex items-center gap-1 font-semibold text-[#E05A2B] hover:underline"
            >
              <Undo2 className="h-4 w-4" />
              Undo
            </button>
            <button
              type="button"
              onClick={() => setRemovedItem(null)}
              aria-label="Dismiss notification"
              className="text-neutral-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Coupon Auto-Eviction Notice */}
      {evictionMsg && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <span>{evictionMsg}</span>
          <button
            type="button"
            onClick={() => setEvictionMsg(null)}
            aria-label="Dismiss warning"
            className="text-amber-700 hover:text-amber-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Cart Items */}
        <div className="space-y-4 lg:col-span-7 xl:col-span-8">
          <div className="flex items-baseline justify-between">
            <h1 className="font-display text-2xl font-bold text-neutral-950">
              Shopping Bag
            </h1>
            <span className="text-sm text-neutral-500">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </span>
          </div>

          <ul className="space-y-4">
            {items.map(item => {
              const productMeta = PRODUCTS.find(p => p.id === item.productId);
              const variants = productMeta?.variants ?? [item.variant];

              return (
                <li
                  key={`${item.productId}-${item.variant}`}
                  className="flex gap-4 rounded-2xl border border-neutral-200 bg-white p-4"
                >
                  {/* Thumbnail */}
                  <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-32 sm:w-28">
                    <Image
                      src={item.image}
                      alt={`${item.brand} ${item.name}`}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                          {item.brand}
                        </p>
                        <h2 className="truncate font-display text-base font-semibold text-neutral-950">
                          {item.name}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemove(item)}
                        aria-label={`Remove ${item.name} (${item.variant})`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-neutral-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Variant Selector + Price */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-3">
                      <label className="flex items-center gap-1.5 text-xs font-medium text-neutral-600">
                        <span>{productMeta?.variantLabel ?? "Variant"}:</span>
                        <select
                          value={item.variant}
                          onChange={e =>
                            changeVariant(
                              item.productId,
                              item.variant,
                              e.target.value,
                            )
                          }
                          aria-label={`Change variant for ${item.name}`}
                          className="h-8 rounded-lg border border-neutral-300 bg-[#FAF8F5] px-2 text-xs font-semibold text-neutral-900 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-[#E05A2B]/30"
                        >
                          {variants.map(v => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    {/* Bottom row: Stepper + Line Price */}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                      <div className="inline-flex items-center rounded-xl border border-neutral-300 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQty(item.productId, item.variant, -1)
                          }
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-9 w-9 items-center justify-center text-neutral-700 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span
                          className="min-w-8 text-center text-sm font-bold text-neutral-950"
                          aria-live="polite"
                        >
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQty(item.productId, item.variant, 1)
                          }
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-9 w-9 items-center justify-center text-neutral-700 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-bold text-neutral-950">
                          {formatINR(item.price * item.qty)}
                        </p>
                        {item.mrp > item.price && (
                          <p className="text-xs text-neutral-400 line-through">
                            {formatINR(item.mrp * item.qty)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right: Coupons Card + Sticky Summary */}
        <aside className="space-y-4 lg:col-span-5 xl:col-span-4">
          <div className="lg:sticky lg:top-20 lg:space-y-4">
            {/* Coupons Link / Applied State */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-4">
              {appliedCoupon ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <Tag className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-neutral-950">
                        {appliedCoupon.code} applied
                      </p>
                      <p className="text-xs text-emerald-700">
                        Saved {formatINR(pricing.couponDiscount)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="h-9 rounded-lg px-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B]"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <Link
                  href="/coupons"
                  className="flex items-center justify-between gap-2 text-sm font-semibold text-neutral-950 transition hover:text-[#E05A2B]"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#E05A2B]">
                      <Tag className="h-4 w-4" />
                    </span>
                    Apply a coupon
                  </span>
                  <ChevronRight className="h-4 w-4 text-neutral-400" />
                </Link>
              )}
              {appliedCoupon && (
                <Link
                  href="/coupons"
                  className="mt-3 block border-t border-neutral-100 pt-2.5 text-xs font-semibold text-[#E05A2B] hover:underline"
                >
                  View all coupons
                </Link>
              )}
            </div>

            <PriceBreakdown
              pricing={pricing}
              appliedCouponCode={appliedCoupon?.code}
              itemCount={itemCount}
            />

            <Link
              href="/checkout"
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-bold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B] focus-visible:ring-offset-2 lg:mt-0"
            >
              Proceed to Checkout · {formatINR(pricing.amountPayable)}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}

