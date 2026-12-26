"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Award,
  FolderPlus,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Badge, Card } from "@/components/ui/Primitives";
import { Input } from "@/components/ui/FormFields";
import { Modal } from "@/components/ui/Modal";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { CategoryCombobox } from "@/components/ui/ShopifyCombobox";
import { FeaturedBrandMark } from "@/components/home/BrandWordmarks";
import {
  useBrands,
  useCreateBrand,
  useDeleteBrand,
  useUpdateBrand,
} from "@/lib/queries";
import { cn } from "@/lib/utils";
import type { BrandItem } from "@/types/cms";

const MAX_FEATURED_BRANDS = 8;
const CUSTOM_CATS_STORAGE_KEY = "jas_custom_brand_categories_v1";

export default function AdminBrandsPage() {
  const { data: brands = [] } = useBrands();
  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const deleteBrand = useDeleteBrand();

  // Persist newly created (not-yet-used) brand categories locally until a brand is added under them
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [search, setSearch] = useState("");

  // Add New Category modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  // Add/Edit Brand modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BrandItem | null>(null);
  const [form, setForm] = useState({
    name: "",
    category_group: "",
    logo_url: "",
    accent_color: "#042B29",
    is_featured: false,
  });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CUSTOM_CATS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCustomCategories(
            parsed.filter((s): s is string => typeof s === "string" && s.trim().length > 0)
          );
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function addCustomCategory(raw: string) {
    const clean = raw.trim();
    if (!clean) return;
    setCustomCategories((prev) => {
      if (prev.some((c) => c.toLowerCase() === clean.toLowerCase())) {
        return prev;
      }
      const next = [...prev, clean];
      try {
        window.localStorage.setItem(
          CUSTOM_CATS_STORAGE_KEY,
          JSON.stringify(next)
        );
      } catch {
        // ignore
      }
      return next;
    });
  }

  // Merge categories from existing brands + custom categories with counts
  const categoryOptions = useMemo(() => {
    const map = new Map<string, { value: string; count: number }>();
    for (const b of brands) {
      const cat = (b.category_group || "General").trim();
      const key = cat.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, { value: cat, count: 1 });
      }
    }
    for (const custom of customCategories) {
      const key = custom.toLowerCase();
      if (!map.has(key)) {
        map.set(key, { value: custom, count: 0 });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.value.localeCompare(b.value)
    );
  }, [brands, customCategories]);

  const featuredCount = useMemo(
    () => brands.filter((b) => b.is_featured).length,
    [brands]
  );

  const filteredBrands = useMemo(() => {
    const q = search.trim().toLowerCase();
    return brands.filter((b) => {
      if (
        selectedCategory !== "All" &&
        (b.category_group || "General").toLowerCase() !==
          selectedCategory.toLowerCase()
      ) {
        return false;
      }
      if (featuredOnly && !b.is_featured) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        (b.category_group || "").toLowerCase().includes(q)
      );
    });
  }, [brands, selectedCategory, featuredOnly, search]);

  function openNew(prefillCategory?: string) {
    const defaultCat =
      prefillCategory ||
      (selectedCategory !== "All"
        ? selectedCategory
        : categoryOptions[0]?.value || "Building Materials");
    setEditing(null);
    setForm({
      name: "",
      category_group: defaultCat,
      logo_url: "",
      accent_color: "#042B29",
      is_featured: false,
    });
    setModalOpen(true);
  }

  function openEdit(brand: BrandItem) {
    setEditing(brand);
    setForm({
      name: brand.name,
      category_group: brand.category_group || "General",
      logo_url: brand.logo_url || "",
      accent_color: brand.accent_color || "#042B29",
      is_featured: brand.is_featured,
    });
    setModalOpen(true);
  }

  function handleToggleFeatured(brand: BrandItem) {
    if (!brand.is_featured && featuredCount >= MAX_FEATURED_BRANDS) {
      toast.error(
        `Maximum ${MAX_FEATURED_BRANDS} featured brands allowed. Unfeature one first.`
      );
      return;
    }
    updateBrand.mutate({
      id: brand.id,
      patch: { is_featured: !brand.is_featured },
    });
  }

  function handleCreateCategorySubmit(e: FormEvent) {
    e.preventDefault();
    const clean = newCategoryName.trim();
    if (!clean) return;
    addCustomCategory(clean);
    setSelectedCategory(clean);
    setNewCategoryName("");
    setCatModalOpen(false);
    toast.success(`Brand category "${clean}" created`);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const categoryGroup = form.category_group.trim() || "General";

    const willAddFeatured =
      form.is_featured && (!editing || !editing.is_featured);
    if (willAddFeatured && featuredCount >= MAX_FEATURED_BRANDS) {
      toast.error(
        `Maximum ${MAX_FEATURED_BRANDS} featured brands allowed. Unfeature one first.`
      );
      return;
    }

    if (editing) {
      await updateBrand.mutateAsync({
        id: editing.id,
        patch: {
          name: form.name.trim(),
          category_group: categoryGroup,
          logo_url: form.logo_url || null,
          accent_color: form.accent_color,
          is_featured: form.is_featured,
        },
      });
    } else {
      await createBrand.mutateAsync({
        name: form.name.trim(),
        category_group: categoryGroup,
        logo_url: form.logo_url || null,
        accent_color: form.accent_color,
        is_featured: form.is_featured,
        sort_order: brands.length + 1,
      });
    }
    setModalOpen(false);
  }

  const canCheckFeaturedInModal =
    form.is_featured || featuredCount < MAX_FEATURED_BRANDS;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCE6E4] pb-5">
        <div>
          <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#647B78]">
            BRAND PORTFOLIO
          </span>
          <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D1B1A]">
            Partner Brands
          </h1>
          <p className="mt-1 text-xs text-[#5B706D]">
            Organize brands by category, upload brand logos, and pick up to{" "}
            {MAX_FEATURED_BRANDS} featured brands for the storefront spotlight.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={() => setCatModalOpen(true)}
            iconLeft={<FolderPlus className="h-4 w-4" />}
          >
            New Brand Category
          </Button>
          <Button
            variant="dark"
            className="rounded-xl"
            onClick={() => openNew()}
            iconLeft={<Plus className="h-4 w-4" />}
          >
            Add Brand
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <Card className="p-4 rounded-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E7471]">
            Total Brands
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#0D1B1A] tabular-nums">
            {brands.length}
          </p>
        </Card>
        <Card className="p-4 rounded-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E7471]">
            Brand Categories
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#042B29] tabular-nums">
            {categoryOptions.length}
          </p>
        </Card>
        <Card className="p-4 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0B7A6E]">
              Featured Brands (6–8 max)
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#042B29] tabular-nums">
              {featuredCount}{" "}
              <span className="text-sm font-semibold text-[#6B807D]">
                / {MAX_FEATURED_BRANDS}
              </span>
            </p>
          </div>
          <span
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl",
              featuredCount >= MAX_FEATURED_BRANDS
                ? "bg-amber-50 text-amber-600"
                : "bg-[#EBF5F3] text-[#0B7A6E]"
            )}
          >
            <Award className="h-5 w-5" />
          </span>
        </Card>
      </div>

      {/* Search + Category Filter Bar */}
      <Card className="p-4 rounded-2xl space-y-3.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B807D]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brands by name or category..."
              className="w-full rounded-xl border border-[#D4E0DE] bg-[#F8FAFA] py-2 pl-10 pr-9 text-base sm:text-sm text-[#0D1B1A] placeholder:text-[#7C918E] focus:border-[#0B7A6E] focus:bg-white focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B807D] hover:text-[#042B29] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setFeaturedOnly((v) => !v)}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-colors cursor-pointer shrink-0",
              featuredOnly
                ? "border-[#042B29] bg-[#042B29] text-white"
                : "border-[#D4E0DE] bg-white text-[#233937] hover:border-[#0B7A6E]"
            )}
          >
            <Award className="h-3.5 w-3.5" />
            Featured Only ({featuredCount})
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              selectedCategory === "All"
                ? "bg-[#042B29] text-white"
                : "border border-[#DCE6E4] bg-[#F8FAFA] text-[#354B49] hover:border-[#0B7A6E] hover:text-[#0B7A6E]"
            )}
          >
            All Categories ({brands.length})
          </button>
          {categoryOptions.map((cat) => {
            const active =
              selectedCategory.toLowerCase() === cat.value.toLowerCase();
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setSelectedCategory(cat.value)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  active
                    ? "bg-[#042B29] text-white"
                    : "border border-[#DCE6E4] bg-white text-[#354B49] hover:border-[#0B7A6E] hover:text-[#0B7A6E]"
                )}
              >
                {cat.value}{" "}
                <span className={active ? "text-[#9ED9D1]" : "text-[#7A908D]"}>
                  ({cat.count})
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Brands Table */}
      <Card className="overflow-hidden rounded-2xl">
        {filteredBrands.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-bold text-[#0D1B1A]">
              {selectedCategory !== "All"
                ? `No brands added under "${selectedCategory}" yet`
                : "No matching brands found"}
            </p>
            <p className="text-xs text-[#5B706D]">
              Add a brand with its logo under this category to display it on the
              storefront Brands page.
            </p>
            <div className="pt-1">
              <Button
                variant="dark"
                size="sm"
                className="rounded-xl"
                onClick={() =>
                  openNew(
                    selectedCategory !== "All" ? selectedCategory : undefined
                  )
                }
                iconLeft={<Plus className="h-3.5 w-3.5" />}
              >
                {selectedCategory !== "All"
                  ? `Add Brand to ${selectedCategory}`
                  : "Add Brand"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F8F8] text-xs uppercase text-[#566C69] border-b border-[#E3ECEA]">
                <tr>
                  <th className="px-4 py-3">Brand &amp; Logo</th>
                  <th className="px-4 py-3">Brand Category</th>
                  <th className="px-4 py-3">
                    Featured ({featuredCount}/{MAX_FEATURED_BRANDS})
                  </th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3F2]">
                {filteredBrands.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FAFDFC]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-16 shrink-0 items-center justify-center rounded-lg border border-[#E2ECEA] bg-white px-2 overflow-hidden">
                          {b.logo_url ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={b.logo_url}
                              alt={b.name}
                              className="max-h-7 w-auto object-contain"
                            />
                          ) : (
                            <div className="scale-75 origin-center">
                              <FeaturedBrandMark brand={b} />
                            </div>
                          )}
                        </div>
                        <span className="font-bold text-[#0D1B1A]">
                          {b.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full border border-[#DCE6E4] bg-[#F8FAFA] px-2.5 py-0.5 text-xs font-medium text-[#354B49]">
                        {b.category_group}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(b)}
                        className="cursor-pointer"
                        title={
                          b.is_featured
                            ? "Click to remove from featured"
                            : `Click to feature (max ${MAX_FEATURED_BRANDS})`
                        }
                      >
                        {b.is_featured ? (
                          <Badge variant="mint">Featured</Badge>
                        ) : (
                          <Badge variant="neutral">Standard</Badge>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(b)}
                          iconLeft={<Pencil className="h-3.5 w-3.5" />}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => deleteBrand.mutate(b.id)}
                          aria-label={`Delete ${b.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add / Edit Brand Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Brand: ${editing.name}` : "Add Partner Brand"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Brand Name *"
            placeholder="e.g. Schneider Electric, Bosch, Hilti"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />

          <CategoryCombobox
            label="Brand Category"
            required
            value={form.category_group}
            onChange={(val) => setForm({ ...form, category_group: val })}
            options={categoryOptions}
            onCreateOption={(newCat) => addCustomCategory(newCat)}
            placeholder="Select or create a brand category..."
            searchPlaceholder="Search or type new category..."
          />

          <ImageUploader
            label="Brand Logo (Recommended)"
            folder="jas-middle-east/brands"
            previewFit="contain"
            value={form.logo_url}
            onChange={(url) => setForm({ ...form, logo_url: url })}
          />

          <div className="rounded-xl border border-[#DCE6E4] bg-[#F8FAFA] p-3.5">
            <label
              className={cn(
                "flex items-start gap-2.5 text-sm font-medium text-[#0D1B1A]",
                canCheckFeaturedInModal
                  ? "cursor-pointer"
                  : "opacity-60 cursor-not-allowed"
              )}
            >
              <input
                type="checkbox"
                checked={form.is_featured}
                disabled={!canCheckFeaturedInModal}
                onChange={(e) =>
                  setForm({ ...form, is_featured: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 accent-[#0B7A6E]"
              />
              <div>
                <span className="block font-semibold">
                  Featured Brand ({featuredCount}/{MAX_FEATURED_BRANDS})
                </span>
                <span className="block text-[11px] text-[#5B706D] mt-0.5">
                  {canCheckFeaturedInModal
                    ? "Displays in the Featured Global Brands spotlight on the Brands page and Homepage."
                    : `All ${MAX_FEATURED_BRANDS} featured slots are full. Unfeature another brand to add this one.`}
                </span>
              </div>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="dark"
              loading={createBrand.isPending || updateBrand.isPending}
              iconLeft={<Save className="h-4 w-4" />}
            >
              {editing ? "Save Changes" : "Add Brand"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create New Brand Category Modal */}
      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="Create Brand Category"
        subtitle="Add a new category to group your partner brands on the Brands page."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateCategorySubmit} className="space-y-4">
          <Input
            label="Category Name *"
            placeholder="e.g. Electrical & Automation, Safety & PPE, Paints"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCatModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="dark"
              iconLeft={<Plus className="h-4 w-4" />}
            >
              Create Category
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
