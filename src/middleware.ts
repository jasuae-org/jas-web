import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";

function isEdgeJwtExpired(jwt: string | undefined | null): boolean {
  if (!jwt) return true;
  try {
    const parts = jwt.split(".");
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64)) as { exp?: number };
    if (!payload.exp) return true;
    return Date.now() >= (payload.exp - 60) * 1000;
  } catch {
    return true;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const { valid: sessionValid } = await verifyAdminSessionToken(token);

  const hasSupabasePublishable = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) &&
      !process.env.SUPABASE_SECRET_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const sbAccess = request.cookies.get("jas_sb_access")?.value;
  const sbRefresh = request.cookies.get("jas_sb_refresh")?.value;

  const supabaseSessionOk =
    !hasSupabasePublishable ||
    Boolean(sbRefresh) ||
    !isEdgeJwtExpired(sbAccess);

  const isFullyValid = sessionValid && supabaseSessionOk;

  // If visiting /admin/login while fully authenticated, redirect to /admin
  if (pathname === "/admin/login") {
    if (isFullyValid) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  // Protect /admin and all nested /admin/* routes
  if (pathname.startsWith("/admin")) {
    if (!isFullyValid) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      const res = NextResponse.redirect(loginUrl);
      // Clear stale cookies so we never loop
      res.cookies.set(ADMIN_COOKIE_NAME, "", { path: "/", maxAge: 0 });
      res.cookies.set("jas_sb_access", "", { path: "/", maxAge: 0 });
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
