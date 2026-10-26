/**
 * Account creation must not be reachable without the bot check.
 *
 * The CAPTCHA on `POST /api/auth/signup` only means something if every other
 * path that can create a user is closed. These tests pin the two that existed:
 * the route's "existing unconfirmed account" branch (which rewrote that
 * account's password) and the magic-link call (which Supabase will use to
 * create a user unless told not to).
 *
 * These are source-level assertions rather than module tests because the magic
 * link lives in a React context; the point is to fail loudly if either bypass
 * is reintroduced, not to simulate the browser.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const route = readFileSync(join(process.cwd(), 'app/api/auth/signup/route.ts'), 'utf8')
const context = readFileSync(join(process.cwd(), 'contexts/auth-context.tsx'), 'utf8')

/**
 * Comments explain why a bypass was removed, so they name the bypass. A
 * source-level assertion has to look at code, or it fails on the explanation.
 */
function codeOnly(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1')
}

const routeCode = codeOnly(route)
const contextCode = codeOnly(context)

describe('no account-creation path bypasses the bot check', () => {
  it('never rewrites an existing account on signup', () => {
    // updateUserById with a caller-supplied password is account takeover of any
    // unconfirmed address, and generateLink is only useful for that branch.
    expect(routeCode).not.toMatch(/updateUserById/)
    expect(routeCode).not.toMatch(/generateLink/)
    expect(routeCode).toMatch(/status: 409/)
  })

  it('does not let the magic link create a user', () => {
    const at = contextCode.indexOf('signInWithOtp')
    expect(at).toBeGreaterThan(-1)
    // Bound the window rather than regex-matching braces: the redirect URL
    // contains `${...}`, so a non-greedy brace match stops too early.
    expect(contextCode.slice(at, at + 600)).toMatch(/shouldCreateUser:\s*false/)
  })

  it('does not modify an account while signing in', () => {
    // The old recovery branch POSTed to the signup route during sign-in.
    const start = contextCode.indexOf('signInWithPassword = async')
    expect(start).toBeGreaterThan(-1)
    const rest = contextCode.slice(start)
    const body = rest.slice(0, rest.indexOf('const signUp'))
    expect(body).not.toMatch(/fetch\(\s*['\"`]\/api\/auth\/signup/)
  })
})
