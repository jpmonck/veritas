'use client'

/**
 * The plain translate box: source text in, translated text out.
 *
 * There is deliberately nothing else here: no verse lookup, no lexicon glosses,
 * no Strong's numbers, no commentary, no "words that occur together". The
 * reference-based view below it on `/translate` is the layered surface; this is
 * the simple one a reader asked for.
 *
 * Honesty rules this component implements:
 *  - the detection line never names a language the script cannot support (see
 *    `lib/translate-box/detect.ts`); ambiguous cases say so and the reader can
 *    override the source;
 *  - the result is ALWAYS labelled, and carries no citation: a translation as
 *    machine-generated, an unchanged reply as unchanged — never as a
 *    translation, which is the state reported when `shedar mor` came back
 *    verbatim (it gets its own card, its own label and an explanation, and the
 *    reader may be told what the lexicon says about the words, see
 *    `lib/services/translate-box.ts`);
 *  - when the provider key is missing the box says which key and substitutes
 *    nothing.
 *
 * SIGNED-IN ONLY, BUT NEVER HIDDEN
 *
 * Free-text machine translation is a signed-in feature (the gate is the API:
 * `POST /api/translate/text` answers 401 without a session). The box itself is
 * still rendered for everyone, because a visitor who cannot see the feature will
 * never learn it exists, and because the reference view beside it stays free. A
 * signed-out reader can type; pressing Translate opens the existing auth modal
 * and states why. The same prompt answers a 401 from a session that expired.
 */
import { useId, useMemo, useState } from 'react'
import { ArrowLeftRight, Check, Copy, Languages, Loader2, Lock } from 'lucide-react'
import { AuthModal } from '@/components/auth-modal'
import { useOptionalI18n } from '@/components/i18n-provider'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  BOX_ANCIENT_SOURCES,
  BOX_SOURCE_LANGUAGES,
  BOX_TARGET_LANGUAGES,
  boxLanguage,
  boxTargetOptions,
  type BoxSourceLanguage,
  type BoxTargetLanguage,
} from '@/lib/translate-box/languages'
import { detectBoxScript, hasTranslatableLetters } from '@/lib/translate-box/detect'
import { isEchoTranslation } from '@/lib/translate-box/echo'
import type { BoxLexiconSignal, BoxTokenReading } from '@/lib/translate-box/lexicon-signal'
import { BOX_MAX_CHARS } from '@/lib/translate-box/limits'

interface BoxOutput {
  translation: string
  cached: boolean
  latencyMs: number
  citationsRemoved: number
  target: BoxTargetLanguage
  /**
   * The provider returned the input unchanged. `translation` in this state is
   * NOT a translation and is never presented as one: the card says what
   * happened and the reader keeps the explanation beside the text.
   */
  unchanged: boolean
  /** Checked server-side, and only for a short Latin-script input on an echo. */
  lexicon: BoxLexiconSignal | null
}

/** English fallbacks, so the box renders correctly before the catalogue loads. */
const DETECTION_FALLBACKS: Record<string, string> = {
  'translate.box.detected.hebrewAramaic':
    'Hebrew or Aramaic — the square script does not distinguish them',
  'translate.box.detected.greek': 'Greek — the script cannot tell ancient from modern Greek',
  'translate.box.detected.chineseSimplified': 'Chinese, Simplified script',
  'translate.box.detected.chineseTraditional': 'Chinese, Traditional script',
  'translate.box.detected.chineseAmbiguous':
    'Chinese — Traditional or Simplified cannot be told from this text',
  'translate.box.detected.japanese': 'Japanese — kanji with kana',
  'translate.box.detected.latinScript': 'Latin script — English, French, Spanish or Latin',
  'translate.box.detected.arabic': 'Arabic script',
  'translate.box.detected.mixed': 'More than one script',
  'translate.box.detected.other': 'An unrecognised script',
  'translate.box.detected.none': 'No letters detected',
}

const ERROR_FALLBACKS: Record<string, string> = {
  empty: 'Enter or paste text to translate.',
  'too-long': `This text is longer than the ${BOX_MAX_CHARS.toLocaleString('en-US')}-character limit. Shorten it and try again.`,
  'no-letters': 'There are no letters to translate.',
  'unknown-source': 'Choose a source language this box supports.',
  'unknown-target': 'Choose a target language this box supports.',
  'ancient-target':
    'Translating into Hebrew, Aramaic, Greek or Latin is out of scope for this box. Choose English, 中文（简体）, 中文（繁體）, Français or Español.',
  'same-language': 'The source and target languages are the same.',
  'missing-key':
    'This deployment has no DEEPSEEK_API_KEY, so machine translation is unavailable. Nothing is substituted for it.',
  'provider-error': 'The translation provider did not return a usable translation.',
  timeout: 'The translation took too long to arrive. Try again with a shorter text.',
  'citation-only': 'The provider returned no usable translation.',
}

function fill(template: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.split(`{${key}}`).join(String(value)),
    template,
  )
}

/**
 * A shape guard for the server's lexicon signal. The payload is ours, but the
 * card must not throw on a body it does not recognise: an unrecognised signal
 * is dropped rather than guessed at.
 */
function isLexiconSignal(value: unknown): value is BoxLexiconSignal {
  if (!value || typeof value !== 'object') return false
  const signal = value as { checked?: unknown; tokens?: unknown }
  if (signal.checked !== true || !Array.isArray(signal.tokens)) return false
  return signal.tokens.every((token) => {
    if (!token || typeof token !== 'object') return false
    const reading = token as BoxTokenReading
    return typeof reading.token === 'string' && typeof reading.resolved === 'boolean'
  })
}

export function TranslateBox() {
  const { t } = useOptionalI18n()
  // `useAuth` (not an optional variant) is correct here: `/translate` renders
  // inside `AuthProvider` in the root layout, and the existing auth modal needs
  // that provider too. The component's own tests mock the context.
  const { user } = useAuth()
  const [authOpen, setAuthOpen] = useState(false)
  const base = useId()
  const ids = {
    heading: `${base}-heading`,
    description: `${base}-description`,
    text: `${base}-text`,
    counter: `${base}-counter`,
    source: `${base}-source`,
    target: `${base}-target`,
    detection: `${base}-detection`,
    error: `${base}-error`,
    outputHeading: `${base}-output-heading`,
    output: `${base}-output`,
  }

  const [text, setText] = useState('')
  const [source, setSource] = useState<BoxSourceLanguage>('auto')
  const [target, setTarget] = useState<BoxTargetLanguage>('en')
  const [output, setOutput] = useState<BoxOutput | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  // Shown when a signed-out reader submits, or when the server answers 401
  // because the session expired between page load and submit.
  const [signInPrompt, setSignInPrompt] = useState(false)

  const detection = useMemo(() => detectBoxScript(text), [text])
  const count = useMemo(() => Array.from(text).length, [text])
  const tooLong = count > BOX_MAX_CHARS
  const hasLetters = hasTranslatableLetters(text)
  const sameLanguage = source !== 'auto' && source === target
  const empty = text.trim().length === 0

  const sourceLanguage = source === 'auto' ? null : boxLanguage(source)
  const targetLanguage = boxLanguage(target) ?? boxLanguage('en')!

  const inputLang = source === 'auto' ? detection.langTag : sourceLanguage?.langTag ?? 'und'
  const inputDir = source === 'auto' ? detection.dir : sourceLanguage?.dir ?? 'ltr'

  const canSwap =
    source !== 'auto' &&
    (BOX_TARGET_LANGUAGES as readonly string[]).includes(source) &&
    source !== target

  const disabled = busy || empty || tooLong || !hasLetters || sameLanguage

  function resetResult() {
    setOutput(null)
    setError(null)
    setCopied(false)
    setSignInPrompt(false)
  }

  function changeText(value: string) {
    setText(value)
    resetResult()
  }

  function swap() {
    if (!canSwap) return
    const nextSource = target
    const nextTarget = source as BoxTargetLanguage
    setSource(nextSource)
    setTarget(nextTarget)
    resetResult()
  }

  async function runTranslation() {
    if (disabled) {
      if (empty) setError(t('translate.box.error.empty', ERROR_FALLBACKS.empty))
      return
    }

    // The courtesy gate. The real one is the route's 401; doing it here as well
    // keeps a signed-out reader from spending a request (and their IP backstop)
    // on an answer the server will refuse anyway.
    if (!user) {
      setOutput(null)
      setError(null)
      setSignInPrompt(true)
      setAuthOpen(true)
      return
    }

    setBusy(true)
    setError(null)
    setOutput(null)
    setCopied(false)

    // The text this request is about. The reader may edit the box while the
    // provider is working, and `changeText` clears the result, so the echo test
    // must compare the reply to what was actually sent.
    const submitted = text

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 30_000)
    try {
      const response = await fetch('/api/translate/text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, sourceLanguage: source, targetLanguage: target }),
        signal: controller.signal,
      })
      const payload = (await response.json().catch(() => null)) as
        | (Record<string, unknown> & { success?: boolean })
        | null

      if (response.status === 401) {
        // The session ended between page load and submit. Same prompt as the
        // pre-flight check, not a generic error.
        setSignInPrompt(true)
        setAuthOpen(true)
        return
      }

      if (response.status === 429) {
        const seconds = Number(payload?.retryAfterSeconds ?? 60)
        setError(
          fill(
            t(
              'translate.box.rateLimited',
              'Too many translations from this connection. Try again in {seconds} seconds.',
            ),
            { seconds: Number.isFinite(seconds) ? seconds : 60 },
          ),
        )
        return
      }

      if (!response.ok || !payload?.success) {
        const code = typeof payload?.code === 'string' ? payload.code : ''
        const localised = code ? t(`translate.box.error.${code}`, ERROR_FALLBACKS[code] ?? '') : ''
        setError(
          localised ||
            (typeof payload?.error === 'string' ? payload.error : '') ||
            t('translate.box.error.generic', 'The translation could not be produced.'),
        )
        return
      }

      const translation = String(payload.translation ?? '')
      // The server stamps the state; the client checks too, so a reply that is
      // an echo can never be rendered as a translation even if the stamp is
      // missing (an older API, a relay, a cached body).
      const unchanged =
        payload.unchanged === true ||
        payload.status === 'unchanged' ||
        isEchoTranslation(submitted, translation)

      setOutput({
        translation,
        cached: payload.cached === true,
        latencyMs: Number(payload.latencyMs ?? 0),
        citationsRemoved: Number(payload.citationsRemoved ?? 0),
        target,
        unchanged,
        lexicon: unchanged && isLexiconSignal(payload.lexicon) ? payload.lexicon : null,
      })
    } catch (caught) {
      const aborted = caught instanceof Error && caught.name === 'AbortError'
      setError(
        aborted
          ? t('translate.box.error.timeout', ERROR_FALLBACKS.timeout)
          : t('translate.box.error.generic', 'The translation could not be produced.'),
      )
    } finally {
      clearTimeout(timer)
      setBusy(false)
    }
  }

  async function copy() {    if (!output) return
    try {
      await navigator.clipboard.writeText(output.translation)
      setCopied(true)
      setTimeout(() => setCopied(false), 2_000)
    } catch {
      setError(t('translate.box.copyFailed', 'The translation could not be copied.'))
    }
  }

  return (
    <section
      aria-labelledby={ids.heading}
      aria-describedby={ids.description}
      className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6"
    >
      <h2
        id={ids.heading}
        className="mb-1 flex items-center gap-2 font-serif text-2xl font-bold text-gray-900"
      >
        <Languages className="h-5 w-5 text-accent" aria-hidden="true" />
        {t('translate.box.heading', 'Translate text')}
      </h2>
      <p id={ids.description} className="mb-4 text-sm text-gray-600">
        {t(
          'translate.box.subtitle',
          'Paste a sentence or paragraph in any language, choose where it should go, and translate. The result is machine-generated, not a published edition.',
        )}
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          void runTranslation()
        }}
        className="space-y-3"
      >
        <div>
          <label htmlFor={ids.text} className="mb-1 block text-sm font-semibold text-gray-700">
            {t('translate.box.textLabel', 'Text to translate')}
          </label>
          <Textarea
            id={ids.text}
            value={text}
            onChange={(event) => changeText(event.target.value)}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                event.preventDefault()
                void runTranslation()
              }
            }}
            rows={5}
            lang={inputLang}
            dir={inputDir}
            aria-describedby={`${ids.counter} ${ids.detection}`}
            placeholder={t('translate.box.placeholder', 'Paste or type text…')}
            className="min-h-[140px]"
          />
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
            <p id={ids.counter} className={tooLong ? 'font-semibold text-red-700' : 'text-gray-500'}>
              {fill(
                t('translate.box.counter', '{count} / {limit} characters'),
                { count, limit: BOX_MAX_CHARS.toLocaleString('en-US') },
              )}
            </p>
            <p className="text-gray-500">
              {t('translate.box.keyboardHint', 'Ctrl/Cmd + Enter to translate')}
            </p>
          </div>
          <p id={ids.detection} className="mt-1 text-xs text-gray-600" aria-live="polite">
            {!empty && detection.family !== 'none' && source === 'auto' && (
              <>
                <span className="font-semibold">{t('translate.box.detected', 'Detected')}: </span>
                {t(detection.labelKey, DETECTION_FALLBACKS[detection.labelKey])}
                {detection.family === 'latin-script' && (
                  <span className="text-gray-500">
                    {' '}
                    {t(
                      'translate.box.detected.transliterationNote',
                      'Hebrew or Aramaic written in Latin letters looks the same as English, French or Spanish here, so this line cannot tell them apart.',
                    )}
                  </span>
                )}
                {detection.ambiguous && (
                  <span className="text-gray-500">
                    {' '}
                    {t(
                      'translate.box.detected.ambiguous',
                      'More than one language is plausible here, so this box does not choose for you. Pick the source language if you know it.',
                    )}
                  </span>
                )}
              </>
            )}
          </p>
        </div>

        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <div>
            <label htmlFor={ids.source} className="mb-1 block text-sm font-semibold text-gray-700">
              {t('translate.box.source', 'From')}
            </label>
            <select
              id={ids.source}
              value={source}
              onChange={(event) => {
                setSource(event.target.value as BoxSourceLanguage)
                resetResult()
              }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="auto">{t('translate.box.source.auto', 'Detect language')}</option>
              <optgroup label={t('translate.box.group.ancient', 'Ancient sources')}>
                {BOX_SOURCE_LANGUAGES.filter((code) =>
                  (BOX_ANCIENT_SOURCES as readonly string[]).includes(code),
                ).map((code) => (
                  <option key={code} value={code}>
                    {boxLanguage(code)?.endonym ?? code}
                  </option>
                ))}
              </optgroup>
              <optgroup label={t('translate.box.group.modern', 'User languages')}>
                {boxTargetOptions().map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.endonym}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={swap}
            disabled={!canSwap}
            aria-label={t('translate.box.swap', 'Swap source and target languages')}
            title={
              canSwap
                ? t('translate.box.swap', 'Swap source and target languages')
                : t(
                    'translate.box.swapUnavailable',
                    'Swapping needs a modern source language: the box does not translate into Hebrew, Aramaic, Greek or Latin.',
                  )
            }
          >
            <ArrowLeftRight aria-hidden="true" />
          </Button>

          <div>
            <label htmlFor={ids.target} className="mb-1 block text-sm font-semibold text-gray-700">
              {t('translate.box.target', 'Into')}
            </label>
            <select
              id={ids.target}
              value={target}
              onChange={(event) => {
                setTarget(event.target.value as BoxTargetLanguage)
                resetResult()
              }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              {boxTargetOptions().map((language) => (
                <option key={language.code} value={language.code}>
                  {language.endonym}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="text-xs text-gray-500">
          {t(
            'translate.box.targetNote',
            'The box translates into the five user languages only. Translating into Hebrew, Aramaic, Greek or Latin is out of scope.',
          )}
        </p>

        {tooLong && (
          <p className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="alert">
            {fill(
              t(
                'translate.box.tooLong',
                'This text is longer than the {limit}-character limit ({count} characters). Shorten it and try again.',
              ),
              { count, limit: BOX_MAX_CHARS.toLocaleString('en-US') },
            )}
          </p>
        )}
        {!tooLong && !empty && !hasLetters && (
          <p className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="alert">
            {t('translate.box.error.no-letters', ERROR_FALLBACKS['no-letters'])}
          </p>
        )}
        {!tooLong && !empty && hasLetters && sameLanguage && (
          <p className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="alert">
            {t('translate.box.error.same-language', ERROR_FALLBACKS['same-language'])}
          </p>
        )}
        {empty && (
          <p className="text-sm text-gray-500">
            {t('translate.box.empty', 'Paste or type some text to begin.')}
          </p>
        )}

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={disabled}>
            {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
            {busy
              ? t('translate.box.translating', 'Translating…')
              : t('translate.box.translate', 'Translate')}
          </Button>
          <span aria-live="polite" className="text-sm text-gray-600">
            {busy ? t('translate.box.working', 'Waiting for the provider…') : ''}
          </span>
        </div>
      </form>

      {/* The sign-in prompt. It appears on submit, never instead of the box:
          the reader keeps their text, knows the feature exists, and is sent to
          the auth modal the rest of the app already uses. */}
      {signInPrompt && !user && (
        <div
          className="mt-4 rounded border border-burgundy/40 bg-amber-50 px-3 py-3 text-sm text-amber-900"
          role="status"
        >
          <p className="flex items-center gap-2 font-semibold">
            <Lock className="h-4 w-4" aria-hidden="true" />
            {t('translate.box.signIn.heading', 'Sign in to translate')}
          </p>
          <p className="mt-1 leading-relaxed">
            {t(
              'translate.box.signIn.body',
              'Free-text machine translation is for signed-in readers, so one account cannot be used as an anonymous proxy for the provider bill. The reference view below stays free and needs no account.',
            )}
          </p>
          <Button type="button" size="sm" className="mt-3" onClick={() => setAuthOpen(true)}>
            {t('translate.box.signIn.action', 'Sign in')}
          </Button>
        </div>
      )}

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />

      <div aria-live="polite">
        {error && (
          <p
            id={ids.error}
            role="alert"
            className="mt-4 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900"
          >
            {error}
          </p>
        )}

        {output && output.unchanged && (
          <section
            aria-labelledby={ids.outputHeading}
            className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4"
          >
            <h3 id={ids.outputHeading} className="text-sm font-semibold text-amber-900">
              {t('translate.box.unchangedHeading', 'Returned unchanged — not a translation')}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-amber-900">
              {t(
                'translate.box.unchangedBody',
                'The provider sent this text back exactly as you entered it, so nothing here is a rendering of it. That usually means it read the words as a proper name, or as a transliteration it could not resolve. Nothing has been added, changed or guessed.',
              )}
            </p>
            <p
              id={ids.output}
              lang={boxLanguage(output.target)?.langTag ?? output.target}
              dir={boxLanguage(output.target)?.dir ?? 'ltr'}
              className="mt-2 whitespace-pre-wrap break-words rounded border border-amber-200 bg-white/70 px-3 py-2 text-base leading-relaxed text-gray-900"
            >
              {output.translation}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded border border-amber-400 bg-amber-100 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-900">
                {t('translate.box.unchangedLabel', 'Returned unchanged · not a translation')}
              </span>
              <span className="text-xs text-gray-600">
                {t('translate.box.unchangedWhen', 'the provider returned this text unchanged')}
                {' · '}
                {output.latencyMs} ms
              </span>
            </div>

            {output.lexicon && output.lexicon.tokens.length > 0 && (
              <div className="mt-3 border-t border-amber-200 pt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-900">
                  {t(
                    'translate.box.lexiconHeading',
                    'What the Hebrew/Aramaic lexicon says about these words',
                  )}
                </p>
                <ul className="mt-1 space-y-1 text-sm text-gray-800">
                  {output.lexicon.tokens.map((reading) => (
                    <li key={reading.token}>
                      {reading.resolved && reading.strongsNumber ? (
                        <>
                          {fill(
                            t(
                              reading.language === 'aramaic'
                                ? 'translate.box.lexiconMatchAramaic'
                                : 'translate.box.lexiconMatch',
                              reading.language === 'aramaic'
                                ? '“{token}” matches {number} {lemma} — “{gloss}” (listed as Aramaic)'
                                : '“{token}” matches {number} {lemma} — “{gloss}”',
                            ),
                            {
                              token: reading.token,
                              number: reading.strongsNumber,
                              lemma: reading.lemma ?? '',
                              gloss: reading.gloss ?? '',
                            },
                          )}
                        </>
                      ) : (
                        <span className="text-gray-700">
                          {fill(
                            t(
                              'translate.box.lexiconNoMatch',
                              '“{token}” does not match any entry in the Hebrew/Aramaic lexicon by this spelling.',
                            ),
                            { token: reading.token },
                          )}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-xs text-gray-600">
                  {t(
                    'translate.box.lexiconNote',
                    'A lexicon match names the entry a word could be; it is not a translation of the sentence. A miss only means this spelling has no entry — the same word is often written more than one way.',
                  )}
                </p>
              </div>
            )}
          </section>
        )}

        {output && !output.unchanged && (
          <section
            aria-labelledby={ids.outputHeading}
            className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 id={ids.outputHeading} className="text-sm font-semibold text-gray-800">
                {t('translate.box.resultHeading', 'Translation')}
              </h3>
              <Button type="button" variant="outline" size="sm" onClick={copy}>
                {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                {copied
                  ? t('translate.box.copied', 'Copied')
                  : t('translate.box.copy', 'Copy')}
              </Button>
            </div>
            <p
              id={ids.output}
              lang={boxLanguage(output.target)?.langTag ?? output.target}
              dir={boxLanguage(output.target)?.dir ?? 'ltr'}
              className="whitespace-pre-wrap break-words text-base leading-relaxed text-gray-900"
            >
              {output.translation}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded border border-purple-300 bg-purple-50 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-purple-900">
                {t(
                  'translate.box.resultLabel',
                  'Machine-generated translation · not a published edition',
                )}
              </span>
              <span className="text-xs text-gray-500">
                {output.cached
                  ? t('translate.box.cached', 'served from the database cache')
                  : t('translate.box.fresh', 'generated just now')}
                {' · '}
                {output.latencyMs} ms
              </span>
            </div>
          </section>
        )}
      </div>
    </section>
  )
}
