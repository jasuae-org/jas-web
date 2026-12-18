export interface CoreValue {
  title: string;
  description: string;
}

export interface WhyChooseItem {
  title: string;
  description: string;
  icon: "shield" | "coins" | "truck" | "handshake" | "layers" | "award" | "compass";
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface IndustryItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface SiteSettings {
  id: string;
  company_name: string;
  company_subtitle: string;
  tagline: string;
  hero_kicker: string;
  hero_title_prefix: string;
  hero_title_highlight: string;
  hero_subtitle: string;
  hero_image_url: string;
  hero_video_url?: string;
  about_title_prefix: string;
  about_title_highlight: string;
  about_summary: string;
  about_full_paragraphs: string[];
  about_image_url: string;
  vision_text: string;
  mission_text: string;
  core_values: CoreValue[];
  product_philosophy: string[];
  phone: string;
  mobile: string;
  email: string;
  address: string;
  website: string;
  skyline_image_url: string;
  seo_title: string;
  seo_description: string;
  updated_at?: string;
}

export interface ProductCategory {
  id: string;
  code: string;
  slug: string;
  name: string;
  short_name: string;
  description: string;
  products: string[];
  applications?: string[];
  brands: string[];
  image_url: string;
  is_featured: boolean;
  is_hero_featured?: boolean;
  sort_order: number;
  seo_title?: string;
  seo_description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductItem {
  id: string;
  category_id: string;
  slug: string;
  name: string;
  short_description: string;
  description: string;
  image_url: string;
  gallery_urls: string[];
  specifications: ProductSpec[];
  features: string[];
  applications: string[];
  brands: string[];
  is_active: boolean;
  sort_order: number;
  seo_title?: string;
  seo_description?: string;
  created_at?: string;
  updated_at?: string;
  /** True when synthesized on-the-fly from legacy category.products[] before a DB row exists */
  is_virtual?: boolean;
}

export interface BrandItem {
  id: string;
  name: string;
  slug: string;
  category_group: string;
  logo_url?: string | null;
  accent_color?: string;
  is_featured: boolean;
  sort_order: number;
}

export type EnquiryStatus = "new" | "contacted" | "quoted" | "closed";

export interface Enquiry {
  id: string;
  full_name: string;
  company_name?: string;
  email: string;
  phone: string;
  category?: string;
  enquiry_type: string;
  message: string;
  status: EnquiryStatus;
  notes?: string;
  created_at: string;
}

export interface UploadResult {
  url: string;
  public_id: string;
  format: string;
  original_size: number;
  compressed_size: number;
  savings_percent: number;
  width?: number;
  height?: number;
  storage: "cloudinary" | "local-webp";
}
