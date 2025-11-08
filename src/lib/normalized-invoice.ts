export type Money = {
  amount: number;
  currency: string;
};

export type TaxLine = {
  rate?: number | null;
  base?: number | null;
  amount?: number | null;
  code?: string | null;
};

export type LineItem = {
  description: string;
  quantity?: number;
  unitPrice?: number;
  total?: number;
  tax?: TaxLine;
  glAccount?: string;
};

export type NormalizedInvoice = {
  supplierName?: string | null;
  supplierVatId?: string | null;
  supplierCountry?: string | null;
  invoiceNumber?: string | null;
  issueDate?: string | null;
  dueDate?: string | null;
  currency?: string | null;
  subtotal?: number | null;
  taxTotal?: number | null;
  grandTotal?: number | null;
  buyerVatId?: string | null;
  reference?: string | null;
  lines?: LineItem[] | null;
  notes?: string | null;
  confidenceByField?: Record<string, number | null> | null;
  originalFileUrl?: string | null;
};
