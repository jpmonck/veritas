/**
 * Route boundary for cross-reference reads and the explicit write.
 *
 * The public read route must only ever call `getCrossReferences`; the write
 * lives on its own secret-gated route. The service is mocked, so this test pins
 * the call the HTTP boundary makes, not the generator.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { NextRequest } from 'next/server'

const service = vi.hoisted(() => ({
  getCrossReferences: vi.fn(),
  persistGeneratedCrossReferences: vi.fn(),
}))

vi.mock('@/lib/services/bible-data-service', () => ({
  BibleDataService: class {
    getCrossReferences = service.getCrossReferences
    persistGeneratedCrossReferences = service.persistGeneratedCrossReferences
  },
}))

import { POST as readCrossReferences } from '@/app/api/research/crossrefs/route'
import { POST as regenerateCrossReferences } from '@/app/api/admin/cross-references/regenerate/route'

function request(body: unknown, headers: Record<string, string> = {}): NextRequest {
  const lower = new Map(
    Object.entries(headers).map(([name, value]) => [name.toLowerCase(), value]),
  )
  return {
    json: async () => body,
    headers: {
      get: (name: string) => lower.get(name.toLowerCase()) ?? null,
    },
  } as unknown as NextRequest
}

beforeEach(() => {
  vi.clearAllMocks()
  delete process.env.AIV_REGENERATE_SECRET
})

describe('POST /api/research/crossrefs', () => {
  it('is a read: it never reaches the write method', async () => {
    service.getCrossReferences.mockResolvedValue([{ reference: 'Romans 5:8' }])

    const response = await readCrossReferences(request({ reference: 'John 3:16' }))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(service.getCrossReferences).toHaveBeenCalledWith('John 3:16')
    expect(service.persistGeneratedCrossReferences).not.toHaveBeenCalled()
    expect(body.crossReferences).toEqual([{ reference: 'Romans 5:8' }])
  })
})

describe('POST /api/admin/cross-references/regenerate', () => {
  it('fails closed when AIV_REGENERATE_SECRET is unset', async () => {
    const response = await regenerateCrossReferences(
      request({ reference: 'John 3:16' }, { 'x-aiv-regenerate': 'any-value' }),
    )

    expect(response.status).toBe(503)
    expect(service.persistGeneratedCrossReferences).not.toHaveBeenCalled()
  })

  it('rejects a missing or wrong operator secret', async () => {
    process.env.AIV_REGENERATE_SECRET = 'operator-secret'

    const missing = await regenerateCrossReferences(request({ reference: 'John 3:16' }))
    const wrong = await regenerateCrossReferences(
      request({ reference: 'John 3:16' }, { 'x-aiv-regenerate': 'not-the-secret' }),
    )

    expect(missing.status).toBe(401)
    expect(wrong.status).toBe(401)
    expect(service.persistGeneratedCrossReferences).not.toHaveBeenCalled()
  })

  it('writes only with the matching operator secret', async () => {
    process.env.AIV_REGENERATE_SECRET = 'operator-secret'
    service.persistGeneratedCrossReferences.mockResolvedValue({
      crossReferences: [],
      save: { status: 'saved', saved: 2 },
    })

    const response = await regenerateCrossReferences(
      request({ reference: 'John 3:16' }, { 'x-aiv-regenerate': 'operator-secret' }),
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(service.persistGeneratedCrossReferences).toHaveBeenCalledWith('John 3:16')
    expect(service.getCrossReferences).not.toHaveBeenCalled()
    expect(body.save).toMatchObject({ status: 'saved', saved: 2 })
  })
})
