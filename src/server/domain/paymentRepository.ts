import type { Payment } from "./payment";

export interface PaymentRepository {
  /** Newest first, including pending and failed attempts. Null if the account doesn't exist. */
  getPaymentsByAccountId(accountId: string, limit: number): Promise<Payment[] | null>;
}
