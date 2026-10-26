/**
 * Single catalog for the historical-text importer.
 *
 * Both entry points (`import:ccel` and the deprecated `import:ccel-fulltexts`)
 * consume this catalog. Previously each script carried its own list with
 * different URLs and different chunk sizes for the same works; that is what let
 * the two scripts fight over the same natural key.
 *
 * Source order is deliberate and identical for every caller: Project Gutenberg
 * first (clean plain text), then CCEL, then Internet Archive. Archive.org is not
 * implemented, so archive-only works are reported as disabled rather than
 * silently skipped.
 */

import type { SourceCandidate, WorkDefinition, Era } from './types'

interface WorkSeed {
  author: string
  authorDates: string
  century: number
  era: Era
  title: string
  abbreviation?: string
  minExpectedChars: number
  sources: SourceCandidate[]
}

const GUTENBERG_BASE = 'https://www.gutenberg.org/files'

function gutenberg(ebook: number | string, disabledReason?: string): SourceCandidate {
  const id = String(ebook)
  return {
    kind: 'gutenberg',
    url: `${GUTENBERG_BASE}/${id}/${id}-0.txt`,
    edition: `Project Gutenberg eBook #${id}`,
    disabledReason,
  }
}

function ccel(path: string, disabledReason?: string): SourceCandidate {
  return {
    kind: 'ccel',
    url: `https://www.ccel.org/ccel/${path}`,
    edition: `CCEL: ccel.org/ccel/${path.replace(/\.html?$/i, '')}`,
    disabledReason,
  }
}

function archive(url: string): SourceCandidate {
  return {
    kind: 'internet-archive',
    url,
    edition: `Internet Archive: ${url}`,
    disabledReason: 'Internet Archive reader/EPUB extraction is not implemented; no plain-text source is configured',
  }
}

function publicDomainBasis(authorDates: string): string {
  return `Author dates ${authorDates} (died before 1930); the configured source distributes the text as public domain. Not a legal opinion; re-verify before redistribution.`
}

const SEEDS: WorkSeed[] = [
  // ---------------------------------------------------------------- Augustine
  {
    author: 'Augustine of Hippo',
    authorDates: '354-430 AD',
    century: 4,
    era: 'early-church',
    title: 'Confessions',
    abbreviation: 'Conf.',
    minExpectedChars: 100_000,
    sources: [
      gutenberg(3296),
      // The CCEL page is the two-work Outler volume "Confessions and
      // Enchiridion", not Confessions alone. Verified against the live page
      // title on 2026-10-26; importing it would attach Enchiridion to Confessions.
      ccel(
        'augustine/confessions',
        'CCEL page is the combined "Confessions and Enchiridion" (Outler) volume, not the single work',
      ),
    ],
  },
  {
    author: 'Augustine of Hippo',
    authorDates: '354-430 AD',
    century: 4,
    era: 'early-church',
    title: 'City of God',
    abbreviation: 'Civ.',
    minExpectedChars: 300_000,
    sources: [
      gutenberg(45304),
      ccel('augustine/city_of_god.html', 'HTTP 404 on 2026-10-26; the path does not resolve'),
    ],
  },
  {
    author: 'Augustine of Hippo',
    authorDates: '354-430 AD',
    century: 4,
    era: 'early-church',
    title: 'On Christian Doctrine',
    abbreviation: 'Doctr. Chr.',
    minExpectedChars: 100_000,
    sources: [
      // Gutenberg #1236 is "First Across the Continent" by Noah Brooks (a Lewis
      // and Clark history), not Augustine. A full dry-run reported "would upsert
      // 32 rows" for it under this work on 2026-10-26.
      gutenberg(1236, 'Gutenberg #1236 is "First Across the Continent" by Noah Brooks, not Augustine; verified 2026-10-26'),
      ccel('augustine/doctrine'),
    ],
  },
  {
    author: 'Augustine of Hippo',
    authorDates: '354-430 AD',
    century: 4,
    era: 'early-church',
    title: 'Enchiridion',
    abbreviation: 'Ench.',
    minExpectedChars: 30_000,
    sources: [
      // Gutenberg #1237 is Balzac's "Father Goriot", not Augustine's Enchiridion.
      gutenberg(1237, 'Gutenberg #1237 is "Father Goriot" by Honore de Balzac, not Augustine; verified 2026-10-26'),
      ccel('augustine/enchiridion'),
    ],
  },
  {
    author: 'Augustine of Hippo',
    authorDates: '354-430 AD',
    century: 4,
    era: 'early-church',
    title: 'On the Trinity',
    abbreviation: 'Trin.',
    minExpectedChars: 200_000,
    sources: [
      gutenberg(3297, 'HTTP 404 on 2026-10-26; the path does not resolve'),
      ccel('augustine/trinity', 'HTTP 404 on 2026-10-26; the path does not resolve'),
    ],
  },

  // ------------------------------------------------------------------ Aquinas
  {
    author: 'Thomas Aquinas',
    authorDates: '1225-1274 AD',
    century: 13,
    era: 'medieval',
    title: 'Summa Theologica',
    abbreviation: 'ST',
    minExpectedChars: 500_000,
    sources: [ccel('aquinas/summa'), archive('https://archive.org/details/summatheologica00thom')],
  },
  {
    author: 'Thomas Aquinas',
    authorDates: '1225-1274 AD',
    century: 13,
    era: 'medieval',
    title: 'Summa Contra Gentiles',
    abbreviation: 'SCG',
    minExpectedChars: 200_000,
    sources: [ccel('aquinas/gentiles'), archive('https://archive.org/details/summacontragenti00thom')],
  },

  // ------------------------------------------------------------------- Calvin
  {
    author: 'John Calvin',
    authorDates: '1509-1564 AD',
    century: 16,
    era: 'reformation',
    title: 'Institutes of the Christian Religion',
    abbreviation: 'Inst.',
    minExpectedChars: 300_000,
    sources: [gutenberg(45001), ccel('calvin/institutes')],
  },
  {
    author: 'John Calvin',
    authorDates: '1509-1564 AD',
    century: 16,
    era: 'reformation',
    title: 'Commentary on Romans',
    abbreviation: 'Rom.',
    minExpectedChars: 50_000,
    sources: [ccel('calvin/calcom38'), archive('https://archive.org/details/commentaryonepis00calv')],
  },

  // ------------------------------------------------------------------- Luther
  {
    author: 'Martin Luther',
    authorDates: '1483-1546 AD',
    century: 16,
    era: 'reformation',
    title: 'Table Talk',
    abbreviation: 'TT',
    minExpectedChars: 50_000,
    sources: [
      gutenberg(27431, 'HTTP 404 on 2026-10-26; the path does not resolve'),
      ccel('luther/tabletalk'),
    ],
  },
  {
    author: 'Martin Luther',
    authorDates: '1483-1546 AD',
    century: 16,
    era: 'reformation',
    title: 'Commentary on Galatians',
    abbreviation: 'Gal.',
    minExpectedChars: 50_000,
    sources: [gutenberg(1549), ccel('luther/galatians')],
  },

  // --------------------------------------------------------------- Athanasius
  {
    author: 'Athanasius',
    authorDates: 'c. 296-373 AD',
    century: 4,
    era: 'early-church',
    title: 'On the Incarnation',
    abbreviation: 'Incarn.',
    minExpectedChars: 20_000,
    sources: [
      gutenberg(18805, 'HTTP 404 on 2026-10-26; the path does not resolve'),
      ccel('athanasius/incarnation'),
    ],
  },

  // --------------------------------------------------------------- Chrysostom
  {
    author: 'John Chrysostom',
    authorDates: 'c. 349-407 AD',
    century: 4,
    era: 'early-church',
    title: 'Homilies on John',
    abbreviation: 'Hom. John',
    // CCEL hosts the NPNF volume; the chapter discovery in the old full-text
    // script was unreliable, so this is a conservative floor.
    minExpectedChars: 100_000,
    sources: [
      ccel(
        'schaff/npnf114',
        'CCEL page is NPNF1-14, a volume containing Homilies on John and Homilies on Hebrews, not the single work',
      ),
    ],
  },

  // ------------------------------------------------------------------- Anselm
  {
    author: 'Anselm of Canterbury',
    authorDates: '1033-1109 AD',
    century: 11,
    era: 'medieval',
    title: 'Proslogion',
    abbreviation: 'Pros.',
    minExpectedChars: 10_000,
    sources: [
      // Gutenberg #18805 is Athanasius' On the Incarnation, not Anselm. The old
      // catalog reused that URL; it stays disabled after revalidation.
      gutenberg(18805, 'Gutenberg #18805 is a different work (Athanasius, On the Incarnation); do not use it for Anselm'),
      ccel(
        'anselm/basic_works',
        'CCEL page is a four-work collection (Proslogium, Monologium, Gaunilon appendix, Cur Deus Homo), not Proslogion alone',
      ),
    ],
  },

  // ------------------------------------------------------------------- Bunyan
  {
    author: 'John Bunyan',
    authorDates: '1628-1688 AD',
    century: 17,
    era: 'modern',
    title: "The Pilgrim's Progress",
    abbreviation: 'Pilgrim',
    minExpectedChars: 100_000,
    sources: [gutenberg(131)],
  },
  {
    author: 'John Bunyan',
    authorDates: '1628-1688 AD',
    century: 17,
    era: 'modern',
    title: 'Grace Abounding',
    abbreviation: 'Grace',
    minExpectedChars: 50_000,
    sources: [
      // Gutenberg #589 is Robert Louis Stevenson's "Catriona", not Bunyan.
      gutenberg(589, 'Gutenberg #589 is "Catriona" by Robert Louis Stevenson, not Bunyan; verified 2026-10-26'),
    ],
  },

  // ------------------------------------------------------------------ Edwards
  {
    author: 'Jonathan Edwards',
    authorDates: '1703-1758 AD',
    century: 18,
    era: 'modern',
    title: 'Sinners in the Hands of an Angry God',
    abbreviation: 'Sinners',
    minExpectedChars: 5_000,
    sources: [
      gutenberg(37799, 'HTTP 404 on 2026-10-26; the path does not resolve'),
    ],
  },
  {
    author: 'Jonathan Edwards',
    authorDates: '1703-1758 AD',
    century: 18,
    era: 'modern',
    title: 'Religious Affections',
    abbreviation: 'Affections',
    minExpectedChars: 50_000,
    sources: [
      gutenberg(37799, 'Gutenberg #37799 was also mapped to three other works; a verified edition URL is required'),
    ],
  },
  {
    author: 'Jonathan Edwards',
    authorDates: '1703-1758 AD',
    century: 18,
    era: 'modern',
    title: 'Freedom of the Will',
    abbreviation: 'Will',
    minExpectedChars: 50_000,
    sources: [
      gutenberg(37799, 'Gutenberg #37799 was also mapped to three other works; a verified edition URL is required'),
    ],
  },

  // ----------------------------------------------------------------- Spurgeon
  {
    author: 'Charles Spurgeon',
    authorDates: '1834-1892 AD',
    century: 19,
    era: 'modern',
    title: 'Morning and Evening',
    abbreviation: 'M&E',
    minExpectedChars: 50_000,
    sources: [
      gutenberg(37799, 'Gutenberg #37799 belongs to a different work; a verified edition URL is required'),
    ],
  },

  // ------------------------------------------------------- archive-only works
  {
    author: 'Tertullian',
    authorDates: 'c. 155-220 AD',
    century: 2,
    era: 'early-church',
    title: 'Apology',
    abbreviation: 'Apol.',
    minExpectedChars: 20_000,
    sources: [
      gutenberg(18805, 'Gutenberg #18805 is Athanasius, On the Incarnation, not Tertullian; do not use it'),
    ],
  },
  {
    author: 'John Owen',
    authorDates: '1616-1683 AD',
    century: 17,
    era: 'modern',
    title: 'The Death of Death in the Death of Christ',
    abbreviation: 'Death',
    minExpectedChars: 100_000,
    sources: [archive('https://archive.org/details/deathofdeathinde00owen')],
  },
  {
    author: 'Richard Baxter',
    authorDates: '1615-1691 AD',
    century: 17,
    era: 'modern',
    title: 'The Reformed Pastor',
    abbreviation: 'Pastor',
    minExpectedChars: 50_000,
    sources: [archive('https://archive.org/details/reformedpastor00baxt')],
  },
  {
    author: 'Clement of Alexandria',
    authorDates: 'c. 150-215 AD',
    century: 2,
    era: 'early-church',
    title: 'Stromata',
    abbreviation: 'Strom.',
    minExpectedChars: 100_000,
    sources: [archive('https://archive.org/details/stromata00clem')],
  },
  {
    author: 'Origen',
    authorDates: 'c. 185-254 AD',
    century: 3,
    era: 'early-church',
    title: 'On First Principles',
    abbreviation: 'Princ.',
    minExpectedChars: 50_000,
    sources: [archive('https://archive.org/details/onfirstprinciples00orig')],
  },
]

export const CCEL_CATALOG: readonly WorkDefinition[] = SEEDS.map((seed) => ({
  ...seed,
  publicDomain: true,
  publicDomainBasis: publicDomainBasis(seed.authorDates),
}))

export function normalizeWorkId(author: string, title: string): string {
  return `${author}::${title}`.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase()
}

export interface CatalogIssue {
  level: 'error' | 'warning'
  workId: string
  message: string
}

export interface CatalogSelection {
  enabled: WorkDefinition[]
  disabled: Array<{ work: WorkDefinition; reason: string }>
  issues: CatalogIssue[]
}

/**
 * Validate the catalog and drop sources/works that cannot be imported safely.
 *
 * A URL may map to only one work. This catches the copy-paste defects in the old
 * catalogs (one Gutenberg ebook assigned to three or four different works) before
 * mislabeled text reaches the database.
 */
export function selectImportableWorks(catalog: readonly WorkDefinition[] = CCEL_CATALOG): CatalogSelection {
  const issues: CatalogIssue[] = []
  const enabled: WorkDefinition[] = []
  const disabled: Array<{ work: WorkDefinition; reason: string }> = []
  const usedUrls = new Map<string, string>()
  const seenWorkIds = new Set<string>()

  for (const work of catalog) {
    const workId = normalizeWorkId(work.author, work.title)

    if (seenWorkIds.has(workId)) {
      issues.push({ level: 'error', workId, message: 'duplicate author/title in catalog; keeping the first entry' })
      continue
    }
    seenWorkIds.add(workId)

    const reasons: string[] = []
    const accepted: SourceCandidate[] = []

    for (const source of work.sources) {
      if (source.disabledReason) {
        issues.push({ level: 'warning', workId, message: `${source.kind} ${source.url}: ${source.disabledReason}` })
        reasons.push(source.disabledReason)
        continue
      }
      if (source.kind === 'internet-archive') {
        const reason = 'Internet Archive extraction is not implemented'
        issues.push({ level: 'warning', workId, message: `${source.url}: ${reason}` })
        reasons.push(reason)
        continue
      }
      if (!source.url || !source.edition) {
        issues.push({ level: 'error', workId, message: `${source.kind} source is missing url or edition` })
        reasons.push('source is missing url or edition')
        continue
      }

      const normalizedUrl = source.url.replace(/\/+$/, '').toLowerCase()
      const owner = usedUrls.get(normalizedUrl)
      if (owner && owner !== workId) {
        const reason = `source URL is already assigned to ${owner}`
        issues.push({ level: 'warning', workId, message: `${source.url}: ${reason}` })
        reasons.push(reason)
        continue
      }

      accepted.push(source)
      usedUrls.set(normalizedUrl, workId)
    }

    if (!work.author || !work.title || !Number.isInteger(work.century) || work.century <= 0) {
      issues.push({ level: 'error', workId, message: 'missing author, title, or a positive century' })
      disabled.push({ work, reason: 'invalid catalog metadata' })
      continue
    }
    if (!work.publicDomainBasis.trim() || typeof work.publicDomain !== 'boolean') {
      issues.push({ level: 'error', workId, message: 'missing public-domain decision/basis' })
      disabled.push({ work, reason: 'missing public-domain decision/basis' })
      continue
    }
    if (accepted.length === 0) {
      disabled.push({ work, reason: reasons.join('; ') || 'no usable source' })
      continue
    }

    enabled.push({ ...work, sources: accepted })
  }

  return { enabled, disabled, issues }
}

export function primarySource(work: WorkDefinition): SourceCandidate {
  const source = work.sources[0]
  if (!source) throw new Error(`work "${work.author} - ${work.title}" has no sources`)
  return source
}

export function findWorksByName(
  catalog: readonly WorkDefinition[],
  filters: { author?: string; title?: string },
): WorkDefinition[] {
  const author = filters.author?.normalize('NFKC').toLowerCase()
  const title = filters.title?.normalize('NFKC').toLowerCase()

  return catalog.filter((work) => {
    if (author && !work.author.toLowerCase().includes(author)) return false
    if (title && !work.title.toLowerCase().includes(title)) return false
    return true
  })
}
