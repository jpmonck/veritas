import type { SupabaseClient } from '@supabase/supabase-js'

export type Forum = {
  id: string
  slug: string
  name: string
  description: string
}

export type ThreadRow = {
  id: string
  forum_id: string | null
  group_id: string | null
  author_id: string
  title: string
  created_at: string
  updated_at: string
}

export type PostRow = {
  id: string
  thread_id: string
  author_id: string
  body: string
  created_at: string
}

export type VoteRow = {
  post_id: string
  user_id: string
}

export type GroupRow = {
  id: string
  leader_id: string
  name: string
  description: string
  current_passage: string
  weekly_focus: string
  next_meeting_at: string | null
  created_at: string
}

export type MemberRow = {
  group_id: string
  user_id: string
  role: 'member' | 'leader'
}

export type EventRow = {
  id: string
  host_id: string
  title: string
  description: string
  starts_at: string
  ends_at: string | null
  link: string | null
}

export type RsvpRow = {
  event_id: string
  user_id: string
}

export type HubData = {
  forums: Forum[]
  threads: ThreadRow[]
  posts: PostRow[]
  votes: VoteRow[]
  groups: GroupRow[]
  members: MemberRow[]
  events: EventRow[]
  rsvps: RsvpRow[]
  names: Record<string, string>
  forumCounts: Record<string, number>
}

const FORUM_ORDER = [
  'research-exegesis',
  'content-creation',
  'theological-discussion',
  'technical-support',
  'feature-requests',
  'academic-collaboration',
]

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message)
}

export function displayName(names: Record<string, string>, userId: string) {
  return names[userId] || 'Member'
}

export function formatWhen(iso: string | null | undefined) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function excerpt(body: string, max = 280) {
  const clean = body.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).trimEnd()}…`
}

export function safeLink(value: string | null) {
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.toString()
  } catch {
    return null
  }
  return null
}

async function namesFor(supabase: SupabaseClient, ids: string[]) {
  const unique = [...new Set(ids)].filter(Boolean)
  if (!unique.length) return {}
  const { data, error } = await supabase
    .from('community_profiles')
    .select('user_id, display_name')
    .in('user_id', unique)
  fail(error)
  const names: Record<string, string> = {}
  for (const row of data || []) names[row.user_id] = row.display_name
  return names
}

export async function loadOwnName(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from('community_profiles')
    .select('display_name')
    .eq('user_id', userId)
    .maybeSingle()
  fail(error)
  return (data?.display_name as string | undefined) ?? null
}

export async function saveDisplayName(supabase: SupabaseClient, userId: string, name: string) {
  const displayName = name.trim()
  if (displayName.length < 2 || displayName.length > 60) {
    throw new Error('Use a name between 2 and 60 characters.')
  }
  const existing = await supabase
    .from('community_profiles')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()
  fail(existing.error)
  const write = existing.data
    ? supabase
        .from('community_profiles')
        .update({ display_name: displayName, updated_at: new Date().toISOString() })
        .eq('user_id', userId)
    : supabase.from('community_profiles').insert({ user_id: userId, display_name: displayName })
  const { error } = await write
  fail(error)
}

export async function loadHub(supabase: SupabaseClient): Promise<HubData> {
  const [forumsRes, threadsRes, countsRes, groupsRes, membersRes, eventsRes, rsvpsRes] = await Promise.all([
    supabase.from('community_forums').select('id, slug, name, description'),
    supabase
      .from('community_threads')
      .select('id, forum_id, group_id, author_id, title, created_at, updated_at')
      .not('forum_id', 'is', null)
      .order('updated_at', { ascending: false })
      .limit(40),
    supabase.from('community_threads').select('forum_id').not('forum_id', 'is', null),
    supabase
      .from('community_groups')
      .select('id, leader_id, name, description, current_passage, weekly_focus, next_meeting_at, created_at')
      .order('created_at', { ascending: false }),
    supabase.from('community_group_members').select('group_id, user_id, role'),
    supabase
      .from('community_events')
      .select('id, host_id, title, description, starts_at, ends_at, link')
      .order('starts_at', { ascending: true }),
    supabase.from('community_event_rsvps').select('event_id, user_id'),
  ])
  fail(forumsRes.error)
  fail(threadsRes.error)
  fail(countsRes.error)
  fail(groupsRes.error)
  fail(membersRes.error)
  fail(eventsRes.error)
  fail(rsvpsRes.error)

  const threads = (threadsRes.data || []) as ThreadRow[]
  const posts = await postsFor(supabase, threads.map((thread) => thread.id))
  const votes = await votesFor(supabase, posts.map((post) => post.id))
  const groups = (groupsRes.data || []) as GroupRow[]
  const events = (eventsRes.data || []) as EventRow[]
  const names = await namesFor(supabase, [
    ...threads.map((thread) => thread.author_id),
    ...posts.map((post) => post.author_id),
    ...groups.map((group) => group.leader_id),
    ...events.map((event) => event.host_id),
  ])
  const forums = ((forumsRes.data || []) as Forum[]).sort(
    (a, b) => FORUM_ORDER.indexOf(a.slug) - FORUM_ORDER.indexOf(b.slug),
  )
  const forumCounts: Record<string, number> = {}
  for (const row of countsRes.data || []) {
    const forumId = row.forum_id as string | null
    if (!forumId) continue
    forumCounts[forumId] = (forumCounts[forumId] || 0) + 1
  }

  return {
    forums,
    threads,
    posts,
    votes,
    groups,
    members: (membersRes.data || []) as MemberRow[],
    events,
    rsvps: (rsvpsRes.data || []) as RsvpRow[],
    names,
    forumCounts,
  }
}

async function postsFor(supabase: SupabaseClient, threadIds: string[]) {
  if (!threadIds.length) return [] as PostRow[]
  const { data, error } = await supabase
    .from('community_posts')
    .select('id, thread_id, author_id, body, created_at')
    .in('thread_id', threadIds)
    .order('created_at', { ascending: true })
  fail(error)
  return (data || []) as PostRow[]
}

async function votesFor(supabase: SupabaseClient, postIds: string[]) {
  if (!postIds.length) return [] as VoteRow[]
  const { data, error } = await supabase.from('community_votes').select('post_id, user_id').in('post_id', postIds)
  fail(error)
  return (data || []) as VoteRow[]
}

export async function loadThread(supabase: SupabaseClient, id: string) {
  const threadRes = await supabase
    .from('community_threads')
    .select('id, forum_id, group_id, author_id, title, created_at, updated_at')
    .eq('id', id)
    .maybeSingle()
  fail(threadRes.error)
  const thread = threadRes.data as ThreadRow | null
  if (!thread) return null

  const posts = await postsFor(supabase, [thread.id])
  const votes = await votesFor(supabase, posts.map((post) => post.id))
  let forum: Forum | null = null
  let group: GroupRow | null = null
  if (thread.forum_id) {
    const forumRes = await supabase
      .from('community_forums')
      .select('id, slug, name, description')
      .eq('id', thread.forum_id)
      .maybeSingle()
    fail(forumRes.error)
    forum = (forumRes.data as Forum | null) ?? null
  }
  if (thread.group_id) {
    const groupRes = await supabase
      .from('community_groups')
      .select('id, leader_id, name, description, current_passage, weekly_focus, next_meeting_at, created_at')
      .eq('id', thread.group_id)
      .maybeSingle()
    fail(groupRes.error)
    group = (groupRes.data as GroupRow | null) ?? null
  }
  const names = await namesFor(supabase, [thread.author_id, ...posts.map((post) => post.author_id)])
  return { thread, posts, votes, forum, group, names }
}

export async function loadGroup(supabase: SupabaseClient, id: string) {
  const groupRes = await supabase
    .from('community_groups')
    .select('id, leader_id, name, description, current_passage, weekly_focus, next_meeting_at, created_at')
    .eq('id', id)
    .maybeSingle()
  fail(groupRes.error)
  const group = groupRes.data as GroupRow | null
  if (!group) return null

  const [membersRes, threadsRes] = await Promise.all([
    supabase.from('community_group_members').select('group_id, user_id, role').eq('group_id', id),
    supabase
      .from('community_threads')
      .select('id, forum_id, group_id, author_id, title, created_at, updated_at')
      .eq('group_id', id)
      .order('updated_at', { ascending: false }),
  ])
  fail(membersRes.error)
  fail(threadsRes.error)
  const members = (membersRes.data || []) as MemberRow[]
  const threads = (threadsRes.data || []) as ThreadRow[]
  const names = await namesFor(supabase, [
    group.leader_id,
    ...members.map((member) => member.user_id),
    ...threads.map((thread) => thread.author_id),
  ])
  return { group, members, threads, names }
}

export async function createThread(
  supabase: SupabaseClient,
  input: { forumId?: string; groupId?: string; authorId: string; title: string; body: string },
) {
  const title = input.title.trim()
  const body = input.body.trim()
  if (title.length < 3 || title.length > 200) throw new Error('Give the discussion a title of at least 3 characters.')
  if (!body || body.length > 20000) throw new Error('Write a message to start the discussion.')
  const { data, error } = await supabase
    .from('community_threads')
    .insert({
      forum_id: input.forumId ?? null,
      group_id: input.groupId ?? null,
      author_id: input.authorId,
      title,
    })
    .select('id')
    .single()
  fail(error)
  if (!data) throw new Error('The discussion could not be created.')
  const threadId = data.id as string
  const post = await supabase.from('community_posts').insert({
    thread_id: threadId,
    author_id: input.authorId,
    body,
  })
  if (post.error) {
    await supabase.from('community_threads').delete().eq('id', threadId)
    throw new Error(post.error.message)
  }
  return threadId
}

export async function addPost(supabase: SupabaseClient, threadId: string, authorId: string, body: string) {
  const text = body.trim()
  if (!text || text.length > 20000) throw new Error('Write a reply before sending it.')
  const { error } = await supabase.from('community_posts').insert({
    thread_id: threadId,
    author_id: authorId,
    body: text,
  })
  fail(error)
}

export async function deleteThread(supabase: SupabaseClient, threadId: string) {
  const { error } = await supabase.from('community_threads').delete().eq('id', threadId)
  fail(error)
}

export async function deletePost(supabase: SupabaseClient, postId: string) {
  const { error } = await supabase.from('community_posts').delete().eq('id', postId)
  fail(error)
}

export async function toggleVote(supabase: SupabaseClient, postId: string, userId: string, alreadyVoted: boolean) {
  const write = alreadyVoted
    ? supabase.from('community_votes').delete().eq('post_id', postId).eq('user_id', userId)
    : supabase.from('community_votes').insert({ post_id: postId, user_id: userId })
  const { error } = await write
  fail(error)
}

export async function createGroup(
  supabase: SupabaseClient,
  input: {
    leaderId: string
    name: string
    description: string
    passage: string
    focus: string
    meeting: string
  },
) {
  const name = input.name.trim()
  if (name.length < 3 || name.length > 120) throw new Error('Name the group with at least 3 characters.')
  const meeting = input.meeting ? new Date(input.meeting) : null
  if (input.meeting && (!meeting || Number.isNaN(meeting.getTime()))) {
    throw new Error('Enter a valid meeting time.')
  }
  const { data, error } = await supabase
    .from('community_groups')
    .insert({
      leader_id: input.leaderId,
      name,
      description: input.description.trim(),
      current_passage: input.passage.trim(),
      weekly_focus: input.focus.trim(),
      next_meeting_at: meeting ? meeting.toISOString() : null,
    })
    .select('id')
    .single()
  fail(error)
  if (!data) throw new Error('The group could not be created.')
  return data.id as string
}

export async function updateGroup(
  supabase: SupabaseClient,
  id: string,
  input: { description: string; passage: string; focus: string; meeting: string },
) {
  const meeting = input.meeting ? new Date(input.meeting) : null
  if (input.meeting && (!meeting || Number.isNaN(meeting.getTime()))) {
    throw new Error('Enter a valid meeting time.')
  }
  const { error } = await supabase
    .from('community_groups')
    .update({
      description: input.description.trim(),
      current_passage: input.passage.trim(),
      weekly_focus: input.focus.trim(),
      next_meeting_at: meeting ? meeting.toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
  fail(error)
}

export async function joinGroup(supabase: SupabaseClient, groupId: string, userId: string) {
  const { error } = await supabase.from('community_group_members').insert({
    group_id: groupId,
    user_id: userId,
    role: 'member',
  })
  fail(error)
}

export async function leaveGroup(supabase: SupabaseClient, groupId: string, userId: string) {
  const { error } = await supabase
    .from('community_group_members')
    .delete()
    .eq('group_id', groupId)
    .eq('user_id', userId)
  fail(error)
}

export async function createEvent(
  supabase: SupabaseClient,
  input: { hostId: string; title: string; description: string; starts: string; link: string },
) {
  const title = input.title.trim()
  if (title.length < 3 || title.length > 160) throw new Error('Give the event a title of at least 3 characters.')
  const starts = new Date(input.starts)
  if (!input.starts || Number.isNaN(starts.getTime())) throw new Error('Choose when the event starts.')
  const link = input.link.trim()
  if (link && !safeLink(link)) throw new Error('Use a full http or https link.')
  const { data, error } = await supabase
    .from('community_events')
    .insert({
      host_id: input.hostId,
      title,
      description: input.description.trim(),
      starts_at: starts.toISOString(),
      link: link || null,
    })
    .select('id')
    .single()
  fail(error)
  if (!data) throw new Error('The event could not be created.')
  return data.id as string
}

export async function toggleRsvp(supabase: SupabaseClient, eventId: string, userId: string, alreadyGoing: boolean) {
  const write = alreadyGoing
    ? supabase.from('community_event_rsvps').delete().eq('event_id', eventId).eq('user_id', userId)
    : supabase.from('community_event_rsvps').insert({ event_id: eventId, user_id: userId })
  const { error } = await write
  fail(error)
}
