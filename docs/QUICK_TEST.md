# Quick Test - Verify DeepSeek Setup

> **Status (2026-12-07):** a setup note from 2025-11-07, re-checked against the
> code. The orchestrator no longer calls `createDeepSeek`; it is a Mastra
> `defineAgent` whose `model` is the string `deepseek/deepseek-chat`. The
> individual research agents do still construct a DeepSeek client. The broken
> escaped code fences in the original file are fixed here. Evidence:
> [`docs/audits/2026-12-07-status-document-audit.md`](audits/2026-12-07-status-document-audit.md).

## ✅ What's Configured

1. **Orchestrator Agent** (`lib/agents/orchestrator.ts`)
   - Uses `defineAgent` from `@/agents/core`
   - `model: 'deepseek/deepseek-chat'`
   - Reads `DEEPSEEK_API_KEY` where a DeepSeek client is constructed

2. **Environment Variable**
   - `DEEPSEEK_API_KEY` is read from `.env.local`

## 🧪 Test Your Setup

### 1. Verify Environment Variable

```bash
# In your terminal (from project root)
rg DEEPSEEK .env.local
```

Should show: `DEEPSEEK_API_KEY=...`

### 2. Start Dev Server

```bash
npm run dev
```

### 3. Test in Browser

1. Go to `http://localhost:3000`
2. Type "John 1:14" in the search bar
3. Click Search
4. Should see the search results page

### 4. Test API Directly

```bash
curl -X POST http://localhost:3000/api/research \
  -H "Content-Type: application/json" \
  -d '{"query": "What does John 1:14 mean?"}'
```

The current research surface routes the conversational answer through
`app/api/chat`; `/api/research` still answers with its research payload. If a
provider key is absent, the route degrades rather than inventing an answer.

## 🔍 Verify It's Using DeepSeek

Check the server logs on a request. A missing key is reported by name; it is not
silently replaced with fabricated model output.

If you see errors about API keys:
1. Make sure `.env.local` exists in project root
2. Check the key is present and not blank
3. Restart the dev server (env vars load on startup)

## ✅ Expected Behavior

- Search queries work
- AI responses are relevant and theological when the key is configured
- Word clicks work (lexical analysis)
- No OpenAI-related errors

## 🐛 Troubleshooting

**Error: "API key not found"**
- Restart dev server
- Check `.env.local` is in the root directory
- Verify the key is set

**Error: "Invalid API key"**
- Verify the key at https://platform.deepseek.com
- Check for extra spaces in `.env.local`
- Ensure the key is not expired

**Slow responses**
- DeepSeek can take a few seconds
- This is normal for complex queries
- Loading states are in the UI

## 🎉 Success Indicators

✅ Search returns theological insights
✅ Word clicks show lexical data
✅ No console errors
✅ Responses usually arrive in 1-3 seconds

**You're ready to go! 🚀**
