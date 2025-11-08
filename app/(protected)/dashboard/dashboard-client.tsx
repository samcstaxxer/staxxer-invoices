"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, RefreshCw, SlidersHorizontal } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type { NormalizedInvoice } from "@/lib/normalized-invoice";

type DashboardInvoice = {
  id: string;
  filename: string;
  status: string;
  createdAt: string;
  provider: string;
  error: string | null;
  parsed: {
    id: string;
    normalized: NormalizedInvoice;
    confidence: number | null;
  } | null;
};

type DashboardResponse = {
  invoices: DashboardInvoice[];
};

const STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Needs review", value: "needs_review" },
  { label: "Uploaded", value: "uploaded" },
  { label: "Failed", value: "failed" },
  { label: "Exported", value: "exported" },
];

export function DashboardClient() {
  const [filter, setFilter] = useState<string>("all");
  const [banner, setBanner] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const queryKey = useMemo(() => ["invoices", filter], [filter]);

  const { data, isFetching, refetch } = useQuery<DashboardResponse>({
    queryKey,
    queryFn: async () => {
      const params = filter === "all" ? "" : `?status=${filter}`;
      return apiFetch<DashboardResponse>(`/api/invoices${params}`);
    },
  });

  const invoices = data?.invoices ?? [];

  const parseInvoice = useCallback(
    async (id: string) => {
      try {
        await apiFetch(`/api/parse/${id}`, { method: "POST" });
        setBanner({ type: "success", message: "Parsing started." });
        await refetch();
      } catch (error) {
        setBanner({
          type: "error",
          message:
            error instanceof Error ? error.message : "Failed to trigger parsing, please retry.",
        });
      }
    },
    [refetch],
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Invoice dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Track upload, parsing, and review progress in real time.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw className="mr-2 size-4" />
            Refresh
          </Button>
          <Link href="/upload">
            <Button type="button" size="sm">
              Upload invoices
            </Button>
          </Link>
        </div>
      </header>

      {banner ? (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            banner.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-900/10 dark:text-emerald-200"
              : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-900/10 dark:text-rose-200"
          }`}
        >
          <div className="flex items-center justify-between">
            <span>{banner.message}</span>
            <button
              type="button"
              className="text-xs underline"
              onClick={() => setBanner(null)}
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <SlidersHorizontal className="size-4" /> Filters
        </span>
        {STATUS_FILTERS.map((status) => (
          <button
            key={status.value}
            type="button"
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              filter === status.value
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
            onClick={() => setFilter(status.value)}
          >
            {status.label}
          </button>
        ))}
      </div>

      <section className="grid gap-4">
        {isFetching && !invoices.length ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Loading invoices…
          </div>
        ) : null}

        {!isFetching && !invoices.length ? (
          <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
            No invoices yet. Upload documents to start parsing.
          </div>
        ) : null}

        {invoices.map((invoice) => {
          const normalized = invoice.parsed?.normalized;
          return (
            <article
              key={invoice.id}
              className="rounded-xl border border-border bg-card/70 p-5 shadow-sm transition hover:border-primary/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    {normalized?.supplierName ?? invoice.filename}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Uploaded {new Date(invoice.createdAt).toLocaleString()} · Provider{" "}
                    {invoice.provider}
                  </p>
                </div>
                <StatusBadge status={invoice.status} />
              </div>

              <div className="mt-4 grid gap-2 text-xs text-muted-foreground sm:grid-cols-3">
                <p>Invoice #{normalized?.invoiceNumber ?? "—"}</p>
                <p>Total {normalized?.grandTotal ?? "—"} {normalized?.currency ?? ""}</p>
                <p>Confidence {invoice.parsed?.confidence ? `${Math.round(invoice.parsed.confidence * 100)}%` : "n/a"}</p>
              </div>

              {invoice.error ? (
                <p className="mt-3 rounded bg-rose-50 px-3 py-2 text-xs text-rose-600 dark:bg-rose-900/20 dark:text-rose-200">
                  Error: {invoice.error}
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/review/${invoice.id}`}>
                  <Button size="sm" variant="outline">
                    Review
                  </Button>
                </Link>
                {(invoice.status === "uploaded" || invoice.status === "failed") && (
                  <Button size="sm" onClick={() => parseInvoice(invoice.id)}>
                    Trigger parse
                  </Button>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

