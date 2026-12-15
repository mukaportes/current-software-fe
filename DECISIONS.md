# Account home

Use Node 22+, run `pnpm install` and `pnpm dev`, then open http://localhost:3000 and select a customer in the DEV bar. Payment and payment-method buttons open read-only previews.

## Design study and build journal

Open either file in `docs/` directly in a browser without starting the app.

- [account.html](docs/account.html) lets you try five interactive account layouts and compare their design trade-offs.
- [journey.html](docs/journey.html) traces how I built the page, including the original prompts, parallel design and frontend work, skills I used, and open product decisions.

## What needs attention?

The first screen answers how much is due and whether the customer needs to act. Garrick has three unpaid statements that carry balances forward. Adding them would overstate his debt. The summary splits the account balance into past due and upcoming amounts. It uses the notice for the disconnection date and required payment. The oldest bill is only 50 days late, so a 60-day threshold alone would miss the warning.

Liliane’s AutoPay failed, but another payment covering the balance is processing. The page explains both events and hides the payment prompt. A scheduled debit also suppresses routine payment prompts. The dataset clock controls all deadlines and the initial year.

## What changed this month?

The chart and statements share year and service filters. Monthly cost means new charges by statement month. Payments can cover several statements and have no service allocation. The combined view includes taxes and plan installments. Service views count usage by unit and basic charges by description prefix because the fixture lacks a service identifier on those lines. Expanding a row always shows the entire statement.

The chart sits above the statements. Hover, tap or use the arrow keys to see a month’s charges, kWh, gallons and estimates. The Total view also shows payments by UTC posting month on request. Failed, pending and reversed payments are excluded. The page requests up to 36 statements and 50 payments, so older years may be incomplete.

## Development and next steps

I used Codex to inspect the fixtures, develop the summary, charts and billing calculations in parallel, and check the integrated page with Vitest and Chromium. The page uses the existing tRPC queries, locally adapted shadcn/ui components and Recharts.

Before production, I would remove staff-only fields from API responses, add explicit service identifiers to charges and test the warning language with customers. The UI omits staff notes, but the mock API still sends them to the browser.
