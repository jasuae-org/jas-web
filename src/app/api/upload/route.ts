import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import {
  extractCloudinaryPublicId,
  getCloudinary,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import type { UploadResult } from "@/types/cms";

export const runtime = "nodejs";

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

    const formData = await request.formData();
    const file = formData.get("file");
    const folder =
      (formData.get("folder") as string) ||
      process.env.CLOUDINARY_UPLOAD_FOLDER ||
      "jas-middle-east";
    const originalSizeHeader = Number(formData.get("originalSize") || 0);
    const previousUrl = String(formData.get("previousUrl") || "");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const inputBuffer = Buffer.from(arrayBuffer);
    const originalSize =
      originalSizeHeader > 0 ? originalSizeHeader : inputBuffer.byteLength;

    // Server-side Sharp WebP optimization: preserves crisp visual quality while reducing file size
    const { data: webpBuffer, info } = await sharp(inputBuffer)
      .rotate()
      .resize({
        width: 1800,
        height: 1400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality: 86,
        effort: 5,
        smartSubsample: true,
      })
      .toBuffer({ resolveWithObject: true });

    const compressedSize = webpBuffer.byteLength;
    const savingsPercent =
      originalSize > 0
        ? Math.max(
            0,
            Math.round(((originalSize - compressedSize) / originalSize) * 100)
          )
        : 0;

    const cloudinary = getCloudinary();
    const base64 = `data:image/webp;base64,${webpBuffer.toString("base64")}`;

    const uploaded = await cloudinary.uploader.upload(base64, {
      folder,
      format: "webp",
      resource_type: "image",
      quality: "auto:best",
    });

    // Clean up replaced Cloudinary asset so storage stays tidy
    if (previousUrl) {
      const oldPublicId = extractCloudinaryPublicId(previousUrl);
      if (oldPublicId && oldPublicId !== uploaded.public_id) {
        await cloudinary.uploader
          .destroy(oldPublicId, { resource_type: "image" })
          .catch(() => {});
      }
    }

    const result: UploadResult = {
      url: uploaded.secure_url,
      public_id: uploaded.public_id,
      format: "webp",
      original_size: originalSize,
      compressed_size: compressedSize,
      savings_percent: savingsPercent,
      width: uploaded.width || info.width,
      height: uploaded.height || info.height,
      storage: "cloudinary",
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to optimize & upload image to Cloudinary",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const unauth = await requireAdminApiAuth();
  if (unauth) return unauth;

  try {
    if (!isCloudinaryConfigured()) {
      return NextResponse.json({ deleted: false });
    }
    const body = await request.json();
    const publicId =
      body.public_id || extractCloudinaryPublicId(String(body.url || ""));
    if (!publicId) {
      return NextResponse.json({ deleted: false });
    }
    const cloudinary = getCloudinary();
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    return NextResponse.json({ deleted: true, public_id: publicId });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to delete image",
      },
      { status: 400 }
    );
  }
}
