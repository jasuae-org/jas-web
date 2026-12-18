import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Layers,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { getProductBySlugs, getSiteSettings } from "@/lib/cms-store";
import { Card } from "@/components/ui/Primitives";
import { ProductEnquiryForm } from "@/components/products/ProductEnquiryForm";
import { ProductGallery } from "@/components/products/ProductGallery";
import { RelatedProductsRail } from "@/components/products/RelatedProductsRail";

export const dynamic = "force-dynamic";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.jasmeuae.com";

function buildAutoSeo(
  productName: string,
  categoryName: string,
  shortDescription?: string,
  description?: string,
  seoTitle?: string,
  seoDescription?: string
) {
  const title =
    seoTitle?.trim() ||
    `${productName} | ${categoryName} Supplier in Dubai, UAE | JAS Middle East`;

  const rawDesc =
    seoDescription?.trim() ||
    shortDescription?.trim() ||
    description?.trim() ||
    `Order ${productName} in Dubai and across the UAE from JAS Middle East. Part of our ${categoryName} supply range for contractors, fit-out, MEP, and industrial projects.`;

  const metaDescription =
    rawDesc.length > 160 ? `${rawDesc.slice(0, 157).trimEnd()}...` : rawDesc;

  return { title, description: metaDescription };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; productSlug: string }>;
}): Promise<Metadata> {
  const { slug, productSlug } = await params;
  const result = await getProductBySlugs(slug, productSlug);
  if (!result) return { title: "Product Not Found | JAS Middle East" };

  const { category, product } = result;
  const imageUrl = product.image_url || category.image_url;
  const { title, description } = buildAutoSeo(
    product.name,
    category.name,
    product.short_description,
    product.description,
    product.seo_title,
    product.seo_description
  );

  const canonical = `/products/${category.slug}/${product.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${canonical}`,
      type: "website",
      images: imageUrl ? [{ url: imageUrl, alt: product.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string; productSlug: string }>;
}) {
  const { slug, productSlug } = await params;
  const [result, settings] = await Promise.all([
    getProductBySlugs(slug, productSlug),
    getSiteSettings(),
  ]);

  if (!result) notFound();

  const { category, product, relatedProducts } = result;
  const heroImage = product.image_url || category.image_url;
  const applications =
    product.applications && product.applications.length > 0
      ? product.applications
      : category.applications || [];
  const brands =
    product.brands && product.brands.length > 0
      ? product.brands
      : category.brands || [];

  const summaryText =
    product.short_description ||
    `High-grade ${product.name} supplied by JAS Middle East across Dubai and all seven UAE Emirates for construction, fit-out, MEP, and industrial projects.`;

  const overviewText =
    product.description ||
    `JAS Middle East Building & Construction Materials Trading LLC supplies ${product.name} under our ${category.name} division. Sourced from reliable manufacturers and global brands, we support bulk project orders, ongoing site requirements, and rapid delivery across Dubai, Abu Dhabi, Sharjah, and the wider UAE.`;

  const displaySpecs =
    product.specifications && product.specifications.length > 0
      ? product.specifications
      : [
          { label: "Product Name", value: product.name },
          { label: "Category", value: category.name },
          ...(brands.length > 0
            ? [{ label: "Available Brands", value: brands.join(", ") }]
            : []),
          {
            label: "Supply Coverage",
            value: "Dubai, Abu Dhabi, Sharjah & All UAE Emirates",
          },
          {
            label: "Order Type",
            value: "Bulk / BOQ Project Supply & Direct Trade Orders",
          },
        ];

  const canonicalUrl = `${SITE_URL}/products/${category.slug}/${product.slug}`;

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
      {
        "@type": "ListItem",
        position: 4,
        name: product.name,
        item: canonicalUrl,
      },
    ],
  };

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: summaryText,
    image: heroImage.startsWith("http") ? heroImage : `${SITE_URL}${heroImage}`,
    category: category.name,
    brand:
      brands.length > 0
        ? { "@type": "Brand", name: brands[0] }
        : { "@type": "Brand", name: "JAS Middle East" },
    offers: {
      "@type": "Offer",
      url: canonicalUrl,
      availability: "https://schema.org/InStock",
      areaServed: {
        "@type": "Country",
        name: "United Arab Emirates",
      },
      seller: {
        "@type": "Organization",
        name: settings.company_name,
      },
    },
  };

  return (
    <div className="bg-[#F5F7F8] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* Top Breadcrumb Bar */}
      <div className="border-b border-[#E5ECEB] bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#5E7471]"
          >
            <Link href="/" className="hover:text-[#0B7A6E] transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#9BB0AD]" />
            <Link
              href="/products"
              className="hover:text-[#0B7A6E] transition-colors"
            >
              Products
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#9BB0AD]" />
            <Link
              href={`/products/${category.slug}`}
              className="hover:text-[#0B7A6E] transition-colors"
            >
              {category.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#9BB0AD]" />
            <span className="text-[#0D1B1A] font-semibold">{product.name}</span>
          </nav>

          <Link
            href={`/products/${category.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B7A6E] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All {category.short_name || category.name}
          </Link>
        </div>
      </div>

      {/* E-Commerce PDP Hero: Left Image | Right Info + Enquiry CTA */}
      <section className="bg-white border-b border-[#E5ECEB]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* LEFT: Product Image / Gallery */}
            <div className="lg:col-span-6 lg:sticky lg:top-24">
              <ProductGallery
                mainImage={heroImage}
                galleryUrls={product.gallery_urls}
                alt={product.name}
              />
            </div>

            {/* RIGHT: Short Description, Brands, Trust Badges & Enquiry Actions */}
            <div className="lg:col-span-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/products/${category.slug}`}
                  className="inline-flex items-center rounded-full bg-[#0B7A6E]/10 border border-[#0B7A6E]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#065A51] hover:bg-[#0B7A6E]/15 transition-colors"
                >
                  {category.name}
                </Link>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Available for UAE Supply
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0D1B1A] leading-[1.15]">
                {product.name}
              </h1>

              <p className="text-[15px] leading-relaxed text-[#4C605E]">
                {summaryText}
              </p>

              {/* Quick Features Preview (if available) */}
              {product.features && product.features.length > 0 && (
                <ul className="space-y-2 pt-1">
                  {product.features.slice(0, 4).map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-[#1E3331]"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#0B7A6E] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Brands strip */}
              {brands.length > 0 && (
                <div className="pt-2 border-t border-[#EDF2F1]">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[#647B78] mb-2">
                    Available Brands
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {brands.map((brand) => (
                      <span
                        key={brand}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6E4] bg-[#F8FAFA] px-3 py-1 text-xs font-bold text-[#042B29]"
                      >
                        <Award className="h-3.5 w-3.5 text-[#0B7A6E]" />
                        {brand}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Inline UAE B2B Bulk & Email Enquiry Form */}
              <ProductEnquiryForm
                productName={product.name}
                categoryName={category.name}
                salesEmail={settings.email}
                salesPhone={settings.phone}
              />

              {/* Commercial Trust Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="flex items-center gap-3 rounded-xl border border-[#EDF2F1] bg-white px-3.5 py-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0B7A6E]/10 text-[#0B7A6E]">
                    <Truck className="h-4 w-4" />
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-[#0D1B1A]">
                      UAE-Wide Delivery
                    </p>
                    <p className="text-[11px] text-[#5B706D]">
                      Dubai, Abu Dhabi, Sharjah &amp; all Emirates
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-[#EDF2F1] bg-white px-3.5 py-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0B7A6E]/10 text-[#0B7A6E]">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-[#0D1B1A]">
                      Bulk &amp; BOQ Supply
                    </p>
                    <p className="text-[11px] text-[#5B706D]">
                      Competitive contractor &amp; project pricing
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BELOW THE FOLD: Detailed Specifications, Overview, Features & Applications */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Technical Specifications */}
          <Card className="lg:col-span-7 p-6 sm:p-8 rounded-2xl">
            <div className="flex items-center gap-2.5 mb-5">
              <ClipboardList className="h-5 w-5 text-[#0B7A6E]" />
              <h2 className="text-xl font-extrabold text-[#0D1B1A]">
                Detailed Specifications
              </h2>
            </div>
            <div className="overflow-hidden rounded-xl border border-[#E2EAE9]">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-[#E8F0EE]">
                  {displaySpecs.map((spec, idx) => (
                    <tr
                      key={idx}
                      className={idx % 2 === 0 ? "bg-[#F8FAFA]" : "bg-white"}
                    >
                      <th className="w-2/5 px-4 py-3.5 font-semibold text-[#0D1B1A]">
                        {spec.label}
                      </th>
                      <td className="px-4 py-3.5 text-[#3A524F]">
                        {spec.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Product Overview */}
          <Card className="lg:col-span-5 p-6 sm:p-8 rounded-2xl flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <Layers className="h-5 w-5 text-[#0B7A6E]" />
                <h2 className="text-xl font-extrabold text-[#0D1B1A]">
                  Product Overview
                </h2>
              </div>
              <div className="space-y-3 text-sm leading-relaxed text-[#3A524F] whitespace-pre-line">
                {overviewText}
              </div>
            </div>

            {applications.length > 0 && (
              <div className="pt-5 border-t border-[#EDF2F1]">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#647B78] mb-3">
                  Recommended Applications
                </h3>
                <div className="flex flex-wrap gap-2">
                  {applications.map((app) => (
                    <span
                      key={app}
                      className="rounded-full border border-[#0B7A6E]/25 bg-[#0B7A6E]/8 px-3.5 py-1 text-xs font-semibold text-[#065A51]"
                    >
                      {app}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Full Key Features Section (when present) */}
        {product.features && product.features.length > 0 && (
          <Card className="p-6 sm:p-8 rounded-2xl">
            <div className="flex items-center gap-2.5 mb-5">
              <Sparkles className="h-5 w-5 text-[#0B7A6E]" />
              <h2 className="text-xl font-extrabold text-[#0D1B1A]">
                Key Features &amp; Benefits
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {product.features.map((feat, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl border border-[#E8F0EE] bg-[#F8FAFA] px-4 py-3 text-sm font-medium text-[#1A302E]"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#0B7A6E] shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Related Products in the Same Category */}
        {relatedProducts.length > 0 && (
          <RelatedProductsRail
            categorySlug={category.slug}
            categoryLabel={category.short_name || category.name}
            fallbackImage={category.image_url}
            products={relatedProducts}
          />
        )}
      </section>
    </div>
  );
}
