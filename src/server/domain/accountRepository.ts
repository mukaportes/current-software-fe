import type { Account } from "./account";

export interface AccountRepository {
  getAccounts(): Promise<Account[]>;
  getAccountById(accountId: string): Promise<Account | null>;
}
