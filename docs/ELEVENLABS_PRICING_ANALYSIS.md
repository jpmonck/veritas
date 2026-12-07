# ElevenLabs Pricing Analysis

> **Status (2026-12-07):** pricing research from 2025. The plan names and prices
> below were **not** re-verified against ElevenLabs' current pricing and are
> unverified, not facts about the vendor today. The "Implementation Notes"
> section was checked against the code and corrected: the service exists, caps a
> request at 4,500 characters (not 5,000), and caches audio in `audio_cache`.
> Usage tracking is still not implemented. Evidence:
> [`docs/audits/2026-12-07-status-document-audit.md`](audits/2026-12-07-status-document-audit.md).

## Plan Details

### Starter Plan ($5/month)
- **30,000 credits** = **~30 minutes of audio** per month
- Commercial license ✅
- Instant voice cloning ✅
- Dubbing Studio ✅

### Creator Plan ($22/month)
- **100,000 credits** = **~100 minutes of audio** per month
- Everything in Starter, plus:
- Professional Voice Cloning ✅
- Higher quality audio ✅

## Estimated Usage for Veritas

### Daily Devotionals
- **Length**: 2-5 minutes per devotional
- **Frequency**: Daily (30 days/month)
- **Monthly total**: 60-150 minutes
- **Starter plan**: ❌ **NOT ENOUGH** (30 min limit)
- **Creator plan**: ✅ Enough for low-medium usage

### Podcasts
- **Length**: 15-30 minutes per episode
- **Frequency**: Weekly (4 episodes/month)
- **Monthly total**: 60-120 minutes
- **Starter plan**: ❌ **NOT ENOUGH**
- **Creator plan**: ✅ Enough for weekly podcasts

### Sermons
- **Length**: 20-45 minutes per sermon
- **Frequency**: Weekly (4 sermons/month)
- **Monthly total**: 80-180 minutes
- **Starter plan**: ❌ **NOT ENOUGH**
- **Creator plan**: ⚠️ **MAYBE** (depends on length)

### Combined Usage (All Features)
- **Devotionals**: 60-150 min
- **Podcasts**: 60-120 min
- **Sermons**: 80-180 min
- **Total**: 200-450 minutes/month
- **Starter plan**: ❌ **NOT ENOUGH**
- **Creator plan**: ❌ **NOT ENOUGH** for full usage

## Recommendations

### Option 1: Start with Creator Plan ($22/month)
- ✅ Good for: Daily devotionals + occasional podcasts
- ✅ 100 minutes/month covers:
  - Daily devotionals (60-90 min)
  - 1-2 podcasts per month (30-60 min)
- ⚠️ May need to limit sermon audio generation

### Option 2: Use Voice Selectively (Starter Plan)
- ✅ Good for: Testing and limited features
- ✅ 30 minutes/month covers:
  - Daily devotionals only (if you limit to 1 min each)
  - OR 1-2 podcasts per month
- ❌ Can't do all features

### Option 3: Upgrade to Pro Plan (if needed)
- **Pro Plan**: $99/month = 500,000 credits = ~500 minutes
- ✅ Good for: Full usage across all features
- ✅ 500 minutes covers everything comfortably

## Cost Optimization Strategies

1. **Cache Audio**: Once generated, save audio files to avoid regenerating
2. **User-Initiated Only**: Only generate audio when user explicitly requests it
3. **Shorter Content**: Optimize devotionals/podcasts for shorter lengths
4. **Batch Processing**: Generate audio during off-peak times
5. **Hybrid Approach**: Text-only by default, audio as premium feature

## Recommendation

**Start with Creator Plan ($22/month)** for:
- ✅ Enough for daily devotionals + occasional podcasts
- ✅ Reasonable cost for testing
- ✅ Can upgrade to Pro if needed
- ✅ Can implement usage limits/caching

**Don't use Starter Plan** because:
- ❌ 30 minutes is too limiting
- ❌ Daily devotionals alone would exceed limit
- ❌ Can't properly test all features

## Implementation Notes (measured 2026-12-07)

`lib/services/elevenlabs-service.ts` exists, as does
`app/api/voice/generate/route.ts`. The service:

- caps a single request at **4,500** characters (`MAX_TTS_CHARACTERS`)
- caches generated audio in the `audio_cache` table, keyed by a content hash and
  a key version, with in-flight de-duplication
- tracks nothing per user — there is no usage or credit accounting

You can also add:
- User-level usage limits
- Audio file storage beyond the cache table
- Regeneration prevention (the content-hash cache already does this)

