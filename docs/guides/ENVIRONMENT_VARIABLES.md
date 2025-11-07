# Environment Variables Setup

## Required for Daily Devotional Emails

### 1. CRON_SECRET (Optional)
**Purpose**: Security token for external cron services (not needed if using Vercel Cron)

**Where to add**:
- **Local Development**: `.env.local`
- **Vercel**: Project Settings → Environment Variables

**How to generate**:
```bash
# Generate a random secret
openssl rand -base64 32
```

**Example**:
```bash
CRON_SECRET=your-super-secret-key-here-12345
```

**Note**: If you're using Vercel Cron (recommended), you don't need this. Vercel handles auth automatically.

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

# Cron - NOT NEEDED for Vercel (Vercel handles auth automatically)
# CRON_SECRET=your-secret-key-here  # Only if using external cron service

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
# Test the cron endpoint manually
curl -X POST http://localhost:3000/api/cron/daily-devotional \
  -H "Authorization: Bearer your-cron-secret" \
  -H "Content-Type: application/json"
```

Or if using Vercel Cron, it will run automatically at the scheduled time.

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

