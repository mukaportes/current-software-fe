import { ArrowRight, CircleAlert, CircleCheck, Info, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRef } from "react";
import { dateLabel, money } from "./formatters";
import type { summaryDetails, SummaryProps } from "./summary-details";

function PreviewAction({ label, detail }: { label: string; detail: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Button onClick={() => dialog.current?.showModal()}>{label} <ArrowRight aria-hidden /></Button>
      <dialog ref={dialog} aria-label={label} className="m-auto w-80 rounded-2xl p-6 text-foreground backdrop:bg-heading/50">
        <h3 className="text-lg font-semibold">{label}</h3>
        <p className="mt-3">{detail}</p>
        <p className="my-4 text-sm text-muted-foreground">
          This preview is read-only. Payments and account changes are unavailable.
        </p>
        <form method="dialog"><Button>Close</Button></form>
      </dialog>
    </>
  );
}

type AccountSummaryProps = {
  account: SummaryProps["account"];
  summary: ReturnType<typeof summaryDetails>;
  onPay?: () => void;
};

export function AccountSummary({ account, summary, onPay }: AccountSummaryProps) {
  const { autopay, payment_plan: plan, customer } = account;
  const { balance, overdue, upcoming, due, daysLate, atRisk, cutoff, required, pending, scheduled } = summary;
  const failed = autopay.status === "failed";
  const needsMethod = autopay.enrolled && (!autopay.method_type || !autopay.method_last4);
  const needsEmail = account.paperless_billing && !customer.email;
  const disconnected = account.status === "disconnected";

  let warningTitle = "Your service is at risk of disconnection";
  if (cutoff) warningTitle = `Service disconnection scheduled for ${dateLabel(cutoff)}`;
  if (disconnected) warningTitle = "Service disconnected";

  let instruction = "Contact customer support now to avoid losing service.";
  if (disconnected) {
    instruction = "Contact customer support about restoring service.";
  } else if (pending > 0) {
    instruction = "Contact customer support now to confirm whether your pending payment will prevent disconnection.";
  } else if (required > 0) {
    instruction = `Pay ${money(required)} now to avoid losing service.`;
  }

  let autopayTitle = "AutoPay suspended";
  if (failed) autopayTitle = "AutoPay failed";
  else if (needsMethod) autopayTitle = "AutoPay details are missing";

  let balanceLabel = overdue ? "Total balance" : "Amount due";
  if (balance < 0) balanceLabel = "Account credit";
  else if (balance === 0) balanceLabel = "Current balance";

  return (
    <section aria-labelledby="balance-title" className="space-y-3">
      {(disconnected || atRisk) && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900">
          <h2 className="flex items-center gap-2 font-semibold"><CircleAlert aria-hidden className="size-5 shrink-0" />{warningTitle}</h2>
          <p className="mt-1 text-sm">{instruction}</p>
        </div>
      )}

      {(failed || autopay.status === "suspended" || needsMethod) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
          <div>
            <h2 className="font-semibold">
              {autopayTitle}
            </h2>
            <p className="mt-1 text-sm">
              {failed && autopay.last_failure_reason?.startsWith("R01") && "Insufficient funds. "}
              Check your payment method before your next bill.
            </p>
          </div>
          {onPay && <PreviewAction label="Review payment method" detail={autopayTitle} />}
        </div>
      )}

      {(needsEmail || !customer.identity_verified || plan?.status === "broken") && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          {needsEmail && <p>Add an email address to receive paperless bills.</p>}
          {!customer.identity_verified && <p>Verify your identity with customer support.</p>}
          {plan?.status === "broken" && <p>Contact customer support about your missed payment plan installment.</p>}
        </div>
      )}

      <div className="balance rounded-panel p-5 sm:px-8 sm:py-7">
        <div className="min-[701px]:w-[45%]">
          <h2 id="balance-title" className="flex items-center gap-2 text-sm font-semibold">
            <ReceiptText aria-hidden className="size-5 text-primary" /> {balanceLabel}
          </h2>
          <p className="mt-1 mb-2 font-display text-[min(3rem,12vw)] leading-none font-bold tracking-tight text-heading sm:text-[min(3.625rem,6vw)]">
            {money(Math.abs(balance))}
          </p>
          {balance <= 0 && <p>No outstanding bills</p>}
          {overdue > 0 && (
            <p className="font-semibold text-red-800">
              {money(overdue)} past due{daysLate >= 60 && ` · Oldest bill is ${daysLate} days late`}
            </p>
          )}
          {upcoming > 0 && due && (
            <p>{overdue > 0 ? `${money(upcoming)} due` : "Due"} {dateLabel(due)}</p>
          )}
          <div className="mt-5">
            {onPay ? (
              <Button onClick={onPay} aria-haspopup="dialog">
                {atRisk ? "Review overdue amount" : "Pay bill"} <ArrowRight aria-hidden />
              </Button>
            ) : failed || needsMethod || autopay.status === "suspended" ? (
              <PreviewAction label="Review AutoPay" detail={autopayTitle} />
            ) : scheduled ? (
              <PreviewAction label="Review scheduled payment" detail={`AutoPay scheduled for ${dateLabel(scheduled)}`} />
            ) : (
              <Button onClick={() => document.getElementById("statements")?.focus()}>
                View statements <ArrowRight aria-hidden />
              </Button>
            )}
          </div>
        </div>
      </div>
      {pending > 0 && (
        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
          <strong>{money(pending)} payment processing.</strong> Your balance will update when it posts.
          {pending >= balance && " You don’t need to pay again."}
        </p>
      )}
      {plan?.status === "active" && (
        <div className="flex gap-3 rounded-xl bg-primary-soft p-4 text-sm text-primary-hover">
          <Info aria-hidden className="size-5 shrink-0" />
          <div>
            <h3 className="font-semibold">Payment plan active</h3>
            <p>
              {plan.next_installment_date && `Next installment of ${money(plan.installment_amount_cents)} due ${dateLabel(plan.next_installment_date)}. `}
              You’ve paid {plan.installments_paid} of {plan.installments_total} installments.
            </p>
          </div>
        </div>
      )}
      {scheduled && (
        <p className="rounded-xl bg-primary-soft p-4 text-sm text-primary-hover">
          <strong>AutoPay scheduled for {dateLabel(scheduled)}.</strong>
          {!overdue && " No manual payment needed."}
        </p>
      )}
      {balance === 0 && !pending && (
        <p className="flex items-center gap-2 rounded-xl bg-primary-soft p-4 text-sm text-primary-hover">
          <CircleCheck aria-hidden className="size-5" /> You’re all paid up. No payment is due.
        </p>
      )}
    </section>
  );
}
