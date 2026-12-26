"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Play,
} from "lucide-react";
import {
  useBrands,
  useProductCategories,
  useSiteSettings,
} from "@/lib/queries";
import { FeaturedBrandMark } from "@/components/home/BrandWordmarks";
import { CategoryCarousel } from "@/components/home/CategoryCarousel";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { QuoteModal } from "@/components/forms/QuoteModal";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { toTelHref, toWhatsAppHref } from "@/lib/utils";
import type { BrandItem, ProductCategory, SiteSettings } from "@/types/cms";

const MARQUEE_ITEMS = [
  "Hardware & Fasteners",
  "Building Materials",
  "PP Floor Protection",
  "Electrical & Lighting",
  "Sanitary & Plumbing",
  "Power & Hand Tools",
  "Safety Equipment & PPE",
  "Packing Materials",
  "Steel & Aluminium",
  "Paints & Coatings",
  "Advanced Construction",
  "Industrial Consumables",
];

export function HomeClient({
  initialSettings,
  initialCategories,
  initialBrands,
}: {
  initialSettings: SiteSettings;
  initialCategories: ProductCategory[];
  initialBrands: BrandItem[];
}) {
  const { data: settings = initialSettings } = useSiteSettings(initialSettings);
  const { data: categories = initialCategories } =
    useProductCategories(initialCategories);
  const { data: brands = initialBrands } = useBrands(initialBrands);

  const [overviewOpen, setOverviewOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [brandFilter, setBrandFilter] = useState<string>("All");

  const featuredCategories = categories.filter((c) => c.is_featured);
  const showcaseCategories =
    featuredCategories.length >= 10
      ? featuredCategories.slice(0, 10)
      : categories.slice(0, 10);

  const brandFilterGroups = [
    { label: "All", match: () => true },
    {
      label: "Electrical & Lighting",
      match: (g: string) =>
        g.toLowerCase().includes("electrical") ||
        g.toLowerCase().includes("lighting"),
    },
    {
      label: "Tools & Hardware",
      match: (g: string) =>
        g.toLowerCase().includes("tool") ||
        g.toLowerCase().includes("hardware"),
    },
    {
      label: "Chemicals & Fasteners",
      match: (g: string) =>
        g.toLowerCase().includes("chemical") ||
        g.toLowerCase().includes("fastener") ||
        g.toLowerCase().includes("adhesive") ||
        g.toLowerCase().includes("building"),
    },
    {
      label: "Safety & Plumbing",
      match: (g: string) =>
        g.toLowerCase().includes("safety") ||
        g.toLowerCase().includes("plumbing") ||
        g.toLowerCase().includes("paint"),
    },
  ];

  const activeBrandMatcher =
    brandFilterGroups.find((f) => f.label === brandFilter)?.match ||
    (() => true);

  const orderedAllBrands = [
    ...brands.filter((b) => b.is_featured),
    ...brands.filter((b) => !b.is_featured),
  ];

  const visibleBrands =
    brandFilter === "All"
      ? orderedAllBrands
      : orderedAllBrands.filter((b) => activeBrandMatcher(b.category_group));

  // Distribute brands evenly across rows for opposing-direction infinite marquee
  const brandMarqueeRows = (() => {
    if (brandFilter !== "All" && visibleBrands.length <= 8) return [];
    const rowCount =
      brandFilter === "All" || visibleBrands.length >= 15 ? 3 : 2;
    const rows: BrandItem[][] = Array.from({ length: rowCount }, () => []);
    visibleBrands.forEach((brand, index) => {
      rows[index % rowCount].push(brand);
    });
    return rows.filter((row) => row.length > 0);
  })();

  return (
    <>
      {/* =====================================================================
          1. HERO SECTION — Preserved Exactly as Approved
      ====================================================================== */}
      <section className="relative overflow-hidden bg-[#062123] text-white">
        <div className="absolute inset-0">
          {settings.hero_video_url ? (
            <video
              key={settings.hero_video_url}
              src={
                settings.hero_video_url.includes("res.cloudinary.com") &&
                  settings.hero_video_url.includes("/video/upload/") &&
                  !settings.hero_video_url.includes("/video/upload/f_auto")
                  ? settings.hero_video_url.replace(
                    "/video/upload/",
                    "/video/upload/f_auto,q_auto/"
                  )
                  : settings.hero_video_url
              }
              poster={settings.hero_image_url}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="JAS Middle East Construction Materials Supply Showcase"
              className="h-full w-full object-cover object-center"
            />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={settings.hero_image_url}
              alt="JAS Middle East Construction Materials Engineer in Dubai Warehouse"
              className="h-full w-full object-cover object-center lg:object-[72%_center]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#041A1C]/95 via-[#062426]/82 to-[#062426]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#041D1F]/80 via-transparent to-[#041D1F]/30" />
        </div>

        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-16 pb-16 lg:pt-24 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C8DEDB]">
                  {settings.hero_kicker}
                </span>
                <span className="h-[1px] w-14 bg-white/35" />
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.06] tracking-[-0.025em] text-white">
                {settings.hero_title_prefix}{" "}
                <span className="text-[#35C6B3]">
                  {settings.hero_title_highlight}
                </span>
              </h1>

              <p className="max-w-[490px] text-[15px] sm:text-base leading-relaxed text-[#C9DBDA]">
                {settings.hero_subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/products"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#35C6B3] px-6 text-sm font-bold text-[#042B29] shadow-lg shadow-[#35C6B3]/20 hover:bg-[#28B3A0] transition-all"
                >
                  Explore Our Products
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => setOverviewOpen(true)}
                  className="inline-flex h-12 items-center gap-2.5 rounded-lg border border-white/35 bg-white/5 px-5 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/15 transition-all cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Watch Overview
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. WHO WE ARE — Airy Editorial Two-Column Split
      ====================================================================== */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#647B78] mb-3.5">
                WHO WE ARE
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0D1B1A]">
                Trusted Construction{" "}
                <span className="text-[#0B7A6E]">Supply Partner</span> Across
                The UAE
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-5 text-[15px] leading-[1.75] text-[#4C605E]">
              <p>{settings.about_full_paragraphs[0]}</p>
              <p>{settings.about_full_paragraphs[1]}</p>
              <p>{settings.about_full_paragraphs[2]}</p>
              <div className="pt-2">
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-2 text-sm font-bold text-[#042B29] hover:text-[#0B7A6E] transition-colors"
                >
                  Read our company profile, vision &amp; values
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. EDITORIAL CATEGORY MARQUEE BAND — Solid + Outlined Stroke Text
      ====================================================================== */}
      <section
        aria-label="Product Supply Divisions"
        className="bg-[#042B29] py-5 sm:py-6 overflow-hidden border-y border-white/10 select-none"
      >
        <div className="animate-jas-marquee items-center gap-7 sm:gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={idx} className="flex items-center gap-7 sm:gap-10 shrink-0">
              <span
                className={
                  idx % 2 === 0
                    ? "text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-white"
                    : "text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-stroke-mint"
                }
              >
                {item}
              </span>
              <span className="h-2 w-2 rounded-full bg-[#35C6B3]" />
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          5. FEATURED CATEGORIES — Dwell-and-Slide Smooth Showcase + All 19
      ====================================================================== */}
      <section className="bg-gradient-to-b from-[#EFF6F5] via-[#F7FAFA] to-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <CategoryCarousel
            categories={showcaseCategories}
            totalCount={categories.length}
          />
        </div>
      </section>

      {/* =====================================================================
          6. OUR BRAND PORTFOLIO — Interactive Swiss Architectural Brand Wall
      ====================================================================== */}
      <section className="bg-[#F4F8F7] border-y border-[#E2ECEA] py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
            <div className="max-w-xl">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#647B78] mb-2.5">
                OUR BRAND PORTFOLIO
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0D1B1A]">
                Recognised names.{" "}
                <span className="text-[#0B7A6E]">Reliable supply.</span>
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#526765]">
                Access {brands.length}+ globally trusted manufacturers across{" "}
                {categories.length} supply divisions — sourced for UAE
                construction, MEP, and industrial standards.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-4 rounded-xl border border-[#DCE6E4] bg-white px-4 py-2.5 text-xs">
                <div>
                  <span className="font-extrabold text-[#042B29] text-sm">
                    50+
                  </span>{" "}
                  <span className="text-[#5B706D]">Global Brands</span>
                </div>
                <span className="h-4 w-[1px] bg-[#DCE6E4]" />
                <div>
                  <span className="font-extrabold text-[#042B29] text-sm">
                    {categories.length}+
                  </span>{" "}
                  <span className="text-[#5B706D]">Divisions</span>
                </div>
              </div>

              <Link
                href="/partners"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#042B29] px-4 text-xs font-bold text-white hover:bg-[#0B7A6E] transition-colors"
              >
                All {brands.length}+ Brands
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Interactive Trade Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6">
            {brandFilterGroups.map((group) => {
              const active = brandFilter === group.label;
              return (
                <button
                  key={group.label}
                  type="button"
                  onClick={() => setBrandFilter(group.label)}
                  className={`shrink-0 rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${active
                      ? "bg-[#042B29] text-white"
                      : "border border-[#DCE6E4] bg-white text-[#354B49] hover:border-[#0B7A6E] hover:text-[#0B7A6E]"
                    }`}
                >
                  {group.label}
                </button>
              );
            })}
          </div>

          {/* 3-Row Alternating Infinite Brand Marquee (or Grid for small filtered sets) */}
          {brandMarqueeRows.length > 0 ? (
            <div className="relative -mx-4 sm:-mx-6 lg:-mx-8 overflow-hidden py-1">
              {/* Soft Left & Right Edge Fades */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-20 bg-gradient-to-r from-[#F4F8F7] to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-20 bg-gradient-to-l from-[#F4F8F7] to-transparent"
              />

              <div className="space-y-2.5 sm:space-y-3">
                {brandMarqueeRows.map((row, rowIdx) => {
                  const isReverse = rowIdx === 1;
                  const durationSeconds = Math.max(
                    28,
                    Math.round(row.length * (isReverse ? 3.1 : 2.8))
                  );
                  return (
                    <div
                      key={`${brandFilter}-row-${rowIdx}`}
                      className="brand-marquee-row overflow-hidden"
                    >
                      <div
                        className={
                          isReverse
                            ? "animate-brand-marquee-right"
                            : "animate-brand-marquee-left"
                        }
                        style={
                          {
                            "--marquee-duration": `${durationSeconds}s`,
                          } as React.CSSProperties
                        }
                      >
                        {[0, 1].map((dupIdx) => (
                          <div
                            key={dupIdx}
                            aria-hidden={dupIdx === 1}
                            className="flex shrink-0 items-center gap-2.5 sm:gap-3 pr-2.5 sm:pr-3"
                          >
                            {row.map((brand) => (
                              <Link
                                key={`${brand.id}-${dupIdx}`}
                                href={`/products?brand=${encodeURIComponent(brand.slug)}`}
                                tabIndex={dupIdx === 1 ? -1 : undefined}
                                className="group flex h-13 sm:h-14 min-w-[132px] sm:min-w-[152px] items-center justify-center rounded-xl border border-[#DCE6E4] bg-white px-4 sm:px-5 shadow-[0_2px_10px_rgba(4,43,41,0.03)] hover:border-[#0B7A6E]/45 hover:bg-[#FAFDFC] hover:shadow-[0_6px_18px_rgba(4,43,41,0.07)] transition-all"
                              >
                                <div className="flex h-8 items-center justify-center transition-transform duration-200 group-hover:scale-105">
                                  <FeaturedBrandMark brand={brand} />
                                </div>
                              </Link>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 border-t border-l border-[#DCE6E4] bg-white rounded-2xl overflow-hidden shadow-[0_6px_24px_rgba(4,43,41,0.04)]">
              {visibleBrands.map((brand) => (
                <Link
                  key={brand.id}
                  href={`/products?brand=${encodeURIComponent(brand.slug)}`}
                  className="group flex h-16 items-center justify-center border-r border-b border-[#E6EEEC] px-5 hover:bg-[#F4FAF9] transition-colors"
                >
                  <div className="flex h-8 items-center justify-center transition-transform duration-200 group-hover:scale-105">
                    <FeaturedBrandMark brand={brand} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          7. GET IN TOUCH — Architectural Split Band with Dubai Skyline
      ====================================================================== */}
      <section className="bg-white overflow-hidden">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Commercial Contact Hub */}
            <div className="lg:col-span-7 py-14 sm:py-16 lg:py-20 lg:pr-12 space-y-8">
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#647B78] mb-2.5">
                  GET IN TOUCH
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0D1B1A]">
                  Let&apos;s build{" "}
                  <span className="text-[#0B7A6E]">what comes next.</span>
                </h2>
                <p className="mt-3 max-w-xl text-sm sm:text-[15px] leading-relaxed text-[#526765]">
                  From everyday fasteners to full project BOQs, our Dubai sales
                  team is ready to quote and coordinate UAE-wide delivery.
                </p>
              </div>

              {/* Crisp Architectural Contact Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-[#DCE6E4]">
                <a
                  href={toTelHref(settings.phone)}
                  className="group flex items-start gap-3.5 py-5 sm:pr-6 border-b border-[#DCE6E4]"
                >
                  <Phone className="h-4 w-4 text-[#0B7A6E] mt-1 shrink-0" />
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#647B78]">
                      Phone
                    </span>
                    <span className="mt-0.5 block text-base font-extrabold text-[#0D1B1A] group-hover:text-[#0B7A6E] transition-colors">
                      {settings.phone}
                    </span>
                  </div>
                </a>

                <a
                  href={toWhatsAppHref(
                    settings.mobile || settings.phone,
                    "Hello JAS Middle East, I would like to request a quotation for construction materials."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3.5 py-5 sm:pl-6 sm:border-l border-b border-[#DCE6E4]"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#1EA851] mt-1 shrink-0" />
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#647B78]">
                      WhatsApp
                    </span>
                    <span className="mt-0.5 block text-base font-extrabold text-[#0D1B1A] group-hover:text-[#1EA851] transition-colors">
                      {settings.mobile || settings.phone}
                    </span>
                  </div>
                </a>

                <a
                  href={`mailto:${settings.email}`}
                  className="group flex items-start gap-3.5 py-5 sm:pr-6 border-b border-[#DCE6E4]"
                >
                  <Mail className="h-4 w-4 text-[#0B7A6E] mt-1 shrink-0" />
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#647B78]">
                      Sales Email
                    </span>
                    <span className="mt-0.5 block text-base font-extrabold text-[#0D1B1A] group-hover:text-[#0B7A6E] transition-colors">
                      {settings.email}
                    </span>
                  </div>
                </a>

                <div className="flex items-start gap-3.5 py-5 sm:pl-6 sm:border-l border-b border-[#DCE6E4]">
                  <Clock className="h-4 w-4 text-[#0B7A6E] mt-1 shrink-0" />
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#647B78]">
                      Working Hours
                    </span>
                    <span className="mt-0.5 block text-sm font-bold text-[#0D1B1A]">
                      Mon–Sat, 8:00 AM – 6:30 PM
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 py-5 sm:col-span-2 border-b border-[#DCE6E4]">
                  <MapPin className="h-4 w-4 text-[#0B7A6E] mt-1 shrink-0" />
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#647B78]">
                      Dubai Office
                    </span>
                    <span className="mt-0.5 block text-sm font-bold text-[#0D1B1A]">
                      {settings.address}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Row */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuoteOpen(true)}
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#042B29] px-6 text-sm font-bold text-white hover:bg-[#0B7A6E] transition-colors cursor-pointer"
                >
                  Request Commercial Quote
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  href="/contact"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-[#CBD9D6] bg-white px-5 text-sm font-bold text-[#042B29] hover:border-[#0B7A6E] hover:text-[#0B7A6E] transition-colors"
                >
                  Full Contact Page
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right Full-Height Dubai Skyline Frame */}
            <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-[420px] pb-10 lg:pb-0 lg:-mr-8">
              <div className="relative h-full w-full overflow-hidden rounded-2xl lg:rounded-none">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.skyline_image_url}
                  alt="Dubai Skyline — JAS Middle East UAE Supply Network"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#042B29]/85 via-[#042B29]/20 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-white/15 bg-[#042B29]/85 p-4 text-white backdrop-blur-md">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#35C6B3]">
                      <Clock className="h-3.5 w-3.5" />
                      Mon–Sat, 8:00 AM – 6:30 PM GST
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#D1E3E0]">
                      <MapPin className="h-3.5 w-3.5 text-[#35C6B3]" />
                      Serving All 7 UAE Emirates
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Company Overview Modal ("Watch Overview" CTA) */}
      <Modal
        open={overviewOpen}
        onClose={() => setOverviewOpen(false)}
        title="JAS Middle East — Company Overview"
        subtitle={settings.tagline}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-5">
          <div className="relative overflow-hidden rounded-xl bg-[#042B29] p-6 text-white">
            <p className="text-xs font-bold uppercase tracking-widest text-[#35C6B3] mb-2">
              One-Stop Construction &amp; Industrial Supply Partner
            </p>
            <h4 className="text-xl font-bold mb-2">
              {settings.company_name} — {settings.company_subtitle}
            </h4>
            <p className="text-sm text-[#C7DADA] leading-relaxed">
              {settings.about_full_paragraphs[0]}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#E2EAE9] bg-[#F8FAFA] p-4">
              <h5 className="text-xs font-bold uppercase tracking-wider text-[#0B7A6E] mb-1.5">
                Our Vision
              </h5>
              <p className="text-xs leading-relaxed text-[#425755]">
                {settings.vision_text}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2EAE9] bg-[#F8FAFA] p-4">
              <h5 className="text-xs font-bold uppercase tracking-wider text-[#0B7A6E] mb-1.5">
                Our Mission
              </h5>
              <p className="text-xs leading-relaxed text-[#425755]">
                {settings.mission_text}
              </p>
            </div>
          </div>

          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-[#0D1B1A] mb-2.5">
              Our Product Philosophy
            </h5>
            <div className="grid grid-cols-2 gap-2">
              {settings.product_philosophy.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-xs text-[#314745]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#0B7A6E] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link
              href="/about"
              onClick={() => setOverviewOpen(false)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D3DFDD] px-4 text-xs font-semibold text-[#0D1B1A] hover:border-[#0B7A6E]"
            >
              Read Full Profile
            </Link>
            <Button
              variant="dark"
              size="sm"
              onClick={() => {
                setOverviewOpen(false);
                setQuoteOpen(true);
              }}
              iconRight={<ArrowRight className="h-3.5 w-3.5" />}
            >
              Get a Quote
            </Button>
          </div>
        </div>
      </Modal>

      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </>
  );
}
