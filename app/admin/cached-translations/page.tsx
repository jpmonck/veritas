import { createServerSupabaseClient } from '@/lib/supabase/server'
import { formatDistanceToNow } from 'date-fns'
import Link from 'next/link'

function formatTimestamp(value?: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return `${formatDistanceToNow(date, { addSuffix: true })}`
}

export default async function CachedTranslationsAdminPage() {
  const supabase = await createServerSupabaseClient()

  if (!supabase) {
    return (
      <main className="min-h-screen bg-background py-12 px-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <h1 className="text-3xl font-serif text-accent">Cached Translations</h1>
          <p className="text-muted-foreground">
            Supabase is not configured. Configure credentials to inspect cached translations.
          </p>
        </div>
      </main>
    )
  }

  const { data, error } = await supabase
    .from('cached_translations')
    .select(
      `id, reference, source_language, ui_language, translation_style, generation_mode, usage_count,
       last_accessed, created_at, updated_at, confidence, metadata`
    )
    .order('last_accessed', { ascending: false })
    .limit(200)

  if (error) {
    return (
      <main className="min-h-screen bg-background py-12 px-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <h1 className="text-3xl font-serif text-accent">Cached Translations</h1>
          <p className="text-red-600">Failed to load cached translations: {error.message}</p>
        </div>
      </main>
    )
  }

  const rows = data ?? []

  return (
    <main className="min-h-screen bg-background py-12 px-6">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-serif font-light text-accent mb-2">Cached Translations</h1>
          <p className="text-muted-foreground max-w-3xl">
            Read-only view of the translation cache. Use this page to monitor fallback responses and high-traffic passages.
            Run <code className="px-1 py-0.5 bg-muted rounded">npm run seed:hot-passages</code> to pre-warm popular verses.
          </p>
        </div>

        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <table className="min-w-full text-sm">
            <thead className="bg-muted/60 text-muted-foreground uppercase text-xs tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Passage</th>
                <th className="px-4 py-3 text-left">Languages</th>
                <th className="px-4 py-3 text-left">Style / Mode</th>
                <th className="px-4 py-3 text-left">Usage</th>
                <th className="px-4 py-3 text-left">Confidence</th>
                <th className="px-4 py-3 text-left">Last Accessed</th>
                <th className="px-4 py-3 text-left">Fallback?</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">
                    Cache is empty. Trigger a translation to populate this table.
                  </td>
                </tr>
              )}
              {rows.map((row) => {
                const metadata = (row.metadata as Record<string, any>) || {}
                const fallback = metadata.fallback ? 'Yes' : 'No'
                const confidenceDisplay =
                  typeof row.confidence === 'number' ? `${Math.round(row.confidence * 100)}%` : '—'

                return (
                  <tr key={row.id} className="border-t border-border/60">
                    <td className="px-4 py-3 font-medium text-accent-foreground">
                      {row.reference}
                      <div className="text-xs text-muted-foreground">
                        Cached {formatTimestamp(row.created_at)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{row.source_language.toUpperCase()}</div>
                      <div className="text-xs text-muted-foreground">UI: {row.ui_language.toUpperCase()}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium capitalize">{row.translation_style}</div>
                      <div className="text-xs text-muted-foreground">Mode: {row.generation_mode}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{row.usage_count ?? 0}</div>
                      <div className="text-xs text-muted-foreground">
                        Updated {formatTimestamp(row.updated_at)}
                      </div>
                    </td>
                    <td className="px-4 py-3">{confidenceDisplay}</td>
                    <td className="px-4 py-3">{formatTimestamp(row.last_accessed)}</td>
                    <td className="px-4 py-3">{fallback}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="text-sm text-muted-foreground">
          Looking to refresh or purge entries? Use Supabase SQL or add a dedicated admin mutation endpoint for stricter control.
          <br />
          Need quick access to a passage? <Link href="/word/read" className="text-accent underline">Open the AIV reader</Link> and the result will appear here immediately.
        </div>
      </div>
    </main>
  )
}

