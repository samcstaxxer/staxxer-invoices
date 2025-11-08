"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { PARSER_PROVIDERS } from "@/lib/parsers/index";

type SettingsResponse = {
  settings: {
    provider: (typeof PARSER_PROVIDERS)[number];
    data?: Record<string, unknown> | null;
  };
};

export function SettingsClient() {
  const [banner, setBanner] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const { data, isFetching, refetch } = useQuery<SettingsResponse>({
    queryKey: ["settings"],
    queryFn: () => apiFetch<SettingsResponse>("/api/settings"),
  });

  const provider = data?.settings.provider ?? "mock";

  const mutation = useMutation({
    mutationFn: (nextProvider: string) =>
      apiFetch("/api/settings", {
        method: "PATCH",
        body: JSON.stringify({ provider: nextProvider }),
      }),
    onSuccess: () => {
      setBanner({ type: "success", message: "Settings saved." });
      void refetch();
    },
    onError: (error: unknown) => {
      setBanner({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to save settings.",
      });
    },
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-foreground">Parsing settings</h1>
        <p className="text-sm text-muted-foreground">
          Choose which parser provider to use for new invoices. The mock adapter is ideal for local
          development.
        </p>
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

      <section className="rounded-xl border border-border bg-card/70 p-6 shadow-sm">
        <header className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Active parser
          </h2>
          {isFetching ? (
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Loading…
            </span>
          ) : null}
        </header>

        <div className="space-y-3">
          {PARSER_PROVIDERS.map((option) => (
            <label
              key={option}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border border-border/80 bg-background px-4 py-3 transition hover:border-primary/40 ${
                provider === option ? "border-primary bg-primary/5" : ""
              }`}
            >
              <input
                type="radio"
                name="provider"
                className="mt-1"
                checked={provider === option}
                onChange={() => mutation.mutate(option)}
              />
              <div>
                <p className="text-sm font-medium text-foreground capitalize">{option}</p>
                <p className="text-xs text-muted-foreground">
                  {providerDescriptions[option] ?? "External parsing provider."}
                </p>
              </div>
            </label>
          ))}
        </div>

        <Button
          type="button"
          className="mt-4"
          variant="outline"
          onClick={() => refetch()}
          disabled={mutation.isLoading}
        >
          Refresh status
        </Button>
      </section>

      <section className="rounded-xl border border-dashed border-border bg-card/40 p-6 text-sm text-muted-foreground">
        <h2 className="text-sm font-semibold text-foreground">Provider credentials</h2>
        <p className="mt-2">
          Configure provider-specific credentials via environment variables. Refer to{" "}
          <code className="kbd">.env.example</code> for required keys. In development the mock
          provider provides deterministic fixtures for regression testing.
        </p>
      </section>
    </div>
  );
}

const providerDescriptions: Record<string, string> = {
  mock: "Fixture-based parser ideal for offline development.",
  mindee: "Mindee OCR API (requires MINDEE_API_KEY).",
  gdocai: "Google Document AI parser (requires service account JSON).",
  awstextract: "AWS Textract integration (requires AWS credentials).",
};

