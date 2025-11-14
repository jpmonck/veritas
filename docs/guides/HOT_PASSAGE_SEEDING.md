# Hot Passage Seeding & Scheduling

The **hot passage seeder** keeps the `cached_translations` table warm by pre-generating AIV translations for high-traffic passages (e.g., John 1:1, Genesis 1:1). This ensures the reader loads instantly for the most common verse requests.

## Components

| Piece | Location | Purpose |
|-------|----------|---------|
| Passage list | `lib/constants/hot-passages.ts` | Source-of-truth for pre-warmed references |
| Seeder service | `lib/services/hot-passage-seeder.ts` | Shared function that drives both CLI script and cron route |
| CLI script | `scripts/seed-hot-passages.ts` | Manually seed passages locally (`npm run seed:hot-passages`) |
| Admin cron route | `app/api/admin/hot-passages/seed/route.ts` | Secure endpoint used by scheduled jobs |
| Admin panel | `/admin/cached-translations` | View, purge, or regenerate cached translations |

## Manual Seeding (Local)

```bash
# From repository root
npm run seed:hot-passages
```

Environment overrides (`.env` or command line):

| Variable | Purpose | Example |
|----------|---------|---------|
| `SEED_AIV_API_URL` | Override the translation endpoint | `https://your-app/api/translation/ai` |
| `SEED_UI_LANGUAGES` | Comma-separated UI languages | `en,es,de` |
| `SEED_TRANSLATION_STYLES` | Comma-separated translation styles | `theological,literal` |
| `SEED_TRANSLATION_MODE` | `auto` or `lexicon` | `lexicon` |

## Scheduling in Production (Vercel Cron)

1. **Set secret**: add `ADMIN_CRON_SECRET` (or `HOT_PASSAGE_CRON_SECRET`) to your Vercel environment variables.
2. **Create cron job**: in `vercel.json` or the dashboard, add:

```jsonc
{
  "crons": [
    {
      "path": "/api/admin/hot-passages/seed",
      "schedule": "0 3 * * *",
      "headers": {
        "Authorization": "Bearer ${ADMIN_CRON_SECRET}"
      }
    }
  ]
}
```

- Adjust the schedule as needed (example above runs daily at 03:00 UTC).
- The route supports both `GET` and `POST`. Vercel cron will issue a `GET`.
- Optional query parameters:
  - `uiLanguages=en,es`
  - `translationStyles=theological,literal`

The endpoint responds with JSON summarizing successes/failures and revalidates the cached-translations admin page after each run.

## Monitoring & Maintenance

- **Admin UI** (`/admin/cached-translations`):
  - Purge stale entries or force regeneration using the per-row controls.
  - Helpful after modifying translation prompts or enrichment data.
- **Logs**: seeding runs log successes and failures via the shared logger.
- **Extend passage list**: update `lib/constants/hot-passages.ts` and redeploy.

With the cron job active, hot passages remain fresh without manual intervention. When significant translation logic changes, use the admin controls to regenerate immediately instead of waiting for the next schedule.*** End Patch

