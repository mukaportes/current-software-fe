import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NativeSelect } from "@/components/ui/native-select";
import type { Account } from "@/server/domain/account";
import type { Bill } from "@/server/domain/bill";
import type { Payment } from "@/server/domain/payment";
import { BillList } from "./bill-list";
import { BillingChart } from "./billing-chart";
import { getHistory, postedByMonth, type Service } from "./billing-utils";
import { money } from "./formatters";

const services = { all: "Total", water: "Water", electric: "Electricity" };

type HistoryProps = {
  bills: Bill[];
  payments: Payment[];
  currentYear: number;
  account: Account;
  onPay?: () => void;
};

export function BillingHistory({ bills, payments, currentYear, account, onPay }: HistoryProps) {
  const [year, setYear] = useState(currentYear);
  const [service, setService] = useState<Service>("all");
  const [showPayments, setShowPayments] = useState(false);
  const years = new Set([currentYear, ...bills.map((bill) => Number(bill.statement_date.slice(0, 4)))]);
  const { months, rows } = getHistory(bills, year, service);
  const posted = postedByMonth(payments, year);
  const data = months.map((month, index) => ({
    ...month,
    amount: showPayments ? posted[index] : month.cents,
  }));
  const total = data.reduce((sum, month) => sum + (month.amount ?? 0), 0);
  const title = showPayments ? "Payments posted" : service === "all" ? "Total billed" : services[service] + " charges";

  return (
    <section id="billing-history" aria-labelledby="history-title" className="space-y-5">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="history-title" className="text-[21px] text-heading">
            Costs &amp; consumption
          </h2>
          <div className="flex flex-wrap gap-2">
            <NativeSelect
              aria-label="Service"
              value={service}
              onChange={(event) => {
                setService(event.target.value as Service);
                setShowPayments(false);
              }}
            >
              {Object.entries(services).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </NativeSelect>
            <NativeSelect
              aria-label="Statement year"
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
            >
              {[...years].sort((a, b) => b - a).map((value) => <option key={value}>{value}</option>)}
            </NativeSelect>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div aria-live="polite">
            <p className="text-sm text-muted-foreground">{title} · {year}</p>
            <p className="font-display text-[28px] text-heading font-bold tracking-tight">{money(total)}</p>
          </div>
          {service === "all" && (
            <Button variant="outline" onClick={() => setShowPayments(!showPayments)}>
              {showPayments ? "Show charges" : "Show payments"}
            </Button>
          )}
        </div>
        {data.some((month) => month.amount !== null) ? (
          <>
            <BillingChart key={title + year} data={data} year={year} service={service} showPayments={showPayments} />
            <p className="text-sm text-muted-foreground">
              Hover or select a month for usage.{" "}
              {showPayments
                ? "Payments and usage are grouped by calendar month."
                : service === "all"
                  ? "Includes taxes, fees and plan installments."
                  : "Service charges exclude taxes, fees and plan installments."}
            </p>
          </>
        ) : (
          <p role="status">No {showPayments ? "posted payments" : "matching charges"} for {year}.</p>
        )}
      </Card>
      <Card className="gap-2 p-0 sm:p-0">
        <h2 id="statements" tabIndex={-1} className="scroll-mt-4 px-4 pt-5 text-[21px] text-heading sm:px-6">
          Statements
        </h2>
        {rows.length ? (
          <BillList key={`${year}-${service}`} rows={rows} showLabels={service === "all"} account={account} onPay={onPay} />
        ) : (
          <p className="px-4 pb-6 sm:px-6">No matching statements for {year}.</p>
        )}
      </Card>
    </section>
  );
}
