import Link from 'next/link'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/security/admin-auth'
import { AdminDenied } from '@/components/admin/admin-denied'
import { TranslationCacheTable, CachedTranslationRow } from '@/components/admin/translation-cache-table'

export default async function CachedTranslationsAdminPage() {
  // Server-side authorization, checked before any cache row is read. Done here
  // as well as in app/admin/layout.tsx so this page stays gated even if the
  // layout is ever changed or bypassed. `requireAdmin` fails closed: with no
  // ADMIN_USER_IDS allowlist, every caller — signed in or not — is denied.
  const admin = await requireAdmin()
  if (!admin.ok) {
    return <AdminDenied />
  }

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

  const rows = (data ?? []) as CachedTranslationRow[]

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

        <TranslationCacheTable rows={rows} />

        <div className="text-sm text-muted-foreground">
          Use the controls above to purge stale entries or regenerate fresh translations with the latest enrichment data.
          <br />
          Need quick access to a passage? <Link href="/word/read" className="text-accent underline">Open the AIV reader</Link> and the result will appear here immediately.
        </div>
      </div>
    </main>
  )
}

