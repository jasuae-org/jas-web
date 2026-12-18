"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { Package, Pencil, Plus, Save, Search, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Primitives";
import { Input, Textarea } from "@/components/ui/FormFields";
import { Modal } from "@/components/ui/Modal";
import { ImageUploader } from "@/components/ui/ImageUploader";
import {
  useCreateCategory,
  useDeleteCategory,
  useProductCategories,
  useUpdateCategory,
} from "@/lib/queries";
import type { ProductCategory } from "@/types/cms";

export default function AdminCategoriesPage() {
  const { data: categories = [] } = useProductCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductCategory | null>(null);
  const [form, setForm] = useState({
    code: "",
    name: "",
    short_name: "",
    slug: "",
    description: "",
    productsText: "",
    applicationsText: "",
    brandsText: "",
    image_url: "",
    is_featured: false,
    sort_order: 20,
    seo_title: "",
    seo_description: "",
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.short_name.toLowerCase().includes(q) ||
        c.products.some((p) => p.toLowerCase().includes(q))
    );
  }, [categories, search]);

  function openNew() {
    setEditing(null);
    setForm({
      code: String(categories.length + 1).padStart(2, "0"),
      name: "",
      short_name: "",
      slug: "",
      description: "",
      productsText: "",
      applicationsText: "",
      brandsText: "",
      image_url: "/images/cat-building-materials.jpg",
      is_featured: false,
      sort_order: categories.length + 1,
      seo_title: "",
      seo_description: "",
    });
    setModalOpen(true);
  }

  function openEdit(cat: ProductCategory) {
    setEditing(cat);
    setForm({
      code: cat.code,
      name: cat.name,
      short_name: cat.short_name,
      slug: cat.slug,
      description: cat.description,
      productsText: cat.products.join("\n"),
      applicationsText: (cat.applications || []).join("\n"),
      brandsText: cat.brands.join(", "),
      image_url: cat.image_url,
      is_featured: cat.is_featured,
      sort_order: cat.sort_order,
      seo_title: cat.seo_title || "",
      seo_description: cat.seo_description || "",
    });
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const payload = {
      code: form.code,
      name: form.name,
      short_name: form.short_name || form.name,
      slug:
        form.slug ||
        form.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
      description: form.description,
      products: form.productsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      applications: form.applicationsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      brands: form.brandsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      image_url: form.image_url,
      is_featured: form.is_featured,
      sort_order: Number(form.sort_order),
      seo_title: form.seo_title,
      seo_description: form.seo_description,
    };

    if (editing) {
      await updateCategory.mutateAsync({ id: editing.id, patch: payload });
    } else {
      await createCategory.mutateAsync(payload);
    }
    setModalOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCE6E4] pb-5">
        <div>
          <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#647B78]">
            CATALOG MANAGER
          </span>
          <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D1B1A]">
            Product Categories
          </h1>
        </div>
        <Button
          variant="dark"
          className="rounded-xl self-start sm:self-auto"
          onClick={openNew}
          iconLeft={<Plus className="h-4 w-4" />}
        >
          Add Category
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B807D]" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search categories or products..."
          className="w-full rounded-xl border border-[#D4E0DE] bg-white py-2.5 pl-10 pr-4 text-sm text-[#0D1B1A] focus:border-[#0B7A6E] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((cat) => (
          <Card
            key={cat.id}
            className="overflow-hidden flex flex-col rounded-2xl"
          >
            <div className="relative h-36 bg-[#EDF2F1]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.image_url}
                alt={cat.name}
                className="h-full w-full object-cover"
              />
              {cat.is_featured && (
                <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#35C6B3] px-2.5 py-0.5 text-[10px] font-bold text-[#042B29]">
                  <Star className="h-3 w-3 fill-current" /> Featured
                </span>
              )}
            </div>

            <div className="p-4 flex-1 flex flex-col">
              <h2 className="text-sm font-bold text-[#0D1B1A]">{cat.name}</h2>
              <p className="text-xs text-[#5B706D] mt-1 line-clamp-2">
                {cat.description}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium text-[#0B7A6E]">
                  {cat.products.length} products • {cat.brands.length} brands
                </p>
                <Link
                  href={`/admin/products?category=${cat.id}`}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#042B29] hover:text-[#0B7A6E] transition-colors"
                >
                  <Package className="h-3 w-3" />
                  Manage Products
                </Link>
              </div>

              <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#EFF4F3]">
                <button
                  type="button"
                  onClick={() =>
                    updateCategory.mutate({
                      id: cat.id,
                      patch: { is_featured: !cat.is_featured },
                    })
                  }
                  className="text-xs font-semibold text-[#0B7A6E] hover:underline cursor-pointer"
                >
                  {cat.is_featured ? "Unfeature" : "Feature on Homepage"}
                </button>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(cat)}
                    iconLeft={<Pencil className="h-3.5 w-3.5" />}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => deleteCategory.mutate(cat.id)}
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit: ${editing.name}` : "Add Product Category"}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Category Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <Input
              label="Short Display Name"
              value={form.short_name}
              onChange={(e) => setForm({ ...form, short_name: e.target.value })}
            />
          </div>

          <Textarea
            label="Category Description *"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />

          <ImageUploader
            label="Category Photo"
            value={form.image_url}
            onChange={(url) => setForm({ ...form, image_url: url })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Textarea
              label="Products Included (one per line)"
              value={form.productsText}
              onChange={(e) =>
                setForm({ ...form, productsText: e.target.value })
              }
            />
            <Textarea
              label="Applications (optional, one per line)"
              value={form.applicationsText}
              onChange={(e) =>
                setForm({ ...form, applicationsText: e.target.value })
              }
            />
          </div>

          <Input
            label="Major Brands (comma separated)"
            value={form.brandsText}
            onChange={(e) => setForm({ ...form, brandsText: e.target.value })}
            placeholder="Bosch, Makita, DeWalt, Stanley"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="SEO Page Title (Optional)"
              value={form.seo_title}
              onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
            />
            <Input
              label="Display Order"
              type="number"
              value={form.sort_order}
              onChange={(e) =>
                setForm({ ...form, sort_order: Number(e.target.value) })
              }
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-[#0D1B1A] cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) =>
                setForm({ ...form, is_featured: e.target.checked })
              }
              className="h-4 w-4 accent-[#0B7A6E]"
            />
            Show in Homepage Featured Carousel
          </label>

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
              loading={createCategory.isPending || updateCategory.isPending}
              iconLeft={<Save className="h-4 w-4" />}
            >
              Save Category
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
