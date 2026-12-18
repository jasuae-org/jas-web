"use client";

import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Mail,
  Phone,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useSubmitEnquiry } from "@/lib/queries";

const UAE_EMIRATES = [
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
  "Ajman",
  "Ras Al Khaimah",
  "Fujairah",
  "Umm Al Quwain",
];

export function ProductEnquiryForm({
  productName,
  categoryName,
  salesEmail,
  salesPhone,
}: {
  productName: string;
  categoryName: string;
  salesEmail: string;
  salesPhone: string;
}) {
  const submitEnquiry = useSubmitEnquiry();
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    company_name: "",
    email: "",
    phone: "",
    quantity: "",
    emirate: "Dubai",
    notes: "",
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const structuredLines = [
      `Product: ${productName}`,
      `Category: ${categoryName}`,
      form.quantity.trim() ? `Required Quantity: ${form.quantity.trim()}` : null,
      `Delivery Location: ${form.emirate}, UAE`,
      form.notes.trim() ? `Specifications / Notes: ${form.notes.trim()}` : null,
    ].filter(Boolean);

    await submitEnquiry.mutateAsync({
      full_name: form.full_name.trim(),
      company_name: form.company_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      category: `${productName} (${categoryName})`,
      enquiry_type: "Bulk Product Quote",
      message: structuredLines.join("\n"),
    });

    setSubmitted(true);
    setForm({
      full_name: "",
      company_name: "",
      email: "",
      phone: "",
      quantity: "",
      emirate: "Dubai",
      notes: "",
    });
  }

  const cleanPhone = salesPhone.replace(/[^\d+]/g, "");
  const mailtoHref = `mailto:${salesEmail}?subject=${encodeURIComponent(
    `Bulk Quote Enquiry: ${productName}`
  )}&body=${encodeURIComponent(
    `Hello JAS Middle East Sales Team,\n\nWe would like to request a quotation for:\n- Product: ${productName}\n- Category: ${categoryName}\n- Required Quantity:\n- Delivery Location (UAE):\n\nBest regards,`
  )}`;

  return (
    <div className="rounded-2xl border border-[#D4E0DE] bg-[#F8FAFA] p-5 sm:p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E3ECEA]">
        <div>
          <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#0B7A6E]">
            REQUEST BULK &amp; PROJECT QUOTE
          </span>
          <h2 className="mt-0.5 text-base font-extrabold text-[#0D1B1A]">
            Get Pricing for {productName}
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#DCE6E4] px-2.5 py-1 text-[11px] font-semibold text-[#3D5250]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#35C6B3]" />
          Dubai Sales Desk
        </span>
      </div>

      {submitted ? (
        <div className="py-6 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="text-base font-extrabold text-[#0D1B1A]">
            Enquiry Received
          </h3>
          <p className="text-xs leading-relaxed text-[#4C605E] max-w-sm mx-auto">
            Thank you! Our Dubai sales team has received your bulk enquiry for{" "}
            <strong className="text-[#0D1B1A]">{productName}</strong> and will
            respond by email shortly.
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mt-2 inline-flex items-center justify-center rounded-lg border border-[#D4E0DE] bg-white px-4 py-2 text-xs font-bold text-[#042B29] hover:border-[#0B7A6E] hover:text-[#0B7A6E] transition-colors cursor-pointer"
          >
            Send Another Enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#3D5250] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) =>
                  setForm({ ...form, full_name: e.target.value })
                }
                placeholder="Your name"
                className="w-full rounded-xl border border-[#D4E0DE] bg-white px-3.5 py-2.5 text-sm text-[#0D1B1A] placeholder:text-[#8AA09D] focus:border-[#0B7A6E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#3D5250] mb-1">
                Company Name
              </label>
              <input
                type="text"
                value={form.company_name}
                onChange={(e) =>
                  setForm({ ...form, company_name: e.target.value })
                }
                placeholder="Contractor / Company LLC"
                className="w-full rounded-xl border border-[#D4E0DE] bg-white px-3.5 py-2.5 text-sm text-[#0D1B1A] placeholder:text-[#8AA09D] focus:border-[#0B7A6E] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#3D5250] mb-1">
                Work Email *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="procurement@company.ae"
                className="w-full rounded-xl border border-[#D4E0DE] bg-white px-3.5 py-2.5 text-sm text-[#0D1B1A] placeholder:text-[#8AA09D] focus:border-[#0B7A6E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#3D5250] mb-1">
                Phone / Mobile *
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+971 50 000 0000"
                className="w-full rounded-xl border border-[#D4E0DE] bg-white px-3.5 py-2.5 text-sm text-[#0D1B1A] placeholder:text-[#8AA09D] focus:border-[#0B7A6E] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#3D5250] mb-1">
                Bulk Quantity / Order Size *
              </label>
              <input
                type="text"
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                placeholder="e.g. 500 sheets / 20 cartons"
                className="w-full rounded-xl border border-[#D4E0DE] bg-white px-3.5 py-2.5 text-sm text-[#0D1B1A] placeholder:text-[#8AA09D] focus:border-[#0B7A6E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#3D5250] mb-1">
                Delivery Emirate
              </label>
              <select
                value={form.emirate}
                onChange={(e) => setForm({ ...form, emirate: e.target.value })}
                className="w-full rounded-xl border border-[#D4E0DE] bg-white px-3.5 py-2.5 text-sm text-[#0D1B1A] focus:border-[#0B7A6E] focus:outline-none"
              >
                {UAE_EMIRATES.map((em) => (
                  <option key={em} value={em}>
                    {em}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#3D5250] mb-1">
              Specifications / Project Notes
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Size, thickness, brand preference, or required delivery timeline..."
              className="w-full rounded-xl border border-[#D4E0DE] bg-white px-3.5 py-2 text-sm text-[#0D1B1A] placeholder:text-[#8AA09D] focus:border-[#0B7A6E] focus:outline-none resize-none"
            />
          </div>

          <Button
            type="submit"
            variant="dark"
            size="lg"
            className="w-full rounded-xl"
            loading={submitEnquiry.isPending}
            iconRight={<Send className="h-4 w-4" />}
          >
            Submit Bulk Enquiry
          </Button>
        </form>
      )}

      {/* Direct Email & Phone Contact Strip (No WhatsApp) */}
      <div className="mt-4 pt-3.5 border-t border-[#E3ECEA] flex flex-wrap items-center justify-between gap-2 text-xs">
        <a
          href={mailtoHref}
          className="inline-flex items-center gap-1.5 font-semibold text-[#0B7A6E] hover:underline"
        >
          <Mail className="h-3.5 w-3.5 shrink-0" />
          Email {salesEmail}
        </a>
        <a
          href={`tel:${cleanPhone}`}
          className="inline-flex items-center gap-1.5 font-semibold text-[#3D5250] hover:text-[#0B7A6E] transition-colors"
        >
          <Phone className="h-3.5 w-3.5 text-[#0B7A6E] shrink-0" />
          Call {salesPhone}
        </a>
      </div>
    </div>
  );
}
