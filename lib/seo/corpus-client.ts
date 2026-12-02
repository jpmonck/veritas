import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * One lazily created Supabase client for the SEO readers.
 *
 * `/sitemap.xml` and a lexicon page make several independent corpus reads in a
 * single render — `libraryCorpusRoutes`, `librarySectionRoutes`,
 * `lexiconBrowseRoutes`, `lexiconRoutes`, `lexiconFrequencyRoutes` and the
 * range pages — and each used to construct its own client. Nothing disposed
 * them, so a sitemap build made one connection per helper. They now share this
 * module's client, created on first use.
 *
 * The shape follows `corpusClient()` in `lib/services/study-context.ts`
 * (`32a4fcd`): `SUPABASE_URL` wins over `NEXT_PUBLIC_SUPABASE_URL`, the
 * service-role key wins over the anon key, creation is lazy so a test or script
 * that imports a helper without credentials still loads it, and a missing URL
 * or key returns `null` so every caller keeps its own early return. Unlike that
 * client this one disables session persistence explicitly, which is what the
 * four SEO helpers already did.
 *
 * Deliberately not shared with `lib/agents/*`: those tools await
 * `import('@supabase/supabase-js')` inside their execute function to keep the
 * client out of the Mastra bundle and read only `NEXT_PUBLIC_SUPABASE_URL`.
 * Folding them in would make the import static and change their URL
 * precedence, so they keep their own shape.
 */
let cachedCorpusClient: SupabaseClient | null = null

export function seoCorpusClient(): SupabaseClient | null {
  if (cachedCorpusClient) return cachedCorpusClient

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null

  try {
    cachedCorpusClient = createClient(url, key, { auth: { persistSession: false } })
  } catch (error) {
    console.warn('SEO: Supabase client could not be created:', error)
    return null
  }
  return cachedCorpusClient
}

/** Test-only: forget the cached client so a later call builds a fresh one. */
export function resetSeoCorpusClientForTests(): void {
  cachedCorpusClient = null
}
