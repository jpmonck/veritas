'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Calendar, MessageSquare, ThumbsUp } from 'lucide-react'
import { AuthModal } from '@/components/auth-modal'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/contexts/auth-context'
import { createClient } from '@/lib/supabase/client'
import {
  createEvent,
  createGroup,
  createThread,
  displayName,
  excerpt,
  formatWhen,
  joinGroup,
  leaveGroup,
  loadHub,
  loadOwnName,
  safeLink,
  saveDisplayName,
  toggleRsvp,
  type HubData,
  type PostRow,
} from '@/lib/community'

function firstPost(posts: PostRow[], threadId: string) {
  return posts.find((post) => post.thread_id === threadId) || null
}

export function CommunityHub() {
  const { user } = useAuth()
  const supabase = useMemo(() => createClient(), [])
  const [data, setData] = useState<HubData | null>(null)
  const [ownName, setOwnName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const [openForum, setOpenForum] = useState<string | null>(null)
  const [threadTitle, setThreadTitle] = useState('')
  const [threadBody, setThreadBody] = useState('')
  const [showGroup, setShowGroup] = useState(false)
  const [groupName, setGroupName] = useState('')
  const [groupDescription, setGroupDescription] = useState('')
  const [groupPassage, setGroupPassage] = useState('')
  const [groupFocus, setGroupFocus] = useState('')
  const [groupMeeting, setGroupMeeting] = useState('')
  const [showEvent, setShowEvent] = useState(false)
  const [eventTitle, setEventTitle] = useState('')
  const [eventDescription, setEventDescription] = useState('')
  const [eventStarts, setEventStarts] = useState('')
  const [eventLink, setEventLink] = useState('')

  const refresh = useCallback(async () => {
    if (!supabase) {
      setError('Community storage is not configured.')
      setLoading(false)
      return
    }
    try {
      const hub = await loadHub(supabase)
      setData(hub)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the community.')
    } finally {
      setLoading(false)
    }
  }, [supabase])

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

  function signedIn() {
    if (!user) {
      setAuthOpen(true)
      return false
    }
    return true
  }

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

  async function onSaveName(event: React.FormEvent) {
    event.preventDefault()
    if (!signedIn() || !supabase || !user) return
    await run(async () => {
      await saveDisplayName(supabase, user.id, nameDraft)
      setOwnName(nameDraft.trim())
    })
  }

  async function onCreateThread(event: React.FormEvent, forumId: string) {
    event.preventDefault()
    if (!signedIn() || !supabase || !user) return
    if (!ownName) {
      setError('Add a display name before posting.')
      return
    }
    await run(async () => {
      await createThread(supabase, {
        forumId,
        authorId: user.id,
        title: threadTitle,
        body: threadBody,
      })
      setThreadTitle('')
      setThreadBody('')
      setOpenForum(null)
    })
  }

  async function onCreateGroup(event: React.FormEvent) {
    event.preventDefault()
    if (!signedIn() || !supabase || !user) return
    if (!ownName) {
      setError('Add a display name before starting a group.')
      return
    }
    await run(async () => {
      await createGroup(supabase, {
        leaderId: user.id,
        name: groupName,
        description: groupDescription,
        passage: groupPassage,
        focus: groupFocus,
        meeting: groupMeeting,
      })
      setGroupName('')
      setGroupDescription('')
      setGroupPassage('')
      setGroupFocus('')
      setGroupMeeting('')
      setShowGroup(false)
    })
  }

  async function onCreateEvent(event: React.FormEvent) {
    event.preventDefault()
    if (!signedIn() || !supabase || !user) return
    if (!ownName) {
      setError('Add a display name before listing an event.')
      return
    }
    await run(async () => {
      await createEvent(supabase, {
        hostId: user.id,
        title: eventTitle,
        description: eventDescription,
        starts: eventStarts,
        link: eventLink,
      })
      setEventTitle('')
      setEventDescription('')
      setEventStarts('')
      setEventLink('')
      setShowEvent(false)
    })
  }

  const names = data?.names || {}

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-serif text-foreground mb-4">Community</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discussions, study groups, and events from people using Veritas.
          </p>
        </header>

        {error && <p className="mb-6 text-sm text-destructive text-center">{error}</p>}
        {loading && <p className="mb-6 text-sm text-muted-foreground text-center">Loading community…</p>}

        {user && !ownName && (
          <Card className="mb-10">
            <CardHeader>
              <CardTitle className="font-serif text-xl">What should people call you?</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSaveName} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-2">
                  <Label htmlFor="display-name">Display name</Label>
                  <Input
                    id="display-name"
                    value={nameDraft}
                    onChange={(event) => setNameDraft(event.target.value)}
                    maxLength={60}
                    placeholder="Your name"
                  />
                </div>
                <Button type="submit" disabled={busy}>
                  Save name
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        <section id="trending" className="mb-16 scroll-mt-24">
          <div className="flex items-center gap-2 mb-6">
            <MessageSquare className="w-5 h-5 text-accent" />
            <h2 className="text-2xl font-serif text-foreground">Recent discussions</h2>
          </div>
          {data && data.threads.length === 0 && (
            <p className="text-muted-foreground">No discussions yet. Start one in a forum below.</p>
          )}
          <div className="space-y-4">
            {data?.threads.map((thread) => {
              const opening = firstPost(data.posts, thread.id)
              const replies = data.posts.filter((post) => post.thread_id === thread.id).length - (opening ? 1 : 0)
              const votes = opening ? data.votes.filter((vote) => vote.post_id === opening.id).length : 0
              return (
                <Card key={thread.id}>
                  <CardHeader>
                    <CardTitle className="text-xl font-serif">
                      <Link href={`/community/discussion/${thread.id}`} className="hover:text-accent transition-colors">
                        {thread.title}
                      </Link>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {opening && <p className="text-muted-foreground mb-4">{excerpt(opening.body)}</p>}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <span>{displayName(names, thread.author_id)}</span>
                      <span>{formatWhen(thread.created_at)}</span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-4 h-4" />
                        {Math.max(replies, 0)} {replies === 1 ? 'reply' : 'replies'}
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="w-4 h-4" />
                        {votes}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-serif text-foreground mb-6">Forums</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.forums.map((forum) => {
              const count = data.forumCounts[forum.id] || 0
              const open = openForum === forum.id
              return (
                <Card key={forum.id}>
                  <CardHeader>
                    <CardTitle className="text-xl font-serif">{forum.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4 text-sm">{forum.description}</p>
                    <p className="text-sm text-muted-foreground mb-4">
                      {count} {count === 1 ? 'discussion' : 'discussions'}
                    </p>
                    <Button
                      className="w-full"
                      variant={open ? 'outline' : 'default'}
                      onClick={() => {
                        if (!signedIn()) return
                        setOpenForum(open ? null : forum.id)
                        setThreadTitle('')
                        setThreadBody('')
                      }}
                    >
                      {open ? 'Close' : 'Start a discussion'}
                    </Button>
                    {open && (
                      <form onSubmit={(event) => onCreateThread(event, forum.id)} className="mt-4 space-y-3">
                        <div className="space-y-2">
                          <Label htmlFor={`title-${forum.id}`}>Title</Label>
                          <Input
                            id={`title-${forum.id}`}
                            value={threadTitle}
                            onChange={(event) => setThreadTitle(event.target.value)}
                            maxLength={200}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`body-${forum.id}`}>Message</Label>
                          <Textarea
                            id={`body-${forum.id}`}
                            value={threadBody}
                            onChange={(event) => setThreadBody(event.target.value)}
                            rows={5}
                          />
                        </div>
                        <Button type="submit" disabled={busy}>
                          Post
                        </Button>
                      </form>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        <section id="study-groups" className="mb-16 scroll-mt-24">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-accent" />
              <h2 className="text-2xl font-serif text-foreground">Study groups</h2>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                if (!signedIn()) return
                setShowGroup((value) => !value)
              }}
            >
              {showGroup ? 'Close' : 'Start a group'}
            </Button>
          </div>
          {showGroup && (
            <Card className="mb-6">
              <CardContent className="pt-6">
                <form onSubmit={onCreateGroup} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="group-name">Name</Label>
                    <Input id="group-name" value={groupName} onChange={(event) => setGroupName(event.target.value)} maxLength={120} />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="group-description">Description</Label>
                    <Textarea
                      id="group-description"
                      value={groupDescription}
                      onChange={(event) => setGroupDescription(event.target.value)}
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="group-passage">Current passage</Label>
                    <Input id="group-passage" value={groupPassage} onChange={(event) => setGroupPassage(event.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="group-focus">This week&apos;s focus</Label>
                    <Input id="group-focus" value={groupFocus} onChange={(event) => setGroupFocus(event.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="group-meeting">Next meeting</Label>
                    <Input
                      id="group-meeting"
                      type="datetime-local"
                      value={groupMeeting}
                      onChange={(event) => setGroupMeeting(event.target.value)}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Button type="submit" disabled={busy}>
                      Create group
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
          {data && data.groups.length === 0 && (
            <p className="text-muted-foreground">No study groups yet.</p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data?.groups.map((group) => {
              const members = data.members.filter((member) => member.group_id === group.id)
              const mine = user ? members.find((member) => member.user_id === user.id) : undefined
              return (
                <Card key={group.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <CardTitle className="font-serif">
                        <Link href={`/community/group/${group.id}`} className="hover:text-accent transition-colors">
                          {group.name}
                        </Link>
                      </CardTitle>
                      <span className="bg-accent/20 text-accent px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap">
                        {members.length} {members.length === 1 ? 'member' : 'members'}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {group.description && <p className="text-sm text-muted-foreground">{group.description}</p>}
                    {group.current_passage && (
                      <p className="text-sm text-muted-foreground">
                        <span className="font-semibold text-foreground">Passage: </span>
                        {group.current_passage}
                      </p>
                    )}
                    {group.weekly_focus && (
                      <p className="text-sm text-muted-foreground">
                        <span className="font-semibold text-foreground">Focus: </span>
                        {group.weekly_focus}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      Led by {displayName(names, group.leader_id)}
                      {group.next_meeting_at ? ` · Next meeting ${formatWhen(group.next_meeting_at)}` : ''}
                    </p>
                    {mine?.role === 'leader' ? (
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/community/group/${group.id}`}>Open group</Link>
                      </Button>
                    ) : mine ? (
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
                          if (!signedIn() || !supabase || !user) return
                          void run(() => joinGroup(supabase, group.id, user.id))
                        }}
                      >
                        Join group
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        <section id="events" className="mb-16 scroll-mt-24">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-accent" />
              <h2 className="text-2xl font-serif text-foreground">Events</h2>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                if (!signedIn()) return
                setShowEvent((value) => !value)
              }}
            >
              {showEvent ? 'Close' : 'List an event'}
            </Button>
          </div>
          {showEvent && (
            <Card className="mb-6">
              <CardContent className="pt-6">
                <form onSubmit={onCreateEvent} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="event-title">Title</Label>
                    <Input id="event-title" value={eventTitle} onChange={(event) => setEventTitle(event.target.value)} maxLength={160} />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="event-description">Description</Label>
                    <Textarea
                      id="event-description"
                      value={eventDescription}
                      onChange={(event) => setEventDescription(event.target.value)}
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="event-starts">Starts</Label>
                    <Input
                      id="event-starts"
                      type="datetime-local"
                      value={eventStarts}
                      onChange={(event) => setEventStarts(event.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="event-link">Link</Label>
                    <Input
                      id="event-link"
                      value={eventLink}
                      onChange={(event) => setEventLink(event.target.value)}
                      placeholder="https://"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Button type="submit" disabled={busy}>
                      Publish event
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
          {data && data.events.length === 0 && <p className="text-muted-foreground">No events listed.</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data?.events.map((event) => {
              const going = data.rsvps.filter((rsvp) => rsvp.event_id === event.id)
              const mine = user ? going.some((rsvp) => rsvp.user_id === user.id) : false
              const link = safeLink(event.link)
              return (
                <Card key={event.id}>
                  <CardHeader>
                    <CardTitle className="font-serif text-lg">{event.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <p className="text-muted-foreground">{formatWhen(event.starts_at)}</p>
                    {event.description && <p className="text-muted-foreground">{event.description}</p>}
                    <p className="text-muted-foreground">Hosted by {displayName(names, event.host_id)}</p>
                    {link && (
                      <a href={link} className="text-accent hover:underline" target="_blank" rel="noreferrer">
                        Event link
                      </a>
                    )}
                    <div className="pt-2">
                      <Button
                        size="sm"
                        variant={mine ? 'outline' : 'default'}
                        disabled={busy}
                        onClick={() => {
                          if (!signedIn() || !supabase || !user) return
                          void run(() => toggleRsvp(supabase, event.id, user.id, mine))
                        }}
                      >
                        {mine ? 'Cancel RSVP' : 'RSVP'} · {going.length}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Community guidelines</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-muted-foreground">
              <li>Speak respectfully across theological traditions.</li>
              <li>Cite the passage or source you are discussing.</li>
              <li>Use your own name, and post as yourself.</li>
              <li>Build up the people reading with you.</li>
            </ul>
          </CardContent>
        </Card>

        {!user && (
          <div className="text-center mt-12">
            <h3 className="text-2xl font-serif text-foreground mb-4">Join the conversation</h3>
            <p className="text-muted-foreground mb-6">Sign in to post, start a group, or RSVP.</p>
            <Button onClick={() => setAuthOpen(true)}>Sign in</Button>
          </div>
        )}
      </div>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  )
}
