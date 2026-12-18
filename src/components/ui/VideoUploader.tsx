"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2,
  Film,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const MAX_VIDEO_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function VideoUploader({
  value,
  onChange,
  folder = "jas-middle-east/videos",
  label = "Hero Background Video (Cloudinary)",
}: {
  value?: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [removing, setRemoving] = useState(false);
  const [uploadedInfo, setUploadedInfo] = useState<{
    size: number;
    duration?: number;
  } | null>(null);

  async function deleteCloudinaryVideo(url: string) {
    if (!url || !url.includes("res.cloudinary.com")) return;
    await fetch("/api/upload/video-signature", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    }).catch(() => {});
  }

  async function handleFile(file: File) {
    if (!file.type.startsWith("video/")) {
      toast.error("Please select a video file (MP4, WebM, or MOV)");
      return;
    }
    if (file.size > MAX_VIDEO_SIZE_BYTES) {
      toast.error("Video must be 100 MB or smaller for fast web streaming");
      return;
    }

    setUploading(true);
    setProgress(0);
    setUploadedInfo(null);

    try {
      // Step 1: Request short-lived Cloudinary upload signature from admin-protected API
      const sigRes = await fetch("/api/upload/video-signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder }),
      });
      const sigData = await sigRes.json();
      if (!sigRes.ok) {
        throw new Error(
          sigData.error || "Failed to authorize Cloudinary video upload"
        );
      }

      const { signature, timestamp, folder: signedFolder, cloudName, apiKey } =
        sigData as {
          signature: string;
          timestamp: number;
          folder: string;
          cloudName: string;
          apiKey: string;
        };

      // Step 2: Upload directly from browser -> Cloudinary with real-time progress
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("signature", signature);
      formData.append("folder", signedFolder);

      const previousUrl = value;

      const uploaded = await new Promise<{
        secure_url: string;
        bytes?: number;
        duration?: number;
      }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open(
          "POST",
          `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`
        );

        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable) {
            const pct = Math.min(
              99,
              Math.round((evt.loaded / evt.total) * 100)
            );
            setProgress(pct);
          }
        };

        xhr.onload = () => {
          try {
            const json = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300 && json.secure_url) {
              setProgress(100);
              resolve(json);
            } else {
              reject(
                new Error(
                  json?.error?.message || "Cloudinary video upload failed"
                )
              );
            }
          } catch {
            reject(new Error("Unexpected response from Cloudinary"));
          }
        };

        xhr.onerror = () =>
          reject(new Error("Network error during Cloudinary video upload"));

        xhr.send(formData);
      });

      // Step 3: Clean up replaced Cloudinary video if any
      if (previousUrl && previousUrl !== uploaded.secure_url) {
        await deleteCloudinaryVideo(previousUrl);
      }

      setUploadedInfo({
        size: uploaded.bytes || file.size,
        duration: uploaded.duration,
      });
      onChange(uploaded.secure_url);
      toast.success("Hero video uploaded to Cloudinary");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Video upload failed"
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleRemove() {
    if (!value) return;
    setRemoving(true);
    try {
      await deleteCloudinaryVideo(value);
      setUploadedInfo(null);
      onChange("");
      toast.success("Hero video removed — using hero background photo");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold uppercase tracking-wide text-[#3D5250]">
          {label}
        </label>
        {value && (
          <button
            type="button"
            disabled={removing || uploading}
            onClick={handleRemove}
            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-50 cursor-pointer"
          >
            {removing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            Remove Video (Use Photo)
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {value && (
          <div className="relative h-24 w-40 shrink-0 overflow-hidden rounded-lg border border-[#D3DFDD] bg-[#041A1C]">
            <video
              src={value}
              muted
              loop
              playsInline
              controls
              className="h-full w-full object-cover"
            />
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
            uploading && "opacity-80 pointer-events-none"
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime,video/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />

          {uploading ? (
            <div className="w-full max-w-xs space-y-2">
              <div className="flex items-center justify-center gap-2 text-sm font-medium text-[#0B7A6E]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading to Cloudinary... {progress}%
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DCE6E4]">
                <div
                  className="h-full bg-[#0B7A6E] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <>
              <UploadCloud className="h-5 w-5 text-[#0B7A6E] mb-1" />
              <p className="text-xs font-semibold text-[#0D1B1A]">
                {value
                  ? "Click or drop a new video to replace current hero video"
                  : "Click or drop a hero video here (MP4 / WebM)"}
              </p>
              <p className="text-[11px] text-[#6B807D] mt-0.5 flex items-center gap-1">
                <Film className="h-3 w-3 text-[#35C6B3]" />
                Stored &amp; streamed via Cloudinary CDN • Auto-plays muted &amp;
                looped (max 100 MB)
              </p>
            </>
          )}
        </div>
      </div>

      {uploadedInfo && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span>
            Video ready on Cloudinary ({formatSize(uploadedInfo.size)}
            {uploadedInfo.duration
              ? ` • ${Math.round(uploadedInfo.duration)}s`
              : ""}
            )
          </span>
        </div>
      )}
    </div>
  );
}
