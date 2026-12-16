"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { useProductCategories, useSubmitEnquiry } from "@/lib/queries";

export function QuoteModal({
  open,
  onClose,
  defaultCategory = "",
}: {
  open: boolean;
  onClose: () => void;
  defaultCategory?: string;
}) {
  const { data: categories = [] } = useProductCategories();
  const submitEnquiry = useSubmitEnquiry();

  const [form, setForm] = useState({
    full_name: "",
    company_name: "",
    email: "",
    phone: "",
    category: defaultCategory,
    enquiry_type: "Project Quotation",
    message: "",
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await submitEnquiry.mutateAsync({
        ...form,
        category: form.category || defaultCategory,
      });
      setForm({
        full_name: "",
        company_name: "",
        email: "",
        phone: "",
        category: "",
        enquiry_type: "Project Quotation",
        message: "",
      });
      onClose();
    } catch {
      // handled by mutation toast
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Request a Commercial Quotation"
      subtitle="Fast response from our Dubai supply & sourcing team across all UAE emirates."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Full Name *"
            placeholder="e.g. Mohammed Al Hashimi"
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          />
          <Input
            label="Company Name"
            placeholder="e.g. Al Noor Contracting LLC"
            value={form.company_name}
            onChange={(e) => setForm({ ...form, company_name: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Work Email *"
            type="email"
            placeholder="name@company.ae"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            label="Phone / WhatsApp *"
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
            value={form.category || defaultCategory}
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
            label="Enquiry Type"
            value={form.enquiry_type}
            onChange={(e) => setForm({ ...form, enquiry_type: e.target.value })}
          >
            <option value="Project Quotation">Project Quotation</option>
            <option value="Bulk Requirements">Bulk / Wholesale Requirements</option>
            <option value="Product Enquiry">Product Enquiry</option>
            <option value="Brand Enquiry">Brand Enquiry</option>
            <option value="Product Sourcing">Product Sourcing</option>
            <option value="Technical Requirements">Technical Requirements</option>
            <option value="UAE Delivery">UAE Delivery Inquiry</option>
          </Select>
        </div>

        <Textarea
          label="Requirement Details *"
          placeholder="List products, quantities, preferred brands, or project location in the UAE..."
          required
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
        />

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="dark"
            loading={submitEnquiry.isPending}
            iconRight={<Send className="h-4 w-4" />}
          >
            Submit Quote Request
          </Button>
        </div>
      </form>
    </Modal>
  );
}
