import { v2 as cloudinary } from "cloudinary";

export function isCloudinaryConfigured(): boolean {
  const name = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  return Boolean(
    name &&
      key &&
      secret &&
      !name.includes("your-cloud") &&
      !key.includes("your-cloudinary")
  );
}

export function getCloudinary() {
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

/**
 * Extracts Cloudinary public_id from a res.cloudinary.com URL
 * e.g. https://res.cloudinary.com/<cloud>/image/upload/v12345/jas-middle-east/abc.webp -> jas-middle-east/abc
 */
export function extractCloudinaryPublicId(url: string): string | null {
  if (!url || !url.includes("res.cloudinary.com")) return null;
  try {
    const cleanUrl = url.split("?")[0];
    const match = cleanUrl.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);
    return match?.[1] || null;
  } catch {
    return null;
  }
}

/**
 * Safely deletes a Cloudinary image asset by its full secure_url.
 */
export async function deleteCloudinaryImageByUrl(
  url?: string | null
): Promise<boolean> {
  if (!url || !isCloudinaryConfigured()) return false;
  const publicId = extractCloudinaryPublicId(url);
  if (!publicId) return false;
  try {
    const client = getCloudinary();
    await client.uploader.destroy(publicId, { resource_type: "image" });
    return true;
  } catch {
    return false;
  }
}

/**
 * Injects Cloudinary f_auto,q_auto delivery optimization for smooth video streaming.
 */
export function optimizeCloudinaryVideoUrl(url: string): string {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/video/upload/")) {
    return url;
  }
  if (url.includes("/video/upload/f_auto")) {
    return url;
  }
  return url.replace("/video/upload/", "/video/upload/f_auto,q_auto/");
}
