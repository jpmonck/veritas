/**
 * Search suggestions based on common theological queries and verses
 */

export interface SearchSuggestion {
  query: string
  type: 'verse' | 'concept' | 'theologian' | 'doctrine'
  description?: string
}

const COMMON_VERSES: SearchSuggestion[] = [
  { query: 'John 3:16', type: 'verse', description: 'For God so loved the world...' },
  { query: 'John 1:1', type: 'verse', description: 'In the beginning was the Word...' },
  { query: 'Romans 8:28', type: 'verse', description: 'All things work together for good...' },
  { query: 'Genesis 1:1', type: 'verse', description: 'In the beginning, God created...' },
  { query: 'Philippians 4:13', type: 'verse', description: 'I can do all things...' },
  { query: 'Jeremiah 29:11', type: 'verse', description: 'Plans to prosper you...' },
  { query: 'Matthew 28:19', type: 'verse', description: 'Great Commission' },
  { query: '1 Corinthians 13', type: 'verse', description: 'Love chapter' },
  { query: 'Psalm 23', type: 'verse', description: 'The Lord is my shepherd...' },
  { query: 'Romans 3:23', type: 'verse', description: 'All have sinned...' },
]

const THEOLOGICAL_CONCEPTS: SearchSuggestion[] = [
  { query: 'grace', type: 'concept', description: 'Divine favor and mercy' },
  { query: 'salvation', type: 'concept', description: 'Deliverance from sin' },
  { query: 'covenant', type: 'concept', description: 'God\'s binding promises' },
  { query: 'Trinity', type: 'doctrine', description: 'One God, three persons' },
  { query: 'Incarnation', type: 'doctrine', description: 'God becoming man' },
  { query: 'Atonement', type: 'doctrine', description: 'Reconciliation with God' },
  { query: 'justification', type: 'doctrine', description: 'Declared righteous' },
  { query: 'sanctification', type: 'doctrine', description: 'Growing in holiness' },
  { query: 'eschatology', type: 'doctrine', description: 'End times and last things' },
  { query: 'kingdom of God', type: 'concept', description: 'God\'s reign and rule' },
]

export function getSearchSuggestions(input: string, limit: number = 8): SearchSuggestion[] {
  if (!input || input.trim().length < 1) {
    // Return popular suggestions when input is empty
    return [...COMMON_VERSES.slice(0, 4), ...THEOLOGICAL_CONCEPTS.slice(0, 4)]
  }

  const lowerInput = input.toLowerCase().trim()
  const suggestions: SearchSuggestion[] = []

  // Match verses
  for (const verse of COMMON_VERSES) {
    if (verse.query.toLowerCase().includes(lowerInput) || 
        verse.description?.toLowerCase().includes(lowerInput)) {
      suggestions.push(verse)
      if (suggestions.length >= limit) break
    }
  }

  // Match concepts/doctrines
  for (const concept of THEOLOGICAL_CONCEPTS) {
    if (suggestions.length >= limit) break
    if (concept.query.toLowerCase().includes(lowerInput) ||
        concept.description?.toLowerCase().includes(lowerInput)) {
      suggestions.push(concept)
    }
  }

  return suggestions.slice(0, limit)
}

