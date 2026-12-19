"use client";

import { Tag, Truck } from "lucide-react";
import { FREE_DELIVERY_THRESHOLD, type calculatePricing } from "@/lib/pricing";
import { formatINR } from "@/lib/format";

interface PriceBreakdownProps {
  pricing: ReturnType<typeof calculatePricing>;
  appliedCouponCode?: string | null;
  itemCount: number;
}

export default function PriceBreakdown({
  pricing,
  appliedCouponCode,
  itemCount,
}: PriceBreakdownProps) {
  const progressPct = Math.min(
    100,
    Math.round(
      ((pricing.subtotal - pricing.couponDiscount) /
        (FREE_DELIVERY_THRESHOLD + 1)) *
        100,
    ),
  );

  return (
    <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
        <h2 className="font-display text-base font-bold text-neutral-950">
          Price Breakdown
        </h2>
        <span className="text-xs font-medium text-neutral-500">
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      {/* Free Delivery Progress Nudge */}
      <div className="rounded-xl bg-[#FAF8F5] p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-900">
          <Truck
            className="h-4 w-4 shrink-0 text-[#E05A2B]"
            aria-hidden="true"
          />
          {pricing.amountForFreeDelivery > 0 ? (
            <span>
              Add{" "}
              <span className="text-[#E05A2B]">
                {formatINR(pricing.amountForFreeDelivery)}
              </span>{" "}
              more for free delivery
            </span>
          ) : (
            <span className="text-emerald-700">
              You unlocked free delivery!
            </span>
          )}
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              pricing.amountForFreeDelivery > 0
                ? "bg-[#E05A2B]"
                : "bg-emerald-600"
            }`}
            style={{ width: `${Math.max(4, progressPct)}%` }}
          />
        </div>
      </div>

      {/* Line Items */}
      <dl className="space-y-2.5 text-sm">
        <div className="flex justify-between text-neutral-700">
          <dt>Total MRP</dt>
          <dd className="font-medium text-neutral-950">
            {formatINR(pricing.totalMrp)}
          </dd>
        </div>

        <div className="flex justify-between text-neutral-700">
          <dt>Discount on MRP</dt>
          <dd className="font-medium text-emerald-700">
            −{formatINR(pricing.productDiscount)}
          </dd>
        </div>

        {pricing.couponDiscount > 0 && appliedCouponCode && (
          <div className="flex justify-between text-neutral-700">
            <dt className="flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-[#E05A2B]" aria-hidden="true" />
              Coupon ({appliedCouponCode})
            </dt>
            <dd className="font-medium text-emerald-700">
              −{formatINR(pricing.couponDiscount)}
            </dd>
          </div>
        )}

        <div className="flex justify-between text-neutral-700">
          <dt>Delivery Fee</dt>
          <dd className="font-medium">
            {pricing.deliveryFee === 0 ? (
              <span className="text-emerald-700">FREE</span>
            ) : (
              <span className="text-neutral-950">
                {formatINR(pricing.deliveryFee)}
              </span>
            )}
          </dd>
        </div>
      </dl>

      {/* Final Total */}
      <div className="flex items-baseline justify-between border-t border-neutral-200 pt-3.5">
        <span className="font-display text-base font-bold text-neutral-950">
          Amount Payable
        </span>
        <span className="font-display text-xl font-bold text-neutral-950">
          {formatINR(pricing.amountPayable)}
        </span>
      </div>

      {/* Savings Highlight */}
      {pricing.totalSavings > 0 && (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-center text-xs font-semibold text-emerald-800">
          You&apos;re saving {formatINR(pricing.totalSavings)} on this order
        </p>
      )}
    </div>
  );
}
