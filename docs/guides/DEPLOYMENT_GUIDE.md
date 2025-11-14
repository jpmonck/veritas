# 🦆 NUCLEAR DEPLOYMENT GUIDE

## 🚀 **PHASE 1: SUPABASE SETUP**

### **1. Install Dependencies**

```bash
npm install @supabase/supabase-js dotenv tsx
npm install --save-dev @types/node
```

### **2. Set Environment Variables**

Add to `.env.local`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# LLM + embeddings
DEEPSEEK_API_KEY=your_deepseek_api_key
MISTRAL_API_KEY=your_mistral_api_key
```

### **3. Deploy Supabase Schema**

1. Go to Supabase Dashboard > SQL Editor
2. Copy contents of `supabase/migrations/20250101000000_semantic_bible_search.sql`
3. Paste and execute
4. **Enable `vector` extension:**
   - Go to Database > Extensions
   - Enable `vector` extension

## 🚀 **PHASE 2: DATA INGESTION**

### **Run Data Ingestion Scripts**

```bash
# Ingest Greek words
npm run ingest:greek

# Ingest Hebrew words  
npm run ingest:hebrew

# Ingest both
npm run ingest:all
```

**Expected Output:**
```
🚀 Starting nuclear Greek database ingestion...
📊 Ingesting 10 Greek words...

✅ Ingested λόγος (G3056) - word, speech, discourse, reason, principle
✅ Ingested χάρις (G5485) - grace, kindness, favor, goodwill
...

🎉 Greek database ingestion complete!
✅ Success: 10
❌ Errors: 0
```

## 🚀 **PHASE 3: GENERATE EMBEDDINGS**

### **Generate Word Embeddings**

```bash
npm run generate:embeddings
```

**Note:** This requires `MISTRAL_API_KEY` to be set. The script will:
- Generate embeddings for all Greek words
- Generate embeddings for all Hebrew words
- Store them in the `word_embeddings` table

**Expected Output:**
```
🚀 Generating embeddings for Greek words...
📊 Found 10 Greek words to process

✅ Generated embedding for λόγος (G3056)
✅ Generated embedding for χάρις (G5485)
...

🎉 Greek word embedding generation complete!
✅ Success: 10
```

## 🚀 **PHASE 4: TEST THE SYSTEM**

### **1. Start Development Server**

```bash
npm run dev
```

### **2. Navigate to Semantic Search**

Go to: **`http://localhost:3000/search/semantic`**

Or use navigation: **Research > Semantic Search**

### **3. Test Queries**

Try these queries:

**Semantic Search:**
- "divine love"
- "covenant faithfulness"  
- "grace and mercy"

**Cross-Linguistic:**
- "love" (finds Greek ἀγάπη, Hebrew אהבה)
- "grace" (finds Greek χάρις, Hebrew חסד)

**Thematic Trajectory:**
- "kingdom of God"
- "covenant"
- "salvation"

## 🚀 **PHASE 5: PRODUCTION DEPLOYMENT**

### **1. Build the App**

```bash
npm run build
```

### **2. Deploy to Vercel**

```bash
vercel deploy --prod
```

### **3. Set Production Environment Variables**

In Vercel Dashboard:
- Add all environment variables from `.env.local`
- Ensure `SUPABASE_SERVICE_ROLE_KEY` is set (for server-side operations)

### **4. Verify Deployment**

1. Check that Supabase migration ran successfully
2. Verify embeddings were generated
3. Test semantic search on production

## 🔧 **TROUBLESHOOTING**

### **"Supabase is not configured" Error**

- ✅ Check environment variables are set correctly
- ✅ Verify Supabase project is active
- ✅ Check network connectivity

### **"No embedding service configured" Error**

- ✅ Set `MISTRAL_API_KEY` in environment variables
- ✅ Verify OpenAI API key is valid
- ✅ Check API quota/limits

### **Slow Search Performance**

- ✅ Ensure vector indexes are created (check migration ran)
- ✅ Consider increasing `lists` parameter in index creation
- ✅ Use `similarityThreshold` to filter results early
- ✅ Limit `maxResults` for faster responses

### **Empty Results**

- ✅ Check that data has been ingested into tables
- ✅ Verify embeddings have been generated
- ✅ Lower `similarityThreshold` (try 0.5 instead of 0.7)
- ✅ Check Supabase logs for RPC function errors

### **Migration Errors**

- ✅ Ensure `vector` extension is enabled in Supabase
- ✅ Check PostgreSQL version supports pgvector
- ✅ Verify user has CREATE EXTENSION permissions

## 📊 **EXPANDING THE DATABASE**

### **Add More Words**

To expand the word databases:

1. **Get Strong's Dictionary Data:**
   - Greek: ~5,500 words
   - Hebrew: ~8,600 words

2. **Format as JSON/CSV:**
   - Match the structure in `scripts/ingest-greek-data.ts`
   - Include: strongs_number, lemma, definition, morphological data

3. **Run Ingestion:**
   ```bash
   npm run ingest:greek
   npm run ingest:hebrew
   ```

4. **Generate Embeddings:**
   ```bash
   npm run generate:embeddings
   ```

### **Add Passage Embeddings**

To add passage-level semantic search:

1. **Fetch Passages:**
   - Use Bible API to fetch passages
   - Include book, chapter, verse, text

2. **Generate Embeddings:**
   - Call `/api/generate-embedding` for each passage
   - Store in `passage_embeddings` table

3. **Add Thematic Tags:**
   - Tag passages with themes (salvation, covenant, etc.)
   - Helps with thematic trajectory analysis

## 🎯 **NEXT STEPS**

1. ✅ Schema deployed
2. ✅ Basic word data ingested
3. ✅ Embeddings generated
4. ⏳ Expand word database (full Strong's)
5. ⏳ Add passage embeddings
6. ⏳ Implement user search history
7. ⏳ Add advanced filtering
8. ⏳ Optimize for production scale

**Ready to launch the theological nuke!** 🚀🦆

