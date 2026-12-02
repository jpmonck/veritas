'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { AuthModal } from '@/components/auth-modal'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'

/**
 * What an anonymous visitor sees at a conversation address.
 *
 * The address is private, so the page cannot say whether a thread exists. It
 * asks for a sign-in instead of rendering an empty chat: a blank thread would
 * look like the reader's conversation had lost its messages, and it would hide
 * the fact that the address answers for one account only.
 *
 * The page itself is server-rendered from the request's session, so a sign-in
 * inside the modal changes only client state. The effect asks the server for
 * the page again; it then renders the thread, or answers 404 if the thread
 * belongs to a different account.
 */
export function StudyConversationSignIn() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [authOpen, setAuthOpen] = useState(false)

  useEffect(() => {
    if (!loading && user) router.refresh()
  }, [loading, user, router])

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-md rounded-lg border border-border/60 bg-card p-6 text-center">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Your studies</p>
        <h1 className="mt-2 font-serif text-2xl">This conversation is private</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in with the account that started it to reopen the thread.
        </p>
        <div className="mt-5 flex flex-col items-center gap-3">
          <Button onClick={() => setAuthOpen(true)}>Sign in</Button>
          <Link
            href="/"
            className="text-sm text-muted-foreground underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
          >
            Ask a new question
          </Link>
        </div>
      </div>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </main>
  )
}
