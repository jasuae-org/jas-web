"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Layers, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ModernSelectOption {
  value: string;
  label: string;
  badge?: string;
  meta?: string;
}

export function ModernSelect({
  value,
  onChange,
  options,
  label,
  placeholder = "Select an option...",
  searchable = true,
  searchPlaceholder = "Search categories...",
  required = false,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: ModernSelectOption[];
  label?: string;
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  required?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const selected = useMemo(
    () => options.find((o) => o.value === value) || null,
    [options, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.badge || "").toLowerCase().includes(q) ||
        (o.meta || "").toLowerCase().includes(q)
    );
  }, [options, query]);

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

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wide text-[#3D5250] mb-1.5">
          {label}
          {required && <span className="text-[#0B7A6E] ml-0.5">*</span>}
        </label>
      )}

      {/* Hidden native input for HTML form required validation if needed */}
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
          "flex w-full items-center justify-between gap-2.5 rounded-xl border bg-white px-3.5 py-2.5 text-left text-sm transition-all cursor-pointer",
          open
            ? "border-[#0B7A6E] ring-4 ring-[#0B7A6E]/12 shadow-xs"
            : "border-[#D4E0DE] hover:border-[#0B7A6E]/60"
        )}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#0B7A6E]/10 text-[#0B7A6E]">
            <Layers className="h-3.5 w-3.5" />
          </span>
          {selected ? (
            <span className="flex items-center gap-2 min-w-0">
              {selected.badge && (
                <span className="shrink-0 rounded-md bg-[#EBF3F2] px-1.5 py-0.5 text-[10px] font-bold text-[#065A51]">
                  {selected.badge}
                </span>
              )}
              <span className="truncate font-semibold text-[#0D1B1A]">
                {selected.label}
              </span>
              {selected.meta && (
                <span className="shrink-0 text-xs font-medium text-[#6B827F]">
                  ({selected.meta})
                </span>
              )}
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
          className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-[#D4E0DE] bg-white shadow-xl shadow-[#042B29]/12 animate-in fade-in zoom-in-95 duration-150"
        >
          {searchable && (
            <div className="border-b border-[#EDF2F1] p-2.5 bg-[#F8FAFA]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B827F]" />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full rounded-lg border border-[#DCE6E4] bg-white py-1.5 pl-8 pr-8 text-xs text-[#0D1B1A] placeholder:text-[#8AA09D] focus:border-[#0B7A6E] focus:outline-none"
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
          )}

          <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5">
            {filtered.length === 0 ? (
              <div className="px-3 py-6 text-center text-xs text-[#6B827F]">
                No matching categories found
              </div>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt.value === value;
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
                      "flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-xs sm:text-[13px] transition-colors cursor-pointer",
                      isSelected
                        ? "bg-[#0B7A6E]/10 text-[#042B29] font-semibold"
                        : "text-[#263C39] hover:bg-[#F3F8F7]"
                    )}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {opt.badge && (
                        <span
                          className={cn(
                            "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                            isSelected
                              ? "bg-[#0B7A6E] text-white"
                              : "bg-[#EDF3F2] text-[#4C6461]"
                          )}
                        >
                          {opt.badge}
                        </span>
                      )}
                      <span className="truncate">{opt.label}</span>
                    </span>

                    <span className="flex items-center gap-2 shrink-0">
                      {opt.meta && (
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                            isSelected
                              ? "bg-[#0B7A6E]/15 text-[#065A51]"
                              : "bg-[#F2F6F5] text-[#6B827F]"
                          )}
                        >
                          {opt.meta}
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
