/**
 * Search history management for local storage
 */

const SEARCH_HISTORY_KEY = 'veritas-search-history'
const MAX_HISTORY_ITEMS = 20

export interface SearchHistoryItem {
  query: string
  timestamp: number
  verseRef?: string
}

export const searchHistory = {
  get(): SearchHistoryItem[] {
    if (typeof window === 'undefined') return []
    
    try {
      const stored = localStorage.getItem(SEARCH_HISTORY_KEY)
      if (!stored) return []
      return JSON.parse(stored) as SearchHistoryItem[]
    } catch {
      return []
    }
  },

  add(query: string, verseRef?: string): void {
    if (typeof window === 'undefined') return
    
    try {
      const history = this.get()
      // Remove duplicates
      const filtered = history.filter(item => item.query.toLowerCase() !== query.toLowerCase())
      
      // Add new item at beginning
      const newItem: SearchHistoryItem = {
        query,
        timestamp: Date.now(),
        verseRef,
      }
      
      const updated = [newItem, ...filtered].slice(0, MAX_HISTORY_ITEMS)
      localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated))
    } catch {
      // Silently fail if localStorage unavailable
    }
  },

  clear(): void {
    if (typeof window === 'undefined') return
    try {
      localStorage.removeItem(SEARCH_HISTORY_KEY)
    } catch {
      // Silently fail
    }
  },

  remove(query: string): void {
    if (typeof window === 'undefined') return
    
    try {
      const history = this.get()
      const filtered = history.filter(item => item.query.toLowerCase() !== query.toLowerCase())
      localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(filtered))
    } catch {
      // Silently fail
    }
  },
}

