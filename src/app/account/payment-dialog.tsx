import type { Ref } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { money } from "./formatters";
import type { summaryDetails } from "./summary-details";

type PaymentDialogProps = {
  ref: Ref<HTMLDialogElement>;
  summary: ReturnType<typeof summaryDetails>;
};

export function PaymentDialog({ ref, summary }: PaymentDialogProps) {
  const { balance, pending, scheduled, overdue, atRisk, required } = summary;
  // Statement totals can include older debt. Use the account's outstanding amount.
  const formatted = money((scheduled ? overdue : balance) - pending);

  return (
    <dialog
      ref={ref}
      aria-labelledby="payment-title"
      aria-describedby="payment-note"
      className="m-auto w-[min(24rem,92vw)] rounded-panel bg-white p-6 text-center text-foreground shadow-xl backdrop:bg-heading/50"
    >
      <h2 id="payment-title" className="text-xl font-semibold">Pay bill</h2>
      <p className="mt-4 text-sm text-muted-foreground">
        {scheduled ? "Past due" : "Account balance"}{pending > 0 && " after pending payments"}
      </p>
      <p className="font-display text-[min(2.25rem,10vw)] font-bold text-heading tracking-tight">{formatted}</p>
      {atRisk && required > 0 && (
        <p className="mt-2 text-sm text-red-800">Disconnection notice amount · {money(required)}</p>
      )}
      <QRCodeSVG
        className="mx-auto my-3 h-auto max-w-full"
        title={`Mock payment QR code for ${formatted}`}
        value={`Current | Mock payment | ${formatted} USD | No payment will be made.`}
        size={220}
        level="M"
        marginSize={4}
      />
      <p id="payment-note" className="text-sm text-muted-foreground">
        Scan to preview the payment amount. This demo code cannot transfer money.
      </p>
      <form method="dialog" className="mt-5">
        <Button className="w-full">Close</Button>
      </form>
    </dialog>
  );
}
