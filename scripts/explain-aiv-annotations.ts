/**
 * Why did a stored annotation fire? Reproduce one row's extraction offline.
 *
 * The class audit for the repair needs to separate a verifier defect from a
 * model error, and the annotation note alone cannot do that: it names a claim
 * class and an oracle verdict but not the span that produced it. This reads a
 * stored row, rebuilds the oracle the verifier would have used, and prints every
 * claim the extractor produces with its span and the raw quote analysis.
 *
 * Usage: node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *          scripts/explain-aiv-annotations.ts "John 8:51" "Hebrews 9:6"
 */
import { createClient } from '@supabase/supabase-js'

import { extractAivClaims } from '../lib/verification/extract'
import { analyseQuote } from '../lib/verification/quote'
import type { NormalizedAivPayload } from '../lib/verification/types'

import { normalizeGreek } from '../scripts/lib/scripture-normalize'

const fold = (value: string): string => normalizeGreek(value)

async function main(): Promise<void> {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Supabase credentials missing')
  const client = createClient(url, key, { auth: { persistSession: false } })

  for (const reference of process.argv.slice(2)) {
    const { data, error } = await client
      .from('cached_translations')
      .select('reference,insights,word_studies,metadata')
      .eq('reference', reference)
      .eq('ui_language', 'en')
      .eq('source_language', 'greek')
      .limit(1)
    if (error) throw new Error(error.message)
    const row = data?.[0]
    if (!row) {
      console.log(`${reference}: no row`)
      continue
    }
    const { data: occurrences } = await client
      .from('greek_occurrences')
      .select('form,greek_word_id,position')
      .eq('passage', reference)
      .order('position')
    const wordIds = [...new Set((occurrences ?? []).map((entry) => entry.greek_word_id).filter(Boolean))]
    const { data: words } = wordIds.length
      ? await client.from('greek_words').select('lemma').in('id', wordIds)
      : { data: [] }
    const verseForms = [
      ...new Set([
        ...(occurrences ?? []).map((entry) => fold(entry.form as string)),
        ...(words ?? []).map((entry) => fold(entry.lemma as string)),
      ]),
    ].filter(Boolean)
    const verseTokens = (occurrences ?? []).map((entry) => fold(entry.form as string))

    const payload: NormalizedAivPayload = {
      translation: '',
      insights: (row.insights as string[]) ?? [],
      wordStudies: ((row.word_studies as Array<Record<string, unknown>>) ?? []).map((study) => ({
        ...study,
        word: String(study.word ?? ''),
      })),
    }
    const { claims } = extractAivClaims(payload, {
      reference,
      language: 'greek',
      verseForms,
      promptLexicalLimit: 12,
    })
    console.log(`\n### ${reference}`)
    const report = row.metadata?.verification as
      | { annotations?: Array<{ field?: string; class?: string; note?: string; historical?: boolean }> }
      | undefined
    for (const annotation of report?.annotations ?? []) {
      console.log(`  stored: [${annotation.class}] ${annotation.field} :: ${annotation.note}${annotation.historical ? ' (historical)' : ''}`)
    }
    for (const claim of claims) {
      if (claim.kind === 'quote') {
        const analysis = analyseQuote(claim.quote, 'greek', verseTokens)
        console.log(
          `  quote ${claim.field} ref=${claim.ref} framed=${!!claim.framed} :: ${JSON.stringify(claim.quote)} ` +
            `=> ${analysis.status} dropped=[${analysis.dropped.join(' ')}] missing=[${analysis.missing.join(' ')}]`,
        )
      } else if (claim.kind === 'lexical') {
        console.log(`  lexical ${claim.field} verse=${claim.verse} :: ${JSON.stringify(claim.form)}`)
      }
    }
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
})
