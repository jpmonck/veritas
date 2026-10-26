import { describe, expect, it } from 'vitest'
import {
  isAdminUserId,
  parseAdminUserIds,
  requireAdmin,
  type AdminAuthClient,
} from '@/lib/security/admin-auth'

function clientFor(
  user: { id: string } | null,
  error: unknown = null,
): AdminAuthClient {
  return {
    auth: {
      getUser: async () => ({ data: { user }, error }),
    },
  }
}

describe('parseAdminUserIds', () => {
  it('splits, trims and deduplicates the allowlist', () => {
    expect(parseAdminUserIds(' user-a, user-b ,, user-a, ')).toEqual(['user-a', 'user-b'])
  })

  it('returns nobody for an unset, empty or whitespace-only value', () => {
    expect(parseAdminUserIds(undefined)).toEqual([])
    expect(parseAdminUserIds(null)).toEqual([])
    expect(parseAdminUserIds('')).toEqual([])
    expect(parseAdminUserIds('   ,  , ')).toEqual([])
  })
})

describe('isAdminUserId', () => {
  it('requires an exact id match', () => {
    expect(isAdminUserId('user-a', 'user-a,user-b')).toBe(true)
    expect(isAdminUserId('user-c', 'user-a,user-b')).toBe(false)
    expect(isAdminUserId('USER-A', 'user-a')).toBe(false)
  })

  it('fails closed when the allowlist is unset or empty', () => {
    expect(isAdminUserId('user-a', undefined)).toBe(false)
    expect(isAdminUserId('user-a', '')).toBe(false)
    expect(isAdminUserId('', 'user-a')).toBe(false)
  })
})

describe('requireAdmin', () => {
  it('returns 401 when there is no session', async () => {
    const result = await requireAdmin({
      client: clientFor(null),
      adminUserIds: 'user-a',
    })

    expect(result).toEqual({ ok: false, status: 401, error: 'Unauthorized' })
  })

  it('returns 403 for a signed-in caller who is not allowlisted', async () => {
    const result = await requireAdmin({
      client: clientFor({ id: 'user-b' }),
      adminUserIds: 'user-a',
    })

    expect(result).toEqual({ ok: false, status: 403, error: 'Forbidden' })
  })

  it('fails closed when the allowlist is unset or empty', async () => {
    for (const allowlist of ['', '   ,  ']) {
      const result = await requireAdmin({
        client: clientFor({ id: 'user-a' }),
        adminUserIds: allowlist,
      })

      expect(result).toEqual({ ok: false, status: 403, error: 'Forbidden' })
    }
  })

  it('accepts a signed-in allowlisted caller', async () => {
    const result = await requireAdmin({
      client: clientFor({ id: 'user-a' }),
      adminUserIds: 'user-b,user-a',
    })

    expect(result).toEqual({ ok: true, userId: 'user-a' })
  })
})
