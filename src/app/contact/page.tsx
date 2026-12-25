import type { Metadata } from "next";
import {
  Check,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { getProductCategories, getSiteSettings } from "@/lib/cms-store";
import { ContactFormClient } from "@/components/contact/ContactFormClient";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { toTelHref, toWhatsAppHref } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact JAS Middle East | Request Construction Materials Quote in Dubai",
  description:
    "Contact JAS Middle East Building & Construction Materials Trading LLC in Deira, Dubai, UAE. Call +971 50 199 3476 or email sales@jasmeuae.com for project quotations and UAE-wide delivery.",
  alternates: { canonical: "/contact" },
};

const ENQUIRY_TOPICS = [
  "Product Enquiries",
  "Bulk Requirements",
  "Project Quotations",
  "Brand Enquiries",
  "Product Sourcing",
  "Technical Requirements",
  "UAE Delivery",
];

export default async function ContactPage() {
  const [settings, categories] = await Promise.all([
    getProductCategories().then(async (cats) => [await getSiteSettings(), cats] as const),
  ]).then(([pair]) => pair);

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#042B29] bg-dark-stripes text-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9ED9D1] mb-3">
            GET IN TOUCH
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.08]">
            Let&apos;s Build{" "}
            <span className="text-[#35C6B3]">What Comes Next.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#C2D7D4] leading-relaxed">
            From the smallest fastener to complete project requirements, our
            Dubai team is ready to support your construction and industrial
            needs across the UAE.
          </p>
        </div>
      </section>

      <section className="bg-gradient-to-b from-[#EFF6F5] to-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Form */}
            <div className="lg:col-span-7">
              <div
                id="quote"
                className="rounded-2xl border border-[#E4EEEC] bg-white p-6 sm:p-9 shadow-[0_8px_28px_rgba(4,43,41,0.05)]"
              >
                <span className="mb-3 block h-[2px] w-6 rounded-full bg-[#35C6B3]" />
                <h2 className="text-2xl font-extrabold text-[#0D1B1A] mb-1.5">
                  Request a Commercial Quotation
                </h2>
                <p className="text-xs sm:text-sm text-[#556B68] mb-7">
                  Fill in your project or product details and our Dubai sales
                  desk will respond promptly with pricing and availability.
                </p>
                <ContactFormClient categories={categories} />
              </div>
            </div>

            {/* Right Contact Info */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl border border-[#E4EEEC] bg-white p-6 sm:p-8 shadow-[0_6px_24px_rgba(4,43,41,0.04)] space-y-5">
                <h2 className="text-lg font-extrabold text-[#0D1B1A]">
                  Dubai Head Office
                </h2>

                <ul className="space-y-4 text-sm">
                  <li className="flex items-start gap-3">
                    <Phone className="h-4 w-4 text-[#0B7A6E] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[11px] font-semibold uppercase text-[#667C79]">
                        Phone
                      </div>
                      <a
                        href={toTelHref(settings.phone)}
                        className="font-bold text-[#0D1B1A] hover:text-[#0B7A6E]"
                      >
                        {settings.phone}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <WhatsAppIcon className="h-4 w-4 text-[#1EA851] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[11px] font-semibold uppercase text-[#667C79]">
                        WhatsApp
                      </div>
                      <a
                        href={toWhatsAppHref(
                          settings.mobile || settings.phone,
                          "Hello JAS Middle East, I would like to request a quotation for construction materials."
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-[#0D1B1A] hover:text-[#1EA851]"
                      >
                        {settings.mobile || settings.phone}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <Mail className="h-4 w-4 text-[#0B7A6E] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[11px] font-semibold uppercase text-[#667C79]">
                        Email
                      </div>
                      <a
                        href={`mailto:${settings.email}`}
                        className="font-bold text-[#0D1B1A] hover:text-[#0B7A6E]"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-[#0B7A6E] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[11px] font-semibold uppercase text-[#667C79]">
                        Address
                      </div>
                      <p className="font-bold text-[#0D1B1A]">
                        {settings.address}
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <Clock className="h-4 w-4 text-[#0B7A6E] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[11px] font-semibold uppercase text-[#667C79]">
                        Business Hours
                      </div>
                      <p className="font-semibold text-[#0D1B1A]">
                        Monday – Saturday: 8:00 AM – 6:30 PM (GST)
                      </p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="rounded-[24px] bg-[#042B29] bg-dark-stripes p-6 sm:p-7 text-white shadow-xl">
                <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#35C6B3] mb-4">
                  CONTACT OUR TEAM FOR
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ENQUIRY_TOPICS.map((topic) => (
                    <div
                      key={topic}
                      className="flex items-center gap-2 text-xs font-medium text-[#D1E3E0]"
                    >
                      <Check className="h-3.5 w-3.5 text-[#35C6B3] shrink-0" />
                      <span>{topic}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
