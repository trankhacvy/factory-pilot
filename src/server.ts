import Fastify, { type FastifyInstance } from "fastify";
import { z } from "zod";
import { invoicesCsv } from "./csv.ts";
import { canMoveTo, customerContains, type Invoice, invoiceTotals, isOverdue } from "./invoice.ts";
import { InvoiceStore } from "./store.ts";

const HTTP_CREATED = 201;
const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_FOUND = 404;
const HTTP_CONFLICT = 409;

const statusSchema = z.enum(["draft", "sent", "paid"]);

const newInvoiceSchema = z.strictObject({
  customer: z.string().trim().min(1),
  dueDate: z.iso.date(),
  taxRate: z.number().min(0).max(100),
  lines: z
    .array(
      z.strictObject({
        description: z.string().trim().min(1),
        quantity: z.number().positive(),
        unitPriceCents: z.number().int().min(0),
      }),
    )
    .min(1),
});

const listSchema = z.strictObject({
  status: z.enum([...statusSchema.options, "overdue"]).optional(),
  customer: z.string().trim().min(1).optional(),
});

const moveSchema = z.strictObject({ status: statusSchema });

interface ServerOptions {
  store?: InvoiceStore;
  /** Today's calendar date, YYYY-MM-DD. */
  today?: () => string;
}

const present = (invoice: Invoice) => ({ ...invoice, totals: invoiceTotals(invoice) });

const DATE_LENGTH = "YYYY-MM-DD".length;
const utcToday = () => new Date().toISOString().slice(0, DATE_LENGTH);

export function createServer({
  store = new InvoiceStore(),
  today = utcToday,
}: ServerOptions = {}): FastifyInstance {
  const app = Fastify();

  const listMatching = ({ status, customer }: z.infer<typeof listSchema>) =>
    store.list().filter((invoice) => {
      if (customer && !customerContains(invoice, customer)) return false;
      if (!status) return true;
      if (status === "overdue") return isOverdue(invoice, today());

      return invoice.status === status;
    });

  app.post("/invoices", async (request, reply) => {
    const input = newInvoiceSchema.safeParse(request.body);

    if (!input.success) return reply.code(HTTP_BAD_REQUEST).send({ error: "invalid-invoice" });

    return reply.code(HTTP_CREATED).send(present(store.create(input.data)));
  });

  app.get("/invoices", async (request, reply) => {
    const query = listSchema.safeParse(request.query);

    if (!query.success) return reply.code(HTTP_BAD_REQUEST).send({ error: "invalid-filter" });

    return { invoices: listMatching(query.data).map(present) };
  });

  app.get("/invoices.csv", async (request, reply) => {
    const query = listSchema.safeParse(request.query);

    if (!query.success) return reply.code(HTTP_BAD_REQUEST).send({ error: "invalid-filter" });

    return reply.type("text/csv; charset=utf-8").send(invoicesCsv(listMatching(query.data)));
  });

  app.get<{ Params: { id: string } }>("/invoices/:id", async (request, reply) => {
    const invoice = store.get(request.params.id);

    if (!invoice) return reply.code(HTTP_NOT_FOUND).send({ error: "not-found" });

    return present(invoice);
  });

  app.post<{ Params: { id: string } }>("/invoices/:id/status", async (request, reply) => {
    const input = moveSchema.safeParse(request.body);

    if (!input.success) return reply.code(HTTP_BAD_REQUEST).send({ error: "invalid-status" });

    const invoice = store.get(request.params.id);

    if (!invoice) return reply.code(HTTP_NOT_FOUND).send({ error: "not-found" });
    if (!canMoveTo(invoice.status, input.data.status)) {
      return reply.code(HTTP_CONFLICT).send({ error: "status-not-allowed" });
    }

    const updated = store.setStatus(invoice.id, input.data.status);
    return updated && present(updated);
  });

  return app;
}
