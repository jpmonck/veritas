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

### 2. Run Database Migration

Run the migration in Supabase to create the tables:

```sql
-- Run this in Supabase SQL Editor
-- File: supabase/migrations/20250106000000_devotional_subscriptions.sql
```

Or via Supabase CLI:
```bash
supabase db push
```

### 3. Verify Cron Job is Set Up

The `vercel.json` file already has the cron configured:
- Path: `/api/cron/daily-devotional`
- Schedule: Every day at 8 AM UTC (`0 8 * * *`)

After deploying, Vercel will automatically:
- Create the cron job
- Run it daily at the scheduled time
- Handle authentication automatically

### 4. Test the Setup

**Test the cron endpoint manually** (after deployment):
```bash
# Replace with your actual domain
curl -X POST https://your-domain.com/api/cron/daily-devotional
```

You should see a response like:
```json
{
  "success": true,
  "sent": 0,
  "message": "No active subscriptions"
}
```

This is expected if no users have subscribed yet!

### 5. Test Email Sending (Optional)

Create a test subscription and trigger the cron manually to test the full flow.

## 🎯 Quick Checklist

- [ ] Add `NEXT_PUBLIC_SITE_URL` to Vercel environment variables
- [ ] Redeploy on Vercel
- [ ] Run database migration in Supabase
- [ ] Test cron endpoint manually (optional)
- [ ] Create subscription UI (next step)

## 📝 Notes

- **CRON_SECRET**: Not needed for Vercel - Vercel handles auth automatically
- **Schedule**: Currently set to 8 AM UTC. To change, edit `vercel.json`
- **Time Zones**: The cron runs at 8 AM UTC. Users can set their preferred time in their subscription, but the cron will check all subscriptions at once (you can enhance this later to batch by timezone)

## 🚀 Next Steps

Once this is set up, you'll want to:
1. Create a UI component for users to subscribe (Settings page)
2. Test the full flow with a real subscription
3. Customize the daily reading plan if desired

