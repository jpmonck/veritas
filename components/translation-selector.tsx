'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  BIBLE_EDITIONS,
  editionForCode,
  unavailableEditions,
  type BibleEdition,
} from '@/lib/bible/versions'
import { useI18n } from '@/components/i18n-provider'
import { unavailableReasonText } from '@/lib/bible/edition-availability'
import {
  formatMessage,
  notOfferedCopy,
  type EditionTranslate,
} from '@/lib/bible/edition-copy'

/**
 * The translation chooser page.
 *
 * It used to keep its own prose list, which is how it ended up putting AIV
 * first and describing editions the reader could not serve. Every card is now
 * generated from `BIBLE_EDITIONS`; the only copy that lives here is layout.
 */
function featuresFor(edition: BibleEdition, t: EditionTranslate): string[] {
  const features = [edition.languageLabel]
  if (edition.aiGenerated) {
    features.push(t('edition.selector.feature.machine', 'Machine-generated'))
  } else if (!edition.served) {
    features.push(
      formatMessage(t('edition.selector.feature.reads', 'Reads {code}'), {
        code: edition.servedFrom ?? '',
      }),
    )
  } else if (edition.cost === 'per-verse') {
    features.push(
      t('edition.selector.feature.perVerse', 'One upstream call per verse'),
    )
  } else {
    features.push(
      t('edition.selector.feature.chapter', 'One upstream call per chapter'),
    )
  }
  return features
}

const TYPE_STYLES: Record<BibleEdition['kind'], string> = {
  literal: 'bg-blue-100 text-blue-800',
  dynamic: 'bg-green-100 text-green-800',
  traditional: 'bg-yellow-100 text-yellow-800',
  ai: 'bg-purple-100 text-purple-800',
}

export function TranslationSelector() {
  const editions = BIBLE_EDITIONS as readonly BibleEdition[]
  const aiEdition = editions.find((edition) => edition.aiGenerated)
  const offered = editions.filter((edition) => !edition.aiGenerated && !edition.unavailable)
  const missing = unavailableEditions()
  const [selectedTranslation, setSelectedTranslation] = useState<string>('ESV')
  const selected = editionForCode(selectedTranslation)
  const { t } = useI18n()
  const notOffered = notOfferedCopy(
    missing.map((edition) => ({
      code: edition.code,
      name: edition.name,
      reason: unavailableReasonText(edition, t),
    })),
    t,
  )

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-5xl font-serif font-bold text-accent mb-4">The Word</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          {t(
            'edition.selector.intro',
            "Read the editions this app actually serves. Where an edition has no text source, the chooser says so instead of showing another edition's words under its name.",
          )}
        </p>
      </div>

      {/* Machine-generated translation, labelled as such */}
      {aiEdition && (
        <div className="mb-8">
          <div className="bg-gradient-to-r from-purple-600 to-indigo-700 rounded-2xl p-8 text-white shadow-xl">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center mb-3">
                  <span className="bg-white text-purple-600 px-3 py-1 rounded-full text-sm font-semibold mr-3">
                    {t('edition.machineBadge', 'MACHINE-GENERATED')}
                  </span>
                  <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
                    {t('edition.notPublished', 'Not a published edition')}
                  </span>
                </div>
                <h2 className="text-3xl font-serif font-bold mb-3">{aiEdition.name}</h2>
                <p className="text-purple-100 mb-4 text-lg">{aiEdition.description}</p>
                <div className="flex flex-wrap gap-2">
                  {featuresFor(aiEdition, t).map((feature) => (
                    <span key={feature} className="bg-white/20 px-3 py-1 rounded-full text-sm">
                      {feature}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-sm text-purple-100">{aiEdition.attribution}</p>
              </div>
              <button
                onClick={() => setSelectedTranslation(aiEdition.code)}
                className={`px-8 py-4 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  selectedTranslation === aiEdition.code
                    ? 'bg-white text-purple-700 shadow-lg'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                {selectedTranslation === aiEdition.code
                  ? t('edition.selector.selected', 'Selected')
                  : t('edition.selector.use', 'Use This Translation')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offered editions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {offered.map((edition) => (
          <div
            key={edition.code}
            className={`bg-white border-2 rounded-xl p-6 cursor-pointer transition-all hover:shadow-lg ${
              selectedTranslation === edition.code
                ? 'border-burgundy shadow-lg'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSelectedTranslation(edition.code)}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900 text-lg">{edition.name}</h3>
                <p className="text-sm text-gray-500">
                  {edition.code} • {edition.year}
                </p>
              </div>
              {selectedTranslation === edition.code && (
                <div className="bg-burgundy text-white p-1 rounded-full">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              )}
            </div>

            <p className="text-sm text-gray-600 mb-4">{edition.description}</p>

            {!edition.served && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1 mb-3">
                {t(`edition.disclosure.${edition.code}`, edition.disclosure)}
              </p>
            )}

            <div className="flex flex-wrap gap-1 mb-3">
              {featuresFor(edition, t).map((feature) => (
                <span
                  key={feature}
                  className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                >
                  {feature}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className={`px-2 py-1 rounded ${TYPE_STYLES[edition.kind]}`}>
                {t(`edition.kind.${edition.kind}`, edition.kind)}
              </span>
              <span className="text-gray-500">{edition.languageLabel}</span>
            </div>
          </div>
        ))}
      </div>

      {notOffered && <p className="mb-8 text-sm text-gray-500">{notOffered}</p>}

      {/* Translation Comparison Preview */}
      <div className="mt-12 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8">
        <h3 className="text-3xl font-serif font-bold text-gray-900 mb-6 text-center">
          Compare Translations: John 1:1
        </h3>

        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                ESV (Published)
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700 italic leading-relaxed">
                  &ldquo;In the beginning was the Word, and the Word was with God, and the Word was
                  God.&rdquo;
                </p>
              </div>
              <div className="mt-3 text-sm text-gray-600">
                <p>
                  <strong>Greek:</strong> Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν, καὶ θεὸς
                  ἦν ὁ λόγος.
                </p>
                <p className="mt-2 text-xs text-gray-500">{editionForCode('ESV')?.attribution}</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                {aiEdition ? `${aiEdition.code} (Machine-generated sample)` : 'Machine-generated sample'}
              </h4>
              <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg">
                <p className="text-gray-700 italic leading-relaxed">
                  &ldquo;From the very origin, the Logos—the divine Expression and Reason—was
                  existing. This Logos was in intimate relationship with God, and what God was, the
                  Logos also was.&rdquo;
                </p>
              </div>
              <div className="mt-3 text-sm text-gray-600">
                <p>
                  <strong>AI Insight:</strong> &ldquo;Logos&rdquo; conveys both divine speech and
                  cosmic reason, connecting Jewish wisdom theology with Greek philosophical
                  concepts.
                </p>
                <p className="mt-2">
                  <strong>Sample:</strong> Illustrative machine output only; it is not a verified
                  translation and cites no manuscript evidence.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 flex flex-wrap gap-4 justify-center">
        <Link
          href={`/word/read?translation=${selectedTranslation}`}
          className="bg-burgundy text-white px-6 py-3 rounded-lg font-semibold hover:bg-burgundy/90 transition-colors"
        >
          {formatMessage(t('edition.selector.readWith', 'Read the Bible with {code}'), {
            code: selected?.code ?? selectedTranslation,
          })}
        </Link>
        <Link
          href="/documentation"
          className="border-2 border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:border-burgundy hover:text-burgundy transition-colors"
        >
          Learn About Translation Philosophy
        </Link>
      </div>
    </div>
  )
}
