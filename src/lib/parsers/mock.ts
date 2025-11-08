import type { InvoiceParser, ParseResult } from "@/lib/parsers/base";

type FixtureKey = "bol_nl_simple" | "de_logistics_multi" | "gb_software" | "default";

const fixtures: Record<FixtureKey, ParseResult> = {
  bol_nl_simple: {
    normalized: {
      supplierName: "Bol.com B.V.",
      supplierVatId: "NL123456789B01",
      supplierCountry: "NL",
      invoiceNumber: "INV-2024-001",
      issueDate: "2024-09-01",
      dueDate: "2024-09-15",
      currency: "EUR",
      subtotal: 120.5,
      taxTotal: 25.305,
      grandTotal: 145.805,
      buyerVatId: "NL999999999B01",
      reference: "PO-1001",
      lines: [
        {
          description: "Office supplies bundle",
          quantity: 1,
          unitPrice: 120.5,
          total: 120.5,
          tax: { rate: 21, base: 120.5, amount: 25.305, code: "VAT21" },
          glAccount: "4850 – Office supplies",
        },
      ],
      confidenceByField: {
        supplierName: 0.96,
        supplierVatId: 0.93,
        invoiceNumber: 0.95,
        issueDate: 0.91,
        dueDate: 0.58,
        grandTotal: 0.98,
      },
      notes: "Thanks for shopping with Bol.com!",
    },
    providerRaw: {
      fixtureId: "bol_nl_simple",
      text: ["Bol.com B.V.", "Invoice INV-2024-001", "€145.81"],
      tokens: [
        { value: "INV-2024-001", confidence: 0.95 },
        { value: "145.81", confidence: 0.98 },
      ],
    },
  },
  de_logistics_multi: {
    normalized: {
      supplierName: "DHL Paket GmbH",
      supplierVatId: "DE123456789",
      supplierCountry: "DE",
      invoiceNumber: "DE-LOG-9931",
      issueDate: "2024-08-20",
      dueDate: "2024-09-04",
      currency: "EUR",
      subtotal: 410.75,
      taxTotal: 78.04,
      grandTotal: 488.79,
      buyerVatId: "NL999999999B01",
      reference: "FULFILLMENT-2024-08",
      lines: [
        {
          description: "International parcel shipments",
          quantity: 45,
          unitPrice: 6.95,
          total: 312.75,
          tax: { rate: 19, base: 312.75, amount: 59.4225, code: "VAT19" },
          glAccount: "4890 – Freight and shipping",
        },
        {
          description: "Fuel surcharge",
          quantity: 1,
          unitPrice: 48.0,
          total: 48.0,
          tax: { rate: 19, base: 48.0, amount: 9.12 },
        },
        {
          description: "Handling & insurance",
          quantity: 1,
          unitPrice: 50.0,
          total: 50.0,
          tax: { rate: 19, base: 50.0, amount: 9.5 },
        },
      ],
      confidenceByField: {
        supplierName: 0.92,
        supplierVatId: 0.89,
        invoiceNumber: 0.9,
        grandTotal: 0.88,
        dueDate: 0.62,
      },
      notes: "Ansprechpartner: logistics@dhl.de",
    },
    providerRaw: {
      fixtureId: "de_logistics_multi",
      lines: [
        { text: "International parcel shipments", confidence: 0.9 },
        { text: "Fuel surcharge", confidence: 0.85 },
        { text: "Handling & insurance", confidence: 0.83 },
      ],
    },
  },
  gb_software: {
    normalized: {
      supplierName: "Acme Software Ltd",
      supplierVatId: "GB123456789",
      supplierCountry: "GB",
      invoiceNumber: "GB-SUB-7788",
      issueDate: "2024-10-01",
      dueDate: "2024-10-31",
      currency: "GBP",
      subtotal: 299.0,
      taxTotal: 0,
      grandTotal: 299.0,
      buyerVatId: "NL999999999B01",
      reference: "Subscription October 2024",
      lines: [
        {
          description: "Enterprise subscription (October 2024)",
          quantity: 1,
          unitPrice: 299.0,
          total: 299.0,
          tax: { rate: 0, base: 299.0, amount: 0, code: "REVERSE_CHARGE" },
          glAccount: "4900 – Software subscriptions",
        },
        {
          description: "User seats (25)",
          quantity: 25,
          unitPrice: 0,
          total: 0,
        },
      ],
      confidenceByField: {
        supplierName: 0.94,
        invoiceNumber: 0.87,
        grandTotal: 0.93,
        notes: 0.55,
      },
      notes: "Reverse-charge VAT applies. Customer to self-account for VAT.",
    },
    providerRaw: {
      fixtureId: "gb_software",
      annotations: {
        reverseCharge: true,
        vatRate: 0,
      },
    },
  },
  default: {
    normalized: {
      supplierName: "Sample Supplier BV",
      invoiceNumber: "INV-0001",
      issueDate: "2024-01-01",
      currency: "EUR",
      subtotal: 100,
      taxTotal: 21,
      grandTotal: 121,
      lines: [
        {
          description: "General expense",
          quantity: 1,
          unitPrice: 100,
          total: 100,
          tax: { rate: 21, base: 100, amount: 21 },
        },
      ],
      confidenceByField: {
        supplierName: 0.8,
        invoiceNumber: 0.75,
        grandTotal: 0.8,
      },
    },
    providerRaw: {
      fixtureId: "default",
    },
  },
};

const filenameMap: Record<string, FixtureKey> = {
  "bol_nl_simple.pdf": "bol_nl_simple",
  "bol-nl-simple.pdf": "bol_nl_simple",
  "de_logistics_multi.pdf": "de_logistics_multi",
  "de-logistics-multi.pdf": "de_logistics_multi",
  "gb_software.png": "gb_software",
  "gb-software.png": "gb_software",
};

const resolveFixture = (filename?: string): FixtureKey => {
  if (!filename) return "default";
  const normalized = filename.toLowerCase();
  return filenameMap[normalized] ?? "default";
};

export const mockParser: InvoiceParser = {
  name: "mock",
  async parse(_file, _mimeType, context) {
    const fixtureKey = resolveFixture(context?.filename);
    return fixtures[fixtureKey];
  },
};
