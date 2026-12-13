import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * The public docs describe what the product actually does.
 *
 * This file is a source sweep, not a render test. It walks every docs page and
 * the Markdown files those pages render, and fails on capability spellings that
 * have been measured as fabricated (or were fabricated until the 2026-12-13
 * correction). Each denied term names the fix so a failure is actionable.
 *
 * A term belongs here only after the check the repository uses:
 *   - `rg -ln "<term>" app components lib` finds no implementation, and
 *   - the feature it names has no route, table, API or control.
 * The spellings are intentionally narrow. A broad word such as `template` or
 * `projects` is legitimate in ordinary prose ("communication templates",
 * "your research project"), so only the fabricated UI spellings are denied.
 *
 * `content/docs/exporting-research.md` legitimately says that Markdown converts
 * to PDF/Word *with an external tool* and that there is *no* built-in PDF export.
 * That is the one allowlisted use; the allowlist is file-and-term specific so it
 * cannot hide the same claim elsewhere.
 */

const DENYLIST: ReadonlyArray<{ term: string; reason: string }> = [
  {
    term: 'illustration database',
    reason:
      'No illustration database exists. The sermon generator only asks the model to write illustrations into the sermon.',
  },
  {
    term: 'pdf, word',
    reason:
      'No PDF or Word export exists. Word-study notes export as Markdown or JSON; other analysis is Markdown or clipboard only.',
  },
  {
    term: 'pdf or word',
    reason:
      'No PDF or Word export exists. Describe the Markdown/JSON word-study export or the clipboard copy instead.',
  },
  {
    term: 'word document',
    reason:
      'No Word document is produced. The blog studio renders Markdown and copies that source to the clipboard.',
  },
  {
    term: 'slide deck',
    reason: 'No slide-deck output exists.',
  },
  {
    term: 'bulletin insert',
    reason: 'No bulletin-insert output exists.',
  },
  {
    term: 'powerpoint',
    reason: 'No PowerPoint output exists.',
  },
  {
    term: 'projects</h5>',
    reason:
      'No Projects feature exists: there is no extension route, table, API or saved-project store.',
  },
  {
    term: 'bookmark',
    reason:
      'There is no in-app bookmark/save feature. The only bookmark is the browser bookmark of a URL.',
  },
  {
    term: 'save any',
    reason:
      'No general save-any-content feature exists. Only the word-study star and private note are stored.',
  },
  {
    term: 'project notes',
    reason:
      'No project-notes store exists. Notes are kept per word in the word-study feature, not on a research project.',
  },
  {
    term: 'view templates',
    reason: 'No template gallery exists; the content calendar generator has no template store.',
  },
  {
    term: 'browse templates',
    reason: 'No template gallery exists; the podcast generator has no template store.',
  },
  {
    term: 'csv/json',
    reason:
      'No CSV/JSON map or timeline export exists. The only JSON export is the word-study notes export.',
  },
  {
    term: 'image export',
    reason: 'No image export exists for maps or timelines.',
  },
]

const ALLOWLIST: ReadonlyArray<{ file: string; term: string; reason: string }> = [
  {
    file: 'content/docs/exporting-research.md',
    term: 'pdf, word',
    reason:
      'The page says there is no built-in PDF export and that Markdown converts to PDF/Word with an external tool such as Pandoc. Both are negative or external uses, not a product export claim.',
  },
]

const ROOT = process.cwd()

function walk(absoluteDir: string, matches: (name: string) => boolean): string[] {
  const found: string[] = []
  for (const entry of readdirSync(absoluteDir, { withFileTypes: true })) {
    const absolute = join(absoluteDir, entry.name)
    if (entry.isDirectory()) {
      found.push(...walk(absolute, matches))
    } else if (matches(entry.name)) {
      found.push(relative(ROOT, absolute).split(sep).join('/'))
    }
  }
  return found
}

const DOCS_PAGES = walk(join(ROOT, 'app/docs'), (name) => name === 'page.tsx').sort()
const DOCS_MARKDOWN = walk(join(ROOT, 'content/docs'), (name) => name.endsWith('.md')).sort()
const SWEPT_FILES = [...DOCS_PAGES, ...DOCS_MARKDOWN]

describe('the docs make no fabricated capability claims', () => {
  it('sweeps every docs page and the Markdown those pages render', () => {
    // A broken walk must not turn this suite into a no-op: it must find 18
    // pages under app/docs plus the 2 rendered Markdown files (measured
    // 2026-12-13). The floor sits two below the page count on purpose — it
    // catches a walk that stops finding directories, without failing when a
    // docs page is deliberately removed. A floor at the exact count would make
    // every legitimate deletion a test failure.
    expect(DOCS_PAGES.length, 'no app/docs/**/page.tsx files were found').toBeGreaterThanOrEqual(16)
    expect(DOCS_MARKDOWN.length, 'no content/docs/*.md files were found').toBeGreaterThanOrEqual(2)
  })

  it('contains none of the denied capability spellings', () => {
    const violations: string[] = []

    for (const file of SWEPT_FILES) {
      const text = readFileSync(join(ROOT, file), 'utf8').toLowerCase()
      for (const { term, reason } of DENYLIST) {
        if (!text.includes(term)) continue
        if (ALLOWLIST.some((entry) => entry.file === file && entry.term === term)) continue
        violations.push(`${file}: "${term}" — ${reason}`)
      }
    }

    expect(
      violations,
      [
        'A docs page describes a capability the product does not have.',
        'Remove the claim or describe what actually exists.',
        'If the spelling is legitimate in this file, add a narrow ALLOWLIST entry with the measured reason.',
      ].join(' '),
    ).toEqual([])
  })

  it('keeps every allowlist entry real, narrow and still in the denylist', () => {
    for (const entry of ALLOWLIST) {
      expect(SWEPT_FILES, `allowlisted file is not swept: ${entry.file}`).toContain(entry.file)
      expect(
        DENYLIST.map((denied) => denied.term),
        `allowlisted term is not denied anywhere: ${entry.term}`,
      ).toContain(entry.term)
      const text = readFileSync(join(ROOT, entry.file), 'utf8').toLowerCase()
      expect(
        text,
        `stale allowlist entry: ${entry.file} no longer contains "${entry.term}". Remove it.`,
      ).toContain(entry.term)
      expect(entry.reason.length, 'an allowlist entry needs its measured reason').toBeGreaterThan(20)
    }
  })
})

/**
 * A docs `<Button>` must do something when a reader presses it.
 *
 * The rule is measured on this tree, not guessed. Sixteen buttons carry no
 * handler of their own because the whole button is the link: each sits on the
 * line immediately after a `<Link href=...>` (or a `<SearchControl>` that
 * submits the search), so the wrapper is what makes the press work. A button
 * is therefore accepted when either
 *
 *   - its immediately preceding non-empty source line opens a `<Link` or a
 *     `<SearchControl`, or
 *   - its own opening tag carries `asChild`, `onClick`, `href=`,
 *     `type="submit"` or `disabled`.
 *
 * Anything else renders a `<button>` with no handler, no href and no form, and
 * a press does nothing.
 *
 * The two rejected alternatives, measured rather than assumed: looking back a
 * fixed four lines credits the sibling's already-closed `<SearchControl>` and
 * misses the dead button that follows it (0 hits); a hand-rolled nesting stack
 * was unreliable. Do not widen this to "any `<Link>` seen earlier in the
 * block": the wrap has to be the immediately preceding non-empty line. A
 * wrapper whose opening tag is split across lines would read as unwrapped;
 * every wrap on this tree opens on one line (measured 2026-12-13).
 */
const BUTTON = '<Button'
const BUTTON_INTERACTIVE = /\b(asChild|onClick|href=|type="submit"|disabled)\b/

/** The opening `<Button ...>` tag, joined across wrapped lines. */
function buttonOpeningTag(lines: string[], index: number): string {
  let tag = ''
  let quote: string | null = null
  for (let i = index; i < lines.length && i < index + 12; i++) {
    for (const char of lines[i]) {
      tag += char
      if (quote) {
        if (char === quote) quote = null
      } else if (char === '"' || char === "'") {
        quote = char
      } else if (char === '>') {
        return tag
      }
    }
    tag += '\n'
  }
  return tag
}

/** The button's visible text, for an actionable failure message. */
function buttonLabel(lines: string[], index: number): string {
  const rest = lines.slice(index).join('\n')
  const tag = buttonOpeningTag(lines, index)
  const text = rest
    .slice(rest.indexOf(tag) + tag.length)
    .split('<')[0]
    .replace(/\s+/g, ' ')
    .trim()
  return text || '(no text)'
}

/** True when the closest preceding non-empty line opens a Link or a SearchControl. */
function previousLineWrapsButton(lines: string[], index: number): boolean {
  for (let i = index - 1; i >= 0; i--) {
    const line = lines[i].trim()
    if (line) return /<(Link|SearchControl)\b/.test(line)
  }
  return false
}

describe('every docs button does something', () => {
  it('emits no button with no destination and no handler', () => {
    // A broken walk must not turn this suite into a no-op. It found 18 pages
    // and 41 `<Button` occurrences on 2026-12-13; the button floor sits well
    // below the measured count so adding or removing a page does not trip it,
    // while a walk that stops reading file bodies does.
    expect(DOCS_PAGES.length, 'no app/docs/**/page.tsx files were found').toBeGreaterThanOrEqual(16)

    const dead: string[] = []
    let scanned = 0

    for (const file of DOCS_PAGES) {
      const lines = readFileSync(join(ROOT, file), 'utf8').split('\n')

      for (let i = 0; i < lines.length; i++) {
        if (!lines[i].includes(BUTTON)) continue
        scanned++
        const tag = buttonOpeningTag(lines, i)
        if (BUTTON_INTERACTIVE.test(tag)) continue
        if (previousLineWrapsButton(lines, i)) continue
        dead.push(
          `${file}:${i + 1} — Button "${buttonLabel(lines, i)}" does nothing: ` +
            'wrap it in a <Link>, add an onClick, or delete it.',
        )
      }
    }

    expect(scanned, 'the button walk read no buttons; it is a no-op').toBeGreaterThanOrEqual(30)
    expect(dead, 'A docs page renders a button a reader can press that does nothing.').toEqual([])
  })
})
