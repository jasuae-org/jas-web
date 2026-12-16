import { createBrowserClient } from "@supabase/ssr";

export function getPublicSupabaseKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getPublicSupabaseKey();
  return Boolean(
    url &&
      key &&
      !url.includes("your-project") &&
      !key.includes("your-supabase")
  );
}

export function createSupabaseBrowserClient() {
  const key = getPublicSupabaseKey();
  if (!isSupabaseConfigured() || !key) {
    return null;
  }
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key);
}
