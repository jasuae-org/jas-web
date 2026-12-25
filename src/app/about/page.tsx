import type { Metadata } from "next";
import { Check, Eye, Target } from "lucide-react";
import { getSiteSettings } from "@/lib/cms-store";
import { INDUSTRIES_LIST } from "@/data/seed";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About JAS Middle East | Construction & Industrial Supply Partner UAE",
  description:
    "Learn about JAS Middle East Building & Construction Materials Trading LLC in Dubai, UAE — our company profile, vision, mission, product philosophy, and 11+ industries served.",
  alternates: { canonical: "/about" },
};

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
      <section className="bg-[#F4F8F7] border-y border-[#E2ECEA] py-16 sm:py-20">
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

      {/* Industries We Serve */}
      <section className="py-16 sm:py-20 lg:py-24 bg-white">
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
                className="rounded-2xl border border-[#E4EEEC] bg-[#FAFDFC] p-5 shadow-[0_4px_16px_rgba(4,43,41,0.03)]"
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
        </div>
      </section>
    </div>
  );
}
