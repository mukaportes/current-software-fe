import { useRef } from "react";
import { dateLabel, money } from "./formatters";
import { summaryDetails, type SummaryProps } from "./summary-details";

function PreviewAction({ label }: { label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = "rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-900";
  return (
    <>
      <button className={button} onClick={() => dialog.current?.showModal()}>{label}</button>
      <dialog ref={dialog} aria-label={label} className="m-auto w-80 rounded-2xl p-6 backdrop:bg-zinc-900/40">
        <h3 className="text-lg font-semibold">{label}</h3>
        <p className="my-4 text-sm text-zinc-600">
          This preview is read-only. Payments and account changes are unavailable.
        </p>
        <form method="dialog"><button className={button}>Close</button></form>
      </dialog>
    </>
  );
}

export function AccountSummary(props: SummaryProps) {
  const { account } = props;
  const { autopay, payment_plan: plan, customer } = account;
  const { balance, overdue, upcoming, due, daysLate, atRisk, cutoff, required, pending, scheduled, showPay } =
    summaryDetails(props);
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

  let balanceLabel = "Outstanding balance";
  if (balance < 0) balanceLabel = "Account credit";
  else if (balance === 0) balanceLabel = "Current balance";

  return (
    <section aria-labelledby="balance-title" className="space-y-3">
      {(disconnected || atRisk) && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900">
          <h2 className="font-semibold">{warningTitle}</h2>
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
          <PreviewAction label="Review payment method" />
        </div>
      )}

      {(needsEmail || !customer.identity_verified || plan?.status === "broken") && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          {needsEmail && <p>Add an email address to receive paperless bills.</p>}
          {!customer.identity_verified && <p>Verify your identity with customer support.</p>}
          {plan?.status === "broken" && <p>Contact customer support about your missed payment plan installment.</p>}
        </div>
      )}

      <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-5 p-5 sm:p-7">
          <div>
            <h2 id="balance-title" className="text-sm font-medium text-zinc-600">
              {balanceLabel}
            </h2>
            <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
              {money(Math.abs(balance))}
            </p>
          </div>
          <div className="space-y-1 text-sm">
            {balance <= 0 && <p className="font-medium text-teal-800">No payment due</p>}
            {overdue > 0 && (
              <p className="font-semibold text-red-800">
                {money(overdue)} past due{daysLate >= 60 && ` · Oldest bill is ${daysLate} days late`}
              </p>
            )}
            {upcoming > 0 && due && (
              <p className="font-medium">{overdue > 0 ? `${money(upcoming)} due` : "Due"} {dateLabel(due)}</p>
            )}
            {scheduled && <p className="text-teal-800">AutoPay scheduled for {dateLabel(scheduled)}</p>}
            {plan?.status === "active" && (
              <p className="text-zinc-600">Payment plan · {plan.installments_paid} of {plan.installments_total} installments paid</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href="#billing-history" className="py-2 text-sm font-semibold text-teal-800 hover:underline">View bills</a>
            {showPay && <PreviewAction label="Pay now" />}
          </div>
        </div>
        {pending > 0 && (
          <p className="border-t border-zinc-200 px-5 py-4 text-sm text-teal-900 sm:px-7">
            <strong>{money(pending)} payment processing.</strong> Your balance will update when it posts.
            {pending >= balance && " You don’t need to pay again."}
          </p>
        )}
      </div>
    </section>
  );
}
