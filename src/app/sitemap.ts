import type { MetadataRoute } from "next";
import { getAllProducts, getProductCategories } from "@/lib/cms-store";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.jasmeuae.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([
    getProductCategories(),
    getAllProducts(),
  ]);
  const now = new Date();
  const categorySlugById = new Map(categories.map((c) => [c.id, c.slug]));

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/products`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/partners`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${SITE_URL}/products/${cat.slug}`,
    lastModified: cat.updated_at ? new Date(cat.updated_at) : now,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const productRoutes: MetadataRoute.Sitemap = products
    .filter((p) => categorySlugById.has(p.category_id))
    .map((p) => ({
      url: `${SITE_URL}/products/${categorySlugById.get(p.category_id)}/${p.slug}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : now,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
