import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Badge({
  children,
  variant = "teal",
  className,
}: {
  children: ReactNode;
  variant?: "teal" | "mint" | "dark" | "neutral" | "success" | "warning" | "info";
  className?: string;
}) {
  const styles = {
    teal: "bg-[#0B7A6E]/10 text-[#0B7A6E] border-[#0B7A6E]/20",
    mint: "bg-[#35C6B3]/15 text-[#065A51] border-[#35C6B3]/30",
    dark: "bg-[#042B29] text-white border-[#042B29]",
    neutral: "bg-slate-100 text-slate-700 border-slate-200",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    info: "bg-sky-50 text-sky-700 border-sky-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Card({
  children,
  className,
  hover = false,
  ...props
}: HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[#E4ECEB] bg-white shadow-[0_2px_12px_rgba(4,43,41,0.04)]",
        hover &&
          "transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(4,43,41,0.1)] hover:border-[#0B7A6E]/30",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function SectionHeader({
  kicker,
  titlePrefix,
  titleHighlight,
  description,
  dark = false,
  className,
}: {
  kicker: string;
  titlePrefix: string;
  titleHighlight: string;
  description?: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            "h-[2px] w-5 rounded-full",
            dark ? "bg-[#35C6B3]" : "bg-[#0B7A6E]"
          )}
        />
        <span
          className={cn(
            "text-[11px] font-semibold uppercase tracking-[0.16em]",
            dark ? "text-[#9ED9D1]" : "text-[#58706D]"
          )}
        >
          {kicker}
        </span>
      </div>
      <h2
        className={cn(
          "text-2xl sm:text-3xl lg:text-[34px] font-bold leading-[1.18] tracking-[-0.02em]",
          dark ? "text-white" : "text-[#0D1B1A]"
        )}
      >
        {titlePrefix}{" "}
        <span className={dark ? "text-[#35C6B3]" : "text-[#0B7A6E]"}>
          {titleHighlight}
        </span>
      </h2>
      {description && (
        <p
          className={cn(
            "text-sm sm:text-[15px] leading-relaxed",
            dark ? "text-[#B8CECB]" : "text-[#4E605E]"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-lg bg-[#E4ECEB]/70", className)}
    />
  );
}
