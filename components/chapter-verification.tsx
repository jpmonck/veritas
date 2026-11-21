/**
 * The per-verse verification state on a chapter page.
 *
 * The reader's `VerificationLedgerNote` is the full note: a badge, the tier's
 * sentence, every annotated claim and a disclosure of what was not checked.
 * That is the right weight for one verse under study and the wrong weight for
 * 1,189 chapter pages, where a block under every verse would bury the text.
 *
 * This is the compact form. A verse graded `verified` carries nothing at all:
 * silence is the correct signal, because the page has no finding to add. A
 * verse that was partly checked, contradicted, or never reached at all gets one
 * small mark beside its number, in the gap the existing layout already leaves
 * between the number and the text. The words are the reader's own — copied from
 * `lib/verification-copy` through the English catalogue — and the visible glyph
 * is only a shorthand for them, never the whole claim. The full label and the
 * reason are in the element's text, so a crawler, a screen reader and a hover
 * all read the same sentence a sighted reader would get from the legend.
 *
 * A no-report row is not a failed check. It is not a passing check either. It
 * gets its own state (`no-report`) and its own sentence, and it is never folded
 * into `contradicted`, which is a positive finding against the source index.
 */
import { verificationGradeLabel } from '@/lib/verification-copy'
import type {
  CachedChapterStatus,
  CachedVerificationGrade,
} from '@/lib/services/aiv-cache'

/** The four stored grades plus the absence of any usable report. */
export type VerseVerificationState = CachedVerificationGrade | 'no-report'

export interface VerseVerificationEntry {
  verse: number
  state: VerseVerificationState
}

/** The English catalogue is the source; the page itself is English today. */
const passthrough = (_key: string, english?: string) => english ?? _key

const STORED_GRADE_LABEL: Record<CachedVerificationGrade, string> = {
  verified: verificationGradeLabel('verified', passthrough),
  partially_verified: verificationGradeLabel('partially_verified', passthrough),
  unverified: verificationGradeLabel('unverified', passthrough),
  contradicted: verificationGradeLabel('contradicted', passthrough),
}

export const VERIFICATION_LABEL: Record<VerseVerificationState, string> = {
  ...STORED_GRADE_LABEL,
  // The reader shows a null ledger as `unverified`, whose exact words are
  // "Not machine-checked". The same words apply here; the difference from a
  // stored `unverified` grade is in the reason below, not in a new euphemism.
  'no-report': STORED_GRADE_LABEL.unverified,
}

/** Why this verse carries the mark. The stored grade is a claim about why. */
const VERIFICATION_REASON: Record<VerseVerificationState, string> = {
  verified: 'The stored report found every checkable claim supported.',
  partially_verified:
    'Some checkable claims matched the source index; some did not, or could not be settled.',
  unverified: 'A report is stored, but no checkable claim was confirmed.',
  contradicted:
    'A checkable claim contradicts the source index; the prose is shown as written.',
  'no-report': 'No verification report is stored for this verse.',
}

/**
 * A shorthand that is legible without colour: `!` is a finding against the
 * text, `~` an approximation, `?` a check that settled nothing, and `∅` the
 * absence of a report. The word is in the same element, not in a legend alone.
 */
const VERIFICATION_GLYPH: Record<VerseVerificationState, string> = {
  verified: '',
  partially_verified: '~',
  unverified: '?',
  contradicted: '!',
  'no-report': '∅',
}

const VERIFICATION_TONE: Record<VerseVerificationState, string> = {
  verified: '',
  partially_verified: 'text-amber-700',
  unverified: 'text-slate-500',
  contradicted: 'text-rose-700',
  'no-report': 'text-muted-foreground/70',
}

/**
 * One small mark, positioned in the gap after the verse number.
 *
 * The parent must be `relative`; the mark is absolutely placed so a marked verse
 * and an unmarked one occupy exactly the same layout. It contains real text
 * (visually hidden) rather than a `title` alone, because `title` is not in the
 * crawlable prose and is not announced consistently.
 */
export function VerseVerificationMarker({ state }: { state: VerseVerificationState }) {
  if (state === 'verified') return null
  const label = VERIFICATION_LABEL[state]
  const reason = VERIFICATION_REASON[state]
  return (
    <span
      data-verification-state={state}
      title={`${label}. ${reason}`}
      className={`absolute left-full top-1/2 ml-0.5 -translate-y-1/2 select-none text-[10px] font-semibold leading-none ${VERIFICATION_TONE[state]}`}
    >
      <span aria-hidden="true">{VERIFICATION_GLYPH[state]}</span>
      <span className="sr-only">{`${label}. ${reason}`}</span>
    </span>
  )
}

export interface ChapterVerificationCounts {
  total: number
  /** Verses with any stored grade, including one that settled nothing. */
  reported: number
  verified: number
  partiallyVerified: number
  unverified: number
  contradicted: number
  noReport: number
}

/**
 * The arithmetic behind the summary line.
 *
 * Exported so the test can pin the count a reader is shown, and so the sentence
 * below cannot drift into a hardcoded figure. `reported` is every verse with a
 * stored grade; `noReport` is `total - reported`, never a second independent
 * count that could disagree with it.
 */
export function chapterVerificationCounts(
  states: readonly VerseVerificationEntry[],
): ChapterVerificationCounts {
  const counts: ChapterVerificationCounts = {
    total: states.length,
    reported: 0,
    verified: 0,
    partiallyVerified: 0,
    unverified: 0,
    contradicted: 0,
    noReport: 0,
  }
  for (const entry of states) {
    switch (entry.state) {
      case 'verified':
        counts.verified += 1
        counts.reported += 1
        break
      case 'partially_verified':
        counts.partiallyVerified += 1
        counts.reported += 1
        break
      case 'unverified':
        counts.unverified += 1
        counts.reported += 1
        break
      case 'contradicted':
        counts.contradicted += 1
        counts.reported += 1
        break
      case 'no-report':
        counts.noReport += 1
        break
    }
  }
  return counts
}

function verseList(verses: readonly number[]): string {
  if (verses.length === 0) return ''
  if (verses.length === 1) return `verse ${verses[0]}`
  const last = verses.at(-1)
  return `verses ${verses.slice(0, -1).join(', ')} and ${last}`
}

/**
 * The one plain sentence above the chapter.
 *
 * It names how many verses carry a report and how many are contradicted, and it
 * says so in words when nothing in the chapter has a report. It never uses a
 * count as a synonym for a clean result: a reported verse may still be
 * `unverified`, so that figure is named separately when it is not zero.
 */
export function chapterVerificationSentence(
  states: readonly VerseVerificationEntry[],
): string {
  const counts = chapterVerificationCounts(states)
  if (counts.total === 0) {
    return 'No verse in this chapter is printable, so there is no verification state to report.'
  }
  if (counts.reported === 0) {
    return 'No verse in this chapter has a verification report: nothing on this page is machine-checked.'
  }

  const contradicted = states
    .filter((entry) => entry.state === 'contradicted')
    .map((entry) => entry.verse)
    .sort((left, right) => left - right)
  const contradictionClause =
    counts.contradicted === 0
      ? 'none is contradicted'
      : counts.contradicted === 1
        ? `1 is contradicted (${verseList(contradicted)})`
        : `${counts.contradicted} are contradicted (${verseList(contradicted)})`

  const parts = [
    `Verification: ${counts.reported} of ${counts.total} ${
      counts.total === 1 ? 'verse has' : 'verses have'
    } a verification report; ${contradictionClause}.`,
  ]
  if (counts.unverified > 0) {
    parts.push(
      `${counts.unverified} ${
        counts.unverified === 1 ? 'report settles' : 'reports settle'
      } no checkable claim.`,
    )
  }
  if (counts.noReport > 0) {
    parts.push(
      `${counts.noReport} ${
        counts.noReport === 1 ? 'verse has' : 'verses have'
      } no report.`,
    )
  }
  return parts.join(' ')
}

/**
 * What the marks mean, built only from the states the chapter actually uses.
 * A chapter of verified verses therefore carries no legend and no marks.
 */
export function chapterVerificationLegend(
  states: readonly VerseVerificationEntry[],
): string {
  const present = new Set(states.map((entry) => entry.state))
  const marks: string[] = []
  if (present.has('contradicted')) marks.push('! contradicted')
  if (present.has('partially_verified')) marks.push('~ partly verified')
  if (present.has('unverified')) marks.push('? not machine-checked')
  if (present.has('no-report')) marks.push('∅ no report')
  if (marks.length === 0) return ''
  const silence = present.has('verified') ? ' Verified verses are unmarked.' : ''
  return `Marked: ${marks.join(' · ')}.${silence}`
}

/**
 * The summary above the chapter.
 *
 * A cache read failure is not an empty report. The existing AIV notice already
 * says the English rendering could not be read; this line says the same about
 * the verification state, so the page never turns an unread ledger into "no
 * report" or, worse, an implied pass.
 */
export function ChapterVerificationSummary({
  states,
  status,
}: {
  states: readonly VerseVerificationEntry[]
  status: CachedChapterStatus
}) {
  if (status === 'read-failed') {
    return (
      <p
        data-chapter-verification="unreadable"
        className="border-l-2 border-border pl-3 text-xs leading-relaxed text-muted-foreground"
      >
        Verification state could not be read for this chapter: the cached rows
        could not be read just now. Nothing here is being shown as checked or
        unchecked.
      </p>
    )
  }
  if (status === 'unconfigured') {
    return (
      <p
        data-chapter-verification="unavailable"
        className="border-l-2 border-border pl-3 text-xs leading-relaxed text-muted-foreground"
      >
        Verification state is not available for this chapter: the cached rows are
        not configured in this deployment.
      </p>
    )
  }
  const sentence = chapterVerificationSentence(states)
  const legend = chapterVerificationLegend(states)
  return (
    <p
      data-chapter-verification="summary"
      className="border-l-2 border-border pl-3 text-xs leading-relaxed text-muted-foreground"
    >
      {sentence}
      {legend ? ` ${legend}` : ''}
    </p>
  )
}
