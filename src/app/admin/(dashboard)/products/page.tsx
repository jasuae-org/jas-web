"use client";

import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LayoutGrid,
  List,
  Package,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Primitives";
import { Input, Textarea } from "@/components/ui/FormFields";
import { ModernSelect } from "@/components/ui/ModernSelect";
import { BrandMultiSelect } from "@/components/ui/ShopifyCombobox";
import { Modal } from "@/components/ui/Modal";
import { ImageUploader } from "@/components/ui/ImageUploader";
import {
  useBrands,
  useCreateProduct,
  useDeleteProduct,
  useProductCategories,
  useProducts,
  useUpdateProduct,
} from "@/lib/queries";
import { cn, slugify } from "@/lib/utils";
import type { ProductItem, ProductSpec } from "@/types/cms";

type StatusFilter = "all" | "live" | "default" | "hidden";
const PAGE_SIZE = 20;

function AdminProductsContent() {
  const searchParams = useSearchParams();
  const initialCategoryId = searchParams.get("category") || "all";

  const { data: categories = [] } = useProductCategories();
  const { data: allBrands = [] } = useBrands();
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<string>(initialCategoryId);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data: products = [], isLoading } = useProducts({
    categoryId: selectedCategoryId === "all" ? undefined : selectedCategoryId,
    includeInactive: true,
  });

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  // KPI counts for current category scope
  const counts = useMemo(() => {
    let live = 0;
    let defaults = 0;
    let hidden = 0;
    for (const p of products) {
      if (p.is_virtual) defaults++;
      else if (!p.is_active) hidden++;
      else live++;
    }
    return { total: products.length, live, defaults, hidden };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter === "live" && (p.is_virtual || !p.is_active))
        return false;
      if (statusFilter === "default" && !p.is_virtual) return false;
      if (statusFilter === "hidden" && (p.is_virtual || p.is_active))
        return false;

      if (!q) return true;
      const cat = categoryMap.get(p.category_id);
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (cat?.name || "").toLowerCase().includes(q)
      );
    });
  }, [products, search, statusFilter, categoryMap]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [selectedCategoryId, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductItem | null>(null);
  const [form, setForm] = useState({
    category_id: "",
    name: "",
    slug: "",
    short_description: "",
    description: "",
    image_url: "",
    specifications: [] as ProductSpec[],
    featuresText: "",
    applicationsText: "",
    brands: [] as string[],
    is_active: true,
    sort_order: 10,
    seo_title: "",
    seo_description: "",
  });

  function openNew() {
    const defaultCatId =
      selectedCategoryId !== "all"
        ? selectedCategoryId
        : categories[0]?.id || "";
    const defaultCat = categoryMap.get(defaultCatId);

    setEditing(null);
    setForm({
      category_id: defaultCatId,
      name: "",
      slug: "",
      short_description: "",
      description: "",
      image_url: defaultCat?.image_url || "/images/cat-building-materials.jpg",
      specifications: [],
      featuresText: "",
      applicationsText: (defaultCat?.applications || []).join("\n"),
      brands: [],
      is_active: true,
      sort_order: products.length + 1,
      seo_title: "",
      seo_description: "",
    });
    setModalOpen(true);
  }

  function openEdit(item: ProductItem) {
    setEditing(item);
    setForm({
      category_id: item.category_id,
      name: item.name,
      slug: item.slug,
      short_description: item.short_description || "",
      description: item.description || "",
      image_url: item.image_url || "",
      specifications: item.specifications ? [...item.specifications] : [],
      featuresText: (item.features || []).join("\n"),
      applicationsText: (item.applications || []).join("\n"),
      brands: item.brands ? [...item.brands] : [],
      is_active: item.is_active !== false,
      sort_order: item.sort_order ?? 10,
      seo_title: item.seo_title || "",
      seo_description: item.seo_description || "",
    });
    setModalOpen(true);
  }

  function addSpecRow() {
    setForm((prev) => ({
      ...prev,
      specifications: [...prev.specifications, { label: "", value: "" }],
    }));
  }

  function updateSpecRow(idx: number, key: "label" | "value", val: string) {
    setForm((prev) => {
      const next = [...prev.specifications];
      next[idx] = { ...next[idx], [key]: val };
      return { ...prev, specifications: next };
    });
  }

  function removeSpecRow(idx: number) {
    setForm((prev) => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== idx),
    }));
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const cleanSpecs = form.specifications
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
      .filter((s) => s.label && s.value);

    const payload = {
      category_id: form.category_id,
      name: form.name.trim(),
      slug: slugify(form.slug || form.name),
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      image_url: form.image_url.trim(),
      gallery_urls: editing?.gallery_urls || [],
      specifications: cleanSpecs,
      features: form.featuresText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      applications: form.applicationsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      brands: form.brands.map((s) => s.trim()).filter(Boolean),
      is_active: form.is_active,
      sort_order: Number(form.sort_order) || 1,
      seo_title: form.seo_title.trim(),
      seo_description: form.seo_description.trim(),
    };

    if (editing && !editing.is_virtual) {
      await updateProduct.mutateAsync({ id: editing.id, patch: payload });
    } else {
      await createProduct.mutateAsync(payload);
    }
    setModalOpen(false);
  }

  const activeCategoryName =
    categoryMap.get(form.category_id)?.name || "Construction Materials";
  const autoSeoTitlePreview = form.name.trim()
    ? `${form.name.trim()} | ${activeCategoryName} Supplier in Dubai, UAE | JAS Middle East`
    : "Product Name | Category Supplier in Dubai, UAE | JAS Middle East";

  const statusTabs: { id: StatusFilter; label: string; count: number }[] = [
    { id: "all", label: "All", count: counts.total },
    { id: "live", label: "Live", count: counts.live },
    { id: "default", label: "Default", count: counts.defaults },
    { id: "hidden", label: "Hidden", count: counts.hidden },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCE6E4] pb-5">
        <div>
          <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#647B78]">
            PRODUCT CATALOG MANAGER
          </span>
          <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D1B1A]">
            Products
          </h1>
          <p className="mt-1 text-xs text-[#5B706D]">
            Manage product photos, short descriptions, technical specifications,
            and SEO detail pages.
          </p>
        </div>
        <Button
          variant="dark"
          className="rounded-xl self-start sm:self-auto"
          onClick={openNew}
          iconLeft={<Plus className="h-4 w-4" />}
        >
          Add Product
        </Button>
      </div>

      {/* E-Commerce KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card className="p-4 rounded-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E7471]">
            Total Products
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#0D1B1A] tabular-nums">
            {counts.total}
          </p>
        </Card>
        <Card className="p-4 rounded-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0B7A6E]">
            Live &amp; Customized
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#042B29] tabular-nums">
            {counts.live}
          </p>
        </Card>
        <Card className="p-4 rounded-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
            Default (Needs Photo)
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-700 tabular-nums">
            {counts.defaults}
          </p>
        </Card>
        <Card className="p-4 rounded-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E7471]">
            Categories
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#0D1B1A] tabular-nums">
            {categories.length}
          </p>
        </Card>
      </div>

      {/* E-Commerce Catalog Toolbar + Table/Grid Container */}
      <Card className="rounded-2xl overflow-hidden">
        {/* Top Tabs + View Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8F0EE] px-4 py-3 bg-[#FAFDFC]">
          <div className="flex flex-wrap items-center gap-1.5">
            {statusTabs.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                    active
                      ? "bg-[#042B29] text-white"
                      : "text-[#4C605E] hover:bg-[#EDF3F2] hover:text-[#0D1B1A]"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#E6EEEC] text-[#4C605E]"
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center rounded-lg border border-[#DCE6E4] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
                viewMode === "table"
                  ? "bg-[#0B7A6E] text-white"
                  : "text-[#5B706D] hover:text-[#0D1B1A]"
              )}
              aria-label="Table view"
            >
              <List className="h-3.5 w-3.5" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
                viewMode === "grid"
                  ? "bg-[#0B7A6E] text-white"
                  : "text-[#5B706D] hover:text-[#0D1B1A]"
              )}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
          </div>
        </div>

        {/* Category Filter + Search Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-4 border-b border-[#E8F0EE] bg-white">
          <div className="md:col-span-5">
            <ModernSelect
              value={selectedCategoryId}
              onChange={(val) => setSelectedCategoryId(val)}
              searchPlaceholder="Filter categories..."
              options={[
                {
                  value: "all",
                  label: "All Product Categories",
                  meta: `${categories.length}`,
                },
                ...categories.map((cat) => ({
                  value: cat.id,
                  label: cat.name,
                  meta: `${cat.products.length}`,
                })),
              ]}
            />
          </div>
          <div className="md:col-span-7 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B827F]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name, slug, or category..."
              className="w-full rounded-xl border border-[#D4E0DE] bg-[#FAFDFC] py-2.5 pl-10 pr-4 text-sm text-[#0D1B1A] focus:bg-white focus:border-[#0B7A6E] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Content Body */}
        {isLoading ? (
          <div className="p-12 text-center text-sm text-[#58706D]">
            Loading products...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="mx-auto h-10 w-10 text-[#9EB8B5] mb-3" />
            <p className="text-sm font-bold text-[#0D1B1A]">
              No products match your filter
            </p>
            <p className="mt-1 text-xs text-[#5B706D]">
              Try switching status tabs, clearing your search, or adding a new
              product.
            </p>
          </div>
        ) : viewMode === "table" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8F0EE] bg-[#F8FAFA] text-[11px] font-bold uppercase tracking-wider text-[#5E7471]">
                  <th className="py-3 pl-5 pr-3">Product</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3 hidden sm:table-cell">Specs</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F2] text-sm">
                {paginated.map((item) => {
                  const cat = categoryMap.get(item.category_id);
                  const liveUrl = cat
                    ? `/products/${cat.slug}/${item.slug}`
                    : null;
                  const specsCount = item.specifications?.length || 0;

                  return (
                    <tr
                      key={item.id}
                      className="group hover:bg-[#F7FBFA] transition-colors"
                    >
                      {/* Product Thumbnail + Name */}
                      <td className="py-3 pl-5 pr-3">
                        <div className="flex items-center gap-3.5 min-w-[220px]">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#DCE6E4] bg-[#EDF2F1]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={
                                item.image_url ||
                                cat?.image_url ||
                                "/images/cat-building-materials.jpg"
                              }
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="text-left text-sm font-bold text-[#0D1B1A] hover:text-[#0B7A6E] transition-colors line-clamp-1 cursor-pointer"
                            >
                              {item.name}
                            </button>
                            <p className="text-[11px] font-mono text-[#738A87] truncate max-w-[260px]">
                              /{cat?.slug || "products"}/{item.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-lg bg-[#EFF5F4] px-2.5 py-1 text-xs font-semibold text-[#1D3B38]">
                          {cat?.short_name || cat?.name || "—"}
                        </span>
                      </td>

                      {/* Specs / Content indicator */}
                      <td className="py-3 px-3 whitespace-nowrap hidden sm:table-cell">
                        <span className="text-xs text-[#5B706D]">
                          {specsCount > 0
                            ? `${specsCount} spec${specsCount > 1 ? "s" : ""}`
                            : item.short_description
                              ? "Summary added"
                              : "Auto-generated"}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        {item.is_virtual ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            Default
                          </span>
                        ) : !item.is_active ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                            Hidden
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Live
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 pl-3 pr-5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {liveUrl && (
                            <a
                              href={liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="View live product page"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE6E4] bg-white text-[#4C605E] hover:border-[#0B7A6E] hover:text-[#0B7A6E] transition-colors"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEdit(item)}
                            iconLeft={<Pencil className="h-3.5 w-3.5" />}
                          >
                            {item.is_virtual ? "Customize" : "Edit"}
                          </Button>
                          {!item.is_virtual && (
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => deleteProduct.mutate(item.id)}
                              aria-label={`Delete ${item.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Grid View */
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {paginated.map((item) => {
              const cat = categoryMap.get(item.category_id);
              const liveUrl = cat ? `/products/${cat.slug}/${item.slug}` : null;

              return (
                <div
                  key={item.id}
                  className="overflow-hidden flex flex-col rounded-xl border border-[#E2EAE9] bg-white hover:border-[#0B7A6E]/50 hover:shadow-md transition-all"
                >
                  <div className="relative h-36 bg-[#EDF2F1]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        item.image_url ||
                        cat?.image_url ||
                        "/images/cat-building-materials.jpg"
                      }
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute right-2 top-2">
                      {item.is_virtual ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-300">
                          Default
                        </span>
                      ) : !item.is_active ? (
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          Hidden
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#35C6B3] px-2 py-0.5 text-[10px] font-bold text-[#042B29]">
                          Live
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B7A6E]">
                      {cat?.short_name || cat?.name}
                    </span>
                    <h3 className="mt-0.5 text-sm font-bold text-[#0D1B1A] line-clamp-1">
                      {item.name}
                    </h3>
                    <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-[#EFF4F3]">
                      {liveUrl ? (
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B7A6E] hover:underline"
                        >
                          View <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span />
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEdit(item)}
                        iconLeft={<Pencil className="h-3 w-3" />}
                      >
                        {item.is_virtual ? "Customize" : "Edit"}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Footer */}
        {filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8F0EE] bg-[#FAFDFC] px-5 py-3 text-xs text-[#5B706D]">
            <span>
              Showing{" "}
              <strong className="text-[#0D1B1A]">
                {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filtered.length)}
              </strong>{" "}
              of <strong className="text-[#0D1B1A]">{filtered.length}</strong>{" "}
              products
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCE6E4] bg-white px-3 py-1.5 font-semibold text-[#0D1B1A] hover:border-[#0B7A6E] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <span className="font-semibold text-[#0D1B1A] tabular-nums">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCE6E4] bg-white px-3 py-1.5 font-semibold text-[#0D1B1A] hover:border-[#0B7A6E] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Add / Edit Product Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Product: ${editing.name}` : "Add New Product"}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ModernSelect
              label="Product Category"
              required
              value={form.category_id}
              onChange={(val) => setForm({ ...form, category_id: val })}
              placeholder="Select category..."
              searchPlaceholder="Search category..."
              options={categories.map((cat) => ({
                value: cat.id,
                label: cat.name,
              }))}
            />

            <Input
              label="Product Name *"
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  name,
                  slug:
                    !editing || prev.slug === slugify(prev.name)
                      ? slugify(name)
                      : prev.slug,
                }));
              }}
              placeholder="e.g. PP Corrugated Sheets"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <Input
                label="URL Slug (auto-generated)"
                value={form.slug}
                onChange={(e) =>
                  setForm({ ...form, slug: slugify(e.target.value) })
                }
                placeholder="pp-corrugated-sheets"
              />
            </div>
            <Input
              label="Display Order"
              type="number"
              value={String(form.sort_order)}
              onChange={(e) =>
                setForm({ ...form, sort_order: Number(e.target.value) || 1 })
              }
            />
          </div>

          <ImageUploader
            label="Product Photo"
            value={form.image_url}
            onChange={(url) => setForm({ ...form, image_url: url })}
          />

          <Input
            label="Short Description (shown beside product image)"
            value={form.short_description}
            onChange={(e) =>
              setForm({ ...form, short_description: e.target.value })
            }
            placeholder="Lightweight, waterproof twin-wall polypropylene floor protection sheets..."
          />

          <Textarea
            label="Full Product Overview"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Detailed description of the product, material grade, sizes, and UAE project supply..."
          />

          {/* Technical Specifications */}
          <div className="rounded-xl border border-[#DCE6E4] bg-[#F8FAFA] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0B7A6E]">
                  Detailed Specifications
                </h3>
                <p className="text-[11px] text-[#5B706D]">
                  Add key-value rows (e.g. Thickness: 2mm – 5mm, Sheet Size:
                  1220 × 2440 mm).
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={addSpecRow}
                iconLeft={<Plus className="h-3.5 w-3.5" />}
              >
                Add Spec
              </Button>
            </div>

            {form.specifications.length > 0 && (
              <div className="space-y-2">
                {form.specifications.map((spec, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={spec.label}
                      onChange={(e) =>
                        updateSpecRow(idx, "label", e.target.value)
                      }
                      placeholder="Specification (e.g. Thickness)"
                      className="w-2/5 rounded-lg border border-[#D4E0DE] bg-white px-3 py-2 text-xs text-[#0D1B1A] focus:border-[#0B7A6E] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={spec.value}
                      onChange={(e) =>
                        updateSpecRow(idx, "value", e.target.value)
                      }
                      placeholder="Value (e.g. 2mm, 3mm, 4mm, 5mm)"
                      className="flex-1 rounded-lg border border-[#D4E0DE] bg-white px-3 py-2 text-xs text-[#0D1B1A] focus:border-[#0B7A6E] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeSpecRow(idx)}
                      className="rounded-lg p-2 text-[#7A8F8C] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      aria-label="Remove specification"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Textarea
              label="Key Features (one per line)"
              value={form.featuresText}
              onChange={(e) =>
                setForm({ ...form, featuresText: e.target.value })
              }
              placeholder={
                "Waterproof & impact resistant\nReusable across project phases\nEasy to cut & install"
              }
            />
            <Textarea
              label="Applications (one per line)"
              value={form.applicationsText}
              onChange={(e) =>
                setForm({ ...form, applicationsText: e.target.value })
              }
              placeholder={
                "Marble & tile floor protection\nCommercial fit-out projects\nWall & door protection"
              }
            />
          </div>

          <BrandMultiSelect
            label="Brand (Optional)"
            value={form.brands}
            onChange={(nextBrands) => setForm({ ...form, brands: nextBrands })}
            brands={allBrands}
            placeholder="Select brand(s) if applicable..."
            helperText="Optional — leave blank if this product has no specific brand. Selected brands enable storefront brand-wise filtering."
          />

          {/* Auto SEO Section */}
          <div className="rounded-xl border border-[#DCE6E4] bg-[#F8FAFA] p-4 space-y-3">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0B7A6E]">
                Auto-SEO Metadata
              </h3>
              <p className="text-[11px] text-[#5B706D] mt-0.5">
                Leave blank to auto-generate SEO title &amp; description for
                this detail page:
              </p>
              <p className="mt-1.5 rounded-lg bg-white border border-[#E2EAE9] px-3 py-2 text-xs font-semibold text-[#042B29]">
                Auto Title: {autoSeoTitlePreview}
              </p>
            </div>
            <Input
              label="Custom SEO Title (optional override)"
              value={form.seo_title}
              onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
              placeholder="Leave blank to use automatic SEO title"
            />
            <Textarea
              label="Custom SEO Meta Description (optional override)"
              value={form.seo_description}
              onChange={(e) =>
                setForm({ ...form, seo_description: e.target.value })
              }
              placeholder="Leave blank to auto-generate from product summary"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-[#0D1B1A] cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) =>
                setForm({ ...form, is_active: e.target.checked })
              }
              className="h-4 w-4 rounded accent-[#0B7A6E]"
            />
            Published (visible on website and sitemap)
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E6EEEC]">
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
              loading={createProduct.isPending || updateProduct.isPending}
              iconLeft={<Save className="h-4 w-4" />}
            >
              Save Product
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-sm text-[#58706D]">Loading products...</div>
      }
    >
      <AdminProductsContent />
    </Suspense>
  );
}
