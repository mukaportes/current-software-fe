# Account home

Use Node 22+, run `pnpm install` and `pnpm dev`, then open http://localhost:3000 and select a customer in the DEV bar. Payment and payment-method buttons open read-only previews.

## What needs attention?

The first screen answers how much is due and whether the customer needs to act. Garrick has three unpaid statements that carry balances forward. Adding them would overstate his debt. The summary splits the account balance into past due and upcoming amounts. It uses the notice for the disconnection date and required payment. The oldest bill is only 50 days late, so a 60-day threshold alone would miss the warning.

Liliane’s AutoPay failed, but another payment covering the balance is processing. The page explains both events and hides the payment prompt. A scheduled debit also suppresses routine payment prompts. The dataset clock controls all deadlines and the initial year.

## What changed this month?

The charts and statements share year and service filters. Monthly cost means new charges by statement month. Payments can cover several statements and have no service allocation. The combined view includes taxes and plan installments. Service views count usage by unit and basic charges by description prefix because the fixture lacks a service identifier on those lines. Expanding a row always shows the entire statement.

Separate scales keep gallons and kWh distinct. Dashes indicate missing months, and asterisks flag estimates. The existing API returns up to 36 bills, so the oldest year can be incomplete. Local filtering keeps interactions immediate.

## Development and next steps

I used Codex to inspect the fixtures, develop the summary, charts and billing calculations in parallel, and check the integrated page with Vitest and Chromium. The implementation keeps the existing mock API and adds no dependencies.

Before production, I would remove staff-only fields from API responses, add explicit service identifiers to charges and test the warning language with customers. The UI omits staff notes, but the mock API still sends them to the browser.
