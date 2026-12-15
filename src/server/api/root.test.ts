import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
process.env.SIMULATED_LATENCY_MS = "0";

const { createCaller } = await import("./root");
const { SESSION_COOKIE } = await import("../session");

/** A caller signed in as `accountId` (or signed out). */
const callerFor = (accountId?: string) =>
  createCaller({
    headers: new Headers(),
    session: accountId ? { accountId } : null,
  });

// Example tests showing how to call the API without a browser. Add your own tests alongside your code.
describe("api smoke test", () => {
  it("loads the signed-in customer's account", async () => {
    const [first] = await callerFor().dev.customers();
    const api = callerFor(first.accountId);
    const account = await api.me.account();
    expect(account.account_id).toBe(first.accountId);
    expect((await api.me.bills()).length).toBeGreaterThan(0);
  });

  it("rejects callers who are not signed in", async () => {
    await expect(callerFor().me.account()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("reports a missing account as NOT_FOUND", async () => {
    await expect(callerFor("acct_missing").me.bills()).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("reads the session from the cookie", async () => {
    const { createTRPCContext } = await import("./trpc");
    const ctx = await createTRPCContext({ headers: new Headers({ cookie: `a=1; ${SESSION_COOKIE}=acct_x` }) });
    expect(ctx.session).toEqual({ accountId: "acct_x" });
  });
});
