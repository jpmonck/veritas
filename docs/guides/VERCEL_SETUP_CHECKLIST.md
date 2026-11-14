# Vercel Setup Checklist for Daily Devotionals

## ✅ What You Already Have
- ✅ Resend API key configured
- ✅ Vercel deployment

## 📋 What You Need to Do

### 1. Add NEXT_PUBLIC_SITE_URL to Vercel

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

The `vercel.json` file already has the cron configured:
- Path: `/api/cron/daily-devotional`
- Schedule: Every day at 8 AM UTC (`0 8 * * *`)

After deploying, Vercel will:
- Create the cron job
- Run it on the schedule in `vercel.json`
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

- [ ] Add `NEXT_PUBLIC_SITE_URL` to Vercel environment variables
- [ ] Add `CRON_SECRET` to Vercel environment variables (Production; Preview too if needed)
- [ ] Redeploy on Vercel
- [ ] Run database migration in Supabase
- [ ] Test cron endpoint manually (optional)
- [ ] Create subscription UI (next step)

## 📝 Notes

- **CRON_SECRET**: Required — the route returns 503 without it. Vercel only forwards `Authorization: Bearer $CRON_SECRET` when the environment variable exists; it does not add auth on its own.
- **Schedule**: Currently set to 8 AM UTC. To change, edit `vercel.json`
- **Time Zones**: The cron runs at 8 AM UTC. Users can set their preferred time in their subscription, but the cron will check all subscriptions at once (you can enhance this later to batch by timezone)

## 🚀 Next Steps

Once this is set up, you'll want to:
1. Create a UI component for users to subscribe (Settings page)
2. Test the full flow with a real subscription
3. Customize the daily reading plan if desired

