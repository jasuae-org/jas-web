import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createEnquiry,
  deleteEnquiry,
  getEnquiries,
  updateEnquiryStatus,
} from "@/lib/cms-store";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import type { EnquiryStatus } from "@/types/cms";

const createEnquirySchema = z.object({
  full_name: z.string().min(2, "Please enter your full name"),
  company_name: z.string().optional().default(""),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(6, "Please enter a valid phone number"),
  category: z.string().optional().default(""),
  enquiry_type: z.string().optional().default("Product Enquiry"),
  message: z.string().min(5, "Please describe your requirement"),
});

export async function GET() {
  const unauth = await requireAdminApiAuth();
  if (unauth) return unauth;

  const enquiries = await getEnquiries();
  return NextResponse.json(enquiries);
}

// Public endpoint for website customers submitting a quote request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid form data" },
        { status: 400 }
      );
    }

    const created = await createEnquiry(parsed.data);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to submit enquiry",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const unauth = await requireAdminApiAuth();
  if (unauth) return unauth;

  try {
    const body = await request.json();
    const { id, status } = body as { id: string; status: EnquiryStatus };
    if (!id || !status) {
      return NextResponse.json(
        { error: "Missing id or status" },
        { status: 400 }
      );
    }
    const updated = await updateEnquiryStatus(id, status);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Update failed" },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const unauth = await requireAdminApiAuth();
  if (unauth) return unauth;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }
    await deleteEnquiry(id);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Delete failed" },
      { status: 400 }
    );
  }
}
