import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getBrands } from "@/lib/cms-store";
import { BrandsDirectoryClient } from "@/components/partners/BrandsDirectoryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Brand Portfolio & Global Partners | 50+ Brands in UAE",
  description:
    "Explore globally recognized construction, electrical, power tool, safety, plumbing, paint, and industrial brands sourced by JAS Middle East in Dubai, UAE including ABB, Schneider Electric, Bosch, Makita, DeWalt, Hilti, Sika, 3M, Grohe, and Jotun.",
  alternates: { canonical: "/partners" },
};

export default async function PartnersPage() {
  const brands = await getBrands();

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#042B29] bg-dark-stripes text-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9ED9D1] mb-3">
            OUR BRAND PORTFOLIO
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.08]">
            Recognised Names.{" "}
            <span className="text-[#35C6B3]">Reliable Supply.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#C2D7D4] leading-relaxed">
            Depending on product category and availability, we source products
            from {brands.length}+ internationally recognized manufacturers
            commonly represented across the UAE construction and industrial
            market.
          </p>
        </div>
      </section>

      <section className="bg-gradient-to-b from-[#EFF6F5] to-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8 space-y-12">
          <BrandsDirectoryClient initialBrands={brands} />

          {/* Dark Rounded CTA */}
          <div className="rounded-[28px] bg-[#042B29] bg-dark-stripes px-6 py-10 sm:px-12 sm:py-12 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Looking for a specific brand or{" "}
                <span className="text-[#35C6B3]">approved equivalent?</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#BDD3D0]">
                Brand availability may vary according to product, specification,
                stock and project requirement. Our sourcing specialists can
                quote requested brands or technical alternatives.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-[#042B29] hover:bg-[#35C6B3] transition-colors"
            >
              Send Brand Enquiry <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
