/**
 * The verse pane may never be blank without an explanation.
 *
 * Defect: an ESV chapter read on the slow per-verse path exceeded the reader's
 * 30 s client timeout. The traditional-edition catch returned silently on
 * `AbortError`, so the reader saw an empty pane and no error — the same class
 * of silent absence as the AIV truncation bug, on the default edition.
 *
 * These are source-level guards: the invariant is about the failure branch
 * itself, which a rendering unit test would have to reproduce by faking a
 * timeout. Every copy key named here is also asserted in all five locales by
 * `reader-localisation.test.ts`.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const SOURCE = readFileSync(join(process.cwd(), 'components/bible-reader.tsx'), 'utf8')

describe('reader chapter load failure', () => {
  it('does not swallow an abort as if the pane had been filled', () => {
    expect(SOURCE).not.toContain(
      "if (controller.signal.aborted || error.name === 'AbortError')",
    )
    expect(SOURCE).toContain('reader.error.timeout')
  })

  it('names an empty payload instead of rendering nothing', () => {
    expect(SOURCE).toContain('reader.error.emptyChapter')
    expect(SOURCE).toMatch(/data\.verses\.length === 0/)
  })

  it('offers retry, the server-rendered chapter, and another edition', () => {
    expect(SOURCE).toContain('reader.error.retry')
    expect(SOURCE).toContain('reader.error.openServerRendered')
    expect(SOURCE).toContain('reader.error.switchEdition')
    expect(SOURCE).toContain('passagePath(currentBook, selectedChapter)')
    expect(SOURCE).toMatch(/onClick=\{\(\) => loadChapter\(\)\}/)
  })

  it('keeps the chapter request timeout in one named constant', () => {
    expect(SOURCE).toContain('CHAPTER_REQUEST_TIMEOUT_MS')
    expect(SOURCE).not.toContain('setTimeout(() => requestController.abort(), 30000)')
  })
})
