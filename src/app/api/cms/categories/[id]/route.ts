import { NextRequest, NextResponse } from "next/server";
import {
  deleteProductCategory,
  updateProductCategory,
} from "@/lib/cms-store";
import { requireAdminApiAuth } from "@/lib/admin-auth";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const unauth = await requireAdminApiAuth();
  if (unauth) return unauth;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateProductCategory(id, body);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Update failed" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const unauth = await requireAdminApiAuth();
  if (unauth) return unauth;

  try {
    const { id } = await context.params;
    await deleteProductCategory(id);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Delete failed" },
      { status: 400 }
    );
  }
}
