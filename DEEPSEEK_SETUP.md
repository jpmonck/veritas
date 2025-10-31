# DeepSeek Setup Guide

## Why DeepSeek?

✅ **Excellent for theological analysis** - DeepSeek performs very well on analytical tasks  
✅ **Very affordable** - $0.14 per 1M tokens (10x cheaper than GPT-4o-mini)  
✅ **OpenAI-compatible** - Easy integration with AI SDK  
✅ **Long context** - Can process entire chapters for comprehensive analysis  

## Installation

DeepSeek is already installed! Package: `@ai-sdk/deepseek`

## Configuration

### 1. Get API Key

1. Go to https://platform.deepseek.com
2. Sign up / Login
3. Navigate to API Keys
4. Create a new key

### 2. Set Environment Variable

Create or update `.env.local`:

\`\`\`bash
DEEPSEEK_API_KEY=sk-your-deepseek-api-key-here
\`\`\`

### 3. Verify in Code

The orchestrator agent is already configured:

\`\`\`typescript
// lib/agents/orchestrator.ts
import { createDeepSeek } from '@ai-sdk/deepseek';

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY || '',
});

// Used in agent
model: deepseek('deepseek-chat')
\`\`\`

## Available Models

- `deepseek-chat` - General purpose chat model (recommended)
- `deepseek-coder` - Optimized for code (if you add code features later)

## Cost Estimate

**DeepSeek Pricing:**
- Input: $0.14 per 1M tokens
- Output: $0.56 per 1M tokens

**Typical Research Query:**
- ~500 tokens input (query + context)
- ~1000 tokens output (response)
- **Cost: ~$0.0006 per query**

Compare to GPT-4o-mini: ~$0.006 per query (10x more expensive!)

## Testing

Test your setup:

\`\`\`bash
# Make sure .env.local has DEEPSEEK_API_KEY
npm run dev

# In browser: http://localhost:3000
# Search for "John 1:14"
# Should see DeepSeek-generated response
\`\`\`

## Troubleshooting

### "API key not found"
- Check `.env.local` exists
- Verify `DEEPSEEK_API_KEY` is set
- Restart dev server after adding env var

### "Model not available"
- Ensure you're using `deepseek-chat`
- Check API key is valid
- Verify account has credits

### Rate Limits
- DeepSeek has generous rate limits
- If you hit limits, the response will indicate this
- Consider caching frequent queries

## Next Steps

Once DeepSeek is working:
1. ✅ Test basic search queries
2. Add DeepSeek exegesis service (see `DEEPSEEK_EXEGESIS_GUIDE.md`)
3. Implement word study analysis
4. Add comprehensive theological analysis

**You're all set with DeepSeek! 🚀**
