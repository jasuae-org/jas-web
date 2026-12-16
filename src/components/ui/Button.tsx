"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "dark" | "mint" | "teal" | "outline" | "outlineLight" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  dark: "bg-[#042B29] text-white hover:bg-[#063F3C] shadow-sm",
  mint: "bg-[#35C6B3] text-[#042B29] font-semibold hover:bg-[#28B3A0] shadow-sm",
  teal: "bg-[#0B7A6E] text-white hover:bg-[#086359] shadow-sm",
  outline:
    "border border-[#CBD6D4] bg-white text-[#0D1B1A] hover:border-[#0B7A6E] hover:text-[#0B7A6E]",
  outlineLight:
    "border border-white/35 bg-white/5 text-white hover:bg-white/15 backdrop-blur-xs",
  ghost: "text-[#0D1B1A] hover:bg-[#F0F5F4]",
  danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-9 px-3.5 text-xs rounded-md gap-1.5",
  md: "h-11 px-5 text-sm rounded-lg gap-2",
  lg: "h-12 px-6 text-sm rounded-lg gap-2",
};

export function Button({
  className,
  variant = "dark",
  size = "md",
  loading = false,
  iconLeft,
  iconRight,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : iconLeft}
      {children}
      {!loading && iconRight}
    </button>
  );
}
