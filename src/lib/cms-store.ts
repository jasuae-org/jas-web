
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
  ProductItem,
  SiteSettings,
} from "@/types/cms";
import { slugify } from "@/lib/utils";

// In-memory runtime fallback store when Supabase env vars are not yet configured
const memoryStore: {
  settings: SiteSettings;
  categories: ProductCategory[];
  products: ProductItem[];
  brands: BrandItem[];
  enquiries: Enquiry[];
} = {
  settings: structuredClone(DEFAULT_SITE_SETTINGS),
  categories: structuredClone(DEFAULT_PRODUCT_CATEGORIES),
  products: [],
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

// ============================================================================
// Products (First-class product detail pages under each category)
// ============================================================================

function synthesizeVirtualProduct(
  category: ProductCategory,
  name: string,
  index: number
): ProductItem {
  const slug = slugify(name);
  return {
    id: `virtual:${category.id}:${slug}`,
    category_id: category.id,
    slug,
    name: name.trim(),
    short_description: "",
    description: "",
    image_url: category.image_url,
    gallery_urls: [],
    specifications: [],
    features: [],
    applications: category.applications || [],
    brands: category.brands || [],
    is_active: true,
    sort_order: index + 1,
    is_virtual: true,
  };
}

function mergeCategoryProducts(
  category: ProductCategory,
  dbProducts: ProductItem[],
  includeInactive = false
): ProductItem[] {
  const bySlug = new Map<string, ProductItem>();
  for (const p of dbProducts) {
    if (!includeInactive && !p.is_active) continue;
    bySlug.set(p.slug, p);
  }

  // Track ALL db slugs (even inactive) so an intentionally hidden DB product isn't resurrected as virtual
  const allDbSlugs = new Set(dbProducts.map((p) => p.slug));

  const merged: ProductItem[] = [...bySlug.values()];
  (category.products || []).forEach((name, idx) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const s = slugify(trimmed);
    if (!s || allDbSlugs.has(s) || bySlug.has(s)) return;
    merged.push(synthesizeVirtualProduct(category, trimmed, idx));
  });

  return merged.sort(
    (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name)
  );
}

export async function getAllProducts(options?: {
  categoryId?: string;
  includeInactive?: boolean;
}): Promise<ProductItem[]> {
  const includeInactive = Boolean(options?.includeInactive);
  const categoryId = options?.categoryId;

  const categories = await getProductCategories();
  const targetCategories = categoryId
    ? categories.filter((c) => c.id === categoryId)
    : categories;

  const supabase = includeInactive
    ? await createSupabaseAuthedServerClient()
    : createSupabaseAdminClient();

  let dbProducts: ProductItem[] = [];
  if (!supabase) {
    dbProducts = categoryId
      ? memoryStore.products.filter((p) => p.category_id === categoryId)
      : [...memoryStore.products];
  } else {
    let query = supabase
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (categoryId) {
      query = query.eq("category_id", categoryId);
    }
    const { data, error } = await query;
    // Gracefully fall back if table hasn't been migrated yet in Supabase
    if (!error && Array.isArray(data)) {
      dbProducts = data as ProductItem[];
    }
  }

  const byCategory = new Map<string, ProductItem[]>();
  for (const p of dbProducts) {
    const list = byCategory.get(p.category_id) || [];
    list.push(p);
    byCategory.set(p.category_id, list);
  }

  const result: ProductItem[] = [];
  for (const cat of targetCategories) {
    const merged = mergeCategoryProducts(
      cat,
      byCategory.get(cat.id) || [],
      includeInactive
    );
    result.push(...merged);
  }
  return result;
}

export async function getProductsForCategory(
  category: ProductCategory,
  options?: { includeInactive?: boolean }
): Promise<ProductItem[]> {
  const includeInactive = Boolean(options?.includeInactive);
  const supabase = includeInactive
    ? await createSupabaseAuthedServerClient()
    : createSupabaseAdminClient();

  let dbProducts: ProductItem[] = [];
  if (!supabase) {
    dbProducts = memoryStore.products.filter(
      (p) => p.category_id === category.id
    );
  } else {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("category_id", category.id)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (!error && Array.isArray(data)) {
      dbProducts = data as ProductItem[];
    }
  }

  return mergeCategoryProducts(category, dbProducts, includeInactive);
}

export async function getProductBySlugs(
  categorySlug: string,
  productSlug: string
): Promise<{
  category: ProductCategory;
  product: ProductItem;
  relatedProducts: ProductItem[];
} | null> {
  const category = await getProductCategoryBySlug(categorySlug);
  if (!category) return null;

  const products = await getProductsForCategory(category);
  const product = products.find((p) => p.slug === productSlug);
  if (!product) return null;

  const relatedProducts = products
    .filter((p) => p.slug !== product.slug)
    .slice(0, 6);

  return { category, product, relatedProducts };
}

export async function createProduct(
  payload: Omit<ProductItem, "id" | "is_virtual">
): Promise<ProductItem> {
  const supabase = await createSupabaseAuthedServerClient();
  const cleanPayload = {
    ...payload,
    slug: slugify(payload.slug || payload.name),
  };

  if (!supabase) {
    const created: ProductItem = {
      ...cleanPayload,
      id: `prod-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    memoryStore.products.push(created);
    return created;
  }

  const { data, error } = await supabase
    .from("products")
    .upsert(cleanPayload, { onConflict: "category_id,slug" })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to save product");
  }
  return data as ProductItem;
}

export async function updateProduct(
  id: string,
  patch: Partial<Omit<ProductItem, "is_virtual">>
): Promise<ProductItem> {
  const supabase = await createSupabaseAuthedServerClient();
  const cleanPatch = { ...patch };
  if (cleanPatch.slug) {
    cleanPatch.slug = slugify(cleanPatch.slug);
  }

  if (!supabase) {
    const idx = memoryStore.products.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error("Product not found");
    memoryStore.products[idx] = {
      ...memoryStore.products[idx],
      ...cleanPatch,
      updated_at: new Date().toISOString(),
    };
    return memoryStore.products[idx];
  }

  const { data, error } = await supabase
    .from("products")
    .update(cleanPatch)
    .eq("id", id)
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to update product");
  }
  return data as ProductItem;
}

export async function deleteProduct(id: string): Promise<void> {
  const supabase = await createSupabaseAuthedServerClient();
  if (!supabase) {
    memoryStore.products = memoryStore.products.filter((p) => p.id !== id);
    return;
  }

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
