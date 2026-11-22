import type { Metadata } from 'next'

import { ResetPasswordForm } from '@/components/auth/reset-password-form'

export const metadata: Metadata = {
  title: 'Choose a new password — Veritas ex omnia',
  description: 'Set a new password for your Veritas account.',
  robots: { index: false, follow: false },
}

/**
 * Where a recovery link lands after `/auth/callback` has exchanged its code.
 *
 * The callback is the only place a link becomes a session, so this page never
 * reads a token from the URL: it asks the auth context whether a session
 * exists. That keeps an expired or already-used link on the honest "request a
 * new one" branch instead of a form that fails on submit.
 */
export default function ResetPasswordPage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-background py-16">
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        <ResetPasswordForm />
      </div>
    </main>
  )
}
