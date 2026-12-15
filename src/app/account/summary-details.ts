import type { Account } from "@/server/domain/account";
import type { Notice } from "@/server/domain/activity";
import type { Bill } from "@/server/domain/bill";
import type { Payment } from "@/server/domain/payment";

export type SummaryProps = {
  account: Account;
  bills: Bill[];
  notices: Notice[];
  payments: Payment[];
  today: string;
};

export function summaryDetails({ account, bills, notices, payments, today }: SummaryProps) {
  const { autopay, current_balance_cents: balance, past_due_cents: overdue } = account;
  const unpaid = bills.filter((bill) => bill.status !== "paid");
  const due = unpaid.find((bill) => bill.due_date >= today)?.due_date;
  const oldest = unpaid.at(-1)?.due_date;
  const daysLate = oldest ? (Date.parse(today) - Date.parse(oldest)) / 86_400_000 : 0;

  // Newest first. A cancellation supersedes earlier warnings.
  const latest = notices.find((notice) =>
    notice.type === "disconnection_scheduled" || notice.type === "disconnection_warning"
  );
  const notice = latest?.status === "sent" || latest?.status === "acknowledged" ? latest : null;
  const atRisk = account.status === "pending_disconnect" || (overdue > 0 && !!notice);
  const cutoff = notice?.scheduled_action_date;
  const pending = payments.reduce(
    (sum, payment) => payment.status === "pending" ? sum + payment.amount_cents : sum, 0
  );
  const scheduled = autopay.status === "active" && autopay.next_scheduled_date &&
    autopay.next_scheduled_date >= today ? autopay.next_scheduled_date : null;

  return {
    balance,
    overdue,
    // Older statement totals roll into later bills. Only split the account balance.
    upcoming: Math.max(0, balance - overdue),
    due,
    daysLate,
    atRisk,
    cutoff: cutoff && cutoff >= today ? cutoff : null,
    required: notice?.amount_required_cents ?? overdue,
    pending,
    scheduled,
    showPay: balance > pending && (!scheduled || overdue > pending),
  };
}
