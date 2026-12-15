/**
 * Dev-only helpers behind the "view as" bar. Not part of the exercise, and
 * disabled in production builds.
 */
import { TRPCError } from "@trpc/server";
import { accountService } from "../../container";
import { createTRPCRouter, publicProcedure } from "../trpc";

const devProcedure = publicProcedure.use(({ next }) => {
  if (process.env.NODE_ENV === "production") throw new TRPCError({ code: "NOT_FOUND" });
  return next();
});

export const devRouter = createTRPCRouter({
  /** Who the dev bar is currently signed in as. */
  session: devProcedure.query(({ ctx }) => ({ accountId: ctx.session?.accountId ?? null })),

  /** Every customer in the dataset, for the "view as" picker. */
  customers: devProcedure.query(async () =>
    (await accountService.getAccounts())
      .map((account) => ({
        accountId: account.account_id,
        name: `${account.customer.first_name} ${account.customer.last_name}`,
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  ),
});
