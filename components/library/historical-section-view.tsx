import Link from 'next/link'

import { OriginalLanguageText } from '@/components/original-language'
import { ReadingProgress } from '@/components/library/reading-progress'
import { SectionNavigator } from '@/components/library/section-navigator'
import { sectionLabel, structureNames, type SectionDetail } from '@/app/scholar/historical-texts/data'
import {
  authorCrumb,
  breadcrumbJsonLd,
  libraryCrumbs,
  sectionJsonLd,
  workCrumb,
} from '@/lib/seo/library'
import { eraLabel } from '@/lib/library/eras'
import { authorPath, eraPath, LIBRARY_PATH, sectionPath, workPath } from '@/lib/library/paths'

export function shortHeading(value: string, max = 90): string {
  const firstSentence = value.split(/\.\s/)[0] ?? value
  const text = firstSentence.length > max ? `${firstSentence.slice(0, max - 1).trimEnd()}…` : firstSentence
  return text
}

/** A drop cap only where the first glyph is a letter or an opening quote. */
function startsWithLetter(value: string | undefined): boolean {
  if (!value) return false
  return /^[\p{L}“"'‘«]/u.test(value.trimStart())
}

/**
 * A short line with no terminal punctuation is a rubric or a title-page line,
 * not the opening of an argument. The chunked legacy works begin with several
 * of them (`THE CONFESSIONS OF SAINT AUGUSTINE`, `By Saint Augustine`), and the
 * extracted works sometimes carry a volume title in the same place. Setting
 * them as a small display block keeps a giant drop cap off a book title.
 */
function isRubric(value: string): boolean {
  const text = value.trim()
  if (text.length === 0 || text.length > 120) return false
  const words = text.split(/\s+/).length
  // A short line is a heading even when it ends in a full stop ("Preface.").
  if (text.length <= 60 && words <= 6) return true
  if (/[.!?;:,]$/.test(text)) return false
  return words <= 18
}

function splitRubrics(paragraphs: readonly string[]): { rubrics: string[]; body: string[] } {
  let index = 0
  while (index < paragraphs.length && isRubric(paragraphs[index])) index += 1
  return { rubrics: paragraphs.slice(0, index), body: paragraphs.slice(index) }
}

/**
 * One stored row, rendered as a page: a book/chapter for the works that never
 * had internal headings, or a Question's opening and its Articles for a work
 * that prints them. Both routes hand this component the row it resolved, so the
 * two URLs render identical typography and identical navigation.
 */
export function HistoricalSectionView({ detail }: { detail: SectionDetail }) {
  const { work } = detail
  const names = structureNames(detail.hasArticles)
  const workHref = workPath(work.authorSlug, work.workSlug)
  const hrefFor = (bookNumber: number, chapterNumber: number, sectionNumber: number) =>
    sectionPath(work.authorSlug, work.workSlug, bookNumber, chapterNumber, sectionNumber)

  const isArticle = detail.hasArticles && detail.sectionNumber > 0
  const question = detail.chapterSections.find((entry) => entry.sectionNumber === 0) ?? null
  // A Question page's own row is section 0; its Articles are the other rows.
  const articles = detail.hasArticles
    ? detail.chapterSections.filter((entry) => entry.sectionNumber > 0)
    : []

  const questionCrumb =
    isArticle && question
      ? [
          {
            name: sectionLabel(work.title, detail.bookNumber, detail.chapterNumber, detail.isSectioned, true),
            path: hrefFor(detail.bookNumber, detail.chapterNumber, 0),
          },
        ]
      : []
  const crumbs = libraryCrumbs(
    authorCrumb(work.author, work.authorSlug),
    workCrumb(work),
    ...questionCrumb,
    {
      name: detail.heading,
      path: hrefFor(detail.bookNumber, detail.chapterNumber, detail.sectionNumber),
    },
  )

  const { rubrics, body } = splitRubrics(detail.paragraphs)
  const showDropCap = (body[0]?.length ?? 0) >= 120 && startsWithLetter(body[0])

  return (
    <div className="reading-shell min-h-screen bg-background py-12">
      <ReadingProgress />

      <div className="container mx-auto max-w-3xl px-4">
        <nav aria-label="Breadcrumb" className="print-hide mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-accent">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={LIBRARY_PATH} className="hover:text-accent">
            Library
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={authorPath(work.authorSlug)} className="hover:text-accent">
            {work.author}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={workHref} className="hover:text-accent">
            {work.title}
          </Link>
          <span aria-hidden="true">/</span>
          {isArticle ? (
            <>
              <Link
                href={hrefFor(detail.bookNumber, detail.chapterNumber, 0)}
                className="hover:text-accent"
              >
                Question {detail.chapterNumber}
              </Link>
              <span aria-hidden="true">/</span>
            </>
          ) : null}
          <span className="text-foreground">{detail.heading}</span>
        </nav>

        <header className="mb-6 border-b border-border pb-6">
          <p className="mb-2 text-sm text-muted-foreground">
            <Link href={authorPath(work.authorSlug)} className="hover:text-accent">
              {work.author}
            </Link>
            {detail.authorDates ? ` · ${detail.authorDates}` : ''} ·{' '}
            <Link href={eraPath(work.era)} className="hover:text-accent">
              {eraLabel(work.era)}
            </Link>
          </p>
          {detail.hasArticles ? (
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-accent">
              {names.part} {detail.bookNumber} ·{' '}
              <Link href={hrefFor(detail.bookNumber, detail.chapterNumber, 0)} className="hover:opacity-80">
                {names.chapter} {detail.chapterNumber}
              </Link>
              {isArticle ? ` · ${names.article} ${detail.sectionNumber}` : ''}
            </p>
          ) : null}
          <h1 className="font-serif text-3xl leading-tight text-foreground sm:text-4xl">{detail.heading}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            <Link href={workHref} className="hover:text-accent">
              {work.title}
            </Link>{' '}
            · Section {detail.position} of {detail.total.toLocaleString()}
          </p>
        </header>

        <SectionNavigator
          sections={detail.bookSections}
          work={work.title}
          authorSlug={work.authorSlug}
          workSlug={work.workSlug}
          bookNumber={detail.bookNumber}
          chapterNumber={detail.chapterNumber}
          total={detail.total}
          hasArticles={detail.hasArticles}
        />

        {articles.length > 0 ? (
          <section aria-labelledby="question-articles" className="print-hide mt-8">
            <h2 id="question-articles" className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
              {articles.length} {articles.length === 1 ? names.article : `${names.article}s`} in this{' '}
              {names.chapter.toLowerCase()}
            </h2>
            <ol className="divide-y divide-border rounded-lg border border-border bg-card">
              {articles.map((article) => (
                <li key={article.sectionNumber}>
                  <Link
                    href={hrefFor(article.bookNumber, article.chapterNumber, article.sectionNumber)}
                    className="block px-4 py-3 hover:bg-accent/5"
                  >
                    <div className="font-medium text-foreground">
                      {names.article} {article.sectionNumber}
                    </div>
                    {article.heading ? (
                      <p className="mt-1 font-serif text-sm text-muted-foreground">{article.heading}</p>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {/*
          `lang="en"` is explicit: the translation is English even when the UI
          is Spanish, French or Chinese, and the reader should say so. Runs of
          Greek or Hebrew inside a paragraph are tagged by OriginalLanguageText,
          so this attribute never claims the source languages are English.
        */}
        <article lang="en" dir="ltr" className="reading-prose mt-10">
          {detail.lead ? (
            <p className="reading-lead">
              <OriginalLanguageText text={detail.lead} />
            </p>
          ) : null}
          {rubrics.length > 0 ? (
            <div className="reading-rubric-block">
              {rubrics.map((rubric, index) => (
                <p key={index} className="reading-rubric">
                  <OriginalLanguageText text={rubric} />
                </p>
              ))}
            </div>
          ) : null}
          {body.map((paragraph, index) => (
            <p key={index} className={index === 0 && showDropCap ? 'reading-first' : undefined}>
              <OriginalLanguageText text={paragraph} />
            </p>
          ))}
        </article>

        <nav
          aria-label="Section navigation"
          className="print-hide mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2"
        >
          {detail.previous ? (
            <Link
              href={hrefFor(
                detail.previous.bookNumber,
                detail.previous.chapterNumber,
                detail.previous.sectionNumber,
              )}
              className="rounded-lg border border-border p-4 text-sm hover:border-accent/50 hover:bg-accent/5"
            >
              <span className="block text-xs uppercase tracking-wide text-muted-foreground">Previous</span>
              <span className="mt-1 block text-foreground">{detail.previous.label}</span>
            </Link>
          ) : (
            <div />
          )}
          {detail.next ? (
            <Link
              href={hrefFor(detail.next.bookNumber, detail.next.chapterNumber, detail.next.sectionNumber)}
              className="rounded-lg border border-border p-4 text-sm hover:border-accent/50 hover:bg-accent/5 sm:text-right"
            >
              <span className="block text-xs uppercase tracking-wide text-muted-foreground">Next</span>
              <span className="mt-1 block text-foreground">{detail.next.label}</span>
            </Link>
          ) : (
            <div />
          )}
        </nav>

        <div className="mt-8 border-t border-border pt-6 text-xs text-muted-foreground">
          <p>
            {detail.sourceEdition} · Translator: {detail.translator}
            {detail.publicDomain ? ' · Public domain' : ''}
          </p>
          {detail.sourceUrl ? (
            <p className="mt-1">
              <a
                className="text-accent underline underline-offset-2"
                href={detail.sourceUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                View this text at the source
              </a>
            </p>
          ) : null}
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            sectionJsonLd({
              author: work.author,
              title: work.title,
              authorSlug: work.authorSlug,
              workSlug: work.workSlug,
              heading: detail.heading,
              position: detail.position,
              bookNumber: detail.bookNumber,
              chapterNumber: detail.chapterNumber,
              sectionNumber: detail.sectionNumber,
            }),
            breadcrumbJsonLd(crumbs),
          ]).replace(/</g, '\\u003c'),
        }}
      />
    </div>
  )
}
