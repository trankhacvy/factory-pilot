import { type Invoice, invoiceTotals } from "./invoice.ts";

const CENTS_PER_UNIT = 100;
const DECIMALS = 2;

const BYTE_ORDER_MARK = "\uFEFF";
const SEPARATOR = ",";
const ROW_END = "\r\n";
const HEADER = ["id", "customer", "status", "due date", "subtotal", "tax", "total"];

/** A spreadsheet may read a cell that starts with one of these as a formula. */
const FORMULA_START = /^[=+\-@\t\r]/;
const NEEDS_QUOTES = /[",\r\n]/;

const amount = (cents: number) => (cents / CENTS_PER_UNIT).toFixed(DECIMALS);

function textField(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value;

  return NEEDS_QUOTES.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

function fields(invoice: Invoice): string[] {
  const { subtotalCents, taxCents, totalCents } = invoiceTotals(invoice);

  return [
    invoice.id,
    textField(invoice.customer),
    invoice.status,
    invoice.dueDate,
    amount(subtotalCents),
    amount(taxCents),
    amount(totalCents),
  ];
}

export function invoicesCsv(invoices: Invoice[]): string {
  const rows = [HEADER, ...invoices.map(fields)];

  return BYTE_ORDER_MARK + rows.map((row) => row.join(SEPARATOR) + ROW_END).join("");
}
