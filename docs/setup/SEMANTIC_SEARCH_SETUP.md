# 🦆 Nuclear Semantic Search Setup Guide

## **WHAT WE'VE BUILT**

You now have a **THEOLOGICAL AI SUPERCOMPUTER** with:

1. **Massive Supabase Schema** - Full morphological databases for Greek/Hebrew/Aramaic
2. **Vector Embeddings** - Semantic search across passages and words
3. **Cross-Linguistic Search** - Find equivalents across languages
4. **Thematic Trajectory Analysis** - Track theme development across Scripture
5. **Beautiful UI** - Three search modes with progressive enhancement

## **SETUP INSTRUCTIONS**

### **1. Supabase Migration**

Run the migration to create all tables and functions:

```bash
# If using Supabase CLI
supabase migration up

# Or apply manually in Supabase Dashboard > SQL Editor
# Copy and paste: supabase/migrations/20250101000000_semantic_bible_search.sql
```

**Required Extensions:**
- `uuid-ossp` (should be enabled by default)
- `vector` (for pgvector - you may need to enable this in Supabase dashboard)

### **2. Environment Variables**

Add to your `.env.local`:

```bash
# Supabase (required)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key  # For server-side operations

# LLM access
DEEPSEEK_API_KEY=your_deepseek_key    # Chat / reasoning models
MISTRAL_API_KEY=your_mistral_key      # Required for embeddings (mistral-embed)
```

### **3. Enable pgvector in Supabase**

1. Go to Supabase Dashboard
2. Click on your project
3. Go to Database > Extensions
4. Enable `vector` extension

### **4. Data Ingestion** (Coming Soon)

You'll need to populate the database with:
- Greek words from a Strong's dictionary or morphological database
- Hebrew words from a Strong's dictionary
- Aramaic words (limited to Daniel, Ezra passages)
- Passage embeddings (generate these from your Bible API responses)

**Example ingestion script** (create this):

```typescript
// scripts/ingest-greek-database.ts
// Load Greek words with morphological data
// Generate embeddings for each word
// Insert into Supabase
```

### **5. Vector Index Tuning**

The migration creates IVFFlat indexes with `lists = 100`. For production with millions of embeddings, you may want to tune this:

```sql
-- For large datasets, increase lists
DROP INDEX idx_passage_embeddings_vector;
CREATE INDEX idx_passage_embeddings_vector ON passage_embeddings 
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 1000);  -- Adjust based on dataset size
```

## **USAGE**

### **Access the Semantic Search**

Navigate to: **`/search/semantic`**

Or use the navigation: **Research > Semantic Search**

### **Search Modes**

1. **Semantic Search** - Find conceptually similar passages
   - Example: "divine love" or "covenant faithfulness"
   - Returns passages ranked by semantic similarity

2. **Cross-Linguistic Search** - Search across Greek/Hebrew/Aramaic
   - Example: "grace" → finds Greek `charis`, Hebrew equivalents
   - Shows semantic connections across languages

3. **Thematic Trajectory** - Track theme development
   - Example: "kingdom of God"
   - Shows how theme develops across biblical periods

## **API ENDPOINTS**

### **Generate Embedding**

```typescript
POST /api/generate-embedding
Body: { text: "your query text" }
Response: { embedding: number[] }
```

### **Semantic Search Service**

```typescript
import { semanticBibleSearch } from '@/lib/services/semantic-bible-search';

// Semantic search
const results = await semanticBibleSearch.semanticSearch({
  query: "divine love",
  searchType: 'thematic',
  languages: ['greek', 'hebrew'],
  similarityThreshold: 0.75,
  maxResults: 20
});

// Cross-linguistic
const crossResults = await semanticBibleSearch.crossLinguisticSearch(
  "grace",
  "greek"
);

// Thematic trajectory
const trajectory = await semanticBibleSearch.analyzeThematicDevelopment(
  "kingdom of God",
  "testament"
);
```

## **FUTURE ENHANCEMENTS**

1. **Batch Embedding Generation** - Generate embeddings for all passages
2. **Incremental Updates** - Update embeddings when new data is added
3. **User Search History** - Track and learn from user queries
4. **Hybrid Search** - Combine semantic + keyword search
5. **Real-time Updates** - Use Supabase Realtime for live results
6. **Advanced Filtering** - Filter by book, testament, semantic domain
7. **Export Results** - Export search results for research

## **TROUBLESHOOTING**

### **"Supabase is not configured" Error**

- Check environment variables are set
- Verify Supabase project is active
- Check network connectivity

### **"No embedding service configured" Error**

- Set `MISTRAL_API_KEY` in environment variables
- Or implement alternative embedding service (DeepSeek, local model, etc.)

### **Slow Search Performance**

- Ensure vector indexes are created
- Consider increasing `lists` parameter in index creation
- Use `similarityThreshold` to filter results early
- Limit `maxResults` for faster responses

### **Empty Results**

- Check that data has been ingested into tables
- Verify embeddings have been generated
- Lower `similarityThreshold` (try 0.5 instead of 0.7)
- Check Supabase logs for RPC function errors

## **NEXT STEPS**

1. ✅ Migration file created
2. ✅ Service implemented
3. ✅ UI component built
4. ⏳ Run migration in Supabase
5. ⏳ Ingest biblical language data
6. ⏳ Generate embeddings for passages/words
7. ⏳ Test semantic search
8. ⏳ Deploy and monitor

**Ready to go absolutely farken nuts!** 🚀🦆

