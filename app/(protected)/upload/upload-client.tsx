"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { FileDropzone } from "@/components/file-dropzone";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { apiFetch } from "@/lib/api";

type UploadResponse = {
  uploads: Array<{
    id: string;
    status: string;
    filename: string;
  }>;
};

export function UploadClient() {
  const router = useRouter();
  const [recentUploads, setRecentUploads] = useState<UploadResponse["uploads"]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async (files: File[]) => {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      return (await response.json()) as UploadResponse;
    },
    onError: (uploadError: unknown) => {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed");
    },
  });

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    const result = await mutation.mutateAsync(files);
    setRecentUploads(result.uploads);
    setIsParsing(true);

    try {
      await Promise.all(
        result.uploads.map((upload) => apiFetch(`/api/parse/${upload.id}`, { method: "POST" })),
      );

      setRecentUploads((current) =>
        current.map((item) => ({ ...item, status: "needs_review" })),
      );
      router.refresh();
    } catch (parseError) {
      setError(
        parseError instanceof Error
          ? parseError.message
          : "Some invoices failed to parse automatically.",
      );
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-foreground">Upload invoices</h1>
        <p className="text-sm text-muted-foreground">
          Drag & drop PDF, JPG, or PNG invoices. We will parse them immediately using the active
          provider.
        </p>
      </header>

      <FileDropzone
        accept=".pdf,image/png,image/jpeg"
        onFilesSelected={(files) => void handleFilesSelected(files)}
      />

      {mutation.isLoading || isParsing ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          {mutation.isLoading ? "Uploading files…" : "Parsing invoices…"}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-900/10 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      {recentUploads.length ? (
        <section className="rounded-xl border border-border bg-card/70 p-6 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Recent uploads
          </h2>
          <ul className="mt-4 space-y-3">
            {recentUploads.map((upload) => (
              <li
                key={upload.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/80 bg-background px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-foreground">{upload.filename}</p>
                  <p className="text-xs text-muted-foreground">ID: {upload.id}</p>
                </div>
                <StatusBadge status={upload.status} />
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" asChild>
                    <a href={`/review/${upload.id}`}>Open review</a>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

