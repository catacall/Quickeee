"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Printer,
  ReceiptText,
} from "lucide-react";
import { useCartStore } from "@/store/usecartStore";
import { formatINR } from "@/lib/format";

export default function SuccessPage() {
  const router = useRouter();
  const lastOrder = useCartStore(s => s.lastOrder);
  const hasHydrated = useCartStore(s => s._hasHydrated);
  const clearBag = useCartStore(s => s.clearBag);

  const handleContinueShopping = () => {
    clearBag();
    router.push("/");
  };

  if (!hasHydrated) {
    return (
      <div
        className="mx-auto max-w-xl py-12"
        role="status"
        aria-label="Loading order details"
      >
        <div className="h-72 animate-pulse rounded-3xl bg-neutral-200/80" />
      </div>
    );
  }

  if (!lastOrder) {
    return (
      <section className="mx-auto max-w-md rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-neutral-950">
          No recent order found
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Once you complete a mocked checkout, your order confirmation will
          appear here.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-neutral-950 px-6 text-sm font-semibold text-white transition hover:bg-neutral-800"
        >
          Back to store
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-xl space-y-6 py-4">
      {/* Animated Success Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="rounded-3xl border border-neutral-200 bg-white p-6 text-center sm:p-8"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 18,
            delay: 0.1,
          }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/20"
        >
          <Check className="h-8 w-8 stroke-3" />
        </motion.div>

        <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
          Order Placed (Mocked)
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-neutral-950">
          Thank you for shopping!
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Your payment went through cleanly. We&apos;ll send updates as your
          order ships.
        </p>

        {/* Estimated Delivery Pill */}
        <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-neutral-900">
          <CalendarDays className="h-4 w-4 text-[#E05A2B]" aria-hidden="true" />
          Estimated delivery: <strong>{lastOrder.estDelivery}</strong>
        </div>

        {/* Order Meta Grid */}
        <dl className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-[#FAF8F5] p-4 text-left text-xs sm:grid-cols-4">
          <div>
            <dt className="text-neutral-500">Order ID</dt>
            <dd className="mt-0.5 font-mono font-bold text-neutral-950">
              {lastOrder.orderId}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-500">Amount Paid</dt>
            <dd className="mt-0.5 font-bold text-neutral-950">
              {formatINR(lastOrder.amountPaid)}
            </dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-neutral-500">Method</dt>
            <dd className="mt-0.5 truncate font-semibold text-neutral-950">
              {lastOrder.paymentMethod}
            </dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-neutral-500">Date &amp; Time</dt>
            <dd className="mt-0.5 font-semibold text-neutral-950">
              {lastOrder.timestamp}
            </dd>
          </div>
        </dl>

        {/* Items Summary */}
        <div className="mt-6 border-t border-neutral-100 pt-5 text-left">
          <h2 className="flex items-center gap-2 font-display text-sm font-bold text-neutral-950">
            <ReceiptText
              className="h-4 w-4 text-[#E05A2B]"
              aria-hidden="true"
            />
            Items Summary ({lastOrder.items.reduce((sum, i) => sum + i.qty, 0)})
          </h2>
          <ul className="mt-3 space-y-3">
            {lastOrder.items.map(item => (
              <li
                key={`${item.productId}-${item.variant}`}
                className="flex items-center gap-3"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                  <Image
                    src={item.image}
                    alt={`${item.brand} ${item.name}`}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-neutral-950">
                    {item.name}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {item.variant} × {item.qty}
                  </p>
                </div>
                <p className="text-sm font-bold text-neutral-950">
                  {formatINR(item.price * item.qty)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white text-sm font-semibold text-neutral-900 transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B] print:hidden"
          >
            <Printer className="h-4 w-4" />
            Print receipt
          </button>
          <button
            type="button"
            onClick={handleContinueShopping}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-bold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B] print:hidden"
          >
            Continue shopping
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </section>
  );
}
