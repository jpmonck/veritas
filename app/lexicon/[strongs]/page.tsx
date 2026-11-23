import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LexiconEntry, type LexiconDetail } from '@/components/lexicon-entry'
import { LexiconPassages } from '@/components/lexicon-passages'
import { LexiconRelated } from '@/components/lexicon/lexicon-related'
import { LexiconTrail } from '@/components/lexicon/lexicon-trail'
import { LexiconStudyPanel } from '@/components/word-study/lexicon-study-panel'
import { normalizeStrongsId } from '@/lib/services/strongs'
import { loadLexiconPassages } from '@/lib/services/lexicon-passages'
import { pageMetadata } from '@/lib/seo'
import { loadLexiconRelations } from '@/lib/seo/lexicon-related'
import { entryBreadcrumbTrail } from '@/lib/seo/lexicon-ranges'
import {
  lexiconBreadcrumbJsonLd,
  lexiconDescription,
  lexiconJsonLd,
  lexiconPageData,
  lexiconPath,
  lexiconTitle,
} from '@/lib/seo/lexicon'

type PageProps = { params: Promise<{ strongs: string }>; searchParams: Promise<{ language?: string }> }

const LANGUAGES = /^(greek|hebrew|aramaic|latin)$/

/**
 * The `?language=` hint, or nothing.
 *
 * `/lexicon/H####` resolves Hebrew and Aramaic from the same pathname, so the
 * query selects which entry is shown. Keeping only the four known values means
 * `?language=<anything>` is not a distinct canonical URL: an unknown value
 * collapses to the default entry, exactly as the reader would show it.
 */
function languageHint(raw: string | undefined): string | undefined {
  return typeof raw === 'string' && LANGUAGES.test(raw) ? raw : undefined
}

/**
 * The hint belongs in the canonical only when it chose an entry that the plain
 * URL would not.
 *
 * `/lexicon/H430?language=aramaic` is a real request (the reader's language
 * filter lives in the URL), but H430 has no Aramaic row, so the read falls
 * through to Hebrew: the hint did nothing and must not appear in the canonical.
 * The opposite case is an Aramaic-only number, where the plain URL already
 * resolves to the Aramaic entry, so `?language=aramaic` is the redundant one.
 * Only a number that exists in two languages, with the hint choosing the
 * non-default one, earns the query string. That takes a second (indexed, and
 * per-request cached) read, and it runs only on hinted URLs.
 */
async function canonicalPath(id: string, hint: string | undefined): Promise<string> {
  if (!hint) return lexiconPath(id)
  const hinted = await lexiconPageData(id, hint)
  if (!hinted || hinted.entry.language !== hint) return lexiconPath(id)
  const plain = await lexiconPageData(id, undefined)
  return plain && plain.entry.language === hint ? lexiconPath(id) : lexiconPath(id, hint)
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { strongs } = await params
  const { language } = await searchParams
  const id = normalizeStrongsId(decodeURIComponent(strongs))
  const hint = languageHint(language)

  // The entry itself supplies the title and description. A read that finds
  // nothing keeps a truthful generic answer; the page below is what turns it
  // into a 404, and a 404's metadata is never indexed.
  const data = await lexiconPageData(id, hint)
  const path = data ? await canonicalPath(id, hint) : lexiconPath(id, hint)
  if (!data) {
    return pageMetadata({
      title: `${id} — Lexicon`,
      description: `${id} in the Veritas lexicon: definition, grammar, occurrences, and cognates.`,
      path,
      type: 'article',
    })
  }

  return pageMetadata({
    title: lexiconTitle(data.entry),
    description: lexiconDescription(data.entry),
    path,
    type: 'article',
  })
}

export default async function LexiconEntryPage({ params, searchParams }: PageProps) {
  const { strongs } = await params
  const { language } = await searchParams
  const id = normalizeStrongsId(decodeURIComponent(strongs))
  const hint = languageHint(language)
  const data = await lexiconPageData(id, hint)

  // A number with no entry is not a page. Before this, the route answered 200
  // with "That word is not in the lexicon." in the client bundle — a soft 404
  // that a crawler learns to distrust. `getLexiconEntrySummary` reads the same
  // table with the same key as the reader's own fetch, so this cannot turn a
  // served entry into a 404 on its own; the 14,362 sitemap URLs are those rows.
  if (!data) notFound()

  const canonical = await canonicalPath(id, hint)
  // What the server can render: the whole entry except the occurrence index,
  // which is paged verse text and stays in the client read.
  const initialEntry: LexiconDetail = {
    ...data.entry,
    references: data.references,
    corpus: data.corpus,
  }

  // The indexable half of the occurrence index: a bounded, server-rendered
  // list of verse links. The client entry still hydrates the full index; this
  // block is what a crawler (and a reader without JavaScript) can follow.
  const passages = await loadLexiconPassages({
    strongs: id,
    language: data.entry.language,
    strongsNumber: data.entry.strongsNumber,
    totalTokens: data.corpus?.totalTokens ?? null,
    totalVerses: data.corpus?.totalVerses ?? null,
  })

  // Relations the stored data states, not inferred roots: the entry's recorded
  // cognate spellings resolved to entries, and the other numbers stored in the
  // first three verses this page already lists. The read is cached for a day.
  const relations = await loadLexiconRelations({
    strongsNumber: data.entry.strongsNumber,
    language: data.entry.language,
    cognates: data.entry.cognates,
    verses: passages?.verses ?? [],
  })

  // The same crumbs the visible trail renders, so the BreadcrumbList and the
  // page agree: Home → Lexicon → language → range → word.
  const trail = entryBreadcrumbTrail(data.entry.language, data.entry.strongsNumber)

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <script
        type="application/ld+json"
        // The two blocks are one script: a DefinedTerm and the trail that leads
        // to it. `<` is escaped because a lemma or a definition is stored text,
        // not a string this file controls.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            lexiconJsonLd(data.entry, canonical),
            lexiconBreadcrumbJsonLd(data.entry, canonical, trail),
          ]).replace(/</g, '\\u003c'),
        }}
      />
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <LexiconTrail
          language={data.entry.language}
          strongsNumber={data.entry.strongsNumber}
          lemma={data.entry.lemma}
        />
        <LexiconEntry strongs={id} language={hint} initialEntry={initialEntry} />
        <LexiconPassages index={passages} />
        <LexiconRelated relations={relations} />
        {/*
          Additive and deliberately outside the entry article: a private study
          panel is not lexicography, and keeping it out of components/lexicon-entry.tsx
          also avoids colliding with the in-flight work on that file.
        */}
        <LexiconStudyPanel strongs={id} language={hint} />
      </div>
    </div>
  )
}
