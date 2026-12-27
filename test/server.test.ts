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

  it("leaves paid invoices out of the overdue list", async () => {
    const paid = await create();
    const sent = await create({ customer: "Contoso" });
    await post(`/invoices/${paid.id}/status`, { status: "sent" });
    await post(`/invoices/${sent.id}/status`, { status: "sent" });
    await post(`/invoices/${paid.id}/status`, { status: "paid" });

    const { invoices } = (await app.inject("/invoices?status=overdue")).json();

    expect(invoices.map((invoice: { customer: string }) => invoice.customer)).toEqual(["Contoso"]);
  });

  it("refuses an unknown filter", async () => {
    expect((await app.inject("/invoices?status=lost")).statusCode).toBe(400);
  });

  const listed = async (query: string) =>
    (await app.inject(`/invoices?${query}`)).json().invoices.map(({ id }: { id: string }) => id);

  it("filters by part of the customer name in any letter case", async () => {
    const { id } = await create();
    await create({ customer: "Contoso" });

    expect(await listed("customer=north")).toEqual([id]);
    expect(await listed("customer=NORTH")).toEqual([id]);
    expect(await listed("customer=%20north%20")).toEqual([id]);
    expect(await listed("customer=fabrikam")).toEqual([]);
  });

  it("combines the customer and status filters", async () => {
    const draft = await create();
    const sent = await create();
    const other = await create({ customer: "Contoso" });
    await create({ customer: "Contoso" });
    await post(`/invoices/${sent.id}/status`, { status: "sent" });
    await post(`/invoices/${other.id}/status`, { status: "sent" });

    expect(await listed("customer=north&status=draft")).toEqual([draft.id]);
    expect(await listed("customer=north&status=overdue")).toEqual([sent.id]);
  });

  it.each(["", "%20%20"])("refuses an empty customer filter '%s'", async (value) => {
    const response = await app.inject(`/invoices?customer=${value}`);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: "invalid-filter" });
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

  it("filters by customer name, alone or with a status", async () => {
    const draft = await create();
    const sent = await create();
    await create({ customer: "Contoso" });
    await post(`/invoices/${sent.id}/status`, { status: "sent" });

    const csv = async (query: string) => (await app.inject(`/invoices.csv?${query}`)).body;
    const sentRow = row(sent.id, "Northwind", "sent");

    expect(await csv("customer=NORTH")).toBe(HEADER + row(draft.id, "Northwind") + sentRow);
    expect(await csv("customer=north&status=overdue")).toBe(HEADER + sentRow);
    expect(await csv("customer=fabrikam")).toBe(HEADER);
  });

  it.each(["status=lost", "customer=%20%20"])("refuses the filter %s", async (query) => {
    const response = await app.inject(`/invoices.csv?${query}`);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: "invalid-filter" });
  });
});
