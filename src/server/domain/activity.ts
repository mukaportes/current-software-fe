import { z } from "zod";
import { cents, isoDate, isoDateTime } from "./common";

export const noticeSchema = z.object({
  notice_id: z.string(),
  account_id: z.string(),
  type: z.enum(["late_payment", "disconnection_warning", "disconnection_scheduled", "rate_change", "payment_plan_default"]),
  issued_at: isoDate,
  delivery_method: z.enum(["mail", "email", "sms", "door_hanger"]),
  scheduled_action_date: isoDate.nullable(),
  amount_required_cents: cents.nullable(),
  status: z.enum(["sent", "acknowledged", "cancelled", "executed"]),
});

/** Staff-only. Notes written by support agents and field crews. */
export const agentNoteSchema = z.object({
  note_id: z.string(),
  account_id: z.string(),
  created_at: isoDateTime,
  author: z.string(),
  category: z.enum(["general", "billing", "payment", "service", "contact_preference", "complaint"]),
  body: z.string(),
});

export type Notice = z.infer<typeof noticeSchema>;
export type AgentNote = z.infer<typeof agentNoteSchema>;

/** Account history: notices sent to the customer and notes written by staff. */
export type Activity = { notices: Notice[]; notes: AgentNote[] };
