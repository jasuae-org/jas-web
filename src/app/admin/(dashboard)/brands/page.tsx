"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge, Card } from "@/components/ui/Primitives";
import { Input } from "@/components/ui/FormFields";
import { Modal } from "@/components/ui/Modal";
import { ImageUploader } from "@/components/ui/ImageUploader";
import {
  useBrands,
  useCreateBrand,
  useDeleteBrand,
  useUpdateBrand,
} from "@/lib/queries";
import type { BrandItem } from "@/types/cms";

export default function AdminBrandsPage() {
  const { data: brands = [] } = useBrands();
  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const deleteBrand = useDeleteBrand();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BrandItem | null>(null);
  const [form, setForm] = useState({
    name: "",
    category_group: "Building Materials",
    logo_url: "",
    accent_color: "#042B29",
    is_featured: false,
  });

  function openNew() {
    setEditing(null);
    setForm({
      name: "",
      category_group: "Building Materials",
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
      category_group: brand.category_group,
      logo_url: brand.logo_url || "",
      accent_color: brand.accent_color || "#042B29",
      is_featured: brand.is_featured,
    });
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (editing) {
      await updateBrand.mutateAsync({
        id: editing.id,
        patch: {
          name: form.name,
          category_group: form.category_group,
          logo_url: form.logo_url || null,
          accent_color: form.accent_color,
          is_featured: form.is_featured,
        },
      });
    } else {
      await createBrand.mutateAsync({
        name: form.name,
        category_group: form.category_group,
        logo_url: form.logo_url || null,
        accent_color: form.accent_color,
        is_featured: form.is_featured,
        sort_order: brands.length + 1,
      });
    }
    setModalOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCE6E4] pb-5">
        <div>
          <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#647B78]">
            BRAND PORTFOLIO
          </span>
          <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D1B1A]">
            Partner Brands
          </h1>
        </div>
        <Button
          variant="dark"
          className="rounded-xl self-start sm:self-auto"
          onClick={openNew}
          iconLeft={<Plus className="h-4 w-4" />}
        >
          Add Brand
        </Button>
      </div>

      <Card className="overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F5F8F8] text-xs uppercase text-[#566C69] border-b border-[#E3ECEA]">
              <tr>
                <th className="px-4 py-3">Brand</th>
                <th className="px-4 py-3">Sector</th>
                <th className="px-4 py-3">Homepage Spotlight</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF3F2]">
              {brands.map((b) => (
                <tr key={b.id} className="hover:bg-[#FAFDFC]">
                  <td className="px-4 py-3 font-bold text-[#0D1B1A]">
                    {b.name}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4E6361]">
                    {b.category_group}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() =>
                        updateBrand.mutate({
                          id: b.id,
                          patch: { is_featured: !b.is_featured },
                        })
                      }
                      className="cursor-pointer"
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
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Brand: ${editing.name}` : "Add Partner Brand"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Brand Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="Product Sector"
            value={form.category_group}
            onChange={(e) =>
              setForm({ ...form, category_group: e.target.value })
            }
          />
          <ImageUploader
            label="Brand Logo (Optional)"
            value={form.logo_url}
            onChange={(url) => setForm({ ...form, logo_url: url })}
          />
          <label className="flex items-center gap-2 text-sm font-medium text-[#0D1B1A] cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) =>
                setForm({ ...form, is_featured: e.target.checked })
              }
              className="h-4 w-4 accent-[#0B7A6E]"
            />
            Feature on Homepage Brand Wall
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
              loading={createBrand.isPending || updateBrand.isPending}
              iconLeft={<Save className="h-4 w-4" />}
            >
              {editing ? "Save Changes" : "Add Brand"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
