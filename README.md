# SaaS Subscription Management Platform

A minimal SaaS subscription management app built with Next.js, PostgreSQL, and Stripe.

## Features
- Subscription plans & upgrades (Free / Pro / Enterprise)
- Automated billing & invoices via Stripe webhooks
- Usage analytics (per-user metric logs)
- Role-based admin panel (admin vs user)

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your values:
   ```
   cp .env.example .env.local
   ```
   - `DATABASE_URL`: your PostgreSQL connection string
   - `STRIPE_SECRET_KEY`: from your Stripe dashboard
   - `STRIPE_WEBHOOK_SECRET`: from Stripe CLI / webhook settings
   - `NEXT_PUBLIC_STRIPE_PUBLIC_KEY`: Stripe publishable key

3. Initialize the database (creates tables and seeds default plans + admin user):
   ```
   npm run db:init
   ```

4. (Optional) Add `stripe_price_id` values to the `plans` table for paid plans
   so Checkout sessions can be created. Create these Prices in your Stripe dashboard first.

5. Run the dev server:
   ```
   npm run dev
   ```

6. Visit `http://localhost:3000`. Login with any email to create a user account.
   Use `admin@example.com` to access the admin panel at `/admin`.

## Stripe Webhooks (local testing)
```
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## Project Structure
- `pages/index.js` - login/register
- `pages/plans.js` - view & subscribe to plans
- `pages/dashboard.js` - user subscriptions, invoices, usage
- `pages/admin.js` - admin stats, user list, plan management
- `pages/api/*` - backend API routes (plans, subscribe, webhooks, etc.)
- `lib/db.js` - PostgreSQL connection
- `lib/stripe.js` - Stripe client
- `lib/initDb.js` - DB schema + seed script
