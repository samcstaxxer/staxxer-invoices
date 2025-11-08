import type { Supplier } from "@prisma/client";

export type SupplierMatch = {
  supplier: Supplier;
  score: number;
  matchedOn: "vatId" | "name";
};

export function matchSuppliers(
  suppliers: Supplier[],
  {
    supplierName,
    supplierVatId,
  }: { supplierName?: string | null; supplierVatId?: string | null },
  threshold = 0.5,
): SupplierMatch[] {
  if (!suppliers.length) {
    return [];
  }

  const matches: SupplierMatch[] = [];

  if (supplierVatId) {
    const exactMatch = suppliers.find((supplier) => {
      if (!supplier.vatId) return false;
      return normalize(supplier.vatId) === normalize(supplierVatId);
    });

    if (exactMatch) {
      matches.push({
        supplier: exactMatch,
        score: 1,
        matchedOn: "vatId",
      });
      return matches;
    }
  }

  if (!supplierName) {
    return matches;
  }

  for (const supplier of suppliers) {
    const score = similarity(normalize(supplier.name), normalize(supplierName));

    if (score >= threshold) {
      matches.push({
        supplier,
        score: Number(score.toFixed(3)),
        matchedOn: "name",
      });
    }
  }

  return matches.sort((a, b) => b.score - a.score);
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function similarity(a: string, b: string) {
  if (!a.length || !b.length) return 0;
  if (a === b) return 1;

  const aBigrams = bigrams(a);
  const bBigrams = bigrams(b);

  let intersection = 0;
  const set = new Map<string, number>();

  for (const bigram of aBigrams) {
    set.set(bigram, (set.get(bigram) ?? 0) + 1);
  }

  for (const bigram of bBigrams) {
    const count = set.get(bigram) ?? 0;
    if (count > 0) {
      set.set(bigram, count - 1);
      intersection += 1;
    }
  }

  return (2 * intersection) / (aBigrams.length + bBigrams.length);
}

function bigrams(value: string) {
  const pairs: string[] = [];
  for (let i = 0; i < value.length - 1; i += 1) {
    pairs.push(value.slice(i, i + 2));
  }
  return pairs;
}

