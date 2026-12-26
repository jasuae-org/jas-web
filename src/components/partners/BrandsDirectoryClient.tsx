"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Award, Search, X } from "lucide-react";
import { FeaturedBrandMark } from "@/components/home/BrandWordmarks";
import { useBrands } from "@/lib/queries";
import { cn } from "@/lib/utils";
import type { BrandItem } from "@/types/cms";

export function BrandsDirectoryClient({
  initialBrands,
}: {
  initialBrands: BrandItem[];
}) {
  const { data: brands = initialBrands } = useBrands(initialBrands);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  // Up to 8 featured brands configured in Admin
  const featured = useMemo(
    () => brands.filter((b) => b.is_featured).slice(0, 8),
    [brands]
  );

  // All brand categories with counts
  const categoryList = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of brands) {
      const g = (b.category_group || "General").trim();
      map.set(g, (map.get(g) || 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [brands]);

  // Filtered grouped brands
  const groupedBrands = useMemo(() => {
    const q = query.trim().toLowerCase();
    const groups = new Map<string, BrandItem[]>();

    for (const b of brands) {
      const g = (b.category_group || "General").trim();
      if (
        selectedCategory !== "All" &&
        g.toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        continue;
      }
      if (
        q &&
        !b.name.toLowerCase().includes(q) &&
        !g.toLowerCase().includes(q)
      ) {
        continue;
      }
      const list = groups.get(g) || [];
      list.push(b);
      groups.set(g, list);
    }

    return Array.from(groups.entries());
  }, [brands, selectedCategory, query]);

  return (
    <div className="space-y-12">
      {/* Featured Global Brands Spotlight (6–8 max from CMS) */}
      {featured.length > 0 && (
        <div className="rounded-2xl border border-[#E4EEEC] bg-white p-6 sm:p-8 shadow-[0_6px_24px_rgba(4,43,41,0.04)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-[#0B7A6E]" />
              <h2 className="text-lg font-extrabold text-[#0D1B1A]">
                Featured Global Brands
              </h2>
            </div>
            <span className="text-xs text-[#5E7471]">
              Click any brand to browse its products
            </span>
          </div>

          <div
            className={cn(
              "grid grid-cols-2 sm:grid-cols-3 gap-4",
              featured.length > 6 ? "lg:grid-cols-4" : "lg:grid-cols-6"
            )}
          >
            {featured.map((brand) => (
              <Link
                key={brand.id}
                href={`/products?brand=${encodeURIComponent(brand.slug)}`}
                className="group flex flex-col items-center justify-center rounded-xl border border-[#E6EEED] bg-[#F8FAFA] p-5 text-center hover:border-[#0B7A6E]/50 hover:bg-white hover:shadow-[0_8px_22px_rgba(4,43,41,0.08)] transition-all"
              >
                <div className="flex h-10 items-center justify-center transition-transform duration-200 group-hover:scale-105">
                  <FeaturedBrandMark brand={brand} />
                </div>
                <span className="mt-2.5 text-xs font-bold text-[#0D1B1A] group-hover:text-[#0B7A6E] transition-colors">
                  {brand.name}
                </span>
                <span className="mt-0.5 text-[10.5px] font-medium text-[#607673]">
                  {brand.category_group}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Category-Wise Filter & Search Controls */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-[#DFE8E6] bg-white p-3.5 shadow-[0_4px_18px_rgba(4,43,41,0.04)]">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B807D]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search brands or categories (e.g. Bosch, Electrical, Safety)..."
              className="w-full rounded-xl border border-[#D4E0DE] bg-[#F8FAFA] py-2.5 pl-10 pr-9 text-base sm:text-sm text-[#0D1B1A] placeholder:text-[#7D928F] focus:border-[#0B7A6E] focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B807D] hover:text-[#042B29] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {(selectedCategory !== "All" || query) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setQuery("");
              }}
              className="rounded-xl border border-[#D4E0DE] px-4 py-2.5 text-xs font-bold text-[#0B7A6E] hover:bg-[#F0F7F6] transition-colors cursor-pointer shrink-0"
            >
              Reset Filter
            </button>
          )}
        </div>

        {/* Brand Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors cursor-pointer",
              selectedCategory === "All"
                ? "bg-[#042B29] text-white shadow-xs"
                : "border border-[#DCE6E4] bg-white text-[#2E4543] hover:border-[#0B7A6E] hover:text-[#0B7A6E]"
            )}
          >
            All Categories ({brands.length})
          </button>
          {categoryList.map((cat) => {
            const active =
              selectedCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors cursor-pointer",
                  active
                    ? "bg-[#042B29] text-white shadow-xs"
                    : "border border-[#DCE6E4] bg-white text-[#2E4543] hover:border-[#0B7A6E] hover:text-[#0B7A6E]"
                )}
              >
                {cat.name}{" "}
                <span className={active ? "text-[#9ED9D1]" : "text-[#7A908D]"}>
                  ({cat.count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category-Wise Brand Sections (Logo + Name Cards) */}
      {groupedBrands.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C7D6D4] bg-white p-12 text-center">
          <p className="text-base font-bold text-[#0D1B1A]">
            No brands found matching your filter
          </p>
          <p className="mt-1 text-sm text-[#58706D]">
            Try clearing your search or selecting another category.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedBrands.map(([groupName, groupBrands]) => (
            <div
              key={groupName}
              className="rounded-2xl border border-[#E4EEEC] bg-white p-6 sm:p-7 shadow-[0_4px_16px_rgba(4,43,41,0.03)]"
            >
              <div className="flex items-center justify-between gap-3 mb-5">
                <div>
                  <span className="mb-2 block h-[2px] w-6 rounded-full bg-[#35C6B3]" />
                  <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-[0.1em] text-[#0B7A6E]">
                    {groupName}
                  </h3>
                </div>
                <span className="rounded-full bg-[#F2F7F6] px-3 py-1 text-[11px] font-bold text-[#4C6461]">
                  {groupBrands.length}{" "}
                  {groupBrands.length === 1 ? "Brand" : "Brands"}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                {groupBrands.map((brand) => (
                  <Link
                    key={brand.id}
                    href={`/products?brand=${encodeURIComponent(brand.slug)}`}
                    className="group relative flex flex-col items-center justify-center rounded-xl border border-[#E2ECEA] bg-[#FAFDFC] px-4 py-4 text-center hover:border-[#0B7A6E]/55 hover:bg-white hover:shadow-[0_8px_22px_rgba(4,43,41,0.07)] transition-all"
                  >
                    <ArrowUpRight className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-[#9AB2AF] opacity-0 transition-all group-hover:opacity-100 group-hover:text-[#0B7A6E]" />
                    <div className="flex h-9 items-center justify-center transition-transform duration-200 group-hover:scale-105">
                      <FeaturedBrandMark brand={brand} />
                    </div>
                    <span className="mt-2 text-xs font-bold text-[#0D1B1A] group-hover:text-[#0B7A6E] transition-colors line-clamp-1">
                      {brand.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
