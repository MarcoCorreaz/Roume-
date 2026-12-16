import React from "react";
import { cn } from "@/lib/utils";

interface RoumeLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
}

export function RoumeLogo({
  className,
  size = "md",
  showSubtitle = false,
}: RoumeLogoProps) {
  const boxSize =
    size === "sm" ? "h-8 w-8" : size === "lg" ? "h-11 w-11" : "h-9 w-9";
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 shadow-[0_1px_2px_rgba(2,132,199,0.08)]",
          boxSize
        )}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M5.5 15.5L16 6.5L26.5 15.5"
            stroke="#0284C7"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 14V25H22.5V14"
            stroke="#0EA5E9"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="13.75"
            y="17.5"
            width="4.5"
            height="7.5"
            rx="1"
            fill="#38BDF8"
          />
        </svg>
      </div>
      <div className="min-w-0 leading-none">
        <span
          className={cn(
            "font-sans font-semibold tracking-tight text-slate-900 block",
            textSize
          )}
        >
          Roume<span className="text-sky-500">.</span>
        </span>
        {showSubtitle && (
          <span className="mt-1 block text-[11px] font-medium text-slate-500 tracking-wide">
            Operações &amp; Triagem
          </span>
        )}
      </div>
    </div>
  );
}
