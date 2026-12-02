import { describe, expect, it } from 'vitest'

import {
  studyConversationIdFromPath,
  studyConversationPath,
} from '@/lib/chat/study-address'

const ID = '11111111-1111-4111-8111-111111111111'

describe('the Ask thread address', () => {
  it('is a path, not a query string', () => {
    // Query-string addresses are the measured duplicate-page class this repo
    // deleted (`/study?q=`, `/search?category=`, `?language=`). A thread is
    // private, but it needs no query spelling either.
    expect(studyConversationPath(ID)).toBe(`/study/${ID}`)
    expect(studyConversationPath(ID)).not.toContain('?')
  })

  it('escapes the id as one path segment', () => {
    expect(studyConversationPath('a/b c')).toBe('/study/a%2Fb%20c')
  })

  it('round-trips an id from the path', () => {
    expect(studyConversationIdFromPath(`/study/${ID}`)).toBe(ID)
    expect(studyConversationIdFromPath(`/study/${ID}/`)).toBe(ID)
  })

  it('reads the chat surface and unrelated paths as no thread', () => {
    for (const pathname of ['/', '/study', '/study/', '/search', '/read/genesis/1']) {
      expect(studyConversationIdFromPath(pathname)).toBeNull()
    }
  })

  it('does not accept a nested path or a malformed escape as a thread', () => {
    expect(studyConversationIdFromPath('/study/a/b')).toBeNull()
    expect(studyConversationIdFromPath('/study/%E0%A4%A')).toBeNull()
  })
})
