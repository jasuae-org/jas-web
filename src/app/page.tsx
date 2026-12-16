import {
  getBrands,
  getProductCategories,
  getSiteSettings,
} from "@/lib/cms-store";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, categories, brands] = await Promise.all([
    getSiteSettings(),
    getProductCategories(),
    getBrands(),
  ]);

  return (
    <HomeClient
      initialSettings={settings}
      initialCategories={categories}
      initialBrands={brands}
    />
  );
}
