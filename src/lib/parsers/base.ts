import type { NormalizedInvoice } from "@/lib/normalized-invoice";

export interface ParseContext {
  filename?: string;
}

export interface ParseResult {
  normalized: NormalizedInvoice;
  providerRaw: unknown;
}

export interface InvoiceParser {
  name: string;
  parse: (file: Buffer, mimeType: string, context?: ParseContext) => Promise<ParseResult>;
}
