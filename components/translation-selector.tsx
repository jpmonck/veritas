'use client'

import { useState } from 'react'
import Link from 'next/link'

interface Translation {
  id: string
  name: string
  abbreviation: string
  language: string
  description: string
  year: number
  type: 'traditional' | 'dynamic' | 'literal' | 'ai'
  features: string[]
  isAITranslation?: boolean
  /**
   * The provider chain has no source for this edition, so reads are served
   * from the public-domain WEB under this label. Shown before the reader
   * selects it, not only after a chapter loads.
   */
  servedFromWeb?: boolean
}

export function TranslationSelector() {
  const [selectedTranslation, setSelectedTranslation] = useState<string>('ESV')

  const translations: Translation[] = [
    // AI Translation - YOUR KILLER FEATURE!
    {
      id: 'AIV',
      name: 'AIV - Artificial Intelligence Version',
      abbreviation: 'AIV',
      language: 'English',
      description: 'AI-powered translation directly from Greek/Hebrew manuscripts with theological context',
      year: 2024,
      type: 'ai',
      features: [
        'Direct from source texts',
        'Contextual accuracy', 
        'Theological insights',
        'Manuscript variants',
        'Real-time translation'
      ],
      isAITranslation: true
    },
    
    // Traditional Translations
    {
      id: 'ESV',
      name: 'English Standard Version',
      abbreviation: 'ESV',
      language: 'English',
      description: 'Essentially literal translation that emphasizes word-for-word precision',
      year: 2001,
      type: 'literal',
      features: ['Word-for-word accuracy', 'Modern English', 'Scholarly']
    },
    {
      id: 'NASB',
      name: 'New American Standard Bible',
      abbreviation: 'NASB',
      language: 'English',
      description: 'Most literally accurate modern English translation',
      year: 2020,
      type: 'literal',
      features: ['Highly literal', 'Formal equivalence', 'Study-focused'],
      servedFromWeb: true
    },
    {
      id: 'NIV',
      name: 'New International Version',
      abbreviation: 'NIV',
      language: 'English',
      description: 'Balance between word-for-word and thought-for-thought translation',
      year: 2011,
      type: 'dynamic',
      features: ['Readable', 'Accurate', 'Widely used']
    },
    {
      id: 'KJV',
      name: 'King James Version',
      abbreviation: 'KJV',
      language: 'English',
      description: 'Classic 1611 translation with majestic language',
      year: 1611,
      type: 'traditional',
      features: ['Historical', 'Poetic', 'Traditional']
    },
    {
      id: 'NLT',
      name: 'New Living Translation',
      abbreviation: 'NLT',
      language: 'English',
      description: 'Thought-for-thought translation for easy understanding',
      year: 2015,
      type: 'dynamic',
      features: ['Easy to read', 'Clear meaning', 'Contemporary']
    },
    {
      id: 'NRSVue',
      name: 'New Revised Standard Version, Updated Edition',
      abbreviation: 'NRSVue',
      language: 'English',
      description: 'The 2021 update of the NRSV, revised from the manuscript evidence',
      year: 2021,
      type: 'literal',
      features: ['Updated edition', 'Formal equivalence', 'Ecumenical']
    },
    {
      id: 'VUL',
      name: 'Clementine Vulgate',
      abbreviation: 'VUL',
      language: 'Latin',
      description: 'The 1592 Latin Bible of the Western church. Public domain. Not the original language of Scripture.',
      year: 1592,
      type: 'traditional',
      features: ['Latin', 'Historical', 'Public domain']
    },
    {
      id: 'CSB',
      name: 'Christian Standard Bible',
      abbreviation: 'CSB',
      language: 'English',
      description: 'No CSB text source is configured. Choosing CSB reads the public-domain WEB (World English Bible); the reader discloses the substitution.',
      year: 2017,
      type: 'dynamic',
      features: ['Not available', 'Reads served from WEB'],
      servedFromWeb: true
    }
  ]

  const aiTranslation = translations.find(t => t.isAITranslation)
  const traditionalTranslations = translations.filter(t => !t.isAITranslation)

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-5xl font-serif font-bold text-accent mb-4">The Word</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Choose your Bible translation. Experience Scripture in new ways with our AI-powered translation from original sources.
        </p>
      </div>

      {/* AI Translation Highlight */}
      {aiTranslation && (
        <div className="mb-8">
          <div className="bg-gradient-to-r from-purple-600 to-indigo-700 rounded-2xl p-8 text-white shadow-xl">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center mb-3">
                  <span className="bg-white text-purple-600 px-3 py-1 rounded-full text-sm font-semibold mr-3">
                    NEW
                  </span>
                  <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
                    AI-Powered
                  </span>
                </div>
                <h2 className="text-3xl font-serif font-bold mb-3">
                  {aiTranslation.name}{' '}
                  <span className="text-lg font-normal italic">
                    by Veritas ex omnia
                  </span>
                </h2>
                <p className="text-purple-100 mb-4 text-lg">
                  {aiTranslation.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {aiTranslation.features.map((feature, index) => (
                    <span key={index} className="bg-white/20 px-3 py-1 rounded-full text-sm">
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setSelectedTranslation(aiTranslation.id)}
                className={`px-8 py-4 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  selectedTranslation === aiTranslation.id
                    ? 'bg-white text-purple-700 shadow-lg'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                {selectedTranslation === aiTranslation.id ? 'Selected' : 'Use This Translation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Traditional Translations */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {traditionalTranslations.map((translation) => (
          <div
            key={translation.id}
            className={`bg-white border-2 rounded-xl p-6 cursor-pointer transition-all hover:shadow-lg ${
              selectedTranslation === translation.id
                ? 'border-burgundy shadow-lg'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSelectedTranslation(translation.id)}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900 text-lg">
                  {translation.name}
                </h3>
                <p className="text-sm text-gray-500">
                  {translation.abbreviation} • {translation.year}
                </p>
              </div>
              {selectedTranslation === translation.id && (
                <div className="bg-burgundy text-white p-1 rounded-full">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            
            <p className="text-sm text-gray-600 mb-4">
              {translation.description}
            </p>

            {translation.servedFromWeb && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1 mb-3">
                No {translation.abbreviation} text is served. Selecting {translation.abbreviation} reads
                WEB (World English Bible) text, and the reader discloses that. The text is genuine
                Scripture, but it is not the {translation.name}.
              </p>
            )}

            <div className="flex flex-wrap gap-1 mb-3">
              {translation.features.slice(0, 2).map((feature, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                >
                  {feature}
                </span>
              ))}
              {translation.features.length > 2 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-500 rounded text-xs">
                  +{translation.features.length - 2} more
                </span>
              )}
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className={`px-2 py-1 rounded ${
                translation.type === 'literal' ? 'bg-blue-100 text-blue-800' :
                translation.type === 'dynamic' ? 'bg-green-100 text-green-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {translation.type}
              </span>
              <span className="text-gray-500">
                {translation.language}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Translation Comparison Preview */}
      <div className="mt-12 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8">
        <h3 className="text-3xl font-serif font-bold text-gray-900 mb-6 text-center">
          Compare Translations: John 1:1
        </h3>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Traditional Translation */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                ESV (Traditional)
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700 italic leading-relaxed">
                  "In the beginning was the Word, and the Word was with God, and the Word was God."
                </p>
              </div>
              <div className="mt-3 text-sm text-gray-600">
                <p><strong>Greek:</strong> Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν, καὶ θεὸς ἦν ὁ λόγος.</p>
              </div>
            </div>

            {/* AI Translation */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                AI Source Translation (Sample)
                <span className="ml-2 bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">
                  NEW
                </span>
              </h4>
              <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg">
                <p className="text-gray-700 italic leading-relaxed">
                  "From the very origin, the Logos—the divine Expression and Reason—was existing. 
                  This Logos was in intimate relationship with God, and what God was, the Logos also was."
                </p>
              </div>
              <div className="mt-3 text-sm text-gray-600">
                <p><strong>AI Insight:</strong> "Logos" conveys both divine speech and cosmic reason, connecting Jewish wisdom theology with Greek philosophical concepts.</p>
                <p className="mt-2"><strong>Sample:</strong> Illustrative AI output only; it is not a verified translation and cites no manuscript evidence.</p>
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
          Read Bible with {selectedTranslation === 'AIV' ? 'AIV - Artificial Intelligence Version' : selectedTranslation}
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

