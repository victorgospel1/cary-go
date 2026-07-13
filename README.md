# Cary Go

A marketing activity & daily profit/loss ledger. Log revenue and cost per
channel/activity, and it automatically calculates your P&L for today and
across your full history.

Built with Next.js (App Router) + Convex, styled with the dark navy /
cyan / violet neon theme, Space Grotesk + JetBrains Mono.

## What's included

```
cary-go/
├── app/
│   ├── page.tsx           → "Today" dashboard (today's P&L + quick log)
│   ├── entries/page.tsx   → All entries, add/browse/delete
│   ├── history/page.tsx   → Daily P&L history, all time
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ConvexClientProvider.tsx
│   ├── Nav.tsx
│   ├── EntryForm.tsx
│   ├── EntryList.tsx
│   └── PnLCard.tsx
├── convex/
│   ├── schema.ts          → entries table
│   └── entries.ts         → create/update/remove/listByDate/listAll/dailySummaries
├── lib/
│   └── format.ts           → Naira formatting + date helpers
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

## Setup — from a fresh `create-next-app`, or drop straight in

If you haven't already created the Next.js project:

```bash
npx create-next-app@latest cary-go --typescript --tailwind --app --no-src-dir
cd cary-go
```

Then copy every file above into your project (overwrite `package.json`,
`tailwind.config.ts`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx` —
these replace the defaults).

Install dependencies:

```bash
npm install
```

Set up Convex (creates your backend + a `.env.local` with your Convex URL):

```bash
npx convex dev
```

Leave that running in one terminal — it pushes `convex/schema.ts` and
`convex/entries.ts` live and watches for changes. In a second terminal,
run the app:

```bash
npm run dev
```

Open http://localhost:3000 — you should see the Today dashboard.

## How the data model works

Every entry has: `date`, `channel` (e.g. "Facebook Ads", "Market Day",
"Referral"), `revenue`, `cost`, and an optional `note`. Profit/loss is
always `revenue - cost`, calculated per entry, per day (Today page,
`dailySummaries`), and all-time (History page).

Nothing is stored in localStorage — everything lives in Convex, so your
data survives reinstalls and syncs if you open the app on another device
signed into the same Convex deployment.

## Where this goes next

- **Auth**: right now there's no login — anyone with the app URL can see
  and edit entries. Add Convex Auth or Clerk before sharing this beyond
  yourself.
- **Camera receipts**: if you want to snap photos of receipts/proof of
  spend, that's a good fit for a `note`-adjacent `attachments` field plus
  the Capacitor Camera plugin once you wrap this for Android.
- **Charts**: the `dailySummaries` query already returns everything needed
  for a profit-over-time line chart — recharts would drop in cleanly on
  the History page.
