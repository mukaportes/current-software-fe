import type { Bill } from "./bill";

export interface BillRepository {
  /** Newest first. Null if the account doesn't exist. */
  getBillsByAccountId(accountId: string, limit: number): Promise<Bill[] | null>;
}
