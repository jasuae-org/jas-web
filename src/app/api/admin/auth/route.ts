import { NextRequest, NextResponse } from "next/server";
import {
  getSupabasePublishableKey,
  isServerSupabaseConfigured,
  SUPABASE_ACCESS_COOKIE,
  SUPABASE_REFRESH_COOKIE,
} from "@/lib/supabase/server";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  isAdminAuthenticated,
} from "@/lib/admin-auth";
import { createClient } from "@supabase/supabase-js";

function getAllowedAdminEmails(): string[] {
  const raw = process.env.ADMIN_ALLOWED_EMAILS || "admin@jasmeuae.com";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    supabaseConnected: isServerSupabaseConfigured(),
    cloudinaryConnected: isCloudinaryConfigured(),
  });
}

export async function POST(request: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey = getSupabasePublishableKey();

    if (!isServerSupabaseConfigured() || !supabaseUrl || !publishableKey) {
      return NextResponse.json(
        {
          error:
            "Supabase Auth is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    const password = String(body.password || "").trim();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Please enter both your admin email and password." },
        { status: 400 }
      );
    }

    const sb = createClient(supabaseUrl, publishableKey, {
      auth: { persistSession: false },
    });

    const { data, error } = await sb.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user || !data.session) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const allowedEmails = getAllowedAdminEmails();
    const userRole = data.user.app_metadata?.role;
    const isGrantedAdmin =
      userRole === "admin" || allowedEmails.includes(email);

    if (!isGrantedAdmin) {
      return NextResponse.json(
        {
          error:
            "This account does not have CMS Admin permissions. Contact the site administrator.",
        },
        { status: 403 }
      );
    }

    const token = await createAdminSessionToken(email);
    const response = NextResponse.json({ authenticated: true, email });

    const cookieOpts = {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    };

    response.cookies.set(ADMIN_COOKIE_NAME, token, cookieOpts);
    response.cookies.set(
      SUPABASE_ACCESS_COOKIE,
      data.session.access_token,
      cookieOpts
    );
    response.cookies.set(
      SUPABASE_REFRESH_COOKIE,
      data.session.refresh_token,
      cookieOpts
    );

    return response;
  } catch {
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  const clearOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
  response.cookies.set(ADMIN_COOKIE_NAME, "", clearOpts);
  response.cookies.set(SUPABASE_ACCESS_COOKIE, "", clearOpts);
  response.cookies.set(SUPABASE_REFRESH_COOKIE, "", clearOpts);
  return response;
}
