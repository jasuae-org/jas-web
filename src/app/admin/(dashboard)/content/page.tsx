"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Primitives";
import { Input, Textarea } from "@/components/ui/FormFields";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { VideoUploader } from "@/components/ui/VideoUploader";
import {
  useSiteSettings,
  useUpdateSiteSettings,
} from "@/lib/queries";
import type { SiteSettings } from "@/types/cms";

export default function AdminContentPage() {
  const { data: settings } = useSiteSettings();
  const updateSettings = useUpdateSiteSettings();

  const [form, setForm] = useState<SiteSettings | null>(null);

  useEffect(() => {
    if (settings && !form) {
      setForm({ ...settings });
    }
  }, [settings, form]);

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
          label="Hero Background Photo (Fallback / Video Poster)"
          value={form.hero_image_url}
          onChange={(url) => {
            const next = { ...form, hero_image_url: url };
            setForm(next);
            updateSettings.mutate(next);
          }}
        />
        <VideoUploader
          label="Hero Background Video (Optional — Overrides Photo)"
          value={form.hero_video_url || ""}
          onChange={(url) => {
            const next = { ...form, hero_video_url: url };
            setForm(next);
            updateSettings.mutate(next);
          }}
        />
      </Card>

      {/* Contact Details */}
      <Card className="p-6 rounded-2xl space-y-4">
        <h2 className="text-base font-bold text-[#0D1B1A]">
          Contact Details &amp; Location Photo
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Phone Number"
            placeholder="+971 4 000 0000"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="WhatsApp Number"
            placeholder="+971 50 199 3476"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
          />
          <Input
            label="Sales Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            label="Office Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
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
