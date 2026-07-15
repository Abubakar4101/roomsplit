# RoomSplit

Split expenses with your roommate — combined (shared 50/50) and individual (loans) —
and settle up at the end of the month.

## Stack

- Next.js 16 (App Router) + TypeScript
- MongoDB Atlas via Mongoose
- Email/password auth (bcrypt + JWT session cookie via `jose`)
- Tailwind CSS

## Setup

1. Install deps:

   ```bash
   pnpm install
   ```

2. Copy env and fill in your values:

   ```bash
   cp .env.example .env.local
   ```

   - `MONGODB_URI` — from MongoDB Atlas → Cluster → **Connect → Drivers**. Replace
     `<password>` and keep the `/roomsplit` db name.
   - `AUTH_SECRET` — already generated in `.env.local`, or regenerate with
     `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

3. Run:

   ```bash
   pnpm dev        # http://localhost:3000
   pnpm test       # balance-logic unit tests
   pnpm build      # production build
   ```

## How it works

- **Sign up** — the first account creates the shared "Home" group; the second
  account (your roommate) joins it automatically.
- **Add expense** — pick **Combined** (split equally) or **Individual** (a loan
  where the other person owes the full amount), who paid, amount, and a note.
- **Dashboard** — shows the live net balance ("You owe … / … owes you").
- **Monthly report** — per-person breakdown, then **Settle up** records the
  balance and clears the period so the next month starts from zero. Past
  settlements show under History.

The balance math lives in [`src/lib/balance.ts`](src/lib/balance.ts) as a pure,
unit-tested function.
