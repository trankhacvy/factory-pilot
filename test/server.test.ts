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
});
