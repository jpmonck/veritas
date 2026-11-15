/**
 * Runtime availability of the editions in `BIBLE_EDITIONS`.
 *
 * `served: true` in the edition table means "the provider chain can return this
 * text when it is configured". It is not a promise about one deployment: NIV and
 * NLT answer HTTP 503 when no API.Bible key exists, because there is no
 * public-domain substitute for them. Before this module the picker advertised
 * both as ordinary "Published editions", while NASB/CSB (which also cannot serve
 * their own text) were honestly labelled. A reader who chose NIV got a hard
 * failure with no warning.
 *
 * Availability therefore has to be read from the environment at request time.
 * The rules are pure and exported so both states — key present and key absent —
 * are tested without a server.
 */
import { BIBLE_EDITIONS, editionForCode, type BibleEdition } from './versions'

/** Code -> reader-facing reason this deployment cannot serve it. */
export type UnservedEditions = Record<string, string>

/** Every environment variable whose presence satisfies this edition's key. */
export function editionKeyNames(edition: BibleEdition): string[] {
  if (!edition.hardRequiresKey || !edition.requiresKey) return []
  return [edition.requiresKey, ...(edition.requiresKeyAlternatives ?? [])]
}

function present(value: string | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

/**
 * The editions this deployment cannot serve, with the reason stated in the
 * reader's words. An empty object means every hard-gated edition has its key.
 *
 * The static `unavailable` reason (NRSVue) is included as well, so a caller can
 * use one map for both "never configured" and "not configured here".
 */
export function editionUnavailabilityForEnv(
  env: Record<string, string | undefined> = process.env,
): UnservedEditions {
  const unserved: UnservedEditions = {}
  const editions = BIBLE_EDITIONS as readonly BibleEdition[]
  for (const edition of editions) {
    if (edition.unavailable) {
      unserved[edition.code] = edition.unavailable
      continue
    }
    const names = editionKeyNames(edition)
    if (names.length === 0) continue
    if (!names.some((name) => present(env[name]))) {
      unserved[edition.code] =
        `no ${names.join(' or ')} is configured on this deployment, so the text cannot load`
    }
  }
  return unserved
}

/**
 * Why a requested code cannot be read, in the reader's words, or `null` when it
 * can. A code this reader does not know, a code it can never serve, and a code
 * this deployment has no key for are three different refusals; none may
 * quietly become another edition.
 *
 * `t` is optional so the pure English wording stays available to callers that
 * have no catalogue (the tests, and any server path before a locale is known).
 * `reason` is a deployment fact from `editionUnavailabilityForEnv` and is quoted
 * inside the localised sentence rather than translated, exactly as
 * `editionNoteCopy` quotes it: a reader can match it against a log.
 */
export function editionSelectionProblem(
  code: string,
  unserved: UnservedEditions = {},
  t?: (key: string, fallback?: string) => string,
): string | null {
  const requested = editionForCode(code)
  if (!requested) {
    return format(t, 'reader.error.unknownEdition', '“{code}” is not a translation this reader serves. Choose an edition from the list.', { code })
  }
  if (requested.unavailable) {
    return format(t, 'reader.error.unavailableEdition', '{name} ({code}) cannot be served: {reason}', {
      name: requested.name,
      code: requested.code,
      reason: unavailableReasonText(requested, t),
    })
  }
  const reason = unserved[requested.code]
  if (reason) {
    return format(
      t,
      'reader.error.unservedEdition',
      '{name} ({code}) cannot be served on this deployment: {reason}. Choose another edition.',
      { name: requested.name, code: requested.code, reason },
    )
  }
  return null
}

/**
 * The static "this edition cannot be served" reason, in the reader's language.
 *
 * The reason itself is a FACT and stays in `BIBLE_EDITIONS` as English: the
 * edition API's error body and the environment check quote it, and a reader
 * matching a message against a log must see the same words. Only the rendering
 * is localised, and only for the reason authored in the table — an
 * environment-derived reason (`no SCRIPTURE_API_KEY is configured …`) is a
 * runtime fact and is quoted verbatim by its frames.
 *
 * The licence statement is translated as the same statement, never replaced by
 * a different claim, and the proper nouns (`API.Bible`, `NRSVue`) are not
 * translated in any locale.
 */
export function unavailableReasonText(
  edition: BibleEdition,
  t?: (key: string, fallback?: string) => string,
): string {
  const fact = edition.unavailable ?? ''
  if (!fact || !t) return fact
  return t(`edition.unavailableReason.${edition.code}`, fact)
}

/** `{name}` substitution shared by the three refusals. */
function format(
  t: ((key: string, fallback?: string) => string) | undefined,
  key: string,
  fallback: string,
  values: Record<string, string | number>,
): string {
  const template = t ? t(key, fallback) : fallback
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    values[name] !== undefined ? String(values[name]) : match,
  )
}

/**
 * The option label. A statically unavailable code keeps its old wording; a
 * runtime key-less code says why in the same place NASB/CSB say they read WEB,
 * so no reader can mistake it for a text that will load.
 */
export function editionOptionLabel(
  edition: BibleEdition,
  unserved: UnservedEditions = {},
): string {
  if (edition.unavailable) return `${edition.code} — unavailable`
  if (unserved[edition.code]) {
    return `${edition.code} — ${edition.name} (unavailable here: no provider key)`
  }
  if (!edition.served) {
    return `${edition.code} — ${edition.name} (not served: reads ${edition.servedFrom})`
  }
  const suffixes: string[] = []
  if (edition.aiGenerated) suffixes.push('machine-generated')
  if (edition.language !== 'en') suffixes.push(edition.languageLabel)
  if (edition.cost === 'per-verse') suffixes.push('one call per verse')
  return `${edition.code} — ${edition.name}${suffixes.length > 0 ? ` (${suffixes.join('; ')})` : ''}`
}
