import { cn } from "@/lib/utils";

export function JasLogo({
  variant = "light",
  showText = true,
  className,
}: {
  variant?: "light" | "dark";
  showText?: boolean;
  className?: string;
}) {
  const isDarkBg = variant === "dark";

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <div
        className={cn(
          "shrink-0 flex items-center justify-center",
          isDarkBg && "rounded-lg bg-white px-2 py-1 shadow-xs"
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo.png"
          alt="JAS Middle East Logo"
          className={cn(
            "w-auto object-contain select-none",
            isDarkBg ? "h-7 sm:h-8" : "h-9 sm:h-10"
          )}
        />
      </div>

      {showText && (
        <>
          <span
            className={cn(
              "h-8 w-[1px] shrink-0",
              isDarkBg ? "bg-white/25" : "bg-[#D5E0DE]"
            )}
          />
          <div className="flex flex-col leading-tight">
            <span
              className={cn(
                "text-sm sm:text-[15px] font-extrabold tracking-[0.04em] uppercase",
                isDarkBg ? "text-white" : "text-[#0D1B1A]"
              )}
            >
              JAS MIDDLE EAST
            </span>
            <span
              className={cn(
                "text-[9.5px] sm:text-[10.5px] font-medium tracking-[0.01em]",
                isDarkBg ? "text-[#9AB5B2]" : "text-[#586D6A]"
              )}
            >
              Building &amp; Construction Materials Trading LLC
            </span>
          </div>
        </>
      )}
    </div>
  );
}
