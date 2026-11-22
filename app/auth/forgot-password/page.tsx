import type { Metadata } from 'next'

import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'

export const metadata: Metadata = {
  title: 'Reset your password — Veritas ex omnia',
  description:
    'Request a password-reset link for your Veritas account. The answer does not reveal whether an account exists.',
  robots: { index: false, follow: false },
}

/**
 * The entry point for a locked-out user.
 *
 * Kept out of search indexes: the page exists to start a private flow, not to
 * be discovered. The form owns the wording, because every message it renders
 * has to be identical whether or not the address is registered.
 */
export default function ForgotPasswordPage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-background py-16">
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        <ForgotPasswordForm />
      </div>
    </main>
  )
}
