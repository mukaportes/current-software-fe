"use client";

import { useRef } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import { AccountSummary } from "./account/account-summary";
import { BillingHistory } from "./account/billing-history";
import { PaymentDialog } from "./account/payment-dialog";
import { summaryDetails } from "./account/summary-details";
import { dateLabel } from "./account/formatters";

export function AccountHome() {
  const paymentDialog = useRef<HTMLDialogElement>(null);
  const trpc = useTRPC();
  const account = useQuery(trpc.me.account.queryOptions());
  const clock = useQuery(trpc.system.clock.queryOptions());
  const bills = useQuery(trpc.me.bills.queryOptions({ limit: 36 }));
  const payments = useQuery(trpc.me.payments.queryOptions({ limit: 50 }));
  const activity = useQuery(trpc.me.activity.queryOptions());

  if (account.error?.data?.code === "UNAUTHORIZED")
    return <p className="p-8 text-center">Pick a customer in the dev bar above to see their account.</p>;

  const queries = [account, clock, bills, payments, activity];
  if (queries.some((query) => query.isError)) {
    return (
      <div role="alert" className="rounded-2xl border border-border bg-white p-6">
        <h1 className="text-xl font-semibold">We couldn’t load your account</h1>
        <p className="mt-2 text-muted-foreground">Your balance and billing details are unavailable.</p>
        <Button
          className="mt-4"
          onClick={() => queries.forEach((query) => { if (query.isError) void query.refetch(); })}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (!account.data || !clock.data || !bills.data || !payments.data || !activity.data)
    return <p role="status" className="p-8 text-center text-muted-foreground">Loading your account…</p>;

  const today = clock.data.now.slice(0, 10);
  const { customer, account_number, premises } = account.data;
  const summary = summaryDetails({
    account: account.data,
    bills: bills.data,
    notices: activity.data.notices,
    payments: payments.data,
    today,
  });
  const onPay = summary.showPay ? () => paymentDialog.current?.showModal() : undefined;
  const container = "mx-auto w-[92%] max-w-[1160px]";
  return (
    <>
      <header className="border-b border-border bg-white">
        <div className={`${container} flex min-h-[74px] flex-wrap items-center justify-between gap-2 py-3`}>
          <div className="flex items-center gap-2.5 font-display text-[1.1875rem] font-bold tracking-[-0.02em] text-heading">
            <Image src="/current-mark.png" alt="" width={30} height={30} unoptimized />
            Current Software
          </div>
          <div className="flex items-center gap-3">
            <div>
              <p className="text-sm font-semibold">{customer.first_name} {customer.last_name}</p>
              <p className="text-xs text-muted-foreground">
                Account ••{account_number.slice(-4)} · {premises.length} {premises.length === 1 ? "property" : "properties"}
              </p>
            </div>
            <span aria-hidden className="hidden size-10 place-items-center rounded-full bg-primary-soft font-semibold text-primary sm:grid">
              {customer.first_name[0]}{customer.last_name[0]}
            </span>
          </div>
        </div>
      </header>
      <div className={`${container} space-y-5 wrap-anywhere pt-6 pb-16 sm:space-y-6 sm:pt-8`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">Hi, {customer.first_name}</h1>
          <p className="text-sm text-muted-foreground">As of {dateLabel(today)}</p>
        </div>
        <AccountSummary account={account.data} summary={summary} onPay={onPay} />
        {summary.showPay && <PaymentDialog ref={paymentDialog} summary={summary} />}
        <BillingHistory
          onPay={onPay}
          key={account.data.account_id}
          account={account.data}
          bills={bills.data}
          payments={payments.data}
          currentYear={Number(today.slice(0, 4))}
        />
      </div>
    </>
  );
}
