/**
 * The cron devotional used to feed the model unlabelled verse text and then
 * email whatever came back, so a subscriber on NASB received WEB text with no
 * record of the swap and no label in the email.
 *
 * These tests run the whole cron path offline: Supabase is a fake, the email
 * service records what it was asked to send, and DeepSeek echoes a body. They
 * pin three things — the requested edition reaches the provider, the served
 * edition reaches the prompt and the email, and a failed fetch still sends a
 * devotional but forbids the model from quoting.
 */
import type { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

interface ServedVerse {
  text: string
  version: string
}

interface EmailCall {
  to: string
  devotional: {
    title: string
    passage: string
    content: string
    date: string
    scripture?: {
      requestedVersion: string
      servedVersion: string
      label: string
      notice: string | null
    } | null
  }
}

const state = vi.hoisted(() => ({
  subscriptions: [] as Array<Record<string, unknown>>,
  verse: null as ServedVerse | null,
  bibleCalls: [] as Array<[string, string | undefined]>,
  emails: [] as EmailCall[],
  prompts: [] as string[],
  inserts: [] as Array<{ table: string; payload: Record<string, unknown> }>,
}))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    private filters: Record<string, unknown> = {}

    constructor(
      private readonly table: string,
      private readonly write: { kind: 'insert' | 'update'; payload: Record<string, unknown> } | null = null,
    ) {}

    select(): this {
      return this
    }

    eq(column: string, value: unknown): this {
      this.filters[column] = value
      return this
    }

    maybeSingle(): Promise<{ data: unknown; error: null }> {
      // `devotional_sent_log` is always empty in these tests.
      return Promise.resolve({ data: null, error: null })
    }

    insert(payload: Record<string, unknown>): FakeQuery {
      return new FakeQuery(this.table, { kind: 'insert', payload })
    }

    update(payload: Record<string, unknown>): FakeQuery {
      return new FakeQuery(this.table, { kind: 'update', payload })
    }

    private resolve(): { data: unknown; error: null } {
      if (this.write) {
        state.inserts.push({ table: this.table, payload: this.write.payload })
        return { data: null, error: null }
      }

      if (this.table === 'devotional_subscriptions') {
        const rows = state.subscriptions.filter((row) =>
          Object.entries(this.filters).every(([column, value]) => row[column] === value),
        )
        return { data: rows, error: null }
      }

      return { data: null, error: null }
    }

    then<TResult1 = { data: unknown; error: null }, TResult2 = never>(
      onfulfilled?: ((value: { data: unknown; error: null }) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      return Promise.resolve(this.resolve()).then(onfulfilled, onrejected)
    }
  }

  return {
    createClient: () => ({
      from: (table: string) => new FakeQuery(table),
    }),
  }
})

vi.mock('@/lib/services/bible-data-service', () => {
  class BibleDataService {
    async getVerse(reference: string, version?: string): Promise<ServedVerse | null> {
      state.bibleCalls.push([reference, version])
      return state.verse
    }
  }

  return { BibleDataService }
})

vi.mock('@/lib/services/email-service', () => {
  class EmailService {
    async sendDevotionalEmail(to: string, devotional: EmailCall['devotional']) {
      state.emails.push({ to, devotional })
      return { success: true }
    }
  }

  return { EmailService }
})

type RouteModule = typeof import('@/app/api/cron/daily-devotional/route')

async function loadRoute(): Promise<RouteModule> {
  vi.resetModules()
  return import('@/app/api/cron/daily-devotional/route')
}

function request(): NextRequest {
  // The route now fails closed without CRON_SECRET, so the provenance tests
  // authenticate exactly as Vercel Cron does. The unauthenticated paths are
  // covered by tests/api/daily-devotional-cron-auth.test.ts.
  return {
    headers: new Headers({ authorization: `Bearer ${process.env.CRON_SECRET ?? ''}` }),
  } as unknown as NextRequest
}

function subscription(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'sub-1',
    user_id: 'user-1',
    email: 'reader@example.com',
    enabled: true,
    timezone: 'UTC',
    preferred_time: '09:00',
    preferred_translation: 'NASB',
    preferred_length: 'short',
    preferred_style: 'devotional',
    ...overrides,
  }
}

beforeEach(() => {
  // Pin the clock so `localClock` lands on 09:00 UTC and every run is due.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-01-05T09:00:00Z'))

  process.env.DEEPSEEK_API_KEY = 'test-deepseek-key'
  process.env.CRON_SECRET = 'test-cron-secret'
  state.subscriptions = [subscription()]
  state.verse = null
  state.bibleCalls = []
  state.emails = []
  state.prompts = []
  state.inserts = []

  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init?: RequestInit) => {
      const payload = JSON.parse(String(init?.body)) as {
        messages: Array<{ role: string; content: string }>
      }
      state.prompts.push(payload.messages.find((message) => message.role === 'user')?.content ?? '')

      return new Response(JSON.stringify({ choices: [{ message: { content: 'Devotional body.' } }] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    }),
  )
})

afterEach(() => {
  vi.useRealTimers()
})

describe('GET /api/cron/daily-devotional provenance', () => {
  it('requests the subscriber edition and labels the WEB stand-in it received', async () => {
    state.verse = { text: 'For God so loved the world.', version: 'NASB*' }

    const { GET } = await loadRoute()
    const response = await GET(request())
    const body = await response.json()

    expect(body.sent).toBe(1)
    expect(state.bibleCalls[0]?.[1]).toBe('NASB')

    expect(state.emails).toHaveLength(1)
    const emailed = state.emails[0]!.devotional
    expect(emailed.scripture).toMatchObject({
      requestedVersion: 'NASB',
      servedVersion: 'NASB*',
      label: 'WEB',
    })
    expect(emailed.scripture?.notice).toContain('not NASB')

    expect(state.prompts[0]).toContain('served edition: the WEB (World English Bible)')
    expect(state.prompts[0]).toContain('do not label the text NASB')

    // The served edition is stored beside the devotional for later audit.
    const stored = state.inserts.find((insert) => insert.table === 'devotional_sent_log')
    expect(stored?.payload.devotional_content).toMatchObject({
      scripture: { servedVersion: 'NASB*' },
    })
  })

  it('sends a devotional without Scripture when every provider misses, and forbids a quotation', async () => {
    state.verse = null
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const { GET } = await loadRoute()
    const response = await GET(request())
    const body = await response.json()

    expect(body.sent).toBe(1)
    expect(state.emails[0]!.devotional.scripture).toBeNull()
    expect(state.prompts[0]).toContain('NO SCRIPTURE TEXT WAS RETRIEVED')
    expect(state.prompts[0]).toContain('Do not quote, paraphrase, or reconstruct any verse text')
    expect(warn.mock.calls.some((call) => String(call[0]).includes('No Scripture text'))).toBe(true)
  })

  it('defaults an unset preference to ESV rather than inventing a label', async () => {
    state.subscriptions = [subscription({ preferred_translation: null })]
    state.verse = { text: 'For God so loved the world.', version: 'ESV' }

    const { GET } = await loadRoute()
    await GET(request())

    expect(state.bibleCalls[0]?.[1]).toBe('ESV')
    expect(state.emails[0]!.devotional.scripture?.label).toBe('ESV')
    expect(state.emails[0]!.devotional.scripture?.notice).toBeNull()
  })
})
