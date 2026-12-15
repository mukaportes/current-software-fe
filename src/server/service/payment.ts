import { AppError } from "../domain/error";
import type { Payment } from "../domain/payment";
import type { PaymentRepository } from "../domain/paymentRepository";

export class PaymentService {
  constructor(private readonly paymentRepository: PaymentRepository) {}

  async getPaymentsByAccountId(accountId: string, limit = 24): Promise<Payment[]> {
    const payments = await this.paymentRepository.getPaymentsByAccountId(accountId, limit);
    if (!payments) throw new AppError("Account not found", { code: "NOT_FOUND" });
    return payments;
  }
}
