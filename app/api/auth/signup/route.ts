import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const Body = z.object({
  email: z.string().trim().email().max(320),
  password: z.string().min(6).max(200),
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

  const link = await admin.auth.admin.generateLink({ type: 'magiclink', email })
  const existing = link.data?.user
  if (link.error || !existing?.id) {
    return NextResponse.json(
      { success: false, error: 'An account with that email already exists. Sign in with the password.' },
      { status: 409 },
    )
  }

  if (existing.email_confirmed_at) {
    return NextResponse.json(
      { success: false, error: 'An account with that email already exists. Sign in with the password.' },
      { status: 409 },
    )
  }

  const confirmed = await admin.auth.admin.updateUserById(existing.id, {
    password: body.password,
    email_confirm: true,
  })
  if (confirmed.error) {
    return NextResponse.json(
      { success: false, error: confirmed.error.message || 'Could not open that account.' },
      { status: 400 },
    )
  }

  return NextResponse.json({ success: true })
}
