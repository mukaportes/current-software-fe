import type { Payment } from "../domain/payment";
import type { PaymentRepository } from "../domain/paymentRepository";
import { getFixture } from "./fixtureStore";

export class FixturePaymentRepository implements PaymentRepository {
  async getPaymentsByAccountId(accountId: string, limit: number): Promise<Payment[] | null> {
    const fixture = await getFixture(accountId);
    if (!fixture) return null;
    return [...fixture.payments].sort((a, b) => b.initiated_at.localeCompare(a.initiated_at)).slice(0, limit);
  }
}
