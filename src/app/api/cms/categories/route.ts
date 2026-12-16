import { NextRequest, NextResponse } from "next/server";
import {
  createProductCategory,
  getProductCategories,
} from "@/lib/cms-store";
import { requireAdminApiAuth } from "@/lib/admin-auth";

export async function GET() {
  const categories = await getProductCategories();
  return NextResponse.json(categories);
}

export async function POST(request: NextRequest) {
  const unauth = await requireAdminApiAuth();
  if (unauth) return unauth;

  try {
    const body = await request.json();
    const slug =
      body.slug ||
      String(body.name || "category")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const created = await createProductCategory({
      code: body.code || "20",
      slug,
      name: body.name,
      short_name: body.short_name || body.name,
      description: body.description || "",
      products: Array.isArray(body.products) ? body.products : [],
      applications: Array.isArray(body.applications) ? body.applications : [],
      brands: Array.isArray(body.brands) ? body.brands : [],
      image_url: body.image_url || "/images/cat-building-materials.jpg",
      is_featured: Boolean(body.is_featured),
      is_hero_featured: Boolean(body.is_hero_featured),
      sort_order: Number(body.sort_order ?? 99),
      seo_title: body.seo_title || "",
      seo_description: body.seo_description || "",
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to create category",
      },
      { status: 400 }
    );
  }
}
