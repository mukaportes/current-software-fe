/**
 * Building blocks shared by the domain records.
 *
 * Records come from the upstream billing system, the same API our internal
 * support tools use, so they contain staff-only data alongside customer data.
 * Shapes follow the legacy system: snake_case, money as integer cents, dates as
 * ISO-8601 strings. They are intentionally NOT shaped for any particular screen.
 */
import { z } from "zod";

export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD");
export const isoDateTime = z.iso.datetime({ offset: true });
export const cents = z.number().int();

export const addressSchema = z.object({
  line1: z.string(),
  line2: z.string().nullable(),
  city: z.string(),
  state: z.string(),
  postal_code: z.string(),
});

export type Address = z.infer<typeof addressSchema>;
