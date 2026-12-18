"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  ExternalLink,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { JasLogo } from "@/components/brand/JasLogo";
import {
  useBrands,
  useEnquiries,
  useProductCategories,
  useProducts,
} from "@/lib/queries";
import { cn } from "@/lib/utils";

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const { data: categories = [] } = useProductCategories();
  const { data: products = [] } = useProducts({ includeInactive: true });
  const { data: brands = [] } = useBrands();
  const { data: enquiries = [] } = useEnquiries();

  const newEnquiriesCount = enquiries.filter((e) => e.status === "new").length;

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    toast.info("Signed out");
    router.replace("/admin/login");
    router.refresh();
  }

  const navItems = [
    {
      href: "/admin",
      label: "Overview",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: "/admin/categories",
      label: "Product Categories",
      icon: Layers,
      badge: categories.length || undefined,
    },
    {
      href: "/admin/products",
      label: "Products",
      icon: Package,
      badge: products.length || undefined,
    },
    {
      href: "/admin/brands",
      label: "Partner Brands",
      icon: Award,
      badge: brands.length || undefined,
    },
    {
      href: "/admin/enquiries",
      label: "Quote Enquiries",
      icon: Inbox,
      badge: newEnquiriesCount || undefined,
    },
    {
      href: "/admin/content",
      label: "Site Content & SEO",
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F7F6] flex flex-col lg:flex-row">
      {/* Mobile Admin Top Bar */}
      <div className="lg:hidden sticky top-0 z-30 flex h-16 items-center justify-between bg-[#042B29] px-4 text-white border-b border-white/10">
        <Link href="/admin" className="flex items-center gap-2.5">
          <JasLogo variant="dark" showText={false} />
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#35C6B3]">
            JAS Admin
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          className="rounded-lg p-2 hover:bg-white/10"
          aria-label="Toggle admin menu"
        >
          {mobileNavOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Persistent Sidebar */}
      <aside
        className={cn(
          "w-full lg:w-64 bg-[#042B29] text-white flex-col shrink-0 lg:flex lg:min-h-screen lg:sticky lg:top-0 lg:h-screen",
          mobileNavOpen ? "flex" : "hidden"
        )}
      >
        <div className="hidden lg:block p-5 border-b border-white/10">
          <Link href="/admin">
            <JasLogo variant="dark" showText={false} />
          </Link>
          <p className="mt-2.5 text-xs font-extrabold tracking-wider text-[#35C6B3] uppercase">
            JAS Middle East
          </p>
          <p className="text-[11px] text-[#9BB7B4]">Website Manager</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={cn(
                  "w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#0B7A6E] text-white font-semibold"
                    : "text-[#BFD4D1] hover:bg-white/8 hover:text-white"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#35C6B3]/20 text-[#35C6B3]"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-xs font-semibold text-[#D0E3E0] hover:bg-white/10"
          >
            View Live Website <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#F4A8A8] hover:bg-red-500/15 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
