"use client";

import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import { AccountSummary } from "./account/account-summary";
import { BillingHistory } from "./account/billing-history";
import { dateLabel } from "./account/formatters";

export function AccountHome() {
  const trpc = useTRPC();
  const account = useQuery(trpc.me.account.queryOptions());
  const clock = useQuery(trpc.system.clock.queryOptions());
  const bills = useQuery(trpc.me.bills.queryOptions({ limit: 36 }));
  const payments = useQuery(trpc.me.payments.queryOptions());
  const activity = useQuery(trpc.me.activity.queryOptions());

  if (account.error?.data?.code === "UNAUTHORIZED")
    return <p>Pick a customer in the dev bar above to see their account.</p>;

  const queries = [account, clock, bills, payments, activity];
  if (queries.some((query) => query.isError)) {
    return (
      <div role="alert" className="rounded-2xl border border-zinc-200 bg-white p-6">
        <h1 className="text-xl font-semibold">We couldn’t load your account</h1>
        <p className="mt-2 text-zinc-600">Your balance and billing details are unavailable.</p>
        <button
          className="mt-4 rounded-lg bg-teal-800 px-4 py-2 font-medium text-white hover:bg-teal-900"
          onClick={() => queries.forEach((query) => { if (query.isError) void query.refetch(); })}
        >
          Try again
        </button>
      </div>
    );
  }

  if (!account.data || !clock.data || !bills.data || !payments.data || !activity.data)
    return <p role="status" className="text-zinc-600">Loading your account…</p>;

  const today = clock.data.now.slice(0, 10);
  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="mb-1 text-sm font-medium text-teal-800">
            Account ending in {account.data.account_number.slice(-4)}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Hi, {account.data.customer.first_name}
          </h1>
        </div>
        <p className="text-sm text-zinc-600">As of {dateLabel(today)}</p>
      </header>
      <AccountSummary
        account={account.data}
        bills={bills.data}
        notices={activity.data.notices}
        payments={payments.data}
        today={today}
      />
      <BillingHistory
        account={account.data}
        bills={bills.data}
        currentYear={Number(today.slice(0, 4))}
      />
    </div>
  );
}
