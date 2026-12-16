import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Check,
  Compass,
  Eye,
  Package,
  Repeat,
  Search,
  Target,
  Truck,
} from "lucide-react";
import { getSiteSettings } from "@/lib/cms-store";
import {
  CUSTOMER_TYPES,
  INDUSTRIES_LIST,
  SERVICES_LIST,
  UAE_EMIRATES,
  WHY_CHOOSE_FULL,
} from "@/data/seed";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About JAS Middle East | Construction & Industrial Supply Partner UAE",
  description:
    "Learn about JAS Middle East Building & Construction Materials Trading LLC in Dubai, UAE — our vision, mission, core values, product philosophy, services, and 11+ industries served.",
  alternates: { canonical: "/about" },
};

function ServiceIcon({ name }: { name: string }) {
  const cls = "h-5 w-5 text-[#35C6B3]";
  switch (name) {
    case "building":
      return <Building2 className={cls} />;
    case "package":
      return <Package className={cls} />;
    case "repeat":
      return <Repeat className={cls} />;
    case "truck":
      return <Truck className={cls} />;
    case "compass":
      return <Compass className={cls} />;
    default:
      return <Search className={cls} />;
  }
}

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <div className="bg-white">
      {/* Editorial Top Header */}
      <section className="bg-[#042B29] bg-dark-stripes text-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9ED9D1]">
              ABOUT JAS MIDDLE EAST
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.08]">
              Your Complete Construction &amp; Industrial{" "}
              <span className="text-[#35C6B3]">Supply Partner in the UAE.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#C4D8D5] leading-relaxed">
              {settings.company_name} — {settings.company_subtitle}. Hardware •
              Building Materials • Electrical • Plumbing • Tools • Safety •
              Floor Protection • Fasteners • Packing • Industrial Products.
            </p>
          </div>
        </div>
      </section>

      {/* Who We Are + Product Philosophy Split */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#647B78] mb-3">
                  WHO WE ARE
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0D1B1A]">
                  The Right Products, Dependable Supply &amp;{" "}
                  <span className="text-[#0B7A6E]">Timely Service.</span>
                </h2>
              </div>
              <div className="space-y-4 text-[15px] leading-[1.78] text-[#4C605E]">
                {settings.about_full_paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="overflow-hidden rounded-2xl border border-[#E4EEEC] shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.about_image_url}
                  alt="JAS Middle East Dubai Commercial Architecture"
                  className="h-60 w-full object-cover"
                />
              </div>

              <div className="rounded-2xl border border-[#E4EEEC] bg-[#F6FAFA] p-6 sm:p-7">
                <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B7A6E] mb-4">
                  OUR PRODUCT PHILOSOPHY
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {settings.product_philosophy.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2.5 text-xs font-semibold text-[#1A302E]"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#042B29] text-[#35C6B3]">
                        <Check className="h-3 w-3 stroke-[2.6]" />
                      </span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="bg-gradient-to-b from-[#EFF6F5] to-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#E4EEEC] bg-white p-7 sm:p-9 shadow-[0_6px_24px_rgba(4,43,41,0.04)]">
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B7A6E]/10 text-[#0B7A6E]">
                <Eye className="h-6 w-6" />
              </div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#647B78] mb-1.5">
                OUR VISION
              </span>
              <h2 className="text-2xl font-extrabold text-[#0D1B1A] mb-3">
                Preferred One-Stop UAE Supplier
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#4C605E]">
                {settings.vision_text}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4EEEC] bg-white p-7 sm:p-9 shadow-[0_6px_24px_rgba(4,43,41,0.04)]">
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#042B29] text-[#35C6B3]">
                <Target className="h-6 w-6" />
              </div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#647B78] mb-1.5">
                OUR MISSION
              </span>
              <h2 className="text-2xl font-extrabold text-[#0D1B1A] mb-3">
                Reliable Supply &amp; Responsive Service
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#4C605E]">
                {settings.mission_text}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values — Editorial Split + Hairline Grid */}
      <section className="py-16 sm:py-20 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#647B78] mb-3">
                OUR CORE VALUES
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0D1B1A]">
                Principles that guide{" "}
                <span className="text-[#0B7A6E]">every delivery.</span>
              </h2>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
              {settings.core_values.map((val) => (
                <div
                  key={val.title}
                  className="flex items-start gap-4 pb-6 border-b border-[#E6EEEC]"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#042B29] text-[#35C6B3]">
                    <Check className="h-4 w-4 stroke-[2.6]" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[#0D1B1A]">
                      {val.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#526765]">
                      {val.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Our Services — Dark Full-Width Band */}
      <section className="bg-[#042B29] bg-dark-stripes text-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9ED9D1] mb-2.5">
              OUR SERVICES
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-[-0.03em]">
              End-to-End Procurement &amp;{" "}
              <span className="text-[#35C6B3]">Project Supply Support.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES_LIST.map((srv) => (
              <div
                key={srv.id}
                className="rounded-2xl border border-white/12 bg-white/[0.04] p-6 backdrop-blur-xs hover:bg-white/[0.08] transition-colors"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#35C6B3]/15">
                  <ServiceIcon name={srv.icon} />
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  {srv.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#BCD2CF]">
                  {srv.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industries & Customers */}
      <section className="py-16 sm:py-20 lg:py-24 bg-gradient-to-b from-[#EFF6F5] to-white">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#647B78] mb-2.5">
              INDUSTRIES WE SERVE
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0D1B1A]">
              Supporting Every Sector{" "}
              <span className="text-[#0B7A6E]">Across the UAE.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {INDUSTRIES_LIST.map((ind) => (
              <div
                key={ind.id}
                className="rounded-2xl border border-[#E4EEEC] bg-white p-5 shadow-[0_4px_16px_rgba(4,43,41,0.03)]"
              >
                <span className="mb-3 block h-[2px] w-5 rounded-full bg-[#35C6B3]" />
                <h3 className="text-sm font-bold text-[#0D1B1A] mb-1.5">
                  {ind.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#526765]">
                  {ind.description}
                </p>
              </div>
            ))}
          </div>

          {/* Customers & Why Choose */}
          <div className="mt-10 rounded-2xl border border-[#E2ECEA] bg-white p-6 sm:p-8">
            <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B7A6E] mb-4">
              OUR CUSTOMERS
            </span>
            <div className="flex flex-wrap gap-2">
              {CUSTOMER_TYPES.map((cust) => (
                <span
                  key={cust}
                  className="rounded-full border border-[#D4E0DE] bg-[#F7FAFA] px-4 py-1.5 text-xs font-semibold text-[#042B29]"
                >
                  {cust}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {WHY_CHOOSE_FULL.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E4EEEC] bg-white p-6"
              >
                <h3 className="text-base font-bold text-[#0D1B1A] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#526765]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Rounded CTA Container */}
      <section className="bg-white pb-16 sm:pb-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="rounded-[28px] bg-[#042B29] bg-dark-stripes px-6 py-10 sm:px-12 sm:py-14 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-2xl">
            <div className="space-y-3 max-w-2xl">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9ED9D1]">
                CONSOLIDATED UAE PROCUREMENT
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.025em]">
                Ready to simplify your{" "}
                <span className="text-[#35C6B3]">project supply chain?</span>
              </h2>
              <div className="flex flex-wrap gap-2 pt-1">
                {UAE_EMIRATES.map((em) => (
                  <span
                    key={em}
                    className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[11px] font-medium text-[#D1E3E0]"
                  >
                    {em}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/products"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-[#042B29] hover:bg-[#35C6B3] transition-colors"
              >
                Explore Products <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/30 px-6 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Contact Sales
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
