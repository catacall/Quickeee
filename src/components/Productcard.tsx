"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Plus, X } from "lucide-react";
import type { Product } from "@/data/products";
import { useCartStore } from "@/store/usecartStore";
import { formatINR } from "@/lib/format";

interface ProductCardProps {
  product: Product;
  isPriority?: boolean;
}

export default function ProductCard({
  product,
  isPriority = false,
}: ProductCardProps) {
  const addItem = useCartStore(s => s.addItem);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [justAdded, setJustAdded] = useState(false);

  const handleConfirmAdd = () => {
    addItem({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      image: product.image,
      variant: selectedVariant,
      mrp: product.mrp,
      price: product.price,
    });
    setPickerOpen(false);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200/90 bg-white transition hover:border-neutral-300 hover:shadow-md">
      {/* Product Image */}
      <div className="relative aspect-4/5 w-full overflow-hidden bg-neutral-100">
        <Image
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          fill
          preload={isPriority}
          fetchPriority={isPriority ? "high" : "auto"}
          sizes="(max-width: 640px) 100vw,
         (max-width: 1024px) 50vw,
         (max-width: 1280px) 33vw,
         25vw"
          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          loading="eager"
        />

        {/* Discount Badge */}
        <span className="absolute left-3 top-3 rounded-full bg-neutral-950/90 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white backdrop-blur">
          {product.discountPercent}% OFF
        </span>

        {/* Inline Variant Picker Overlay */}
        {pickerOpen && (
          <div
            className="absolute inset-x-0 bottom-0 z-10 border-t border-neutral-200 bg-white/95 p-3.5 backdrop-blur"
            role="dialog"
            aria-label={`Choose ${product.variantLabel} for ${product.name}`}
          >
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                Select {product.variantLabel}
              </span>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label="Close variant picker"
                className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-3 flex flex-wrap gap-1.5">
              {product.variants.map(variant => {
                const active = selectedVariant === variant;
                return (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    aria-pressed={active}
                    className={`min-h-36px rounded-lg border px-2.5 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B] ${
                      active
                        ? "border-neutral-950 bg-neutral-950 text-white"
                        : "border-neutral-300 bg-white text-neutral-800 hover:border-neutral-950"
                    }`}
                  >
                    {variant}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleConfirmAdd}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#E05A2B] text-sm font-semibold text-white transition hover:bg-[#c84d22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B] focus-visible:ring-offset-2"
            >
              Add {selectedVariant} — {formatINR(product.price)}
            </button>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-bold uppercase tracking-widest text-neutral-500">
          {product.brand}
        </p>
        <h2 className="mt-1 line-clamp-1 font-display text-base font-semibold text-neutral-950">
          {product.name}
        </h2>

        {/* Pricing Row */}
        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <span className="text-base font-bold text-neutral-950">
            {formatINR(product.price)}
          </span>
          <span className="text-xs text-neutral-400 line-through">
            {formatINR(product.mrp)}
          </span>
          <span className="text-xs font-semibold text-[#E05A2B]">
            ({product.discountPercent}% off)
          </span>
        </div>

        {/* Add to Bag Button */}
        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B] focus-visible:ring-offset-2 ${
              justAdded
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-neutral-900 bg-neutral-950 text-white hover:bg-neutral-800"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" />
                Added to bag
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Add to bag
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
