# 🦆 Local Development Setup Guide

## **Storage: All in Supabase**

Yes, all storage goes to Supabase. You have **two options** for local development:

---

## **Option 1: Use Remote Supabase (Recommended for Quick Start)**

### **Setup:**
1. Create a Supabase project at https://supabase.com (free tier is fine)
2. Get your project URL and anon key from Project Settings → API
3. Create `.env.local` file:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # For admin operations
DEEPSEEK_API_KEY=your-deepseek-key  # Primary chat / reasoning model
MISTRAL_API_KEY=your-mistral-key    # Required for embeddings
```

4. Run migrations:
```bash
# If using Supabase CLI:
npx supabase db push

# OR manually apply migrations via Supabase Dashboard:
# SQL Editor → Paste migration files
```

### **Pros:**
- ✅ Quick setup (5 minutes)
- ✅ Same as production
- ✅ Free tier available
- ✅ Easy team sharing

### **Cons:**
- ⚠️ Requires internet connection
- ⚠️ Shared database (if on team account)

---

## **Option 2: Local Supabase Instance (Full Control)**

### **Setup:**
1. Install Supabase CLI:
```bash
npm install -g supabase
```

2. Initialize Supabase locally:
```bash
supabase init
```

3. Start local Supabase:
```bash
supabase start
```

This gives you:
- Local PostgreSQL database
- Local API at `http://localhost:54321`
- Local Studio at `http://localhost:54323`

4. Create `.env.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<from-supabase-start-output>
SUPABASE_SERVICE_ROLE_KEY=<from-supabase-start-output>
DEEPSEEK_API_KEY=your-deepseek-key
MISTRAL_API_KEY=your-mistral-key
```

5. Apply migrations:
```bash
supabase db reset  # Applies all migrations
# OR
supabase migration up
```

### **Pros:**
- ✅ Fully local (no internet needed)
- ✅ Fast (no network latency)
- ✅ Safe to experiment
- ✅ Free (no cloud costs)

### **Cons:**
- ⚠️ Requires Docker Desktop
- ⚠️ Uses local disk space
- ⚠️ Setup takes 10-15 minutes

---

## **What Works Without Supabase?**

Some features have **graceful fallbacks**:

### **✅ Will Work:**
- Basic Bible search (uses Bible API directly)
- AI exegesis (uses DeepSeek API)
- Content generators
- Most UI features

### **❌ Won't Work:**
- Semantic search (needs vector database)
- Cosmic search (needs Supabase tables)
- User authentication
- User profiles & personalization
- Community insights
- Performance tracking (stored in Supabase)

---

## **Quick Test:**

To verify Supabase is configured:

```bash
# Check env vars are loaded
npm run dev

# In browser console, try:
# const { createClient } = await import('@/lib/supabase/client')
# const supabase = createClient()
# console.log('Supabase configured:', !!supabase)
```

---

## **Recommended Approach:**

**Start with Option 1 (Remote Supabase)** for quick development:
- Free tier is generous (500MB database, 2GB bandwidth)
- Easy setup
- Same as production environment

**Switch to Option 2 (Local)** if you need:
- Offline development
- Full control over data
- Heavy experimentation
- Privacy concerns

---

## **Migration Strategy:**

Once you have Supabase running (local or remote):

1. **Deploy migrations:**
   ```bash
   npx supabase db push  # For remote
   # OR
   supabase db reset     # For local
   ```

2. **Ingest test data:**
   ```bash
   npm run ingest:all           # Word data
   npm run generate:embeddings  # Vector embeddings
   ```

3. **Test features:**
   - Visit `/search/semantic` - should work with data
   - Visit `/search/cosmic` - needs cosmic data ingestion
   - Check Supabase Studio for tables

---

## **Troubleshooting:**

### **"Supabase is not configured" error:**
- Check `.env.local` exists
- Verify env vars are prefixed with `NEXT_PUBLIC_` for client-side
- Restart dev server after adding env vars

### **Migration fails:**
- Check PostgreSQL version (needs 15+)
- Verify `pgvector` extension is available
- Check Supabase project has correct permissions

### **Local Supabase won't start:**
- Ensure Docker Desktop is running
- Check ports 54321, 54323, 54322 are free
- Try `supabase stop && supabase start`

---

## **Next Steps:**

1. Choose your setup (Option 1 or 2)
2. Set up environment variables
3. Apply migrations
4. Start developing! 🚀

