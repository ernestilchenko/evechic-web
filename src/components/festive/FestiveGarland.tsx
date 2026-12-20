"use client";

import { useFestive } from "./useFestive";

/** A thin row of gold dots along the bottom of the header, like a string of lights. */
export function FestiveGarland() {
  const festive = useFestive();
  if (!festive) return null;
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-0 -bottom-px h-[3px] animate-[festive-fade_0.8s_ease-out] bg-[radial-gradient(circle,var(--color-gold)_1px,transparent_1.6px)] bg-[length:14px_3px] bg-repeat-x opacity-80"
    />
  );
}
