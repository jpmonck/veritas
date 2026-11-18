import Link from 'next/link'
import { AudioLines } from 'lucide-react'
import type {
  HeardGroup,
  HeardLatinCandidate,
  HeardLexiconCandidate,
  HeardSemanticCandidate,
  HeardWordPayload,
} from '@/lib/services/heard-word-search'
import type { HeardRuleId } from '@/lib/services/heard-word'

type TranslateTranslate = (key: string, fallback?: string) => string

const SCRIPT: Record<string, string> = {
  hebrew: 'hbo',
  aramaic: 'arc',
  greek: 'grc',
  latin: 'la',
}

const RULE_KEYS: Record<HeardRuleId, string> = {
  aspiration: 'translate.heard.rule.aspiration',
  labial: 'translate.heard.rule.labial',
  sibilant: 'translate.heard.rule.sibilant',
  velar: 'translate.heard.rule.velar',
  dental: 'translate.heard.rule.dental',
  affricate: 'translate.heard.rule.affricate',
  labiodental: 'translate.heard.rule.labiodental',
  vowel: 'translate.heard.rule.vowel',
  doubling: 'translate.heard.rule.doubling',
  glide: 'translate.heard.rule.glide',
}

const RULE_FALLBACKS: Record<HeardRuleId, string> = {
  aspiration: 'h / kh / ch / ḥ are one sound',
  labial: 'b / v / w are one sound',
  sibilant: 's / sh / ś are one sound',
  velar: 'k / q / c are one sound',
  dental: 't / th are one sound',
  affricate: 'ts / tz / z are one sound',
  labiodental: 'p / ph / f are one sound',
  vowel: 'the vowels differ',
  doubling: 'a doubled consonant counts once',
  glide: 'j / y / i are one sound',
}

const LANGUAGE_KEYS: Record<string, string> = {
  hebrew: 'translate.heard.group.hebrew',
  aramaic: 'translate.heard.group.aramaic',
  greek: 'translate.heard.group.greek',
  latin: 'translate.heard.group.latin',
}

const LANGUAGE_FALLBACKS: Record<string, string> = {
  hebrew: 'Hebrew',
  aramaic: 'Aramaic',
  greek: 'Greek',
  latin: 'Attested Vulgate forms',
}

const LANGUAGE_SCOPE_VALUES = ['auto', 'hebrew', 'aramaic', 'greek', 'latin'] as const

function stateLabel(state: string, t: TranslateTranslate): string {
  return t(`translate.heard.state.${state}`, state)
}

function scriptOf(language: string): string {
  return SCRIPT[language] ?? 'la'
}

/**
 * The heard-word lookup: one section of `/translate`, rendered on the server.
 *
 * There is no client component and no per-keystroke request. The lookup is an
 * explicit submit — a plain GET form — because the scoring pass reads three
 * cached catalogues and ~46k attested Latin forms, and a fuzzy scan on every
 * keystroke would block typing for no benefit. A submitted answer is also a
 * linkable URL, which is what makes the `barak` ambiguity inspectable.
 */
export function HeardWordLookup({
  t,
  query,
  language,
  payload,
}: {
  t: TranslateTranslate
  query: string
  language: string
  payload: HeardWordPayload | null
}) {
  return (
    <section
      id="heard-a-word"
      aria-labelledby="heard-word-heading"
      className="mt-12 rounded-xl border border-gray-200 bg-white p-6"
    >
      <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-burgundy">
        <AudioLines className="h-4 w-4" aria-hidden="true" />
        {t('translate.heard.eyebrow', 'Sounds like')}
      </p>
      <h2 id="heard-word-heading" className="mb-2 font-serif text-2xl font-bold text-gray-900">
        {t('translate.heard.title', 'Heard a word?')}
      </h2>
      <p className="mb-4 text-sm text-gray-600">
        {t(
          'translate.heard.hint',
          'Type the word the way it sounded, in Latin letters — haris, khesed, elokeem. This searches how biblical words SOUND, not what they mean, and every candidate says which spelling rule made it a candidate.',
        )}
      </p>

      <form method="get" action="/translate#heard-a-word" className="grid gap-3 sm:grid-cols-[2fr_1fr_auto]">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-semibold text-gray-700">
            {t('translate.heard.form.query', 'What you heard')}
          </span>
          <input
            type="text"
            name="heard"
            defaultValue={query}
            placeholder={t('translate.heard.form.queryPlaceholder', 'haris')}
            className="rounded-lg border border-gray-300 px-3 py-2"
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-semibold text-gray-700">
            {t('translate.heard.form.language', 'Language (optional)')}
          </span>
          <select name="heardLang" defaultValue={language} className="rounded-lg border border-gray-300 px-3 py-2">
            {LANGUAGE_SCOPE_VALUES.map((value) => (
              <option key={value} value={value}>
                {t(
                  `translate.heard.form.language.${value}`,
                  value === 'auto'
                    ? 'Any of Hebrew, Aramaic, Greek, Latin'
                    : LANGUAGE_FALLBACKS[value],
                )}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-burgundy px-4 py-2 font-semibold text-white hover:bg-burgundy/90 sm:w-auto"
          >
            {t('translate.heard.form.submit', 'Find the sound')}
          </button>
        </div>
      </form>

      {payload && <HeardWordResult payload={payload} t={t} />}

      <p className="mt-6 text-xs leading-relaxed text-gray-500">
        {t(
          'translate.heard.footnote',
          'A sound match is not a definition. Where a word is genuinely ambiguous — barak is “bless”, “lightning” and the name Barak — every candidate is shown with the reason it matched, and nothing is chosen for you.',
        )}
      </p>
    </section>
  )
}

function HeardWordResult({ payload, t }: { payload: HeardWordPayload; t: TranslateTranslate }) {
  const { phonetic, semantic } = payload
  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
        <p className="text-sm font-semibold text-gray-900">
          {t('translate.heard.result.heading', '“{word}” — {state}').replace(
            '{word}',
            payload.query,
          ).replace('{state}', stateLabel(phonetic.state, t))}
        </p>
        <p className="mt-1 text-xs text-gray-600">
          {t('translate.heard.result.key', 'Folded sound key: {key}').replace(
            '{key}',
            payload.key || '—',
          )}
        </p>
      </div>

      {payload.looksLikeEnglish && (
        <p className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {t(
            'translate.heard.english',
            'That is also an ordinary English word. A sound coincidence is weak evidence here, so no candidate below is presented as a confident match; the meaning group is probably what you want.',
          )}
        </p>
      )}

      {phonetic.state === 'unresolved' && (
        <p className="rounded border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-700">
          {t(`translate.heard.unresolved.${phonetic.reason}`, unresolvedFallback(phonetic.reason))}
        </p>
      )}

      {phonetic.state === 'none' && (
        <p className="rounded border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-700">
          {t(
            'translate.heard.none.body',
            'No lexicon entry resembles that sound. That does not mean the word is not in the Bible: it may be a modern word, a name from another language, or something outside this corpus.',
          )}
        </p>
      )}

      {phonetic.state === 'weak' && (
        <p className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {t(
            'translate.heard.weak.body',
            'Nothing here is close enough to call a match. The nearest sounds are listed so you can judge, but treat them as guesses rather than identifications.',
          )}
        </p>
      )}

      {phonetic.groups
        .filter((group) => group.candidates.length > 0)
        .map((group) => (
          <HeardGroupView key={group.language} group={group} t={t} />
        ))}

      {phonetic.latin && phonetic.latin.candidates.length > 0 && (
        <LatinGroupView
          candidates={phonetic.latin.candidates}
          state={phonetic.latin.state}
          t={t}
        />
      )}

      <section aria-labelledby="heard-semantic-heading" className="rounded-lg border border-gray-200 p-4">
        <h3 id="heard-semantic-heading" className="font-serif text-lg font-bold text-gray-900">
          {t('translate.heard.semantic.title', 'Means this word')}
        </h3>
        <p className="mb-3 mt-1 text-xs text-gray-600">
          {t(
            'translate.heard.semantic.hint',
            'This group matches the word’s MEANING, not its sound. It is a different question from the one above, and the two are never mixed into one list.',
          )}
        </p>
        {semantic.state === 'unavailable' ? (
          <p className="text-sm text-gray-600">
            {t(
              'translate.heard.semantic.unavailable',
              'The meaning search has no Latin lexicon, so no meaning match is possible. Only attested Vulgate forms are shown for Latin.',
            )}
          </p>
        ) : semantic.state === 'none' ? (
          <p className="text-sm text-gray-600">
            {t('translate.heard.semantic.none', 'No lexicon entry glosses that word.')}
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {semantic.candidates.map((candidate) => (
              <SemanticRow key={`${candidate.language}-${candidate.strongsNumber}`} candidate={candidate} t={t} />
            ))}
          </ul>
        )}
      </section>

      <p className="text-[11px] text-gray-500">
        {t('translate.heard.diagnostics', 'Scored {scanned} entries in {ms} ms.')
          .replace('{scanned}', String(payload.diagnostics.scanned))
          .replace('{ms}', String(payload.diagnostics.latencyMs))}
      </p>
    </div>
  )
}

function unresolvedFallback(reason: string | undefined): string {
  if (reason === 'too-short') return 'Type at least three letters of what you heard.'
  if (reason === 'not-latin-script')
    return 'This box expects a Latin-letter approximation of the sound. For text in its own script, use the lexicon search.'
  return 'The lexicon could not be read, so nothing was scored.'
}

function HeardGroupView({ group, t }: { group: HeardGroup; t: TranslateTranslate }) {
  return (
    <section aria-labelledby={`heard-group-${group.language}`}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={`heard-group-${group.language}`} className="font-serif text-lg font-bold text-gray-900">
          {t(LANGUAGE_KEYS[group.language] ?? group.language, LANGUAGE_FALLBACKS[group.language])}
        </h3>
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          {stateLabel(group.state, t)}
        </span>
      </div>
      <ul className="divide-y divide-gray-100">
        {group.candidates.map((candidate) => (
          <LexiconRow key={candidate.strongsNumber} candidate={candidate} t={t} />
        ))}
      </ul>
    </section>
  )
}

function CandidateHeader({
  candidate,
  t,
}: {
  candidate: HeardLexiconCandidate | HeardSemanticCandidate
  t: TranslateTranslate
}) {
  const language = candidate.language
  const script = scriptOf(language)
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span
        lang={script}
        dir={script === 'hbo' || script === 'arc' ? 'rtl' : 'ltr'}
        className="font-serif text-xl text-gray-900"
      >
        {candidate.lemma}
      </span>
      <span className="text-sm italic text-gray-600" lang="la">
        {candidate.transliteration}
      </span>
      {'strongsNumber' in candidate && candidate.strongsNumber && (
        <Link
          href={candidate.href}
          className="rounded bg-burgundy/10 px-1.5 py-0.5 text-xs font-semibold text-burgundy hover:bg-burgundy/20"
        >
          {candidate.strongsNumber}
        </Link>
      )}
      <span className="text-xs text-gray-500">
        {t('translate.heard.occurrences', '{count} occurrences').replace(
          '{count}',
          String(candidate.frequency ?? 0),
        )}
      </span>
    </div>
  )
}

function RuleList({ rules, t }: { rules: HeardRuleId[]; t: TranslateTranslate }) {
  if (rules.length === 0) return null
  return (
    <p className="mt-1 text-xs text-gray-600">
      <span className="font-semibold">{t('translate.heard.rules.label', 'Why it matched')}: </span>
      {rules.map((rule) => t(RULE_KEYS[rule], RULE_FALLBACKS[rule])).join(' · ')}
    </p>
  )
}

function LexiconRow({ candidate, t }: { candidate: HeardLexiconCandidate; t: TranslateTranslate }) {
  return (
    <li className="py-3">
      <CandidateHeader candidate={candidate} t={t} />
      <p className="mt-1 text-sm text-gray-700">
        {candidate.gloss ?? t('translate.heard.noGloss', 'no gloss recorded')}
      </p>
      <p className="mt-1 text-xs text-gray-500">
        <span className="rounded bg-gray-100 px-1.5 py-0.5 font-semibold uppercase tracking-wide text-gray-700">
          {t(`translate.heard.confidence.${candidate.confidence}`, candidate.confidence)}
        </span>{' '}
        <span lang="la" className="italic">
          {candidate.spelling}
        </span>
        {candidate.prefix && (
          <>
            {' · '}
            {t('translate.heard.prefix', 'the stored sound continues yours')}
          </>
        )}
      </p>
      <RuleList rules={candidate.rules} t={t} />
      <Link href={candidate.href} className="mt-1 inline-block text-xs font-semibold text-burgundy hover:underline">
        {t('translate.heard.openEntry', 'Open the lexicon entry')}
      </Link>
    </li>
  )
}

function LatinGroupView({
  candidates,
  state,
  t,
}: {
  candidates: HeardLatinCandidate[]
  state: string
  t: TranslateTranslate
}) {
  return (
    <section aria-labelledby="heard-group-latin" className="rounded-lg border border-dashed border-gray-300 p-4">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="heard-group-latin" className="font-serif text-lg font-bold text-gray-900">
          {t('translate.heard.group.latin', 'Attested Vulgate forms')}
        </h3>
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          {stateLabel(state, t)}
        </span>
      </div>
      <p className="mb-3 rounded bg-gray-50 px-3 py-2 text-xs text-gray-600">
        {t(
          'translate.heard.group.latinNote',
          'Latin has no Strong’s numbers, so a word resolves by lemma — the dictionary headword its form belongs to — not by a numbered index. These are forms recorded in the Clementine Vulgate, matched here by sound; this list claims no gloss and no Strong’s number for them.',
        )}
      </p>
      <ul className="divide-y divide-gray-100">
        {candidates.map((candidate) => (
          <li key={`${candidate.form}-${candidate.example ?? ''}`} className="py-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span lang="la" className="font-serif text-xl text-gray-900">
                {candidate.form}
              </span>
              {candidate.frequency === null ? (
                <span className="text-xs text-gray-500">
                  {t('translate.heard.latin.inflection', 'inflected form of a curated Vulgate entry')}
                </span>
              ) : (
                <span className="text-xs text-gray-500">
                  {t('translate.heard.occurrences', '{count} occurrences').replace(
                    '{count}',
                    String(candidate.frequency),
                  )}
                </span>
              )}
              {candidate.example && (
                <span className="text-xs text-gray-500">
                  {t('translate.heard.example', 'recorded at {passage}').replace(
                    '{passage}',
                    candidate.example,
                  )}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-gray-500">
              <span className="rounded bg-gray-100 px-1.5 py-0.5 font-semibold uppercase tracking-wide text-gray-700">
                {t(`translate.heard.confidence.${candidate.confidence}`, candidate.confidence)}
              </span>{' '}
              <span className="italic">{candidate.spelling}</span>
            </p>
            <RuleList rules={candidate.rules} t={t} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function SemanticRow({
  candidate,
  t,
}: {
  candidate: HeardSemanticCandidate
  t: TranslateTranslate
}) {
  return (
    <li className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2">
      <span lang={scriptOf(candidate.language)} className="font-serif text-lg text-gray-900">
        {candidate.lemma}
      </span>
      <span className="text-sm italic text-gray-600" lang="la">
        {candidate.transliteration}
      </span>
      <Link
        href={candidate.href}
        className="rounded bg-burgundy/10 px-1.5 py-0.5 text-xs font-semibold text-burgundy hover:bg-burgundy/20"
      >
        {candidate.strongsNumber}
      </Link>
      <span className="text-sm text-gray-700">
        {candidate.gloss ?? t('translate.heard.noGloss', 'no gloss recorded')}
      </span>
      <span className="text-xs text-gray-500">
        {t(`translate.heard.region.${candidate.region}`, candidate.region)}
      </span>
    </li>
  )
}
