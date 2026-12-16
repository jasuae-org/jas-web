import type { BrandItem } from "@/types/cms";

/**
 * Authentic crisp vector/typographic brand marks for the featured partner row
 * matching the reference design (ABB, Schneider Electric, PHILIPS, SIEMENS, BOSCH, DEWALT)
 */
export function FeaturedBrandMark({ brand }: { brand: BrandItem }) {
  if (brand.logo_url) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={brand.logo_url}
        alt={brand.name}
        className="h-8 w-auto max-w-[120px] object-contain"
      />
    );
  }

  const key = brand.slug.toLowerCase();

  if (key === "abb") {
    return (
      <span className="font-black text-[26px] tracking-[-0.04em] text-[#FF000F] select-none">
        ABB
      </span>
    );
  }

  if (key === "schneider-electric") {
    return (
      <div className="flex flex-col leading-[0.95] text-[#3DCD58] select-none">
        <span className="text-[16px] font-extrabold tracking-tight">
          Schneider
        </span>
        <span className="text-[11px] font-semibold text-right tracking-wide">
          Electric
        </span>
      </div>
    );
  }

  if (key === "philips") {
    return (
      <span className="font-extrabold text-[19px] tracking-[0.14em] text-[#0B5ED7] uppercase select-none">
        PHILIPS
      </span>
    );
  }

  if (key === "siemens") {
    return (
      <span className="font-extrabold text-[18px] tracking-[0.06em] text-[#009999] uppercase select-none">
        SIEMENS
      </span>
    );
  }

  if (key === "bosch") {
    return (
      <div className="inline-flex items-center gap-1.5 select-none">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#7A8487] text-[9px] font-black text-[#586366]">
          H
        </span>
        <span className="font-extrabold text-[18px] tracking-[0.04em] text-[#E20015] uppercase">
          BOSCH
        </span>
      </div>
    );
  }

  if (key === "dewalt") {
    return (
      <span className="inline-block rounded-xs bg-[#FEBD17] px-2.5 py-1 font-black text-[15px] tracking-[-0.02em] text-[#111111] uppercase select-none">
        DEWALT
      </span>
    );
  }

  return (
    <span
      className="font-extrabold text-base tracking-tight uppercase select-none"
      style={{ color: brand.accent_color || "#042B29" }}
    >
      {brand.name}
    </span>
  );
}
