"use client";

import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";

/**
 * 👋 START HERE
 *
 * A customer has just signed in to the portal. Build the page they land on.
 * See README.md for the brief.
 *
 * Everything below is a placeholder showing how to call the API. Replace it.
 * You may restructure files, add folders, add libraries, or change the tRPC
 * procedures.
 */
export function AccountHome() {
  const trpc = useTRPC();
  const account = useQuery(trpc.me.account.queryOptions());

  if (account.isPending) return <p className="text-zinc-500">Loading…</p>;
  if (account.error?.data?.code === "UNAUTHORIZED")
    return <p className="text-zinc-500">Pick a customer in the dev bar above to sign in as them.</p>;
  if (account.error) return <p className="text-red-600">{account.error.message}</p>;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Hi, {account.data.customer.first_name}</h1>
      <p className="mt-8 rounded border border-dashed border-zinc-300 p-6 text-zinc-500">
        TODO: the rest of the page.
      </p>
    </div>
  );
}
