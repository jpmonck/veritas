/**
 * Which connection types the generator may emit.
 *
 * `fulfillment` is reserved for the curated block. The model cannot tell a
 * prediction from shared imagery — measured on 2026-12-06, all six
 * `fulfillment` rows it wrote that day were shared imagery, including
 * "The LORD is my shepherd" (Psalms 23:1) promoted to the fulfilment of five
 * New Testament shepherd texts — so the prompt no longer offers the type and a
 * reply that names it is stored as `thematic` with the model's claim kept.
 *
 * These tests assert the three layers that make that true: the prompt string,
 * the mapper, and the row the save path writes.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  BibleDataService,
  crossReferenceGenerationPrompt,
  demotedConnectionTypeNote,
  mapGeneratedConnectionType,
  saveCrossReferenceRows,
  type CrossReferenceInsert,
  type CrossReferenceSaveClient,
} from '@/lib/services/bible-data-service'
import { CrossReferenceSchema } from '@/lib/schemas/theological'

function offlineService(): BibleDataService {
  // Borrow the prototype: the constructor starts a cache-cleanup interval.
  return Object.create(BibleDataService.prototype) as BibleDataService
}

function patch(service: BibleDataService, name: string, value: unknown): void {
  ;(service as unknown as Record<string, unknown>)[name] = value
}

/** A client that records the rows the save path offers it. */
function recordingClient() {
  const batches: CrossReferenceInsert[][] = []
  const client: CrossReferenceSaveClient = {
    from() {
      return {
        upsert(rows) {
          batches.push([...rows])
          return Promise.resolve({ error: null })
        },
      }
    },
  }
  return { client, batches }
}

describe('the prompt a model reads', () => {
  it('does not offer a connection type the generator cannot verify', () => {
    const prompt = crossReferenceGenerationPrompt(
      'Psalms 23:1',
      'The LORD is my shepherd; I shall lack nothing.',
    )

    // The whole word, not just the enum: the instruction sentence must not
    // reintroduce it either.
    expect(prompt).not.toMatch(/fulfil/i)
    expect(prompt).not.toContain('prophecy')
  })

  it('offers the four types the mapper and the schema accept', () => {
    const prompt = crossReferenceGenerationPrompt('John 3:16', 'For God so loved the world...')

    for (const type of ['direct-quote', 'allusion', 'thematic', 'parallel']) {
      expect(prompt).toContain(`"${type}"`)
    }
    expect(prompt).toContain('"connectionType": "direct-quote" | "allusion" | "thematic" | "parallel"')
  })
})

describe('mapGeneratedConnectionType', () => {
  it.each([
    ['direct-quote', 'direct-quote'],
    ['quotation', 'direct-quote'],
    ['citation', 'direct-quote'],
    ['allusion', 'allusion'],
    ['echo', 'allusion'],
    ['parallel', 'parallel'],
    ['synoptic', 'parallel'],
    ['thematic', 'thematic'],
    ['typology', 'thematic'],
    ['', 'thematic'],
  ] as const)('maps %j to %s', (input, expected) => {
    expect(mapGeneratedConnectionType(input)).toEqual({ connectionType: expected, demotedFrom: null })
  })

  it.each(['fulfillment', 'fulfilment', 'prophecy', 'prophecy-fulfillment', 'FULFILLED'])(
    'demotes %j to thematic and records the demotion',
    (input) => {
      expect(mapGeneratedConnectionType(input)).toEqual({
        connectionType: 'thematic',
        demotedFrom: 'fulfillment',
      })
    },
  )
})

describe('a model reply that claims fulfillment', () => {
  let service: BibleDataService

  beforeEach(() => {
    service = offlineService()
    patch(service, 'getVerse', async (reference: string) => ({
      reference,
      text: `${reference} text`,
      version: 'AIV',
    }))
    process.env.DEEPSEEK_API_KEY = 'test-key'
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    delete process.env.DEEPSEEK_API_KEY
  })

  function stubReply(rows: unknown[]): void {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          choices: [
            {
              finish_reason: 'stop',
              message: { content: JSON.stringify(rows) },
            },
          ],
        }),
      })),
    )
  }

  it('sends the exported prompt, not a second copy of it', async () => {
    stubReply([])

    await service['findAICrossReferences']('Psalms 23:1')

    const call = (globalThis.fetch as unknown as { mock: { calls: unknown[][] } }).mock.calls[0]
    const body = JSON.parse(String((call?.[1] as { body?: unknown } | undefined)?.body))
    const userMessage = String(body.messages?.[1]?.content ?? '')

    expect(userMessage).toContain('"connectionType"')
    expect(userMessage).not.toMatch(/fulfil/i)
    expect(userMessage).toBe(crossReferenceGenerationPrompt('Psalms 23:1', 'Psalms 23:1 text'))
  })

  it('is stored as thematic, not as fulfillment, with the model reason kept', async () => {
    stubReply([
      {
        reference: 'John 10:14',
        connectionType: 'fulfillment',
        strength: 'strong',
        reason: 'shared shepherd imagery',
      },
    ])

    const { refs } = await service['findAICrossReferences']('Psalms 23:1')

    expect(refs).toHaveLength(1)
    expect(refs[0].connectionType).toBe('thematic')
    expect(refs[0].connectionType).not.toBe('fulfillment')
    expect(refs[0].demotionNote).toContain('fulfillment')
    expect(refs[0].demotionNote).toContain('shared shepherd imagery')
    // The schema the caller parses must accept the demoted row unchanged.
    expect(() => CrossReferenceSchema.parse(refs[0])).not.toThrow()
    expect(CrossReferenceSchema.parse(refs[0]).connectionType).toBe('thematic')
  })

  it('reaches the database as thematic and writes the claim to notes', async () => {
    stubReply([
      {
        reference: 'Revelation 21:4',
        connectionType: 'fulfillment',
        strength: 'weak',
        reason: 'shared promise of a wiped tear',
      },
    ])

    const { refs } = await service['findAICrossReferences']('John 3:16')
    const parsed = refs.map((ref) => ({ ...CrossReferenceSchema.parse(ref), verified: false }))

    const { client, batches } = recordingClient()
    const outcome = await saveCrossReferenceRows(client, 'John 3:16', parsed)

    expect(outcome.status).toBe('saved')
    expect(batches).toHaveLength(1)
    expect(batches[0]?.[0]).toMatchObject({
      source_reference: 'John 3:16',
      target_reference: 'Revelation 21:4',
      connection_type: 'thematic',
      source: 'api_generated',
      verified: false,
    })
    expect(batches[0]?.[0]?.connection_type).not.toBe('fulfillment')
    expect(batches[0]?.[0]?.notes).toContain('shared promise of a wiped tear')
  })

  it('leaves an ordinary generated row without a note', async () => {
    stubReply([
      {
        reference: 'John 3:17',
        connectionType: 'parallel',
        strength: 'strong',
        reason: 'same discourse',
      },
    ])

    const { refs } = await service['findAICrossReferences']('John 3:16')
    const parsed = refs.map((ref) => ({ ...CrossReferenceSchema.parse(ref), verified: false }))
    const { client, batches } = recordingClient()

    await saveCrossReferenceRows(client, 'John 3:16', parsed)

    expect(batches[0]?.[0]).toMatchObject({ connection_type: 'parallel' })
    expect(batches[0]?.[0]?.notes).toBeUndefined()
  })
})

describe('the curated block still owns the type', () => {
  function curatedService(): BibleDataService {
    const service = offlineService()
    patch(service, 'findAICrossReferences', async () => ({ refs: [], loss: null }))
    patch(service, 'findWordBasedCrossReferences', async () => [])
    patch(service, 'findParallelPassages', async () => [])
    return service
  }

  it('does not call shared shepherd imagery a fulfilment', async () => {
    const refs = await curatedService().findComprehensiveCrossReferences('Psalm 23:1')

    expect(refs.length).toBeGreaterThan(0)
    const john = refs.find((row) => row.reference === 'John 10:11')
    expect(john?.connectionType).toBe('thematic')
    expect(refs.every((row) => row.connectionType !== 'fulfillment')).toBe(true)
  })

  it('keeps a real prophecy and fulfilment in the curated set', async () => {
    const refs = await curatedService().findComprehensiveCrossReferences('Isaiah 53:5')

    expect(
      refs.filter((row) => row.connectionType === 'fulfillment').map((row) => row.reference),
    ).toEqual(['1 Peter 2:24', 'Matthew 8:17'])
  })

  it('writes a curated row as `curated`, so the reserved type is traceable', async () => {
    const refs = await curatedService().findComprehensiveCrossReferences('Isaiah 53:5')
    const parsed = refs
      .filter((row) => row.connectionType === 'fulfillment')
      .map((row) => ({ ...CrossReferenceSchema.parse(row), verified: false }))
    const { client, batches } = recordingClient()

    await saveCrossReferenceRows(client, 'Isaiah 53:5', parsed)

    expect(batches[0]?.map((row) => row.connection_type)).toEqual(['fulfillment', 'fulfillment'])
    expect(batches[0]?.every((row) => row.source === 'curated')).toBe(true)
  })
})

describe('demotedConnectionTypeNote', () => {
  it('quotes the model reason when it gave one and omits it otherwise', () => {
    expect(demotedConnectionTypeNote('shared imagery')).toContain('Model reason: shared imagery')
    expect(demotedConnectionTypeNote(undefined)).not.toContain('Model reason:')
    expect(demotedConnectionTypeNote('   ')).not.toContain('Model reason:')
  })
})
