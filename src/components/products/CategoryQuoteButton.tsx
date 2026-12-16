"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { QuoteModal } from "@/components/forms/QuoteModal";
import { cn } from "@/lib/utils";

export function CategoryQuoteButton({
  categoryName,
  label = "Request a Quote",
  variant = "mint",
  fullWidth = false,
}: {
  categoryName: string;
  label?: string;
  variant?: "mint" | "dark" | "teal";
  fullWidth?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        className={cn(fullWidth && "w-full")}
        onClick={() => setOpen(true)}
        iconRight={<ArrowRight className="h-4 w-4" />}
      >
        {label}
      </Button>
      <QuoteModal
        open={open}
        onClose={() => setOpen(false)}
        defaultCategory={categoryName}
      />
    </>
  );
}
