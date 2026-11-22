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

import type { SectionExtractorId, SourceCandidate, WorkDefinition, Era } from './types'

interface WorkSeed {
  author: string
  authorDates: string
  century: number
  era: Era
  title: string
  abbreviation?: string
  alternateTitles?: string[]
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

/**
 * A whole-work plain-text download declared by a CCEL "Work info" page.
 *
 * CCEL's "Read Online" control points at a paginated reader (`<work>.i.html` is
 * the title page, then `.ii.html`, ...), so it is one section, never the work.
 * The same work-info page also lists a "Unicode Text (utf-8)" download whose
 * href is the complete work in one file. Every URL below was taken from the
 * page's own format list on 2026-10-26 and fetched; nothing here is derived by
 * pattern. The `edition` stays the canonical work path so the import key is
 * about the edition, not the file format.
 */
function ccelText(path: string, url: string, disabledReason?: string): SourceCandidate {
  const canonicalPath = path.replace(/\.html?$/i, '')
  return {
    kind: 'ccel',
    url,
    edition: `CCEL: ccel.org/ccel/${canonicalPath}`,
    // The download's last segment is "<work>.txt"; keep the CCEL work id for the
    // legacy ccel_id column.
    ccelId: canonicalPath.split('/').filter(Boolean).pop(),
    disabledReason,
  }
}

/**
 * A CCEL plain-text download that is a whole volume containing this work beside
 * others. The named extractor slices the volume and the importer stores one row
 * per chapter/homily/sermon section. Recorded as a normal (enabled) source
 * because the extractor fails closed when its anchors are absent.
 */
function ccelSectionedText(
  path: string,
  url: string,
  extractor: SectionExtractorId,
  translator?: string,
): SourceCandidate {
  return { ...ccelText(path, url), sections: { extractor }, translator }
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
      // CCEL work info: https://www.ccel.org/ccel/augustine/confessions
      // Both the landing page and the page's own plain-text download are the
      // two-work Outler volume "Confessions and Enchiridion" (850,555 chars,
      // verified 2026-10-26), not Confessions alone.
      ccel(
        'augustine/confessions',
        'CCEL page is the combined "Confessions and Enchiridion" (Outler) volume, not the single work',
      ),
      ccelText(
        'augustine/confessions',
        'https://www.ccel.org/ccel/a/augustine/confessions/cache/confessions.txt',
        'CCEL plain-text download is the same combined "Confessions and Enchiridion" (Outler) volume, not Confessions alone',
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
      // The real work page is /ccel/augustine/city/city (found from the author
      // page, 2026-10-26). Its "Read Online" page serves no reader-compatible
      // text, and the only HTML text is NPNF1-02, split across paginated
      // sections (npnf102.iv.html -> npnf102.iv.i.html ...).
      ccel(
        'augustine/city/city',
        'CCEL work page has no readable whole-work text: "Read Online" reports no reader-compatible version, and the text exists only as paginated NPNF1-02 sections',
      ),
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
      // Work info: https://www.ccel.org/ccel/augustine/doctrine
      // "Read Online" is doctrine.i.html, the paginated reader's title page.
      // The page's "Unicode Text (utf-8)" download is the whole work (405,382
      // chars, Title: "On Christian Doctrine, in Four Books", Creator(s): Saint
      // Augustine).
      ccelText(
        'augustine/doctrine',
        'https://www.ccel.org/ccel/a/augustine/doctrine/cache/doctrine.txt',
      ),
    ],
  },
  {
    author: 'Augustine of Hippo',
    authorDates: '354-430 AD',
    century: 4,
    era: 'early-church',
    title: 'Enchiridion',
    abbreviation: 'Ench.',
    // CCEL publishes this work as "Handbook on Faith, Hope, and Love"; the
    // work-info page's own title and the plain-text header both use that name.
    alternateTitles: ['Handbook on Faith, Hope, and Love'],
    minExpectedChars: 30_000,
    sources: [
      // Gutenberg #1237 is Balzac's "Father Goriot", not Augustine's Enchiridion.
      gutenberg(1237, 'Gutenberg #1237 is "Father Goriot" by Honore de Balzac, not Augustine; verified 2026-10-26'),
      // Work info: https://www.ccel.org/ccel/augustine/enchiridion
      // "Read Online" is enchiridion.i.html (title page of a paginated reader).
      // The declared plain-text download is the whole work (241,157 chars).
      ccelText(
        'augustine/enchiridion',
        'https://www.ccel.org/ccel/a/augustine/enchiridion/cache/enchiridion.txt',
      ),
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
      gutenberg(
        3297,
        'HTTP 404 on 2026-10-26; Gutenberg searches on 2026-10-27 ("augustine trinity", author sweep) found no standalone On the Trinity edition',
      ),
      // /ccel/augustine/trinity is a 404, and the Augustine author page read on
      // 2026-10-27 lists only Confessions, City of God, Enchiridion and On
      // Christian Doctrine. The NPNF1-03 "Doctrinal Treatises" volume contains
      // On the Trinity beside several other works, so it is the wrong scope.
      ccel(
        'augustine/trinity',
        'HTTP 404 on 2026-10-26; the Augustine author page (read 2026-10-27) lists no standalone On the Trinity work. The only text is inside NPNF1-03, a multi-work volume; needs a section extractor or a volume-level entry',
      ),
      // NPNF1-03 ("On the Holy Trinity; Doctrinal Treatises; Moral Treatises")
      // is the only edition CCEL publishes. Fetched 2026-11-22: the work's own
      // title block and its 15 book headings are intact, and the next work
      // ("The Enchiridion") gives a hard end boundary.
      ccelSectionedText(
        'schaff/npnf103',
        'https://www.ccel.org/ccel/s/schaff/npnf103/cache/npnf103.txt',
        'npnf103-trinity',
        'Rev. Arthur West Haddan, B.D. (revised by Rev. Prof. W. G. T. Shedd)',
      ),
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
    sources: [
      // Work info: https://www.ccel.org/ccel/aquinas/summa
      // "Read Online" is summa.i.html (paginated). The page's own plain-text
      // download is the whole Summa (16,815,228 chars, Title: "Summa
      // Theologica", Creator(s): Thomas Aquinas).
      ccelText('aquinas/summa', 'https://www.ccel.org/ccel/a/aquinas/summa/cache/summa.txt'),
      archive('https://archive.org/details/summatheologica00thom'),
    ],
  },
  {
    author: 'Thomas Aquinas',
    authorDates: '1225-1274 AD',
    century: 13,
    era: 'medieval',
    title: 'Summa Contra Gentiles',
    abbreviation: 'SCG',
    // Rickaby's translation is published by CCEL as "Of God and His Creatures".
    alternateTitles: ['Of God and His Creatures'],
    minExpectedChars: 200_000,
    sources: [
      // Work info: https://www.ccel.org/ccel/aquinas/gentiles
      // The declared plain-text download is CCEL's complete edition of the
      // work (2,072,793 chars), not a single section.
      ccelText('aquinas/gentiles', 'https://www.ccel.org/ccel/a/aquinas/gentiles/cache/gentiles.txt'),
      archive('https://archive.org/details/summacontragenti00thom'),
    ],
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
    sources: [
      gutenberg(45001),
      // Work info: https://www.ccel.org/ccel/calvin/institutes
      // The declared plain-text download is the whole Beveridge translation
      // (4,618,322 chars), not a section.
      ccelText('calvin/institutes', 'https://www.ccel.org/ccel/c/calvin/institutes/cache/institutes.txt'),
    ],
  },
  {
    author: 'John Calvin',
    authorDates: '1509-1564 AD',
    century: 16,
    era: 'reformation',
    title: 'Commentary on Romans',
    abbreviation: 'Rom.',
    minExpectedChars: 50_000,
    sources: [
      // Work info: https://www.ccel.org/ccel/calvin/calcom38
      // The declared plain-text download is the whole commentary (1,876,024
      // chars), not a single chapter.
      ccelText('calvin/calcom38', 'https://www.ccel.org/ccel/c/calvin/calcom38/cache/calcom38.txt'),
      archive('https://archive.org/details/commentaryonepis00calv'),
    ],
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
      // Work info: https://www.ccel.org/ccel/luther/tabletalk
      // The declared plain-text download is the whole work (819,411 chars).
      ccelText('luther/tabletalk', 'https://www.ccel.org/ccel/l/luther/tabletalk/cache/tabletalk.txt'),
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
    sources: [
      gutenberg(1549),
      // Work info: https://www.ccel.org/ccel/luther/galatians
      // The declared plain-text download is the whole commentary (532,038
      // chars), not a single chapter.
      ccelText('luther/galatians', 'https://www.ccel.org/ccel/l/luther/galatians/cache/galatians.txt'),
    ],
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
      // Work info: https://www.ccel.org/ccel/athanasius/incarnation
      // The declared plain-text download is the whole work (147,333 chars),
      // not the paginated reader's title page (incarnation.i.html).
      ccelText(
        'athanasius/incarnation',
        'https://www.ccel.org/ccel/a/athanasius/incarnation/cache/incarnation.txt',
      ),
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
      ccelText(
        'schaff/npnf114',
        'https://www.ccel.org/ccel/s/schaff/npnf114/cache/npnf114.txt',
        'Whole NPNF1-14 volume (Homilies on John and Homilies on Hebrews). Gutenberg and the CCEL Chrysostom author page (read 2026-10-27) list no standalone Homilies on John; needs a section extractor or a volume-level entry',
      ),
      // The same NPNF1-14 download, but sliced at the volume's own second-work
      // heading so the 34 Hebrews homilies are never stored under John. Fetched
      // 2026-11-22: 88 "Homily I."…"Homily LXXXVIII." headings precede that
      // boundary.
      ccelSectionedText(
        'schaff/npnf114',
        'https://www.ccel.org/ccel/s/schaff/npnf114/cache/npnf114.txt',
        'npnf114-john',
        'Rev. G. T. Stupart, M.A. (carried through the press by Rev. J. G. Hickley, B.D.)',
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
      ccelText(
        'anselm/basic_works',
        'https://www.ccel.org/ccel/a/anselm/basic_works/cache/basic_works.txt',
        'Four-work collection (590,630 chars), not Proslogion alone. Gutenberg searches and the CCEL Anselm author page (read 2026-10-27) list only Devotions, Meditations and this collection; no standalone Proslogion exists on either host',
      ),
      // The same Deane download, sliced from "ANSELM'S PROSLOGIUM" to
      // "ANSELM'S MONOLOGIUM". Fetched 2026-11-22: Preface + 26 chapters intact.
      ccelSectionedText(
        'anselm/basic_works',
        'https://www.ccel.org/ccel/a/anselm/basic_works/cache/basic_works.txt',
        'anselm-proslogion',
        'Sidney Norton Deane, B.A.',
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
      // #654 "Grace Abounding to the Chief of Sinners" by John Bunyan: HTTP 200,
      // 336,361 bytes on 2026-10-27, header Title:/Author: verified, body 306k
      // chars (paragraphs 1-339 plus the edition's own "brief account"
      // appendices). CCEL's whole-work download
      // (ccel.org/ccel/b/bunyan/grace/cache/grace.txt, 260,813 bytes) was also
      // verified and would pass, but its tail is a block of CCEL footnote URLs.
      gutenberg(654),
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
      gutenberg(
        37799,
        'HTTP 404 on 2026-10-26; the only Gutenberg hit on 2026-10-27 is #34632 "Selected Sermons of Jonathan Edwards", a multi-sermon collection, and the CCEL Edwards author page lists no standalone edition',
      ),
      // CCEL "Select Sermons" (11 sermons). Fetched 2026-11-22: the sermon's
      // own body heading (with the Enfield, Connecticut line) and its
      // "Application" heading are distinct, and the next sermon gives a hard
      // end boundary.
      ccelSectionedText(
        'edwards/sermons',
        'https://www.ccel.org/ccel/e/edwards/sermons/cache/sermons.txt',
        'edwards-sinners',
      ),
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
