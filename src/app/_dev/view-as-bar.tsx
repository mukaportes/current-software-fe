"use client";

import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";

/**
 * Dev-only stand-in for signing in: pick which customer you are.
 * Not part of the exercise; leave it as it is.
 */
export function ViewAsBar() {
  const trpc = useTRPC();
  const session = useQuery(trpc.dev.session.queryOptions());
  const customers = useQuery(trpc.dev.customers.queryOptions());
  if (process.env.NODE_ENV === "production") return null;

  return (
    <div className="flex items-center gap-2 bg-zinc-800 px-4 py-1.5 text-xs text-zinc-300">
      <span className="rounded bg-amber-400 px-1.5 py-0.5 font-semibold text-zinc-900">DEV</span>
      <label htmlFor="view-as">Signed in as</label>
      <select
        id="view-as"
        className="rounded bg-zinc-700 px-2 py-0.5 text-zinc-100"
        value={session.data?.accountId ?? ""}
        disabled={!customers.data}
        onChange={(e) => {
          // Full reload on purpose: the route handler sets the cookie, and no cached data from the previous customer survives.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = `/api/dev/session${e.target.value ? `?account=${encodeURIComponent(e.target.value)}` : ""}`;
        }}
      >
        <option value="">Nobody (signed out)</option>
        {customers.data?.map((c) => (
          <option key={c.accountId} value={c.accountId}>
            {c.name}
          </option>
        ))}
      </select>
    </div>
  );
}
