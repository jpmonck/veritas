'use client'

/**
 * The reader-facing translation quality report.
 *
 * There is no oracle for translation fidelity, so this note never prints a
 * blended score, a grade or a headline number. It prints the diagnostics that
 * were actually computed, each beside the basis it counts and the limit it
 * cannot cross; it labels model prose as opinion; and it discloses a blended
 * score stored by an older report version instead of rendering that score.
 *
 * A signal that could not be computed is described in words and then omitted.
 * It is never printed as an em dash in a score-shaped slot: a dash there reads
 * as a measurement that failed, and there is no measurement to fail.
 */

import { Badge } from '@/components/ui/badge'
import type {
  TranslationQualityReport,
  TranslationQualitySignal,
} from '@/lib/types/translation-quality'

const GRADE_LABEL = 'Not machine-checked'

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`
}

/**
 * Three signals are shares; readability is a Flesch index. Printing the index
 * with a percent sign would misdescribe its unit.
 */
function formatSignalValue(signal: TranslationQualitySignal): string {
  const value = Math.round(signal.value)
  return signal.id === 'readability' ? `${value} of 100 (reading-ease index)` : `${value}%`
}

/** The `source` on a pre-version-2 row is a placeholder, not a model name. */
function opinionSource(report: TranslationQualityReport): string {
  const source = report.opinion?.source?.trim()
  return source && !source.startsWith('unrecorded') ? source : 'source not recorded'
}

function checkedLine(report: TranslationQualityReport): string {
  const { checked, matched } = report.machineChecked
  if (checked === 0) {
    return 'No fidelity claim was checked against an oracle. Any diagnostic below describes the English text; none of them proves the rendering is right.'
  }
  return `${matched} of ${checked} fidelity claims matched an oracle.`
}

function unverifiableLine(observations: number): string {
  if (observations > 0) {
    return `Not machine-checked: the English wording and ${plural(
      observations,
      'model observation',
      'model observations',
    )}. The wording is a translation choice and the observations are model opinion; neither is a verified fact about fidelity.`
  }
  return 'Not machine-checked: the English wording. It is a translation choice, not a verified fact about fidelity.'
}

export function TranslationQualityReportNote({ report }: { report: TranslationQualityReport }) {
  // A non-finite value is not a measurement; drop it rather than print it.
  const signals = Array.isArray(report.signals)
    ? report.signals.filter(
        (signal): signal is TranslationQualitySignal =>
          !!signal && typeof signal.value === 'number' && Number.isFinite(signal.value),
      )
    : []
  const opinion = report.opinion ?? null
  const legacy = report.legacyScores ?? null
  const observations =
    typeof report.unverifiable?.observations === 'number' ? report.unverifiable.observations : 0

  return (
    <div className="mt-1 space-y-2 text-[0.7rem] leading-relaxed text-muted-foreground">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Badge variant="outline" className="border-slate-300 text-slate-600">
          {GRADE_LABEL}
        </Badge>
        <span>{checkedLine(report)}</span>
      </div>

      {report.notice ? (
        <p>{report.notice}</p>
      ) : legacy ? (
        <p>
          An older report version stored a blended score for this verse. It is not displayed
          because no oracle exists for translation fidelity; re-run the assessment for computed
          signals and labelled observations.
        </p>
      ) : null}

      {signals.length > 0 ? (
        <details open>
          <summary className="cursor-pointer select-none">
            Computed signals ({signals.length})
          </summary>
          <ul className="mt-1 space-y-1 pl-4">
            {signals.map((signal) => (
              <li key={signal.id}>
                <span className="font-medium">
                  {signal.label}: {formatSignalValue(signal)}
                </span>
                <span className="block">{signal.basis}</span>
                <span className="block italic">Limit: {signal.limitation}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : (
        <p>
          No computed signal could be derived for this translation. Nothing is shown in its place
          because there is no measurement to report.
        </p>
      )}

      {opinion ? (
        <details>
          <summary className="cursor-pointer select-none">
            Model opinion ({opinionSource(report)})
          </summary>
          <div className="mt-1 space-y-1 pl-4">
            <p className="italic">
              Model opinion, not a checked judgement. No fidelity assertion was settled against an
              oracle.
            </p>
            {opinion.headline ? <p className="font-medium">{opinion.headline}</p> : null}
            {opinion.strengths.length > 0 ? (
              <p>Strengths: {opinion.strengths.join('; ')}</p>
            ) : null}
            {opinion.risks.length > 0 ? <p>Risks: {opinion.risks.join('; ')}</p> : null}
            {opinion.recommendations.length > 0 ? (
              <p>Suggestions: {opinion.recommendations.join('; ')}</p>
            ) : null}
            {opinion.notableLexemes.length > 0 ? (
              <p>
                Notable lexemes:{' '}
                {opinion.notableLexemes
                  .map((lexeme) =>
                    lexeme.strongsNumber
                      ? `${lexeme.lemma} (${lexeme.strongsNumber})`
                      : lexeme.lemma,
                  )
                  .join('; ')}
              </p>
            ) : null}
          </div>
        </details>
      ) : (
        <p>No model opinion was recorded for this report.</p>
      )}

      <p>{unverifiableLine(observations)}</p>
    </div>
  )
}
