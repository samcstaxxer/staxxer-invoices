import { describe, expect, it } from "vitest";
import { normalizedInvoiceSchema } from "@/lib/validation";

describe("normalized invoice validation", () => {
  const baseInvoice = {
    supplierName: "Acme Software Ltd",
    supplierVatId: "GB123456789",
    supplierCountry: "GB",
    invoiceNumber: "INV-1001",
    issueDate: "2024-01-01",
    dueDate: "2024-01-31",
    currency: "GBP",
    subtotal: 100,
    taxTotal: 0,
    grandTotal: 100,
    buyerVatId: "NL999999999B01",
    reference: "Subscription January",
    lines: [
      {
        description: "Subscription",
        quantity: 1,
        unitPrice: 100,
        total: 100,
        tax: {
          rate: 0,
          base: 100,
          amount: 0,
        },
        glAccount: "4900 – Software subscriptions",
      },
    ],
    notes: "Reverse charge VAT applies",
    originalFileUrl: "https://example.com/invoice.pdf",
  };

  it("accepts a valid invoice payload", () => {
    expect(() => normalizedInvoiceSchema.parse(baseInvoice)).not.toThrow();
  });

  it("rejects invoices without supplier name", () => {
    const invalid = { ...baseInvoice, supplierName: "" };

    expect(() => normalizedInvoiceSchema.parse(invalid)).toThrow();
  });

  it("rejects invoices without line items", () => {
    const invalid = { ...baseInvoice, lines: [] };

    expect(() => normalizedInvoiceSchema.parse(invalid)).toThrow();
  });
});

