# Daily Devotional Email Automation

## Overview
This guide explains how to set up automated daily devotional emails that are sent to users at their preferred time.

## Architecture

1. **Database Schema**: User preferences for devotional subscriptions
2. **Email Service**: Sends HTML emails using Resend (or Supabase)
3. **Cron Job**: Vercel Cron (or Supabase Edge Function) that runs hourly — 24 slots covering every UTC hour
4. **API Route**: Generates and sends devotionals

## Setup Steps

### 1. Install Email Service

```bash
npm install resend
# OR use Supabase built-in email (already configured)
```

### 2. Database Schema

Add to Supabase:
```sql
-- User devotional preferences
CREATE TABLE IF NOT EXISTS devotional_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  enabled BOOLEAN DEFAULT true,
  preferred_time TIME DEFAULT '08:00:00', -- 8 AM default
  timezone TEXT DEFAULT 'America/New_York',
  preferred_translation TEXT DEFAULT 'ESV',
  preferred_length TEXT DEFAULT 'medium', -- short, medium, long
  preferred_style TEXT DEFAULT 'devotional', -- reflective, practical, devotional, scholarly
  last_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Track sent devotionals (to avoid duplicates)
CREATE TABLE IF NOT EXISTS devotional_sent_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  devotional_content JSONB,
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- Indexes
CREATE INDEX idx_devotional_subscriptions_enabled ON devotional_subscriptions(enabled) WHERE enabled = true;
CREATE INDEX idx_devotional_subscriptions_time ON devotional_subscriptions(preferred_time);
CREATE INDEX idx_devotional_sent_log_date ON devotional_sent_log(date);
```

### 3. Email Service Configuration

Add to `.env.local`:
```bash
# Resend (recommended - free tier: 3,000 emails/month)
RESEND_API_KEY=re_xxxxxxxxxxxxx

# OR use Supabase SMTP (if configured)
# SMTP settings are in Supabase dashboard
```

### 4. Cron Job Setup

**Set `CRON_SECRET` first.** The route fails closed: without this variable every cron invocation returns **503** and no email is sent. Add a high-entropy value (e.g. `openssl rand -hex 32`) to Vercel for **Production** — and **Preview** if preview crons should run — then redeploy so it takes effect. Vercel Cron forwards it as `Authorization: Bearer $CRON_SECRET` only because a project environment variable with exactly that name exists; it is not added automatically. The route rejects any other credential, including an `x-vercel-cron-secret` header.

**Option A: Vercel Cron (Recommended if on Vercel)**
- `vercel.json` has 24 entries, one per UTC hour, each with its own `slot` query param:
```jsonc
// one entry for each N from 0 through 23
{ "path": "/api/cron/daily-devotional?slot=N", "schedule": "0 N * * *" }
```
- So each `slot=N` runs at hour N UTC — `slot=0` at midnight, `slot=8` at 08:00, `slot=23` at 23:00.
- Each run sends only to subscribers whose preferred local hour matches the hour being processed. That fan-out is how every timezone gets covered without a single daily run; `devotional_sent_log` then dedupes by local date so no one gets more than one email a day.

**Option B: External Cron Service**
- Use cron-job.org or similar
- Point to: `https://your-domain.com/api/cron/daily-devotional`

**Option C: Supabase Edge Function with pg_cron**
- Use Supabase's pg_cron extension

## Files Created

1. `app/api/cron/daily-devotional/route.ts` - Cron endpoint
2. `app/api/devotional/subscribe/route.ts` - User subscription management
3. `lib/services/email-service.ts` - Email sending service
4. `lib/email-templates/daily-devotional.html` - Email template
5. `components/devotional-settings.tsx` - User settings UI

## Usage

Users can:
1. Subscribe via Settings page
2. Choose preferred time (8 AM default)
3. Choose translation (ESV, KJV, etc.)
4. Choose length and style
5. Receive daily emails automatically

## Testing

Test the cron job manually:
```bash
# This runs the job for real and may send email.
curl -X POST https://your-domain.com/api/cron/daily-devotional \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

A **200** means the job ran; a missing or wrong token returns **401**, and **503** means `CRON_SECRET` is not configured on the deployment.

For a safe check that cannot trigger a send, make an unauthenticated GET:
```bash
curl -s -o /dev/null -w '%{http_code}\n' https://www.veritasapp.au/api/cron/daily-devotional
```
**401** = configured, **503** = not configured.

Or use Vercel's cron test feature.

## If the emails stop

Read the send log before reading the logs; it is the only record that a reader
actually received something, and it survives Vercel's runtime-log retention
(Pro keeps 24 hours, Hobby 1 hour).

```sql
-- Last send per subscriber, and any day with no send at all.
select date, count(*) as sends, min(sent_at), max(sent_at)
from public.devotional_sent_log
group by date order by date desc limit 14;

with d as (select distinct date from public.devotional_sent_log)
select day::date as missing_date
from generate_series((select min(date) from d), (select max(date) from d), '1 day') day
where day::date not in (select date from d);
```

A missed day with a row of `[Cron] CRON_SECRET is not configured; refusing to
run.` in Vercel's runtime errors is a missing environment variable, not a code
fault: set `CRON_SECRET` for **Production** and redeploy. The same applies to
`DEEPSEEK_API_KEY`, and to `NEXT_PUBLIC_SUPABASE_URL` /
`SUPABASE_SERVICE_ROLE_KEY`; all four are reported as a **503** naming the
variable, so a failed invocation is visible in the cron history rather than
being a 200 that sent nothing.

The selection rule lives in `app/api/cron/daily-devotional/schedule.ts`:
subscribers are due at their own local hour, plus the following hour as a
catch-up. A 23:00 subscriber is deliberately not carried into 00:00, because
that is already the next calendar day.

A devotional is generated once per passage and preference set and shared by
every subscriber on it. If generation fails, the failure is reported per
subscriber and the rest of the run continues, so one bad provider response
cannot cost every other subscriber their devotional.


