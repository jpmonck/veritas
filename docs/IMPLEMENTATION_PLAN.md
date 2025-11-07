# Implementation Plan for Placeholder Features

## ✅ Completed

1. **Mistral Embeddings** - Already implemented in `app/api/generate-embedding/route.ts`
2. **Transliteration** - Already implemented in `app/api/translation/ai/route.ts` using:
   - `greek-transliteration`
   - `hebrew-transliteration`
   - `transliteration` (general fallback)

## 🚧 In Progress

### 3. Cross-References Database Storage
**Status**: Database migration created
**Files**: 
- `supabase/migrations/20250107000000_cross_references.sql` ✅ Created
- `lib/services/bible-data-service.ts` - Needs update to save cross-refs

**Next Steps**:
- Update `BibleDataService.getCrossReferences()` to:
  1. Check database first for existing cross-references
  2. If not found, fetch from API
  3. Save all fetched cross-references to database
  4. Return cached + new results

### 4. Historical Theology Database
**Status**: Database migration created
**Files**:
- `supabase/migrations/20250107000001_historical_theology_texts.sql` ✅ Created
- `lib/agents/historical-agent.ts` - Needs update to query database

**Next Steps**:
- Create script to import CCEL texts: `scripts/import-ccel-texts.ts`
- Update historical agent tools to:
  1. Query `historical_texts` table first
  2. Search by passage reference, author, topic
  3. Fall back to AI generation if no database results

### 5. Thematic Connections (Systematic Agent)
**Status**: Database migration created
**Files**:
- `supabase/migrations/20250107000002_thematic_connections.sql` ✅ Created
- `lib/agents/systematic-agent.ts` - Needs update to generate and save

**Next Steps**:
- Update systematic agent to:
  1. Query database for existing connections
  2. Use AI to generate new connections when needed
  3. Save generated connections to database
  4. Use existing word data from Supabase when available

### 6. Word-Based Cross-References
**Status**: Waiting for more data (30% complete)
**Note**: This will be implemented when more lexicon data is available

### 7. ElevenLabs Voice Integration
**Status**: Planning phase
**Files to Create**:
- `lib/services/elevenlabs-service.ts` - New service
- Update content generators (podcast, devotional) with voice toggle

**Next Steps**:
- Create ElevenLabs service wrapper
- Add voice settings to user preferences
- Integrate into podcast generator first
- Then expand to devotional audio, sermon audio, etc.

## 📋 Database Schema Summary

### New Tables Created:
1. **cross_references** - Stores verse-to-verse connections
2. **historical_texts** - Stores full CCEL texts with full-text search
3. **thematic_connections** - Stores AI-generated thematic links

All tables include:
- Proper indexes for performance
- RLS policies (public read, authenticated write)
- Auto-updating timestamps

## 🔄 Implementation Order

1. ✅ Create database migrations (DONE)
2. 🔄 Update BibleDataService to save cross-refs
3. 🔄 Update systematic agent to save thematic connections
4. 🔄 Create CCEL import script
5. 🔄 Update historical agent to query database
6. ⏳ ElevenLabs integration (wait for API key)
7. ⏳ Word-based cross-refs (wait for more data)

