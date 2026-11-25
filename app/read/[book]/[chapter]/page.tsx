import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { ChapterPassageView } from '@/components/chapter-passage'
import { passageSlug, resolvePassageBook } from '@/lib/bible/passage-route'
import { printedVerseCount } from '@/lib/bible/passage-verses'
import type { BibleBook } from '@/lib/constants/books'
import {
  chapterBreadcrumb,
  chapterBreadcrumbJsonLd,
  chapterDescription,
  chapterJsonLd,
  chapterTitle,
  sourceLanguageLabel,
} from '@/lib/seo/chapter'
import { PASSAGE_VERSION, loadChapterPassage } from '@/lib/services/chapter-passage'

type PageProps = {
  params: Promise<{ book: string; chapter: string }>
}

function parseChapter(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null
  const chapter = Number(raw)
  return Number.isInteger(chapter) && chapter >= 1 ? chapter : null
}

function resolve(params: { book: string; chapter: string }): {
  book: BibleBook
  chapter: number
} | null {
  const book = resolvePassageBook(params.book)
  const chapter = parseChapter(params.chapter)
  if (!book || chapter === null || chapter > book.chapters) return null
  return { book, chapter }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const target = resolve(await params)
  if (!target) {
    // A 404's metadata is never indexed, but the title should still be true.
    return {
      title: 'Chapter not found — Veritas',
      robots: { index: false, follow: true },
    }
  }

  const { book, chapter } = target
  // The count comes from the canon's measured ESV table, not from a database
  // read on the metadata path. It is the same count `getChapterUnits` is
  // given, minus the slots the ESV does not print, so the description cannot
  // promise a verse the page will not show.
  const verseCount = printedVerseCount(book, chapter, PASSAGE_VERSION) ?? 0

  const canonical = `/read/${passageSlug(book)}/${chapter}`
  const title = chapterTitle(book, chapter)
  const description = chapterDescription(book, chapter, verseCount)

  return {
    title,
    description,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'article',
    },
  }
}

export default async function ChapterPassagePage({ params }: PageProps) {
  const target = resolve(await params)
  if (!target) notFound()

  const { book, chapter } = target

  let passage
  try {
    passage = await loadChapterPassage(book.name, chapter)
  } catch (error) {
    // A read failure is stated, not papered over with an empty chapter. It is
    // not a 404: the chapter exists, the corpus could not be read this time.
    console.error(
      `Chapter passage read failed for ${book.name} ${chapter}:`,
      error instanceof Error ? error.message : error,
    )
    return (
      <div className="min-h-screen bg-background pb-16 pt-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h1 className="text-2xl font-semibold">
            {book.name} {chapter}
          </h1>
          <p className="mt-4 text-sm text-muted-foreground">
            The source corpus could not be read for this chapter just now. Nothing is being shown
            in its place, because an empty chapter would be a false claim about the text.
          </p>
          {/*
            A `<div>`, not a `<p>`: a form is flow content and a `<p>` may only
            hold phrasing content, so the parser would close the paragraph
            before it.
          */}
          <div className="mt-2 text-sm text-muted-foreground">
            {/*
              The same control `components/chapter-passage.tsx` uses: the reader
              address with a passage is a variant of `/word/read`, so it is a GET
              form rather than an `<a href>` a crawler would discover as a second
              URL for the reader.
            */}
            <form action="/word/read" method="get" className="contents">
              <input type="hidden" name="book" value={book.name} />
              <input type="hidden" name="chapter" value={String(chapter)} />
              <button type="submit" className="cursor-pointer underline underline-offset-4">
                Open {book.name} {chapter} in the reader
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  const breadcrumb = chapterBreadcrumb(book, chapter)
  const firstVerse = passage.verses.at(0)?.verse ?? 0
  const lastVerse = passage.verses.at(-1)?.verse ?? 0
  const omittedLabel = passage.omittedVerses.join(', ')

  return (
    <div className="min-h-screen bg-background pb-16 pt-20">
      <script
        type="application/ld+json"
        // `<` is escaped because a book name and a verse form are stored text,
        // not strings this file controls.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            chapterJsonLd(book, chapter),
            chapterBreadcrumbJsonLd(book, chapter),
          ]).replace(/</g, '\\u003c'),
        }}
      />
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
            {breadcrumb.map((item, index) => (
              <li key={item.path} className="flex items-center gap-1">
                {index > 0 ? <span aria-hidden="true">/</span> : null}
                {index === breadcrumb.length - 1 ? (
                  <span aria-current="page" className="text-foreground">
                    {item.name}
                  </span>
                ) : (
                  <Link href={item.path} className="underline-offset-4 hover:underline">
                    {item.name}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <header className="mt-5 border-b border-border/60 pb-6">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {sourceLanguageLabel(book)} source · cached AIV English
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {book.name} {chapter}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Verse by verse: the stored {sourceLanguageLabel(book).toLowerCase()} text with a gloss
            for each word, and the cached AIV English rendering where the cache stores one. Verse
            numbers follow the English editions this reader serves
            {lastVerse > 0 ? ` (verses ${firstVerse}–${lastVerse})` : ''}.
            {passage.omittedVerses.length > 0
              ? ` The ${PASSAGE_VERSION} does not print ${
                  passage.omittedVerses.length === 1
                    ? `verse ${omittedLabel}`
                    : `verses ${omittedLabel}`
                }; those numbers are skipped rather than shown empty.`
              : ''}
          </p>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted-foreground">
            AIV is machine-generated from the stored source languages by Veritas and is not a
            published edition. Nothing on this page was generated for it: a verse with no cached
            AIV rendering says so instead.
          </p>
        </header>

        <div className="mt-8">
          <ChapterPassageView
            bookName={book.name}
            chapter={chapter}
            verses={passage.verses}
            aiv={passage.aiv}
            verification={passage.verification}
            aivStatus={passage.aivStatus}
            aivWithheld={passage.aivWithheld}
            aivDuplicates={passage.aivDuplicates}
            keyWords={passage.keyWords}
            previous={passage.previous}
            next={passage.next}
            version={PASSAGE_VERSION}
          />
        </div>

        <footer className="mt-10 border-t border-border/60 pt-5 text-xs text-muted-foreground">
          <p>
            Source text is read from the stored corpus. AIV renderings are read from the cache;
            this page triggers no generation and no model call.
          </p>
        </footer>
      </div>
    </div>
  )
}
