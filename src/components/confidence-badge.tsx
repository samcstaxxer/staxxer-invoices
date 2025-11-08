"use client";

import { cn } from "@/lib/utils";

export function ConfidenceBadge({ value }: { value?: number | null }) {
  if (typeof value !== "number") {
    return null;
  }

  let tone = "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200";
  if (value >= 0.9) {
    tone = "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200";
  } else if (value >= 0.6) {
    tone = "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-200";
  } else {
    tone = "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-200";
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        tone,
      )}
    >
      Confidence {Math.round(value * 100)}%
    </span>
  );
}

