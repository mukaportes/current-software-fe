import type { Payment } from "@/server/domain/payment";
import type { Bill, BillLineItem } from "@/server/domain/bill";

export type Service = "all" | "electric" | "water";

export type Month = {
  month: number;
  cents: number | null;
  electric: number | null;
  water: number | null;
  estimated: boolean;
};

export type Row = {
  bill: Bill;
  cents: number;
  electric: number | null;
  water: number | null;
  estimated: boolean;
};

export function matchesService(item: BillLineItem, service: Service): boolean {
  if (service === "all") return true;
  if (item.type === "usage") return item.unit === (service === "electric" ? "kWh" : "gal");
  // Both basic charges use "day". Only their descriptions identify the service.
  return item.type === "fixed_charge" && item.description.toLowerCase().startsWith(service + " ");
}

function statementRow(bill: Bill, service: Service): Row | null {
  const items = bill.line_items.filter((item) => matchesService(item, service));
  const readings = bill.usage.filter((reading) => service === "all" || reading.service_type === service);
  if (service !== "all" && !readings.length && !items.length) return null;

  const row: Row = {
    bill,
    cents: service === "all"
      ? bill.new_charges_cents
      : items.reduce((sum, item) => sum + item.amount_cents, 0),
    electric: null,
    water: null,
    estimated: service === "all" && bill.is_estimated,
  };

  for (const { service_type, quantity, read_type } of readings) {
    if (service_type === "gas") continue;
    row[service_type] = (row[service_type] ?? 0) + quantity;
    row.estimated ||= read_type === "estimated";
  }
  return row;
}

export function getHistory(bills: Bill[], year: number, service: Service) {
  const months: Month[] = Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    cents: null,
    electric: null,
    water: null,
    estimated: false,
  }));
  const rows: Row[] = [];
  for (const bill of bills) {
    if (!bill.statement_date.startsWith(`${year}-`)) continue;
    const row = statementRow(bill, service);
    if (!row) continue;
    rows.push(row);
    const month = months[Number(bill.statement_date.slice(5, 7)) - 1];
    month.cents = (month.cents ?? 0) + row.cents;
    if (row.electric !== null) month.electric = (month.electric ?? 0) + row.electric;
    if (row.water !== null) month.water = (month.water ?? 0) + row.water;
    month.estimated ||= row.estimated;
  }
  rows.sort((a, b) => b.bill.statement_date.localeCompare(a.bill.statement_date));
  return { months, rows };
}

const statementsPerPage = 10;

export function statementPage(rows: Row[], requestedPage: number) {
  const pageCount = Math.ceil(rows.length / statementsPerPage);
  const page = Math.max(1, Math.min(requestedPage, pageCount));
  const start = (page - 1) * statementsPerPage;
  const items = rows.slice(start, start + statementsPerPage);
  return { items, page, pageCount, start };
}

// A payment may settle several bills. Only aggregate it at account level.
export function postedByMonth(payments: Payment[], year: number) {
  const totals = Array<number | null>(12).fill(null);
  for (const payment of payments) {
    if (payment.status !== "posted" || !payment.posted_at) continue;
    const posted = new Date(payment.posted_at);
    if (posted.getUTCFullYear() !== year) continue;
    const index = posted.getUTCMonth();
    totals[index] = (totals[index] ?? 0) + payment.amount_cents;
  }
  return totals;
}
