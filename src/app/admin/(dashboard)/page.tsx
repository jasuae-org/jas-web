"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Inbox,
  Layers,
  Package,
  Settings,
} from "lucide-react";
import { Card } from "@/components/ui/Primitives";
import {
  useBrands,
  useEnquiries,
  useProductCategories,
} from "@/lib/queries";

export default function AdminOverviewPage() {
  const { data: categories = [] } = useProductCategories();
  const { data: brands = [] } = useBrands();
  const { data: enquiries = [] } = useEnquiries();

  const newEnquiriesCount = enquiries.filter((e) => e.status === "new").length;
  const featuredCategoriesCount = categories.filter((c) => c.is_featured).length;

  const quickActions = [
    {
      href: "/admin/content",
      title: "Edit Homepage & Content",
      description:
        "Update your main headline, hero photo, phone number, and SEO details.",
      icon: Settings,
    },
    {
      href: "/admin/categories",
      title: "Manage Product Categories",
      description:
        "Add new divisions, edit product lists, upload category photos, and choose featured items.",
      icon: Layers,
    },
    {
      href: "/admin/products",
      title: "Manage Individual Products",
      description:
        "Upload product photos, add technical specs, and manage SEO detail pages for every item.",
      icon: Package,
    },
    {
      href: "/admin/brands",
      title: "Manage Partner Brands",
      description:
        "Add or update global brands displayed on your brand wall and Partners page.",
      icon: Award,
    },
    {
      href: "/admin/enquiries",
      title: "Review Quote Enquiries",
      description:
        "Check incoming customer quotation requests and track follow-up status.",
      icon: Inbox,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE6E4] pb-5">
        <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#647B78]">
          JAS MIDDLE EAST • WEBSITE MANAGER
        </span>
        <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D1B1A]">
          Dashboard Overview
        </h1>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/admin/categories">
          <Card hover className="p-5 rounded-2xl h-full">
            <span className="mb-2.5 block h-[2px] w-6 rounded-full bg-[#35C6B3]" />
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E7471]">
              Product Categories
            </p>
            <p className="mt-1.5 text-3xl font-extrabold text-[#042B29]">
              {categories.length}
            </p>
            <p className="mt-1 text-xs text-[#0B7A6E]">
              {featuredCategoriesCount} featured on homepage
            </p>
          </Card>
        </Link>

        <Link href="/admin/brands">
          <Card hover className="p-5 rounded-2xl h-full">
            <span className="mb-2.5 block h-[2px] w-6 rounded-full bg-[#35C6B3]" />
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E7471]">
              Partner Brands
            </p>
            <p className="mt-1.5 text-3xl font-extrabold text-[#042B29]">
              {brands.length}
            </p>
            <p className="mt-1 text-xs text-[#0B7A6E]">
              {brands.filter((b) => b.is_featured).length} spotlighted on
              homepage
            </p>
          </Card>
        </Link>

        <Link href="/admin/enquiries">
          <Card hover className="p-5 rounded-2xl h-full">
            <span className="mb-2.5 block h-[2px] w-6 rounded-full bg-[#35C6B3]" />
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E7471]">
              Total Enquiries
            </p>
            <p className="mt-1.5 text-3xl font-extrabold text-[#042B29]">
              {enquiries.length}
            </p>
            <p className="mt-1 text-xs text-amber-600 font-semibold">
              {newEnquiriesCount} awaiting response
            </p>
          </Card>
        </Link>

        <Link href="/admin/content">
          <Card hover className="p-5 rounded-2xl h-full">
            <span className="mb-2.5 block h-[2px] w-6 rounded-full bg-[#35C6B3]" />
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E7471]">
              Homepage Sections
            </p>
            <p className="mt-1.5 text-3xl font-extrabold text-[#042B29]">
              Live
            </p>
            <p className="mt-1 text-xs text-[#0B7A6E]">
              Hero, contact &amp; SEO editable
            </p>
          </Card>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quickActions.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <Card
                hover
                className="p-6 rounded-2xl h-full flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B7A6E]/10 text-[#0B7A6E]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-[#0D1B1A]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#556B68]">
                      {item.description}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#0B7A6E] shrink-0 mt-1" />
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
