import Link from 'next/link'
import { BookOpen } from 'lucide-react'
import { editionTypography } from '@/lib/bible/edition-typography'
import type { AttestedToken, TranslateLayers } from '@/lib/bible/translate-layers'
import type { LatinReading } from '@/lib/latin/lemmas'
import type { TranslateViewPayload } from '@/lib/services/translate-view'

type TranslateTranslate = (key: string, fallback?: string) => string

/**
 * The layered translation view.
 *
 * It lives outside `app/translate/page.tsx` because a page module may only
 * export its route entry points; the language-attribute tests need to render
 * this component directly.
 */
export function TranslateLayersView({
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
        {payload.versification?.renumbered && (
          <p className="mb-3 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            {t(
              'translate.versification.vulgate',
              'The Latin Vulgate cites this psalm as {label}; the reference above uses English numbering.',
            ).replace('{label}', payload.versification.sourceLabel)}
          </p>
        )}

        <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-gray-500">
          {t('translate.source.heading', 'Source text')}
        </h3>

        {source.language === 'latin' ? (
          <>
            <p
              className="font-serif text-xl italic leading-relaxed text-gray-900"
              lang="la"
              dir="ltr"
            >
              {source.latinHover
                ? source.latinHover.segments.map((segment, index) =>
                    segment.readings && segment.readings.length > 0 ? (
                      <LatinWord
                        key={index}
                        text={segment.text}
                        readings={segment.readings}
                        citation={source.latinHover!.source}
                        t={t}
                      />
                    ) : (
                      <span key={index}>{segment.text}</span>
                    ),
                  )
                : source.text ?? ''}
            </p>
            {source.latinHover && (
              <p className="mt-3 text-xs text-gray-500">
                {t(
                  'translate.source.latinHoverNote',
                  'Hover any word for the dictionary lemma it belongs to. Lemmas and senses: Whitaker’s Words (public domain). Latin has no Strong’s number, so a word cannot be traced across the canon the way a Greek or Hebrew chip can, and the readings are context-free — the first is the commonest reading in the Vulgate, not necessarily this verse’s.',
                )}
              </p>
            )}
          </>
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
            {/* The card is labelled as a machine rendering, but the text itself
                is in the target language and must say so: without `lang`, a
                French rendering is read with the page's language. */}
            <p
              lang={payload.target.language}
              dir="ltr"
              data-testid="machine-rendering"
              className="mb-2 text-base leading-relaxed text-gray-900"
            >
              {layers.machine.line.text}
            </p>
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

function LatinWord({
  text,
  readings,
  citation,
  t,
}: {
  text: string
  readings: readonly LatinReading[]
  citation: string
  t: TranslateTranslate
}) {
  const best = readings[0]
  if (!best) return <span>{text}</span>
  // Every ambiguous reading is listed, not just the first two: the payload
  // holds at most four, and a card that silently dropped one would be hiding
  // exactly the ambiguity it exists to disclose.
  const others = readings.slice(1)
  const derived = best.via !== 'direct'
  const parse = best.parse ? `, ${best.parse}` : ''
  const title = `${best.lemma}${parse} — ${best.gloss}`

  return (
    <span className="group relative inline-block">
      <span
        tabIndex={0}
        title={title}
        className="cursor-help rounded-sm underline decoration-gray-400 decoration-dotted underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy"
      >
        {text}
      </span>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-0 z-30 mb-2 hidden w-72 rounded-lg border border-gray-200 bg-white p-3 text-left font-sans text-sm not-italic leading-snug text-gray-900 shadow-lg group-hover:block group-focus-within:block"
      >
        <span className="block font-semibold">{best.lemma}</span>
        <span className="block text-xs text-gray-500">
          {best.partOfSpeech}
          {parse}
        </span>
        <span className="mt-1 block text-xs text-gray-700">{best.gloss}</span>
        {derived && (
          <span className="mt-1 block text-[11px] text-amber-800">
            {best.via === 'syncope'
              ? t(
                  'translate.source.latinHoverSyncope',
                  'Read as a syncopated perfect: the stem’s v is dropped in this form.',
                )
              : best.via === 'prefix'
                ? t(
                    'translate.source.latinHoverPrefix',
                    'Reached by removing a prefix, which is the reading Whitaker’s Words calls right about 75% of the time.',
                  )
                : t(
                    'translate.source.latinHoverAttached',
                    'This form carries an attached particle or suffix; the entry is for the word it is attached to.',
                  )}
          </span>
        )}
        {others.length > 0 && (
          <span className="mt-1 block text-[11px] text-gray-500">
            {others.map((other) => `${other.lemma}${other.parse ? ` (${other.parse})` : ''}`).join(' · ')}
          </span>
        )}
        <span className="mt-1.5 block text-[10px] uppercase tracking-wide text-gray-400">
          {citation} · {t('translate.source.latinHoverNoStrongs', 'no Strong’s number')}
        </span>
      </span>
    </span>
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
        data-testid="published-rendering"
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
