import { createServerSupabaseClient } from '@/lib/supabase/server'

/**
 * Admin authorization for routes that mutate global state.
 *
 * SOURCE OF TRUTH: the `ADMIN_USER_IDS` environment variable, a comma-separated
 * list of Supabase user ids. There is no admin role/claim in this schema:
 * `user_profiles` has no role column and no migration creates a roles table, so
 * inventing a second admin source here would be a new authorization system
 * rather than a check against the existing one.
 *
 * FAIL CLOSED: an unset, empty, or whitespace-only value means nobody is an
 * admin. Deleting the env var disables the routes instead of opening them.
 */
export const ADMIN_USER_IDS_ENV = 'ADMIN_USER_IDS'

/** Parse a comma-separated allowlist. Blank entries are ignored. */
export function parseAdminUserIds(raw: string | undefined | null): string[] {
  if (!raw) return []

  const ids = new Set<string>()
  for (const entry of raw.split(',')) {
    const id = entry.trim()
    if (id) ids.add(id)
  }
  return [...ids]
}

/**
 * Exact-match allowlist check. User ids are opaque UUIDs, not case-folded
 * emails, so no normalisation is applied.
 */
export function isAdminUserId(
  userId: string | null | undefined,
  rawAllowlist: string | undefined | null = process.env[ADMIN_USER_IDS_ENV],
): boolean {
  if (!userId) return false
  return parseAdminUserIds(rawAllowlist).includes(userId)
}

/** The minimal slice of the Supabase client used here, so tests can inject one. */
export interface AdminAuthClient {
  auth: {
    getUser(): PromiseLike<{
      data: { user: { id: string } | null }
      error: unknown
    }>
  }
}

export interface AdminAuthOptions {
  /** Test seam / explicit override. Defaults to `ADMIN_USER_IDS`. */
  adminUserIds?: string
  /** Test seam. Omit to build a request-scoped Supabase client from cookies. */
  client?: AdminAuthClient | null
}

export type AdminAuthResult =
  | { ok: true; userId: string }
  | { ok: false; status: 401 | 403 | 500; error: string }

/**
 * Require a signed-in, allowlisted caller.
 *
 * - 401 when there is no session.
 * - 403 for a signed-in caller who is not on the allowlist (including when the
 *   allowlist is unset, i.e. fail closed).
 * - 500 only when the server itself is misconfigured.
 */
export async function requireAdmin(
  options: AdminAuthOptions = {},
): Promise<AdminAuthResult> {
  let client = options.client

  if (!client) {
    client = (await createServerSupabaseClient()) as AdminAuthClient | null
    if (!client) {
      return { ok: false, status: 500, error: 'Supabase is not configured' }
    }
  }

  const {
    data: { user },
    error,
  } = await client.auth.getUser()

  if (error || !user?.id) {
    return { ok: false, status: 401, error: 'Unauthorized' }
  }

  const allowlist =
    options.adminUserIds === undefined
      ? process.env[ADMIN_USER_IDS_ENV]
      : options.adminUserIds

  // An empty allowlist is not "everyone"; it is nobody (fail closed).
  if (!isAdminUserId(user.id, allowlist)) {
    return { ok: false, status: 403, error: 'Forbidden' }
  }

  return { ok: true, userId: user.id }
}
