import { useState } from "react";
import type { Account } from "@/server/domain/account";
import type { Bill } from "@/server/domain/bill";
import { BillList } from "./bill-list";
import { BillingChart } from "./billing-chart";
import { getHistory, type Service } from "./billing-utils";

const services = { all: "All services", electric: "Electricity", water: "Water" } as const;

type HistoryProps = {
  bills: Bill[];
  currentYear: number;
  account: Account;
};

export function BillingHistory({ bills, currentYear, account }: HistoryProps) {
  const [year, setYear] = useState(currentYear);
  const [service, setService] = useState<Service>("all");
  const years = new Set([currentYear, ...bills.map((bill) => Number(bill.statement_date.slice(0, 4)))]);
  const available = new Set(bills.flatMap((bill) => bill.usage.map((item) => item.service_type)));
  const { months, rows } = getHistory(bills, year, service);

  return (
    <section id="billing-history" aria-labelledby="history-title" className="scroll-mt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="history-title" className="sm:mr-auto text-xl font-semibold tracking-tight text-zinc-950">
          Billing history
        </h2>
        <select
          aria-label="Statement year"
          value={year}
          onChange={(event) => setYear(Number(event.target.value))}
          className="rounded-lg sm:order-last border border-zinc-300 bg-white px-3 py-2 text-sm font-medium"
        >
          {[...years].sort((a, b) => b - a).map((value) => <option key={value}>{value}</option>)}
        </select>
        <div role="group" aria-label="Filter by service" className="flex w-full rounded-xl border border-zinc-200 bg-zinc-100 p-1 sm:w-auto">
          {(Object.keys(services) as Service[]).map((key) => {
            if (key !== "all" && !available.has(key)) return null;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={service === key}
                onClick={() => setService(key)}
                className="flex-1 cursor-pointer rounded-lg px-2 py-2 text-sm font-medium whitespace-nowrap text-zinc-600 hover:text-teal-800 aria-pressed:bg-white aria-pressed:text-teal-800 aria-pressed:shadow-sm sm:px-4"
              >
                {services[key]}
              </button>
            );
          })}
        </div>
      </div>
      {service !== "all" && (
        <p className="text-sm text-zinc-600">
          {services[service]} charges include basic and usage fees. Expand a statement to see all services, taxes and other charges.
        </p>
      )}
      {!rows.length ? (
        <p role="status" className="rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-600">
          No matching statements for {year}.
        </p>
      ) : (
        <>
          <BillingChart key={year + service} months={months} />
          <BillList rows={rows} account={account} />
        </>
      )}
    </section>
  );
}
