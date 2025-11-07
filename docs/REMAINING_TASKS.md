# Remaining Tasks

## ✅ Completed (Major Features)

1. ✅ **Mistral Embeddings** - Semantic search now functional
2. ✅ **Transliteration** - Greek/Hebrew/Aramaic transliteration working
3. ✅ **Cross-References Database** - Auto-saves all cross-references
4. ✅ **Systematic Agent** - Queries DB + generates + saves thematic connections
5. ✅ **Historical Agent** - Queries DB (ready for CCEL data)
6. ✅ **ElevenLabs Voice** - All generators have voice toggle + audio player

## 📋 Remaining Tasks

### High Priority

#### 1. **CCEL Import Script** 🔴
**Status**: Not started  
**Priority**: High (makes historical agent fully functional)  
**Location**: `scripts/import-ccel-texts.ts` (to be created)

**What it needs to do**:
- Fetch texts from CCEL (Christian Classics Ethereal Library)
- Parse and structure data (author, work, century, era, text)
- Insert into `historical_texts` table
- Handle multi-volume works
- Extract excerpts for previews
- Tag topics and passage references

**CCEL Sources**:
- Free public domain texts
- Available via API or web scraping
- Main theologians: Augustine, Aquinas, Calvin, Luther, etc.

**Estimated effort**: Medium (2-3 hours)

---

### Medium Priority

#### 2. **Audio Caching** 🟡
**Status**: Not started  
**Priority**: Medium (cost optimization)  
**Location**: `lib/services/elevenlabs-service.ts` + new table

**What it needs to do**:
- Store generated audio in Supabase Storage or database
- Hash content to detect duplicates
- Return cached audio if exists
- Save Creator plan credits

**Implementation**:
- Create `audio_cache` table with content hash
- Store audio files in Supabase Storage
- Check cache before generating

**Estimated effort**: Low (1-2 hours)

---

### Low Priority (Can Wait)

#### 3. **Bible SuperSearch Integration** 🟢
**Status**: Pending  
**Priority**: Low (current fallbacks work well)  
**Location**: `lib/services/bible-data-service.ts`

**Why Low Priority**:
- Current system has multiple fallbacks working
- Database + Unfolding Word + STEP Bible APIs work
- Only needed if all other sources fail

**Estimated effort**: Medium (1-2 hours)

---

#### 4. **Word-Based Cross-References** 🟢
**Status**: Waiting for more data  
**Priority**: Low (waiting for lexicon data to be 70%+ complete)  
**Location**: `lib/services/bible-data-service.ts`

**Why Waiting**:
- Currently only 30% of lexicon data complete
- Needs more word occurrences in database
- Will be more valuable with complete data

**Estimated effort**: Medium (2-3 hours, but wait for data)

---

## 🎯 Recommended Next Steps

1. **Create CCEL Import Script** (Highest value)
   - Makes historical agent fully functional
   - Populates database with rich theological content
   - Enables real historical theology research

2. **Add Audio Caching** (Cost optimization)
   - Saves Creator plan credits
   - Improves performance
   - Better user experience

3. **Wait on others** until:
   - More lexicon data is available (word-based cross-refs)
   - Current fallbacks prove insufficient (Bible SuperSearch)

---

## 📊 Current Status Summary

**Completed**: 6/8 major features (75%)  
**High Priority Pending**: 1 task (CCEL import)  
**Medium Priority**: 1 task (audio caching)  
**Low Priority**: 2 tasks (can wait)

**Overall**: System is highly functional! Main gap is CCEL data import for historical theology.

