/**
 * The Church-Father retrieval tool is the deterministic half of historical
 * search: it runs before any model writes prose. It must reach a work by title
 * and author as well as by body text, order its rows deterministically, and
 * never let a topic inject the PostgREST `or` filter grammar.
 *
 * The tool is defined inline inside a Mastra agent, so the contract is pinned at
 * the source boundary (the same pattern as the reader tests) rather than by
 * starting the agent. The database-side coverage is measured separately in
 * `docs/audits/2026-11-23-library-breadth-3.md`.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('historical retrieval covers work and author names', () => {
  const source = readFileSync(join(process.cwd(), 'lib/agents/historical-agent.ts'), 'utf8')

  it('matches the topic against prose, work title and author', () => {
    expect(source).toContain('full_text.ilike.%${topic}%')
    expect(source).toContain('work_title.ilike.%${topic}%')
    expect(source).toContain('author.ilike.%${topic}%')
    expect(source).toContain('topics.cs.{${topic}}')
  })

  it('orders before limiting so the same query returns the same rows', () => {
    expect(source).toMatch(/\.order\('author', \{ ascending: true \}\)[\s\S]{0,400}\.limit\(10\)/)
  })

  it('strips PostgREST filter punctuation from the topic', () => {
    expect(source).toContain('context.topic.replace(/[%_,()]/g, ')
  })
})
