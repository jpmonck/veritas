import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { guardApiRequest } from '@/lib/rate-limit/guard'
import { getClientIp } from '@/lib/rate-limit/identity'
import { verifyTurnstile } from '@/lib/security/turnstile'
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '@/lib/auth/password'

export const dynamic = 'force-dynamic'

const Body = z.object({
  email: z.string().trim().email().max(320),
  password: z.string().min(MIN_PASSWORD_LENGTH).max(MAX_PASSWORD_LENGTH),
  // Optional here so a missing token gets a clear, specific 400 instead of the
  // generic "valid email and password" message. It is required by the route.
  turnstileToken: z.string().max(4_096).optional(),
})

const recent = new Map<string, number>()

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

function alreadyRegistered(error: { message?: string; code?: string } | null): boolean {
  const message = `${error?.message || ''} ${error?.code || ''}`
  return /already|registered|exists/i.test(message)
}

export async function POST(request: NextRequest) {
  // The CAPTCHA is not the only control. This consumes the `signup` policy in
  // lib/rate-limit/policies.ts (per-IP, low ceiling) through the existing
  // durable limiter before any body parsing or user creation happens.
  const limited = await guardApiRequest(request, { policyName: 'signup' })
  if (limited) return limited

  const admin = adminClient()
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Auth is not configured.' }, { status: 500 })
  }

  let body: z.infer<typeof Body>
  try {
    body = Body.parse(await request.json())
  } catch {
    return NextResponse.json({ success: false, error: 'Enter a valid email and a password of at least 6 characters.' }, { status: 400 })
  }

  // Bot check BEFORE any user-creation call. A missing or invalid token is a
  // 400 with one message ("complete the bot check"), so the response cannot be
  // used to tell a missing token from a rejected one. A misconfigured secret
  // (production only) and an unreachable Cloudflare are 503: fail closed, but
  // do not blame the caller.
  const turnstile = await verifyTurnstile({
    token: body.turnstileToken,
    remoteIp: getClientIp(request.headers),
  })
  if (!turnstile.ok) {
    const status =
      turnstile.reason === 'missing-token' || turnstile.reason === 'invalid' ? 400 : 503
    return NextResponse.json({ success: false, error: turnstile.message }, { status })
  }

  const email = body.email.toLowerCase()
  const now = Date.now()
  const previous = recent.get(email) || 0
  if (now - previous < 15_000) {
    return NextResponse.json(
      { success: false, error: 'Wait a few seconds before trying that email again.' },
      { status: 429 },
    )
  }
  recent.set(email, now)

  const created = await admin.auth.admin.createUser({
    email,
    password: body.password,
    email_confirm: true,
  })

  if (!created.error) {
    return NextResponse.json({ success: true })
  }

  if (/rate limit/i.test(created.error.message || '')) {
    return NextResponse.json(
      { success: false, error: 'Supabase is limiting new accounts for a few minutes. Try again shortly.' },
      { status: 429 },
    )
  }

  if (!alreadyRegistered(created.error)) {
    return NextResponse.json({ success: false, error: created.error.message || 'Could not create the account.' }, { status: 400 })
  }

  // An existing account is refused, confirmed or not.
  //
  // The old code called generateLink + updateUserById to set this caller's
  // password on an unconfirmed account and confirm it. That is account
  // takeover: knowing an unconfirmed address was enough to take ownership of
  // it, and the previous owner's pending magic link would then fail. Accounts
  // created here are confirmed at creation anyway (`email_confirm: true`), so
  // the only accounts that branch could ever reach were ones created by another
  // path, which is exactly the set it must not rewrite.
  return NextResponse.json(
    {
      success: false,
      error: 'An account with that email already exists. Sign in instead.',
    },
    { status: 409 },
  )
}
