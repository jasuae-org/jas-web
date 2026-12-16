"use client";

import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

const baseFieldClass =
  "w-full rounded-lg border border-[#D3DFDD] bg-white px-3.5 py-2.5 text-sm text-[#0D1B1A] placeholder:text-[#899B99] focus:border-[#0B7A6E] focus:outline-none focus:ring-2 focus:ring-[#0B7A6E]/15 transition-all";

export function Input({
  label,
  error,
  className,
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold uppercase tracking-wide text-[#3D5250]"
        >
          {label}
        </label>
      )}
      <input id={id} className={cn(baseFieldClass, className)} {...props} />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function Textarea({
  label,
  error,
  className,
  id,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold uppercase tracking-wide text-[#3D5250]"
        >
          {label}
        </label>
      )}
      <textarea
        id={id}
        className={cn(baseFieldClass, "min-h-[100px] resize-y", className)}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function Select({
  label,
  error,
  className,
  id,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold uppercase tracking-wide text-[#3D5250]"
        >
          {label}
        </label>
      )}
      <select id={id} className={cn(baseFieldClass, className)} {...props}>
        {children}
      </select>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
