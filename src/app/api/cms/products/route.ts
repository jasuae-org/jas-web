import { NextRequest, NextResponse } from "next/server";
import { createProduct, getAllProducts } from "@/lib/cms-store";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { slugify } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get("categoryId") || undefined;
  const includeInactive = searchParams.get("includeInactive") === "true";

  const products = await getAllProducts({ categoryId, includeInactive });
  return NextResponse.json(products);
}

export async function POST(request: NextRequest) {
  const unauth = await requireAdminApiAuth();
  if (unauth) return unauth;

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const categoryId = String(body.category_id || "").trim();

    if (!name || !categoryId) {
      return NextResponse.json(
        { error: "Product name and category are required" },
        { status: 400 }
      );
    }

    const slug = slugify(String(body.slug || name));
    if (!slug) {
      return NextResponse.json(
        { error: "A valid URL slug could not be generated" },
        { status: 400 }
      );
    }

    const created = await createProduct({
      category_id: categoryId,
      slug,
      name,
      short_description: String(body.short_description || "").trim(),
      description: String(body.description || "").trim(),
      image_url: String(body.image_url || "").trim(),
      gallery_urls: Array.isArray(body.gallery_urls) ? body.gallery_urls : [],
      specifications: Array.isArray(body.specifications)
        ? body.specifications
        : [],
      features: Array.isArray(body.features) ? body.features : [],
      applications: Array.isArray(body.applications) ? body.applications : [],
      brands: Array.isArray(body.brands) ? body.brands : [],
      is_active: body.is_active !== false,
      sort_order: Number(body.sort_order ?? 10),
      seo_title: String(body.seo_title || "").trim() || undefined,
      seo_description: String(body.seo_description || "").trim() || undefined,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to save product",
      },
      { status: 400 }
    );
  }
}
