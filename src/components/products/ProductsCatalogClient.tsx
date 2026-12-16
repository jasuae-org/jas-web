"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, SlidersHorizontal, X } from "lucide-react";
import { useProductCategories } from "@/lib/queries";
import { Badge } from "@/components/ui/Primitives";
import type { ProductCategory } from "@/types/cms";

export function ProductsCatalogClient({
  initialCategories,
  initialQuery = "",
}: {
  initialCategories: ProductCategory[];
  initialQuery?: string;
}) {
  const { data: categories = initialCategories } =
    useProductCategories(initialCategories);

  const [query, setQuery] = useState(initialQuery);
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter((cat) => {
      if (featuredOnly && !cat.is_featured) return false;
      if (!q) return true;
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.short_name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.products.some((p) => p.toLowerCase().includes(q)) ||
        cat.brands.some((b) => b.toLowerCase().includes(q))
      );
    });
  }, [categories, query, featuredOnly]);

  return (
    <div className="space-y-8">
      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 rounded-2xl border border-[#DFE8E6] bg-white p-3.5 shadow-[0_4px_18px_rgba(4,43,41,0.04)]">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B807D]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search categories, products (e.g. PP sheets, Hilti, circuit breakers, safety helmets)..."
            className="w-full rounded-xl border border-[#D4E0DE] bg-[#F8FAFA] py-2.5 pl-10 pr-9 text-sm text-[#0D1B1A] placeholder:text-[#7D928F] focus:border-[#0B7A6E] focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B807D] hover:text-[#042B29]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setFeaturedOnly((v) => !v)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
            featuredOnly
              ? "border-[#042B29] bg-[#042B29] text-white"
              : "border-[#D4E0DE] bg-white text-[#1E3331] hover:border-[#0B7A6E]"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Featured Divisions Only
        </button>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs font-medium text-[#58706D]">
        <span>
          Showing <strong className="text-[#0D1B1A]">{filtered.length}</strong>{" "}
          of {categories.length} product categories
        </span>
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="text-[#0B7A6E] font-semibold hover:underline cursor-pointer"
          >
            Reset search
          </button>
        )}
      </div>

      {/* Categories Grid — Editorial Designer Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C7D6D4] bg-white p-12 text-center">
          <p className="text-base font-bold text-[#0D1B1A]">
            No matching categories found for &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-sm text-[#58706D]">
            Can&apos;t find a specific item? Our Dubai sourcing team can source
            custom technical materials on request.
          </p>
          <Link
            href="/contact"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#042B29] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0B7A6E]"
          >
            Request Custom Product Sourcing <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((cat) => (
            <Link
              key={cat.id}
              href={`/products/${cat.slug}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E4EEEC] bg-white shadow-[0_4px_20px_rgba(4,43,41,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(4,43,41,0.09)] hover:border-[#0B7A6E]/35"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-[#0B7A6E]/[0.05] transition-transform duration-300 group-hover:scale-125"
              />

              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EEF3F2]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-[#042B29]/90 px-3 py-0.5 text-[11px] font-bold text-[#35C6B3] backdrop-blur-xs">
                  {cat.code}
                </span>
                {cat.is_featured && (
                  <span className="absolute right-3 top-3 rounded-full bg-[#35C6B3] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#042B29]">
                    Featured
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-6">
                <span className="mb-3 block h-[2px] w-6 rounded-full bg-[#35C6B3]" />
                <h2 className="text-lg font-extrabold text-[#0D1B1A] group-hover:text-[#0B7A6E] transition-colors">
                  {cat.name}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#526765] line-clamp-2">
                  {cat.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {cat.products.slice(0, 4).map((p) => (
                    <Badge key={p} variant="neutral" className="text-[11px]">
                      {p}
                    </Badge>
                  ))}
                  {cat.products.length > 4 && (
                    <Badge variant="teal" className="text-[11px]">
                      +{cat.products.length - 4} more
                    </Badge>
                  )}
                </div>

                <div className="mt-auto pt-5 flex items-center justify-between border-t border-[#EFF4F3] text-xs font-bold text-[#042B29] group-hover:text-[#0B7A6E]">
                  <span>View Products &amp; Brands</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
