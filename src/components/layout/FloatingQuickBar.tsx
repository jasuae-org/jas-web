"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { QuoteModal } from "@/components/forms/QuoteModal";
import { useSiteSettings } from "@/lib/queries";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/types/cms";

export function FloatingQuickBar({
  initialSettings,
}: {
  initialSettings?: SiteSettings;
}) {
  const pathname = usePathname();
  const { data: settings } = useSiteSettings(initialSettings);
  const [quoteOpen, setQuoteOpen] = useState(false);

  if (pathname.startsWith("/admin")) return null;

  const pathParts = pathname.split("/").filter(Boolean);
  const isProductDetailPage =
    pathParts[0] === "products" && pathParts.length >= 3;

  const mobile = settings?.mobile || "+971 50 199 3476";
  const cleanDigits = mobile.replace(/\D/g, "").replace(/^00/, "");
  const whatsappNumber = cleanDigits.startsWith("971")
    ? cleanDigits
    : `971${cleanDigits.replace(/^0/, "")}`;

  return (
    <>
      {/* Desktop & Mobile Floating Conversion Pill (hidden on mobile product detail pages) */}
      <div
        className={cn(
          "fixed bottom-4 right-4 left-4 sm:left-auto z-40 items-center justify-between sm:justify-end gap-2 rounded-2xl border border-[#DCE6E4] bg-white/95 p-1.5 pl-3.5 shadow-[0_12px_36px_rgba(4,43,41,0.16)] backdrop-blur-md",
          isProductDetailPage ? "hidden sm:flex" : "flex"
        )}
      >
        <a
          href={`tel:+${whatsappNumber}`}
          className="flex flex-col leading-tight pr-1 group"
        >
          <span className="text-[10px] font-medium text-[#647B78]">
            Need help?
          </span>
          <span className="text-xs sm:text-[13px] font-extrabold tracking-tight text-[#0D1B1A] group-hover:text-[#0B7A6E] transition-colors inline-flex items-center gap-1">
            <Phone className="h-3 w-3 text-[#0B7A6E] sm:hidden" />
            {mobile}
          </span>
        </a>

        <div className="flex items-center gap-1.5">
          <a
            href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
              "Hello JAS Middle East, I would like to request a quotation for construction materials."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#CBEFD8] bg-[#EFFCF3] text-[#1EA851] hover:bg-[#25D366] hover:border-[#25D366] hover:text-white transition-colors"
          >
            <WhatsAppIcon className="h-5 w-5" />
          </a>

          <button
            type="button"
            onClick={() => setQuoteOpen(true)}
            className="h-10 rounded-xl bg-[#042B29] px-4 text-xs sm:text-[13px] font-bold text-white hover:bg-[#0B7A6E] transition-colors cursor-pointer whitespace-nowrap"
          >
            Get a Quote
          </button>
        </div>
      </div>

      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </>
  );
}
