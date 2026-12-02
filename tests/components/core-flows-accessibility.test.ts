/**
 * The keyboard and screen-reader contract of the non-library core flows.
 *
 * These components are client-side and portal into `document.body`, which the
 * node test environment does not provide, so the modal and popover contracts
 * are asserted against the source that implements them. That is the same bound
 * the library-reader suite uses for its database-backed pages, and it is enough
 * to catch the failure mode this file exists for: a later edit dropping the
 * dialog semantics, the focus return, or the reduced-motion override while the
 * page still looks correct.
 *
 * What this cannot prove is runtime ordering (that focus lands before a screen
 * reader reads the dialog, or that Tab really wraps). Those are stated as
 * unverified in docs/audits/2026-11-23-site-audit.md.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

function source(path: string): string {
  return readFileSync(join(process.cwd(), path), 'utf8')
}

const authModal = source('components/auth-modal.tsx')
const wordPanel = source('components/word-study-panel.tsx')
const navigation = source('components/navigation.tsx')
const chapterPassage = source('components/chapter-passage.tsx')
const hero = source('components/hero-section.tsx')
const studyChat = source('components/study-chat.tsx')
const globals = source('app/globals.css')
const layout = source('app/layout.tsx')

describe('the auth modal', () => {
  it('is a labelled modal dialog, not a visual overlay', () => {
    expect(authModal).toMatch(/role="dialog"/)
    expect(authModal).toMatch(/aria-modal="true"/)
    expect(authModal).toMatch(/aria-labelledby=\{titleId\}/)
    expect(authModal).toMatch(/<CardTitle id=\{titleId\}/)
  })

  it('closes on Escape and returns focus to the opener', () => {
    expect(authModal).toMatch(/event\.key === 'Escape'/)
    expect(authModal).toContain('restoreFocusRef.current?.focus()')
    expect(authModal).toContain('document.activeElement instanceof HTMLElement')
  })

  it('traps Tab inside the dialog', () => {
    expect(authModal).toContain("event.key !== 'Tab'")
    expect(authModal).toContain('event.shiftKey && document.activeElement === first')
    expect(authModal).toMatch(/last\.focus\(\)/)
  })

  it('moves initial focus to the email field', () => {
    expect(authModal).toMatch(/\[data-autofocus\]/)
    expect(authModal).toMatch(/preferred \?\? focusables\(\)\[0\]\)\?\.focus\(\)/)
  })

  it('programmatically labels every input and gives autocomplete hints', () => {
    for (const id of ['auth-magic-email', 'auth-email', 'auth-password']) {
      expect(authModal).toContain(`htmlFor="${id}"`)
      expect(authModal).toContain(`id="${id}"`)
    }
    expect(authModal).toContain('autoComplete="email"')
    expect(authModal).toContain("autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}")
  })

  it('announces sign-in failures through an assertive live region', () => {
    expect(authModal).toMatch(/role="alert"/)
    expect(authModal).toMatch(/aria-live="assertive"/)
  })

  it('labels the close control', () => {
    expect(authModal).toMatch(/aria-label=\{t\('auth\.modal\.close', 'Close'\)\}/)
  })
})

describe('the word-study panel', () => {
  it('is a labelled modal dialog with a named close button', () => {
    expect(wordPanel).toMatch(/role="dialog"/)
    expect(wordPanel).toMatch(/aria-modal="true"/)
    expect(wordPanel).toMatch(/aria-labelledby=\{titleId\}/)
    expect(wordPanel).toContain('aria-label="Close word studies"')
  })

  it('closes on Escape, traps Tab and returns focus', () => {
    expect(wordPanel).toMatch(/event\.key === 'Escape'/)
    expect(wordPanel).toContain("event.key !== 'Tab'")
    expect(wordPanel).toContain('restoreFocusRef.current?.focus()')
  })

  it('announces loading instead of spinning silently', () => {
    expect(wordPanel).toMatch(/role="status"/)
    expect(wordPanel).toContain('Loading word studies')
  })
})

describe('navigation', () => {
  it('closes open menus on Escape', () => {
    expect(navigation).toMatch(/event\.key !== "Escape"/)
    expect(navigation).toContain('setOpenDropdown(null)')
  })

  it('tells assistive technology whether a dropdown is open and what it controls', () => {
    expect(navigation).toMatch(/aria-haspopup="true"/)
    expect(navigation).toMatch(/aria-expanded=\{/)
    expect(navigation).toMatch(/aria-controls=/)
  })
})

describe('the word-meaning popover', () => {
  const sourceLine = source('components/source-language-line.tsx')
  const popover = source('components/word-meaning-popover.tsx')

  it('returns focus to the source word when Escape dismisses it', () => {
    expect(chapterPassage).toContain('data-word-meaning-anchor')
    expect(chapterPassage).toMatch(/\[data-word-meaning-anchor="/)
    expect(chapterPassage).toMatch(/event\.key !== 'Escape'/)
  })

  it('tells assistive technology which trigger is expanded and what it controls', () => {
    expect(sourceLine).toMatch(/aria-expanded=\{expanded\}/)
    expect(sourceLine).toMatch(/aria-controls=\{controlsId\}/)
    expect(sourceLine).toContain('selectedAnchorId')
    expect(popover).toContain('id={WORD_MEANING_POPOVER_ID}')
  })

  it('is a named live region, not an unlabelled floating div', () => {
    expect(popover).toMatch(/role="region"/)
    expect(popover).toMatch(/aria-label=\{t\('reader\.word\.aria', 'Word meaning'\)\}/)
    expect(popover).toMatch(/aria-live="polite"/)
  })
})

describe('the landing search', () => {
  it('names the main search box', () => {
    expect(hero).toMatch(/aria-label="Search across Scripture/)
    expect(hero).toMatch(/aria-hidden="true"/)
  })

  it('associates every passage-picker control with a label', () => {
    for (const id of ['hero-passage-book', 'hero-passage-chapter', 'hero-passage-verse']) {
      expect(hero).toContain(`id="${id}"`)
      expect(hero).toContain(`htmlFor="${id}"`)
    }
  })
})

describe('the study chat', () => {
  it('labels the composer and announces loading and errors', () => {
    expect(studyChat).toMatch(/aria-label="Ask about a passage/)
    expect(studyChat).toMatch(/role="status"/)
    expect(studyChat).toMatch(/role="alert"/)
  })

  it('voices the unverified description instead of hiding it in an aria-label', () => {
    // An `aria-label` on a plain span is not an accessible name, so the badge
    // read as one word. The description is now text inside the same span, so it
    // is part of the button's name alongside the visible word.
    expect(studyChat).not.toContain('aria-label="not traced to what was read"')
    expect(studyChat).toMatch(
      /unverified\{' '\}\s*<span className="sr-only">not traced to what was read<\/span>/,
    )
    expect(studyChat).toMatch(/\{' '\}\s*<span className="sr-only">not traced to what was read<\/span>/)
  })
})

describe('document language and reduced motion', () => {
  it('declares the document language', () => {
    expect(layout).toMatch(/<html lang=/)
  })

  it('stops animation and transition motion when the reader asks for less', () => {
    expect(globals).toMatch(/@media \(prefers-reduced-motion: reduce\)/)
    expect(globals).toMatch(/animation-duration: 0\.01ms !important/)
    expect(globals).toMatch(/transition-duration: 0\.01ms !important/)
    expect(globals).toMatch(/scroll-behavior: auto !important/)
  })

  it('reveals entrance animations instead of leaving content transparent', () => {
    expect(globals).toMatch(/\.animate-fade-in,\s*\.animate-slide-up,\s*\.animate-scale-in\s*\{[^}]*opacity: 1/)
  })
})
