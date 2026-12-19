"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CATEGORIES, PRODUCTS, type ProductCategory } from "@/data/products";
import ProductCard from "@/components/Productcard";
import ProductGridSkeleton from "@/components/ProductGridSkeleton";

type SortOption = "featured" | "price-asc" | "price-desc" | "discount-desc";

export default function ProductListingPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ProductCategory | "All">("All");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 350);
    return () => clearTimeout(timer);
  }, []);

  const filteredProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    const list = PRODUCTS.filter(p => {
      const matchesCat = category === "All" || p.category === category;
      const matchesQuery =
        normalized.length === 0 ||
        p.name.toLowerCase().includes(normalized) ||
        p.brand.toLowerCase().includes(normalized) ||
        p.category.toLowerCase().includes(normalized);
      return matchesCat && matchesQuery;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "discount-desc") {
      return [...list].sort((a, b) => b.discountPercent - a.discountPercent);
    }
    return list;
  }, [query, category, sortBy]);

  const clearFilters = () => {
    setQuery("");
    setCategory("All");
    setSortBy("featured");
  };

  return (
    <section className="space-y-6">
      {/* Editorial Hero Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E05A2B]">
            Karo Goods · Drop 04
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
            Everyday objects, considered.
          </h1>
        </div>
        <p className="text-sm text-neutral-600">
          {filteredProducts.length}{" "}
          {filteredProducts.length === 1 ? "item" : "items"} · Free delivery
          above ₹999
        </p>
      </div>

      {/* Search + Sort Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search brand, item, or category..."
            aria-label="Search products"
            className="h-11 w-full rounded-xl border border-neutral-300 bg-white pl-10 pr-9 text-sm text-neutral-950 placeholder:text-neutral-400 transition focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-[#E05A2B]/30"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm text-neutral-700">
          <SlidersHorizontal
            className="h-4 w-4 text-neutral-500"
            aria-hidden="true"
          />
          <span className="sr-only">Sort products</span>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as SortOption)}
            className="h-11 rounded-xl border border-neutral-300 bg-white px-3.5 text-sm font-medium text-neutral-900 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-[#E05A2B]/30"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount-desc">Highest Discount</option>
          </select>
        </label>
      </div>

      {/* Category Filter Pills */}
      <div
        className="flex gap-2 overflow-x-auto pb-1"
        role="group"
        aria-label="Filter by category"
      >
        {(["All", ...CATEGORIES] as const).map(cat => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={active}
              className={`min-h-40px shrink-0 rounded-full border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B] ${
                active
                  ? "border-neutral-950 bg-neutral-950 text-white"
                  : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-950"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Grid / Loading / Empty States */}
      {isLoading ? (
        <ProductGridSkeleton />
      ) : filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
          <p className="font-display text-lg font-semibold text-neutral-950">
            No matching products
          </p>
          <p className="mt-1 max-w-sm text-sm text-neutral-600">
            We couldn&apos;t find anything matching your current search or
            category filter.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 h-11 rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05A2B]"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
