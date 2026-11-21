/**
 * The reader's AIV chapter is one cached read, not one request per verse.
 *
 * The pre-fix reader called the per-verse translation route in a loop and
 * stopped after three consecutive errors. An anonymous reader hits the
 * 60/minute ceiling in any chapter longer than that, so Matthew 26 and Psalm
 * 119 were silently short: the page simply stopped and said nothing.
 *
 * A source-level guard is used because the invariant is about the request
 * shape itself. If a future edit reintroduces a per-verse call, this fails even
 * when every rendered verse still looks correct.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const SOURCE = readFileSync(join(process.cwd(), 'components/bible-reader.tsx'), 'utf8')

describe('reader AIV chapter read', () => {
  it('reads the chapter from the one cache-only batch route', () => {
    expect(SOURCE).toContain('/api/translation/aiv-chapter')
  })

  it('does not call the per-verse translation route any more', () => {
    // `\b` after `ai` must not match the batch route's `aiv-chapter`.
    expect(SOURCE).not.toMatch(/\/api\/translation\/ai\b/)
  })

  it('has no silent consecutive-error break', () => {
    expect(SOURCE).not.toContain('maxConsecutiveErrors')
    expect(SOURCE).not.toContain('consecutiveErrors')
  })

  it('names a rate limit distinctly and offers sign-in', () => {
    expect(SOURCE).toMatch(/response\.status === 429/)
    expect(SOURCE).toContain('reader.limit.aiv')
    expect(SOURCE).toContain('reader.limit.signIn')
    expect(SOURCE).toContain('<AuthModal')
  })

  it('reports an incomplete chapter with the missing verses', () => {
    expect(SOURCE).toContain('data.complete === false')
    expect(SOURCE).toContain('formatMissingVerses(missing')
    expect(SOURCE).toContain('edition.notice.incomplete')
  })
})
