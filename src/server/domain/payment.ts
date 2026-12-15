import { z } from "zod";
import { cents, isoDateTime } from "./common";

export const paymentSchema = z.object({
  payment_id: z.string(),
  account_id: z.string(),
  amount_cents: cents,
  method: z.enum(["autopay", "card", "bank_account", "cash", "check"]),
  channel: z.enum(["autopay", "web", "phone_ivr", "agent", "in_person", "mail"]),
  status: z.enum(["pending", "posted", "failed", "reversed"]),
  initiated_at: isoDateTime,
  posted_at: isoDateTime.nullable(),
  failure_reason: z.string().nullable(),
  confirmation_code: z.string(),
});

export type Payment = z.infer<typeof paymentSchema>;
