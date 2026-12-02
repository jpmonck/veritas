import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { chapterRoutes } from '@/lib/seo/chapter-sitemap'
import {
  DOC_PATHS,
  LIBRARY_ROUTES,
  STATIC_ROUTES,
  educationRoutes,
} from '@/lib/seo/sitemap-sources'

/**
 * A conversation is private, per-user and not indexable. It therefore has one
 * address of its own (`/study/<id>`, a path rather than a query string) and no
 * second canonical for the chat surface: the chat keeps `canonical: '/'`, the
 * thread declares `noindex, follow`, and the sitemap never learns the route.
 *
 * `tests/seo/lexicon-query-strings.test.ts` already fails any emitted `href`
 * carrying the query spellings the repo deleted. This file pins the choices
 * that guard cannot see: metadata, sitemap membership, and the client's use of
 * a path address with `pushState`.
 */
function source(file: string): string {
  return readFileSync(join(process.cwd(), file), 'utf8')
}

const conversationPage = source('app/study/[id]/page.tsx')

describe('the conversation address does not become an indexable second chat', () => {
  it('declares noindex, follow and no canonical on the thread route', () => {
    expect(conversationPage).toMatch(/robots:\s*\{\s*index:\s*false,\s*follow:\s*true\s*\}/)
    // `pageMetadata` always adds `alternates.canonical`; the thread must not.
    expect(conversationPage).not.toContain('pageMetadata')
    expect(conversationPage).not.toMatch(/canonical:\s*['"`]/)
    expect(conversationPage).not.toContain('alternates')
  })

  it('keeps the chat surface itself canonical at /', () => {
    expect(source('app/study/page.tsx')).toContain("alternates: { canonical: '/' }")
    // The home page's `pageMetadata` call is the canonical declaration there.
    expect(source('app/page.tsx')).toContain("path: '/'")
  })

  it('is absent from every sitemap source', () => {
    const paths = [
      ...STATIC_ROUTES.map((route) => route.path),
      ...DOC_PATHS,
      ...LIBRARY_ROUTES.map((route) => route.path),
      ...educationRoutes().map((route) => route.path),
      ...chapterRoutes().map((route) => route.path),
    ]
    expect(paths.filter((path) => path === '/study' || path.startsWith('/study/'))).toEqual([])
  })

  it('addresses a thread with a path and puts it in history with pushState', () => {
    const chat = source('components/study-chat.tsx')
    expect(chat).toContain('studyConversationPath(')
    expect(chat).toContain('window.history.pushState')
    expect(chat).not.toContain('/?conversation=')
  })
})
