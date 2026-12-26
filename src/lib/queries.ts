import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import type {
  BrandItem,
  Enquiry,
  EnquiryStatus,
  ProductCategory,
  ProductItem,
  SiteSettings,
} from "@/types/cms";

export const cmsKeys = {
  settings: ["cms", "settings"] as const,
  categories: ["cms", "categories"] as const,
  products: ["cms", "products"] as const,
  brands: ["cms", "brands"] as const,
  enquiries: ["cms", "enquiries"] as const,
  status: ["cms", "status"] as const,
};

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json();
  if (!res.ok) {
    const message = String(data.error || "Request failed");
    if (
      res.status === 401 ||
      message.toLowerCase().includes("jwt expired") ||
      message.toLowerCase().includes("session expired")
    ) {
      if (
        typeof window !== "undefined" &&
        window.location.pathname.startsWith("/admin")
      ) {
        await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => {});
        toast.error("Admin session expired. Please sign in again.");
        window.location.href = "/admin/login";
      }
    }
    throw new Error(message);
  }
  return data as T;
}

export function useSiteSettings(initialData?: SiteSettings) {
  return useQuery({
    queryKey: cmsKeys.settings,
    queryFn: () => fetchJson<SiteSettings>("/api/cms/settings"),
    initialData,
    staleTime: 1000 * 60 * 5,
  });
}

export function useUpdateSiteSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<SiteSettings>) =>
      fetchJson<SiteSettings>("/api/cms/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      }),
    onSuccess: (updated) => {
      qc.setQueryData(cmsKeys.settings, updated);
      qc.invalidateQueries({ queryKey: cmsKeys.settings });
      toast.success("Site settings saved successfully");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to save settings");
    },
  });
}

export function useProductCategories(initialData?: ProductCategory[]) {
  return useQuery({
    queryKey: cmsKeys.categories,
    queryFn: () => fetchJson<ProductCategory[]>("/api/cms/categories"),
    initialData,
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<ProductCategory>) =>
      fetchJson<ProductCategory>("/api/cms/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cmsKeys.categories });
      toast.success("Product category created");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to create category");
    },
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<ProductCategory> }) =>
      fetchJson<ProductCategory>(`/api/cms/categories/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cmsKeys.categories });
      toast.success("Product category updated");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update category");
    },
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJson<{ deleted: boolean }>(`/api/cms/categories/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cmsKeys.categories });
      toast.success("Product category deleted");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to delete category");
    },
  });
}

export function useBrands(initialData?: BrandItem[]) {
  return useQuery({
    queryKey: cmsKeys.brands,
    queryFn: () => fetchJson<BrandItem[]>("/api/cms/brands"),
    initialData,
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<BrandItem>) =>
      fetchJson<BrandItem>("/api/cms/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cmsKeys.brands });
      toast.success("Partner brand added");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to add brand");
    },
  });
}

export function useUpdateBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<BrandItem> }) =>
      fetchJson<BrandItem>("/api/cms/brands", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cmsKeys.brands });
      toast.success("Partner brand updated");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update brand");
    },
  });
}

export function useDeleteBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJson<{ deleted: boolean }>(`/api/cms/brands?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cmsKeys.brands });
      toast.success("Brand removed");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to remove brand");
    },
  });
}

export function useEnquiries() {
  return useQuery({
    queryKey: cmsKeys.enquiries,
    queryFn: () => fetchJson<Enquiry[]>("/api/enquiries"),
    staleTime: 1000 * 30,
  });
}

export function useSubmitEnquiry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      full_name: string;
      company_name?: string;
      email: string;
      phone: string;
      category?: string;
      enquiry_type?: string;
      message: string;
    }) =>
      fetchJson<Enquiry>("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cmsKeys.enquiries });
      toast.success("Enquiry submitted! Our Dubai sales team will respond shortly.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Could not submit enquiry");
    },
  });
}

export function useUpdateEnquiryStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: EnquiryStatus }) =>
      fetchJson<Enquiry>("/api/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cmsKeys.enquiries });
      toast.success("Enquiry status updated");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update status");
    },
  });
}

export function useDeleteEnquiry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJson<{ deleted: boolean }>(`/api/enquiries?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cmsKeys.enquiries });
      toast.success("Enquiry deleted");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to delete enquiry");
    },
  });
}

export function useProducts(options?: {
  categoryId?: string;
  includeInactive?: boolean;
}) {
  const params = new URLSearchParams();
  if (options?.categoryId) params.set("categoryId", options.categoryId);
  if (options?.includeInactive) params.set("includeInactive", "true");
  const qs = params.toString();

  return useQuery({
    queryKey: [
      ...cmsKeys.products,
      options?.categoryId || "all",
      options?.includeInactive ? "all-status" : "active",
    ],
    queryFn: () =>
      fetchJson<ProductItem[]>(`/api/cms/products${qs ? `?${qs}` : ""}`),
    staleTime: 1000 * 60 * 2,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<ProductItem>) =>
      fetchJson<ProductItem>("/api/cms/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cmsKeys.products });
      qc.invalidateQueries({ queryKey: cmsKeys.categories });
      toast.success("Product saved successfully");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to save product");
    },
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<ProductItem>;
    }) =>
      fetchJson<ProductItem>(`/api/cms/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cmsKeys.products });
      toast.success("Product updated successfully");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update product");
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJson<{ deleted: boolean }>(`/api/cms/products/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: cmsKeys.products });
      toast.success("Product deleted");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to delete product");
    },
  });
}
