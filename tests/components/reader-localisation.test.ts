import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * The reader's chrome, in all five locales.
 *
 * A key that exists only in `en` is the bug this whole exercise is about: the
 * `t(key, 'English fallback')` call sites would keep rendering English, and no
 * snapshot would notice because the fallback is the string the snapshot was
 * written from. So the required keys are listed explicitly here and asserted
 * one by one, with no snapshot anywhere.
 */

const LOCALES = ['en', 'es', 'fr', 'zh', 'zh-Hant'] as const
type Locale = (typeof LOCALES)[number]

type Catalogue = Record<string, string>

function load(locale: Locale, namespace: string): Catalogue {
  return JSON.parse(
    readFileSync(join(process.cwd(), `locales/${locale}/${namespace}.json`), 'utf8'),
  ) as Catalogue
}

/** Everything the reader route renders or announces. */
const READER_KEYS = [
  'reader.nav.title',
  'reader.book.label',
  'reader.chapter.label',
  'reader.aiv.badge',
  'reader.aiv.badge.note',
  'reader.aiv.mode.label',
  'reader.aiv.mode.auto',
  'reader.aiv.mode.lexicon',
  'reader.aiv.mode.help.lexicon',
  'reader.aiv.mode.help.auto',
  'reader.aiv.highlights',
  'reader.aiv.highlights.help',
  'reader.aiv.keys.chapters',
  'reader.aiv.keys.cycle',
  'reader.loading.aiv',
  'reader.loading.chapter',
  'reader.interlinear.label',
  'reader.interlinear.aria',
  'reader.interlinear.hint.on',
  'reader.interlinear.hint.off',
  'reader.interlinear.caption',
  'reader.source.aria',
  'reader.source.empty',
  'reader.source.truncated',
  'reader.source.gap',
  'reader.source.duplicate',
  'reader.source.unpositioned',
  'reader.source.incomplete',
  'reader.source.latinEntry',
  'reader.source.unrecorded',
  'reader.source.provenanceAria',
  'reader.insights.title',
  'reader.insights.none',
  'reader.quality.assess',
  'reader.quality.evaluating',
  'reader.quality.failed',
  'reader.quality.retry',
  'reader.quality.title',
  'reader.quality.cached',
  'reader.quality.rerun',
  'reader.error.loadChapter',
  'reader.error.loadEdition',
  'reader.error.aivIncomplete',
  'reader.error.aiTranslation',
  'reader.error.quality',
  'reader.error.noVerses',
  'reader.error.unknownEdition',
  'reader.error.unavailableEdition',
  'reader.error.unservedEdition',
  'reader.attribution.notServed',
  'reader.missing.some',
  'reader.missing.one',
  'reader.missing.range',
  'reader.missing.list',
  'reader.lexicon.title',
  'reader.lexicon.intro',
  'reader.lexicon.intro.ordered',
  'reader.lexicon.morphemes',
  'reader.lexicon.personal',
  'reader.lexicon.loading',
  'reader.lexicon.error',
  'reader.lexicon.empty',
  'reader.lexicon.noEntry',
  'reader.lexicon.undetermined',
  'reader.lexicon.noGloss',
  'reader.lexicon.backfill',
  'reader.word.aria',
  'reader.word.lemma',
  'reader.word.noStrongs',
  'reader.word.reading',
  'reader.word.unreadable',
  'reader.word.truncated',
  'reader.word.noGloss',
  'reader.word.noStrongsNotice',
  'reader.word.occurrences',
  'reader.word.glossSource.tbesg',
  'reader.word.fusedNoEntry',
  'reader.word.footer',
  'reader.word.open',
  'reader.word.study.reading',
  'reader.word.study.error',
  'reader.word.study.unstable',
  'reader.language.hebrew',
  'reader.language.aramaic',
  'reader.language.greek',
  'reader.language.latin',
  'reader.language.unknown',
  'reader.language.unclassified',
  'reader.gloss.yours',
  'reader.gloss.yoursHidden',
  'reader.gloss.hiddenByYou',
  'reader.gloss.hiddenCount',
  'reader.gloss.hiddenMarker',
  'reader.gloss.aria',
  'word.study.checking',
  'word.study.inStudy',
  'word.study.save',
  'word.study.signIn',
  'word.study.error',
  'word.read.title',
  'word.read.description',
] as const

/** The commentary panel, which the reader opens in place. */
const COMMENTARY_KEYS = [
  'commentary.title',
  'commentary.subtitle',
  'commentary.reference.label',
  'commentary.reference.placeholder',
  'commentary.none',
  'commentary.scope.verse',
  'commentary.scope.pericope',
  'commentary.generate',
  'commentary.generating',
  'commentary.rerun',
  'commentary.suite',
  'commentary.adapting',
  'commentary.error.reference',
  'commentary.error.referenceFirst',
  'commentary.error.generate',
  'commentary.error.generateGeneric',
  'commentary.error.adapt',
  'commentary.error.adaptGeneric',
  'commentary.disabled.loading',
  'commentary.disabled.none',
  'commentary.section.pastoral',
  'commentary.section.scholarly',
  'commentary.notes.lexical',
  'commentary.notes.discourse',
  'commentary.notes.theological',
  'commentary.notes.historical',
  'commentary.notes.none',
  'commentary.applications',
  'commentary.applications.none',
  'commentary.citations',
  'commentary.citations.none',
  'commentary.risks',
  'commentary.quality',
  'commentary.metric.doctrinal',
  'commentary.metric.historical',
  'commentary.metric.pastoral',
  'commentary.metric.clarity',
  'commentary.risks.short',
  'commentary.actions',
  'commentary.adaptations',
  'commentary.adaptations.generating',
  'commentary.tab.sermon',
  'commentary.tab.devotional',
  'commentary.tab.social',
  'commentary.tab.newsletter',
  'commentary.unavailable',
  'commentary.feedback.title',
  'commentary.feedback.prompt',
  'commentary.feedback.rate',
  'commentary.feedback.ratePlural',
  'commentary.feedback.placeholder',
  'commentary.feedback.submit',
  'commentary.feedback.submitting',
  'commentary.feedback.submitted',
  'commentary.feedback.thankYou',
  'commentary.feedback.error.generateFirst',
  'commentary.feedback.error.rating',
  'commentary.feedback.error.submit',
  'commentary.feedback.error.generic',
  'commentary.sermon.bigIdea',
  'commentary.sermon.scriptures',
  'commentary.sermon.application',
  'commentary.sermon.call',
  'commentary.sermon.prayer',
  'commentary.devotional.passage',
  'commentary.devotional.prayer',
  'commentary.devotional.nextSteps',
  'commentary.social.thread',
  'commentary.social.instagram',
  'commentary.social.cta',
  'commentary.newsletter.preview',
  'commentary.newsletter.resources',
] as const

/** Navigation, sign-in and the language switcher — the reader's frame. */
const CHROME_KEYS = [
  'nav.home',
  'nav.signIn',
  'nav.signOut',
  'nav.settings',
  'nav.myWordStudy',
  'nav.myResearch',
  'nav.selectLanguage',
  'nav.study',
  'nav.explore',
  'nav.create',
  'nav.community',
  'nav.openMenu',
  'nav.breadcrumb',
  'nav.tools',
] as const

/** A value that is itself a dotted key path is a render of a raw key. */
const RAW_KEY = /^[a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)+$/
const PLACEHOLDER = /\{([a-zA-Z]+)\}/g

function placeholders(value: string): string[] {
  return [...value.matchAll(PLACEHOLDER)].map((match) => match[1]).sort()
}

describe.each([
  ['components', [...READER_KEYS, ...COMMENTARY_KEYS]],
  ['common', CHROME_KEYS],
] as const)('reader chrome: %s.json', (namespace, keys) => {
  it.each(LOCALES)('%s has every required key', (locale) => {
    const entries = load(locale, namespace)
    const missing = keys.filter((key) => !(key in entries))
    expect(missing, `missing from ${locale}/${namespace}.json`).toEqual([])
  })

  it.each(LOCALES)('%s has no empty or key-shaped value', (locale) => {
    const entries = load(locale, namespace)
    for (const key of keys) {
      const value = entries[key]
      expect(value, `${locale} ${key}`).toBeTruthy()
      expect(value.trim(), `${locale} ${key}`).not.toBe('')
      expect(value, `${locale} ${key} renders a raw key`).not.toMatch(RAW_KEY)
      expect(value, `${locale} ${key} is the bare key`).not.toBe(key)
    }
  })

  it.each(LOCALES)('%s keeps every placeholder the English copy uses', (locale) => {
    const entries = load(locale, namespace)
    const english = load('en', namespace)
    for (const key of keys) {
      expect(placeholders(entries[key]), `${locale} ${key}`).toEqual(
        placeholders(english[key] ?? ''),
      )
    }
  })
})

describe.each(LOCALES.filter((locale) => locale !== 'en'))('reader chrome: %s is translated', (locale) => {
  it('the navigation and sign-in strings are not English', () => {
    const entries = load(locale, 'common')
    const english = load('en', 'common')
    const untranslated = CHROME_KEYS.filter(
      (key) => entries[key] === english[key] && !/^[A-Z][a-z]+$/.test(english[key]),
    )
    // Placeholder-only or single-word strings ("Home", "Create") may coincide
    // legitimately in a closely related language; multi-word copy may not.
    expect(untranslated).toEqual([])
  })

  it('the reader labels are not English', () => {
    const entries = load(locale, 'components')
    const english = load('en', 'components')
    for (const key of ['reader.book.label', 'reader.chapter.label', 'reader.lexicon.title'] as const) {
      expect(entries[key], `${locale} ${key}`).not.toBe(english[key])
    }
  })

  it('the page title keeps the brand and translates the rest', () => {
    const entries = load(locale, 'components')
    expect(entries['word.read.title']).toContain('Veritas')
    expect(entries['word.read.description'].length).toBeGreaterThan(20)
  })
})

describe('reader chrome: the components use the catalogue, not literals', () => {
  const sources = [
    'components/bible-reader.tsx',
    'components/chapter-lexicon.tsx',
    'components/word-meaning-popover.tsx',
    'components/commentary-panel.tsx',
    'components/user-menu.tsx',
    'components/breadcrumbs.tsx',
    'components/navigation.tsx',
    'components/personal-lexicon/gloss-layer-badge.tsx',
    'components/text-base-provenance.tsx',
    'components/word-study/word-study-star-button.tsx',
  ]

  it.each(sources)('%s passes a fallback for every t() call', (file) => {
    const source = readFileSync(join(process.cwd(), file), 'utf8')
    // `t('a.b')` with no fallback would render the raw key when a locale is
    // missing the entry — the one failure mode a snapshot cannot see.
    const bare = [...source.matchAll(/\bt\(\s*(['"])([^'"]+)\1\s*\)/g)].map((match) => match[2])
    expect(bare, `${file} calls t() without a fallback`).toEqual([])
  })

  it('the reader route localises its document metadata', () => {
    const source = readFileSync(join(process.cwd(), 'app/word/read/layout.tsx'), 'utf8')
    expect(source).toContain('generateMetadata')
    expect(source).toContain('word.read.title')
    expect(source).toContain('word.read.description')
  })
})
