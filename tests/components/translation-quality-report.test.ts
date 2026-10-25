/**
 * The reader must not see a score that does not exist.
 *
 * These tests pin the presentation rules of the reader-facing quality note:
 * computed signals are shown with the basis they count and the limit they
 * cannot cross; a report with no computable signal says so instead of showing
 * dashes; a legacy row discloses its stored blended score without printing it;
 * and no numeric quality score is rendered in any case.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TranslationQualityReportNote } from '@/components/translation-quality-report'
import type {
  TranslationQualityReport,
  TranslationQualitySignal,
} from '@/lib/types/translation-quality'

function report(overrides: Partial<TranslationQualityReport> = {}): TranslationQualityReport {
  return {
    reference: 'John 1:1',
    sourceLanguage: 'greek',
    uiLanguage: 'en',
    translationStyle: 'literary',
    generationMode: 'ai',
    version: 2,
    grade: 'not-machine-checked',
    machineChecked: { checked: 0, matched: 0 },
    signals: [],
    opinion: null,
    unverifiable: { rendering: 1, observations: 0, total: 1 },
    qaSummary: {
      headline: '',
      strengths: [],
      risks: [],
      recommendations: [],
      notableLexemes: [],
    },
    lexicalIssues: [],
    discourseIssues: [],
    doctrinalIssues: [],
    readabilityNotes: [],
    status: 'completed',
    ...overrides,
  }
}

function render(value: TranslationQualityReport): string {
  return renderToStaticMarkup(createElement(TranslationQualityReportNote, { report: value }))
}

const SIGNALS: TranslationQualitySignal[] = [
  {
    id: 'lexicalCoverage',
    label: 'English keyword coverage',
    value: 70,
    basis:
      'Share of keyword candidates derived from the verse lexicon that appear as tokens in the translation.',
    limitation: 'String matching only. A faithful paraphrase can score low.',
    provenance: 'computed',
  },
  {
    id: 'readability',
    label: 'Flesch reading ease',
    value: 62,
    basis: 'Flesch reading ease from sentence length and estimated syllables.',
    limitation: 'A readability index, not fidelity.',
    provenance: 'computed',
  },
]

describe('TranslationQualityReportNote', () => {
  it('shows computed signals with their basis and limit', () => {
    const html = render(report({ signals: SIGNALS }))

    expect(html).toContain('Not machine-checked')
    expect(html).toContain('Computed signals (2)')
    expect(html).toContain('English keyword coverage: 70%')
    expect(html).toContain(
      'Share of keyword candidates derived from the verse lexicon that appear as tokens in the translation.',
    )
    expect(html).toContain('Limit: String matching only.')
    expect(html).toContain('Flesch reading ease: 62 of 100 (reading-ease index)')
    expect(html).toContain('Limit: A readability index, not fidelity.')
    expect(html).not.toContain('No computed signal could be derived')
  })

  it('says no signal could be derived instead of printing dashes', () => {
    const html = render(report())

    expect(html).toContain('No computed signal could be derived for this translation.')
    expect(html).not.toContain('Computed signals')
    expect(html).not.toContain('\u2014')
    expect(html).not.toContain('\u2013')
  })

  it('labels model prose as opinion', () => {
    const html = render(
      report({
        signals: SIGNALS,
        opinion: {
          provenance: 'model-opinion',
          source: 'deepseek-chat',
          headline: 'The rendering is literal.',
          strengths: ['Retains the clause order'],
          risks: ['Sounds wooden'],
          recommendations: ['Smooth the opening clause'],
          notableLexemes: [{ lemma: 'λόγος', strongsNumber: 'G3056', note: 'word' }],
        },
        unverifiable: { rendering: 1, observations: 4, total: 5 },
      }),
    )

    expect(html).toContain('Model opinion (deepseek-chat)')
    expect(html).toContain('Model opinion, not a checked judgement.')
    expect(html).toContain('Strengths: Retains the clause order')
    expect(html).toContain('Risks: Sounds wooden')
    expect(html).toContain('Suggestions: Smooth the opening clause')
    expect(html).toContain('Notable lexemes: λόγος (G3056)')
    expect(html).toContain('4 model observations')
  })

  it('discloses a legacy blended score without printing it', () => {
    const html = render(
      report({
        legacyScores: {
          reportVersion: null,
          overallScore: 91,
          lexicalScore: 88,
          discourseScore: 77,
          doctrinalScore: 66,
          readabilityScore: 55,
        },
        notice:
          'This report predates report version 2. Its blended scores are not displayed; re-run the assessment for computed signals and labelled observations.',
        opinion: {
          provenance: 'model-opinion',
          source: 'unrecorded (pre-version-2 report)',
          headline: 'Older note.',
          strengths: [],
          risks: [],
          recommendations: [],
          notableLexemes: [],
        },
      }),
    )

    expect(html).toContain('This report predates report version 2.')
    expect(html).toContain('No computed signal could be derived for this translation.')
    expect(html).toContain('Model opinion (source not recorded)')
    // The five stored scores must not leak into the reader, not even as text.
    for (const score of ['91', '88', '77', '66', '55']) {
      expect(html).not.toContain(score)
    }
    expect(html).not.toContain('\u2014')
  })

  it('discloses a legacy score even when the service supplied no notice', () => {
    const html = render(
      report({
        legacyScores: {
          reportVersion: 1,
          overallScore: 84,
          lexicalScore: 83,
          discourseScore: 82,
          doctrinalScore: 81,
          readabilityScore: 80,
        },
      }),
    )

    expect(html).toContain('An older report version stored a blended score for this verse.')
    expect(html).toContain('It is not displayed')
    for (const score of ['84', '83', '82', '81', '80']) {
      expect(html).not.toContain(score)
    }
  })

  it('never renders a numeric quality score or the old score framing', () => {
    const html = render(
      report({
        signals: SIGNALS,
        overallScore: 93,
        lexicalScore: 87,
        discourseScore: 76,
        doctrinalScore: 64,
        readabilityScore: 58,
      }),
    )

    expect(html).not.toContain('Quality Score')
    expect(html).not.toContain('Lexical')
    expect(html).not.toContain('Discourse')
    expect(html).not.toContain('Doctrinal')
    for (const score of ['93', '87', '76', '64', '58']) {
      expect(html).not.toContain(score)
    }
    // The badge is the only grade, and it is words rather than a letter.
    expect(html).toContain('Not machine-checked')
  })
})
