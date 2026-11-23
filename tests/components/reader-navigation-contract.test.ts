/**
 * The Bible reader's keyboard and touch contract.
 *
 * The chapter reader is a client component whose arrow-key navigation changes
 * the page without moving focus. A screen reader therefore depends on an
 * accessible name for the icon-only Previous/Next controls and on a live region
 * that announces the new chapter. The dark chapter route repeats the same
 * requirement for its text links, which must also offer a 44px touch height.
 *
 * These are source bounds because the reader needs a live chapter request to
 * render; the assertion is deliberately about the markup contract, not the
 * fetch. A regression is silent on screen, so it is pinned here.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()

function source(path: string): string {
  return readFileSync(join(root, path), 'utf8')
}

describe('Bible reader accessibility contract', () => {
  const reader = source('components/bible-reader.tsx')

  it('names the icon-only chapter controls and gives them 44px targets', () => {
    expect(reader).toContain("aria-label={t('reader.nav.previous', 'Previous chapter')}")
    expect(reader).toContain("aria-label={t('reader.nav.next', 'Next chapter')}")
    expect(reader).toMatch(/className="h-11 w-11"\s+aria-label=\{t\('reader\.nav\.previous'/)
    expect(reader).toMatch(/className="h-11 w-11"\s+aria-label=\{t\('reader\.nav\.next'/)
  })

  it('announces the loaded chapter in a polite live region', () => {
    expect(reader).toContain('role="status"')
    expect(reader).toContain('aria-live="polite"')
    expect(reader).toContain('reader.status.loading')
    expect(reader).toMatch(/aria-live="polite"[\s\S]{0,220}\$\{selectedBookLabel\} \$\{selectedChapter\}/)
  })

  it('keeps arrow-key navigation off form fields and interlinear tokens', () => {
    expect(reader).toContain("event.key === 'ArrowLeft'")
    expect(reader).toContain("event.key === 'ArrowRight'")
    expect(reader).toContain("target.closest('[data-interlinear-tokens]')")
    expect(reader).toContain("['input', 'textarea', 'select'].includes(tagName)")
  })

  it('gives the chapter route previous/next links a 44px touch height', () => {
    const passage = source('components/chapter-passage.tsx')
    expect(passage.match(/inline-flex min-h-11 items-center/g)).toHaveLength(2)
    expect(passage).toContain('rel="prev"')
    expect(passage).toContain('rel="next"')
  })
})
