"use client";

import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge, Card } from "@/components/ui/Primitives";
import { Select } from "@/components/ui/FormFields";
import {
  useDeleteEnquiry,
  useEnquiries,
  useUpdateEnquiryStatus,
} from "@/lib/queries";
import type { EnquiryStatus } from "@/types/cms";
import { cn } from "@/lib/utils";

export default function AdminEnquiriesPage() {
  const { data: enquiries = [] } = useEnquiries();
  const updateStatus = useUpdateEnquiryStatus();
  const deleteEnquiry = useDeleteEnquiry();

  const [filter, setFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return enquiries;
    return enquiries.filter((e) => e.status === filter);
  }, [enquiries, filter]);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE6E4] pb-5">
        <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#647B78]">
          CUSTOMER LEADS
        </span>
        <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0D1B1A]">
          Quote Enquiries
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(["all", "new", "contacted", "quoted", "closed"] as const).map(
          (status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize transition-colors cursor-pointer",
                filter === status
                  ? "bg-[#042B29] text-white"
                  : "border border-[#DCE6E4] bg-white text-[#354B49] hover:border-[#0B7A6E]"
              )}
            >
              {status}
            </button>
          )
        )}
      </div>

      {filtered.length === 0 ? (
        <Card className="p-10 rounded-2xl text-center text-sm text-[#58706D]">
          No customer enquiries matching this filter.
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((enq) => (
            <Card key={enq.id} className="p-5 rounded-2xl space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-[#0D1B1A]">
                      {enq.full_name}
                    </h2>
                    {enq.company_name && (
                      <span className="text-xs font-medium text-[#5B706D]">
                        — {enq.company_name}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#556B68] mt-0.5">
                    {enq.email} • {enq.phone} •{" "}
                    {new Date(enq.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Select
                    value={enq.status}
                    onChange={(e) =>
                      updateStatus.mutate({
                        id: enq.id,
                        status: e.target.value as EnquiryStatus,
                      })
                    }
                    className="h-9 py-1 text-xs w-32"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="quoted">Quoted</option>
                    <option value="closed">Closed</option>
                  </Select>

                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => deleteEnquiry.mutate(enq.id)}
                    aria-label="Delete enquiry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="teal">{enq.enquiry_type}</Badge>
                {enq.category && (
                  <Badge variant="neutral">{enq.category}</Badge>
                )}
              </div>

              <p className="rounded-xl bg-[#F6F9F9] p-3.5 text-sm text-[#1E3331]">
                {enq.message}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
