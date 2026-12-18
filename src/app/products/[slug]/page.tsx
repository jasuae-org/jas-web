import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Layers,
  Phone,
} from "lucide-react";
import {
  getProductCategories,
  getProductCategoryBySlug,
  getProductsForCategory,
  getSiteSettings,
} from "@/lib/cms-store";
import { Badge, Card } from "@/components/ui/Primitives";
import { CategoryQuoteButton } from "@/components/products/CategoryQuoteButton";

export const dynamic = "force-dynamic";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.jasmeuae.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getProductCategoryBySlug(slug);
  if (!category) return { title: "Category Not Found" };

  const title =
    category.seo_title ||
    `${category.name} Supplier in Dubai, UAE | JAS Middle East`;
  const description =
    category.seo_description ||
    `${category.description} Products include: ${category.products
      .slice(0, 8)
      .join(", ")}. Supplied across Dubai and UAE by JAS Middle East.`;

  return {
    title,
    description,
    alternates: { canonical: `/products/${category.slug}` },
    openGraph: {
      title,
      description,
      images: [{ url: category.image_url, alt: category.name }],
    },
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, allCategories, settings] = await Promise.all([
    getProductCategoryBySlug(slug),
    getProductCategories(),
    getSiteSettings(),
  ]);

  if (!category) notFound();

  const categoryProducts = await getProductsForCategory(category);

  const related = allCategories
    .filter((c) => c.id !== category.id)
    .slice(0, 3);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Products",
        item: `${SITE_URL}/products`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: category.name,
        item: `${SITE_URL}/products/${category.slug}`,
      },
    ],
  };

  return (
    <div className="bg-[#F5F7F8] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Category Hero */}
      <section className="bg-[#042B29] bg-dark-stripes text-white py-12 lg:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9ED9D1] hover:text-[#35C6B3] mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All Product Categories
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <Badge className="bg-[#35C6B3]/15 text-[#35C6B3] border-[#35C6B3]/30">
                CATEGORY {category.code}
              </Badge>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                {category.name}
              </h1>
              <p className="text-sm sm:text-base text-[#C4D8D5] leading-relaxed max-w-2xl">
                {category.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <CategoryQuoteButton
                  categoryName={category.name}
                  variant="mint"
                />
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/30 px-4 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                >
                  <Phone className="h-4 w-4 text-[#35C6B3]" />
                  Call {settings.phone}
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/15 shadow-2xl aspect-[16/10] bg-[#062426]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={category.image_url}
                  alt={category.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Details */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Products Included */}
          <div className="lg:col-span-8 space-y-6">
            <Card className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div className="flex items-center gap-2.5">
                  <Layers className="h-5 w-5 text-[#0B7A6E]" />
                  <h2 className="text-xl font-extrabold text-[#0D1B1A]">
                    Products Included ({categoryProducts.length})
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#5E7471]">
                  Select any product for specifications &amp; details
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
                {categoryProducts.map((product) => {
                  const thumb = product.image_url || category.image_url;
                  return (
                    <Link
                      key={product.slug}
                      href={`/products/${category.slug}/${product.slug}`}
                      className="group flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5 rounded-xl border border-[#E2EAE9] bg-[#F8FAFA] p-2.5 sm:p-3 hover:border-[#0B7A6E]/50 hover:bg-white hover:shadow-md transition-all"
                    >
                      <div className="aspect-[4/3] sm:aspect-auto sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-lg border border-[#E4ECEA] bg-[#EDF2F1]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={thumb}
                          alt={product.name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="min-w-0 flex-1 flex flex-col justify-between">
                        <h3 className="text-xs sm:text-sm font-bold text-[#132927] group-hover:text-[#0B7A6E] leading-snug line-clamp-2">
                          {product.name}
                        </h3>
                        {product.short_description ? (
                          <p className="mt-0.5 text-[11px] sm:text-xs text-[#5B706D] line-clamp-1">
                            {product.short_description}
                          </p>
                        ) : (
                          <span className="mt-1 inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-[#0B7A6E]">
                            View Details
                            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        )}
                      </div>
                      <ArrowRight className="hidden sm:block h-4 w-4 text-[#89A29F] group-hover:text-[#0B7A6E] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </Link>
                  );
                })}
              </div>
            </Card>

            {/* Applications (if present, e.g. Floor Protection) */}
            {category.applications && category.applications.length > 0 && (
              <Card className="p-6 sm:p-8">
                <h2 className="text-xl font-extrabold text-[#0D1B1A] mb-4">
                  Key Applications
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  {category.applications.map((app) => (
                    <span
                      key={app}
                      className="rounded-full border border-[#0B7A6E]/25 bg-[#0B7A6E]/8 px-4 py-1.5 text-xs font-semibold text-[#065A51]"
                    >
                      {app}
                    </span>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar: Brands + Direct Supply Card */}
          <div className="lg:col-span-4 space-y-6">
            {category.brands.length > 0 && (
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Award className="h-5 w-5 text-[#0B7A6E]" />
                  <h2 className="text-base font-extrabold text-[#0D1B1A]">
                    Major Brands Available in UAE
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {category.brands.map((brand) => (
                    <span
                      key={brand}
                      className="rounded-lg border border-[#D4E0DE] bg-[#F8FAFA] px-3 py-1.5 text-xs font-bold text-[#042B29]"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-[11px] text-[#647A77]">
                  Brand availability may vary according to product,
                  specification, stock and project requirement.
                </p>
              </Card>
            )}

            <Card className="p-6 bg-[#042B29] text-white border-[#042B29]">
              <h3 className="text-lg font-extrabold mb-2">
                Need Bulk or Project Pricing?
              </h3>
              <p className="text-xs leading-relaxed text-[#BFD5D2] mb-5">
                Send your BOQ or product list to our Dubai sales desk for fast
                quotations and UAE-wide delivery scheduling.
              </p>
              <CategoryQuoteButton
                categoryName={category.name}
                label="Request a Quote"
                variant="mint"
                fullWidth
              />
            </Card>
          </div>
        </div>

        {/* Related Categories */}
        <div className="mt-14">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-extrabold text-[#0D1B1A]">
              Explore Other Product Categories
            </h2>
            <Link
              href="/products"
              className="text-xs font-bold text-[#0B7A6E] inline-flex items-center gap-1 hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
            {related.map((cat) => (
              <Link
                key={cat.id}
                href={`/products/${cat.slug}`}
                className="group overflow-hidden rounded-xl border border-[#E2EAE9] bg-white shadow-xs hover:border-[#0B7A6E]/40 hover:shadow-md transition-all flex flex-col"
              >
                <div className="aspect-[4/3] sm:aspect-[16/10] overflow-hidden bg-[#EDF2F1]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-2.5 sm:p-4 flex-1 flex items-center justify-between gap-1.5 sm:gap-2">
                  <span className="text-xs sm:text-sm font-bold text-[#0D1B1A] group-hover:text-[#0B7A6E] line-clamp-2 leading-snug">
                    {cat.name}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#0B7A6E] shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
