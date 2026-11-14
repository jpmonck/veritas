# Environment Variables Setup

## Required for Daily Devotional Emails

### 1. CRON_SECRET (Required)
**Purpose**: Shared secret that authenticates cron calls. Any high-entropy random string works; there is no special format. Vercel Cron (or an external scheduler) sends it as `Authorization: Bearer $CRON_SECRET`, and the route accepts nothing else — in particular, a caller-supplied `x-vercel-cron-secret` header is rejected.

The route fails closed: with `CRON_SECRET` unset it returns **503** and never runs. Once it is set, a missing or wrong bearer token returns **401**, and the correct token returns **200**.

**Required scope**: **Production**. Add it to **Preview** too if you want preview crons to run.

**Note**: Vercel only adds `Authorization: Bearer $CRON_SECRET` to scheduled invocations when a project environment variable named exactly `CRON_SECRET` exists. Without that variable, Vercel sends no credentials and the route stays disabled.

**Where to add**:
- **Local Development**: `.env.local`
- **Vercel**: Project Settings → Environment Variables

**How to generate**:
```bash
# Generate a random secret
openssl rand -hex 32
```

**Example**:
```bash
CRON_SECRET=<64 hex characters from openssl rand -hex 32>
```

**After adding it to Vercel**: redeploy so the new environment variable is picked up.

**Safe verification** (cannot trigger a send):
```bash
curl -s -o /dev/null -w '%{http_code}\n' https://www.veritasapp.au/api/cron/daily-devotional
```
An unauthenticated GET returns **401** once configured and **503** while the variable is unset. Do not use a request with the real token as a casual connectivity check — a **200** means the job actually ran and sent email.

---

### 2. NEXT_PUBLIC_SITE_URL (Recommended)
**Purpose**: Full URL of your site (used in email links)

**Where to add**:
- **Local Development**: `.env.local`
- **Vercel**: Project Settings → Environment Variables

**For Local Development**:
```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**For Production**:
```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

**How to find your production URL**:
- If on Vercel: `https://your-project.vercel.app` or your custom domain
- If self-hosted: Your actual domain

---

### 3. RESEND_API_KEY (Optional but Recommended)
**Purpose**: Email sending service (better deliverability than Supabase SMTP)

**Where to add**:
- **Local Development**: `.env.local`
- **Vercel**: Project Settings → Environment Variables

**How to get**:
1. Sign up at https://resend.com
2. Get your API key from dashboard
3. Free tier: 3,000 emails/month

**Example**:
```bash
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxx
```

**Optional** (if using Resend):
```bash
RESEND_FROM_EMAIL=devotional@your-domain.com
RESEND_FROM_NAME=Veritas ex omnia
```

---

## Complete .env.local Example

Create or update `.env.local` in your project root:

```bash
# Supabase (you probably already have these)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Email (for daily devotionals)
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxx  # ✅ You already have this!
NEXT_PUBLIC_SITE_URL=http://localhost:3000  # For local dev only

# Cron - required: the route returns 503 without it
# Vercel Cron passes this value as a bearer token only when the variable exists
CRON_SECRET=<openssl rand -hex 32>

# Other APIs (you probably already have these)
DEEPSEEK_API_KEY=your-deepseek-key
ESV_API_KEY=your-esv-key

# Mistral AI (for embeddings - semantic search)
MISTRAL_API_KEY=your-mistral-key

# ElevenLabs Creative Platform (for voice generation - podcast, audio devotionals)
# NOTE: Use Creative Platform API key (not Agents Platform)
# Sign up at https://elevenlabs.io and get your API key from Creative Platform
ELEVENLABS_API_KEY=your-elevenlabs-key
# Optional: Set a default voice ID (otherwise uses default professional voice)
# ELEVENLABS_DEFAULT_VOICE_ID=your-voice-id
```

---

## Setting in Vercel

1. Go to your Vercel project dashboard
2. Click **Settings** → **Environment Variables**
3. Add each variable:
   - **Key**: `NEXT_PUBLIC_SITE_URL`
   - **Value**: `https://your-domain.com`
   - **Environment**: Production, Preview, Development (select all)
4. Click **Save**
5. Redeploy your project for changes to take effect

---

## Testing

After setting variables, test locally:

```bash
# Runs the job for real (sends email when subscriptions are due).
# Use the unauthenticated GET check above for a safe connectivity test.
curl -X POST http://localhost:3000/api/cron/daily-devotional \
  -H "Authorization: Bearer your-cron-secret" \
  -H "Content-Type: application/json"
```

Or if using Vercel Cron, it runs automatically at the scheduled time once `CRON_SECRET` is set in the project.

---

## Current Status

Check if variables are set:

```bash
# In your terminal
echo $NEXT_PUBLIC_SITE_URL
echo $RESEND_API_KEY
echo $CRON_SECRET
```

Or in your code, they're available as:
- `process.env.NEXT_PUBLIC_SITE_URL`
- `process.env.RESEND_API_KEY`
- `process.env.CRON_SECRET`

