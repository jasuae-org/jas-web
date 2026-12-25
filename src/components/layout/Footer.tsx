"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { JasLogo } from "@/components/brand/JasLogo";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useSiteSettings } from "@/lib/queries";
import { cn, toTelHref, toWhatsAppHref } from "@/lib/utils";
import type { SiteSettings } from "@/types/cms";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/products", label: "Products" },
  { href: "/partners", label: "Brands" },
  { href: "/contact", label: "Contact" },
];

const TOP_CATEGORIES = [
  {
    href: "/products/floor-protection-surface-protection",
    label: "PP Floor Protection Sheets",
  },
  { href: "/products/building-materials", label: "Building Materials" },
  { href: "/products/electrical-materials", label: "Electrical & Lighting" },
  { href: "/products/power-tools", label: "Power & Hand Tools" },
  { href: "/products/safety-materials-ppe", label: "Safety Materials & PPE" },
  { href: "/products/sanitary-plumbing", label: "Sanitary & Plumbing" },
  { href: "/products/fasteners", label: "Fasteners & Anchors" },
  { href: "/products/packing-materials", label: "Packing Materials" },
];

export function Footer({ initialSettings }: { initialSettings?: SiteSettings }) {
  const pathname = usePathname();
  const { data: settings } = useSiteSettings(initialSettings);
  const [openSection, setOpenSection] = useState<string | null>(null);

  if (pathname.startsWith("/admin")) return null;

  const pathParts = pathname.split("/").filter(Boolean);
  const isProductDetailPage =
    pathParts[0] === "products" && pathParts.length >= 3;

  const phone = settings?.phone || "+971 50 199 3476";
  const whatsapp = settings?.mobile || phone;
  const email = settings?.email || "sales@jasmeuae.com";
  const address = settings?.address || "Po Box - 40679, Deira - Dubai, U.A.E.";

  function toggleSection(id: string) {
    setOpenSection((prev) => (prev === id ? null : id));
  }

  return (
    <footer className="bg-[#042B29] text-white border-t border-white/10">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-12 pb-10 lg:pt-16 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Column 1: Brand Identity */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" aria-label="JAS Middle East">
              <JasLogo variant="dark" />
            </Link>
            <p className="text-xs sm:text-[13.5px] leading-relaxed text-[#B2CAC7] max-w-sm">
              Dubai-based one-stop supplier of building materials, hardware,
              electrical, plumbing, PP floor protection, power tools, safety PPE,
              and industrial products across all seven UAE Emirates.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold text-[#9CE3D9]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#35C6B3]" />
              Serving Contractors, MEP, Fit-Out &amp; Facility Management
            </div>
          </div>

          {/* Column 2: Quick Links (Mobile Accordion / Desktop Open) */}
          <div className="lg:col-span-2 border-t border-white/10 pt-4 lg:border-t-0 lg:pt-0">
            <button
              type="button"
              onClick={() => toggleSection("company")}
              className="flex w-full items-center justify-between text-left lg:pointer-events-none"
              aria-expanded={openSection === "company"}
            >
              <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#35C6B3]">
                Company
              </h3>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-[#9ED9D1] transition-transform lg:hidden",
                  openSection === "company" && "rotate-180"
                )}
              />
            </button>
            <ul
              className={cn(
                "mt-4 space-y-2.5 text-[13px] text-[#CBE0DD]",
                openSection === "company" ? "block" : "hidden lg:block"
              )}
            >
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-[#35C6B3] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Top Supply Divisions (Mobile Accordion / Desktop Open) */}
          <div className="lg:col-span-3 border-t border-white/10 pt-4 lg:border-t-0 lg:pt-0">
            <button
              type="button"
              onClick={() => toggleSection("products")}
              className="flex w-full items-center justify-between text-left lg:pointer-events-none"
              aria-expanded={openSection === "products"}
            >
              <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#35C6B3]">
                Product Divisions
              </h3>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-[#9ED9D1] transition-transform lg:hidden",
                  openSection === "products" && "rotate-180"
                )}
              />
            </button>
            <ul
              className={cn(
                "mt-4 space-y-2.5 text-[13px] text-[#CBE0DD]",
                openSection === "products" ? "block" : "hidden lg:block"
              )}
            >
              {TOP_CATEGORIES.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-[#35C6B3] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Details (Mobile Accordion / Desktop Open) */}
          <div className="lg:col-span-3 border-t border-white/10 pt-4 lg:border-t-0 lg:pt-0">
            <button
              type="button"
              onClick={() => toggleSection("contact")}
              className="flex w-full items-center justify-between text-left lg:pointer-events-none"
              aria-expanded={openSection === "contact"}
            >
              <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#35C6B3]">
                Dubai Head Office
              </h3>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-[#9ED9D1] transition-transform lg:hidden",
                  openSection === "contact" && "rotate-180"
                )}
              />
            </button>
            <ul
              className={cn(
                "mt-4 space-y-3 text-[13px] text-[#CBE0DD]",
                openSection === "contact" ? "block" : "hidden lg:block"
              )}
            >
              <li>
                <a
                  href={toTelHref(phone)}
                  className="inline-flex items-center gap-2.5 hover:text-[#35C6B3] transition-colors"
                >
                  <Phone className="h-4 w-4 text-[#35C6B3] shrink-0" />
                  {phone}
                </a>
              </li>
              <li>
                <a
                  href={toWhatsAppHref(
                    whatsapp,
                    "Hello JAS Middle East, I would like to request a quotation for construction materials."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-[#35C6B3] transition-colors"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#35C6B3] shrink-0" />
                  {whatsapp}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#35C6B3] transition-colors"
                >
                  <Mail className="h-4 w-4 text-[#35C6B3] shrink-0" />
                  {email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#35C6B3] shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
              <li className="flex items-start gap-2.5 text-xs text-[#9AB5B2]">
                <Clock className="h-4 w-4 text-[#35C6B3] shrink-0 mt-0.5" />
                <span>Mon–Sat: 8:00 AM – 6:30 PM (GST)</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div
        className={cn(
          "border-t border-white/10 bg-[#031F1D]",
          !isProductDetailPage && "pb-24 sm:pb-0"
        )}
      >
        <div className="mx-auto flex max-w-[1280px] items-center justify-center px-4 sm:px-6 lg:px-8 py-4 text-xs text-[#8AA5A2]">
          <p className="text-center">
            © {new Date().getFullYear()} JAS Middle East Building &amp;
            Construction Materials Trading LLC — Dubai, UAE.
          </p>
        </div>
      </div>
    </footer>
  );
}
