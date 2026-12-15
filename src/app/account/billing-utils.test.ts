import { describe, expect, it } from "vitest";
import { billSchema } from "@/server/domain/bill";
import fixture from "../../../data/accounts/acct_48xuphizy7.json";
import { paymentSchema } from "@/server/domain/payment";
import { getHistory, postedByMonth, statementPage } from "./billing-utils";

const bills = billSchema.array().parse(fixture.bills);
const december = bills[bills.length - 1];

describe("billing history", () => {
  it("groups by statement date and excludes balances carried forward", () => {
    const overdue = { ...december, total_due_cents: 45000 };
    const { rows, months } = getHistory([...bills.slice(0, -1), overdue], 2026, "all");
    expect(rows).toHaveLength(12);
    expect(rows[0].bill).toBe(overdue);
    expect(months[11]).toEqual({
      month: 12, cents: 34291, electric: 1286, water: 3614, estimated: false,
    });
  });

  it("combines meters and usage tiers but keeps taxes and plan payments out of each utility", () => {
    const electric = getHistory([december], 2026, "electric");
    const water = getHistory([december], 2026, "water");
    expect(electric.rows[0]).toMatchObject({ cents: 19848, electric: 1286, water: null });
    expect(water.rows[0]).toMatchObject({ cents: 3068, electric: null, water: 3614 });
  });

  it("distinguishes a missing month from an estimated zero and omits absent services", () => {
    const bill = {
      ...december,
      is_estimated: true,
      new_charges_cents: 0,
      line_items: [],
      usage: [{ ...december.usage[0], quantity: 0, read_type: "estimated" as const }],
    };
    const { months } = getHistory([bill], 2026, "electric");
    expect(months).toHaveLength(12);
    expect(months[0]).toMatchObject({ cents: null, electric: null, estimated: false });
    expect(months[11]).toMatchObject({ cents: 0, electric: 0, estimated: true });
    expect(getHistory([bill], 2026, "water").rows).toEqual([]);
  });

  it("combines multiple statements in one month and scopes estimates to the selected service", () => {
    const extra = {
      ...december,
      statement_date: "2026-12-31",
      is_estimated: true,
      usage: december.usage.map((reading) => reading.service_type === "water"
        ? { ...reading, read_type: "estimated" as const }
        : reading),
    };
    const statements = [december, extra];
    expect(getHistory(statements, 2026, "all").months[11]).toMatchObject({
      cents: 68582, electric: 2572, water: 7228, estimated: true,
    });
    expect(getHistory(statements, 2026, "electric").months[11].estimated).toBe(false);
    expect(getHistory(statements, 2026, "water").months[11].estimated).toBe(true);
  });
});

describe("statement pages", () => {
  const { rows } = getHistory(bills, 2026, "all");

  it("shows the newest ten first and the remaining statements once", () => {
    const first = statementPage(rows, 1);
    const last = statementPage(rows, 2);
    expect(first.items).toHaveLength(10);
    expect(first.items[0].bill).toBe(december);
    expect(last.items).toHaveLength(2);
    expect([...first.items, ...last.items]).toEqual(rows);
  });

  it("avoids an empty second page when only ten statements match", () => {
    const ten = rows.slice(0, 10);
    expect(statementPage(ten, 2)).toMatchObject({ page: 1, pageCount: 1, items: ten });
    expect(statementPage([], 1).items).toEqual([]);
  });
});

describe("posted payments", () => {
  it("sums settled amounts by UTC posting month and excludes other years and attempts", () => {
    const payment = paymentSchema.parse(fixture.payments[0]);
    const posted = { ...payment, status: "posted" as const, posted_at: "2026-03-01T00:10:00Z", amount_cents: 1200 };
    const months = postedByMonth([
      posted,
      { ...posted, amount_cents: 350 },
      { ...posted, status: "failed" },
      { ...posted, status: "pending", posted_at: null },
      { ...posted, status: "reversed" },
      { ...posted, posted_at: "2025-03-01T00:10:00Z" },
    ], 2026);
    expect(months).toHaveLength(12);
    expect(months[1]).toBeNull();
    expect(months[2]).toBe(1550);
  });
});
