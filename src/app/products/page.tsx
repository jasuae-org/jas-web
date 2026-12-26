import type { Metadata } from "next";
import {
  getAllProducts,
  getBrands,
  getProductCategories,
} from "@/lib/cms-store";
import { ProductsCatalogClient } from "@/components/products/ProductsCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Product Categories | 19+ Construction & Industrial Supply Divisions",
  description:
    "Browse all 19 product categories supplied by JAS Middle East in Dubai, UAE: Hardware, Building Materials, Electrical, PP Floor Protection, Sanitary & Plumbing, Power Tools, Safety PPE, Fasteners, Steel, Aluminium, Paints, Cleaning, and Consumables.",
  alternates: { canonical: "/products" },
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; brand?: string }>;
}) {
  const [categories, brands, products, params] = await Promise.all([
    getProductCategories(),
    getBrands(),
    getAllProducts(),
    searchParams,
  ]);

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#042B29] bg-dark-stripes text-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9ED9D1] mb-3">
            COMPLETE PRODUCT PORTFOLIO
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.08]">
            Our Product &amp; Service{" "}
            <span className="text-[#35C6B3]">Categories</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#C2D7D4] leading-relaxed">
            Explore {categories.length} comprehensive construction, MEP,
            hardware, safety, protection, and industrial supply divisions ready
            for UAE-wide project delivery.
          </p>
        </div>
      </section>

      <section className="bg-gradient-to-b from-[#EFF6F5] to-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <ProductsCatalogClient
            initialCategories={categories}
            initialBrands={brands}
            initialProducts={products}
            initialQuery={params.q || ""}
            initialBrand={params.brand || ""}
          />
        </div>
      </section>
    </div>
  );
}
