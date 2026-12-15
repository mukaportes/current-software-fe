import { z } from "zod";
import { addressSchema, cents, isoDate, isoDateTime } from "./common";

export const customerSchema = z.object({
  customer_id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.string().nullable(),
  phone_primary: z.string(),
  phone_secondary: z.string().nullable(),
  preferred_language: z.enum(["en", "es", "zh", "vi"]),
  preferred_contact_method: z.enum(["phone", "email", "sms", "mail"]),
  mailing_address: addressSchema,
  customer_since: isoDate,
  marketing_opt_in: z.boolean(),
  identity_verified: z.boolean(),
  last_verified_at: isoDateTime.nullable(),
});

export const autopaySchema = z.object({
  enrolled: z.boolean(),
  method_type: z.enum(["bank_account", "card"]).nullable(),
  method_last4: z.string().nullable(),
  status: z.enum(["active", "failed", "suspended", "none"]),
  draft_day: z.number().int().nullable(),
  last_attempt_at: isoDateTime.nullable(),
  last_failure_reason: z.string().nullable(),
  /** Next date autopay will charge the account, if one is scheduled. */
  next_scheduled_date: isoDate.nullable(),
});

export const meterSchema = z.object({
  meter_id: z.string(),
  serial_number: z.string(),
  service_type: z.enum(["electric", "water", "gas"]),
  unit: z.enum(["kWh", "gal", "therm"]),
  multiplier: z.number(),
  installed_at: isoDate,
  status: z.enum(["active", "removed"]),
  read_method: z.enum(["ami", "manual"]),
});

export const premiseSchema = z.object({
  premise_id: z.string(),
  service_address: addressSchema,
  premise_type: z.enum(["residential", "commercial"]),
  service_start_date: isoDate,
  service_end_date: isoDate.nullable(),
  access_instructions: z.string().nullable(),
  meters: z.array(meterSchema),
});

export const paymentPlanSchema = z.object({
  plan_id: z.string(),
  type: z.enum(["deferred_payment", "budget_billing"]),
  status: z.enum(["active", "completed", "broken"]),
  start_date: isoDate,
  total_amount_cents: cents,
  installment_amount_cents: cents,
  installments_total: z.number().int(),
  installments_paid: z.number().int(),
  next_installment_date: isoDate.nullable(),
});

export const accountSchema = z.object({
  account_id: z.string(),
  account_number: z.string(),
  status: z.enum(["active", "pending_disconnect", "disconnected", "closed"]),
  account_type: z.enum(["residential", "commercial"]),
  rate_class: z.string(),
  opened_at: isoDate,
  closed_at: isoDate.nullable(),
  billing_cycle_day: z.number().int(),
  current_balance_cents: cents,
  past_due_cents: cents,
  deposit_held_cents: cents,
  paperless_billing: z.boolean(),
  tax_exempt: z.boolean(),
  medical_certificate_on_file: z.boolean(),
  legacy_system_id: z.string().nullable(),
  external_ref: z.string().nullable(),
  created_by: z.string(),
  updated_at: isoDateTime,
  customer: customerSchema,
  autopay: autopaySchema,
  premises: z.array(premiseSchema),
  payment_plan: paymentPlanSchema.nullable(),
  /** Staff-only. 0 (low) – 100 (high) likelihood the balance goes to collections. */
  collections_risk_score: z.number().int().min(0).max(100),
  /** Staff-only handling flags, e.g. "no_further_extensions". */
  internal_flags: z.array(z.string()),
});

export type Customer = z.infer<typeof customerSchema>;
export type Autopay = z.infer<typeof autopaySchema>;
export type Meter = z.infer<typeof meterSchema>;
export type Premise = z.infer<typeof premiseSchema>;
export type PaymentPlan = z.infer<typeof paymentPlanSchema>;
export type Account = z.infer<typeof accountSchema>;
