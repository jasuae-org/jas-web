import { NextRequest, NextResponse } from "next/server";
import {
  extractCloudinaryPublicId,
  getCloudinary,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";
import { requireAdminApiAuth } from "@/lib/admin-auth";

export const runtime = "nodejs";

/**
 * Generates a short-lived Cloudinary upload signature so the admin browser
 * can upload hero videos directly to Cloudinary (bypassing serverless body limits).
 */
export async function POST(request: NextRequest) {
  const unauth = await requireAdminApiAuth();
  if (unauth) return unauth;

  try {
    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        {
          error:
            "Cloudinary is not configured. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.local and restart the server.",
        },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const folder =
      (typeof body.folder === "string" && body.folder.trim()) ||
      `${process.env.CLOUDINARY_UPLOAD_FOLDER || "jas-middle-east"}/videos`;

    const timestamp = Math.round(Date.now() / 1000);
    const cloudinary = getCloudinary();
    const apiSecret = process.env.CLOUDINARY_API_SECRET!;

    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder },
      apiSecret
    );

    return NextResponse.json({
      signature,
      timestamp,
      folder,
      cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!,
      apiKey: process.env.CLOUDINARY_API_KEY!,
    });
  } catch (error) {
    console.error("Cloudinary video signature error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to prepare Cloudinary video upload",
      },
      { status: 500 }
    );
  }
}

/**
 * Deletes an old or removed Cloudinary video asset to keep storage tidy.
 */
export async function DELETE(request: NextRequest) {
  const unauth = await requireAdminApiAuth();
  if (unauth) return unauth;

  try {
    if (!isCloudinaryConfigured()) {
      return NextResponse.json({ deleted: false });
    }
    const body = await request.json().catch(() => ({}));
    const publicId =
      body.public_id || extractCloudinaryPublicId(String(body.url || ""));
    if (!publicId) {
      return NextResponse.json({ deleted: false });
    }

    const cloudinary = getCloudinary();
    await cloudinary.uploader.destroy(publicId, { resource_type: "video" });
    return NextResponse.json({ deleted: true, public_id: publicId });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to delete video",
      },
      { status: 400 }
    );
  }
}
