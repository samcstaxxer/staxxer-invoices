import { z } from "zod";

export const taxLineSchema = z.object({
  rate: z.number().min(0).max(100).nullable().optional(),
  base: z.number().nullable().optional(),
  amount: z.number().nullable().optional(),
  code: z.string().optional().nullable(),
});

export const lineItemSchema = z.object({
  description: z.string().min(1, "Description is required"),
  quantity: z.number().min(0).nullable().optional(),
  unitPrice: z.number().nullable().optional(),
  total: z.number().nullable().optional(),
  tax: taxLineSchema.nullable().optional(),
  glAccount: z.string().nullable().optional(),
});

export const normalizedInvoiceSchema = z.object({
  supplierName: z.string().min(1, "Supplier name is required"),
  supplierVatId: z.string().optional().nullable(),
  supplierCountry: z.string().length(2).optional().nullable(),
  invoiceNumber: z.string().optional().nullable(),
  issueDate: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
  currency: z.string().length(3).optional().nullable(),
  subtotal: z.number().optional().nullable(),
  taxTotal: z.number().optional().nullable(),
  grandTotal: z.number().optional().nullable(),
  buyerVatId: z.string().optional().nullable(),
  reference: z.string().optional().nullable(),
  lines: z.array(lineItemSchema).min(1, "At least one line item is required"),
  notes: z.string().optional().nullable(),
  confidenceByField: z
    .record(z.coerce.number().min(0).max(1))
    .optional()
    .nullable(),
  originalFileUrl: z.string().url().optional().nullable(),
});

export const supplierSchema = z.object({
  name: z.string().min(1),
  vatId: z.string().optional().nullable(),
  country: z.string().length(2).optional().nullable(),
  defaultGl: z.string().optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
});

export type NormalizedInvoiceInput = z.infer<typeof normalizedInvoiceSchema>;
export type LineItemInput = z.infer<typeof lineItemSchema>;
export type SupplierInput = z.infer<typeof supplierSchema>;

