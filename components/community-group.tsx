'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { AuthModal } from '@/components/auth-modal'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/contexts/auth-context'
import { createClient } from '@/lib/supabase/client'
import {
  createThread,
  displayName,
  formatWhen,
  joinGroup,
  leaveGroup,
  loadGroup,
  loadOwnName,
  saveDisplayName,
  updateGroup,
  type GroupRow,
  type MemberRow,
  type ThreadRow,
} from '@/lib/community'

function meetingValue(iso: string | null) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 16)
}

export function CommunityGroup({ id }: { id: string }) {
  const { user } = useAuth()
  const supabase = useMemo(() => createClient(), [])
  const [group, setGroup] = useState<GroupRow | null>(null)
  const [members, setMembers] = useState<MemberRow[]>([])
  const [threads, setThreads] = useState<ThreadRow[]>([])
  const [names, setNames] = useState<Record<string, string>>({})
  const [missing, setMissing] = useState(false)
  const [ownName, setOwnName] = useState<string | null>(null)
  const [nameDraft, setNameDraft] = useState('')
  const [description, setDescription] = useState('')
  const [passage, setPassage] = useState('')
  const [focus, setFocus] = useState('')
  const [meeting, setMeeting] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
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
      const loaded = await loadGroup(supabase, id)
      if (!loaded) {
        setMissing(true)
        setGroup(null)
      } else {
        setGroup(loaded.group)
        setMembers(loaded.members)
        setThreads(loaded.threads)
        setNames(loaded.names)
        setDescription(loaded.group.description)
        setPassage(loaded.group.current_passage)
        setFocus(loaded.group.weekly_focus)
        setMeeting(meetingValue(loaded.group.next_meeting_at))
        setMissing(false)
      }
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load this group.')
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

  const mine = user ? members.find((member) => member.user_id === user.id) : undefined
  const leading = mine?.role === 'leader'

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <Link href="/community#study-groups" className="text-sm text-accent hover:underline">
          Study groups
        </Link>
        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
        {loading && <p className="mt-6 text-sm text-muted-foreground">Loading group…</p>}
        {missing && <p className="mt-6 text-muted-foreground">This group is no longer here.</p>}
        {group && (
          <>
            <header className="mt-4 mb-8">
              <h1 className="text-3xl font-serif text-foreground mb-2">{group.name}</h1>
              <p className="text-sm text-muted-foreground">
                Led by {displayName(names, group.leader_id)} · {members.length}{' '}
                {members.length === 1 ? 'member' : 'members'}
              </p>
              <div className="mt-4">
                {leading ? null : mine ? (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => user && supabase && run(() => leaveGroup(supabase, group.id, user.id))}
                  >
                    Leave group
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    disabled={busy}
                    onClick={() => {
                      if (!user || !supabase) {
                        setAuthOpen(true)
                        return
                      }
                      void run(() => joinGroup(supabase, group.id, user.id))
                    }}
                  >
                    Join group
                  </Button>
                )}
              </div>
            </header>

            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="font-serif text-xl">This week</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {leading ? (
                  <form
                    className="space-y-3"
                    onSubmit={(event) => {
                      event.preventDefault()
                      if (!supabase) return
                      void run(() => updateGroup(supabase, group.id, { description, passage, focus, meeting }))
                    }}
                  >
                    <div className="space-y-2">
                      <Label htmlFor="edit-description">Description</Label>
                      <Textarea id="edit-description" value={description} onChange={(event) => setDescription(event.target.value)} rows={3} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="edit-passage">Current passage</Label>
                      <Input id="edit-passage" value={passage} onChange={(event) => setPassage(event.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="edit-focus">Focus</Label>
                      <Input id="edit-focus" value={focus} onChange={(event) => setFocus(event.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="edit-meeting">Next meeting</Label>
                      <Input id="edit-meeting" type="datetime-local" value={meeting} onChange={(event) => setMeeting(event.target.value)} />
                    </div>
                    <Button type="submit" disabled={busy}>
                      Save
                    </Button>
                  </form>
                ) : (
                  <>
                    {group.description && <p className="text-muted-foreground">{group.description}</p>}
                    {group.current_passage && (
                      <p className="text-muted-foreground">
                        <span className="font-semibold text-foreground">Passage: </span>
                        {group.current_passage}
                      </p>
                    )}
                    {group.weekly_focus && (
                      <p className="text-muted-foreground">
                        <span className="font-semibold text-foreground">Focus: </span>
                        {group.weekly_focus}
                      </p>
                    )}
                    {group.next_meeting_at && (
                      <p className="text-muted-foreground">Next meeting {formatWhen(group.next_meeting_at)}</p>
                    )}
                    {!group.description && !group.current_passage && !group.weekly_focus && (
                      <p className="text-muted-foreground">The leader has not added a passage yet.</p>
                    )}
                  </>
                )}
              </CardContent>
            </Card>

            <h2 className="text-2xl font-serif mb-4">Discussions</h2>
            {threads.length === 0 && <p className="text-muted-foreground mb-4">No discussions in this group yet.</p>}
            <div className="space-y-3 mb-8">
              {threads.map((thread) => (
                <Card key={thread.id}>
                  <CardContent className="pt-6">
                    <Link href={`/community/discussion/${thread.id}`} className="font-serif text-lg hover:text-accent">
                      {thread.title}
                    </Link>
                    <p className="text-sm text-muted-foreground mt-1">
                      {displayName(names, thread.author_id)} · {formatWhen(thread.updated_at)}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {mine && user && !ownName && (
              <form
                className="mb-4 flex flex-col gap-3 sm:flex-row"
                onSubmit={(event) => {
                  event.preventDefault()
                  if (!supabase) return
                  void run(async () => {
                    await saveDisplayName(supabase, user.id, nameDraft)
                    setOwnName(nameDraft.trim())
                  })
                }}
              >
                <Input value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} placeholder="Display name" maxLength={60} />
                <Button type="submit" disabled={busy}>
                  Save name
                </Button>
              </form>
            )}

            {mine ? (
              <form
                className="space-y-3"
                onSubmit={(event) => {
                  event.preventDefault()
                  if (!user || !supabase) return
                  if (!ownName) {
                    setError('Add a display name before posting.')
                    return
                  }
                  void run(async () => {
                    await createThread(supabase, { groupId: group.id, authorId: user.id, title, body })
                    setTitle('')
                    setBody('')
                  })
                }}
              >
                <div className="space-y-2">
                  <Label htmlFor="group-thread-title">New discussion</Label>
                  <Input id="group-thread-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={200} />
                </div>
                <Textarea value={body} onChange={(event) => setBody(event.target.value)} rows={5} placeholder="Message" />
                <Button type="submit" disabled={busy}>
                  Post in this group
                </Button>
              </form>
            ) : (
              <p className="text-sm text-muted-foreground">Join the group to start a discussion.</p>
            )}
          </>
        )}
      </div>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  )
}
