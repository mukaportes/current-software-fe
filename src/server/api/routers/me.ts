/**
 * Procedures for the signed-in customer. The account comes from the session,
 * never from client input.
 *
 * These currently return the upstream billing system's records as-is. Change
 * them however you like.
 */
import { z } from "zod";
import { accountService, activityService, billService, paymentService } from "../../container";
import { createTRPCRouter, customerProcedure } from "../trpc";

export const meRouter = createTRPCRouter({
  /** Account record: customer, service addresses & meters, autopay, payment plan, balances. */
  account: customerProcedure.query(({ ctx }) => accountService.getAccountById(ctx.accountId)),

  /** Bills, newest first. Each has line items and per-address usage for its period. */
  bills: customerProcedure
    .input(z.object({ limit: z.number().int().min(1).max(36).optional() }).optional())
    .query(({ ctx, input }) => billService.getBillsByAccountId(ctx.accountId, input?.limit)),

  /** Payments, newest first. Includes pending and failed attempts. */
  payments: customerProcedure
    .input(z.object({ limit: z.number().int().min(1).max(50).optional() }).optional())
    .query(({ ctx, input }) => paymentService.getPaymentsByAccountId(ctx.accountId, input?.limit)),

  /** Account history from the upstream system: notices sent and notes on the account, newest first. */
  activity: customerProcedure.query(({ ctx }) => activityService.getActivityByAccountId(ctx.accountId)),
});
