import Link from 'next/link'

import { OriginalLanguageText } from '@/components/original-language'
import { entryBreadcrumbTrail } from '@/lib/seo/lexicon-ranges'
import { hasOriginalScript } from '@/lib/script-language'

/**
 * The visible path up from an entry: Home → Lexicon → language → range → word.
 *
 * Before this, an entry page's only upward link was `/lexicon?language=…` in
 * the client entry header, and the JSON-LD breadcrumb stopped at `/lexicon`.
 * The range link is what makes the 14,462 entry pages a hierarchy a crawler can
 * walk in both directions instead of 14,462 leaves hanging off the sitemap.
 *
 * The middle crumbs come from `entryBreadcrumbTrail`, the same function the
 * page's BreadcrumbList uses, so the two cannot drift apart.
 */
export function LexiconTrail({
  language,
  strongsNumber,
  lemma,
}: {
  language: string
  strongsNumber: string
  lemma: string
}) {
  const trail = entryBreadcrumbTrail(language, strongsNumber)

  return (
    <nav aria-label="Breadcrumb" className="pt-6">
      <ol className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
        <li>
          <Link href="/" className="underline-offset-4 hover:underline">
            Home
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li>
          <Link href="/lexicon" className="underline-offset-4 hover:underline">
            Lexicon
          </Link>
        </li>
        {trail.map((crumb) => (
          <li key={crumb.path} className="flex items-center gap-1">
            <span aria-hidden="true">/</span>
            <Link href={crumb.path} className="underline-offset-4 hover:underline">
              {crumb.name}
            </Link>
          </li>
        ))}
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="text-foreground">
          {hasOriginalScript(lemma) ? (
            <>
              {strongsNumber ? `${strongsNumber} ` : ''}
              <OriginalLanguageText text={lemma} language={language} />
            </>
          ) : (
            [strongsNumber, lemma].filter(Boolean).join(' ')
          )}
        </li>
      </ol>
    </nav>
  )
}
