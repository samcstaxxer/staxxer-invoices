import { describe, expect, it } from "vitest";
import type { Supplier } from "@prisma/client";
import { matchSuppliers } from "@/lib/suppliers";

const suppliers: Supplier[] = [
  {
    id: "1",
    name: "Bol.com B.V.",
    vatId: "NL123456789B01",
    country: "NL",
    defaultGl: "4850 – Office supplies",
    tags: ["ecommerce"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "2",
    name: "DHL Paket GmbH",
    vatId: "DE123456789",
    country: "DE",
    defaultGl: "4890 – Freight and shipping",
    tags: ["logistics"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

describe("supplier matching", () => {
  it("prefers VAT ID exact matches", () => {
    const matches = matchSuppliers(suppliers, {
      supplierName: "Bol dot com",
      supplierVatId: "NL123456789B01",
    });

    expect(matches[0]?.supplier.name).toBe("Bol.com B.V.");
    expect(matches[0]?.matchedOn).toBe("vatId");
    expect(matches[0]?.score).toBe(1);
  });

  it("falls back to fuzzy name matching", () => {
    const matches = matchSuppliers(suppliers, {
      supplierName: "DHL Paket Germany",
      supplierVatId: "",
    });

    expect(matches[0]?.supplier.name).toBe("DHL Paket GmbH");
    expect(matches[0]?.matchedOn).toBe("name");
  });

  it("returns empty array when no candidates", () => {
    const matches = matchSuppliers([], {
      supplierName: "Unknown",
      supplierVatId: "",
    });

    expect(matches).toEqual([]);
  });
});

