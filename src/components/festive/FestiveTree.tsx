"use client";

import { cn } from "@/lib/cn";

import { useFestive } from "./useFestive";

/** A small gold line-art fir tree with a star, set beside the wordmark during the holidays. */
export function FestiveTree({ className }: { className?: string }) {
  const festive = useFestive();
  if (!festive) return null;
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 30"
      className={cn(
        "text-gold h-[22px] w-[18px] animate-[festive-fade_0.8s_ease-out] lg:h-[26px] lg:w-[21px]",
        className,
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M12 2.2l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z"
        fill="currentColor"
        stroke="none"
      />
      <path d="M12 8.5l-5 6.2h3l-5 6.5h3.5L4 27h16l-4.5-5.8H19l-5-6.5h3z" />
      <path d="M12 27v2.3" />
      <circle cx="10" cy="17.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="21.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="9" cy="24.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}
