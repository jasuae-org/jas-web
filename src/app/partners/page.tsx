import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Award } from "lucide-react";
import { getBrands } from "@/lib/cms-store";
import { FeaturedBrandMark } from "@/components/home/BrandWordmarks";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Brand Portfolio & Global Partners | 50+ Brands in UAE",
  description:
    "Explore globally recognized construction, electrical, power tool, safety, plumbing, paint, and industrial brands sourced by JAS Middle East in Dubai, UAE including ABB, Schneider Electric, Bosch, Makita, DeWalt, Hilti, Sika, 3M, Grohe, and Jotun.",
  alternates: { canonical: "/partners" },
};

export default async function PartnersPage() {
  const brands = await getBrands();
  const featured = brands.filter((b) => b.is_featured);

  const groups = brands.reduce<Record<string, typeof brands>>((acc, brand) => {
    const g = brand.category_group || "General";
    if (!acc[g]) acc[g] = [];
    acc[g].push(brand);
    return acc;
  }, {});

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
          {/* Featured Spotlight */}
          <div className="rounded-2xl border border-[#E4EEEC] bg-white p-6 sm:p-8 shadow-[0_6px_24px_rgba(4,43,41,0.04)]">
            <div className="flex items-center gap-2 mb-6">
              <Award className="h-5 w-5 text-[#0B7A6E]" />
              <h2 className="text-lg font-extrabold text-[#0D1B1A]">
                Featured Global Brands
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {featured.map((brand) => (
                <div
                  key={brand.id}
                  className="flex flex-col items-center justify-center rounded-xl border border-[#E6EEED] bg-[#F8FAFA] p-5 text-center"
                >
                  <FeaturedBrandMark brand={brand} />
                  <span className="mt-2 text-[11px] font-medium text-[#607673]">
                    {brand.category_group}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* All Brands Grouped by Sector */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.entries(groups).map(([groupName, groupBrands]) => (
              <div
                key={groupName}
                className="rounded-2xl border border-[#E4EEEC] bg-white p-6 shadow-[0_4px_16px_rgba(4,43,41,0.03)]"
              >
                <span className="mb-3 block h-[2px] w-6 rounded-full bg-[#35C6B3]" />
                <h3 className="text-sm font-extrabold uppercase tracking-[0.12em] text-[#0B7A6E] mb-4">
                  {groupName}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {groupBrands.map((b) => (
                    <span
                      key={b.id}
                      className="rounded-full border border-[#D8E4E2] bg-[#F8FAFA] px-3.5 py-1.5 text-xs font-bold text-[#042B29]"
                    >
                      {b.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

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
