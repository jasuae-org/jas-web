"use client";

import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useSiteSettings } from "@/lib/queries";
import { cn, toWhatsAppHref } from "@/lib/utils";
import type { SiteSettings } from "@/types/cms";

export function FloatingQuickBar({
  initialSettings,
}: {
  initialSettings?: SiteSettings;
}) {
  const pathname = usePathname();
  const { data: settings } = useSiteSettings(initialSettings);

  if (pathname.startsWith("/admin")) return null;

  const pathParts = pathname.split("/").filter(Boolean);
  const isProductDetailPage =
    pathParts[0] === "products" && pathParts.length >= 3;

  const whatsapp = settings?.mobile || settings?.phone || "+971 50 199 3476";

  return (
    <a
      href={toWhatsAppHref(
        whatsapp,
        "Hello JAS Middle East, I would like to request a quotation for construction materials."
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
      className={cn(
        "fixed bottom-5 right-5 z-40 h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_rgba(37,211,102,0.38)] hover:bg-[#1EBE5D] hover:scale-105 transition-all",
        isProductDetailPage ? "hidden sm:flex" : "flex"
      )}
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
