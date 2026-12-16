
import {
  createSupabaseAdminClient,
  createSupabaseAuthedServerClient,
} from "@/lib/supabase/server";
import {
  DEFAULT_BRANDS,
  DEFAULT_PRODUCT_CATEGORIES,
  DEFAULT_SITE_SETTINGS,
  SAMPLE_ENQUIRIES,
} from "@/data/seed";
import type {
  BrandItem,
  Enquiry,
  EnquiryStatus,
  ProductCategory,
  SiteSettings,
} from "@/types/cms";

// In-memory runtime fallback store when Supabase env vars are not yet configured
const memoryStore: {
  settings: SiteSettings;
  categories: ProductCategory[];
  brands: BrandItem[];
  enquiries: Enquiry[];
} = {
  settings: structuredClone(DEFAULT_SITE_SETTINGS),
  categories: structuredClone(DEFAULT_PRODUCT_CATEGORIES),
  brands: structuredClone(DEFAULT_BRANDS),
  enquiries: structuredClone(SAMPLE_ENQUIRIES),
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) return memoryStore.settings;

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error || !data) {
    return memoryStore.settings;
  }
  return data as SiteSettings;
}

export async function updateSiteSettings(
  patch: Partial<SiteSettings>
): Promise<SiteSettings> {
  const supabase = await createSupabaseAuthedServerClient();
  const current = await getSiteSettings();
  const merged: SiteSettings = {
    ...current,
    ...patch,
    id: "default",
    updated_at: new Date().toISOString(),
  };

  if (!supabase) {
    memoryStore.settings = merged;
    return merged;
  }

  const { data, error } = await supabase
    .from("site_settings")
    .upsert(merged, { onConflict: "id" })
    .select()
    .single();

  if (error || !data) {
    throw new Error(
      error?.message ||
        "Failed to save settings to Supabase. Try signing out and back in."
    );
  }
  memoryStore.settings = data as SiteSettings;
  return data as SiteSettings;
}

export async function getProductCategories(): Promise<ProductCategory[]> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return [...memoryStore.categories].sort(
      (a, b) => a.sort_order - b.sort_order
    );
  }

  const { data, error } = await supabase
    .from("product_categories")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return [...memoryStore.categories].sort(
      (a, b) => a.sort_order - b.sort_order
    );
  }
  return data as ProductCategory[];
}

export async function getProductCategoryBySlug(
  slug: string
): Promise<ProductCategory | null> {
  const categories = await getProductCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function createProductCategory(
  payload: Omit<ProductCategory, "id">
): Promise<ProductCategory> {
  const supabase = await createSupabaseAuthedServerClient();
  if (!supabase) {
    const created: ProductCategory = {
      ...payload,
      id: `cat-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    memoryStore.categories.push(created);
    return created;
  }

  const { data, error } = await supabase
    .from("product_categories")
    .insert(payload)
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to create category");
  }
  return data as ProductCategory;
}

export async function updateProductCategory(
  id: string,
  patch: Partial<ProductCategory>
): Promise<ProductCategory> {
  const supabase = await createSupabaseAuthedServerClient();
  if (!supabase) {
    const idx = memoryStore.categories.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error("Category not found");
    memoryStore.categories[idx] = {
      ...memoryStore.categories[idx],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    return memoryStore.categories[idx];
  }

  const { data, error } = await supabase
    .from("product_categories")
    .update(patch)
    .eq("id", id)
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to update category");
  }
  return data as ProductCategory;
}

export async function deleteProductCategory(id: string): Promise<void> {
  const supabase = await createSupabaseAuthedServerClient();
  if (!supabase) {
    memoryStore.categories = memoryStore.categories.filter((c) => c.id !== id);
    return;
  }

  const { error } = await supabase
    .from("product_categories")
    .delete()
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function getBrands(): Promise<BrandItem[]> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return [...memoryStore.brands].sort((a, b) => a.sort_order - b.sort_order);
  }

  const { data, error } = await supabase
    .from("brands")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return [...memoryStore.brands].sort((a, b) => a.sort_order - b.sort_order);
  }
  return data as BrandItem[];
}

export async function createBrand(
  payload: Omit<BrandItem, "id">
): Promise<BrandItem> {
  const supabase = await createSupabaseAuthedServerClient();
  if (!supabase) {
    const created: BrandItem = {
      ...payload,
      id: `b-${Date.now()}`,
    };
    memoryStore.brands.push(created);
    return created;
  }

  const { data, error } = await supabase
    .from("brands")
    .insert(payload)
    .select()
    .single();
  if (error || !data) throw new Error(error?.message || "Failed to add brand");
  return data as BrandItem;
}

export async function updateBrand(
  id: string,
  patch: Partial<BrandItem>
): Promise<BrandItem> {
  const supabase = await createSupabaseAuthedServerClient();
  if (!supabase) {
    const idx = memoryStore.brands.findIndex((b) => b.id === id);
    if (idx === -1) throw new Error("Brand not found");
    memoryStore.brands[idx] = { ...memoryStore.brands[idx], ...patch };
    return memoryStore.brands[idx];
  }

  const { data, error } = await supabase
    .from("brands")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error || !data) {
    throw new Error(error?.message || "Failed to update brand");
  }
  return data as BrandItem;
}

export async function deleteBrand(id: string): Promise<void> {
  const supabase = await createSupabaseAuthedServerClient();
  if (!supabase) {
    memoryStore.brands = memoryStore.brands.filter((b) => b.id !== id);
    return;
  }

  const { error } = await supabase.from("brands").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function getEnquiries(): Promise<Enquiry[]> {
  const supabase = await createSupabaseAuthedServerClient();
  if (!supabase) {
    return [...memoryStore.enquiries].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  const { data, error } = await supabase
    .from("enquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    return memoryStore.enquiries;
  }
  return data as Enquiry[];
}

export async function createEnquiry(
  payload: Omit<Enquiry, "id" | "status" | "created_at">
): Promise<Enquiry> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    const created: Enquiry = {
      ...payload,
      id: `enq-${Date.now()}`,
      status: "new",
      created_at: new Date().toISOString(),
    };
    memoryStore.enquiries.unshift(created);
    return created;
  }

  const { data, error } = await supabase
    .from("enquiries")
    .insert({ ...payload, status: "new" })
    .select()
    .single();
  if (error || !data) {
    throw new Error(error?.message || "Failed to submit enquiry");
  }
  return data as Enquiry;
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<Enquiry> {
  const supabase = await createSupabaseAuthedServerClient();
  if (!supabase) {
    const idx = memoryStore.enquiries.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error("Enquiry not found");
    memoryStore.enquiries[idx] = { ...memoryStore.enquiries[idx], status };
    return memoryStore.enquiries[idx];
  }

  const { data, error } = await supabase
    .from("enquiries")
    .update({ status })
    .eq("id", id)
    .select()
    .single();
  if (error || !data) {
    throw new Error(error?.message || "Failed to update enquiry");
  }
  return data as Enquiry;
}

export async function deleteEnquiry(id: string): Promise<void> {
  const supabase = await createSupabaseAuthedServerClient();
  if (!supabase) {
    memoryStore.enquiries = memoryStore.enquiries.filter((e) => e.id !== id);
    return;
  }

  const { error } = await supabase.from("enquiries").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
