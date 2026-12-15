import { describe, expect, it } from "vitest";
import { accountFixtureSchema } from "@/server/repository/fixtureSchema";
import disconnect from "../../../data/accounts/acct_dyql552vlp.json";
import processing from "../../../data/accounts/acct_bsgstuwfbk.json";
import { summaryDetails } from "./summary-details";

function summaryInput(fixture: unknown) {
  const { account, bills, notices, payments } = accountFixtureSchema.parse(fixture);
  return { account, bills: bills.reverse(), notices: notices.reverse(), payments, today: "2026-12-15" };
}

describe("account summary", () => {
  it("uses the actual disconnection date, even before 60 days, without double-counting older bills", () => {
    expect(summaryDetails(summaryInput(disconnect))).toMatchObject({
      balance: 42493, overdue: 24654, upcoming: 17839, due: "2026-12-26",
      atRisk: true, cutoff: "2026-12-18", required: 24654, daysLate: 50,
    });
  });

  it("ignores cancelled notices and does not predict disconnection from age alone", () => {
    const input = summaryInput(disconnect);
    input.account.status = "active";
    input.today = "2027-01-04";
    input.notices[0].status = "cancelled";
    expect(summaryDetails(input)).toMatchObject({ atRisk: false, cutoff: null, daysLate: 70 });
  });

  it("suppresses duplicate payment prompts while the full balance is processing", () => {
    const input = summaryInput(processing);
    expect(summaryDetails(input)).toMatchObject({ balance: 29532, pending: 29532, showPay: false });
    expect(summaryDetails({ ...input, payments: [] })).toMatchObject({ pending: 0, showPay: true });
  });

  it("distinguishes a scheduled debit from a failed one", () => {
    const input = summaryInput(processing);
    input.payments = [];
    input.account.past_due_cents = 0;
    input.account.autopay.next_scheduled_date = "2026-12-28";
    expect(summaryDetails(input)).toMatchObject({ scheduled: null, showPay: true });
    input.account.autopay.status = "active";
    expect(summaryDetails(input)).toMatchObject({ scheduled: "2026-12-28", showPay: false });
  });
});
