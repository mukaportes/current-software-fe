import type { Bill } from "../domain/bill";
import type { BillRepository } from "../domain/billRepository";
import { getFixture } from "./fixtureStore";

export class FixtureBillRepository implements BillRepository {
  async getBillsByAccountId(accountId: string, limit: number): Promise<Bill[] | null> {
    const fixture = await getFixture(accountId);
    if (!fixture) return null;
    return [...fixture.bills].sort((a, b) => b.statement_date.localeCompare(a.statement_date)).slice(0, limit);
  }
}
