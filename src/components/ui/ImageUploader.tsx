"use client";

import { useRef, useState } from "react";
import { UploadCloud, CheckCircle2, Loader2, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  convertImageToWebP,
  formatFileSize,
} from "@/lib/image-optimizer";
import type { UploadResult } from "@/types/cms";
import { cn } from "@/lib/utils";

export function ImageUploader({
  value,
  onChange,
  folder = "jas-middle-east",
  label = "Upload Photo",
  previewFit = "cover",
  allowRemove = true,
}: {
  value?: string;
  onChange: (url: string, meta?: UploadResult) => void;
  folder?: string;
  label?: string;
  previewFit?: "cover" | "contain";
  allowRemove?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [stats, setStats] = useState<{
    original: number;
    compressed: number;
    savings: number;
    storage: string;
  } | null>(null);

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (JPG, PNG, WebP, AVIF)");
      return;
    }

    setUploading(true);
    try {
      // Step 1: Browser-side WebP conversion before upload (smaller payload, zero quality loss)
      const optimized = await convertImageToWebP(file, {
        maxWidth: 1800,
        maxHeight: 1400,
        quality: 0.86,
      });

      // Step 2: Upload optimized WebP to /api/upload -> Sharp verify -> Cloudinary WebP CDN
      const formData = new FormData();
      formData.append("file", optimized.file);
      formData.append("folder", folder);
      formData.append("originalSize", String(optimized.originalSize));
      if (value) {
        formData.append("previousUrl", value);
      }

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      const result = data as UploadResult;
      setStats({
        original: result.original_size,
        compressed: result.compressed_size,
        savings: result.savings_percent,
        storage: result.storage,
      });
      onChange(result.url, result);

      toast.success("Photo uploaded and optimized");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image optimization failed"
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleRemove() {
    if (!value || removing) return;
    setRemoving(true);
    try {
      if (value.includes("res.cloudinary.com")) {
        await fetch("/api/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: value }),
        });
      }
      setStats(null);
      onChange("");
      toast.success("Image removed");
    } catch {
      toast.error("Failed to remove image");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wide text-[#3D5250]">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {value && (
          <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-[#D3DFDD] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Preview"
              className={cn(
                "h-full w-full",
                previewFit === "contain" ? "object-contain p-2" : "object-cover"
              )}
            />
            {allowRemove && (
              <button
                type="button"
                onClick={handleRemove}
                disabled={removing}
                title="Remove image"
                aria-label="Remove image"
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-md bg-white/95 text-red-600 border border-red-200 shadow-xs hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
              >
                {removing ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Trash2 className="h-3 w-3" />
                )}
              </button>
            )}
          </div>
        )}

        <div
          onClick={() => !uploading && inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) handleFile(f);
          }}
          className={cn(
            "flex-1 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#C7D6D4] bg-[#F8FAFA] px-4 py-4 text-center transition-colors cursor-pointer hover:border-[#0B7A6E] hover:bg-[#F0F7F6]",
            uploading && "opacity-70 pointer-events-none"
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />

          {uploading ? (
            <div className="flex items-center gap-2 text-sm font-medium text-[#0B7A6E]">
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading photo...
            </div>
          ) : (
            <>
              <UploadCloud className="h-5 w-5 text-[#0B7A6E] mb-1" />
              <p className="text-xs font-semibold text-[#0D1B1A]">
                Click or drop a photo here to upload
              </p>
              <p className="text-[11px] text-[#6B807D] mt-0.5 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-[#35C6B3]" />
                Automatically optimized for fast website loading
              </p>
            </>
          )}
        </div>
      </div>

      {stats && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span>
            Photo ready ({formatFileSize(stats.compressed)} • {stats.savings}%
            smaller)
          </span>
        </div>
      )}
    </div>
  );
}
