/**
 * Apply `docs/sql/2026-12-06-reclassify-fulfillment-cross-references.sql`.
 *
 * That file is the reviewed proposal; this is the same steps expressed through
 * PostgREST, because there is no psql or DDL channel in this environment
 * (`POSTGRES_URL` and `POSTGRES_URL_NON_POOLING` both fail with 28P01, and no
 * Supabase MCP is mounted). The steps are row-level DML only, so the service
 * role is sufficient.
 *
 * The invariant it enforces: a row may be `connection_type = 'fulfillment'`
 * only when a person curated it. The AI generator wrote six such rows on
 * 2026-12-06 from shared imagery — "The LORD is my shepherd" stored as the
 * fulfilment of John 10:11, 10:14, Hebrews 13:20, 1 Peter 2:25 and
 * Revelation 7:17. Each is either reclassified in place or retired where a
 * correctly typed `thematic` row already carries the same connection.
 *
 *   npx tsx scripts/apply-fulfillment-reclassification.ts            # dry run
 *   npx tsx scripts/apply-fulfillment-reclassification.ts --apply    # write
 *
 * Idempotent: a second `--apply` finds nothing to do and reports it.
 */
import { config } from 'dotenv'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

config({ path: '.env.local' })

const APPLY = process.argv.includes('--apply')

interface Row {
  id: string
  source_reference: string
  target_reference: string
  connection_type: string
  source: string
  target_text: string | null
}

function client(): SupabaseClient {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

async function exactCount(
  db: SupabaseClient,
  build: (q: any) => any,
): Promise<number> {
  const { count, error } = await build(
    db.from('cross_references').select('*', { count: 'exact', head: true }),
  )
  if (error) throw new Error(error.message)
  return count ?? 0
}

async function main(): Promise<void> {
  const db = client()
  const total = () => exactCount(db, (q) => q)
  const fulfilment = () =>
    exactCount(db, (q) => q.eq('connection_type', 'fulfillment'))
  const generatedFulfilment = () =>
    exactCount(db, (q) =>
      q.eq('connection_type', 'fulfillment').eq('source', 'api_generated'),
    )

  const before = { total: await total(), fulfilment: await fulfilment() }
  console.log(`before: ${before.total} rows, ${before.fulfilment} 'fulfillment'`)

  if (before.fulfilment === 0) {
    console.log('nothing to do: no fulfilment rows remain; the invariant holds.')
    return
  }

  // Only rows the generator wrote are suspect. A curated fulfilment row is the
  // one thing the type is reserved for, so it is left alone.
  const { data, error } = await db
    .from('cross_references')
    .select('id,source_reference,target_reference,connection_type,source,target_text')
    .eq('connection_type', 'fulfillment')
    .eq('source', 'api_generated')
  if (error) throw new Error(error.message)
  const mistyped = (data ?? []) as Row[]
  console.log(`mistyped generated rows: ${mistyped.length}`)
  if (mistyped.length === 0) {
    console.log('nothing to do: every remaining fulfilment row is curated.')
    return
  }

  let reclassified = 0
  let retired = 0
  let textsCopied = 0

  for (const row of mistyped) {
    const pair = `${row.source_reference} -> ${row.target_reference}`

    // The unique key is (source_reference, target_reference, connection_type),
    // so an UPDATE onto an existing `thematic` row would collide. Where such a
    // row exists the connection is already carried; this row is a duplicate.
    const { data: twinData, error: twinError } = await db
      .from('cross_references')
      .select('id,source,target_text')
      .eq('source_reference', row.source_reference)
      .eq('target_reference', row.target_reference)
      .eq('connection_type', 'thematic')
      .limit(5)
    if (twinError) throw new Error(twinError.message)
    const twin = (twinData ?? [])[0] as
      | { id: string; source: string; target_text: string | null }
      | undefined

    if (twin) {
      // OpenBible stores references without text; keep the generated rendering
      // on the surviving row so no readable prose is lost with the duplicate.
      if (!twin.target_text && row.target_text) {
        console.log(`  copy text   ${pair} -> thematic row ${twin.id.slice(0, 8)}`)
        textsCopied++
        if (APPLY) {
          const { error: copyError } = await db
            .from('cross_references')
            .update({ target_text: row.target_text, updated_at: new Date().toISOString() })
            .eq('id', twin.id)
            .is('target_text', null)
          if (copyError) throw new Error(`copy text: ${copyError.message}`)
        }
      }
      console.log(`  retire      ${pair} (a thematic row already carries it)`)
      retired++
      if (APPLY) {
        const { error: deleteError } = await db
          .from('cross_references')
          .delete()
          .eq('id', row.id)
          .eq('connection_type', 'fulfillment')
          .eq('source', 'api_generated')
        if (deleteError) throw new Error(`retire: ${deleteError.message}`)
      }
      continue
    }

    console.log(`  reclassify  ${pair} -> thematic (no thematic row exists)`)
    reclassified++
    if (APPLY) {
      const { error: updateError } = await db
        .from('cross_references')
        .update({ connection_type: 'thematic', updated_at: new Date().toISOString() })
        .eq('id', row.id)
        .eq('connection_type', 'fulfillment')
        .eq('source', 'api_generated')
      if (updateError) throw new Error(`reclassify: ${updateError.message}`)
    }
  }

  const after = APPLY
    ? { total: await total(), fulfilment: await fulfilment() }
    : { total: before.total, fulfilment: before.fulfilment }

  console.log(
    `\n${APPLY ? 'applied' : 'dry run'}: ${reclassified} reclassified, ${retired} retired, ${textsCopied} text(s) copied`,
  )
  if (APPLY) {
    console.log(`after: ${after.total} rows, ${after.fulfilment} 'fulfillment'`)
    const remaining = await generatedFulfilment()
    if (remaining !== 0) {
      throw new Error(
        `${remaining} generated fulfilment row(s) remain; the invariant does not hold.`,
      )
    }
    console.log('invariant holds: no generated row is typed fulfillment.')
  } else {
    console.log('re-run with --apply to write.')
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
