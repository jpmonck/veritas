# Vercel Setup Checklist for Daily Devotionals

## ✅ What You Already Have
- ✅ Resend API key configured
- ✅ Vercel deployment

## 📋 What You Need to Do

### 1. Add NEXT_PUBLIC_SITE_URL to Vercel

**Done (verified 2026-11-19):** `NEXT_PUBLIC_SITE_URL` is set for Production,
Preview and Development.

1. Go to your Vercel project dashboard
2. Click **Settings** → **Environment Variables**
3. Click **Add New**
4. Enter:
   - **Key**: `NEXT_PUBLIC_SITE_URL`
   - **Value**: Your production URL (e.g., `https://your-project.vercel.app` or your custom domain)
   - **Environment**: Select **Production**, **Preview**, and **Development**
5. Click **Save**
6. **Important**: Redeploy your project for the variable to take effect

### 2. Add CRON_SECRET to Vercel

**Done (verified 2026-11-19):** `CRON_SECRET` is set for Production, and
`/api/cron/daily-devotional` answers **401**, not 503.

The cron route fails closed: it returns **503** when `CRON_SECRET` is unset, so the job stays disabled until this variable exists.

1. In **Settings** → **Environment Variables**, add:
   - **Key**: `CRON_SECRET`
   - **Value**: the output of `openssl rand -hex 32` (any high-entropy random string works)
   - **Environment**: **Production**, plus **Preview** if you want preview crons to run
2. Click **Save** and redeploy so the new value takes effect.

Vercel Cron sends `Authorization: Bearer $CRON_SECRET` on scheduled invocations only because a project environment variable with that exact name exists — it is not automatic otherwise. The route rejects any other credential, including an `x-vercel-cron-secret` header.

### 3. Run Database Migration

Run the migration in Supabase to create the tables:

```sql
-- Run this in Supabase SQL Editor
-- File: supabase/migrations/20250106000000_devotional_subscriptions.sql
```

Or via Supabase CLI:
```bash
supabase db push
```

### 4. Verify Cron Job is Set Up

The `vercel.json` file already has the cron configured — **24 entries**, one per UTC hour, each with its own `slot` query param:
- Paths: `/api/cron/daily-devotional?slot=0` through `/api/cron/daily-devotional?slot=23`
- Schedules: `0 0 * * *` through `0 23 * * *` — one run per hour, on the hour, midnight through 23:00 UTC

Each run sends only to subscribers whose preferred local hour matches the hour being processed, so the hourly schedule still delivers at most one email per subscriber per local date — it is not 24 emails a day.

After deploying, Vercel will:
- Create the 24 cron jobs
- Run them on the schedules in `vercel.json`
- Send `Authorization: Bearer $CRON_SECRET` on each run, which the route requires

### 5. Test the Setup

**Check authentication safely** (this cannot trigger a send):
```bash
curl -s -o /dev/null -w '%{http_code}\n' https://www.veritasapp.au/api/cron/daily-devotional
```
Expect **401** once `CRON_SECRET` is configured — **503** means it is still unset.

**Run the job manually** (this actually runs the job and may send email):
```bash
# Replace with your actual domain
curl -X POST https://your-domain.com/api/cron/daily-devotional \
  -H "Authorization: Bearer $CRON_SECRET"
```

A **200** means the job ran. You should see a response like:
```json
{
  "success": true,
  "sent": 0,
  "message": "No active subscriptions"
}
```

This is expected if no users have subscribed yet!

### 6. Test Email Sending (Optional)

Create a test subscription and trigger the cron manually to test the full flow.

## 🎯 Quick Checklist

- [x] Add `NEXT_PUBLIC_SITE_URL` to Vercel environment variables (set Production/Preview/Development, verified 2026-11-19)
- [x] Add `CRON_SECRET` to Vercel environment variables (Production; Preview too if needed — Production verified 2026-11-19)
- [ ] Redeploy on Vercel
- [ ] Run database migration in Supabase
- [ ] Test cron endpoint manually (optional)
- [ ] Create subscription UI (next step)

## 📝 Notes

- **CRON_SECRET**: Required — the route returns 503 without it. Vercel only forwards `Authorization: Bearer $CRON_SECRET` when the environment variable exists; it does not add auth on its own.
- **Schedule**: 24 hourly entries, `0 0 * * *` through `0 23 * * *`, each with its `slot` query param. To change, edit `vercel.json`
- **Time Zones**: Timezone batching already happens. Each run handles only subscribers whose preferred local hour is the hour being processed (plus a one-hour catch-up window), and `devotional_sent_log` dedupes by local date, so no one receives more than one email per day

## 🚀 Next Steps

Once this is set up, you'll want to:
1. Create a UI component for users to subscribe (Settings page)
2. Test the full flow with a real subscription
3. Customize the daily reading plan if desired

