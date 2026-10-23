import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import {
  AUTHOR_DEFINITIONS,
  getAuthorByBook,
  getBooksForAuthor,
  AuthorDefinition,
} from '@/lib/constants/author-profiles'

const RequestSchema = z.object({
  author: z.string().optional(),
  books: z.array(z.string()).optional(),
  compareAuthors: z.array(z.string()).optional(),
})

type FingerprintRow = {
  book: string
  language: string
  metrics: {
    tokenCount: number
    uniqueLemmas: number
    hapaxCount: number
    averageSignificance: number
    lexicalDensity: number
    clauseDomains?: string[]
    clauseDomainDistribution?: Record<string, number>
    phraseFunctions?: string[]
    semanticTags?: string[]
    contextTags?: string[]
    contextTagDistribution?: Record<string, number>
    morphCodes?: string[]
    morphCodeDistribution?: Record<string, number>
  }
}

interface AuthorProfileResponse {
  author: string
  displayName: string
  books: string[]
  era: string
  tradition: string
  summary: FingerprintSummary
  byLanguage: Record<string, FingerprintSummary>
  perBook: FingerprintRow[]
}

interface FingerprintSummary {
  tokenCount: number
  uniqueLemmas: number
  hapaxCount: number
  lexicalDensity: number
  averageSignificance: number
  topClauseDomains: string[]
  topPhraseFunctions: string[]
  topContextTags: string[]
  topMorphCodes: string[]
}

const aggregateRows = (rows: FingerprintRow[]): FingerprintSummary => {
  let tokenCount = 0
  let uniqueLemmas = 0
  let hapaxCount = 0
  let lexicalDensitySum = 0
  let averageSignificanceSum = 0
  const clauseDomainCounter = new Map<string, number>()
  const phraseFunctionCounter = new Map<string, number>()
  const contextTagCounter = new Map<string, number>()
  const morphCodeCounter = new Map<string, number>()

  rows.forEach((row) => {
    const { metrics } = row
    tokenCount += metrics.tokenCount || 0
    uniqueLemmas += metrics.uniqueLemmas || 0
    hapaxCount += metrics.hapaxCount || 0
    lexicalDensitySum += metrics.lexicalDensity || 0
    averageSignificanceSum += metrics.averageSignificance || 0

    const clauseDist = metrics.clauseDomainDistribution || {}
    Object.entries(clauseDist).forEach(([domain, count]) => {
      clauseDomainCounter.set(domain, (clauseDomainCounter.get(domain) || 0) + (count as number))
    })

    const phraseDist = metrics.clauseDomainDistribution ? metrics.phraseFunctions : {}
    if (Array.isArray(metrics.phraseFunctions)) {
      metrics.phraseFunctions.forEach((fn) => {
        phraseFunctionCounter.set(fn, (phraseFunctionCounter.get(fn) || 0) + 1)
      })
    }

    if (metrics.contextTags) {
      metrics.contextTags.forEach((tag) => {
        contextTagCounter.set(tag, (contextTagCounter.get(tag) || 0) + 1)
      })
    }

    if (metrics.morphCodes) {
      metrics.morphCodes.forEach((code) => {
        morphCodeCounter.set(code, (morphCodeCounter.get(code) || 0) + 1)
      })
    }
  })

  const avgCount = rows.length || 1
  const lexicalDensity = rows.length === 0 ? 0 : Number((lexicalDensitySum / avgCount).toFixed(4))
  const averageSignificance =
    rows.length === 0 ? 0 : Number((averageSignificanceSum / avgCount).toFixed(4))

  const topClauseDomains = [...clauseDomainCounter.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([domain]) => domain)

  const topPhraseFunctions = [...phraseFunctionCounter.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([fn]) => fn)

  const topContextTags = [...contextTagCounter.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([tag]) => tag)

  const topMorphCodes = [...morphCodeCounter.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([code]) => code)

  return {
    tokenCount,
    uniqueLemmas,
    hapaxCount,
    lexicalDensity,
    averageSignificance,
    topClauseDomains,
    topPhraseFunctions,
    topContextTags,
    topMorphCodes,
  }
}

const normalizeRows = (rows: any[] = []): FingerprintRow[] =>
  rows.map((row) => ({
    book: row.book,
    language: row.language,
    metrics: {
      tokenCount: Number(row.metrics?.tokenCount || 0),
      uniqueLemmas: Number(row.metrics?.uniqueLemmas || 0),
      hapaxCount: Number(row.metrics?.hapaxCount || 0),
      lexicalDensity: Number(row.metrics?.lexicalDensity || 0),
      averageSignificance: Number(row.metrics?.averageSignificance || 0),
      clauseDomains: row.metrics?.clauseDomains || [],
      clauseDomainDistribution: row.metrics?.clauseDomainDistribution || {},
      phraseFunctions: row.metrics?.phraseFunctions || [],
      semanticTags: row.metrics?.semanticTags || [],
      contextTags: row.metrics?.contextTags || [],
      contextTagDistribution: row.metrics?.contextTagDistribution || {},
      morphCodes: row.metrics?.morphCodes || [],
      morphCodeDistribution: row.metrics?.morphCodeDistribution || {},
    },
  }))

const buildProfile = (definition: AuthorDefinition, rows: FingerprintRow[]): AuthorProfileResponse => {
  const perBook = rows.filter((row) => row.book !== '__combined__')
  const byLanguageMap = perBook.reduce<Record<string, FingerprintRow[]>>((acc, row) => {
    if (!acc[row.language]) acc[row.language] = []
    acc[row.language].push(row)
    return acc
  }, {})

  const languageSummaries = Object.fromEntries(
    Object.entries(byLanguageMap).map(([language, languageRows]) => [
      language,
      aggregateRows(languageRows),
    ]),
  )

  const summary = aggregateRows(perBook)

  return {
    author: definition.author,
    displayName: definition.displayName,
    books: definition.books,
    era: definition.era,
    tradition: definition.tradition,
    summary,
    byLanguage: languageSummaries,
    perBook,
  }
}

// `ReturnType<typeof createClient>` resolves to the untyped legacy overload
// whose schema parameter is `never`, so a client built with real credentials is
// not assignable to it. `SupabaseClient<any>` is the instance type both forms
// share, and it is what `.rpc(name, args)` on an untyped database expects.
const fetchFingerprint = async (supabase: SupabaseClient<any>, books: string[]) => {
  if (!books.length) {
    return []
  }

  const { data, error } = await supabase.rpc('get_authorial_fingerprints', {
    book_list: books,
  })

  if (error) {
    throw new Error(error.message)
  }

  return normalizeRows(data)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { author, books = [], compareAuthors = [] } = RequestSchema.parse(body)

    let primaryAuthor: AuthorDefinition | undefined
    let primaryBooks: string[] = []

    if (author) {
      primaryBooks = getBooksForAuthor(author)
      primaryAuthor = AUTHOR_DEFINITIONS.find(
        (item) => item.author.toLowerCase() === author.toLowerCase(),
      )
    } else if (books.length > 0) {
      primaryBooks = books
      const inferred = getAuthorByBook(books[0])
      // This branch only runs when `inferred` is undefined, so the tradition
      // must default here; the old `inferred?.tradition` fallback was
      // unreachable (TS narrowed it to `never`).
      primaryAuthor = inferred ?? {
        author: books[0],
        displayName: books[0],
        era: 'Unknown',
        tradition: 'OT',
        books,
      }
    }

    if (!primaryBooks.length) {
      return NextResponse.json(
        { success: false, error: 'Provide an author or at least one book.' },
        { status: 400 },
      )
    }

    if (!primaryAuthor) {
      primaryAuthor = {
        author: author || 'Unknown Author',
        displayName: author || 'Unknown Author',
        era: 'Unknown',
        tradition: getAuthorByBook(primaryBooks[0])?.tradition ?? 'OT',
        books: primaryBooks,
      }
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json(
        { success: false, error: 'Supabase environment variables missing.' },
        { status: 500 },
      )
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const primaryRows = await fetchFingerprint(supabase, primaryBooks)
    const primaryProfile = buildProfile(primaryAuthor, primaryRows)

    const comparisonProfiles: AuthorProfileResponse[] = []

    for (const otherAuthor of compareAuthors) {
      const def = AUTHOR_DEFINITIONS.find(
        (item) =>
          item.author.toLowerCase() === otherAuthor.toLowerCase() ||
          item.displayName.toLowerCase() === otherAuthor.toLowerCase(),
      )
      if (!def) continue

      const rows = await fetchFingerprint(supabase, def.books)
      comparisonProfiles.push(buildProfile(def, rows))
    }

    return NextResponse.json({
      success: true,
      profile: primaryProfile,
      comparisons: comparisonProfiles,
      availableAuthors: AUTHOR_DEFINITIONS.map((item) => ({
        author: item.author,
        displayName: item.displayName,
        books: item.books,
        era: item.era,
        tradition: item.tradition,
      })),
    })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request payload', details: error.flatten() },
        { status: 400 },
      )
    }

    return NextResponse.json(
      { success: false, error: error?.message || 'Authorial fingerprinting failed' },
      { status: 500 },
    )
  }
}


