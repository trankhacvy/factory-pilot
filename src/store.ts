import { randomUUID } from "node:crypto";
import type { Invoice, InvoiceStatus } from "./invoice.ts";

export type NewInvoice = Omit<Invoice, "id" | "status">;

/** Keeps invoices in memory, in the order they were created. */
export class InvoiceStore {
  readonly #invoices = new Map<string, Invoice>();

  create(input: NewInvoice): Invoice {
    const invoice: Invoice = { ...input, id: randomUUID(), status: "draft" };

    this.#invoices.set(invoice.id, invoice);
    return invoice;
  }

  get(id: string): Invoice | undefined {
    return this.#invoices.get(id);
  }

  list(): Invoice[] {
    return [...this.#invoices.values()];
  }

  setStatus(id: string, status: InvoiceStatus): Invoice | undefined {
    const invoice = this.#invoices.get(id);

    if (!invoice) return undefined;

    const updated = { ...invoice, status };
    this.#invoices.set(id, updated);
    return updated;
  }
}
