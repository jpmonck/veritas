import type { Metadata } from 'next'
import Link from 'next/link'
import { AudioLines, BookOpen, Languages } from 'lucide-react'
import { getServerPreferredUiLanguage } from '@/lib/preferences/get-ui-language'
import { loadMessages } from '@/lib/i18n'
import { translateVerse } from '@/lib/services/translate-view'
import { lookupHeardWord } from '@/lib/services/heard-word-search'
import { editionTypography } from '@/lib/bible/edition-typography'
import {
  TRANSLATE_TARGET_LANGUAGES,
  translationTarget,
} from '@/lib/bible/translation-targets'
import type { AttestedToken, TranslateLayers } from '@/lib/bible/translate-layers'
import type { TranslateViewPayload } from '@/lib/services/translate-view'
import { TranslateFreeText } from '@/components/translate-free-text'
import { HeardWordLookup } from '@/components/heard-word'

export const metadata: Metadata = {
  title: 'Translate — Veritas',
  description:
    'Read a verse as layers, or type a word you only heard and see which biblical words sound like it. Stored source words with Strong’s numbers, attested lexicon glosses, the published edition in your language, and a labelled machine rendering only where no edition exists.',
}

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
        <p className="text-gray-600">{t('translate.subtitle')}</p>
      </header>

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

      <TranslateFreeText />

      <p className="mt-10 text-xs leading-relaxed text-gray-500">
        {t(
          'translate.lexiconNote',
          'Every gloss shown here is a stored lexicon entry from BDB, TBESH or TBESG. No gloss, Strong’s number or biblical text is generated for this page.',
        )}
      </p>
    </div>
  )
}

function TranslateLayersView({
  payload,
  t,
}: {
  payload: TranslateViewPayload
  t: TranslateTranslate
}) {
  const { layers } = payload
  const source = layers.source
  const rtl = source.language === 'hebrew' || source.language === 'aramaic' || source.language === 'mixed'

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold text-gray-900">{layers.reference}</h2>
          <p className="text-sm text-gray-500">
            {t('translate.source.detected', 'Language detected from the stored tokens: {language}.').replace(
              '{language}',
              t(`translate.language.${source.language}`, source.label),
            )}
          </p>
        </div>
        {source.language === 'latin' && (
          <p className="mb-3 rounded bg-gray-50 px-3 py-2 text-xs text-gray-600">
            {t('translate.source.latinNote')}
          </p>
        )}

        <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-gray-500">
          {t('translate.source.heading', 'Source text')}
        </h3>

        {source.language === 'latin' ? (
          <p
            className="font-serif text-xl italic leading-relaxed text-gray-900"
            lang="la"
            dir="ltr"
          >
            {source.text ?? ''}
          </p>
        ) : source.tokens.length === 0 ? (
          <p className="rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            {t(
              'translate.source.empty',
              'No stored source text was found for this verse, so no translation is offered. Machine-translating an English verse back into {language} would be fabrication.',
            ).replace('{language}', t(`translate.language.${source.language}`, source.label))}
          </p>
        ) : (
          <>
            <ol
              dir={rtl ? 'rtl' : 'ltr'}
              lang={source.language === 'greek' ? 'grc' : source.language === 'aramaic' ? 'arc' : 'hbo'}
              className="flex flex-wrap gap-2"
            >
              {source.tokens.map((token) => (
                <TokenChip key={`${token.index}-${token.form}`} token={token} t={t} />
              ))}
            </ol>
            <p className="mt-3 text-xs text-gray-500">
              {source.coverageComplete
                ? t('translate.source.coverage', 'The stored source is complete for this verse.')
                : t(
                    'translate.source.coverageIncomplete',
                    'The stored source is incomplete for this verse; the words below are what is recorded.',
                  )}
            </p>
          </>
        )}
      </section>

      {source.language !== 'latin' && source.tokens.length > 0 && (
        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-widest text-gray-500">
            {t('translate.gloss.heading', 'Attested lexicon gloss')}
          </h3>
          <p className="mb-3 text-sm text-gray-600">
            {t('translate.gloss.summary', '{attested} of {total} words have a recorded lexicon gloss.')
              .replace('{attested}', String(source.glosses.attested))
              .replace('{total}', String(source.glosses.total))}
          </p>
          <ul className="divide-y divide-gray-100 text-sm">
            {source.tokens.map((token) => (
              <li key={`gloss-${token.index}-${token.form}`} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2">
                <span dir={rtl ? 'rtl' : 'ltr'} className="font-serif text-lg text-gray-900">
                  {token.form}
                </span>
                {token.transliteration && (
                  <span className="text-xs italic text-gray-500">{token.transliteration}</span>
                )}
                {token.strongs ? (
                  <Link
                    href={token.lexiconHref ?? `/lexicon/${token.strongs}`}
                    className="rounded bg-burgundy/10 px-1.5 py-0.5 text-xs font-semibold text-burgundy hover:bg-burgundy/20"
                  >
                    {token.strongs}
                  </Link>
                ) : (
                  <span className="text-xs text-gray-400">—</span>
                )}
                {token.glossState === 'attested' ? (
                  <span className="text-gray-700">{token.gloss}</span>
                ) : (
                  <span
                    className="rounded bg-gray-100 px-1.5 py-0.5 text-xs italic text-gray-500"
                    title={t('translate.gloss.noneTitle')}
                  >
                    {t('translate.gloss.none', 'no lexicon entry recorded')}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {layers.published && <PublishedEdition payload={payload} t={t} />}

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-2 flex items-center gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500">
            {t('translate.machine.heading', 'Machine rendering')}
          </h3>
          {layers.machine.status === 'available' && (
            <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-800">
              {t('translate.machine.badge', 'MACHINE-GENERATED')}
            </span>
          )}
        </div>
        {layers.machine.status === 'available' ? (
          <>
            <p className="mb-2 text-base leading-relaxed text-gray-900">{layers.machine.line.text}</p>
            <p className="rounded border border-purple-300 bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-900">
              {t('translate.machine.label', layers.machine.line.label)}
            </p>
            <p className="mt-2 text-xs text-gray-500">
              {layers.machine.line.cached
                ? t('translate.machine.cached', 'served from the database cache')
                : t('translate.machine.fresh', 'generated just now')}
              {' · '}
              {layers.machine.line.provider}/{layers.machine.line.model}
            </p>
          </>
        ) : (
          <p className="text-sm text-gray-600">
            {layers.machine.status === 'not-needed'
              ? t('translate.machine.notNeeded', 'No machine rendering is shown, because a published edition serves this verse.')
              : t('translate.machine.unavailable', 'No machine rendering is available: {reason}').replace(
                  '{reason}',
                  layers.machine.reason,
                )}
          </p>
        )}
      </section>

      <section className="flex flex-wrap gap-3 text-sm">
        {layers.links.lexicon.length > 0 && (
          <div className="flex-1 rounded-xl border border-gray-200 bg-white p-4">
            <p className="mb-2 font-semibold text-gray-700">{t('translate.link.lexicon', 'Lexicon entries for this verse')}</p>
            <div className="flex flex-wrap gap-2">
              {layers.links.lexicon.map((href) => (
                <Link key={href} href={href} className="rounded bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-200">
                  {href.replace('/lexicon/', '')}
                </Link>
              ))}
            </div>
          </div>
        )}
        <div className="flex items-center">
          <Link
            href={layers.links.wordStudy}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 font-semibold text-gray-700 hover:border-burgundy hover:text-burgundy"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            {t('translate.link.wordStudy', 'Open Word Study')}
          </Link>
        </div>
      </section>
    </div>
  )
}

function TokenChip({ token, t }: { token: AttestedToken; t: TranslateTranslate }) {
  const inner = (
    <>
      <span className="font-serif text-lg leading-none">{token.form}</span>
      {token.transliteration && (
        <span className="block text-[10px] italic leading-tight text-gray-500">{token.transliteration}</span>
      )}
      <span className="block text-[10px] font-semibold leading-tight text-burgundy">
        {token.strongs ?? '—'}
      </span>
      <span className="block max-w-[14rem] text-[11px] leading-tight text-gray-600">
        {token.glossState === 'attested'
          ? token.gloss
          : t('translate.gloss.none', 'no lexicon entry recorded')}
      </span>
    </>
  )
  const className =
    'inline-flex min-w-[4.5rem] flex-col items-center gap-0.5 rounded-lg border border-gray-200 bg-gray-50 px-2 py-1.5 text-center'
  if (token.lexiconHref) {
    return (
      <li>
        <Link href={token.lexiconHref} className={`${className} hover:border-burgundy`} title={token.gloss ?? undefined}>
          {inner}
        </Link>
      </li>
    )
  }
  return <li className={className}>{inner}</li>
}

function PublishedEdition({
  payload,
  t,
}: {
  payload: { layers: TranslateLayers; target: { language: string; nativeLabel: string } }
  t: TranslateTranslate
}) {
  const published = payload.layers.published!
  const typography = editionTypography(published.code)
  return (
    <section className="rounded-xl border-2 border-burgundy/30 bg-white p-6">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500">
          {t('translate.published.heading', 'Published edition')}
        </h3>
        <p className="text-sm text-gray-500">
          {published.code} · {published.name}
        </p>
      </div>
      <p
        lang={typography.lang}
        dir={typography.dir}
        className={`text-xl leading-relaxed text-gray-900 ${typography.className ?? 'font-serif'}`}
      >
        {published.text}
      </p>
      {published.notice && (
        <p className="mt-3 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          {t(
            'translate.notice.substituted',
            'The provider did not serve this edition. The text shown is from another edition; it is genuine Scripture, but not the edition named above.',
          )}
        </p>
      )}
      <p className="mt-3 text-[11px] leading-relaxed text-gray-500">
        {t('translate.published.attribution', 'Attribution')}: {published.attribution}
      </p>
    </section>
  )
}
