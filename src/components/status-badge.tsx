"use client";

import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<
  string,
  { background: string; text: string; label: string }
> = {
  uploaded: {
    background: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200",
    label: "Uploaded",
  },
  parsing: {
    background: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200",
    label: "Parsing",
  },
  needs_review: {
    background: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200",
    label: "Needs review",
  },
  parsed: {
    background: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200",
    label: "Ready",
  },
  exported: {
    background: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200",
    label: "Exported",
  },
  failed: {
    background: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200",
    label: "Failed",
  },
};

export function StatusBadge({ status }: { status: string }) {
  const data = STATUS_STYLES[status] ?? STATUS_STYLES.uploaded;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        data.background,
      )}
    >
      {data.label}
    </span>
  );
}

