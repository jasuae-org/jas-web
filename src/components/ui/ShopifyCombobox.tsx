"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Plus, Search, Tag, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BrandItem } from "@/types/cms";

/**
 * Shopify-style searchable single-select dropdown with inline "+ Add new" creation.
 * Ideal for Brand Category selection & creation.
 */
export function CategoryCombobox({
  value,
  onChange,
  options,
  onCreateOption,
  label,
  placeholder = "Select or create a brand category...",
  searchPlaceholder = "Search or type new category...",
  required = false,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; count?: number }[];
  onCreateOption?: (newValue: string) => void;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  required?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const trimmedQuery = query.trim();

  const filtered = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.value.toLowerCase().includes(q));
  }, [options, trimmedQuery]);

  const exactMatchExists = useMemo(
    () =>
      trimmedQuery.length > 0 &&
      options.some(
        (o) => o.value.toLowerCase() === trimmedQuery.toLowerCase()
      ),
    [options, trimmedQuery]
  );

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const timer = setTimeout(() => searchRef.current?.focus(), 20);
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleCreate() {
    if (!trimmedQuery) return;
    onCreateOption?.(trimmedQuery);
    onChange(trimmedQuery);
    setQuery("");
    setOpen(false);
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wide text-[#3D5250] mb-1.5">
          {label}
          {required && <span className="text-[#0B7A6E] ml-0.5">*</span>}
        </label>
      )}

      {required && (
        <input
          tabIndex={-1}
          value={value}
          onChange={() => {}}
          required
          aria-hidden="true"
          className="sr-only"
        />
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex w-full items-center justify-between gap-2.5 rounded-xl border bg-white px-3.5 py-2.5 text-left text-base sm:text-sm transition-all cursor-pointer",
          open
            ? "border-[#0B7A6E] ring-4 ring-[#0B7A6E]/12 shadow-xs"
            : "border-[#D4E0DE] hover:border-[#0B7A6E]/60"
        )}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#0B7A6E]/10 text-[#0B7A6E]">
            <Tag className="h-3.5 w-3.5" />
          </span>
          {value ? (
            <span className="truncate font-semibold text-[#0D1B1A]">
              {value}
            </span>
          ) : (
            <span className="truncate text-[#7C918E]">{placeholder}</span>
          )}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#5B706D] transition-transform duration-200",
            open && "rotate-180 text-[#0B7A6E]"
          )}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-[#D4E0DE] bg-white shadow-xl shadow-[#042B29]/12"
        >
          {/* Search + Create input */}
          <div className="border-b border-[#EDF2F1] p-2.5 bg-[#F8FAFA]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B827F]" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && trimmedQuery && !exactMatchExists) {
                    e.preventDefault();
                    handleCreate();
                  }
                }}
                placeholder={searchPlaceholder}
                className="w-full rounded-lg border border-[#DCE6E4] bg-white py-2 pl-8 pr-8 text-base sm:text-xs text-[#0D1B1A] placeholder:text-[#8AA09D] focus:border-[#0B7A6E] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8AA09D] hover:text-[#0D1B1A] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Inline Create New Category Button */}
          {trimmedQuery && !exactMatchExists && (
            <div className="border-b border-[#EDF2F1] p-1.5 bg-[#F2FAF8]">
              <button
                type="button"
                onClick={handleCreate}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[#065A51] hover:bg-[#0B7A6E]/12 transition-colors cursor-pointer"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#0B7A6E] text-white">
                  <Plus className="h-3.5 w-3.5" />
                </span>
                <span className="truncate">
                  Add new category &ldquo;{trimmedQuery}&rdquo;
                </span>
              </button>
            </div>
          )}

          {/* Options List */}
          <div className="max-h-60 overflow-y-auto p-1.5 space-y-0.5">
            {filtered.length === 0 && !trimmedQuery ? (
              <div className="px-3 py-5 text-center text-xs text-[#6B827F]">
                Type a category name above to create one
              </div>
            ) : filtered.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-[#6B827F]">
                No existing category matches &ldquo;{trimmedQuery}&rdquo;. Click{" "}
                <strong>Add new category</strong> above to create it.
              </div>
            ) : (
              filtered.map((opt) => {
                const isSelected =
                  opt.value.toLowerCase() === value.toLowerCase();
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs sm:text-[13px] transition-colors cursor-pointer",
                      isSelected
                        ? "bg-[#0B7A6E]/10 text-[#042B29] font-semibold"
                        : "text-[#263C39] hover:bg-[#F3F8F7]"
                    )}
                  >
                    <span className="truncate">{opt.value}</span>
                    <span className="flex items-center gap-2 shrink-0">
                      {typeof opt.count === "number" && (
                        <span className="rounded-full bg-[#F2F6F5] px-2 py-0.5 text-[10px] font-semibold text-[#6B827F] tabular-nums">
                          {opt.count}
                        </span>
                      )}
                      {isSelected && (
                        <Check className="h-4 w-4 text-[#0B7A6E]" />
                      )}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Shopify-style optional searchable Brand selector for Product Add/Edit.
 * Supports selecting 0, 1, or multiple brands from the CMS brands list.
 */
export function BrandMultiSelect({
  value,
  onChange,
  brands,
  label = "Brands (Optional)",
  placeholder = "Search and select brand(s)...",
  helperText = "Optional — leave empty if this product is unbranded or generic.",
  className,
}: {
  value: string[];
  onChange: (brands: string[]) => void;
  brands: BrandItem[];
  label?: string;
  placeholder?: string;
  helperText?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const selectedLower = useMemo(
    () => new Set(value.map((v) => v.toLowerCase())),
    [value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.category_group.toLowerCase().includes(q)
    );
  }, [brands, query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const timer = setTimeout(() => searchRef.current?.focus(), 20);
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function toggleBrand(brandName: string) {
    const exists = value.some(
      (v) => v.toLowerCase() === brandName.toLowerCase()
    );
    if (exists) {
      onChange(value.filter((v) => v.toLowerCase() !== brandName.toLowerCase()));
    } else {
      onChange([...value, brandName]);
    }
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {label && (
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#3D5250]">
            {label}
          </label>
          {value.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="text-[11px] font-semibold text-[#6B807D] hover:text-red-600 cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>
      )}

      {/* Selected Chips + Trigger */}
      <div
        onClick={() => setOpen((v) => !v)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((v) => !v);
          }
        }}
        className={cn(
          "flex min-h-[44px] w-full flex-wrap items-center justify-between gap-2 rounded-xl border bg-white px-3 py-2 text-left text-sm transition-all cursor-pointer",
          open
            ? "border-[#0B7A6E] ring-4 ring-[#0B7A6E]/12 shadow-xs"
            : "border-[#D4E0DE] hover:border-[#0B7A6E]/60"
        )}
      >
        <div className="flex flex-1 flex-wrap items-center gap-1.5 min-w-0">
          {value.length === 0 ? (
            <span className="text-[#7C918E] text-sm px-0.5">{placeholder}</span>
          ) : (
            value.map((brandName) => (
              <span
                key={brandName}
                className="inline-flex items-center gap-1 rounded-lg bg-[#EBF5F3] border border-[#CBE4E0] px-2.5 py-1 text-xs font-semibold text-[#042B29]"
              >
                {brandName}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleBrand(brandName);
                  }}
                  aria-label={`Remove ${brandName}`}
                  className="rounded-full p-0.5 text-[#58706D] hover:bg-[#042B29] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))
          )}
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#5B706D] transition-transform duration-200",
            open && "rotate-180 text-[#0B7A6E]"
          )}
        />
      </div>

      {helperText && (
        <p className="mt-1 text-[11px] text-[#647B78]">{helperText}</p>
      )}

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-[#D4E0DE] bg-white shadow-xl shadow-[#042B29]/12">
          <div className="border-b border-[#EDF2F1] p-2.5 bg-[#F8FAFA]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B827F]" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search partner brands..."
                className="w-full rounded-lg border border-[#DCE6E4] bg-white py-2 pl-8 pr-8 text-base sm:text-xs text-[#0D1B1A] placeholder:text-[#8AA09D] focus:border-[#0B7A6E] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8AA09D] hover:text-[#0D1B1A] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
            {filtered.length === 0 ? (
              <div className="px-3 py-5 text-center text-xs text-[#6B827F]">
                No matching brands found
              </div>
            ) : (
              filtered.map((brand) => {
                const isSelected = selectedLower.has(brand.name.toLowerCase());
                return (
                  <button
                    key={brand.id}
                    type="button"
                    onClick={() => toggleBrand(brand.name)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-xs sm:text-[13px] transition-colors cursor-pointer",
                      isSelected
                        ? "bg-[#0B7A6E]/10 text-[#042B29] font-semibold"
                        : "text-[#263C39] hover:bg-[#F3F8F7]"
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                          isSelected
                            ? "border-[#0B7A6E] bg-[#0B7A6E] text-white"
                            : "border-[#C5D5D2] bg-white"
                        )}
                      >
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      {brand.logo_url && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={brand.logo_url}
                          alt=""
                          className="h-5 w-8 shrink-0 rounded object-contain bg-white border border-[#EDF2F1] p-0.5"
                        />
                      )}
                      <span className="truncate">{brand.name}</span>
                    </span>
                    <span className="shrink-0 text-[10.5px] text-[#6B827F] truncate max-w-[130px]">
                      {brand.category_group}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
