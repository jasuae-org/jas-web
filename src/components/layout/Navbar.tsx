"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  Menu,
  Phone,
  X,
} from "lucide-react";
import { JasLogo } from "@/components/brand/JasLogo";
import { Button } from "@/components/ui/Button";
import { QuoteModal } from "@/components/forms/QuoteModal";
import { useProductCategories, useSiteSettings } from "@/lib/queries";
import { cn } from "@/lib/utils";
import type { ProductCategory, SiteSettings } from "@/types/cms";

export function Navbar({
  initialSettings,
  initialCategories,
}: {
  initialSettings?: SiteSettings;
  initialCategories?: ProductCategory[];
}) {
  const pathname = usePathname();
  const { data: settings } = useSiteSettings(initialSettings);
  const { data: categories = [] } = useProductCategories(initialCategories);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const phone = settings?.phone || "+971 50 199 3476";

  // Don't render public navbar on /admin
  if (pathname.startsWith("/admin")) return null;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/products", label: "Products", hasDropdown: true },
    { href: "/partners", label: "Partners" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[#E5ECEB] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: JAS Brand Logo */}
          <Link href="/" className="shrink-0" aria-label="JAS Middle East Home">
            <JasLogo variant="light" />
          </Link>

          {/* Center: Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-7"
            aria-label="Main Navigation"
          >
            {navLinks.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              if (item.hasDropdown) {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setProductsOpen(true)}
                    onMouseLeave={() => setProductsOpen(false)}
                  >
                    <Link
                      href={item.href}
                      className={cn(
                        "inline-flex items-center gap-1 py-2 text-[14px] font-medium transition-colors relative",
                        isActive
                          ? "text-[#0B7A6E] font-semibold"
                          : "text-[#1E3331] hover:text-[#0B7A6E]"
                      )}
                    >
                      {item.label}
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 transition-transform duration-200",
                          productsOpen && "rotate-180"
                        )}
                      />
                      {isActive && (
                        <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#0B7A6E]" />
                      )}
                    </Link>

                    {/* Mega Dropdown with all 19 categories */}
                    {productsOpen && (
                      <div className="absolute left-1/2 top-full pt-2 -translate-x-1/2 w-[720px]">
                        <div className="rounded-2xl border border-[#DCE6E4] bg-white p-5 shadow-2xl">
                          <div className="mb-3 flex items-center justify-between border-b border-[#EDF3F2] pb-2.5">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#0B7A6E]">
                              All {categories.length} Product Categories
                            </span>
                            <Link
                              href="/products"
                              onClick={() => setProductsOpen(false)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#042B29] hover:text-[#0B7A6E]"
                            >
                              View Full Catalog <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                          <div className="grid grid-cols-3 gap-x-4 gap-y-1.5">
                            {categories.map((cat) => (
                              <Link
                                key={cat.id}
                                href={`/products/${cat.slug}`}
                                onClick={() => setProductsOpen(false)}
                                className="group flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#2A403E] hover:bg-[#F0F7F6] hover:text-[#0B7A6E] transition-colors"
                              >
                                <span className="text-[10px] font-bold text-[#0B7A6E]/70 group-hover:text-[#0B7A6E]">
                                  {cat.code}
                                </span>
                                <span className="truncate">{cat.name}</span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "py-2 text-[14px] font-medium transition-colors relative",
                    isActive
                      ? "text-[#0B7A6E] font-semibold"
                      : "text-[#1E3331] hover:text-[#0B7A6E]"
                  )}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#0B7A6E]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Phone Pill + Get a Quote CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <a
              href={`tel:${phone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D4E0DE] bg-white px-3.5 py-2 text-[13.5px] font-semibold text-[#0D1B1A] hover:border-[#0B7A6E] hover:text-[#0B7A6E] transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-[#042B29]" />
              {phone}
            </a>

            <Button
              variant="dark"
              size="md"
              className="h-10 px-4 text-[13.5px]"
              onClick={() => setQuoteOpen(true)}
              iconRight={<ArrowRight className="h-4 w-4" />}
            >
              Get a Quote
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="lg:hidden rounded-lg p-2 text-[#042B29] hover:bg-[#F0F5F4]"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {/* Full-Height Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden h-[100dvh]">
          {/* Drawer Header */}
          <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-[#E5ECEB] px-4 sm:px-6">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              aria-label="JAS Middle East Home"
            >
              <JasLogo variant="light" />
            </Link>
            <button
              type="button"
              className="rounded-lg p-2 text-[#042B29] hover:bg-[#F0F5F4]"
              onClick={() => setMobileOpen(false)}
              aria-label="Close Menu"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Scrollable Nav Links */}
          <nav
            aria-label="Mobile Navigation"
            className="flex-1 overflow-y-auto px-4 py-5 flex flex-col space-y-1.5"
          >
            {navLinks.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-4 py-3 text-[15px] font-medium transition-colors",
                    isActive
                      ? "bg-[#F0F7F6] text-[#0B7A6E] font-bold"
                      : "text-[#0D1B1A] hover:bg-[#F5F7F8]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Bottom Pinned Action Buttons */}
          <div className="shrink-0 border-t border-[#E5ECEB] bg-[#FAFDFC] px-4 py-5 flex flex-col gap-3">
            <a
              href={`tel:${phone.replace(/\s+/g, "")}`}
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#D4E0DE] bg-white text-sm font-bold text-[#0D1B1A] hover:border-[#0B7A6E] hover:text-[#0B7A6E] transition-colors"
            >
              <Phone className="h-4 w-4 text-[#0B7A6E]" />
              {phone}
            </a>
            <Button
              variant="dark"
              size="lg"
              className="w-full rounded-xl"
              onClick={() => {
                setMobileOpen(false);
                setQuoteOpen(true);
              }}
              iconRight={<ArrowRight className="h-4 w-4" />}
            >
              Get a Quote
            </Button>
          </div>
        </div>
      )}

      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </>
  );
}
