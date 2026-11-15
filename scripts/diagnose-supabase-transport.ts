/**
 * Diagnose the Supabase REST transport, in ascending order of demand, and
 * report the underlying cause of any failure rather than the top-level
 * `TypeError: fetch failed`.
 *
 * Run:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/diagnose-supabase-transport.ts
 *
 * Read-only except for the last step, which is a deliberate no-op UPDATE on a
 * nil UUID (`00000000-...`) that can never match a row. A permission failure
 * there is the signal this script exists to produce.
 */
import { lookup } from 'node:dns/promises'
import { writeFileSync } from 'node:fs'

import { createClient } from '@supabase/supabase-js'

const NIL_UUID = '00000000-0000-0000-0000-000000000000'
const TABLE = 'cached_translations'

function describe(error: unknown, depth = 0): string {
  if (error === null || error === undefined) return String(error)
  if (typeof error !== 'object') return String(error)
  const record = error as Record<string, unknown>
  const lines: string[] = []
  const pad = '  '.repeat(depth)
  lines.push(`${pad}name=${String(record.name)}`)
  lines.push(`${pad}message=${String(record.message)}`)
  for (const key of ['code', 'errno', 'syscall', 'hostname', 'type']) {
    if (record[key] !== undefined) lines.push(`${pad}${key}=${String(record[key])}`)
  }
  if (record.cause && depth < 4) {
    lines.push(`${pad}cause:`)
    lines.push(describe(record.cause, depth + 1))
  }
  if (Array.isArray(record.errors) && record.errors.length > 0) {
    lines.push(`${pad}aggregate errors: ${record.errors.length}`)
    for (const inner of record.errors.slice(0, 5)) lines.push(describe(inner, depth + 1))
  }
  return lines.join('\n')
}

function keyName(value: string | undefined): string {
  if (!value) return 'ABSENT'
  if (value.length > 200) return `service-role-looking (len ${value.length})`
  return `anon-looking (len ${value.length})`
}

async function step<T>(label: string, run: () => Promise<T>): Promise<T | null> {
  const started = Date.now()
  try {
    const value = await run()
    console.log(`OK    ${label} (${Date.now() - started}ms)`)
    return value
  } catch (error) {
    console.log(`FAIL  ${label} (${Date.now() - started}ms)`)
    console.log(describe(error))
    return null
  }
}

/** Raw fetch with a hard timeout, so a hang is reported as a timeout. */
async function rawFetch(url: string, init: RequestInit, ms: number): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  try {
    return await fetch(url, { ...init, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

async function main(): Promise<void> {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY ?? ''

  console.log('== configuration (no secret values printed) ==')
  console.log(`SUPABASE_URL host: ${url ? new URL(url).host : 'ABSENT'}`)
  console.log(`SUPABASE_SERVICE_ROLE_KEY: ${keyName(serviceKey)}`)
  console.log(`anon key: ${keyName(anonKey)}`)

  console.log('')
  console.log('== dns ==')
  const host = url ? new URL(url).host : ''
  await step('dns lookup4', async () => {
    const result = await lookup(host, { family: 4 })
    console.log(`  A: ${result.address}`)
  })
  await step('dns lookup6', async () => {
    const result = await lookup(host, { family: 6 })
    console.log(`  AAAA: ${result.address}`)
  })

  console.log('')
  console.log('== raw fetch, escalating ==')
  if (url && serviceKey) {
    const rest = `${url.replace(/\/$/, '')}/rest/v1/${TABLE}?select=id&limit=1`
    const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, Prefer: 'count=exact' }

    const one = await step('raw HEAD limit=1', () => rawFetch(rest, { method: 'HEAD', headers }, 15_000))
    if (one) console.log(`  status=${one.status} content-range=${one.headers.get('content-range')}`)

    const ten = await step('raw GET limit=10', async () => {
      const response = await rawFetch(`${rest}&order=id`, { method: 'GET', headers }, 15_000)
      console.log(`  status=${response.status}`)
      return response
    })
    if (ten) console.log(`  body bytes=${(await ten.text()).length}`)

    await step('raw GET order by id, single row', async () => {
      const response = await rawFetch(
        `${url.replace(/\/$/, '')}/rest/v1/${TABLE}?select=id,reference&order=id&limit=1`,
        { method: 'GET', headers },
        15_000,
      )
      console.log(`  status=${response.status}`)
      const text = await response.text()
      console.log(`  body=${text.slice(0, 200)}`)
    })

    await step('raw GET 500-row range', async () => {
      const response = await rawFetch(
        `${url.replace(/\/$/, '')}/rest/v1/${TABLE}?select=id&order=id&limit=500`,
        { method: 'GET', headers },
        30_000,
      )
      console.log(`  status=${response.status}`)
      const text = await response.text()
      console.log(`  rows=${JSON.parse(text).length}`)
    })
  }

  console.log('')
  console.log('== supabase-js client paths ==')
  if (url && serviceKey) {
    const client = createClient(url, serviceKey, {
      auth: { persistSession: false },
      global: { fetch: (input, init) => rawFetch(input as string, init ?? {}, 20_000) },
    })

    await step('client count', async () => {
      const { count, error } = await client.from(TABLE).select('id', { count: 'exact', head: true })
      if (error) throw error
      console.log(`  count=${count}`)
    })

    await step('client .in(500 ids) read', async () => {
      const { data, error } = await client.from(TABLE).select('id').limit(500)
      if (error) throw error
      console.log(`  rows=${data?.length ?? 0}`)
    })

    await step('client UPDATE on nil uuid (must affect 0 rows)', async () => {
      const { data, error } = await client
        .from(TABLE)
        .update({ original_text: 'diagnostic no-op' })
        .eq('id', NIL_UUID)
        .select('id')
      if (error) throw error
      console.log(`  affected=${data?.length ?? 0}`)
    })
  }

  console.log('')
  console.log('== service role identity as the database sees it ==')
  if (url && serviceKey) {
    await step('rpc? (none) skip', async () => {})
  }

  console.log('')
  console.log('== whether anon can write ==')
  if (url && anonKey && anonKey !== serviceKey) {
    const client = createClient(url, anonKey, {
      auth: { persistSession: false },
      global: { fetch: (input, init) => rawFetch(input as string, init ?? {}, 20_000) },
    })
    const result = await step('anon UPDATE on nil uuid', async () => {
      const { data, error } = await client
        .from(TABLE)
        .update({ original_text: 'diagnostic no-op' })
        .eq('id', NIL_UUID)
        .select('id')
      if (error) throw error
      console.log(`  affected=${data?.length ?? 0}`)
      return data
    })
    if (!result) console.log('  (anon write is refused; service role is required)')
  }
}

main()
  .catch((error: unknown) => {
    console.error(describe(error))
    process.exitCode = 1
  })
