import { logger } from './logger'
import { isUsableVerse } from './bible/verse-text'

interface CacheEntry {
  data: any
  timestamp: number
  ttl: number // Time to live in milliseconds
}

class ResponseCache {
  private cache = new Map<string, CacheEntry>()
  private defaultTTL = 5 * 60 * 1000 // 5 minutes
  private maxSize = 500 // Maximum cache entries

  set(key: string, data: any, ttl: number = this.defaultTTL) {
    // Evict oldest entries if cache is too large
    if (this.cache.size >= this.maxSize) {
      this.evictOldest()
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    })

    logger.debug(`Cache set: ${key}`, { ttl: `${ttl / 1000}s` })
  }

  get(key: string): any | null {
    const entry = this.cache.get(key)

    if (!entry) {
      logger.debug(`Cache miss: ${key}`)
      return null
    }

    // Check if cache entry has expired
    const age = Date.now() - entry.timestamp
    if (age > entry.ttl) {
      this.cache.delete(key)
      logger.debug(`Cache expired: ${key}`, { age: `${age / 1000}s`, ttl: `${entry.ttl / 1000}s` })
      return null
    }

    logger.debug(`Cache hit: ${key}`, { age: `${age / 1000}s` })
    return entry.data
  }

  clear() {
    const size = this.cache.size
    this.cache.clear()
    logger.info(`Cache cleared`, { entriesRemoved: size })
  }

  private evictOldest() {
    // Find oldest entry
    let oldestKey: string | null = null
    let oldestTimestamp = Infinity

    for (const [key, entry] of this.cache.entries()) {
      if (entry.timestamp < oldestTimestamp) {
        oldestTimestamp = entry.timestamp
        oldestKey = key
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey)
      logger.debug(`Cache evicted oldest entry: ${oldestKey}`)
    }
  }

  // Pre-warm cache with common searches
  async prewarmCommonSearches(bibleDataService: any) {
    const commonSearches = [
      'John 3:16',
      'Romans 8:28',
      'Psalm 23',
      'Matthew 5:1-7',
      '1 Corinthians 13',
      'Ephesians 2:8',
      'Genesis 1:1',
      'Revelation 21:4',
    ]

    logger.info('Pre-warming cache with common searches', { count: commonSearches.length })

    for (const search of commonSearches) {
      try {
        // Pre-load these searches in background (don't await to load in parallel)
        this.prewarmSearch(search, bibleDataService).catch((error) => {
          logger.warn(`Failed to prewarm search: ${search}`, error)
        })
      } catch (error) {
        logger.warn(`Failed to queue prewarm for: ${search}`, error)
      }
    }
  }

  private async prewarmSearch(passage: string, bibleDataService: any) {
    try {
      const cacheKey = `passage:${passage}`
      
      // Check if already cached
      if (this.get(cacheKey)) {
        return
      }

      // Fetch data
      const data = await bibleDataService.getVerse(passage)

      // Never cache a miss or a placeholder as if it were scripture.
      if (!isUsableVerse(data)) {
        logger.debug(`Skipped caching unusable verse lookup for: ${passage}`)
        return
      }

      // Cache for 10 minutes
      this.set(cacheKey, data, 10 * 60 * 1000)
      logger.debug(`Pre-warmed cache for: ${passage}`)
    } catch (error) {
      logger.warn(`Failed to prewarm search: ${passage}`, error)
    }
  }

  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      entries: Array.from(this.cache.entries()).map(([key, entry]) => ({
        key,
        age: Date.now() - entry.timestamp,
        ttl: entry.ttl,
        expired: Date.now() - entry.timestamp > entry.ttl,
      })),
    }
  }
}

export const responseCache = new ResponseCache()

