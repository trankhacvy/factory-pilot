export type InvoiceStatus = "draft" | "sent" | "paid";

export interface InvoiceLine {
  description: string;
  quantity: number;
  unitPriceCents: number;
}

export interface Invoice {
  id: string;
  customer: string;
  status: InvoiceStatus;
  /** Calendar date, YYYY-MM-DD. */
  dueDate: string;
  /** Percent, such as 8 or 8.25. */
  taxRate: number;
  lines: InvoiceLine[];
}

export interface Totals {
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
}

const PERCENT = 100;

const NEXT_STATUS: Record<InvoiceStatus, InvoiceStatus | null> = {
  draft: "sent",
  sent: "paid",
  paid: null,
};

export function invoiceTotals({ lines, taxRate }: Pick<Invoice, "lines" | "taxRate">): Totals {
  let subtotalCents = 0;
  let taxCents = 0;

  for (const line of lines) {
    const lineCents = Math.round(line.quantity * line.unitPriceCents);

    subtotalCents += lineCents;
    taxCents += Math.round((lineCents * taxRate) / PERCENT);
  }

  return { subtotalCents, taxCents, totalCents: subtotalCents + taxCents };
}

export function isOverdue(invoice: Invoice, today: string): boolean {
  return invoice.status !== "draft" && invoice.dueDate < today;
}

export function customerContains(invoice: Invoice, text: string): boolean {
  return invoice.customer.toLowerCase().includes(text.toLowerCase());
}

export function canMoveTo(from: InvoiceStatus, to: InvoiceStatus): boolean {
  return NEXT_STATUS[from] === to;
}
