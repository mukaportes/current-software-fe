import { z } from "zod";
import { cents, isoDate } from "./common";

export const billLineItemSchema = z.object({
  line_id: z.string(),
  premise_id: z.string().nullable(),
  type: z.enum(["fixed_charge", "usage", "tax", "late_fee", "adjustment", "plan_installment"]),
  description: z.string(),
  quantity: z.number().nullable(),
  unit: z.string().nullable(),
  rate: z.number().nullable(),
  amount_cents: cents,
});

/** How much was used at one service address for one service during the bill period. */
export const billUsageSchema = z.object({
  premise_id: z.string(),
  meter_id: z.string(),
  service_type: z.enum(["electric", "water", "gas"]),
  unit: z.enum(["kWh", "gal", "therm"]),
  quantity: z.number(),
  /** "estimated" means nobody read the meter; the amount was guessed from past usage. */
  read_type: z.enum(["actual", "estimated", "customer_provided"]),
});

export const billSchema = z.object({
  bill_id: z.string(),
  account_id: z.string(),
  statement_date: isoDate,
  period_start: isoDate,
  period_end: isoDate,
  due_date: isoDate,
  previous_balance_cents: cents,
  payments_received_cents: cents,
  new_charges_cents: cents,
  total_due_cents: cents,
  status: z.enum(["open", "paid", "partially_paid", "overdue"]),
  is_estimated: z.boolean(),
  line_items: z.array(billLineItemSchema),
  usage: z.array(billUsageSchema),
});

export type BillLineItem = z.infer<typeof billLineItemSchema>;
export type BillUsage = z.infer<typeof billUsageSchema>;
export type Bill = z.infer<typeof billSchema>;
