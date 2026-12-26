"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Award,
  Check,
  ChevronDown,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useBrands, useProductCategories } from "@/lib/queries";
import { Badge } from "@/components/ui/Primitives";
import { FeaturedBrandMark } from "@/components/home/BrandWordmarks";
import { cn, slugify } from "@/lib/utils";
import type { BrandItem, ProductCategory, ProductItem } from "@/types/cms";

function matchesBrand(product: ProductItem, brand: BrandItem): boolean {
  const productBrands = product.brands || [];
  if (productBrands.length === 0) return false;
  const targetName = brand.name.trim().toLowerCase();
  const targetSlug = brand.slug.trim().toLowerCase();
  return productBrands.some((b) => {
    const clean = b.trim().toLowerCase();
    return clean === targetName || slugify(clean) === targetSlug;
  });
}

export function ProductsCatalogClient({
  initialCategories,
  initialBrands = [],
  initialProducts = [],
  initialQuery = "",
  initialBrand = "",
}: {
  initialCategories: ProductCategory[];
  initialBrands?: BrandItem[];
  initialProducts?: ProductItem[];
  initialQuery?: string;
  initialBrand?: string;
}) {
  const router = useRouter();
  const { data: categories = initialCategories } =
    useProductCategories(initialCategories);
  const { data: brands = initialBrands } = useBrands(initialBrands);

  const [query, setQuery] = useState(initialQuery);
  const [selectedBrandSlug, setSelectedBrandSlug] = useState(initialBrand);
  const [featuredOnly, setFeaturedOnly] = useState(false);

  // Shopify-style searchable brand dropdown state
  const [brandMenuOpen, setBrandMenuOpen] = useState(false);
  const [brandSearch, setBrandSearch] = useState("");
  const brandDropdownRef = useRef<HTMLDivElement | null>(null);
  const brandSearchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSelectedBrandSlug(initialBrand);
  }, [initialBrand]);

  useEffect(() => {
    if (!brandMenuOpen) {
      setBrandSearch("");
      return;
    }
    const t = setTimeout(() => brandSearchInputRef.current?.focus(), 20);
    function handleOutside(e: MouseEvent) {
      if (
        brandDropdownRef.current &&
        !brandDropdownRef.current.contains(e.target as Node)
      ) {
        setBrandMenuOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setBrandMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [brandMenuOpen]);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  // Count how many products each brand has
  const brandProductCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const brand of brands) {
      let count = 0;
      for (const prod of initialProducts) {
        if (matchesBrand(prod, brand)) count++;
      }
      counts.set(brand.slug, count);
    }
    return counts;
  }, [brands, initialProducts]);

  const activeBrand = useMemo(() => {
    if (!selectedBrandSlug) return null;
    const normalized = selectedBrandSlug.trim().toLowerCase();
    return (
      brands.find(
        (b) =>
          b.slug.toLowerCase() === normalized ||
          b.name.toLowerCase() === normalized
      ) || null
    );
  }, [brands, selectedBrandSlug]);

  function selectBrand(slug: string) {
    setSelectedBrandSlug(slug);
    setBrandMenuOpen(false);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (slug) params.set("brand", slug);
    const qs = params.toString();
    router.replace(qs ? `/products?${qs}` : "/products", { scroll: false });
  }

  const filteredBrandOptions = useMemo(() => {
    const q = brandSearch.trim().toLowerCase();
    const list = q
      ? brands.filter(
          (b) =>
            b.name.toLowerCase().includes(q) ||
            b.category_group.toLowerCase().includes(q)
        )
      : brands;
    return [...list].sort((a, b) => {
      const ca = brandProductCounts.get(a.slug) || 0;
      const cb = brandProductCounts.get(b.slug) || 0;
      if (cb !== ca) return cb - ca;
      return a.name.localeCompare(b.name);
    });
  }, [brands, brandSearch, brandProductCounts]);

  // Brand-filtered products view
  const brandFilteredProducts = useMemo(() => {
    if (!activeBrand) return [];
    const q = query.trim().toLowerCase();
    return initialProducts.filter((prod) => {
      if (!matchesBrand(prod, activeBrand)) return false;
      if (!q) return true;
      const cat = categoryMap.get(prod.category_id);
      return (
        prod.name.toLowerCase().includes(q) ||
        prod.short_description.toLowerCase().includes(q) ||
        prod.description.toLowerCase().includes(q) ||
        (cat?.name || "").toLowerCase().includes(q)
      );
    });
  }, [activeBrand, initialProducts, query, categoryMap]);

  // Default categories view (when no brand filter is active)
  const filteredCategories = useMemo(() => {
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
      {/* Search & Brand Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 rounded-2xl border border-[#DFE8E6] bg-white p-3.5 shadow-[0_4px_18px_rgba(4,43,41,0.04)]">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B807D]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              activeBrand
                ? `Search within ${activeBrand.name} products...`
                : "Search categories, products (e.g. PP sheets, Hilti, circuit breakers, safety helmets)..."
            }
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

        {/* Searchable Brand Filter Dropdown */}
        {brands.length > 0 && (
          <div ref={brandDropdownRef} className="relative md:w-64">
            <button
              type="button"
              onClick={() => setBrandMenuOpen((v) => !v)}
              aria-haspopup="listbox"
              aria-expanded={brandMenuOpen}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition-colors cursor-pointer",
                activeBrand
                  ? "border-[#042B29] bg-[#042B29] text-white"
                  : brandMenuOpen
                    ? "border-[#0B7A6E] bg-white text-[#0D1B1A]"
                    : "border-[#D4E0DE] bg-white text-[#1E3331] hover:border-[#0B7A6E]"
              )}
            >
              <span className="flex items-center gap-2 min-w-0">
                <Award
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    activeBrand ? "text-[#35C6B3]" : "text-[#0B7A6E]"
                  )}
                />
                <span className="truncate">
                  {activeBrand ? `Brand: ${activeBrand.name}` : "Filter by Brand"}
                </span>
              </span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 shrink-0 transition-transform",
                  brandMenuOpen && "rotate-180"
                )}
              />
            </button>

            {brandMenuOpen && (
              <div className="absolute right-0 left-0 md:left-auto md:w-72 z-50 mt-2 overflow-hidden rounded-2xl border border-[#D4E0DE] bg-white shadow-xl shadow-[#042B29]/12">
                <div className="border-b border-[#EDF2F1] p-2.5 bg-[#F8FAFA]">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B827F]" />
                    <input
                      ref={brandSearchInputRef}
                      type="text"
                      value={brandSearch}
                      onChange={(e) => setBrandSearch(e.target.value)}
                      placeholder="Search brand..."
                      className="w-full rounded-lg border border-[#DCE6E4] bg-white py-1.5 pl-8 pr-8 text-base sm:text-xs text-[#0D1B1A] placeholder:text-[#8AA09D] focus:border-[#0B7A6E] focus:outline-none"
                    />
                    {brandSearch && (
                      <button
                        type="button"
                        onClick={() => setBrandSearch("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8AA09D] hover:text-[#0D1B1A] cursor-pointer"
                        aria-label="Clear brand search"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => selectBrand("")}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer",
                      !activeBrand
                        ? "bg-[#0B7A6E]/10 font-bold text-[#042B29]"
                        : "text-[#263C39] hover:bg-[#F3F8F7]"
                    )}
                  >
                    <span>All Brands (Show Categories)</span>
                    {!activeBrand && (
                      <Check className="h-3.5 w-3.5 text-[#0B7A6E]" />
                    )}
                  </button>

                  {filteredBrandOptions.map((b) => {
                    const isSelected = activeBrand?.id === b.id;
                    const count = brandProductCounts.get(b.slug) || 0;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => selectBrand(b.slug)}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer",
                          isSelected
                            ? "bg-[#0B7A6E]/10 font-bold text-[#042B29]"
                            : "text-[#263C39] hover:bg-[#F3F8F7]"
                        )}
                      >
                        <span className="truncate">{b.name}</span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          <span className="rounded-full bg-[#F2F6F5] px-2 py-0.5 text-[10px] font-semibold text-[#6B827F] tabular-nums">
                            {count}
                          </span>
                          {isSelected && (
                            <Check className="h-3.5 w-3.5 text-[#0B7A6E]" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {!activeBrand && (
          <button
            type="button"
            onClick={() => setFeaturedOnly((v) => !v)}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer shrink-0",
              featuredOnly
                ? "border-[#042B29] bg-[#042B29] text-white"
                : "border-[#D4E0DE] bg-white text-[#1E3331] hover:border-[#0B7A6E]"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Featured Divisions Only
          </button>
        )}
      </div>

      {/* =====================================================================
          MODE A: BRAND-FILTERED PRODUCTS VIEW
      ====================================================================== */}
      {activeBrand ? (
        <div className="space-y-6">
          {/* Active Brand Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#DCE6E4] bg-white p-5 sm:p-6 shadow-[0_6px_22px_rgba(4,43,41,0.05)]">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-24 shrink-0 items-center justify-center rounded-xl border border-[#E4EEEC] bg-[#F8FAFA] px-3">
                <FeaturedBrandMark brand={activeBrand} />
              </div>
              <div>
                <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#0B7A6E]">
                  {activeBrand.category_group}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D1B1A]">
                  {activeBrand.name} Products
                </h2>
                <p className="text-xs text-[#58706D] mt-0.5">
                  Showing{" "}
                  <strong className="text-[#0D1B1A]">
                    {brandFilteredProducts.length}
                  </strong>{" "}
                  {brandFilteredProducts.length === 1 ? "product" : "products"}{" "}
                  under {activeBrand.name}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => selectBrand("")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4E0DE] bg-white px-4 py-2 text-xs font-bold text-[#042B29] hover:border-[#0B7A6E] hover:text-[#0B7A6E] transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Clear Brand Filter
              </button>
              <Link
                href="/partners"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#042B29] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B7A6E] transition-colors"
              >
                All Brands <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {brandFilteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C7D6D4] bg-white p-12 text-center space-y-3">
              <p className="text-base font-bold text-[#0D1B1A]">
                No catalog products are tagged under {activeBrand.name} yet
              </p>
              <p className="text-sm text-[#58706D] max-w-md mx-auto">
                We supply {activeBrand.name} products across the UAE on request.
                Send us your BOQ or product requirement for a fast quotation.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-[#042B29] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0B7A6E]"
                >
                  Request {activeBrand.name} Quotation{" "}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => selectBrand("")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E0DE] bg-white px-5 py-2.5 text-xs font-bold text-[#042B29] hover:border-[#0B7A6E] cursor-pointer"
                >
                  Browse All Categories
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {brandFilteredProducts.map((prod) => {
                const cat = categoryMap.get(prod.category_id);
                const href = cat
                  ? `/products/${cat.slug}/${prod.slug}`
                  : "/products";
                const imgSrc =
                  prod.image_url ||
                  cat?.image_url ||
                  "/images/cat-building-materials.jpg";

                return (
                  <Link
                    key={prod.id}
                    href={href}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4EEEC] bg-white shadow-[0_4px_20px_rgba(4,43,41,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(4,43,41,0.09)] hover:border-[#0B7A6E]/35"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EEF3F2]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgSrc}
                        alt={prod.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {cat && (
                        <span className="absolute left-3 top-3 rounded-full bg-[#042B29]/90 px-3 py-0.5 text-[10.5px] font-bold text-[#35C6B3] backdrop-blur-xs">
                          {cat.short_name || cat.name}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <span className="mb-2.5 block h-[2px] w-6 rounded-full bg-[#35C6B3]" />
                      <h3 className="text-base font-extrabold text-[#0D1B1A] group-hover:text-[#0B7A6E] transition-colors">
                        {prod.name}
                      </h3>
                      {prod.short_description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-[#526765] line-clamp-2">
                          {prod.short_description}
                        </p>
                      )}

                      {prod.brands.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {prod.brands.slice(0, 3).map((b) => (
                            <Badge
                              key={b}
                              variant={
                                b.toLowerCase() ===
                                activeBrand.name.toLowerCase()
                                  ? "mint"
                                  : "neutral"
                              }
                              className="text-[10.5px]"
                            >
                              {b}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#EFF4F3] text-xs font-bold text-[#042B29] group-hover:text-[#0B7A6E]">
                        <span>View Product Details</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* =====================================================================
            MODE B: DEFAULT PRODUCT CATEGORIES VIEW
        ====================================================================== */
        <>
          <div className="flex items-center justify-between text-xs font-medium text-[#58706D]">
            <span>
              Showing{" "}
              <strong className="text-[#0D1B1A]">
                {filteredCategories.length}
              </strong>{" "}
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

          {filteredCategories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C7D6D4] bg-white p-12 text-center">
              <p className="text-base font-bold text-[#0D1B1A]">
                No matching categories found for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-sm text-[#58706D]">
                Can&apos;t find a specific item? Our Dubai sourcing team can
                source custom technical materials on request.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#042B29] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0B7A6E]"
              >
                Request Custom Product Sourcing{" "}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCategories.map((cat) => (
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
        </>
      )}
    </div>
  );
}
