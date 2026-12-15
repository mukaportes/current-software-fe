import { useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Account } from "@/server/domain/account";
import type { Bill } from "@/server/domain/bill";
import { statementPage, type Row } from "./billing-utils";
import { dateLabel, money } from "./formatters";

const statuses = {
  open: ["Unpaid", "bg-amber-50 text-amber-900"],
  paid: ["Paid", "bg-primary-soft text-primary-hover"],
  overdue: ["Overdue", "bg-red-50 text-red-800"],
  partially_paid: ["Partially paid", "bg-amber-50 text-amber-900"],
};

function StatementDetails({ bill, account }: { bill: Bill; account: Account }) {
  const groups = new Map<string | null, Bill["line_items"]>();
  for (const item of bill.line_items) {
    const items = groups.get(item.premise_id) ?? [];
    items.push(item);
    groups.set(item.premise_id, items);
  }
  return (
    <div className="space-y-4 bg-background px-4 py-5 text-sm sm:px-6">
      <p className="font-medium">All services · {dateLabel(bill.period_start)} - {dateLabel(bill.period_end)}</p>
      {[...groups].map(([id, items]) => {
        const address = account.premises.find((premise) => premise.premise_id === id)?.service_address;
        return (
          <div key={id ?? "other"}>
            <p className="mb-1 font-medium">
              {address ? [address.line1, address.line2, address.city].filter(Boolean).join(", ") : "Other charges"}
            </p>
            {items.map((item) => (
              <p key={item.line_id} className="flex justify-between gap-3 py-0.5 text-muted-foreground">
                {item.description}
                <span>{money(item.amount_cents)}</span>
              </p>
            ))}
          </div>
        );
      })}
      <p className="flex justify-between border-t border-border pt-3 font-medium">
        Total new charges <span>{money(bill.new_charges_cents)}</span>
      </p>
    </div>
  );
}

const columns = "items-center gap-2 px-4 py-4 sm:px-6 md:grid-cols-[1fr_1fr_1.7fr_1fr_1fr_1rem]";

type BillListProps = {
  rows: Row[];
  showLabels: boolean;
  account: Account;
  onPay?: () => void;
};

export function BillList({ rows, showLabels, account, onPay }: BillListProps) {
  const [requestedPage, setPage] = useState(1);
  const { items, page, pageCount, start } = statementPage(rows, requestedPage);
  const labelClass = showLabels ? "font-medium text-foreground" : "sr-only";
  const hasActions = onPay && rows.some(({ bill }) => bill.status !== "paid");
  const layout = hasActions ? columns + " md:pr-28" : columns;

  function changePage(nextPage: number) {
    setPage(nextPage);
    const title = document.getElementById("statements");
    title?.focus({ preventScroll: true });
    title?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="divide-y divide-border overflow-hidden rounded-b-panel">
      <div aria-hidden="true" className={`hidden text-xs font-medium text-muted-foreground md:grid ${layout}`}>
        <span>Statement</span>
        <span>Due date</span>
        <span>Usage</span>
        <span className="text-right">New charges</span>
        <span className="text-center">Status</span>
      </div>
      {items.map(({ bill, cents, electric, water, estimated }) => {
        const [status, color] = statuses[bill.status];
        const canPay = onPay && bill.status !== "paid";
        return (
          <div key={bill.bill_id} className="relative">
            <details className="group text-sm wrap-anywhere tabular-nums">
              <summary className={`grid min-h-18 cursor-pointer list-none grid-cols-[1fr_auto_1rem] hover:bg-background focus-visible:outline-offset-[-3px] [&::-webkit-details-marker]:hidden ${layout} ${canPay ? "max-md:pr-20" : ""}`}>
                <span className="font-medium"><span className="sr-only">Statement </span>{dateLabel(bill.statement_date)}</span>
                <span className="max-md:col-start-1 max-md:row-start-2 text-muted-foreground">
                  <span className="md:sr-only">Due </span>{dateLabel(bill.due_date)}
                </span>
                <span className="text-muted-foreground max-md:col-span-2 max-md:row-start-3">
                  {electric !== null && (
                    <span className="flex max-w-48 flex-wrap justify-between gap-x-2">
                      <span className={labelClass}>Electricity </span>
                      <span>{electric.toLocaleString("en-US")} kWh</span>
                    </span>
                  )}
                  {water !== null && (
                    <span className="flex max-w-48 flex-wrap justify-between gap-x-2">
                      <span className={labelClass}>Water </span>
                      <span>{water.toLocaleString("en-US")} gal</span>
                    </span>
                  )}
                  {estimated && <span className="text-xs text-amber-800">Estimated</span>}
                </span>
                <span className="text-right font-medium">
                  <span className="sr-only">New charges </span>{money(cents)}
                </span>
                <span className={`justify-self-end rounded-full px-2 py-1 text-xs font-medium max-md:col-start-2 max-md:row-start-2 md:justify-self-center ${color}`}>{status}</span>
                <ChevronDown aria-hidden className="size-4 text-muted-foreground group-open:rotate-180" />
              </summary>
              <StatementDetails account={account} bill={bill} />
            </details>
            {canPay && (
              <Button
                variant="outline"
                className="absolute top-5 right-4 min-h-8 border-primary/40 px-3 py-1 text-sm before:absolute before:-inset-y-1.5 before:inset-x-0 active:bg-primary-soft sm:right-6"
                aria-label={`Pay account balance for statement dated ${dateLabel(bill.statement_date)}`}
                aria-haspopup="dialog"
                onClick={onPay}
              >
                Pay
              </Button>
            )}
          </div>
        );
      })}
      {pageCount > 1 && (
        <nav aria-label="Statement pages" className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <span role="status" className="text-sm text-muted-foreground">
            {start + 1}-{start + items.length} of {rows.length} statements
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="size-11 p-0"
              aria-label="Previous statements"
              disabled={page === 1}
              onClick={() => changePage(page - 1)}
            >
              <ChevronLeft aria-hidden />
            </Button>
            <Button
              variant="outline"
              className="size-11 p-0"
              aria-label="Next statements"
              disabled={page === pageCount}
              onClick={() => changePage(page + 1)}
            >
              <ChevronRight aria-hidden />
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
