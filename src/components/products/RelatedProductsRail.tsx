"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductItem } from "@/types/cms";

export function RelatedProductsRail({
  categorySlug,
  categoryLabel,
  fallbackImage,
  products,
}: {
  categorySlug: string;
  categoryLabel: string;
  fallbackImage: string;
  products: ProductItem[];
}) {
  const railRef = useRef<HTMLDivElement | null>(null);

  function scrollRail(direction: "left" | "right") {
    const el = railRef.current;
    if (!el) return;
    const distance = Math.max(320, Math.round(el.clientWidth * 0.75));
    el.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  }

  return (
    <div className="pt-6">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#647B78]">
            MORE IN {categoryLabel}
          </span>
          <h2 className="text-xl font-extrabold text-[#0D1B1A] mt-0.5">
            Related Products
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/products/${categorySlug}`}
            className="text-xs font-bold text-[#0B7A6E] inline-flex items-center gap-1 hover:underline"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          {/* Desktop X-axis scroll controls */}
          <div className="hidden lg:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollRail("left")}
              aria-label="Scroll related products left"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4E0DE] bg-white text-[#042B29] shadow-xs hover:border-[#0B7A6E] hover:text-[#0B7A6E] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail("right")}
              aria-label="Scroll related products right"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4E0DE] bg-white text-[#042B29] shadow-xs hover:border-[#0B7A6E] hover:text-[#0B7A6E] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile: 2-column grid | Desktop (lg+): Horizontal X-axis rail */}
      <div
        ref={railRef}
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:flex lg:flex-nowrap lg:gap-5 lg:overflow-x-auto lg:scroll-smooth lg:snap-x lg:snap-mandatory lg:pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((item) => (
          <Link
            key={item.slug}
            href={`/products/${categorySlug}/${item.slug}`}
            className="group overflow-hidden rounded-xl sm:rounded-2xl border border-[#E2EAE9] bg-white shadow-xs hover:border-[#0B7A6E]/50 hover:shadow-md transition-all flex flex-col lg:w-[290px] lg:shrink-0 lg:snap-start"
          >
            <div className="aspect-[4/3] sm:aspect-[16/10] overflow-hidden bg-[#EDF2F1]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image_url || fallbackImage}
                alt={item.name}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-2.5 sm:p-4 flex-1 flex items-end justify-between gap-1.5 sm:gap-2">
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold text-[#0D1B1A] group-hover:text-[#0B7A6E] line-clamp-2 leading-snug">
                  {item.name}
                </h3>
                <span className="mt-0.5 block text-[10px] sm:text-[11px] font-medium text-[#5E7471]">
                  View details
                </span>
              </div>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#0B7A6E] shrink-0 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
