import { beforeEach, describe, expect, it } from "vitest";
import { createServer } from "../src/server.ts";

const TODAY = "2026-03-11";

const input = {
  customer: "Northwind",
  dueDate: "2026-03-10",
  taxRate: 10,
  lines: [{ description: "Design", quantity: 2, unitPriceCents: 5000 }],
};

let app: ReturnType<typeof createServer>;

beforeEach(() => {
  app = createServer({ today: () => TODAY });
});

const post = (url: string, payload: object) => app.inject({ method: "POST", url, payload });
const create = async (changes: object = {}) =>
  (await post("/invoices", { ...input, ...changes })).json();

describe("invoices API", () => {
  it("creates a draft with totals and reads it back", async () => {
    const created = await create();

    expect(created).toMatchObject({ status: "draft", totals: { totalCents: 11_000 } });
    expect((await app.inject(`/invoices/${created.id}`)).json()).toEqual(created);
  });

  it.each([
    [{ ...input, lines: [] }],
    [{ ...input, dueDate: "tomorrow" }],
    [{ ...input, taxRate: -1 }],
  ])("refuses a bad invoice", async (payload) => {
    expect((await post("/invoices", payload)).statusCode).toBe(400);
  });

  it("answers 404 for an unknown invoice", async () => {
    expect((await app.inject("/invoices/nope")).statusCode).toBe(404);
  });

  it("moves a status forward only", async () => {
    const { id } = await create();

    expect((await post(`/invoices/${id}/status`, { status: "paid" })).statusCode).toBe(409);
    expect((await post(`/invoices/${id}/status`, { status: "sent" })).json().status).toBe("sent");
  });

  it("filters by status", async () => {
    const { id } = await create();
    await create({ customer: "Contoso" });
    await post(`/invoices/${id}/status`, { status: "sent" });

    const names = async (status: string) =>
      (await app.inject(`/invoices?status=${status}`))
        .json()
        .invoices.map((invoice: { customer: string }) => invoice.customer);

    expect(await names("draft")).toEqual(["Contoso"]);
    expect(await names("overdue")).toEqual(["Northwind"]);
  });

  it("refuses an unknown filter", async () => {
    expect((await app.inject("/invoices?status=lost")).statusCode).toBe(400);
  });
});

describe("CSV export", () => {
  const HEADER = "\uFEFFid,customer,status,due date,subtotal,tax,total\r\n";
  const row = (id: string, customer: string, status = "draft") =>
    `${id},${customer},${status},2026-03-10,100.00,10.00,110.00\r\n`;

  it("returns the columns with decimal amounts", async () => {
    const { id } = await create();
    const response = await app.inject("/invoices.csv");

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toBe("text/csv; charset=utf-8");
    expect(response.body).toBe(HEADER + row(id, "Northwind"));
  });

  it.each([
    ["Acme, Inc.", '"Acme, Inc."'],
    ['The "Best" Co', '"The ""Best"" Co"'],
    ["North\nwind", '"North\nwind"'],
    ["North\r\nwind", '"North\r\nwind"'],
    ["=1+1", "'=1+1"],
    ["+1", "'+1"],
    ["-1", "'-1"],
    ["@SUM(A1)", "'@SUM(A1)"],
    ["=SUM(A1,A2)", `"'=SUM(A1,A2)"`],
  ])("writes the name %j safely", async (customer, field) => {
    const { id } = await create({ customer });

    expect((await app.inject("/invoices.csv")).body).toBe(HEADER + row(id, field));
  });

  it("accepts the same filters as the list", async () => {
    const sent = await create();
    const draft = await create({ customer: "Contoso", dueDate: TODAY });
    await post(`/invoices/${sent.id}/status`, { status: "sent" });

    const csv = async (status: string) => (await app.inject(`/invoices.csv?status=${status}`)).body;
    const sentRow = row(sent.id, "Northwind", "sent");
    const draftRow = `${draft.id},Contoso,draft,${TODAY},100.00,10.00,110.00\r\n`;

    expect(await csv("draft")).toBe(HEADER + draftRow);
    expect(await csv("sent")).toBe(HEADER + sentRow);
    expect(await csv("overdue")).toBe(HEADER + sentRow);
    expect(await csv("paid")).toBe(HEADER);
  });

  it("refuses an unknown filter", async () => {
    const response = await app.inject("/invoices.csv?status=lost");

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: "invalid-filter" });
  });
});
