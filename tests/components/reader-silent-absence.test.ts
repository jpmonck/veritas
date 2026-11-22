/**
 * No chapter read may end with a blank pane and no explanation.
 *
 * Defect class: `aa2a706` (AIV silently stopped at verse 62/72 of Matthew 26)
 * and `9146e20` (an aborted ESV read rendered nothing and said nothing). Both
 * were a *terminal state* the reader could reach: `loading === false`,
 * `error === null`, `verses === []`.
 *
 * This file pins the shape of every terminal branch in
 * `components/bible-reader.tsx`. It complements the two existing source guards
 * (`reader-aiv-truncation.test.ts`, `reader-load-failure.test.ts`) with the
 * three failure paths named in the audit — timeout, empty payload, 5xx — and
 * with the rule that a catch may not return without naming a state.
 *
 * A rendered assertion is not used here: the reader is a 1,900-line client
 * component that needs an auth/i18n/router context and a DOM, and this repo's
 * vitest environment is `node` with no jsdom or testing-library. The rendered
 * half of the same invariant is `chapter-passage-rendered.test.ts` (server
 * chapter view) and the production smoke check, which asserts the actual
 * served HTML per chapter. This file is the offline bound on the reader's own
 * state machine.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const SOURCE = readFileSync(join(process.cwd(), 'components/bible-reader.tsx'), 'utf8')

/** The body of one top-level `const name = async (...) => { ... }` loader. */
function loaderBody(name: string): string {
  const start = SOURCE.indexOf(`const ${name} = async`)
  expect(start, `${name} is missing`).toBeGreaterThan(-1)
  const next = SOURCE.indexOf('\n  const ', start + 1)
  return SOURCE.slice(start, next === -1 ? undefined : next)
}

describe('the traditional-edition read', () => {
  const body = loaderBody('loadTraditionalTranslation')

  it('turns a 5xx into a thrown error instead of an empty pane', () => {
    // The status check must sit in the fetch's try, so `loadChapter` catches it
    // and sets `loadError`. A `return` here would leave the pane blank.
    expect(body).toMatch(/if \(!response\.ok\) \{/)
    expect(body).toContain("throw new Error(errorMsg)")
    expect(body).not.toMatch(/if \(!response\.ok\) \{\s*return/)
  })

  it('turns a 200 with no verses into a named error', () => {
    expect(body).toMatch(/data\.verses\.length === 0/)
    expect(body).toContain('reader.error.emptyChapter')
    expect(body).toMatch(/data\.verses\.length === 0[\s\S]{0,400}throw new Error/)
  })

  it('reports the timeout instead of returning on AbortError', () => {
    // The pre-fix branch was:
    //   if (controller.signal.aborted || error.name === 'AbortError') return
    // `controller` aborts when a newer chapter request takes the pane; that
    // return is legitimate. The request's own AbortError is the 30 s timeout
    // and must be thrown so `loadChapter` can name it.
    expect(body).not.toMatch(/controller\.signal\.aborted\s*\|\|\s*error\??\.name === 'AbortError'/)
    expect(body).toMatch(/if \(controller\.signal\.aborted\) \{\s*return\s*\}/)
    expect(body).toMatch(/if \(error\?\.name === 'AbortError'\)[\s\S]{0,600}throw new Error/)
    expect(body).toContain('reader.error.timeout')
  })

  it('never presents a short chapter as complete', () => {
    expect(body).toMatch(/data\.complete === false/)
    expect(body).toContain('edition.notice.incomplete')
    expect(body).toContain('formatMissingVerses')
  })
})

describe('the AIV read', () => {
  const body = loaderBody('loadAITranslation')

  it('is one batch request and cannot degrade to per-verse calls', () => {
    expect(body).toContain('/api/translation/aiv-chapter')
    expect(body).not.toMatch(/\/api\/translation\/ai\b/)
    expect(body).not.toMatch(/for \(|while \(/)
  })

  it('names a 429 and every non-OK payload', () => {
    expect(body).toMatch(/response\.status === 429[\s\S]{0,300}setChapterNotice/)
    expect(body).toMatch(/data\?\.status === 'read-failed'/)
    expect(body).toMatch(/setChapterNotice/)
    expect(body).toMatch(/if \(!response\.ok \|\| !data\?\.success[\s\S]{0,300}throw new Error/)
  })

  it('names an incomplete or empty cache instead of claiming the chapter ended', () => {
    expect(body).toMatch(/data\.complete === false[\s\S]{0,1200}setChapterNotice/)
    expect(body).toMatch(/loadedVerses\.length === 0[\s\S]{0,600}setChapterNotice/)
  })

  it('throws the timeout rather than returning silently', () => {
    expect(body).toMatch(/error\?\.name === 'AbortError'[\s\S]{0,400}throw new Error/)
    expect(body).toContain('reader.error.timeout')
  })
})

describe('the chapter loader', () => {
  const body = loaderBody('loadChapter')

  it('sets a named error for every thrown failure', () => {
    expect(body).toMatch(/catch \(err[\s\S]*?setLoadError\(errorMessage\)/)
  })

  it('clears loading in a finally, so no path stays a spinner forever', () => {
    expect(body).toMatch(/finally \{[\s\S]*?setLoading\(false\)/)
  })

  it('does not substitute an edition that cannot be served', () => {
    expect(body).toMatch(/if \(!requestedEdition \|\| requestedEdition\.unavailable\)/)
    expect(body).toMatch(/setLoadError\(null\)[\s\S]{0,120}return/)
  })
})

describe('the pane', () => {
  it('renders the error branch before the verse list', () => {
    // `error ? … : (notice + verses.map)`. If the error branch is removed the
    // reader can reach an unlabelled empty list.
    expect(SOURCE).toMatch(/\) : error \? \(/)
    expect(SOURCE).toMatch(/chapterNotice && \(/)
    expect(SOURCE).toMatch(/\{verses\.map\(/)
  })
})
