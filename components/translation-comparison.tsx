'use client'

import { useState, useEffect } from 'react'
import { aiTranslationService } from '@/lib/services/ai-translation-service'
import type { AITranslationResponse } from '@/lib/services/ai-translation-service'

interface TranslationComparisonProps {
  passage: string
}

export function TranslationComparison({ passage }: TranslationComparisonProps) {
  const [comparison, setComparison] = useState<{
    ai: AITranslationResponse
    traditional: Array<{
      version: string
      text: string
    }>
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (passage) {
      loadComparison()
    }
  }, [passage])

  const loadComparison = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await aiTranslationService.compareTranslations(passage)
      setComparison(data)
    } catch (err) {
      console.error('Failed to load translation comparison:', err)
      setError('Failed to load translation comparison. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-burgundy mx-auto mb-4"></div>
        <p className="text-gray-600">Loading AI translation...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
        <p className="text-red-800">{error}</p>
        <button
          onClick={loadComparison}
          className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    )
  }

  if (!comparison) {
    return (
      <div className="text-center py-8">
        <button
          onClick={loadComparison}
          disabled={loading}
          className="bg-burgundy text-white px-6 py-3 rounded-lg font-semibold hover:bg-burgundy/90 transition-colors disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Compare AI vs Traditional Translations'}
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* AI Translation */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-xl p-6">
        <div className="flex items-center mb-4">
          <h3 className="text-xl font-serif font-bold text-purple-900">
            AI Source Translation
          </h3>
          <span className="ml-3 bg-purple-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
            {Math.round(comparison.ai.confidence * 100)}% Confidence
          </span>
        </div>
        
        <div className="bg-white rounded-lg p-4 mb-4">
          <p className="text-lg text-gray-800 italic leading-relaxed">
            "{comparison.ai.translatedText}"
          </p>
        </div>

        {/* Original Text */}
        <div className="mb-4 bg-gray-900 rounded-lg p-4">
          <p className="text-gray-300 text-sm mb-2 font-semibold">Original Text:</p>
          <p className="text-white text-lg font-serif">{comparison.ai.originalText}</p>
          <p className="text-gray-400 text-sm mt-2">{comparison.ai.transliteration}</p>
        </div>

        {/* AI Insights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Theological Insights</h4>
            <ul className="text-sm text-gray-700 space-y-2">
              {comparison.ai.theologicalInsights.map((insight, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-purple-500 mr-2 font-bold">•</span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Word Studies</h4>
            <div className="space-y-3">
              {comparison.ai.wordStudies.map((study, index) => (
                <div key={index} className="text-sm bg-white p-3 rounded-lg border border-gray-200">
                  <span className="font-semibold text-purple-700 font-serif">{study.word}</span>
                  <span className="text-gray-500 ml-2">({study.strongsNumber})</span>
                  <p className="text-gray-600 mt-1">{study.definition}</p>
                  <p className="text-gray-700 mt-1 italic">{study.significance}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Manuscript Notes */}
        {comparison.ai.manuscriptNotes.length > 0 && (
          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Manuscript Notes</h4>
            <ul className="text-sm text-gray-700 space-y-1">
              {comparison.ai.manuscriptNotes.map((note, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Grammatical Analysis */}
        {comparison.ai.grammaticalAnalysis.length > 0 && (
          <div className="mt-4">
            <h4 className="font-semibold text-gray-900 mb-2">Grammatical Analysis</h4>
            <ul className="text-sm text-gray-700 space-y-1">
              {comparison.ai.grammaticalAnalysis.map((analysis, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-gray-400 mr-2">•</span>
                  <span>{analysis}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Traditional Translations */}
      <div>
        <h3 className="text-xl font-serif font-bold text-gray-900 mb-4">
          Traditional Translations
        </h3>
        <div className="space-y-4">
          {comparison.traditional.map((translation, index) => (
            <div key={index} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <h4 className="font-semibold text-gray-900 mb-2">{translation.version}</h4>
              <p className="text-gray-700 italic leading-relaxed">"{translation.text}"</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

