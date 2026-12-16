import { NextRequest, NextResponse } from "next/server";
import {
  createBrand,
  deleteBrand,
  getBrands,
  updateBrand,
} from "@/lib/cms-store";
import { requireAdminApiAuth } from "@/lib/admin-auth";

export async function GET() {
  const brands = await getBrands();
  return NextResponse.json(brands);
}

export async function POST(request: NextRequest) {
  const unauth = await requireAdminApiAuth();
  if (unauth) return unauth;

  try {
    const body = await request.json();
    const slug =
      body.slug ||
      String(body.name || "brand")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const created = await createBrand({
      name: body.name,
      slug,
      category_group: body.category_group || "General",
      logo_url: body.logo_url || null,
      accent_color: body.accent_color || "#064E46",
      is_featured: Boolean(body.is_featured),
      sort_order: Number(body.sort_order ?? 99),
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to create brand",
      },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const unauth = await requireAdminApiAuth();
  if (unauth) return unauth;

  try {
    const body = await request.json();
    const { id, ...patch } = body;
    if (!id) {
      return NextResponse.json(
        { error: "Brand id is required" },
        { status: 400 }
      );
    }
    const updated = await updateBrand(id, patch);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to update brand",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const unauth = await requireAdminApiAuth();
  if (unauth) return unauth;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "Brand id is required" },
        { status: 400 }
      );
    }
    await deleteBrand(id);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to delete brand",
      },
      { status: 400 }
    );
  }
}
