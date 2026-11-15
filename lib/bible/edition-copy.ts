/**
 * Reader-facing edition copy, in the reader's language.
 *
 * `BIBLE_EDITIONS` and `edition-availability.ts` hold FACTS (codes, names,
 * licences, why a code cannot load). This module formats those facts into the
 * sentences a reader sees, using the `editions` message namespace. Before it,
 * the picker label, the group headings, the option suffixes and the
 * served-edition notice were English-only, so a Chinese reader got translated
 * chrome around an untranslated control.
 *
 * The code identifiers (`WEB`, `NASB`, `SBLGNT`) are never translated: they are
 * the edition's identity, not prose.
 */
import type { BibleEdition, EditionGroupId } from './versions'
import type { UnservedEditions } from './edition-availability'
import {
  isVulgatePsalterEdition,
  vulgatePsalmIsRenumbered,
  vulgatePsalmSourceParts,
  type VulgatePsalmPlan,
} from './vulgate-versification'
import { parseServedCodes } from '@/components/edition-notice'

/** The `t(key, fallback)` signature `useI18n()` already provides. */
export type EditionTranslate = (key: string, defaultText?: string) => string

/**
 * `{name}` substitution. Deliberately tiny: message files are flat JSON, and a
 * full ICU runtime for placeholder swaps would be a new dependency for four
 * variables.
 */
export function formatMessage(
  template: string,
  vars: Record<string, string | number | undefined>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = vars[key]
    return value === undefined ? match : String(value)
  })
}

export function editionGroupLabel(
  id: EditionGroupId,
  t: EditionTranslate,
  fallback: string,
): string {
  return t(`edition.group.${id}`, fallback)
}

/**
 * The `<option>` label.
 *
 * Mirrors `editionOptionLabel` (which stays for API responses) but reads its
 * sentences from messages. Every suffix is a separate fact, so a translator
 * controls phrasing rather than concatenating English fragments.
 */
export function editionOptionText(
  edition: BibleEdition,
  unserved: UnservedEditions,
  t: EditionTranslate,
): string {
  const base = { code: edition.code, name: edition.name }
  if (edition.unavailable) {
    return formatMessage(t('edition.option.unavailable', '{code} — unavailable'), base)
  }
  if (unserved[edition.code]) {
    return formatMessage(
      t('edition.option.unserved', '{code} — {name} (unavailable here: no provider key)'),
      base,
    )
  }
  if (!edition.served) {
    return formatMessage(
      t('edition.option.notServed', '{code} — {name} (not served: reads {servedFrom})'),
      { ...base, servedFrom: edition.servedFrom ?? '' },
    )
  }
  const suffixes: string[] = []
  if (edition.aiGenerated) {
    suffixes.push(t('edition.suffix.machine', 'machine-generated'))
  }
  if (edition.language !== 'en') {
    // The language's own name as its readers write it.
    suffixes.push(edition.languageLabel)
  }
  if (edition.cost === 'per-verse') {
    suffixes.push(t('edition.suffix.perVerse', 'one call per verse'))
  }
  if (suffixes.length === 0) {
    return formatMessage(t('edition.option.standard', '{code} — {name}'), base)
  }
  return formatMessage(
    t('edition.option.withSuffixes', '{code} — {name} ({suffixes})'),
    { ...base, suffixes: suffixes.join('; ') },
  )
}

export interface EditionNoteCopy {
  tone: 'warning' | 'machine' | 'muted'
  text: string
}

/**
 * The sentence under the picker for the selected edition, or null.
 *
 * `reason` is the provider's own explanation (English, from the environment
 * check). It is quoted verbatim inside a localised frame rather than being
 * translated, so a reader can match it against a deployment log.
 */
export function editionNoteCopy(
  edition: BibleEdition,
  reason: string | undefined,
  t: EditionTranslate,
): EditionNoteCopy | null {
  if (reason) {
    return {
      tone: 'warning',
      text: formatMessage(
        t(
          'edition.note.runtime',
          '{code} cannot load on this deployment: {reason}. This is a configuration limit, not a temporary outage — choose another edition.',
        ),
        { code: edition.code, reason },
      ),
    }
  }

  if (!edition.served && edition.disclosure) {
    // The per-edition disclosure is localised by code; the table's own English
    // sentence is the fallback when a message is missing.
    return {
      tone: 'warning',
      text: t(`edition.disclosure.${edition.code}`, edition.disclosure),
    }
  }

  if (edition.aiGenerated) {
    return {
      tone: 'machine',
      text: t(
        'edition.note.machine',
        'Machine-generated text. This is not a published edition and has had no human editorial review.',
      ),
    }
  }

  if (edition.cost === 'per-verse') {
    return {
      tone: 'muted',
      text: t(
        'edition.note.perVerse',
        'This edition loads one request per verse from the provider. A long chapter (Psalm 119 has 176 verses) can take a while.',
      ),
    }
  }

  if (isVulgatePsalterEdition(edition.code)) {
    return {
      tone: 'muted',
      text: t(
        'edition.note.vulgatePsalter',
        'This edition follows the Vulgate Psalter: in the Psalms the chapter numbers and verse boundaries can differ from the Hebrew/Protestant numbering. The reader shows both numbers when it does.',
      ),
    }
  }

  return null
}

/** The "Not offered: …" footnote, or null when nothing is excluded. */
export function notOfferedCopy(
  missing: ReadonlyArray<{ code: string; name: string; reason: string }>,
  t: EditionTranslate,
): string | null {
  if (missing.length === 0) return null
  const entry = t('edition.notOffered.entry', '{name} ({code}) — {reason}')
  const list = missing
    .map((item) => formatMessage(entry, { name: item.name, code: item.code, reason: item.reason }))
    .join('; ')
  return formatMessage(t('edition.notOffered', 'Not offered: {list}'), { list })
}

/** How the public-domain stand-in is named to readers. */
export function webEditionName(t: EditionTranslate): string {
  return t('edition.served.web', 'the WEB (World English Bible)')
}

/** The served-edition name, localised. */
export function servedEditionNameLocalised(
  codes: readonly string[],
  t: EditionTranslate,
): string {
  if (codes.length === 0) return ''
  if (codes.length === 1) {
    return codes[0].endsWith('*') ? webEditionName(t) : codes[0]
  }
  return formatMessage(
    t('edition.served.mixed', 'a mixture of editions ({codes})'),
    { codes: codes.join(', ') },
  )
}

/**
 * The disclosure shown when the provider answered with another edition.
 *
 * `scope` picks the chapter or verse sentence. Both name the requested and the
 * served edition and state that the text is genuine Scripture of a different
 * edition — the point the English-only version made.
 */
export function servedEditionNoticeLocalised(input: {
  requested: string
  served: string
  scope: 'chapter' | 'verse'
  t: EditionTranslate
}): string {
  const key = input.scope === 'chapter' ? 'edition.notice.chapter' : 'edition.notice.verse'
  const fallback =
    input.scope === 'chapter'
      ? 'The {requested} provider did not serve this chapter. The verses shown are from {served}; they are genuine Scripture, but not {requested}.'
      : 'The {requested} provider did not serve this verse. The verse shown is from {served}; it is genuine Scripture, but not {requested}.'
  return formatMessage(input.t(key, fallback), {
    requested: input.requested,
    served: input.served,
  })
}

/**
 * `servedEditionNotice` in the reader's language, from the raw provider marker.
 *
 * Returns null on the same conditions as the English helper, so a caller can
 * keep clearing the notice when the requested edition really was served.
 */
export function servedEditionNoticeFor(
  servedVersion: unknown,
  requestedVersion: unknown,
  scope: 'chapter' | 'verse',
  t: EditionTranslate,
): string | null {
  const codes = Array.from(new Set(parseServedCodes(servedVersion)))
  if (codes.length === 0) return null
  if (typeof requestedVersion !== 'string') return null
  const requested = requestedVersion.trim().toUpperCase()
  if (!requested) return null
  if (codes.length === 1 && codes[0] === requested) return null
  return servedEditionNoticeLocalised({
    requested,
    served: servedEditionNameLocalised(codes, t),
    scope,
    t,
  })
}

/**
 * The source chapters of an English psalm in the edition's own numbering, as
 * the reader writes them: `22`, `113:1–8`, `146 & 147`.
 *
 * `vulgatePsalmSourceParts` is the measured fact; this function only formats
 * it. The separator and the range dash are message keys so a translator can
 * choose the convention their readers expect.
 */
export function vulgatePsalmSourceText(plan: VulgatePsalmPlan, t: EditionTranslate): string {
  const separator = t('edition.versification.separator', ' & ')
  const range = t('edition.versification.range', '{chapter}:{from}–{to}')
  return vulgatePsalmSourceParts(plan)
    .map((part) =>
      part.wholeChapter
        ? String(part.chapter)
        : formatMessage(range, {
            chapter: part.chapter,
            from: part.verseFrom,
            to: part.verseTo,
          }),
    )
    .join(separator)
}

/**
 * `(Vulgate 22)` — the parenthetical that sits beside the reader's chapter
 * title so the same psalm has both citations on screen.
 */
export function vulgatePsalmTitleSuffix(plan: VulgatePsalmPlan, t: EditionTranslate): string {
  const label = formatMessage(
    t('edition.versification.vulgate.label', 'Vulgate {chapters}'),
    { chapters: vulgatePsalmSourceText(plan, t) },
  )
  return formatMessage(t('edition.versification.vulgate.titleSuffix', '({label})'), { label })
}

/**
 * The sentence above the chapter. Returns null for a psalm whose Vulgate
 * chapter number is the English one: there is nothing to disclose there.
 */
export function vulgatePsalmNotice(
  plan: VulgatePsalmPlan,
  book: string,
  t: EditionTranslate,
): string | null {
  if (!vulgatePsalmIsRenumbered(plan.englishChapter)) return null
  const label = formatMessage(
    t('edition.versification.vulgate.label', 'Vulgate {chapters}'),
    { chapters: vulgatePsalmSourceText(plan, t) },
  )
  return formatMessage(
    t(
      'edition.versification.vulgate.notice',
      'This edition follows the Vulgate’s Psalm numbering: the psalm requested as {book} {psalm} is {label}. The verses below are the ones this edition holds under that reference.',
    ),
    { book, psalm: plan.englishChapter, label },
  )
}
