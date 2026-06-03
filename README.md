# StreakFlow

A gamified micro-SaaS productivity app scaffold built with Next.js App Router, Tailwind CSS, Supabase, Stripe subscriptions, cron-ready notifications, and a Duolingo-inspired retention loop.

## File Tree

```text
.
+-- app/
|   +-- api/
|   |   +-- cron/daily-notifications/route.ts
|   |   +-- cron/weekly-coach/route.ts
|   |   +-- focus/complete/route.ts
|   |   +-- stripe/
|   |       +-- checkout/route.ts
|   |       +-- portal/route.ts
|   |       +-- webhook/route.ts
|   +-- dashboard/page.tsx
|   +-- leaderboard/page.tsx
|   +-- reports/page.tsx
|   +-- globals.css
|   +-- layout.tsx
|   +-- page.tsx
+-- components/
|   +-- billing/premium-checkout-button.tsx
|   +-- dashboard/
|   +-- leaderboard/
|   +-- reports/
|   +-- ui/
+-- hooks/use-focus-timer.ts
+-- lib/
|   +-- gamification/
|   |   +-- focus.ts
|   |   +-- leaderboard.ts
|   |   +-- leveling.ts
|   |   +-- streak.ts
|   +-- notifications/
|   +-- recommendations/
|   +-- stripe/
|   +-- supabase/
+-- store/timer-store.ts
+-- supabase/schema.sql
+-- types/database.ts
```

## Core Architecture

- Timer completion posts to `/api/focus/complete`.
- That route calls Supabase RPC `award_focus_xp`, which atomically writes `focus_logs`, awards XP, recalculates level, calibrates streak state, and increments weekly league XP.
- Stripe Checkout creates a subscription with a 7-day trial. The webhook listens for `invoice.payment_succeeded`, `customer.subscription.updated`, and `customer.subscription.deleted`.
- Daily notifications are cron-ready at `/api/cron/daily-notifications` for an 8:00 PM local schedule.
- Sunday coach reports are cron-ready at `/api/cron/weekly-coach`.
- The website includes PWA install support via `public/manifest.webmanifest`, `public/sw.js`, and the install prompt in `components/pwa/pwa-boot.tsx`.
- Windows desktop packaging uses Electron from `electron/main.cjs`.
- Android/iOS native shells use Capacitor from `capacitor.config.ts`.

## One-Click Launch

For local development, double-click:

```text
Launch-StreakFlow.bat
```

For a desktop-app style Electron window, double-click:

```text
Open-StreakFlow-Desktop.bat
```

To build a Windows installer `.exe`, double-click:

```text
Build-StreakFlow-Windows.bat
```

The installer output appears in:

```text
dist-desktop/
```

## Android and iOS

Capacitor support is scaffolded. After dependencies are installed, run:

```bash
npm run mobile:sync
```

Then:

```bash
npm run mobile:android
npm run mobile:ios
```

Android requires Android Studio. iOS requires Xcode on macOS. For production mobile builds, set `CAPACITOR_SERVER_URL` to your deployed HTTPS website URL before syncing, because this Next.js app uses server routes for Supabase, Stripe, cron, and webhooks.

## Added Product Features

- Daily quests with bonus XP targets.
- Achievement badges for streak, category, and focus milestones.
- Weekly goal progress card.
- PWA install prompt for Android, desktop Chrome/Edge, and supported browsers.

## Environment

Copy `.env.example` to `.env.local` and fill in Supabase, Stripe, OneSignal, and cron secrets.

## Supabase

Run `supabase/schema.sql` in your Supabase SQL editor. It creates:

- `users`
- `profiles`
- `focus_logs`
- `league_leaderboard`
- `push_subscriptions`
- `recommendation_reports`
- auth user bootstrap trigger
- row level security policies
- atomic XP/streak transaction function

## Cron Schedules

- Daily streak rescue: `0 20 * * *`
- Weekly premium coach: `0 20 * * 0`

Both routes require `Authorization: Bearer $CRON_SECRET`.
