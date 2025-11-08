"use client";

import type { Supplier } from "@prisma/client";
import { useMutation } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Clipboard, ClipboardCheck } from "lucide-react";
import { AuditTimeline } from "@/components/audit-timeline";
import { InvoiceForm } from "@/components/invoice-form";
import type { NormalizedInvoice } from "@/lib/normalized-invoice";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";

type AuditEntry = {
  id: string;
  action: string;
  diff: unknown;
  createdAt: string;
  actor?: {
    id: string;
    name: string | null;
    email: string | null;
  } | null;
};

type ReviewClientProps = {
  invoiceId: string;
  initialNormalized: NormalizedInvoice;
  suppliers: Supplier[];
  audit: AuditEntry[];
  downloadUrl: string | null;
};

type InvoiceDetailResponse = {
  invoice: {
    id: string;
    status: string;
    parsed: {
      normalized: NormalizedInvoice;
    } | null;
  };
  audit: AuditEntry[];
};

export function ReviewClient({
  invoiceId,
  initialNormalized,
  suppliers,
  audit,
  downloadUrl,
}: ReviewClientProps) {
  const router = useRouter();
  const [normalized, setNormalized] = useState<NormalizedInvoice>(initialNormalized);
  const [auditTrail, setAuditTrail] = useState<AuditEntry[]>(audit);
  const [exportPayload, setExportPayload] = useState<unknown | null>(null);
  const [banner, setBanner] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );
  const [copied, setCopied] = useState(false);

  const saveMutation = useMutation({
    mutationFn: (values: NormalizedInvoice) =>
      apiFetch(`/api/invoices/${invoiceId}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      }),
    onSuccess: async () => {
      setBanner({ type: "success", message: "Invoice saved successfully." });
      await refreshInvoice();
    },
    onError: (error: unknown) => {
      setBanner({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to save invoice.",
      });
    },
  });

  const exportMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ exportPayload: unknown }>(`/api/invoices/${invoiceId}/export`, {
        method: "POST",
      }),
    onSuccess: async (data) => {
      setExportPayload(data.exportPayload);
      setBanner({ type: "success", message: "Export generated successfully." });
      await refreshInvoice();
    },
    onError: (error: unknown) => {
      setBanner({
        type: "error",
        message: error instanceof Error ? error.message : "Export failed.",
      });
    },
  });

  const refreshInvoice = async () => {
    const result = await apiFetch<InvoiceDetailResponse>(`/api/invoices/${invoiceId}`);
    const updatedNormalized =
      result.invoice.parsed?.normalized ?? initialNormalized ?? normalized;
    setNormalized(updatedNormalized);
    setAuditTrail(result.audit);
    router.refresh();
  };

  const handleCopyExport = async () => {
    if (!exportPayload) return;
    await navigator.clipboard.writeText(JSON.stringify(exportPayload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const previewUrl = normalized.originalFileUrl ?? downloadUrl ?? null;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Review invoice {normalized.invoiceNumber ?? ""}
          </h1>
          <p className="text-sm text-muted-foreground">
            Validate extracted fields, match suppliers, and export structured data.
          </p>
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
            <button type="button" className="text-xs underline" onClick={() => setBanner(null)}>
              Dismiss
            </button>
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <InvoiceForm
            initialValue={normalized}
            suppliers={suppliers}
            onSubmit={(values) => saveMutation.mutateAsync(values)}
            onExport={() => exportMutation.mutateAsync()}
            isExporting={exportMutation.isLoading}
            onSupplierMatched={() => {
              setBanner({
                type: "success",
                message: "Supplier fields updated from suggestion.",
              });
            }}
          />
          {saveMutation.isLoading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Saving changes…
            </div>
          ) : null}
        </div>

        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-card/80 p-4 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Original document
            </h2>
            {previewUrl ? (
              <DocumentPreview url={previewUrl} mimeType={normalized.currency ?? ""} />
            ) : (
              <p className="text-sm text-muted-foreground">
                File preview not available. You can re-upload the invoice if needed.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-border bg-card/80 p-4 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Audit trail
            </h2>
            <AuditTimeline entries={auditTrail} />
          </section>

          {exportPayload ? (
            <section className="rounded-xl border border-border bg-card/80 p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Export payload
                </h2>
                <Button size="sm" variant="outline" onClick={handleCopyExport}>
                  {copied ? (
                    <>
                      <ClipboardCheck className="mr-2 size-4" /> Copied
                    </>
                  ) : (
                    <>
                      <Clipboard className="mr-2 size-4" /> Copy JSON
                    </>
                  )}
                </Button>
              </div>
              <pre className="max-h-80 overflow-auto rounded bg-muted px-3 py-2 text-xs text-muted-foreground">
                {JSON.stringify(exportPayload, null, 2)}
              </pre>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function DocumentPreview({ url }: { url: string }) {
  const isImage = /\.(png|jpg|jpeg|gif)$/i.test(url);

  if (isImage) {
    return (
      <div className="relative h-[520px] w-full overflow-hidden rounded-lg border border-border bg-muted/40">
        <Image src={url} alt="Invoice preview" fill className="object-contain" />
      </div>
    );
  }

  return (
    <iframe
      src={url}
      title="Invoice preview"
      className="h-[520px] w-full rounded-lg border border-border bg-muted/40"
    />
  );
}

