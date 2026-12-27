import { describe, expect, it } from "vitest";
import {
  canMoveTo,
  customerContains,
  type Invoice,
  invoiceTotals,
  isOverdue,
} from "../src/invoice.ts";

const line = (quantity: number, unitPriceCents: number) => ({
  description: "Work",
  quantity,
  unitPriceCents,
});

const invoice = (changes: Partial<Invoice> = {}): Invoice => ({
  id: "1",
  customer: "Northwind",
  status: "sent",
  dueDate: "2026-03-10",
  taxRate: 8,
  lines: [line(1, 1000)],
  ...changes,
});

describe("invoiceTotals", () => {
  it("adds lines and tax", () => {
    expect(invoiceTotals({ taxRate: 10, lines: [line(2, 1500), line(1, 1000)] })).toEqual({
      subtotalCents: 4000,
      taxCents: 400,
      totalCents: 4400,
    });
  });

  it("rounds tax once, on the subtotal", () => {
    const lines = [line(1, 106), line(1, 106), line(1, 106)];

    expect(invoiceTotals({ taxRate: 8, lines })).toEqual({
      subtotalCents: 318,
      taxCents: 25,
      totalCents: 343,
    });
  });

  it("rounds a part quantity to a whole cent", () => {
    expect(invoiceTotals({ taxRate: 0, lines: [line(1.5, 333)] }).subtotalCents).toBe(500);
  });
});

describe("isOverdue", () => {
  it("starts the day after the due date", () => {
    expect(isOverdue(invoice(), "2026-03-10")).toBe(false);
    expect(isOverdue(invoice(), "2026-03-11")).toBe(true);
  });

  it("never applies to a paid invoice", () => {
    expect(isOverdue(invoice({ status: "paid" }), "2026-03-11")).toBe(false);
  });

  it("never applies to a draft", () => {
    expect(isOverdue(invoice({ status: "draft" }), "2026-03-11")).toBe(false);
  });
});

describe("customerContains", () => {
  it.each([
    ["north", true],
    ["THWI", true],
    ["contoso", false],
  ])("finds %s in Northwind: %s", (text, found) => {
    expect(customerContains(invoice(), text)).toBe(found);
  });
});

describe("canMoveTo", () => {
  it.each([
    ["draft", "sent", true],
    ["sent", "paid", true],
    ["draft", "paid", false],
    ["paid", "sent", false],
  ] as const)("%s to %s is %s", (from, to, allowed) => {
    expect(canMoveTo(from, to)).toBe(allowed);
  });
});
