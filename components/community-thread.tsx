'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ThumbsUp } from 'lucide-react'
import { AuthModal } from '@/components/auth-modal'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/contexts/auth-context'
import { createClient } from '@/lib/supabase/client'
import {
  addPost,
  deletePost,
  deleteThread,
  displayName,
  formatWhen,
  loadOwnName,
  loadThread,
  saveDisplayName,
  toggleVote,
  type Forum,
  type GroupRow,
  type PostRow,
  type ThreadRow,
  type VoteRow,
} from '@/lib/community'

type ThreadData = {
  thread: ThreadRow
  posts: PostRow[]
  votes: VoteRow[]
  forum: Forum | null
  group: GroupRow | null
  names: Record<string, string>
}

export function CommunityThread({ id }: { id: string }) {
  const { user } = useAuth()
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [data, setData] = useState<ThreadData | null>(null)
  const [missing, setMissing] = useState(false)
  const [ownName, setOwnName] = useState<string | null>(null)
  const [nameDraft, setNameDraft] = useState('')
  const [reply, setReply] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)

  const refresh = useCallback(async () => {
    if (!supabase) {
      setError('Community storage is not configured.')
      setLoading(false)
      return
    }
    try {
      const thread = await loadThread(supabase, id)
      if (!thread) {
        setMissing(true)
        setData(null)
      } else {
        setData(thread)
        setMissing(false)
      }
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load this discussion.')
    } finally {
      setLoading(false)
    }
  }, [id, supabase])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    if (!supabase || !user) {
      setOwnName(null)
      return
    }
    void loadOwnName(supabase, user.id)
      .then((name) => {
        setOwnName(name)
        if (name) setNameDraft(name)
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load your name.'))
  }, [supabase, user])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await action()
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  async function onReply(event: React.FormEvent) {
    event.preventDefault()
    if (!user || !supabase) {
      setAuthOpen(true)
      return
    }
    if (!ownName) {
      setError('Add a display name before replying.')
      return
    }
    await run(async () => {
      await addPost(supabase, id, user.id, reply)
      setReply('')
    })
  }

  const back = data?.group ? `/community/group/${data.group.id}` : '/community'
  const backLabel = data?.group?.name || data?.forum?.name || 'Community'

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <Link href={back} className="text-sm text-accent hover:underline">
          {backLabel}
        </Link>
        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
        {loading && <p className="mt-6 text-sm text-muted-foreground">Loading discussion…</p>}
        {missing && <p className="mt-6 text-muted-foreground">This discussion is no longer here.</p>}
        {data && (
          <>
            <header className="mt-4 mb-8">
              <h1 className="text-3xl font-serif text-foreground mb-2">{data.thread.title}</h1>
              <p className="text-sm text-muted-foreground">
                {displayName(data.names, data.thread.author_id)} · {formatWhen(data.thread.created_at)}
              </p>
              {user?.id === data.thread.author_id && (
                <Button
                  className="mt-4"
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    if (!supabase) return
                    void run(async () => {
                      await deleteThread(supabase, data.thread.id)
                      router.push(back)
                    })
                  }}
                >
                  Delete discussion
                </Button>
              )}
            </header>
            <div className="space-y-4">
              {data.posts.map((post, index) => {
                const votes = data.votes.filter((vote) => vote.post_id === post.id)
                const mine = user ? votes.some((vote) => vote.user_id === user.id) : false
                return (
                  <Card key={post.id}>
                    <CardContent className="pt-6">
                      <p className="whitespace-pre-wrap text-foreground mb-4">{post.body}</p>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                        <span>{displayName(data.names, post.author_id)}</span>
                        <span>{formatWhen(post.created_at)}</span>
                        <Button
                          size="sm"
                          variant={mine ? 'default' : 'ghost'}
                          disabled={busy}
                          onClick={() => {
                            if (!user || !supabase) {
                              setAuthOpen(true)
                              return
                            }
                            void run(() => toggleVote(supabase, post.id, user.id, mine))
                          }}
                        >
                          <ThumbsUp className="w-4 h-4" />
                          {votes.length}
                        </Button>
                        {user?.id === post.author_id && index > 0 && (
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={busy}
                            onClick={() => supabase && run(() => deletePost(supabase, post.id))}
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {user && !ownName && (
              <form
                className="mt-8 flex flex-col gap-3 sm:flex-row"
                onSubmit={(event) => {
                  event.preventDefault()
                  if (!supabase || !user) return
                  void run(async () => {
                    await saveDisplayName(supabase, user.id, nameDraft)
                    setOwnName(nameDraft.trim())
                  })
                }}
              >
                <input
                  className="flex-1 h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                  value={nameDraft}
                  onChange={(event) => setNameDraft(event.target.value)}
                  placeholder="Display name"
                  maxLength={60}
                />
                <Button type="submit" disabled={busy}>
                  Save name
                </Button>
              </form>
            )}

            <form onSubmit={onReply} className="mt-8 space-y-3">
              <Textarea
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                rows={5}
                placeholder={user ? 'Write a reply' : 'Sign in to reply'}
              />
              <Button type="submit" disabled={busy}>
                {user ? 'Reply' : 'Sign in to reply'}
              </Button>
            </form>
          </>
        )}
      </div>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  )
}
