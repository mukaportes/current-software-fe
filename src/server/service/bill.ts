import type { Bill } from "../domain/bill";
import type { BillRepository } from "../domain/billRepository";
import { AppError } from "../domain/error";

export class BillService {
  constructor(private readonly billRepository: BillRepository) {}

  async getBillsByAccountId(accountId: string, limit = 13): Promise<Bill[]> {
    const bills = await this.billRepository.getBillsByAccountId(accountId, limit);
    if (!bills) throw new AppError("Account not found", { code: "NOT_FOUND" });
    return bills;
  }
}
