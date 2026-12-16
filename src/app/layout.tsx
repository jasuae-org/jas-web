import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingQuickBar } from "@/components/layout/FloatingQuickBar";
import { getProductCategories, getSiteSettings } from "@/lib/cms-store";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.jasmeuae.com";

export const viewport: Viewport = {
  themeColor: "#042B29",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: settings.seo_title,
      template: "%s | JAS Middle East — Dubai, UAE",
    },
    description: settings.seo_description,
    keywords: [
      "JAS Middle East",
      "Building Materials Supplier Dubai",
      "Construction Materials Trading LLC UAE",
      "PP Corrugated Sheets Dubai",
      "Floor Protection Sheets UAE",
      "Hardware Supplier Dubai",
      "Electrical Materials UAE",
      "Power Tools Dubai",
      "Safety PPE Supplier UAE",
      "Sanitary and Plumbing Materials Dubai",
      "Fasteners Supplier UAE",
      "Industrial Supplies Dubai",
      "MEP Materials Supplier UAE",
      "Deira Dubai Building Materials",
    ],
    authors: [{ name: "JAS Middle East Building & Construction Materials Trading LLC" }],
    creator: "JAS Middle East",
    publisher: "JAS Middle East Building & Construction Materials Trading LLC",
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "en_AE",
      url: SITE_URL,
      siteName: "JAS Middle East",
      title: settings.seo_title,
      description: settings.seo_description,
      images: [
        {
          url: "/images/hero-engineer.jpg",
          width: 1200,
          height: 630,
          alt: "JAS Middle East Building & Construction Materials Trading LLC Dubai UAE",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seo_title,
      description: settings.seo_description,
      images: ["/images/hero-engineer.jpg"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    getProductCategories(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "HardwareStore", "LocalBusiness"],
        "@id": `${SITE_URL}/#organization`,
        name: "JAS Middle East Building & Construction Materials Trading LLC",
        alternateName: "JAS Middle East",
        url: SITE_URL,
        logo: `${SITE_URL}/images/logo.png`,
        image: `${SITE_URL}/images/hero-engineer.jpg`,
        description: settings.seo_description,
        telephone: settings.phone,
        email: settings.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: "Po Box - 40679, Deira",
          addressLocality: "Dubai",
          addressRegion: "Dubai",
          addressCountry: "AE",
        },
        areaServed: {
          "@type": "Country",
          name: "United Arab Emirates",
        },
        priceRange: "$$",
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "JAS Middle East",
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/products?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="min-h-screen flex flex-col bg-white text-[#0D1B1A] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AppProviders>
          <Navbar initialSettings={settings} initialCategories={categories} />
          <main className="flex-1">{children}</main>
          <Footer initialSettings={settings} />
          <FloatingQuickBar initialSettings={settings} />
        </AppProviders>
      </body>
    </html>
  );
}
