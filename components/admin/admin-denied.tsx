import Link from 'next/link'

/**
 * The single "denied" state for /admin pages.
 *
 * Deliberately says the same thing for an anonymous visitor, a signed-in
 * non-admin, and a deployment with no ADMIN_USER_IDS allowlist: the page is
 * fail-closed, and the response should not tell a caller which of those it is.
 */
export function AdminDenied() {
  return (
    <main className="min-h-screen bg-background py-12 px-6">
      <div className="max-w-2xl mx-auto space-y-4">
        <h1 className="text-3xl font-serif text-foreground">Not authorised</h1>
        <p className="text-muted-foreground">
          This area is limited to administrators on the{' '}
          <code className="px-1 py-0.5 bg-muted rounded">ADMIN_USER_IDS</code> allowlist. If you are signed in,
          your account is not on that list.
        </p>
        <Link href="/" className="text-accent underline">
          Return to the home page
        </Link>
      </div>
    </main>
  )
}
