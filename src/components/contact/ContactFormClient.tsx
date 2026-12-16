"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { useSubmitEnquiry } from "@/lib/queries";
import type { ProductCategory } from "@/types/cms";

export function ContactFormClient({
  categories,
}: {
  categories: ProductCategory[];
}) {
  const submitEnquiry = useSubmitEnquiry();
  const [form, setForm] = useState({
    full_name: "",
    company_name: "",
    email: "",
    phone: "",
    category: "",
    enquiry_type: "Project Quotation",
    message: "",
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await submitEnquiry.mutateAsync(form);
      setForm({
        full_name: "",
        company_name: "",
        email: "",
        phone: "",
        category: "",
        enquiry_type: "Project Quotation",
        message: "",
      });
    } catch {
      // toast handled in hook
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Full Name *"
          placeholder="Your full name"
          required
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
        />
        <Input
          label="Company / Contractor Name"
          placeholder="Company name"
          value={form.company_name}
          onChange={(e) => setForm({ ...form, company_name: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Email Address *"
          type="email"
          placeholder="you@company.ae"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <Input
          label="Phone / Mobile *"
          type="tel"
          placeholder="+971 50 000 0000"
          required
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Product Category"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        >
          <option value="">All / Multiple Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>
              {cat.code}. {cat.name}
            </option>
          ))}
        </Select>

        <Select
          label="Enquiry Purpose"
          value={form.enquiry_type}
          onChange={(e) => setForm({ ...form, enquiry_type: e.target.value })}
        >
          <option value="Project Quotation">Project Quotations</option>
          <option value="Product Enquiries">Product Enquiries</option>
          <option value="Bulk Requirements">Bulk Requirements</option>
          <option value="Brand Enquiries">Brand Enquiries</option>
          <option value="Product Sourcing">Product Sourcing</option>
          <option value="Technical Requirements">Technical Requirements</option>
          <option value="UAE Delivery">UAE Delivery</option>
        </Select>
      </div>

      <Textarea
        label="Project or Product Details *"
        placeholder="Tell us about your required materials, quantities, preferred brands, and delivery emirate..."
        required
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
      />

      <Button
        type="submit"
        variant="dark"
        size="lg"
        className="w-full sm:w-auto"
        loading={submitEnquiry.isPending}
        iconRight={<Send className="h-4 w-4" />}
      >
        Send Enquiry to Dubai Team
      </Button>
    </form>
  );
}
