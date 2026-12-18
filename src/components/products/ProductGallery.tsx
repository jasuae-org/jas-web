"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function ProductGallery({
  mainImage,
  galleryUrls = [],
  alt,
}: {
  mainImage: string;
  galleryUrls?: string[];
  alt: string;
}) {
  const images = [
    mainImage,
    ...galleryUrls.filter((u) => u && u !== mainImage),
  ].filter(Boolean);

  const [activeIndex, setActiveIndex] = useState(0);
  const current = images[activeIndex] || mainImage;

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl border border-[#E2EAE9] bg-[#F4F7F6] aspect-[4/3] shadow-xs">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current}
          alt={alt}
          className="h-full w-full object-cover transition-all duration-300"
        />
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
          {images.slice(0, 5).map((url, idx) => (
            <button
              key={url + idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "overflow-hidden rounded-xl border-2 aspect-square bg-[#F4F7F6] transition-all cursor-pointer",
                activeIndex === idx
                  ? "border-[#0B7A6E] ring-2 ring-[#0B7A6E]/20"
                  : "border-[#E2EAE9] hover:border-[#0B7A6E]/50 opacity-80 hover:opacity-100"
              )}
              aria-label={`View image ${idx + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`${alt} thumbnail ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
