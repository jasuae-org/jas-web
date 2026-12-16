import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getSupabaseSecretKey,
  isJwtExpired,
  isServerSupabaseConfigured,
  SUPABASE_ACCESS_COOKIE,
  SUPABASE_REFRESH_COOKIE,
} from "@/lib/supabase/server";

export const ADMIN_COOKIE_NAME = "jas_admin_session";

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "jas-middle-east-cms-secret-2026"
  );
}

/**
 * Web Crypto HMAC-SHA256 helper (Edge Runtime & Node.js compatible for Next.js middleware)
 */
async function hmacSign(payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSigningSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payload)
  );
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function createAdminSessionToken(
  email = "admin@jasmeuae.com"
): Promise<string> {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = btoa(JSON.stringify({ email, exp }));
  const sig = await hmacSign(payload);
  return `${payload}.${sig}`;
}

export async function verifyAdminSessionToken(
  token: string | undefined | null
): Promise<{ valid: boolean; email?: string }> {
  if (!token || !token.includes(".")) return { valid: false };
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return { valid: false };

  try {
    const expectedSig = await hmacSign(payload);
    if (sig !== expectedSig) return { valid: false };

    const parsed = JSON.parse(atob(payload)) as { email?: string; exp?: number };
    if (!parsed.exp || Date.now() > parsed.exp) {
      return { valid: false };
    }
    return { valid: true, email: parsed.email || "admin@jasmeuae.com" };
  } catch {
    return { valid: false };
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const result = await verifyAdminSessionToken(token);
  if (!result.valid) return false;

  // When using Supabase Publishable Key (without Secret Key), require valid JWT or refresh token
  if (isServerSupabaseConfigured() && !getSupabaseSecretKey()) {
    const sbToken = cookieStore.get(SUPABASE_ACCESS_COOKIE)?.value;
    const sbRefresh = cookieStore.get(SUPABASE_REFRESH_COOKIE)?.value;
    if (!sbToken && !sbRefresh) return false;
    if (isJwtExpired(sbToken) && !sbRefresh) return false;
  }

  return true;
}

export async function requireAdminApiAuth(): Promise<NextResponse | null> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "Unauthorized — Admin authentication required" },
      { status: 401 }
    );
  }
  return null;
}
