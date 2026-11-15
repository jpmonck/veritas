import type { Metadata } from 'next'
import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Sign-in link — Veritas ex omnia',
  description: 'That sign-in link could not be used. Sign in with your email and password instead.',
  robots: { index: false, follow: false },
}

/**
 * Where a sign-in link that cannot be exchanged comes home.
 *
 * The route hands over a short code, never the provider's message, and this
 * page owns the words. Each code names a cause the reader can act on; anything
 * unrecognised gets the generic answer rather than an empty page.
 */
const REASONS: Record<string, { title: string; body: string }> = {
  link_expired: {
    title: 'That link has expired',
    body: 'Sign-in links are single-use and short-lived. Request a fresh one, or sign in with your email and password.',
  },
  link_used: {
    title: 'That link has already been used',
    body: 'A sign-in link only works once. If you did not sign in, request a new one — the older link cannot be replayed.',
  },
  verifier_missing: {
    title: 'That link belongs to another browser',
    body: 'The link was opened somewhere other than the browser that requested it, so the one-time proof of the request is missing. Open the link in the same browser, or sign in with your email and password.',
  },
  rate_limited: {
    title: 'Too many sign-in attempts',
    body: 'The mail service is briefly refusing new links. Sign in with your email and password, which sends no email.',
  },
  not_configured: {
    title: 'Sign-in is not configured',
    body: 'This deployment cannot reach its authentication service. Nothing you did caused this; a password sign-in will fail the same way until it is fixed.',
  },
  link_invalid: {
    title: 'That sign-in link did not work',
    body: 'The link is incomplete, or it was cut short by the mail client. Request a fresh one, or sign in with your email and password.',
  },
}

const FALLBACK = REASONS.link_invalid

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>
}) {
  const { reason } = await searchParams
  const copy = (reason && REASONS[reason]) || FALLBACK

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-background py-16">
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            Sign-in
          </p>
          <h1 className="mt-2 font-serif text-3xl font-light text-accent">{copy.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground" role="alert">
            {copy.body}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Back to Veritas
            </Link>
            <Link
              href="/word-study"
              className="inline-flex items-center rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Go to my word study
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
