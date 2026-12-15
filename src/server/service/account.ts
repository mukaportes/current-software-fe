import type { Account } from "../domain/account";
import type { AccountRepository } from "../domain/accountRepository";
import { AppError } from "../domain/error";

export class AccountService {
  constructor(private readonly accountRepository: AccountRepository) {}

  async getAccounts(): Promise<Account[]> {
    return this.accountRepository.getAccounts();
  }

  async getAccountById(accountId: string): Promise<Account> {
    const account = await this.accountRepository.getAccountById(accountId);
    if (!account) throw new AppError("Account not found", { code: "NOT_FOUND" });
    return account;
  }
}
