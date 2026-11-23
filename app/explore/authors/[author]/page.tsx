import { notFound, permanentRedirect } from 'next/navigation'

import { authorsFromWorks } from '@/lib/library/catalog'
import { authorPath } from '@/lib/library/paths'
import { listWorks } from '@/app/scholar/historical-texts/data'

/**
 * The library's author URLs moved beside the works they introduce.
 *
 * `/scholar/historical-texts/<author>` is now the canonical author page: it is
 * where the work page's breadcrumb and the shelf's author rail already point,
 * so one URL serves every author and no reader can land on a route the reader
 * namespace does not implement. These old `/explore/authors/*` addresses were
 * published and crawled before the move, so they redirect permanently rather
 * than 404.
 */
type PageProps = { params: Promise<{ author: string }> }

export default async function LibraryAuthorRedirect({ params }: PageProps) {
  const { author } = await params
  const { works, error } = await listWorks()

  // A slug no work names is a 404 here rather than a redirect to one. On a
  // database error we cannot tell, so the canonical page answers instead of
  // turning a transient outage into a permanent-looking 404.
  if (!error && !authorsFromWorks(works).some((entry) => entry.authorSlug === author)) {
    notFound()
  }

  permanentRedirect(authorPath(author))
}
