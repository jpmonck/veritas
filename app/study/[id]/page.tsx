import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { StudyChat } from '@/components/study-chat'
import { StudyConversationSignIn } from '@/components/study-conversation-sign-in'
import { readStudyConversation } from '@/lib/services/study-conversation'
import { createServerSupabaseClient } from '@/lib/supabase/server'

/**
 * One stored Ask thread at its own address.
 *
 * The chat surface keeps `canonical` at `/` (`app/page.tsx` and
 * `app/study/page.tsx`) and this route deliberately declares none of its own: a
 * private thread must not become a second canonical address for the chat. `noindex`
 * keeps a reader's conversation out of the index, and `follow` leaves the
 * ordinary links in the shell alone. It is absent from `sitemap-sources.ts` by
 * the same rule.
 *
 * Ownership is resolved on the server before anything is rendered. A thread
 * that does not belong to the signed-in reader is `notFound()` — 404, never
 * 403 — so the route cannot be used to test whether an id exists.
 */
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Your conversation — Veritas ex omnia',
  robots: { index: false, follow: true },
}

type PageProps = { params: Promise<{ id: string }> }

export default async function StudyConversationPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createServerSupabaseClient()

  if (!supabase) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4 py-16">
        <div className="w-full max-w-md rounded-lg border border-border/60 bg-card p-6 text-center">
          <h1 className="font-serif text-2xl">Study history is unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This deployment cannot reach its account service, so saved conversations cannot be
            opened. Nothing you did caused this.
          </p>
        </div>
      </main>
    )
  }

  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return <StudyConversationSignIn />

  const conversation = await readStudyConversation(supabase, id, auth.user.id)
  if (conversation.outcome === 'missing') notFound()
  if (conversation.outcome === 'error') {
    throw new Error(`Could not open that conversation: ${conversation.message}`)
  }

  return (
    <Suspense fallback={<div className="h-[calc(100vh-4rem)] bg-background" />}>
      <StudyChat initialConversation={conversation} />
    </Suspense>
  )
}
