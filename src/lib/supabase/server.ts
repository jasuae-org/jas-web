import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export const SUPABASE_ACCESS_COOKIE = "jas_sb_access";
export const SUPABASE_REFRESH_COOKIE = "jas_sb_refresh";

export function getSupabasePublishableKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getSupabaseSecretKey(): string | undefined {
  return (
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function isServerSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getSupabaseSecretKey() || getSupabasePublishableKey();
  return Boolean(
    url &&
      key &&
      !url.includes("your-project") &&
      !key.includes("your-supabase")
  );
}

export function isJwtExpired(jwt: string | undefined | null, bufferSec = 60): boolean {
  if (!jwt) return true;
  try {
    const parts = jwt.split(".");
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(
      Buffer.from(base64, "base64").toString("utf8")
    ) as { exp?: number };
    if (!payload.exp) return true;
    return Date.now() >= (payload.exp - bufferSec) * 1000;
  } catch {
    return true;
  }
}

export function createSupabaseAdminClient(
  accessToken?: string
): SupabaseClient | null {
  if (!isServerSupabaseConfigured()) {
    return null;
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const secretKey = getSupabaseSecretKey();
  const key = secretKey || getSupabasePublishableKey()!;

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    ...(accessToken && !secretKey
      ? {
          global: {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        }
      : {}),
  });
}

export async function createSupabaseAuthedServerClient(): Promise<SupabaseClient | null> {
  if (!isServerSupabaseConfigured()) return null;
  const secretKey = getSupabaseSecretKey();
  if (secretKey) {
    return createSupabaseAdminClient();
  }

  try {
    const cookieStore = await cookies();
    let accessToken = cookieStore.get(SUPABASE_ACCESS_COOKIE)?.value;
    const refreshToken = cookieStore.get(SUPABASE_REFRESH_COOKIE)?.value;

    // Automatically refresh expired Supabase JWT using the stored refresh token
    if (isJwtExpired(accessToken) && refreshToken) {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
      const pubKey = getSupabasePublishableKey()!;
      const sb = createClient(url, pubKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data, error } = await sb.auth.refreshSession({
        refresh_token: refreshToken,
      });

      if (!error && data.session) {
        accessToken = data.session.access_token;
        try {
          const cookieOpts = {
            httpOnly: true,
            sameSite: "lax" as const,
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: 60 * 60 * 24 * 7,
          };
          cookieStore.set(SUPABASE_ACCESS_COOKIE, data.session.access_token, cookieOpts);
          cookieStore.set(SUPABASE_REFRESH_COOKIE, data.session.refresh_token, cookieOpts);
        } catch {
          // Server Component render cannot mutate cookies, but refreshed token still works for this request
        }
      }
    }

    return createSupabaseAdminClient(accessToken);
  } catch {
    return createSupabaseAdminClient();
  }
}
