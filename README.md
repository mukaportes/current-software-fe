# Customer Portal: take-home exercise

## The situation

We're a utility company that provides electricity and water. Our customers have a
self-service portal where they can see their account. They're ordinary households, not
experts in utilities or billing. Most of them sign in only now and then, usually because
something prompted them to.

## Your task

Build the **home page** (`/`): the first page a customer sees after signing in.

What belongs on it is up to you. Explore the data, sign in as a few different customers,
and decide what would be most useful to them. There's no single right answer. We're as
interested in how you decide what to build as in the code.

**Out of scope:** taking payments or changing any data (buttons can link to a placeholder),
real sign-in, other pages, and a polished visual design.

## Time and tools

- **About 1 hour.** Stop there, even if you're not finished. We'd rather see a few good
  decisions than everything half-done.
- **Please use AI tools as you work**, whichever you prefer. The result is still yours, so
  be ready to explain it.
- If something is unclear, make a reasonable assumption and write it down.

## What to send back

1. Your code, as a zip or a link to a git repo. Leave out `node_modules` and `.next`.
2. A short `DECISIONS.md`, one page at most. Tell us how you approached the problem, the
   choices and trade-offs you made, how you used AI, and what you'd do next. Include
   anything we need to know to run it.

There may be a 30-minute follow-up call with another engineer on our team to discuss and
extend your solution.

---

## Getting started

Requires Node 22+ and [pnpm](https://pnpm.io/installation).

```bash
pnpm install
pnpm dev           # http://localhost:3000
```

There's no real sign-in. Use the dark **DEV** bar at the top of the page to choose which
customer you are signed in as. The bar is not part of the exercise.

Your starting point is `src/app/account-home.tsx`.

```bash
pnpm test          # vitest
pnpm typecheck
pnpm lint
```

## What's provided

```
data/                         JSON fixtures standing in for the billing system. Read-only.
  meta.json                   dataset clock (see "Time" below)
  accounts/*.json
src/server/api/routers/       tRPC procedures: check sign-in, validate input, call a service
src/server/service/           services: application logic, one class per area
src/server/domain/            zod schemas + types for every upstream record, repository interfaces
src/server/repository/        repositories: load the fixtures; simulate network latency
src/server/container.ts       wires repositories into services
src/server/session.ts         reads the signed-in customer from a cookie
src/trpc/client.tsx           React provider + useTRPC() hook (TanStack Query)
src/app/                      Next.js App Router pages
src/app/_dev/, api/dev/       the DEV bar; leave these alone
```

### API

The `me.*` procedures return data for the signed-in customer. They take the account from
the session, so you never pass an account id. They are thin pass-throughs that return
**raw upstream records**: snake_case fields, money as integer **cents**, and ISO date
strings, not shaped for any screen.

| Procedure | Returns |
|---|---|
| `system.clock()` | `{ now }`: the dataset's current time |
| `me.account()` | Customer, service addresses & meters, autopay, payment plan, balances |
| `me.bills({ limit? })` | Bills with line items and usage per address, newest first. `limit` defaults to 13, max 36 |
| `me.payments({ limit? })` | Payments, including pending and failed ones, newest first. `limit` defaults to 24, max 50 |
| `me.activity()` | `{ notices, notes }`: account history from the upstream system, newest first |

Usage, from a client component:

```tsx
const trpc = useTRPC();
const bills = useQuery(trpc.me.bills.queryOptions());
```

Requests flow one way: router → service → repository. Services depend on the repository
interfaces in `domain/`, not on the fixtures, so they can be tested with a fake.

You may change anything, including the procedures and this structure.

**Next.js 16 note:** `AGENTS.md` points AI tools to the Next.js docs bundled in
`node_modules/next/dist/docs/`.

### Time

The fixtures were generated relative to a fixed date. **Use `system.clock()` as "now"**,
not `new Date()`, or the dates in the data won't make sense.

### Latency

Every procedure waits about 125–375 ms to imitate a real API. To turn it off, set
`SIMULATED_LATENCY_MS=0` in `.env.local`.

### The few terms you'll meet in the data

- **Service address** (`premise`): a property the customer gets electricity or water at.
  One account can cover several.
- **Estimated** (`read_type: "estimated"`, `is_estimated`): nobody read the meter that
  month, so the amount used was guessed from past usage. It is corrected once the meter
  is read.
- **Past due**: the part of the balance whose due date has already passed.
- **Disconnection**: shutting off service for non-payment.
- **Payment plan**: an overdue balance split into monthly installments, added to each bill.
