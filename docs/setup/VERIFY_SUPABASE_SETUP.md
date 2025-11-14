# ✅ Verify Your Supabase Setup

Since you already have Supabase configured, let's make sure everything is ready:

## **Quick Verification Steps:**

### 1. **Check Environment Variables:**
Your `.env.local` should have:
```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # Optional but recommended
```

### 2. **Apply Migrations to Your Supabase Project:**

You need to run the migrations we just created on your Supabase project:

#### **Option A: Using Supabase CLI (Recommended)**
```bash
# Link to your project
supabase link --project-ref your-project-ref

# Push migrations
supabase db push
```

#### **Option B: Manual via Supabase Dashboard**
1. Go to https://supabase.com/dashboard
2. Select your project
3. Go to SQL Editor
4. Run these migration files:
   - `supabase/migrations/20250101000000_semantic_bible_search.sql`
   - `supabase/migrations/20250102000000_cosmic_text_repository.sql`

### 3. **Verify Tables Exist:**

After applying migrations, check Supabase Studio:
- Go to Table Editor
- You should see:
  - `greek_words`
  - `hebrew_words`
  - `aramaic_words`
  - `word_embeddings`
  - `passage_embeddings`
  - `cosmic_text_repository`
  - `cosmic_cross_references`
  - `cosmic_thematic_universe`
  - And many more...

### 4. **Test Locally:**

```bash
# Start dev server
npm run dev

# Test features:
# - Visit http://localhost:3000/search/semantic
# - Visit http://localhost:3000/search/cosmic
```

---

## **What Will Work Immediately:**

✅ **Basic features** (no data needed):
- Regular Bible search
- AI exegesis
- Content generators
- UI components

⏳ **Needs data ingestion:**
- Semantic search (needs word data + embeddings)
- Cosmic search (needs text data + embeddings)
- Cross-references (populates as you use features)

---

## **Next Steps After Migrations:**

Once migrations are applied, you can optionally ingest data:

```bash
# Ingest word data (Greek/Hebrew)
npm run ingest:all

# Generate embeddings (needs MISTRAL_API_KEY)
npm run generate:embeddings

# Test semantic search
npm run test:semantic-search
```

---

## **Troubleshooting:**

If something doesn't work:

1. **Check Supabase connection:**
   ```javascript
   // In browser console:
   const { createClient } = await import('@/lib/supabase/client')
   const supabase = createClient()
   console.log('Connected:', !!supabase)
   ```

2. **Check migrations applied:**
   - Go to Supabase Dashboard → Database → Migrations
   - Should see both migration files listed

3. **Check browser console for errors:**
   - Look for Supabase connection errors
   - Check network tab for API calls

---

## **You're All Set! 🦆**

Since you already have Supabase configured, you just need to:
1. ✅ Apply the migrations (one-time)
2. ✅ Start developing!

Everything else will work automatically. Storage goes to your Supabase project, and all features will work locally once migrations are applied.

