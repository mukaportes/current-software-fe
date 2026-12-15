import type { Account } from "../domain/account";
import type { AccountRepository } from "../domain/accountRepository";
import { getFixture, listFixtures } from "./fixtureStore";

export class FixtureAccountRepository implements AccountRepository {
  async getAccounts(): Promise<Account[]> {
    return (await listFixtures()).map(({ account }) => account);
  }

  async getAccountById(accountId: string): Promise<Account | null> {
    return (await getFixture(accountId))?.account ?? null;
  }
}
