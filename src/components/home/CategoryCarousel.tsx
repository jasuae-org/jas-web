"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
} from "lucide-react";
import type { ProductCategory } from "@/types/cms";

export function CategoryCarousel({
  categories,
  totalCount,
}: {
  categories: ProductCategory[];
  totalCount: number;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Measure one card step width (card width + gap)
  function getStepWidth() {
    const track = trackRef.current;
    if (!track) return 320;
    const firstCard = track.querySelector<HTMLElement>("[data-carousel-card]");
    if (!firstCard) return 320;
    return firstCard.offsetWidth + 20; // 20px = gap-5
  }

  function handleStep(direction: "next" | "prev") {
    const track = trackRef.current;
    if (!track) return;
    const step = getStepWidth();
    const maxScroll = track.scrollWidth - track.clientWidth;

    if (direction === "next") {
      if (track.scrollLeft >= maxScroll - 12) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.scrollBy({ left: step, behavior: "smooth" });
      }
    } else {
      if (track.scrollLeft <= 12) {
        track.scrollTo({ left: maxScroll, behavior: "smooth" });
      } else {
        track.scrollBy({ left: -step, behavior: "smooth" });
      }
    }
  }

  // Dwell ~1.4s then smoothly advance 1 card (pauses on hover, touch, or manual pause)
  useEffect(() => {
    if (isPaused || userPaused) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      handleStep("next");
    }, 1800); // ~1s dwell + smooth slide transition

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused, userPaused, categories.length]);

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 0) {
      setScrollProgress(0);
      return;
    }
    setScrollProgress(Math.min(100, Math.round((track.scrollLeft / maxScroll) * 100)));
  }

  return (
    <div>
      {/* Header + Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#647B78] mb-2.5">
            OUR PRODUCT RANGE
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#0D1B1A] uppercase">
            FEATURED <span className="text-[#0B7A6E]">CATEGORIES</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Manual Controls + Play/Pause */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E3E1] bg-white p-1">
            <button
              type="button"
              onClick={() => handleStep("prev")}
              aria-label="Previous category"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#042B29] hover:bg-[#F0F7F6] hover:text-[#0B7A6E] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? "Resume auto-scroll" : "Pause auto-scroll"}
              title={userPaused ? "Resume auto-scroll" : "Pause auto-scroll"}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#0B7A6E] hover:bg-[#F0F7F6] transition-colors cursor-pointer"
            >
              {userPaused ? (
                <Play className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleStep("next")}
              aria-label="Next category"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#042B29] hover:bg-[#F0F7F6] hover:text-[#0B7A6E] transition-colors cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full border border-[#CFDCD9] bg-white px-5 py-2.5 text-xs font-bold text-[#042B29] hover:border-[#0B7A6E] hover:text-[#0B7A6E] transition-colors"
          >
            Browse All {totalCount} Categories
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Smooth Dwell-and-Slide Track */}
      <div
        className="relative"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => {
          window.setTimeout(() => setIsPaused(false), 2500);
        }}
      >
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {categories.map((cat) => (
            <Link
              key={cat.id}
              data-carousel-card
              href={`/products/${cat.slug}`}
              className="group relative flex shrink-0 snap-start w-[82%] sm:w-[46%] lg:w-[calc(25%-15px)] flex-col overflow-hidden rounded-2xl border border-[#E4EEEC] bg-white shadow-[0_4px_20px_rgba(4,43,41,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(4,43,41,0.09)] hover:border-[#0B7A6E]/35"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-[#0B7A6E]/[0.05] transition-transform duration-300 group-hover:scale-125"
              />

              <div className="aspect-[16/10] w-full overflow-hidden bg-[#EEF3F2]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <span className="mb-3 block h-[2px] w-6 rounded-full bg-[#35C6B3]" />
                <h3 className="text-[16px] font-bold leading-snug text-[#0D1B1A] group-hover:text-[#0B7A6E] transition-colors">
                  {cat.short_name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#556B68] line-clamp-3">
                  {cat.description}
                </p>
                <div className="mt-auto pt-4 flex items-center justify-between text-[11.5px] font-bold text-[#042B29] group-hover:text-[#0B7A6E]">
                  <span>{cat.products.length} products</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Subtle Progress Track */}
        <div className="mt-2 flex items-center gap-3">
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#DDE8E6]">
            <div
              className="h-full rounded-full bg-[#0B7A6E] transition-all duration-300"
              style={{ width: `${Math.max(18, scrollProgress)}%` }}
            />
          </div>
          <span className="text-[11px] font-medium text-[#6B807D] shrink-0">
            {isPaused || userPaused ? "Paused" : "Auto-gliding • Hover to pause"}
          </span>
        </div>
      </div>
    </div>
  );
}
