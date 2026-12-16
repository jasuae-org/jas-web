"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Handshake,
  Layers,
  Mail,
  MapPin,
  Minus,
  Phone,
  Play,
  Plus,
  Truck,
  Users,
  Wrench,
} from "lucide-react";
import {
  useBrands,
  useProductCategories,
  useSiteSettings,
} from "@/lib/queries";
import {
  HOME_FAQS,
  INDUSTRIES_LIST,
  PROCUREMENT_STEPS,
  SERVICES_LIST,
  UAE_EMIRATES,
} from "@/data/seed";
import { FeaturedBrandMark } from "@/components/home/BrandWordmarks";
import { CategoryCarousel } from "@/components/home/CategoryCarousel";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { QuoteModal } from "@/components/forms/QuoteModal";
import { interleaveByLength } from "@/lib/utils";
import type { BrandItem, ProductCategory, SiteSettings } from "@/types/cms";

function StatIcon({ type }: { type: string }) {
  const cls = "h-7 w-7 text-[#8CE6DA] shrink-0 stroke-[1.6]";
  switch (type) {
    case "truck":
      return <Truck className={cls} />;
    case "handshake":
      return <Handshake className={cls} />;
    case "building":
      return <Building2 className={cls} />;
    default:
      return <Layers className={cls} />;
  }
}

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

const PROMISE_ITEMS = [
  {
    title: "Recognized Global Brands",
    description:
      "Products sourced from established international and regional manufacturers trusted across UAE projects.",
  },
  {
    title: "Competitive Commercial Value",
    description:
      "Cost-effective project and bulk pricing without compromising material suitability or specification.",
  },
  {
    title: "Fast Quotations & Sourcing",
    description:
      "Responsive Dubai sales desk for BOQ pricing, product alternatives, and specialized sourcing support.",
  },
  {
    title: "Consolidated UAE Supply",
    description:
      "Combine 19+ construction and maintenance categories under one dependable supplier and delivery schedule.",
  },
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
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [brandFilter, setBrandFilter] = useState<string>("All");

  const featuredCategories = categories.filter((c) => c.is_featured);
  const showcaseCategories =
    featuredCategories.length >= 10
      ? featuredCategories.slice(0, 10)
      : categories.slice(0, 10);
  const remainingCategories = categories.filter(
    (c) => !showcaseCategories.some((s) => s.id === c.id)
  );

  const heroCategories = categories
    .filter((c) => c.is_hero_featured)
    .slice(0, 3);
  const fallbackHeroCards = (
    heroCategories.length === 3 ? heroCategories : categories.slice(0, 3)
  ).map((c) => ({
    title: c.short_name,
    image_url: c.image_url,
    link_url: `/products/${c.slug}`,
  }));
  const heroCards =
    settings.hero_cards && settings.hero_cards.length === 3
      ? settings.hero_cards.map((card, idx) => ({
          ...card,
          image_url:
            !card.image_url || card.image_url.startsWith("/uploads/")
              ? fallbackHeroCards[idx]?.image_url || card.image_url
              : card.image_url,
        }))
      : fallbackHeroCards;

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

  const visibleBrands =
    brandFilter === "All"
      ? [
          ...brands.filter((b) => b.is_featured),
          ...brands.filter(
            (b) =>
              !b.is_featured &&
              ["hilti", "sika", "makita", "3m", "grohe", "jotun"].includes(
                b.slug.toLowerCase()
              )
          ),
        ].slice(0, 12)
      : brands.filter((b) => activeBrandMatcher(b.category_group)).slice(0, 12);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* =====================================================================
          1. HERO SECTION — Preserved Exactly as Approved
      ====================================================================== */}
      <section className="relative overflow-hidden bg-[#062123] text-white">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.hero_image_url}
            alt="JAS Middle East Construction Materials Engineer in Dubai Warehouse"
            className="h-full w-full object-cover object-center lg:object-[72%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#041A1C]/95 via-[#062426]/82 to-[#062426]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#041D1F]/80 via-transparent to-[#041D1F]/30" />
        </div>

        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-14 pb-12 lg:pt-20 lg:pb-14">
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

              <div className="flex items-center gap-3.5 pt-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#9CE3D9]">
                  <Users className="h-5 w-5" />
                </div>
                <div className="leading-tight">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xl font-extrabold text-white">
                      {settings.experience_years}
                    </span>
                    <span className="text-xs font-medium text-[#C5D8D6]">
                      Years of
                    </span>
                  </div>
                  <p className="text-xs text-[#9EB8B5]">Industry Experience</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-6">
              <div className="relative p-2.5">
                <span className="pointer-events-none absolute top-0 left-0 h-5 w-5 border-t border-l border-white/40" />
                <span className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 border-b border-l border-white/40" />
                <span className="pointer-events-none absolute top-0 right-0 h-5 w-5 border-t border-r border-white/40" />
                <span className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b border-r border-white/40" />

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  {heroCards[0] && (
                    <Link
                      href={heroCards[0].link_url || "/products"}
                      className="group sm:col-span-5 relative overflow-hidden rounded-xl border border-white/25 bg-[#062426]/65 backdrop-blur-md shadow-2xl transition-transform duration-300 hover:-translate-y-1"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={heroCards[0].image_url}
                          alt={heroCards[0].title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 p-3 bg-gradient-to-t from-[#031B1C] via-[#042325]/95 to-[#042325]/80">
                        <span className="text-xs font-bold leading-snug text-white">
                          {heroCards[0].title}
                        </span>
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white text-[#042B29] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  )}

                  <div className="sm:col-span-7 grid grid-cols-2 gap-3">
                    {heroCards.slice(1, 3).map((item, idx) => (
                      <Link
                        key={idx}
                        href={item.link_url || "/products"}
                        className="group relative overflow-hidden rounded-xl border border-white/20 bg-[#062426]/60 backdrop-blur-md shadow-xl transition-transform duration-300 hover:-translate-y-1"
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-2.5 bg-[#042022]/90">
                          <span className="block text-[11.5px] font-semibold leading-tight text-white line-clamp-2">
                            {item.title}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. TEAL STATS BAR
      ====================================================================== */}
      <section className="bg-[#076D62] bg-teal-stripes text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-white/20">
            {settings.stats.map((stat, idx) => (
              <div
                key={idx}
                className={`flex items-center justify-start lg:justify-center gap-3 py-3 px-3 sm:px-5 ${
                  idx < 2 ? "border-b border-white/15 lg:border-b-0" : ""
                } ${
                  idx % 2 === 0 ? "border-r border-white/15 lg:border-r-0" : ""
                }`}
              >
                <StatIcon type={stat.icon} />
                <div className="leading-tight min-w-0">
                  <div className="text-lg sm:text-[22px] font-extrabold tracking-tight text-white">
                    {stat.value}
                  </div>
                  <div className="text-[11px] sm:text-xs font-medium text-[#CBEBE7]">
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. WHO WE ARE — Airy Editorial Two-Column Split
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
          5. THE PROMISE — Editorial Split + 2x2 Hairline Checklist
      ====================================================================== */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#647B78] mb-3">
                THE PROMISE
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0D1B1A]">
                One supplier for{" "}
                <span className="text-[#0B7A6E]">the whole project</span>
              </h2>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
              {PROMISE_ITEMS.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-4 pb-7 border-b border-[#E6EEEC]"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#042B29] text-[#35C6B3]">
                    <Check className="h-4 w-4 stroke-[2.6]" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[#0D1B1A]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#526765]">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. FEATURED CATEGORIES — Dwell-and-Slide Smooth Showcase + All 19
      ====================================================================== */}
      <section className="bg-gradient-to-b from-[#EFF6F5] via-[#F7FAFA] to-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <CategoryCarousel
            categories={showcaseCategories}
            totalCount={categories.length}
          />

          {/* Remaining Categories Clean Pill Directory */}
          {remainingCategories.length > 0 && (
            <div className="mt-10 rounded-2xl border border-[#E2ECEA] bg-white p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B7A6E]">
                  Additional Construction &amp; Industrial Divisions
                </span>
                <Link
                  href="/products"
                  className="text-xs font-bold text-[#042B29] hover:text-[#0B7A6E] inline-flex items-center gap-1"
                >
                  Open Searchable Catalog <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {interleaveByLength(remainingCategories, (c) => c.name).map(
                  (cat) => (
                    <Link
                      key={cat.id}
                      href={`/products/${cat.slug}`}
                      className="inline-flex items-center rounded-full border border-[#DCE6E4] bg-[#F8FAFA] px-3 py-1.5 text-[11.5px] sm:text-xs font-semibold text-[#1D3331] hover:border-[#0B7A6E] hover:bg-[#042B29] hover:text-white transition-colors"
                    >
                      {cat.name}
                    </Link>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          7. HOW WE SUPPLY — 4-Step Clear Route
      ====================================================================== */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-10 sm:mb-12">
            <div className="lg:col-span-7">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#647B78] mb-3">
                HOW WE SUPPLY
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#0D1B1A]">
                One clear route.
                <span className="block text-[#0B7A6E]">No guesswork.</span>
              </h2>
              <p className="mt-4 max-w-xl text-sm sm:text-[15px] leading-relaxed text-[#526765]">
                Our Dubai procurement workflow keeps civil, MEP, fit-out, and
                maintenance teams supplied on schedule without chasing dozens of
                separate vendors.
              </p>
            </div>

            <div className="lg:col-span-5 lg:text-right">
              <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#0D1B1A] mb-2">
                COMMONLY SUPPLIED TO
              </span>
              <p className="text-sm leading-relaxed text-[#58706D]">
                Contractors, MEP Teams, Real Estate Developers, Facility
                Management, Interior Fit-Out, Fabrication &amp; Warehousing
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PROCUREMENT_STEPS.map((step) => (
              <div
                key={step.title}
                className="rounded-2xl border border-[#E6EEEC] bg-white p-6 shadow-[0_6px_24px_rgba(4,43,41,0.04)] hover:border-[#0B7A6E]/35 transition-colors"
              >
                <span className="mb-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#042B29] text-[#35C6B3]">
                  <Check className="h-4 w-4 stroke-[2.6]" />
                </span>
                <h3 className="text-lg font-extrabold text-[#0D1B1A]">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs sm:text-[13.5px] leading-relaxed text-[#556B68]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. UAE-WIDE DELIVERY — Floating Dark Rounded-3xl Showcase Container
      ====================================================================== */}
      <section className="bg-white py-6 sm:py-10">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="rounded-[28px] bg-[#042B29] bg-dark-stripes px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16 text-white shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Big Typography & White Pill CTA */}
              <div className="lg:col-span-6 space-y-5">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9ED9D1]">
                  UAE-WIDE SUPPLY NETWORK
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.08] tracking-[-0.025em]">
                  We deliver materials{" "}
                  <span className="text-[#35C6B3]">
                    across all seven Emirates
                  </span>
                </h2>
                <p className="text-sm sm:text-[15px] text-[#BDD3D0] max-w-md leading-relaxed">
                  Direct site, warehouse, and workshop dispatch coordinated from
                  our Deira, Dubai trading hub.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setQuoteOpen(true)}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-[#042B29] hover:bg-[#35C6B3] transition-colors cursor-pointer"
                  >
                    Request Site Delivery
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Right 3 Checkmark Steps + 7 Emirates Pills */}
              <div className="lg:col-span-6 lg:border-l lg:border-white/15 lg:pl-10 space-y-6">
                <div className="divide-y divide-white/12">
                  {[
                    {
                      title: "Fast Quotation",
                      desc: "Send your BOQ or item list for rapid commercial pricing",
                    },
                    {
                      title: "Consolidated Dispatch",
                      desc: "Combine hardware, MEP, safety, tools & protection in one shipment",
                    },
                    {
                      title: "Scheduled Delivery",
                      desc: "Coordinated logistics matched to your project site timelines",
                    },
                  ].map((row) => (
                    <div
                      key={row.title}
                      className="flex items-start gap-3.5 py-4 first:pt-0"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#35C6B3]/50 text-[#35C6B3]">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          {row.title}
                        </h3>
                        <p className="text-xs text-[#A8C4C0] mt-0.5">
                          {row.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 7 Emirates Pills */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {UAE_EMIRATES.map((emirate) => (
                    <span
                      key={emirate}
                      className="rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#D5E7E4]"
                    >
                      {emirate}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          9. INDUSTRIES & SERVICES — Stacked White Cards + Architectural Visual
      ====================================================================== */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#647B78] mb-2.5">
              SECTORS &amp; CAPABILITIES
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0D1B1A]">
              Complete Project Supply{" "}
              <span className="text-[#0B7A6E]">in Dubai &amp; UAE</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Stacked Editorial Info Cards */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              <div className="rounded-2xl border border-[#E5EEEC] bg-white p-5 sm:p-7 shadow-[0_4px_20px_rgba(4,43,41,0.04)]">
                <div className="flex flex-col sm:flex-row sm:items-start gap-3.5 sm:gap-4">
                  <div className="flex items-center gap-3 sm:block">
                    <span className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full bg-[#0B7A6E]/10 text-[#0B7A6E]">
                      <Wrench className="h-5 w-5" />
                    </span>
                    <h3 className="text-base sm:hidden font-extrabold text-[#0D1B1A]">
                      Our Value-Added Supply Services
                    </h3>
                  </div>
                  <div className="space-y-3 flex-1">
                    <h3 className="hidden sm:block text-lg font-extrabold text-[#0D1B1A]">
                      Our Value-Added Supply Services
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                      {SERVICES_LIST.map((srv) => (
                        <div key={srv.id} className="text-xs sm:text-[13px]">
                          <span className="font-bold text-[#042B29]">
                            {srv.title}:
                          </span>{" "}
                          <span className="text-[#556B68]">
                            {srv.description.split(".")[0]}.
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5EEEC] bg-white p-5 sm:p-7 shadow-[0_4px_20px_rgba(4,43,41,0.04)]">
                <div className="flex flex-col sm:flex-row sm:items-start gap-3.5 sm:gap-4">
                  <div className="flex items-center gap-3 sm:block">
                    <span className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full bg-[#042B29]/8 text-[#042B29]">
                      <Building2 className="h-5 w-5" />
                    </span>
                    <h3 className="text-base sm:hidden font-extrabold text-[#0D1B1A]">
                      11+ Industries We Support
                    </h3>
                  </div>
                  <div className="space-y-3 flex-1">
                    <h3 className="hidden sm:block text-lg font-extrabold text-[#0D1B1A]">
                      11+ Industries We Support
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      {interleaveByLength(INDUSTRIES_LIST, (i) => i.title).map(
                        (ind) => (
                          <span
                            key={ind.id}
                            className="inline-flex items-center rounded-full border border-[#DCE7E5] bg-[#F7FAFA] px-2.5 py-1 sm:px-3 text-[11px] sm:text-xs font-semibold text-[#1D3331] whitespace-nowrap"
                          >
                            {ind.title}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Framed Architectural Photo */}
            <div className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-[#E5EEEC] bg-[#EEF4F3] min-h-[280px] shadow-[0_6px_24px_rgba(4,43,41,0.05)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.about_image_url}
                alt="Modern Commercial Construction in Dubai Supplied by JAS Middle East"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#042B29]/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-xl bg-[#042B29]/90 px-4 py-3 text-white backdrop-blur-md">
                <div>
                  <p className="text-xs font-bold text-[#35C6B3]">
                    One-Stop UAE Procurement
                  </p>
                  <p className="text-[11px] text-[#C8DEDA]">
                    Contractors • MEP • Fit-Out • Facility Management
                  </p>
                </div>
                <Link
                  href="/about"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#042B29] hover:bg-[#35C6B3] transition-colors"
                  aria-label="Learn more about JAS Middle East"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          10. OUR BRAND PORTFOLIO — Interactive Swiss Architectural Brand Wall
      ====================================================================== */}
      <section className="bg-[#F5F8F7] border-y border-[#E2ECEA] py-16 sm:py-20 lg:py-24">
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
                  className={`shrink-0 rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#042B29] text-white"
                      : "border border-[#DCE6E4] bg-white text-[#354B49] hover:border-[#0B7A6E] hover:text-[#0B7A6E]"
                  }`}
                >
                  {group.label}
                </button>
              );
            })}
          </div>

          {/* Swiss Hairline Grid Brand Wall */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 border-t border-l border-[#DCE6E4] bg-white rounded-2xl overflow-hidden shadow-[0_6px_24px_rgba(4,43,41,0.04)]">
            {visibleBrands.map((brand) => (
              <Link
                key={brand.id}
                href="/partners"
                className="group flex flex-col items-center justify-center gap-2 border-r border-b border-[#E6EEEC] p-6 sm:p-7 text-center hover:bg-[#F4FAF9] transition-colors"
              >
                <div className="flex h-10 items-center justify-center transition-transform duration-200 group-hover:scale-105">
                  <FeaturedBrandMark brand={brand} />
                </div>
                <span className="text-[10.5px] font-medium text-[#6B807D]">
                  {brand.category_group}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          11. PROCUREMENT FAQ — Sticky Sidebar + Numbered Accordion Cards
      ====================================================================== */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Sticky Intro & Direct Desk Card */}
            <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#647B78] mb-2.5">
                  PROCUREMENT FAQ
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0D1B1A]">
                  Common questions{" "}
                  <span className="text-[#0B7A6E]">answered.</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#526765]">
                  Everything contractors, procurement engineers, and facility
                  managers need to know about sourcing with JAS Middle East.
                </p>
              </div>

              <div className="rounded-2xl bg-[#042B29] p-6 text-white space-y-4">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#35C6B3]">
                  Have a Project BOQ?
                </p>
                <p className="text-sm text-[#C6DCD9] leading-relaxed">
                  Speak directly with our Dubai commercial team for pricing,
                  stock checks, or approved brand alternatives.
                </p>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setQuoteOpen(true)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#35C6B3] px-4 text-xs font-bold text-[#042B29] hover:bg-white transition-colors cursor-pointer"
                  >
                    Send BOQ / Enquiry
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/25 px-3.5 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#35C6B3]" />
                    {settings.phone}
                  </a>
                </div>
              </div>
            </div>

            {/* Right Numbered Accordion Stack */}
            <div className="lg:col-span-8 space-y-3">
              {HOME_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.question}
                    className={`rounded-2xl border transition-all ${
                      isOpen
                        ? "border-[#0B7A6E]/45 bg-[#F8FCFB] shadow-[0_6px_22px_rgba(4,43,41,0.05)]"
                        : "border-[#E4EEEC] bg-white hover:border-[#C5D8D5]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer"
                      aria-expanded={isOpen}
                    >
                      <div className="flex items-start gap-3.5">
                        <span className="mt-0.5 text-xs font-extrabold tracking-wider text-[#0B7A6E]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="text-sm sm:text-[15.5px] font-bold text-[#0D1B1A]">
                          {faq.question}
                        </span>
                      </div>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                          isOpen
                            ? "bg-[#042B29] text-[#35C6B3]"
                            : "bg-[#F0F6F5] text-[#042B29]"
                        }`}
                      >
                        {isOpen ? (
                          <Minus className="h-3.5 w-3.5" />
                        ) : (
                          <Plus className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pl-12 sm:pl-14">
                        <p className="text-sm leading-relaxed text-[#4C605E]">
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          12. GET IN TOUCH — Architectural Split Band with Dubai Skyline
      ====================================================================== */}
      <section className="bg-[#F4F7F6] border-t border-[#E2ECEA] overflow-hidden">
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

              {/* Crisp 2x2 Architectural Contact Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-[#DCE6E4]">
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="group flex items-start gap-3.5 py-5 sm:pr-6 border-b border-[#DCE6E4]"
                >
                  <Phone className="h-4 w-4 text-[#0B7A6E] mt-1 shrink-0" />
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#647B78]">
                      Phone / WhatsApp
                    </span>
                    <span className="mt-0.5 block text-base font-extrabold text-[#0D1B1A] group-hover:text-[#0B7A6E] transition-colors">
                      {settings.phone}
                    </span>
                  </div>
                </a>

                <a
                  href={`mailto:${settings.email}`}
                  className="group flex items-start gap-3.5 py-5 sm:pl-6 sm:border-l border-b border-[#DCE6E4]"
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

                <div className="flex items-start gap-3.5 py-5 sm:pr-6 border-b border-[#DCE6E4]">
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
