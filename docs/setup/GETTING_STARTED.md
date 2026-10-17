# Getting Started - Veritas ex omnia

The project is open source under the [MIT license](../../LICENSE), for the glory of God. Start with the [README](../../README.md) if you are new to the repository. The notes below are an early setup log.

## What We Just Built!

✅ **Type-safe schemas** - Full Zod validation  
✅ **Mastra orchestrator agent** - Coordinates research  
✅ **API routes** - `/api/research` and `/api/research/lexical`  
✅ **Hero search** - Now functional!  
✅ **Word clicks** - Interactive lexical analysis  
✅ **Search page** - Results display  

---

## Quick Start

### 1. Install Dependencies

\`\`\`bash
# If you haven't already installed Mastra
npm install @mastra/core

# For DeepSeek (our primary AI provider)
npm install @ai-sdk/deepseek

# Optional: For theologian agents (better character work)
npm install @ai-sdk/anthropic
\`\`\`

### 2. Set Up Environment Variables

Create `.env.local`:

\`\`\`bash
DEEPSEEK_API_KEY=your_deepseek_api_key_here
\`\`\`

Get your key from: https://platform.deepseek.com/api_keys

DeepSeek is:
- ✅ Excellent for theological analysis
- ✅ Very affordable ($0.14 per 1M tokens)
- ✅ OpenAI-compatible API

### 3. Run the Development Server

\`\`\`bash
npm run dev
\`\`\`

### 4. Test It Out!

1. Go to `http://localhost:3000`
2. Type "John 1:14" in the search bar
3. Click Search
4. On the results page, click the word "Word" in the text
5. Watch the lexical data appear in the right panel! 🎉

---

## What Works Now

### ✅ Hero Search
- Type any query (verse, theological question, word)
- Navigate to search results page
- AI agent processes query

### ✅ Word Click Analysis
- Click any highlighted word in John 1:14
- See original language data
- View Strong's numbers
- Read definitions

### ✅ API Endpoints
- `POST /api/research` - Main research query
- `POST /api/research/lexical` - Word analysis

---

## Next Steps

### Immediate Enhancements

1. **Expand Verse Coverage**
   - Currently shows John 1:14 (hardcoded)
   - Make it dynamic based on search query
   - Fetch any verse from API

2. **Add More Words**
   - Currently "Word", "flesh", "life", "truth" work
   - Add more words dynamically
   - Parse verse to identify clickable words

3. **Enhance Lexical Data**
   - Currently mock data for some words
   - Integrate real Strong's concordance
   - Add more original language features

### Medium Term

4. **Add DeepSeek Exegesis**
   - Follow `DEEPSEEK_EXEGESIS_GUIDE.md`
   - Add comprehensive exegesis panel
   - Cost: ~$0.02 per analysis

5. **Historical Agent**
   - Timeline of doctrine development
   - Church Father quotes
   - Historical context

6. **Cross-References**
   - Expand beyond hardcoded examples
   - Use proper cross-reference database
   - Show connection types

---

## Architecture Overview

\`\`\`
User Types Query
     ↓
Hero Section (React)
     ↓
Search Page (/search?q=...)
     ↓
API Route (/api/research)
     ↓
Orchestrator Agent (Mastra)
     ├─→ Gets verse from Bible API (free)
     ├─→ Finds cross-references
     └─→ Processes query with AI
     ↓
Results Displayed

User Clicks Word
     ↓
Lexical API (/api/research/lexical)
     ↓
Bible Data Service
     └─→ Returns word analysis
     ↓
Displayed in Right Panel
\`\`\`

---

## File Structure

\`\`\`
lib/
  schemas/
    theological.ts          ✅ Type-safe schemas
  services/
    bible-data-service.ts  ✅ Free API integration
  agents/
    index.ts              ✅ Mastra setup
    orchestrator.ts       ✅ Main research agent

app/
  api/
    research/
      route.ts            ✅ Main search endpoint
      lexical/
        route.ts         ✅ Word analysis endpoint
  search/
    page.tsx             ✅ Results page

components/
  hero-section.tsx        ✅ Now functional!
  interactive-results-panel.tsx  ✅ Word clicks work!
\`\`\`

---

## Testing Your Setup

### Test Search
\`\`\`bash
curl -X POST http://localhost:3000/api/research \
  -H "Content-Type: application/json" \
  -d '{"query": "John 1:14"}'
\`\`\`

**Note**: Make sure `DEEPSEEK_API_KEY` is set in `.env.local` first!

### Test Lexical
\`\`\`bash
curl -X POST http://localhost:3000/api/research/lexical \
  -H "Content-Type: application/json" \
  -d '{"word": "Word", "verse": "John 1:14"}'
\`\`\`

---

## Troubleshooting

### "DeepSeek API key not found"
- Make sure `.env.local` exists
- Check `DEEPSEEK_API_KEY` is set
- Restart dev server after adding env vars
- Get your key from: https://platform.deepseek.com/api_keys

### "Failed to fetch verse"
- Check internet connection
- Bible API may be temporarily down
- Check browser console for errors

### Word clicks not working
- Open browser console (F12)
- Check for errors
- Verify API endpoint is working

---

## Cost Estimate

**Per Search Query:**
- Bible API: $0 (free)
- DeepSeek Chat: ~$0.000014-0.0001 (very affordable!)
- **Total: ~$0.0001 per search**

**DeepSeek is ~10x cheaper than GPT-4o-mini and excellent for analysis!**

**Very affordable for testing!**

---

## What's Next?

Check out:
- `AGENT_ARCHITECTURE.md` - All agents planned
- `DEEPSEEK_EXEGESIS_GUIDE.md` - Add AI exegesis
- `AMBITIOUS_FEATURES.md` - Wild ideas!
- `EXEGETICAL_IMPLEMENTATION.md` - Deep dive guide

**You're now ready to build! 🚀**
