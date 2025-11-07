# Quick Test - Verify DeepSeek Setup

## ✅ What's Configured

1. **Orchestrator Agent** (`lib/agents/orchestrator.ts`)
   - Uses `createDeepSeek` from `@ai-sdk/deepseek`
   - Reads `process.env.DEEPSEEK_API_KEY`
   - Model: `deepseek-chat`

2. **Environment Variable**
   - You've set `DEEPSEEK_API_KEY` in `.env.local` ✅

## 🧪 Test Your Setup

### 1. Verify Environment Variable

\`\`\`bash
# In your terminal (from project root)
cat .env.local | grep DEEPSEEK
\`\`\`

Should show: `DEEPSEEK_API_KEY=sk-...`

### 2. Start Dev Server

\`\`\`bash
npm run dev
\`\`\`

### 3. Test in Browser

1. Go to `http://localhost:3000`
2. Type "John 1:14" in the search bar
3. Click Search
4. Should see search results page with AI response

### 4. Test API Directly

\`\`\`bash
curl -X POST http://localhost:3000/api/research \
  -H "Content-Type: application/json" \
  -d '{"query": "What does John 1:14 mean?"}'
\`\`\`

Should return JSON with `success: true` and a `response` field with DeepSeek's answer.

## 🔍 Verify It's Using DeepSeek

Check the console logs when you make a request - you should see:
- No errors about missing API keys
- Successful API calls
- Response from DeepSeek

If you see errors about API keys:
1. Make sure `.env.local` exists in project root
2. Check the key starts with `sk-`
3. Restart the dev server (env vars load on startup)

## ✅ Expected Behavior

- Search queries work
- AI responses are relevant and theological
- Word clicks work (lexical analysis)
- No OpenAI-related errors

## 🐛 Troubleshooting

**Error: "API key not found"**
- Restart dev server
- Check `.env.local` is in root directory
- Verify key format: `DEEPSEEK_API_KEY=sk-...`

**Error: "Invalid API key"**
- Verify key is valid at https://platform.deepseek.com
- Check for extra spaces in `.env.local`
- Ensure key isn't expired

**Slow responses**
- DeepSeek can take a few seconds
- This is normal for complex queries
- Consider adding loading states (already added in UI)

## 🎉 Success Indicators

✅ Search returns theological insights  
✅ Word clicks show lexical data  
✅ No console errors  
✅ Fast responses (usually 1-3 seconds)  

**You're ready to go! 🚀**
