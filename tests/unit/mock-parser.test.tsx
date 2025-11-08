import { describe, expect, it } from "vitest";
import { mockParser } from "@/lib/parsers/mock";

describe("mock parser fixtures", () => {
  it("returns fixture data for known filename", async () => {
    const result = await mockParser.parse(Buffer.alloc(0), "application/pdf", {
      filename: "bol_nl_simple.pdf",
    });

    expect(result.normalized.supplierName).toBe("Bol.com B.V.");
    expect(result.normalized.lines?.[0]?.description).toMatch(/Office supplies/i);
    expect(result.normalized.confidenceByField?.invoiceNumber).toBeCloseTo(0.95, 2);
  });

  it("falls back to default fixture for unknown filename", async () => {
    const result = await mockParser.parse(Buffer.alloc(0), "application/pdf", {
      filename: "unknown.pdf",
    });

    expect(result.normalized.supplierName).toBe("Sample Supplier BV");
    expect(result.normalized.grandTotal).toBe(121);
  });
});

