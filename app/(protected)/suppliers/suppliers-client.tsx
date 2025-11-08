"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { Supplier } from "@prisma/client";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

type SuppliersResponse = {
  suppliers: Supplier[];
};

type SupplierFormState = {
  id?: string;
  name: string;
  vatId: string;
  country: string;
  defaultGl: string;
  tags: string;
};

const emptyForm: SupplierFormState = {
  name: "",
  vatId: "",
  country: "",
  defaultGl: "",
  tags: "",
};

export function SuppliersClient() {
  const [banner, setBanner] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );
  const [formState, setFormState] = useState<SupplierFormState>(emptyForm);

  const { data, isFetching, refetch } = useQuery<SuppliersResponse>({
    queryKey: ["suppliers"],
    queryFn: () => apiFetch<SuppliersResponse>("/api/suppliers"),
  });

  const suppliers = data?.suppliers ?? [];

  const upsertMutation = useMutation({
    mutationFn: async (state: SupplierFormState) => {
      const payload = {
        name: state.name,
        vatId: state.vatId || null,
        country: state.country || null,
        defaultGl: state.defaultGl || null,
        tags: state.tags ? state.tags.split(",").map((tag) => tag.trim()) : [],
      };

      if (state.id) {
        return apiFetch<{ supplier: Supplier }>(`/api/suppliers/${state.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      }

      return apiFetch<{ supplier: Supplier }>("/api/suppliers", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      setBanner({ type: "success", message: "Supplier saved." });
      setFormState(emptyForm);
      void refetch();
    },
    onError: (error: unknown) => {
      setBanner({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to save supplier.",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/suppliers/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      setBanner({ type: "success", message: "Supplier deleted." });
      void refetch();
    },
    onError: (error: unknown) => {
      setBanner({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to delete supplier.",
      });
    },
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-foreground">Supplier catalog</h1>
        <p className="text-sm text-muted-foreground">
          Manage supplier metadata used for automatic matching and exports.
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
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          {formState.id ? "Edit supplier" : "Add supplier"}
        </h2>
        <form
          className="mt-4 grid gap-3 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            void upsertMutation.mutateAsync(formState);
          }}
        >
          <label className="text-sm">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Name
            </span>
            <input
              className="form-input"
              value={formState.name}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, name: event.target.value }))
              }
              required
              placeholder="Acme Software Ltd"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              VAT ID
            </span>
            <input
              className="form-input"
              value={formState.vatId}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, vatId: event.target.value }))
              }
              placeholder="NL123456789B01"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Country
            </span>
            <input
              className="form-input uppercase"
              value={formState.country}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, country: event.target.value.toUpperCase() }))
              }
              maxLength={2}
              placeholder="NL"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Default GL account
            </span>
            <input
              className="form-input"
              value={formState.defaultGl}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, defaultGl: event.target.value }))
              }
              placeholder="4850 – Office supplies"
            />
          </label>
          <label className="text-sm md:col-span-2">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Tags (comma separated)
            </span>
            <input
              className="form-input"
              value={formState.tags}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, tags: event.target.value }))
              }
              placeholder="logistics, priority"
            />
          </label>
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" disabled={upsertMutation.isLoading}>
              {upsertMutation.isLoading ? "Saving…" : "Save supplier"}
            </Button>
            {formState.id ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setFormState(emptyForm)}
                disabled={upsertMutation.isLoading}
              >
                Cancel edit
              </Button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-border bg-card/70 p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Existing suppliers
          </h2>
          {isFetching ? (
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Refreshing…
            </span>
          ) : null}
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="pb-2 pr-4">Name</th>
                <th className="pb-2 pr-4">VAT ID</th>
                <th className="pb-2 pr-4">Country</th>
                <th className="pb-2 pr-4">Default GL</th>
                <th className="pb-2 pr-4">Tags</th>
                <th className="pb-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {suppliers.map((supplier) => (
                <tr key={supplier.id} className="hover:bg-muted/30">
                  <td className="py-2 pr-4 font-medium text-foreground">{supplier.name}</td>
                  <td className="py-2 pr-4 text-muted-foreground">{supplier.vatId ?? "—"}</td>
                  <td className="py-2 pr-4 text-muted-foreground">{supplier.country ?? "—"}</td>
                  <td className="py-2 pr-4 text-muted-foreground">{supplier.defaultGl ?? "—"}</td>
                  <td className="py-2 pr-4 text-muted-foreground">
                    {supplier.tags?.length ? supplier.tags.join(", ") : "—"}
                  </td>
                  <td className="py-2 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setFormState({
                          id: supplier.id,
                          name: supplier.name,
                          vatId: supplier.vatId ?? "",
                          country: supplier.country ?? "",
                          defaultGl: supplier.defaultGl ?? "",
                          tags: supplier.tags?.join(", ") ?? "",
                        })
                      }
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        if (
                          confirm(
                            `Delete supplier "${supplier.name}"? This cannot be undone.`,
                          )
                        ) {
                          deleteMutation.mutate(supplier.id);
                        }
                      }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

