/** Shapes of the JSON files in /data. */
import { z } from "zod";
import { accountSchema } from "../domain/account";
import { agentNoteSchema, noticeSchema } from "../domain/activity";
import { billSchema } from "../domain/bill";
import { isoDateTime } from "../domain/common";
import { paymentSchema } from "../domain/payment";

/** The full on-disk fixture for one account (one JSON file per account). */
export const accountFixtureSchema = z.object({
  account: accountSchema,
  bills: z.array(billSchema),
  payments: z.array(paymentSchema),
  notices: z.array(noticeSchema),
  notes: z.array(agentNoteSchema),
});

export const metaSchema = z.object({
  /** The "current time" of the dataset. Fixtures are generated relative to it. */
  as_of: isoDateTime,
  generated_at: isoDateTime,
  seed: z.number().int(),
});

export type AccountFixture = z.infer<typeof accountFixtureSchema>;
export type Meta = z.infer<typeof metaSchema>;
