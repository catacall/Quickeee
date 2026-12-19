"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Lock,
  Sparkles,
  Tag,
} from "lucide-react";
import { COUPONS, type ExtendedCoupon } from "@/data/coupons";
import { useCartStore } from "@/store/usecartStore";
import { getCouponDiscount } from "@/lib/pricing";
import { formatINR } from "@/lib/format";

export default function CouponsPage() {
  const router = useRouter();
  const items = useCartStore(s => s.items);
  const appliedCouponCode = useCartStore(s => s.appliedCouponCode);
  const hasHydrated = useCartStore(s => s._hasHydrated);
  const applyCoupon = useCartStore(s => s.applyCoupon);
  const removeCoupon = useCartStore(s => s.removeCoupon);

  const [manualCode, setManualCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [expandedCode, setExpandedCode] = useState<string | null>(null);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items],
  );

  const { available, unavailable, bestOfferCode } = useMemo(() => {
    const avail: { coupon: ExtendedCoupon; savings: number }[] = [];
    const unavail: { coupon: ExtendedCoupon; reason: string }[] = [];

    for (const coupon of COUPONS) {
      if (coupon.isExpired) {
        unavail.push({ coupon, reason: `Expired on ${coupon.expiry}` });
        continue;
      }
      if (subtotal < coupon.minOrder) {
        const shortfall = coupon.minOrder - subtotal;
        unavail.push({
          coupon,
          reason: `Add ${formatINR(shortfall)} more to unlock`,
        });
        continue;
      }
      avail.push({
        coupon,
        savings: getCouponDiscount(subtotal, coupon),
      });
    }

    avail.sort((a, b) => b.savings - a.savings);

    return {
      available: avail,
      unavailable: unavail,
      bestOfferCode: avail.length > 0 ? avail[0].coupon.code : null,
    };
  }, [subtotal]);

  const handleApplyAndReturn = (code: string) => {
    applyCoupon(code);
    router.push("/bag");
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualCode.trim().toUpperCase();
    setError(null);

    if (!cleaned) {
      setError("Please enter a coupon code first.");
      return;
    }

    const found = COUPONS.find(c => c.code === cleaned);
    if (!found) {
      setError(
        `"${cleaned}" isn't a valid coupon code. Check the spelling and try again.`,
      );
      return;
    }
    if (found.isExpired) {
      setError(
        `${found.code} expired on ${found.expiry} and can no longer be used.`,
      );
      return;
    }
    if (subtotal < found.minOrder) {
      const shortfall = found.minOrder - subtotal;
      setError(
        `Add ${formatINR(shortfall)} more to your bag to unlock ${found.code} (min. order ${formatINR(
          found.minOrder,
        )}).`,
      );
      return;
    }

    handleApplyAndReturn(found.code);
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1500);
    } catch {
      // Fallback: ignore if clipboard API unavailable
    }
  };

  if (!hasHydrated) {
    return (
      <div
        className="space-y-4 py-6"
        role="status"
        aria-label="Loading coupons"
      >
        <div className="h-14 animate-pulse rounded-2xl bg-neutral-200/80" />
        <div className="h-32 animate-pulse rounded-2xl bg-neutral-200/80" />
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      {/* Header Context */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-950">
            Coupons & Offers
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            One coupon can be applied per order. Current bag subtotal:{" "}
            <strong className="text-neutral-950">{formatINR(subtotal)}</strong>
          </p>
        </div>
        {items.length === 0 && (
          <Link
            href="/"
            className="text-sm font-semibold text-[#E05A2B] hover:underline"
          >
            Browse products →
          </Link>
        )}
      </div>

      {/* Manual Code Entry */}
      <form
        onSubmit={handleManualSubmit}
        noValidate
        className="rounded-2xl border border-neutral-200 bg-white p-4"
      >
        <label
          htmlFor="coupon-input"
          className="block text-xs font-bold uppercase tracking-wider text-neutral-500"
        >
          Have a coupon code?
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="coupon-input"
            type="text"
            value={manualCode}
            onChange={e => {
              setManualCode(e.target.value.toUpperCase());
              if (error) setError(null);
            }}
            placeholder="e.g. QUICK200"
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "coupon-error" : undefined}
            className="h-11 flex-1 rounded-xl border border-neutral-300 bg-[#FAF8F5] px-3.5 text-sm font-semibold uppercase tracking-wide text-neutral-950 placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-[#E05A2B]/30"
          />
          <button
            type="submit"
            className="h-11 shrink-0 rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B]"
          >
            Apply
          </button>
        </div>
        {error && (
          <p
            id="coupon-error"
            role="alert"
            className="mt-2 text-xs font-medium text-red-600"
          >
            {error}
          </p>
        )}
      </form>

      {/* Available Coupons */}
      <div className="space-y-3">
        <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-neutral-700">
          <Tag className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          Available ({available.length})
        </h2>

        {available.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-6 text-center text-sm text-neutral-600">
            No coupons unlocked yet for your current bag total. Check the locked
            offers below to see how close you are.
          </div>
        ) : (
          <ul className="space-y-3">
            {available.map(({ coupon, savings }) => {
              const isApplied = appliedCouponCode === coupon.code;
              const isBest = coupon.code === bestOfferCode;
              const isExpanded = expandedCode === coupon.code;

              return (
                <li
                  key={coupon.code}
                  className={`rounded-2xl border bg-white p-4 transition ${
                    isApplied
                      ? "border-emerald-600 ring-1 ring-emerald-600/20"
                      : isBest
                        ? "border-[#E05A2B]"
                        : "border-neutral-200"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-lg border border-dashed border-neutral-400 bg-[#FAF8F5] px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-neutral-950">
                          {coupon.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(coupon.code)}
                          aria-label={`Copy coupon code ${coupon.code}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-neutral-900"
                        >
                          {copiedCode === coupon.code ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                        {isBest && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E05A2B]/10 px-2 py-0.5 text-[11px] font-bold text-[#E05A2B]">
                            <Sparkles className="h-3 w-3" />
                            Best offer
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-base font-bold text-neutral-950">
                        {coupon.title}
                      </h3>
                      <p className="text-sm text-neutral-600">
                        {coupon.description}
                      </p>
                      <p className="text-xs font-semibold text-emerald-700">
                        Save {formatINR(savings)} on this order · Min.{" "}
                        {formatINR(coupon.minOrder)} · Exp. {coupon.expiry}
                      </p>
                    </div>

                    {isApplied ? (
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="h-10 shrink-0 rounded-xl border border-red-200 bg-red-50 px-4 text-xs font-bold text-red-700 transition hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B]"
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleApplyAndReturn(coupon.code)}
                        className="h-10 shrink-0 rounded-xl bg-neutral-950 px-4 text-xs font-bold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B]"
                      >
                        Apply
                      </button>
                    )}
                  </div>

                  {/* Expand / Collapse Terms */}
                  <div className="mt-3 border-t border-neutral-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCode(isExpanded ? null : coupon.code)
                      }
                      aria-expanded={isExpanded}
                      className="flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-neutral-900"
                    >
                      {isExpanded ? (
                        <>
                          Hide terms <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          View terms <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                    {isExpanded && (
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-neutral-600">
                        {coupon.terms.map(t => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Unavailable Coupons */}
      <div className="space-y-3 pt-2">
        <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-neutral-500">
          <Lock className="h-4 w-4" aria-hidden="true" />
          Unavailable ({unavailable.length})
        </h2>

        <ul className="space-y-3">
          {unavailable.map(({ coupon, reason }) => (
            <li
              key={coupon.code}
              className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 opacity-80"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <span className="inline-flex items-center rounded-lg border border-dashed border-neutral-300 bg-white px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-neutral-500">
                    {coupon.code}
                  </span>
                  <h3 className="font-display text-base font-semibold text-neutral-700">
                    {coupon.title}
                  </h3>
                  <p className="text-xs text-neutral-500">
                    {coupon.description} · Min. {formatINR(coupon.minOrder)} ·
                    Exp. {coupon.expiry}
                  </p>
                </div>
              </div>
              <p className="mt-2.5 inline-block rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                {reason}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
