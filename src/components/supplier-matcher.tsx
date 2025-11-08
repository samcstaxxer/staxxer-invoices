"use client";

import type { Supplier } from "@prisma/client";
import { cn } from "@/lib/utils";
import type { SupplierMatch } from "@/lib/suppliers";
import { Button } from "@/components/ui/button";

type SupplierMatcherProps = {
  suggestions: SupplierMatch[];
  onSelect: (supplier: Supplier) => void;
};

export function SupplierMatcher({ suggestions, onSelect }: SupplierMatcherProps) {
  if (!suggestions.length) {
    return (
      <div className="rounded-lg border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
        No supplier suggestions. Try updating the supplier name or VAT ID.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {suggestions.map(({ supplier, matchedOn, score }) => (
        <div
          key={supplier.id}
          className={cn(
            "flex items-center justify-between rounded-lg border border-border bg-card/50 px-4 py-3",
          )}
        >
          <div className="space-y-1 text-sm">
            <p className="font-medium text-foreground">{supplier.name}</p>
            <p className="text-xs text-muted-foreground">
              VAT: {supplier.vatId ?? "—"} · Match on {matchedOn} · Score{" "}
              {Math.round(score * 100)}%
            </p>
          </div>
          <Button size="sm" type="button" onClick={() => onSelect(supplier)}>
            Apply
          </Button>
        </div>
      ))}
    </div>
  );
}

