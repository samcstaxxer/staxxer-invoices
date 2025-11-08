"use client";

import type { Supplier } from "@prisma/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import type { SupplierMatch } from "@/lib/suppliers";
import { matchSuppliers } from "@/lib/suppliers";
import type { NormalizedInvoice } from "@/lib/normalized-invoice";
import {
  normalizedInvoiceSchema,
  type LineItemInput,
  type NormalizedInvoiceInput,
} from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { ConfidenceBadge } from "@/components/confidence-badge";
import { SupplierMatcher } from "@/components/supplier-matcher";

type InvoiceFormProps = {
  initialValue: NormalizedInvoice;
  suppliers: Supplier[];
  onSubmit: (values: NormalizedInvoiceInput) => Promise<void>;
  onExport: () => Promise<void>;
  onSupplierMatched?: (supplier: Supplier) => void;
  isExporting?: boolean;
};

export function InvoiceForm({
  initialValue,
  suppliers,
  onSubmit,
  onExport,
  onSupplierMatched,
  isExporting,
}: InvoiceFormProps) {
  const form = useForm<NormalizedInvoiceInput>({
    resolver: zodResolver(normalizedInvoiceSchema),
    defaultValues: fromNormalized(initialValue),
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors },
    setValue,
  } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "lines",
  });

  useEffect(() => {
    reset(fromNormalized(initialValue));
  }, [initialValue, reset]);

  useKeyboardShortcut("s", (event) => {
    if (event.metaKey) {
      event.preventDefault();
      void handleSubmit(onSubmit)();
    }
  });

  useKeyboardShortcut("Enter", (event) => {
    if (event.metaKey) {
      event.preventDefault();
      void onExport();
    }
  });

  const supplierName = useWatch({ control, name: "supplierName" });
  const supplierVatId = useWatch({ control, name: "supplierVatId" });

  const suggestions = useMemo<SupplierMatch[]>(() => {
    return matchSuppliers(
      suppliers,
      {
        supplierName,
        supplierVatId,
      },
      0.45,
    );
  }, [supplierName, supplierVatId, suppliers]);

  return (
    <form
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="space-y-6">
        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm">
          <header className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Supplier</h2>
            <ConfidenceBadge value={initialValue.confidenceByField?.supplierName ?? null} />
          </header>
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Supplier name"
              error={errors.supplierName?.message}
              confidence={initialValue.confidenceByField?.supplierName}
            >
              <input
                {...register("supplierName", {
                  setValueAs: (value) => value?.trim(),
                })}
                className="form-input"
                placeholder="Acme Logistics B.V."
                required
              />
            </Field>
            <Field
              label="Supplier VAT ID"
              error={errors.supplierVatId?.message}
              confidence={initialValue.confidenceByField?.supplierVatId}
            >
              <input
                {...register("supplierVatId", {
                  setValueAs: (value) => (value?.trim() ? value.trim() : undefined),
                })}
                className="form-input"
                placeholder="NL123456789B01"
              />
            </Field>
            <Field
              label="Country"
              error={errors.supplierCountry?.message}
              confidence={initialValue.confidenceByField?.supplierCountry}
            >
              <input
                {...register("supplierCountry", {
                  setValueAs: (value) => (value?.trim() ? value.trim().toUpperCase() : undefined),
                })}
                className="form-input uppercase"
                placeholder="NL"
                maxLength={2}
              />
            </Field>
            <Field
              label="Buyer VAT ID"
              error={errors.buyerVatId?.message}
              confidence={initialValue.confidenceByField?.buyerVatId}
            >
              <input
                {...register("buyerVatId", {
                  setValueAs: (value) => (value?.trim() ? value.trim() : undefined),
                })}
                className="form-input"
                placeholder="NL999999999B01"
              />
            </Field>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm">
          <header className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Invoice details</h2>
            <ConfidenceBadge value={initialValue.confidenceByField?.invoiceNumber ?? null} />
          </header>
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Invoice number"
              error={errors.invoiceNumber?.message}
              confidence={initialValue.confidenceByField?.invoiceNumber}
            >
              <input
                {...register("invoiceNumber", {
                  setValueAs: (value) => (value?.trim() ? value.trim() : undefined),
                })}
                className="form-input"
                placeholder="INV-2024-001"
              />
            </Field>
            <Field
              label="Reference"
              error={errors.reference?.message}
              confidence={initialValue.confidenceByField?.reference}
            >
              <input
                {...register("reference", {
                  setValueAs: (value) => (value?.trim() ? value.trim() : undefined),
                })}
                className="form-input"
                placeholder="PO-2048"
              />
            </Field>
            <Field
              label="Issue date"
              error={errors.issueDate?.message}
              confidence={initialValue.confidenceByField?.issueDate}
            >
              <input
                {...register("issueDate", {
                  setValueAs: (value) => (value?.trim() ? value.trim() : undefined),
                })}
                type="date"
                className="form-input"
              />
            </Field>
            <Field
              label="Due date"
              error={errors.dueDate?.message}
              confidence={initialValue.confidenceByField?.dueDate}
            >
              <input
                {...register("dueDate", {
                  setValueAs: (value) => (value?.trim() ? value.trim() : undefined),
                })}
                type="date"
                className="form-input"
              />
            </Field>
            <Field
              label="Currency"
              error={errors.currency?.message}
              confidence={initialValue.confidenceByField?.currency}
            >
              <input
                {...register("currency", {
                  setValueAs: (value) => (value?.trim() ? value.trim().toUpperCase() : undefined),
                })}
                className="form-input uppercase"
                placeholder="EUR"
                maxLength={3}
              />
            </Field>
            <Field
              label="Subtotal"
              error={errors.subtotal?.message}
              confidence={initialValue.confidenceByField?.subtotal}
            >
              <input
                {...register("subtotal", {
                  setValueAs: (value) => (value === "" ? null : Number(value)),
                })}
                className="form-input"
                type="number"
                step="0.01"
              />
            </Field>
            <Field
              label="Tax total"
              error={errors.taxTotal?.message}
              confidence={initialValue.confidenceByField?.taxTotal}
            >
              <input
                {...register("taxTotal", {
                  setValueAs: (value) => (value === "" ? null : Number(value)),
                })}
                className="form-input"
                type="number"
                step="0.01"
              />
            </Field>
            <Field
              label="Grand total"
              error={errors.grandTotal?.message}
              confidence={initialValue.confidenceByField?.grandTotal}
            >
              <input
                {...register("grandTotal", {
                  setValueAs: (value) => (value === "" ? null : Number(value)),
                })}
                className="form-input"
                type="number"
                step="0.01"
              />
            </Field>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm">
          <header className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Line items</h2>
            <ConfidenceBadge value={initialValue.confidenceByField?.lines ?? null} />
          </header>

          <table className="w-full table-fixed border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="w-2/5 pb-2">Description</th>
                <th className="w-[70px] pb-2">Qty</th>
                <th className="w-[90px] pb-2">Unit</th>
                <th className="w-[90px] pb-2">Total</th>
                <th className="w-[90px] pb-2">Tax %</th>
                <th className="w-[120px] pb-2">GL account</th>
                <th className="pb-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {fields.map((field, index) => (
                <tr key={field.id}>
                  <td className="py-2 pr-2">
                    <input
                      {...register(`lines.${index}.description` as const, {
                        setValueAs: (value) => value?.trim(),
                      })}
                      className="form-input"
                      placeholder="Consulting services"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <input
                      {...register(`lines.${index}.quantity` as const, {
                        setValueAs: (value) => (value === "" ? null : Number(value)),
                      })}
                      type="number"
                      step="0.01"
                      className="form-input"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <input
                      {...register(`lines.${index}.unitPrice` as const, {
                        setValueAs: (value) => (value === "" ? null : Number(value)),
                      })}
                      type="number"
                      step="0.01"
                      className="form-input"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <input
                      {...register(`lines.${index}.total` as const, {
                        setValueAs: (value) => (value === "" ? null : Number(value)),
                      })}
                      type="number"
                      step="0.01"
                      className="form-input"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Controller
                      control={control}
                      name={`lines.${index}.tax.rate` as const}
                      render={({ field: taxField }) => (
                        <input
                          {...taxField}
                          type="number"
                          step="0.01"
                          className="form-input"
                          onChange={(event) =>
                            taxField.onChange(event.target.value ? Number(event.target.value) : null)
                          }
                        />
                      )}
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <input
                      {...register(`lines.${index}.glAccount` as const)}
                      className="form-input"
                    />
                  </td>
                  <td className="py-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => remove(index)}
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                append({
                  description: "",
                  quantity: null,
                  unitPrice: null,
                  total: null,
                  tax: { rate: null, base: null, amount: null },
                  glAccount: null,
                } as LineItemInput)
              }
            >
              Add line item
            </Button>
          </div>

          {errors.lines ? (
            <p className="mt-2 text-xs text-rose-500">{errors.lines.message as string}</p>
          ) : null}
        </section>

        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm">
          <Field label="Notes" error={errors.notes?.message}>
            <textarea
              {...register("notes", {
                setValueAs: (value) => (value?.trim() ? value : undefined),
              })}
              className="form-textarea"
              rows={4}
              placeholder="Any special remarks or instructions."
            />
          </Field>
        </section>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : "Save (⌘S)"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void onExport();
            }}
            disabled={isSubmitting || isExporting}
          >
            {isExporting ? "Exporting…" : "Export (⌘⏎)"}
          </Button>
        </div>
      </div>

      <aside className="space-y-6">
        <section className="rounded-xl border border-border bg-card/80 p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Suggested suppliers
          </h3>
          <SupplierMatcher
            suggestions={suggestions}
            onSelect={(supplier) => {
              setValue("supplierName", supplier.name);
              if (supplier.vatId) setValue("supplierVatId", supplier.vatId);
              if (supplier.country) setValue("supplierCountry", supplier.country);
              if (supplier.defaultGl && fields.length) {
                fields.forEach((_field, index) =>
                  setValue(`lines.${index}.glAccount`, supplier.defaultGl ?? ""),
                );
              }
              if (onSupplierMatched) onSupplierMatched(supplier);
            }}
          />
        </section>

        <section className="rounded-xl border border-border bg-card/80 p-5 text-sm shadow-sm text-muted-foreground">
          <p className="font-medium text-foreground">Keyboard shortcuts</p>
          <ul className="mt-2 space-y-1">
            <li>
              <kbd className="kbd">⌘S</kbd> Save corrections
            </li>
            <li>
              <kbd className="kbd">⌘⏎</kbd> Export invoice
            </li>
            <li>
              <kbd className="kbd">Tab</kbd> Move between fields
            </li>
            <li>
              <kbd className="kbd">⌥⌫</kbd> Clear current field
            </li>
          </ul>
        </section>
      </aside>
    </form>
  );
}

function Field({
  label,
  error,
  children,
  confidence,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  confidence?: number;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
        <ConfidenceBadge value={confidence ?? null} />
      </span>
      {children}
      {error ? <span className="text-xs text-rose-500">{error}</span> : null}
    </label>
  );
}

function fromNormalized(value: NormalizedInvoice): NormalizedInvoiceInput {
  return {
    supplierName: value.supplierName ?? "",
    supplierVatId: value.supplierVatId ?? "",
    supplierCountry: value.supplierCountry ?? "",
    invoiceNumber: value.invoiceNumber ?? "",
    issueDate: value.issueDate ?? "",
    dueDate: value.dueDate ?? "",
    currency: value.currency ?? "",
    subtotal: value.subtotal ?? null,
    taxTotal: value.taxTotal ?? null,
    grandTotal: value.grandTotal ?? null,
    buyerVatId: value.buyerVatId ?? "",
    reference: value.reference ?? "",
    lines:
      value.lines?.map((line) => ({
        description: line.description ?? "",
        quantity: line.quantity ?? null,
        unitPrice: line.unitPrice ?? null,
        total: line.total ?? null,
        tax: line.tax
          ? {
              rate: line.tax.rate ?? null,
              base: line.tax.base ?? null,
              amount: line.tax.amount ?? null,
              code: line.tax.code ?? null,
            }
          : { rate: null, base: null, amount: null, code: null },
        glAccount: line.glAccount ?? null,
      })) ?? [
        {
          description: "",
          quantity: null,
          unitPrice: null,
          total: null,
          tax: { rate: null, base: null, amount: null, code: null },
          glAccount: null,
        },
      ],
    notes: value.notes ?? "",
    confidenceByField: value.confidenceByField ?? null,
    originalFileUrl: value.originalFileUrl ?? null,
  };
}

function useKeyboardShortcut(key: string, handler: (event: KeyboardEvent) => void) {
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === key.toLowerCase()) {
        handler(event);
      }
    };

    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [handler, key]);
}

