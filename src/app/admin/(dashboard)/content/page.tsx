"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Primitives";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { ImageUploader } from "@/components/ui/ImageUploader";
import {
  useProductCategories,
  useSiteSettings,
  useUpdateSiteSettings,
} from "@/lib/queries";
import type { HeroCardItem, SiteSettings } from "@/types/cms";

export default function AdminContentPage() {
  const { data: settings } = useSiteSettings();
  const { data: categories = [] } = useProductCategories();
  const updateSettings = useUpdateSiteSettings();

  const [form, setForm] = useState<SiteSettings | null>(null);

  useEffect(() => {
    if (settings && !form) {
      const fallbackUrls = [
        "https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=80",
      ];
      const defaultCards: HeroCardItem[] =
        settings.hero_cards && settings.hero_cards.length === 3
          ? settings.hero_cards.map((c, idx) => ({
              ...c,
              image_url:
                !c.image_url || c.image_url.startsWith("/uploads/")
                  ? fallbackUrls[idx]
                  : c.image_url,
            }))
          : [
              {
                title: "PP Corrugated Sheets",
                image_url: fallbackUrls[0],
                link_url: "/products/floor-protection-surface-protection",
              },
              {
                title: "Hardware & Power Tools",
                image_url: fallbackUrls[1],
                link_url: "/products/power-tools",
              },
              {
                title: "Electrical & Lighting",
                image_url: fallbackUrls[2],
                link_url: "/products/electrical-materials",
              },
            ];
      setForm({ ...settings, hero_cards: defaultCards });
    }
  }, [settings, form]);

  function updateHeroCard(
    index: number,
    patch: Partial<HeroCardItem>,
    autoSave = false
  ) {
    setForm((prev) => {
      if (!prev) return prev;
      const cards = [...(prev.hero_cards || [])];
      cards[index] = { ...cards[index], ...patch };
      const next = { ...prev, hero_cards: cards };
      if (autoSave) {
        updateSettings.mutate(next);
      }
      return next;
    });
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    await updateSettings.mutateAsync(form);
  }

  if (!form) {
    return (
      <div className="py-12 text-sm text-[#58706D]">
        Loading website content...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCE6E4] pb-5">
        <div>
          <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#647B78]">
            WEBSITE SETTINGS
          </span>
          <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D1B1A]">
            Site Content &amp; SEO
          </h1>
        </div>
        <Button
          type="submit"
          variant="dark"
          className="rounded-xl self-start sm:self-auto"
          loading={updateSettings.isPending}
          iconLeft={<Save className="h-4 w-4" />}
        >
          Save Changes
        </Button>
      </div>

      {/* Hero Banner */}
      <Card className="p-6 rounded-2xl space-y-4">
        <h2 className="text-base font-bold text-[#0D1B1A]">
          Homepage Hero Banner
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Main Headline"
            value={form.hero_title_prefix}
            onChange={(e) =>
              setForm({ ...form, hero_title_prefix: e.target.value })
            }
          />
          <Input
            label="Highlighted Word"
            value={form.hero_title_highlight}
            onChange={(e) =>
              setForm({ ...form, hero_title_highlight: e.target.value })
            }
          />
        </div>
        <Textarea
          label="Hero Subtitle"
          value={form.hero_subtitle}
          onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })}
        />
        <ImageUploader
          label="Hero Background Photo"
          value={form.hero_image_url}
          onChange={(url) => {
            const next = { ...form, hero_image_url: url };
            setForm(next);
            updateSettings.mutate(next);
          }}
        />
      </Card>

      {/* 3 Hero Floating Cards */}
      <Card className="p-6 rounded-2xl space-y-5">
        <div>
          <h2 className="text-base font-bold text-[#0D1B1A]">
            Hero Highlight Cards (3 Cards)
          </h2>
          <p className="text-xs text-[#556B68] mt-0.5">
            Update the title, linked category, or photo for each of the 3
            featured cards on the right side of the homepage banner.
          </p>
        </div>

        <div className="space-y-5">
          {(form.hero_cards || []).slice(0, 3).map((card, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#DCE6E4] bg-[#F8FAFA] p-4 space-y-4"
            >
              <span className="block text-xs font-extrabold uppercase tracking-wider text-[#0B7A6E]">
                {idx === 0
                  ? "Card 01 — Featured Large Card"
                  : `Card 0${idx + 1} — Compact Card`}
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Card Title"
                  value={card.title}
                  onChange={(e) =>
                    updateHeroCard(idx, { title: e.target.value })
                  }
                  required
                />
                <Select
                  label="Link to Category"
                  value={card.link_url}
                  onChange={(e) =>
                    updateHeroCard(idx, { link_url: e.target.value })
                  }
                >
                  <option value="/products">All Products</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={`/products/${cat.slug}`}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
              </div>

              <ImageUploader
                label={`Card 0${idx + 1} Photo`}
                value={card.image_url}
                onChange={(url) => updateHeroCard(idx, { image_url: url }, true)}
              />
            </div>
          ))}
        </div>
      </Card>

      {/* Contact Details */}
      <Card className="p-6 rounded-2xl space-y-4">
        <h2 className="text-base font-bold text-[#0D1B1A]">
          Contact Details &amp; Location Photo
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Phone / WhatsApp Number"
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value, mobile: e.target.value })
            }
          />
          <Input
            label="Sales Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <div className="md:col-span-2">
            <Input
              label="Office Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
        </div>
        <ImageUploader
          label="Contact Section Photo"
          value={form.skyline_image_url}
          onChange={(url) => {
            const next = { ...form, skyline_image_url: url };
            setForm(next);
            updateSettings.mutate(next);
          }}
        />
      </Card>

      {/* SEO Settings */}
      <Card className="p-6 rounded-2xl space-y-4">
        <h2 className="text-base font-bold text-[#0D1B1A]">
          Search Engine (SEO) Settings
        </h2>
        <Input
          label="Website Title"
          value={form.seo_title}
          onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
        />
        <Textarea
          label="Website Description"
          value={form.seo_description}
          onChange={(e) =>
            setForm({ ...form, seo_description: e.target.value })
          }
        />
      </Card>

      <div className="flex justify-end pb-6">
        <Button
          type="submit"
          variant="dark"
          size="lg"
          className="rounded-xl"
          loading={updateSettings.isPending}
          iconLeft={<Save className="h-4 w-4" />}
        >
          Save All Changes
        </Button>
      </div>
    </form>
  );
}
