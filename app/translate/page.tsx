import type { Metadata } from 'next'
import { AudioLines, BookOpen, Languages } from 'lucide-react'
import { getServerPreferredUiLanguage } from '@/lib/preferences/get-ui-language'
import { loadMessages } from '@/lib/i18n'
import { pageMetadata } from '@/lib/seo'
import { translateVerse } from '@/lib/services/translate-view'
import { lookupHeardWord } from '@/lib/services/heard-word-search'
import {
  TRANSLATE_TARGET_LANGUAGES,
  translationTarget,
} from '@/lib/bible/translation-targets'
import { TranslateBox } from '@/components/translate-box'
import { HeardWordLookup } from '@/components/heard-word'
import { TranslateLayersView } from '@/components/translate-layers-view'

// `pageMetadata` so this page carries a canonical and a card like every other
// public route; the hand-written object here was the one page without either.
export const metadata: Metadata = pageMetadata({
  title: 'Translate a verse, or read it in layers — Veritas',
  description:
    'Paste text in any language and translate it, or read a verse as layers. The box output is labelled machine-generated. The reference view shows stored source words with Strong’s numbers, attested lexicon glosses, the published edition in your language, and a labelled machine rendering only where no edition exists.',
  path: '/translate',
})

type TranslateTranslate = (key: string, fallback?: string) => string

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? ''
}

export default async function TranslatePage({ searchParams }: PageProps) {
  const params = await searchParams
  const reference = first(params.reference).trim()
  const targetParam = first(params.target)
  const sourceParam = first(params.source)
  const sourceMode = sourceParam === 'latin' ? 'latin' : 'auto'
  const target = translationTarget(targetParam) ?? translationTarget('en')!
  const heardQuery = first(params.heard).trim()
  const heardLanguageParam = first(params.heardLang)
  const heardLanguage = ['hebrew', 'aramaic', 'greek', 'latin'].includes(heardLanguageParam)
    ? heardLanguageParam
    : 'auto'

  // The chrome is rendered on the server, so the messages are read directly
  // rather than through the client provider. The /translate page is a document
  // that must say the same thing before and after hydration.
  const locale = await getServerPreferredUiLanguage()
  const messages = await loadMessages(locale, 'translate')
  const t: TranslateTranslate = (key, fallback) => messages[key] ?? fallback ?? key

  const result = reference ? await translateVerse({ reference, target: target.language, source: sourceMode }) : null
  // The heard-word lookup is an explicit submit, not a per-keystroke scan: the
  // pass reads three catalogues and ~46k attested Latin forms.
  const heard = heardQuery ? await lookupHeardWord({ q: heardQuery, language: heardLanguage }) : null

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <header className="mb-6">
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-burgundy">
          <Languages className="h-4 w-4" aria-hidden="true" />
          {t('translate.nav', 'Translate')}
        </p>
        <h1 className="mb-3 font-serif text-4xl font-bold text-accent">
          {t('translate.title', 'Translate')}
        </h1>
        <p className="text-gray-600">
          {t(
            'translate.box.pageSubtitle',
            'Paste text in any language and translate it. The reference view below reads one verse as layers: stored source words, attested lexicon glosses and the published edition.',
          )}
        </p>
      </header>

      {/* The plain box a reader asked for: paste text, choose a language, get
          text. It is first on the page on purpose. The layered reference view
          below is unchanged and answers a different question. */}
      <div className="mb-10" id="translate-text">
        <TranslateBox />
      </div>

      {/* Two questions, named so they cannot be confused. The first reads a
          verse as layers; the second asks only what a word sounded like. */}
      <nav aria-label={t('translate.nav.sections', 'Sections')} className="mb-8 flex flex-wrap gap-2 text-sm">
        <a
          href="#verse-layers"
          className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-3 py-1.5 font-semibold text-gray-700 hover:border-burgundy hover:text-burgundy"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          {t('translate.tab.verse', 'Translate a verse')}
        </a>
        <a
          href="#heard-a-word"
          className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 font-semibold text-amber-900 hover:border-amber-500"
        >
          <AudioLines className="h-4 w-4" aria-hidden="true" />
          {t('translate.heard.tab', 'Heard a word?')}
        </a>
      </nav>

      <div id="verse-layers">
      {/* A plain GET form: the reference, target and source live in the URL, so
          a result is linkable and the page works without client JavaScript. */}
      <form method="get" action="/translate" className="mb-10 grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-[2fr_1fr_1fr_auto]">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-semibold text-gray-700">{t('translate.form.reference', 'Verse reference')}</span>
          <input
            type="text"
            name="reference"
            defaultValue={reference}
            placeholder={t('translate.form.referencePlaceholder', 'John 1:1')}
            className="rounded-lg border border-gray-300 px-3 py-2"
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-semibold text-gray-700">{t('translate.form.target', 'Into')}</span>
          <select name="target" defaultValue={target.language} className="rounded-lg border border-gray-300 px-3 py-2">
            {TRANSLATE_TARGET_LANGUAGES.map((language) => {
              const option = translationTarget(language)
              return (
                <option key={language} value={language}>
                  {option?.nativeLabel ?? language}
                </option>
              )
            })}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-semibold text-gray-700">{t('translate.form.source', 'Source')}</span>
          <select name="source" defaultValue={sourceMode} className="rounded-lg border border-gray-300 px-3 py-2">
            <option value="auto">{t('translate.form.source.auto', 'Original language (detected from the stored text)')}</option>
            <option value="latin">{t('translate.form.source.latin', 'Latin Vulgate')}</option>
          </select>
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-burgundy px-4 py-2 font-semibold text-white hover:bg-burgundy/90 sm:w-auto"
          >
            {t('translate.form.submit', 'Show the layers')}
          </button>
        </div>
      </form>

      {result && !result.ok && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-6">
          <h2 className="mb-2 font-semibold text-amber-900">{t('translate.error.heading', 'The layers could not be built')}</h2>
          <p className="text-sm text-amber-900">{result.error}</p>
        </div>
      )}

      {result && result.ok && (
        <TranslateLayersView payload={result.payload} t={t} />
      )}

      </div>

      <HeardWordLookup t={t} query={heardQuery} language={heardLanguage} payload={heard} />

      <p className="mt-10 text-xs leading-relaxed text-gray-500">
        {t(
          'translate.lexiconNote',
          'Every gloss shown here is a stored lexicon entry from BDB, TBESH or TBESG. No gloss, Strong’s number or biblical text is generated for this page.',
        )}
      </p>
    </div>
  )
}
