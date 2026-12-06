/**
 * Report cross-reference rows whose `connection_type` the generator is no
 * longer allowed to produce.
 *
 * The generator emits only `direct-quote`, `allusion`, `thematic` and
 * `parallel` (see `GENERATED_CONNECTION_TYPES` in
 * `lib/services/bible-data-service.ts`). `fulfillment` is reserved for curated
 * rows, so every `source = 'api_generated'` fulfilment row is mistyped by
 * definition. This is a read-only check: it counts, lists and explains, and it
 * prints the reclassification statements without running them.
 *
 * Counting rule: PostgREST caps a response at 1,000 rows, so a `.select()` that
 * returns rows is never a census. Every count here uses `{ count: 'exact',
 * head: true }`, and row listings page explicitly.
 *
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/check-mistyped-cross-references.ts
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/check-mistyped-cross-references.ts --print-sql
 *
 * Exit code 1 means at least one mistyped row exists; 0 means none. That makes
 * it usable as a check in a loop.
 */
import { readFileSync } from 'node:fs'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const SCHEMA_CONNECTION_TYPES = [
  'direct-quote',
  'allusion',
  'thematic',
  'parallel',
  'fulfillment',
] as const

interface CrossReferenceRow {
  id: string
  source_reference: string
  target_reference: string
  connection_type: string
  strength: string
  source: string
  verified: boolean | null
  notes: string | null
  created_at: string | null
}

function loadEnv(): void {
  try {
    for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split('\n')) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
      if (!match || process.env[match[1]!]) continue
      process.env[match[1]!] = match[2]!.replace(/^['"]|['"]$/g, '')
    }
  } catch {
    // --env-file already provided them, or there is no local file.
  }
}

function connect(): SupabaseClient {
  loadEnv()
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required')
  }
  return createClient(url, key, { auth: { persistSession: false } })
}

/** The only honest count: `head: true` returns no rows and an exact total. */
async function exactCount(client: SupabaseClient, filter?: (query: any) => any): Promise<number> {
  let query = client.from('cross_references').select('id', { count: 'exact', head: true })
  if (filter) query = filter(query)
  const { count, error } = await query
  if (error) throw new Error(`Count failed: ${error.message}`)
  return count ?? 0
}

/** Page through a filtered listing. Never trust one `.select()` without this. */
async function listRows(
  client: SupabaseClient,
  filter: (query: any) => any,
  columns = 'id,source_reference,target_reference,connection_type,strength,source,verified,notes,created_at',
): Promise<CrossReferenceRow[]> {
  const pageSize = 1000
  const rows: CrossReferenceRow[] = []
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await filter(
      client.from('cross_references').select(columns).range(offset, offset + pageSize - 1),
    )
    if (error) throw new Error(`Listing failed: ${error.message}`)
    rows.push(...((data ?? []) as unknown as CrossReferenceRow[]))
    if ((data ?? []).length < pageSize) break
  }
  return rows
}

async function main(): Promise<void> {
  const printSql = process.argv.includes('--print-sql')
  const client = connect()

  const total = await exactCount(client)
  const byType = new Map<string, number>()
  for (const type of SCHEMA_CONNECTION_TYPES) {
    byType.set(type, await exactCount(client, (q) => q.eq('connection_type', type)))
  }

  const generatedFulfillment = await listRows(client, (q) =>
    q.eq('connection_type', 'fulfillment').eq('source', 'api_generated'),
  )
  const otherFulfillment = await listRows(client, (q) =>
    q.eq('connection_type', 'fulfillment').neq('source', 'api_generated'),
  )

  // A connection_type the schema does not name is mistyped even if it was
  // written by a human; the enum is what the reader and the client parse.
  const known = SCHEMA_CONNECTION_TYPES.join(',')
  const unknownType = await exactCount(client, (q) => q.not('connection_type', 'in', `(${known})`))

  // For each generated fulfilment row, is there already a thematic row for the
  // same (source, target)? If so, `UPDATE ... SET connection_type='thematic'`
  // would violate UNIQUE(source_reference,target_reference,connection_type),
  // and the correct row already exists.
  const collisions: Array<{ row: CrossReferenceRow; counterpart: CrossReferenceRow | null }> = []
  for (const row of generatedFulfillment) {
    const { data, error } = await client
      .from('cross_references')
      .select(
        'id,source_reference,target_reference,connection_type,strength,source,verified,notes,created_at',
      )
      .eq('source_reference', row.source_reference)
      .eq('target_reference', row.target_reference)
      .eq('connection_type', 'thematic')
      .limit(5)
    if (error) throw new Error(`Counterpart lookup failed: ${error.message}`)
    collisions.push({
      row,
      counterpart: ((data ?? [])[0] as unknown as CrossReferenceRow | undefined) ?? null,
    })
  }

  console.log('cross_references — connection_type census (exact counts)')
  console.log(`  total rows            ${total}`)
  for (const [type, count] of byType) console.log(`  ${type.padEnd(21)} ${count}`)
  console.log(`  unknown to the schema ${unknownType}`)
  console.log('')
  console.log('mistyped fulfilment rows')
  console.log(`  generated (mistyped)  ${generatedFulfillment.length}`)
  console.log(`  not generated         ${otherFulfillment.length} (curated/other; allowed to use the type)`)
  console.log('')

  for (const { row, counterpart } of collisions) {
    const verdict = counterpart
      ? `duplicate of a thematic row (${counterpart.source}); an UPDATE would collide`
      : 'no thematic counterpart; can be reclassified in place'
    console.log(`  ${row.id}  ${row.source_reference} -> ${row.target_reference}  [${verdict}]`)
  }

  if (otherFulfillment.length > 0) {
    console.log('')
    console.log('  non-generated fulfillment rows (reserved type):')
    for (const row of otherFulfillment) {
      console.log(`    ${row.id}  ${row.source_reference} -> ${row.target_reference}  (${row.source})`)
    }
  }

  if (printSql && generatedFulfillment.length > 0) {
    console.log('')
    console.log('-- Proposal only: not applied. Owner approval required.')
    console.log('begin;')
    const inPlace = collisions.filter(({ counterpart }) => !counterpart)
    const colliding = collisions.filter(({ counterpart }) => counterpart)
    if (inPlace.length > 0) {
      console.log('')
      console.log('-- Reclassify in place: no thematic row exists for the pair.')
      console.log('update cross_references')
      console.log("set connection_type = 'thematic', updated_at = now()")
      console.log(
        `where id in (${inPlace.map(({ row }) => `'${row.id}'`).join(', ')});`,
      )
    }
    if (colliding.length > 0) {
      console.log('')
      console.log('-- The rest already have a thematic row for the same pair. Their')
      console.log('-- UPDATE would collide, and the correct row already carries the')
      console.log('-- connection. Preserve the generated target text, then remove')
      console.log('-- the mistyped duplicate.')
      for (const { row } of colliding) {
        console.log(
          `update cross_references t set target_text = coalesce(t.target_text, (select target_text from cross_references f where f.id = '${row.id}')) where t.source_reference = '${row.source_reference.replace(/'/g, "''")}' and t.target_reference = '${row.target_reference.replace(/'/g, "''")}' and t.connection_type = 'thematic';`,
        )
      }
      console.log(
        `delete from cross_references where id in (${colliding.map(({ row }) => `'${row.id}'`).join(', ')});`,
      )
    }
    console.log('commit;')
  }

  const mistyped = generatedFulfillment.length
  console.log('')
  console.log(`mistyped rows: ${mistyped}`)
  process.exitCode = mistyped > 0 ? 1 : 0
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 2
})
