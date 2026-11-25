/**
 * Single catalog for the historical-text importer.
 *
 * Both entry points (`import:ccel` and the deprecated `import:ccel-fulltexts`)
 * consume this catalog. Previously each script carried its own list with
 * different URLs and different chunk sizes for the same works; that is what let
 * the two scripts fight over the same natural key.
 *
 * Source order is deliberate and identical for every caller: Project Gutenberg
 * first (clean plain text), then CCEL, then Internet Archive. An archive.org
 * item is importable only through a named section extractor over its
 * `<id>_djvu.txt` OCR (added 2026-11-25); an unsliced archive claim is still
 * reported as disabled rather than silently skipped, because an OCR file has no
 * bibliographic header from which to prove identity.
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
  combineSources?: boolean
  sources: SourceCandidate[]
}

const GUTENBERG_BASE = 'https://www.gutenberg.org/files'

function gutenberg(ebook: number | string, disabledReason?: string, translator?: string): SourceCandidate {
  const id = String(ebook)
  return {
    kind: 'gutenberg',
    url: `${GUTENBERG_BASE}/${id}/${id}-0.txt`,
    edition: `Project Gutenberg eBook #${id}`,
    disabledReason,
    translator,
  }
}

/**
 * A Gutenberg ebook sliced by a named extractor.
 *
 * The main host answers automated requests with `503` and a six-hour
 * `Retry-After` (measured 2026-11-22), so the URL recorded here is the PGLAF
 * mirror that actually served the file. The mirror uses the standard shard
 * path `/<d1>/<d2>/<d3>/<d4>/<id>/<file>` and serves the same bytes as
 * `gutenberg.org/files/<id>/<file>`; the edition string still names the ebook.
 */
const GUTENBERG_MIRROR = 'https://gutenberg.pglaf.org'

function gutenbergSectioned(
  ebook: number,
  file: string,
  extractor: SectionExtractorId,
  edition: string,
  translator?: string,
  options: { identityFromSlice?: boolean } = {},
): SourceCandidate {
  const id = String(ebook)
  const shard = id.padStart(4, '0')
  const url = `${GUTENBERG_MIRROR}/${shard[0]}/${shard[1]}/${shard[2]}/${shard[3]}/${id}/${file}`
  return { kind: 'gutenberg', url, edition, sections: { extractor }, translator, ...options }
}

/**
 * A Gutenberg ebook that the PGLAF mirror serves only from its `cache/epub/`
 * copy (`/cache/epub/<id>/pg<id>.txt`). Older ebooks such as #1653 are absent
 * from the shard tree on the mirror — every `/<d>/<d>/<d>/<d>/<id>/<file>`
 * path answers 404 there — while the cache copy answers 200 with the same file
 * the main host serves. Measured 2026-11-23.
 */
const GUTENBERG_CACHE_MIRROR = 'https://gutenberg.pglaf.org/cache/epub'

function gutenbergCacheSectioned(
  ebook: number,
  extractor: SectionExtractorId,
  edition: string,
  translator?: string,
  options: { identityFromSlice?: boolean } = {},
): SourceCandidate {
  const id = String(ebook)
  const url = `${GUTENBERG_CACHE_MIRROR}/${id}/pg${id}.txt`
  return { kind: 'gutenberg', url, edition, sections: { extractor }, translator, ...options }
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
function ccelText(path: string, url: string, disabledReason?: string, translator?: string): SourceCandidate {
  const canonicalPath = path.replace(/\.html?$/i, '')
  return {
    kind: 'ccel',
    url,
    edition: `CCEL: ccel.org/ccel/${canonicalPath}`,
    // The download's last segment is "<work>.txt"; keep the CCEL work id for the
    // legacy ccel_id column.
    ccelId: canonicalPath.split('/').filter(Boolean).pop(),
    disabledReason,
    translator,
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

/**
 * An archive.org item's plain-text OCR (`<id>_djvu.txt`) sliced by a named
 * extractor. This is only for works with no clean transcription: the file has
 * no `Title:`/`Author:` header, so the extractor's anchors and its own slice
 * title are the entire identity claim. Never use it without `sections`, and
 * never to bypass a wrong-work URL — `selectImportableWorks` rejects that.
 */
function archiveSectioned(
  item: string,
  extractor: SectionExtractorId,
  edition: string,
  translator?: string,
): SourceCandidate {
  return {
    kind: 'internet-archive',
    url: `https://archive.org/download/${item}/${item}_djvu.txt`,
    edition,
    sections: { extractor },
    translator,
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
      // Outler prints 13 BOOK headings and 275 CHAPTER headings (Book XIII
      // prints 1-35, 37, 38: no CHAPTER XXXVI). The download's title names the
      // two-work volume, but its body is Confessions only; the extractor also
      // refuses an Enchiridion heading inside the slice.
      ccelSectionedText(
        'augustine/confessions',
        'https://www.ccel.org/ccel/a/augustine/confessions/cache/confessions.txt',
        'augustine-confessions',
        'Albert C. Outler',
      ),
      gutenberg(
        3296,
        'Pusey text prints 13 BOOK headings but no chapter headings; superseded by the sectioned Outler edition above',
      ),
      ccel(
        'augustine/confessions',
        'CCEL page is the combined "Confessions and Enchiridion" (Outler) volume; the sectioned text source above is used instead',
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
    // Dods published the work in two volumes and Project Gutenberg has each as
    // its own ebook. They are the same catalog work: Volume I prints books
    // I-XIII, Volume II prints books XIV-XXII, and neither reprints the other.
    // `combineSources` makes the importer read BOTH and fail if either is
    // unreadable, so no surface ever presents thirteen books as the whole work.
    combineSources: true,
    sources: [
      // BOOK FIRST through BOOK THIRTEENTH (13 of 22 books) with a printed
      // argument and consecutive chapter headings.
      gutenbergSectioned(
        45304,
        '45304-0.txt',
        'augustine-city-of-god',
        'Project Gutenberg eBook #45304 (Marcus Dods translation, Volume I)',
        'Rev. Marcus Dods, M.A.',
      ),
      // BOOK FOURTEENTH through BOOK TWENTY-SECOND (books XIV-XXII) with the
      // same word-ordinal headings and `N. _Title_` chapters; ends at the
      // volume's own `INDEXES.` apparatus.
      gutenbergSectioned(
        45305,
        '45305-0.txt',
        'augustine-city-of-god-vol2',
        'Project Gutenberg eBook #45305 (Marcus Dods translation, Volume II)',
        'Rev. Marcus Dods, M.A.',
      ),
      gutenberg(
        45304,
        'Superseded by the sectioned Dods Volume I source above; the flat ebook path has no book/chapter rows',
      ),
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
      // The volume prints four books in its contents and 150 chapter headings,
      // but only one BOOK heading in the body; the three later boundaries are
      // chapter-number resets. The extractor derives and verifies them.
      ccelSectionedText(
        'augustine/doctrine',
        'https://www.ccel.org/ccel/a/augustine/doctrine/cache/doctrine.txt',
        'augustine-doctrine',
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
      // The declared plain-text download is the whole work (241,157 chars) and
      // prints 33 `CHAPTER I.`–`CHAPTER XXXIII.` headings. The extractor slices
      // those chapters and stops at the auto-generated `Indexes` apparatus.
      ccelSectionedText(
        'augustine/enchiridion',
        'https://www.ccel.org/ccel/a/augustine/enchiridion/cache/enchiridion.txt',
        'augustine-enchiridion',
        'Albert C. Outler',
      ),
    ],
  },
  {
    author: 'Augustine of Hippo',
    authorDates: '354-430 AD',
    century: 4,
    era: 'early-church',
    title: 'Soliloquies',
    abbreviation: 'Solil.',
    minExpectedChars: 80_000,
    sources: [
      // NPNF1-07 holds the Tractates, Homilies on 1 John and Soliloquies in
      // one volume, so the whole-volume download is not this work.
      ccel(
        'schaff/npnf107',
        'CCEL page is NPNF1-07, a volume containing the Tractates, the Homilies on 1 John and the Soliloquies, not the single work',
      ),
      ccelText(
        'schaff/npnf107',
        'https://www.ccel.org/ccel/s/schaff/npnf107/cache/npnf107.txt',
        'Whole NPNF1-07 volume (3,204,445 bytes); needs a section extractor',
      ),
      // Sliced from the printed `Book I.` to the generated `Indexes`. Fetched
      // 2026-11-23: the source prints exactly two Book headings and no chapter
      // headings, so this is a book-level structure only.
      ccelSectionedText(
        'schaff/npnf107',
        'https://www.ccel.org/ccel/s/schaff/npnf107/cache/npnf107.txt',
        'augustine-soliloquies',
        'Rev. Charles C. Starbuck, A.M.',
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

  {
    author: 'Augustine of Hippo',
    authorDates: '354-430 AD',
    century: 4,
    era: 'early-church',
    title: 'Tractates on the Gospel of John',
    abbreviation: 'Tract. John',
    minExpectedChars: 1_500_000,
    sources: [
      // Work info: https://www.ccel.org/ccel/schaff/npnf107
      // NPNF1-07 holds the Tractates, the Homilies on 1 John and the
      // Soliloquies in one volume; the volume is not this work.
      ccel(
        'schaff/npnf107',
        'CCEL page is NPNF1-07, a volume containing the Tractates, the Homilies on 1 John and the Soliloquies, not the single work',
      ),
      ccelText(
        'schaff/npnf107',
        'https://www.ccel.org/ccel/s/schaff/npnf107/cache/npnf107.txt',
        'Whole NPNF1-07 volume (3,068,923 chars). CCEL publishes no standalone Tractates edition; needs a section extractor',
      ),
      // The same download, sliced from "Tractate I." to the next work's
      // byline. Fetched 2026-11-22: all 124 tractates are present and
      // consecutive.
      ccelSectionedText(
        'schaff/npnf107',
        'https://www.ccel.org/ccel/s/schaff/npnf107/cache/npnf107.txt',
        'npnf107-tractates',
        'Rev. John Gibb, D.D. and Rev. James Innes',
      ),
    ],
  },
  {
    author: 'Augustine of Hippo',
    authorDates: '354-430 AD',
    century: 4,
    era: 'early-church',
    title: 'Homilies on the First Epistle of John',
    abbreviation: 'Hom. 1 John',
    minExpectedChars: 250_000,
    sources: [
      ccel(
        'schaff/npnf107',
        'CCEL page is NPNF1-07, a volume containing the Tractates, the Homilies on 1 John and the Soliloquies, not the single work',
      ),
      ccelText(
        'schaff/npnf107',
        'https://www.ccel.org/ccel/s/schaff/npnf107/cache/npnf107.txt',
        'Whole NPNF1-07 volume (3,068,923 chars), not the ten homilies alone; needs a section extractor',
      ),
      // Sliced from the work's own body half-title and Prologue to the
      // Soliloquies byline. Fetched 2026-11-22: Prologue + Homilies I-X.
      ccelSectionedText(
        'schaff/npnf107',
        'https://www.ccel.org/ccel/s/schaff/npnf107/cache/npnf107.txt',
        'npnf107-first-john',
        'Rev. H. Browne, M.A. (revised with additional notes by Rev. Joseph H. Myers, D.D.)',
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
      // Theologica", Creator(s): Thomas Aquinas). It prints its own Parts,
      // Questions and Articles; the extractor stores one row per Part, per
      // Question (section 0) and per Article, instead of fixed-size chunks.
      ccelSectionedText(
        'aquinas/summa',
        'https://www.ccel.org/ccel/a/aquinas/summa/cache/summa.txt',
        'aquinas-summa',
        'Fathers of the English Dominican Province',
      ),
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
      ccelText('aquinas/gentiles', 'https://www.ccel.org/ccel/a/aquinas/gentiles/cache/gentiles.txt', undefined, 'Joseph Rickaby, S.J.'),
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
    // The sixth American edition of John Allen's translation was printed in two
    // volumes, and Gutenberg has each as its own ebook. They are the same catalog
    // work: Volume I prints Books I-III (chapter 13 of Book III is where the
    // volume ends), Volume II resumes Book III at chapter XIV and carries all of
    // Book IV. Neither reprints the other, so `combineSources` assembles the one
    // work and fails the whole import if either volume cannot be read.
    combineSources: true,
    sources: [
      gutenbergSectioned(
        45001,
        '45001-0.txt',
        'calvin-institutes',
        'Project Gutenberg eBook #45001 (John Allen translation, Volume I)',
        'John Allen',
      ),
      gutenbergSectioned(
        64392,
        '64392-0.txt',
        'calvin-institutes-vol2',
        'Project Gutenberg eBook #64392 (John Allen translation, Volume II)',
        'John Allen',
      ),
      gutenberg(
        45001,
        'Superseded by the sectioned Volume I source above; the flat ebook path has no book/chapter rows',
      ),
      // Work info: https://www.ccel.org/ccel/calvin/institutes
      // The declared plain-text download is Beveridge's translation of the whole
      // work (4,618,322 chars). It is a different translation from the stored
      // Allen rows, so it cannot be mixed into this work.
      ccelText(
        'calvin/institutes',
        'https://www.ccel.org/ccel/c/calvin/institutes/cache/institutes.txt',
        'Beveridge translation of the whole work; the stored rows are the two Allen volumes (#45001, #64392) and a second translation cannot share one work without re-keying every row',
        'Henry Beveridge',
      ),
    ],
  },
  {
    author: 'John Calvin',
    authorDates: '1509-1564 AD',
    century: 16,
    era: 'reformation',
    title: 'Commentary on Genesis',
    abbreviation: 'Gen.',
    minExpectedChars: 500_000,
    // The Calvin Translation Society's edition (John King, 1847) was printed in
    // two volumes and CCEL publishes each as its own download. They are the
    // same catalog work: Volume I prints the title page, preface and chapters
    // 1-23; Volume II prints chapters 24-50, and neither reprints the other.
    // `combineSources` reads BOTH and fails the whole work if either cannot be
    // read, so a reader is never shown 23 chapters as the whole commentary.
    // The CCEL header states "Print Basis: Baker, 1996", a photographic reprint
    // of the 1847 translation; the translation itself is public domain.
    combineSources: true,
    sources: [
      ccelSectionedText(
        'calvin/calcom01',
        'https://www.ccel.org/ccel/c/calvin/calcom01/cache/calcom01.txt',
        'calvin-genesis',
        'Rev. John King, M.A.',
      ),
      ccelSectionedText(
        'calvin/calcom02',
        'https://www.ccel.org/ccel/c/calvin/calcom02/cache/calcom02.txt',
        'calvin-genesis-vol2',
        'Rev. John King, M.A.',
      ),
    ],
  },
  {
    author: 'John Calvin',
    authorDates: '1509-1564 AD',
    century: 16,
    era: 'reformation',
    title: 'Commentary on the Gospel According to John',
    abbreviation: 'John',
    minExpectedChars: 400_000,
    // Calvin Translation Society, William Pringle's translation (Edinburgh,
    // 1847). CCEL prints the two volumes as `calcom34` (chapters 1-11) and
    // `calcom35` (chapters 12-21); neither reprints the other, so the work is
    // assembled from both and fails whole if either cannot be read.
    combineSources: true,
    sources: [
      ccelSectionedText(
        'calvin/calcom34',
        'https://www.ccel.org/ccel/c/calvin/calcom34/cache/calcom34.txt',
        'calvin-john',
        'Rev. William Pringle',
      ),
      ccelSectionedText(
        'calvin/calcom35',
        'https://www.ccel.org/ccel/c/calvin/calcom35/cache/calcom35.txt',
        'calvin-john-vol2',
        'Rev. William Pringle',
      ),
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
      // The declared plain-text download is the whole volume (1,876,024
      // chars): the commentary (chapters 1-16) followed by Calvin's own
      // version of the epistle (chapters 1-16). The printed headings are the
      // split, so the extractor stores two books; see `calvin-romans`.
      ccelSectionedText('calvin/calcom38', 'https://www.ccel.org/ccel/c/calvin/calcom38/cache/calcom38.txt', 'calvin-romans', 'Rev. John Owen'),
      archive('https://archive.org/details/commentaryonepis00calv'),
    ],
  },
  {
    author: 'John Calvin',
    authorDates: '1509-1564 AD',
    century: 16,
    era: 'reformation',
    title: 'Commentary on the Book of Psalms',
    abbreviation: 'Ps.',
    // The floor applies to each volume's slice, not the assembled work; the
    // smallest volume (V) parses ~760k chars and the largest (I) ~1.43M.
    minExpectedChars: 600_000,
    // James Anderson's translation, as CCEL publishes it. The edition is
    // printed in five volumes (`calcom08`-`calcom12`) and the title page
    // prints the translator, with no date or publisher line; the Psalm
    // numbers continue across the seams
    // (Psalms 1-35, 36-66, 67-92, 93-119, 120-150), so the reader hierarchy is
    // five books keyed on the printed volume with the Psalm as the chapter.
    // Volume V's download also carries a metrical paraphrase of the Psalter
    // after the commentary; the extractor stops at its printed title, so that
    // different work is not stored as this one. No volume reprints another,
    // and the work fails whole if any volume cannot be read.
    combineSources: true,
    sources: [
      ccelSectionedText(
        'calvin/calcom08',
        'https://www.ccel.org/ccel/c/calvin/calcom08/cache/calcom08.txt',
        'calvin-psalms',
        'Rev. James Anderson',
      ),
      ccelSectionedText(
        'calvin/calcom09',
        'https://www.ccel.org/ccel/c/calvin/calcom09/cache/calcom09.txt',
        'calvin-psalms-vol2',
        'Rev. James Anderson',
      ),
      ccelSectionedText(
        'calvin/calcom10',
        'https://www.ccel.org/ccel/c/calvin/calcom10/cache/calcom10.txt',
        'calvin-psalms-vol3',
        'Rev. James Anderson',
      ),
      ccelSectionedText(
        'calvin/calcom11',
        'https://www.ccel.org/ccel/c/calvin/calcom11/cache/calcom11.txt',
        'calvin-psalms-vol4',
        'Rev. James Anderson',
      ),
      ccelSectionedText(
        'calvin/calcom12',
        'https://www.ccel.org/ccel/c/calvin/calcom12/cache/calcom12.txt',
        'calvin-psalms-vol5',
        'Rev. James Anderson',
      ),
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
      ccelText('luther/tabletalk', 'https://www.ccel.org/ccel/l/luther/tabletalk/cache/tabletalk.txt', undefined, 'William Hazlitt'),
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
      // Work info: https://www.ccel.org/ccel/luther/galatians
      // The declared plain-text download is the whole Graebner translation
      // (532,038 chars) and prints the epistle's six chapters as CHAPTER I-VI.
      // It is primary because it is the chaptered text.
      ccelSectionedText(
        'luther/galatians',
        'https://www.ccel.org/ccel/l/luther/galatians/cache/galatians.txt',
        'luther-galatians-ccel',
        'Theodore Graebner',
      ),
      // Gutenberg #1549 is the same translation, stored flat by the 2026-10
      // import. Kept enabled as a fallback only: it was HTTP 503 on
      // 2026-11-23 and its chapters print as "CHAPTER 1", not roman numerals.
      gutenberg(1549),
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
      // In-copyright source withdrawn 2026-11-24: the CCEL standalone
      // `athanasius/incarnation` text is the 1944 C.S.M.V. translation ("a
      // Religious of C.S.M.V."), which CCEL labels public domain but which is
      // not. Its ten rows were pruned when the NPNF2-04 import replaced them.
      //
      // NPNF2-04 (Schaff & Wace, 1892). Fetched and measured 2026-11-24: the
      // work's own title block opens at "On the Incarnation of the Word.", the
      // body prints exactly 57 headings `§1.`-`§57.` in order, and the next
      // work's "Depositio Arii." is the hard end boundary. The volume's
      // introduction to the work says "The translation which follows is that
      // printed in 1885 (D. Nutt, second edition, 1891) by the editor of this
      // volume", i.e. Archibald Robertson, so the translator is recorded from
      // the edition itself; the analytical § headings are his.
      ccelSectionedText(
        'schaff/npnf204',
        'https://www.ccel.org/ccel/schaff/npnf204/cache/npnf204.txt',
        'npnf204-incarnation',
        'Archibald Robertson',
      ),
    ],
  },
  {
    author: 'Athanasius',
    authorDates: 'c. 296-373 AD',
    century: 4,
    era: 'early-church',
    title: 'Four Discourses Against the Arians',
    abbreviation: 'Or. Ar.',
    minExpectedChars: 800_000,
    sources: [
      // NPNF2-04 (Schaff, 1892) is the only edition CCEL publishes. Fetched
      // 2026-11-23: the work's own title block, its four `Discourse I.`-
      // `Discourse IV.` headings, the 30 continuous chapter headings
      // (`Chapter I.`-`Chapter XXX.`) of Discourses I-III and the next work's
      // `Introduction to de Synodis.` end boundary are all intact. Discourse
      // IV prints no chapter headings, so it is stored as its Discourse's one
      // chapter-0 row; no chapter is invented for it. The introduction to the
      // work says "The translation which follows is that of Cardinal Newman,
      // published in 1844 ... in the Oxford Library of the Fathers", and that
      // it has been "touched by the present editor" (Archibald Robertson), so
      // both are recorded from the edition itself.
      ccelSectionedText(
        'schaff/npnf204',
        'https://www.ccel.org/ccel/schaff/npnf204/cache/npnf204.txt',
        'athanasius-four-discourses',
        'John Henry Newman (revised by Archibald Robertson)',
      ),
    ],
  },
  {
    author: 'Athanasius',
    authorDates: 'c. 296-373 AD',
    century: 4,
    era: 'early-church',
    title: 'Life of Antony',
    abbreviation: 'Vit. Ant.',
    minExpectedChars: 100_000,
    sources: [
      // NPNF2-04 (Schaff & Wace, 1892). Fetched and measured 2026-11-23: the
      // body prints a numbered paragraph for every section, 1-94 consecutive,
      // after the work's own address ("The life and conversation of our holy
      // Father, Antony"). The volume's preliminary note to the work says "For
      // the translation of the text I am indebted to my friend and colleague
      // the Rev. H. Ellershaw, jun.", so the translator is recorded from the
      // edition itself. The next work, "Introduction to Ad Episcopos Ægypti Et
      // Libyæ Epistola Encyclica.", is the end boundary.
      ccelSectionedText(
        'schaff/npnf204',
        'https://www.ccel.org/ccel/schaff/npnf204/cache/npnf204.txt',
        'athanasius-life-of-antony',
        'Rev. H. Ellershaw',
      ),
    ],
  },

  // -------------------------------------------------------------------- Basil
  {
    author: 'Basil the Great',
    authorDates: 'c. 330-379 AD',
    century: 4,
    era: 'early-church',
    title: 'On the Holy Spirit',
    abbreviation: 'Spir.',
    // NPNF2-08 prints the work under its own Greek and English title block as
    // "The Book of Saint Basil on the Spirit".
    alternateTitles: ['The Book of Saint Basil on the Spirit'],
    minExpectedChars: 200_000,
    sources: [
      // Work info: https://www.ccel.org/ccel/schaff/npnf208
      // The volume holds De Spiritu Sancto, the Hexæmeron and the Letters.
      ccel(
        'schaff/npnf208',
        'CCEL page is NPNF2-08 (Basil: Letters and Select Works), a volume containing On the Holy Spirit, the Hexæmeron and the Letters, not the single work',
      ),
      ccelText(
        'schaff/npnf208',
        'https://www.ccel.org/ccel/s/schaff/npnf208/cache/npnf208.txt',
        'Whole NPNF2-08 volume (2,645,735 chars), not the single treatise; needs a section extractor',
      ),
      // Sliced from the work's title block to the Hexæmeron introduction.
      // Fetched 2026-11-22: Preface + 30 chapters, all consecutive.
      ccelSectionedText(
        'schaff/npnf208',
        'https://www.ccel.org/ccel/s/schaff/npnf208/cache/npnf208.txt',
        'npnf208-spirit',
        'Rev. Blomfield Jackson, M.A.',
      ),
    ],
  },

  // ------------------------------------------------------------ Gregory the Great
  {
    author: 'Gregory the Great',
    authorDates: 'c. 540-604 AD',
    century: 6,
    era: 'early-church',
    title: 'Pastoral Rule',
    abbreviation: 'Past.',
    alternateTitles: ['The Book of Pastoral Rule'],
    minExpectedChars: 250_000,
    sources: [
      // Work info: https://www.ccel.org/ccel/schaff/npnf212
      // The volume holds Leo's Letters and Sermons, the Pastoral Rule and
      // Gregory's Register of Epistles.
      ccel(
        'schaff/npnf212',
        'CCEL page is NPNF2-12 (Leo the Great, Gregory the Great), a volume containing Leo\'s works, the Pastoral Rule and the Register of Epistles, not the single work',
      ),
      ccelText(
        'schaff/npnf212',
        'https://www.ccel.org/ccel/s/schaff/npnf212/cache/npnf212.txt',
        'Whole NPNF2-12 volume (2,906,681 chars), not the single treatise; needs a section extractor',
      ),
      // Sliced from the work's title to the Register of Epistles. Fetched
      // 2026-11-22: four parts, 62 chapters, each part's own opening kept.
      ccelSectionedText(
        'schaff/npnf212',
        'https://www.ccel.org/ccel/s/schaff/npnf212/cache/npnf212.txt',
        'npnf212-pastoral',
        'Rev. James Barmby, D.D.',
      ),
    ],
  },
  {
    author: 'Gregory the Great',
    authorDates: 'c. 540-604 AD',
    century: 6,
    era: 'early-church',
    title: 'Dialogues',
    abbreviation: 'Dial.',
    alternateTitles: ['The Dialogues of Saint Gregory the Great', 'Dialogues of St. Gregory the Great'],
    minExpectedChars: 400_000,
    sources: [
      // H. J. Coleridge (ed.), *The Dialogues of Saint Gregory the Great*
      // (London: Burns & Oates, 1874), Quarterly Series IX. The volume reprints
      // the anonymous English translation printed at Paris in 1608 and signed
      // "P. W."; Coleridge's preface (lines 964-998 of the download) says the
      // translation "has been taken from a small duodecimo volume, printed in
      // the beginning of the seventeenth century", whose dedication "is dated
      // January 1, 1608, and is signed P. W.", and that "the original
      // translation has been scrupulously adhered to, except as to the
      // spelling". Coleridge died in 1893; the volume was published in 1874.
      //
      // The item is the 1874 volume: its title page reads "NINTH VOLUME",
      // "BURNS AND OATES", "1874". The 1959 Zimmerman translation
      // (`DialoguesGregoryTheGreatPopeSt.O5089`) is in copyright and must not
      // be substituted, however much cleaner its OCR is; nor may Uhlfelder
      // 1967 (`dialoguesofgrego00greg`) or de Vogue 1978-80.
      archiveSectioned(
        'dialoguesofstgre0000henr',
        'ia-dialogues-of-gregory',
        'Internet Archive: dialoguesofstgre0000henr (Burns & Oates, 1874; ed. H. J. Coleridge; P. W. translation of 1608)',
        'P. W. (1608), edited by Henry James Coleridge',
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

  {
    author: 'John Chrysostom',
    authorDates: 'c. 349-407 AD',
    century: 4,
    era: 'early-church',
    title: 'Homilies on Hebrews',
    abbreviation: 'Hom. Heb.',
    minExpectedChars: 300_000,
    sources: [
      // The 34 homilies follow the 88 Johannine homilies in the same NPNF1-14
      // download; the slice begins at their own title block and ends at the
      // volume's Indexes. Fetched 2026-11-23.
      ccelSectionedText(
        'schaff/npnf114',
        'https://www.ccel.org/ccel/s/schaff/npnf114/cache/npnf114.txt',
        'npnf114-hebrews',
        'Rev. Frederic Gardiner, D.D.',
      ),
    ],
  },

  // ----------------------------------------------------------------- Boethius
  {
    author: 'Boethius',
    authorDates: 'c. 480-524 AD',
    century: 6,
    era: 'early-church',
    title: 'The Consolation of Philosophy',
    abbreviation: 'Cons.',
    minExpectedChars: 180_000,
    sources: [
      // Work info: https://www.ccel.org/ccel/boethius/consolation
      // The declared plain-text download is W. V. Cooper's 1902 translation
      // (J. M. Dent), 259,230 chars. Chunking it at 20,000 chars would cut
      // through the edition's own book divisions, so the five books are
      // extracted instead.
      ccelText(
        'boethius/consolation',
        'https://www.ccel.org/ccel/b/boethius/consolation/cache/consolation.txt',
        'The whole-work download is a single 259,230-char file; fixing the 20,000-char chunk size would cut through the edition\'s five book headings',
      ),
      ccelSectionedText(
        'boethius/consolation',
        'https://www.ccel.org/ccel/b/boethius/consolation/cache/consolation.txt',
        'boethius-consolation',
        'W. V. Cooper',
      ),
    ],
  },

  // ------------------------------------------------------------------ Bernard
  {
    author: 'Bernard of Clairvaux',
    authorDates: '1090-1153 AD',
    century: 12,
    era: 'medieval',
    title: 'On Loving God',
    abbreviation: 'Dil.',
    minExpectedChars: 50_000,
    sources: [
      // Work info: https://www.ccel.org/ccel/bernard/loving_god
      // The declared plain-text download is the whole treatise (88,356
      // chars). The 15 chapter headings are the work's own, so they are
      // extracted instead of chunked through. The edition names no
      // translator; the row records the explicit sentinel rather than
      // inventing one.
      ccelSectionedText(
        'bernard/loving_god',
        'https://www.ccel.org/ccel/b/bernard/loving_god/cache/loving_god.txt',
        'bernard-loving-god',
      ),
    ],
  },

  // ------------------------------------------------------------ Richard Rolle
  {
    author: 'Richard Rolle',
    authorDates: '1290-1349 AD',
    century: 14,
    era: 'medieval',
    title: 'The Fire of Love',
    abbreviation: 'Incend.',
    minExpectedChars: 150_000,
    sources: [
      // CCEL's 1920 Methuen edition, Richard Misyn's 1435 English translation
      // (modernised). The whole download contains The Fire of Love and its
      // companion The Mending of Life, so it is not a single-work source.
      ccelText(
        'rolle/fire',
        'https://www.ccel.org/ccel/rolle/fire/cache/fire.txt',
        'Whole volume (494,959 bytes) also containing The Mending of Life; needs a section extractor',
      ),
      // Sliced from `BOOK I` to the work's own Explicit colophon. Fetched
      // 2026-11-23: 30 chapters in Book I and 12 in Book II, both consecutive.
      ccelSectionedText(
        'rolle/fire',
        'https://www.ccel.org/ccel/rolle/fire/cache/fire.txt',
        'rolle-fire-of-love',
        'Richard Misyn',
      ),
    ],
  },

  {
    author: 'Richard Rolle',
    authorDates: '1290-1349 AD',
    century: 14,
    era: 'medieval',
    title: 'The Mending of Life',
    abbreviation: 'Emend.',
    minExpectedChars: 40_000,
    sources: [
      ccelText(
        'rolle/fire',
        'https://www.ccel.org/ccel/rolle/fire/cache/fire.txt',
        'Whole volume (494,959 bytes) also containing The Fire of Love; needs a section extractor',
      ),
      // Sliced from the companion work's own half-title to its closing
      // colophon. Fetched 2026-11-23: 12 chapters, all consecutive.
      ccelSectionedText(
        'rolle/fire',
        'https://www.ccel.org/ccel/rolle/fire/cache/fire.txt',
        'rolle-mending-of-life',
        'Richard Misyn',
      ),
    ],
  },

  // ------------------------------------------------------------------ Bede
  {
    author: 'Bede',
    authorDates: 'c. 673-735 AD',
    century: 8,
    era: 'early-church',
    title: "Bede's Ecclesiastical History of England",
    alternateTitles: ['Ecclesiastical History of the English People'],
    abbreviation: 'Hist. Eccl.',
    minExpectedChars: 500_000,
    sources: [
      // A. M. Sellar's 1907 revised translation (George Bell and Sons,
      // London), Project Gutenberg #38326, fetched 2026-11-23 from the PGLAF
      // shard mirror. The 140 printed `Chap. I.`-`Chap. XXIV.` headings across
      // Books I-V are all present and consecutive; this repairs the CCEL
      // transcription, which drops Book I chapter VII and Book V chapters VI
      // and XXIII.
      gutenbergSectioned(
        38326,
        '38326-0.txt',
        'bede-ecclesiastical-history',
        'Project Gutenberg eBook #38326; translated by A. M. Sellar (George Bell and Sons, 1907)',
        'A. M. Sellar',
      ),
    ],
  },

  // --------------------------------------------------- The Cloud of Unknowing
  {
    author: 'Anonymous',
    authorDates: '14th century',
    century: 14,
    era: 'medieval',
    title: 'The Cloud of Unknowing',
    abbreviation: 'Cloud',
    minExpectedChars: 130_000,
    sources: [
      // Evelyn Underhill's second edition (John M. Watkins, London, 1922),
      // from the CCEL plain-text download. Fetched 2026-11-23: the 75 printed
      // `HERE BEGINNETH THE FIRST CHAPTER`-`... FIVE AND SEVENTIETH CHAPTER`
      // headings are consecutive with 0 gaps and 0 duplicates. Underhill is
      // the editor of the Middle English text, not a translator; the catalog
      // records no translator and the rows carry the sentinel.
      ccelSectionedText(
        'anonymous2/cloud',
        'https://ccel.org/ccel/anonymous2/cloud/cache/cloud.txt',
        'cloud-of-unknowing',
        'Evelyn Underhill (editor)',
      ),
    ],
  },

  // -------------------------------------------------- Theologia Germanica
  {
    author: 'Anonymous',
    authorDates: '14th century',
    century: 14,
    era: 'medieval',
    title: 'Theologia Germanica',
    abbreviation: 'Theol. Germ.',
    minExpectedChars: 150_000,
    sources: [
      // Susanna Winkworth's translation, from the 1893 Golden Treasury
      // printing (first published 1874; reprinted 1901 and 1907). Fetched
      // 2026-11-24: the text prints `CHAPTER I`-`CHAPTER LIV` consecutively,
      // each with its own title paragraph, 0 gaps and 0 duplicates, and ends
      // at the volume's `Indexes` apparatus. The translator's name is printed
      // on the title page; Kingsley's preface and Bunsen's letter are
      // editorial front matter and are not part of the work.
      ccelSectionedText(
        'anonymous/theologia',
        'https://ccel.org/ccel/a/anonymous/theologia/cache/theologia.txt',
        'theologia-germanica',
        'Susanna Winkworth',
      ),
    ],
  },

  // ------------------------------------------------------ Julian of Norwich
  {
    author: 'Julian of Norwich',
    authorDates: '1342-c. 1416 AD',
    century: 14,
    era: 'medieval',
    title: 'Revelations of Divine Love',
    abbreviation: 'Rev. Div. Love',
    minExpectedChars: 250_000,
    sources: [
      // Grace Warrack's 1901 Methuen edition, the earliest modern English
      // edition. Fetched 2026-11-23 from the PGLAF mirror (the main host
      // answers 503): 86 printed `CHAPTER I`-`CHAPTER LXXXVI` headings, all
      // consecutive with no duplicate, ending at `POSTSCRIPT BY A SCRIBE`.
      // Warrack is the editor, not a translator; the catalog records no
      // translator and the rows carry the sentinel.
      gutenbergSectioned(
        52958,
        '52958-0.txt',
        'julian-revelations',
        'Project Gutenberg eBook #52958; edited by Grace Warrack (Methuen, 1901)',
      ),
    ],
  },

  // ------------------------------------------------------- Thomas à Kempis
  {
    author: 'Thomas à Kempis',
    authorDates: 'c. 1380-1471 AD',
    century: 15,
    era: 'medieval',
    title: 'The Imitation of Christ',
    abbreviation: 'Imit.',
    minExpectedChars: 200_000,
    sources: [
      // Gutenberg #1653, the Rev. William Benham translation (Benham
      // 1831-1910). The edition prints four `THE ... BOOK` headings and 114
      // `CHAPTER ...` headings (25 / 12 / 59 / 18), each chapter label
      // followed by its title. Its title page, contents and introductory note
      // are stored as the one chapter-0 row.
      gutenbergCacheSectioned(
        1653,
        'kempis-imitation',
        'Project Gutenberg eBook #1653 (William Benham translation)',
        'William Benham',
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
  {
    author: 'Anselm of Canterbury',
    authorDates: '1033-1109 AD',
    century: 11,
    era: 'medieval',
    title: 'Cur Deus Homo',
    abbreviation: 'CDH',
    alternateTitles: ['Why God Became Man'],
    minExpectedChars: 120_000,
    sources: [
      ccel(
        'anselm/basic_works',
        'CCEL page is a four-work collection (Proslogium, Monologium, Gaunilon appendix, Cur Deus Homo), not Cur Deus Homo alone',
      ),
      ccelText(
        'anselm/basic_works',
        'https://www.ccel.org/ccel/a/anselm/basic_works/cache/basic_works.txt',
        'Four-work collection (590,630 chars), not Cur Deus Homo alone; the Proslogion, Monologium and Gaunilon appendix precede it in the same file',
      ),
      // Sliced from "ANSELM'S CUR DEUS HOMO." to the generated reference
      // index. Fetched 2026-11-22: Preface + Book I (25 chapters) + Book II
      // (22 chapters, its XVIII printed in two parts).
      ccelSectionedText(
        'anselm/basic_works',
        'https://www.ccel.org/ccel/a/anselm/basic_works/cache/basic_works.txt',
        'anselm-cur-deus-homo',
        'Sidney Norton Deane, B.A.',
      ),
    ],
  },

  {
    author: 'Anselm of Canterbury',
    authorDates: '1033-1109 AD',
    century: 11,
    era: 'medieval',
    title: 'Monologium',
    abbreviation: 'Monol.',
    minExpectedChars: 45_000,
    sources: [
      ccel(
        'anselm/basic_works',
        'CCEL page is a four-work collection (Proslogium, Monologium, Gaunilon appendix, Cur Deus Homo), not Monologium alone',
      ),
      ccelText(
        'anselm/basic_works',
        'https://www.ccel.org/ccel/a/anselm/basic_works/cache/basic_works.txt',
        'Four-work collection (590,630 chars), not Monologium alone; the Proslogion precedes it and the Apologetic follows',
      ),
      // Sliced from "ANSELM'S MONOLOGIUM" to "ANSELM'S APOLOGETIC." Fetched
      // 2026-11-22: Preface + 79 chapters, all consecutive.
      ccelSectionedText(
        'anselm/basic_works',
        'https://www.ccel.org/ccel/a/anselm/basic_works/cache/basic_works.txt',
        'anselm-monologium',
        'Sidney Norton Deane, B.A.',
      ),
    ],
  },

  // ----------------------------------------------------------------- Boethius
  {
    author: 'Boethius',
    authorDates: 'c. 480-524 AD',
    century: 6,
    era: 'early-church',
    title: 'The Trinity is One God Not Three Gods',
    abbreviation: 'Trin.',
    // CCEL publishes the Loeb Theological Tractates as one file per treatise;
    // this is the De Trinitate treatise, not the whole collection.
    minExpectedChars: 15_000,
    sources: [
      ccel(
        'boethius/trinity',
        'CCEL page is the treatise "The Trinity is One God Not Three Gods"; the whole-file download carries an editorial introduction and a Latin index, so it is sliced rather than chunked',
      ),
      // The download is one treatise with a long editorial introduction, the
      // work's own dedicatory preface, five chapters and a Latin index.
      ccelSectionedText(
        'boethius/trinity',
        'https://www.ccel.org/ccel/b/boethius/trinity/cache/trinity.txt',
        'boethius-trinity',
        'H. F. Stewart and E. K. Rand',
      ),
    ],
  },

  // ------------------------------------------------------- Apostolic Fathers
  {
    author: 'Clement of Rome',
    authorDates: 'c. 35-99 AD',
    century: 1,
    era: 'early-church',
    title: 'The First Epistle of Clement to the Corinthians',
    abbreviation: '1 Clem.',
    alternateTitles: ['First Epistle of Clement'],
    minExpectedChars: 50_000,
    sources: [
      ccel(
        'schaff/anf01',
        'CCEL page is ANF01, a volume containing the Apostolic Fathers, Justin Martyr and Irenaeus, not the single epistle',
      ),
      ccelText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'Whole ANF01 volume (3,149,312 bytes), not the single epistle; needs a section extractor',
      ),
      // Sliced from the epistle's own heading to the Mathetes half-title.
      // Fetched 2026-11-22: chapters I-LIX, all consecutive.
      ccelSectionedText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'anf01-clement',
        'Rev. Alexander Roberts, D.D. and Rev. James Donaldson, LL.D.',
      ),
    ],
  },
  {
    author: 'Barnabas',
    authorDates: '1st century AD',
    century: 1,
    era: 'early-church',
    title: 'The Epistle of Barnabas',
    abbreviation: 'Barn.',
    minExpectedChars: 25_000,
    sources: [
      ccel(
        'schaff/anf01',
        'CCEL page is ANF01, a volume containing the Apostolic Fathers, Justin Martyr and Irenaeus, not the single epistle',
      ),
      ccelText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'Whole ANF01 volume (3,149,312 bytes), not the single epistle; needs a section extractor',
      ),
      // Sliced from "The Epistle of Barnabas" to the Papias half-title.
      // Fetched 2026-11-22: 21 chapters, all consecutive.
      ccelSectionedText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'anf01-barnabas',
        'Rev. Alexander Roberts, D.D. and Rev. James Donaldson, LL.D.',
      ),
    ],
  },

  {
    author: 'Mathetes',
    authorDates: 'c. 130 AD',
    century: 2,
    era: 'early-church',
    title: 'The Epistle of Mathetes to Diognetus',
    abbreviation: 'Diogn.',
    minExpectedChars: 15_000,
    sources: [
      ccel(
        'schaff/anf01',
        'CCEL page is ANF01, a volume containing the Apostolic Fathers, Justin Martyr and Irenaeus, not the single epistle',
      ),
      ccelText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'Whole ANF01 volume (3,149,312 bytes), not the single epistle; needs a section extractor',
      ),
      // Sliced from the epistle's heading to the Polycarp half-title.
      // Fetched 2026-11-22: 12 chapters, all consecutive.
      ccelSectionedText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'anf01-diognetus',
        'Rev. Alexander Roberts, D.D. and Rev. James Donaldson, LL.D.',
      ),
    ],
  },

  // ----------------------------------------------------------- Justin Martyr
  {
    author: 'Justin Martyr',
    authorDates: 'c. 100-165 AD',
    century: 2,
    era: 'early-church',
    title: 'The First Apology',
    abbreviation: '1 Apol.',
    minExpectedChars: 120_000,
    sources: [
      ccel(
        'schaff/anf01',
        'CCEL page is ANF01, a volume containing the Apostolic Fathers, Justin Martyr and Irenaeus, not the single apology',
      ),
      ccelText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'Whole ANF01 volume (3,149,312 bytes), not the single apology; needs a section extractor',
      ),
      // Sliced from "The First Apology of Justin" to the Second Apology
      // half-title. Fetched 2026-11-22: chapters I-LXVIII, all consecutive.
      ccelSectionedText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'anf01-justin-first-apology',
        'Rev. Marcus Dods, M.A.',
      ),
    ],
  },
  {
    author: 'Justin Martyr',
    authorDates: 'c. 100-165 AD',
    century: 2,
    era: 'early-church',
    title: 'The Second Apology',
    abbreviation: '2 Apol.',
    // The 15 chapters measure 27,988 chars in the volume; the count gate, not
    // this floor, is what refuses a partial extraction.
    minExpectedChars: 25_000,
    sources: [
      ccel(
        'schaff/anf01',
        'CCEL page is ANF01, a volume containing the Apostolic Fathers, Justin Martyr and Irenaeus, not the single apology',
      ),
      ccelText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'Whole ANF01 volume (3,149,312 bytes), not the single apology; needs a section extractor',
      ),
      // Sliced from the Second Apology's own heading to the Dialogue heading.
      // Fetched 2026-11-22: chapters I-XV, all consecutive.
      ccelSectionedText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'anf01-justin-second-apology',
        'Rev. Marcus Dods, M.A.',
      ),
    ],
  },
  {
    author: 'Justin Martyr',
    authorDates: 'c. 100-165 AD',
    century: 2,
    era: 'early-church',
    title: 'Dialogue with Trypho',
    abbreviation: 'Dial.',
    alternateTitles: ['Dialogue with Trypho, a Jew'],
    minExpectedChars: 400_000,
    sources: [
      ccel(
        'schaff/anf01',
        'CCEL page is ANF01, a volume containing the Apostolic Fathers, Justin Martyr and Irenaeus, not the single dialogue',
      ),
      ccelText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'Whole ANF01 volume (3,149,312 bytes), not the single dialogue; needs a section extractor',
      ),
      // Sliced from the Dialogue's heading to "The Discourse to the Greeks".
      // Fetched 2026-11-22: chapters I-CXLII, all consecutive (one heading
      // prints a single hyphen and is still counted).
      ccelSectionedText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'anf01-justin-dialogue',
        'Rev. Marcus Dods, M.A.',
      ),
    ],
  },

  // --------------------------------------------------------------- Irenaeus
  {
    author: 'Irenaeus of Lyons',
    authorDates: 'c. 130-202 AD',
    century: 2,
    era: 'early-church',
    title: 'Against Heresies',
    abbreviation: 'Adv. Haer.',
    alternateTitles: ['Against Heresies: Book I'],
    minExpectedChars: 800_000,
    sources: [
      ccel(
        'schaff/anf01',
        'CCEL page is ANF01, a volume containing the Apostolic Fathers, Justin Martyr and Irenaeus, not the single work',
      ),
      ccelText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'Whole ANF01 volume (3,149,312 bytes), not the single work; needs a section extractor',
      ),
      // Sliced into the volume's five book headings, ending at the "Fragments
      // from the Lost Writings" half-title. Fetched 2026-11-22: 31 + 35 + 25 +
      // 41 + 36 chapters, each book preceded by its own "Preface.".
      ccelSectionedText(
        'schaff/anf01',
        'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
        'anf01-irenaeus',
        'Rev. Alexander Roberts, D.D. and Rev. W. H. Rambaut, A.B.',
      ),
    ],
  },

  // ------------------------------------------------ Pseudo-Dionysius (CCEL)
  {
    // The corpus was printed as the work of Dionysius the Areopagite, Paul's
    // convert at Athens; the author is unknown and sixth-century, so the
    // catalog names the traditional ascription with `Pseudo-` and dates it
    // honestly. The volume's own front matter says `DIONYSIUS THE AREOPAGITE`
    // and that is what the slice's author evidence reads.
    author: 'Pseudo-Dionysius the Areopagite',
    authorDates: 'c. 500 AD',
    century: 6,
    era: 'early-church',
    title: 'The Heavenly Hierarchy',
    abbreviation: 'Hier. Cael.',
    alternateTitles: ['The Celestial Hierarchy'],
    minExpectedChars: 70_000,
    sources: [
      // Part II of the 1897/1899 Parker volume, sliced from the work's own
      // `HEAVENLY HIERARCHY.` half-title to the next work's half-title.
      // Fetched 2026-11-24 (664,383 bytes): `CAPUT I.`-`CAPUT XV.`, all
      // consecutive, 20 decorative rule lines inside the slice, and the slice's
      // non-whitespace characters (excluding those rules) equal the stored
      // characters exactly. Parker's own opening reads "whilst going forth
      // lovingly" here, where CCEL's unattributed standalone `celestial` text
      // reads "while going forth with love in various ways" — that file is a
      // different translation and is never a source for this work.
      ccelSectionedText(
        'dionysius/works',
        'https://www.ccel.org/ccel/dionysius/works/cache/works.txt',
        'dionysius-heavenly-hierarchy',
        'Rev. John Parker, M.A.',
      ),
    ],
  },
  {
    author: 'Pseudo-Dionysius the Areopagite',
    authorDates: 'c. 500 AD',
    century: 6,
    era: 'early-church',
    title: 'The Ecclesiastical Hierarchy',
    abbreviation: 'Hier. Eccl.',
    minExpectedChars: 100_000,
    sources: [
      // The same download, after the Heavenly Hierarchy: `ECCLESIASTICAL
      // HIERARCHY.` then `CAPUT I.`-`CAPUT VII.`, closing at the volume's
      // `APPENDIX.` (the lists of bishops and the editor's apparatus). Fetched
      // 2026-11-24: 7 CAPUT headings, 12 decorative rules inside the slice,
      // and non-whitespace characters (excluding rules) equal to the stored
      // characters exactly.
      ccelSectionedText(
        'dionysius/works',
        'https://www.ccel.org/ccel/dionysius/works/cache/works.txt',
        'dionysius-ecclesiastical-hierarchy',
        'Rev. John Parker, M.A.',
      ),
    ],
  },

  // ------------------------- Cassian, Lactantius, Athenagoras, Cyril (CCEL)
  // Four patristic volumes, five works, imported 2026-11-25. Each is a slice of
  // a volume that prints several authors; the extractors and their measured
  // boundaries are recorded in docs/audits/2026-11-25-patristic-volume-slices.md.
  {
    author: 'John Cassian',
    authorDates: 'c. 360-435 AD',
    century: 5,
    era: 'early-church',
    title: 'The Institutes',
    abbreviation: 'Inst.',
    alternateTitles: [
      'The Twelve Books of John Cassian on the Institutes of the Coenobia, and the Remedies for the Eight Principal Faults',
      'The Institutes of the Coenobia',
    ],
    minExpectedChars: 420_000,
    sources: [
      // NPNF2-11 holds Sulpitius Severus, Vincent of Lerins, Cassian's
      // Institutes, the Conferences and the Seven Books against Nestorius.
      // The slice runs from the Institutes' own title page (`The Twelve Books
      // of John Cassian`) to the Conferences' title line. Fetched 2026-11-24:
      // Books I-XII print 11/18/12/43/41/0/31/22/13/25/19/33 chapters; Book VI
      // is the translator's note that the book is omitted, stored as its own
      // opening row. The volume's own title page says "The Works of John
      // Cassian. Translated ... by / Rev. Edgar C. S. Gibson, M.A., / Principal
      // of the Theological College, Wells, Somerset."
      ccelSectionedText(
        'schaff/npnf211',
        'https://www.ccel.org/ccel/s/schaff/npnf211/cache/npnf211.txt',
        'npnf211-cassian-institutes',
        'Rev. Edgar C. S. Gibson, M.A.',
      ),
    ],
  },
  {
    author: 'John Cassian',
    authorDates: 'c. 360-435 AD',
    century: 5,
    era: 'early-church',
    title: 'The Conferences',
    abbreviation: 'Coll.',
    alternateTitles: ['The Conferences of John Cassian', 'Conferences'],
    minExpectedChars: 1_150_000,
    sources: [
      // The same NPNF2-11 download, after the Institutes. Three printed Parts:
      // Conferences I-X, XI-XVII, XVIII-XXIV. Conferences XII and XXII are not
      // translated in this edition ("Not translated." / "This Conference is
      // omitted.") and are stored as rows with those sentences, so the printed
      // numbering I-XXIV stays complete. The slice ends at the next work's
      // half-title, `THE SEVEN BOOKS OF JOHN CASSIAN`; its Preface (which the
      // volume prints before that title) is not part of this work and is
      // excluded by construction.
      ccelSectionedText(
        'schaff/npnf211',
        'https://www.ccel.org/ccel/s/schaff/npnf211/cache/npnf211.txt',
        'npnf211-cassian-conferences',
        'Rev. Edgar C. S. Gibson, M.A.',
      ),
    ],
  },
  {
    author: 'Lactantius',
    authorDates: 'c. 250-c. 325 AD',
    century: 4,
    era: 'early-church',
    title: 'The Divine Institutes',
    abbreviation: 'Inst. Div.',
    alternateTitles: ['Divine Institutes', 'The Divine Institutes of Lactantius'],
    minExpectedChars: 1_130_000,
    sources: [
      // ANF07 prints Lactantius first, under the bracket "[translated by the
      // rev. william fletcher, d.d.]" (line 123 of the download). The slice
      // begins at the work's own half-title `the divine institutes` and ends at
      // the next work's title, `The Epitome of the Divine Institutes.`. Fetched
      // 2026-11-24: Books I-VII print 23/20/30/30/24/25/27 chapters; the
      // chapter headings vary in case ("Chap. i.--", "Chapter IV.--",
      // "CHAP. XVI.--") and the extractor accepts every printed shape.
      ccelSectionedText(
        'schaff/anf07',
        'https://www.ccel.org/ccel/s/schaff/anf07/cache/anf07.txt',
        'anf07-lactantius',
        'Rev. William Fletcher, D.D.',
      ),
    ],
  },
  {
    author: 'Pseudo-Clement of Rome',
    authorDates: '4th century AD',
    century: 4,
    era: 'early-church',
    title: 'The Apostolic Constitutions',
    abbreviation: 'Apost. Const.',
    alternateTitles: ['Constitutions of the Holy Apostles', 'Apostolic Constitutions'],
    minExpectedChars: 550_000,
    sources: [
      // ANF07 prints the Constitutions between the Teaching apparatus and the
      // separate Ecclesiastical Canons. The Edinburgh title page subjoined "by
      // Clement, bishop and citizen of Rome" (footnote [2537], line 37117 of the
      // download), and that is the only authorship the volume states; the
      // compiler is unknown and fourth-century, so the catalog names the
      // ascription with `Pseudo-`, as it does for Pseudo-Dionysius.
      //
      // The volume brackets the editor, `[Edited, with Notes, by James
      // Donaldson, D.D.]` (line 36371), and Donaldson's Introductory Notice says
      // plainly: "Whiston devoted the second volume of his Primitive
      // Christianity to the Constitutions and Canons ... It is his translation
      // which we have republished, with considerable alterations." (lines
      // 36582-36585). No translator's bracket of the Lactantius kind is printed
      // for this work, so the translator is recorded as Whiston revised by
      // Donaldson, not as Fletcher.
      //
      // The slice begins at the work's own body title, `constitutions of the
      // holy apostles. [2537]` (line 36648), the first line after the Notice;
      // it ends at the Canons' own title (line 47666). Fetched 2026-11-25:
      // Books I-VIII print 3/8/2/2/3/6/5/5 `Sec.` divisions.
      ccelSectionedText(
        'schaff/anf07',
        'https://www.ccel.org/ccel/s/schaff/anf07/cache/anf07.txt',
        'anf07-constitutions',
        'William Whiston (revised by James Donaldson, D.D.)',
      ),
    ],
  },
  {
    author: 'Athenagoras of Athens',
    authorDates: 'c. 133-c. 190 AD',
    century: 2,
    era: 'early-church',
    title: 'A Plea for the Christians',
    abbreviation: 'Leg.',
    alternateTitles: ['Plea for the Christians', 'Legatio pro Christianis'],
    minExpectedChars: 100_000,
    sources: [
      // ANF02 holds Hermas, Tatian, Theophilus, Athenagoras and Clement of
      // Alexandria. The Plea's title line carries a footnote mark (`A Plea
      // [698] For the Christians`) and is stored verbatim as the opening
      // heading; Chapters I-XXXVII follow, and the slice ends at the breadcrumb
      // that opens the next work (*On the Resurrection*). The volume's bracket
      // reads "[Translated by the Rev. B. P. Pratten.]" (line 11194).
      ccelSectionedText(
        'schaff/anf02',
        'https://www.ccel.org/ccel/s/schaff/anf02/cache/anf02.txt',
        'anf02-athenagoras',
        'Rev. B. P. Pratten.',
      ),
    ],
  },
  {
    author: 'Cyril of Jerusalem',
    authorDates: 'c. 313-386 AD',
    century: 4,
    era: 'early-church',
    title: 'The Catechetical Lectures',
    abbreviation: 'Cat.',
    alternateTitles: [
      'The Catechetical Lectures of S. Cyril, Archbishop of Jerusalem',
      'Catechetical Lectures',
    ],
    minExpectedChars: 860_000,
    sources: [
      // NPNF2-07 prints Cyril's Procatechesis and Lectures I-XXIII, then
      // Gregory Nazianzen's Select Orations. The slice begins at Cyril's own
      // display title (`The / Catechetical Lectures / of / S. Cyril, /
      // Archbishop of Jerusalem.`) and ends at the next work's half-title,
      // `Select Orations`. Lecture I is headed `FIRST CATECHETICAL LECTURE` in
      // words; Lectures II-XXIII print `Lecture N.`. The volume's title page
      // reads "with a revised translation, introduction, notes, and indices,
      // by / Edwin Hamilton Gifford, D.D."
      ccelSectionedText(
        'schaff/npnf207',
        'https://www.ccel.org/ccel/s/schaff/npnf207/cache/npnf207.txt',
        'npnf207-cyril',
        'Edwin Hamilton Gifford, D.D.',
      ),
    ],
  },
  // ------------------------------------------- Sulpitius Severus (NPNF2-11)
  // The volume opens with the *Works of Sulpitius Severus* under its own part
  // title page: "Translated, / with preface, and notes, / by / Rev. Alexander
  // Roberts, D.D., / Professor of Humanity, University of St. Andrews,
  // Scotland." (lines 60-70 of the download). That page is the volume's
  // statement of the Severus translator, and it is not Gibson's Cassian page.
  {
    author: 'Sulpitius Severus',
    authorDates: 'c. 363-c. 420 AD',
    century: 5,
    era: 'early-church',
    title: 'The Life of St. Martin',
    abbreviation: 'Vit. Mart.',
    alternateTitles: ['Life of St. Martin', 'On the Life of St. Martin'],
    minExpectedChars: 75_000,
    sources: [
      // The Life is printed with `Preface to Desiderius.` and then 27 numbered
      // chapters, each followed by its own title line -- not, as an earlier
      // research note recorded, without chapter headings. The slice begins at
      // the work's own title line (`On the Life of St. Martin.`, line 212) and
      // ends at the next work's title (`The Letters of Sulpitius Severus.`,
      // line 1621).
      ccelSectionedText(
        'schaff/npnf211',
        'https://www.ccel.org/ccel/s/schaff/npnf211/cache/npnf211.txt',
        'npnf211-severus-life',
        'Rev. Alexander Roberts, D.D.',
      ),
    ],
  },
  {
    author: 'Sulpitius Severus',
    authorDates: 'c. 363-c. 420 AD',
    century: 5,
    era: 'early-church',
    title: 'Dialogues of Sulpitius Severus',
    abbreviation: 'Dial.',
    alternateTitles: ['The Dialogues of Sulpitius Severus'],
    minExpectedChars: 140_000,
    sources: [
      // The same NPNF2-11 download. Three printed `Dialogue I.`-`Dialogue III.`
      // divisions with 27/14/18 chapters, each Dialogue restarting at Chapter I
      // and carrying its own subtitle. The slice ends at the separate *Doubtful
      // Letters of Sulpitius Severus* (line 4901), which the volume prints next.
      ccelSectionedText(
        'schaff/npnf211',
        'https://www.ccel.org/ccel/s/schaff/npnf211/cache/npnf211.txt',
        'npnf211-severus-dialogues',
        'Rev. Alexander Roberts, D.D.',
      ),
    ],
  },

  // ------------------------------------------- Early-modern demonology (2026-11-25)
  {
    author: 'King James VI and I',
    authorDates: '1566-1625 AD',
    century: 16,
    era: 'reformation',
    title: 'Daemonologie',
    abbreviation: 'Daem.',
    alternateTitles: ['Daemonologie, in Forme of a Dialogie'],
    minExpectedChars: 100_000,
    sources: [
      // Gutenberg #25929 is the clean transcription the programme needs: the
      // 1924 Bodley Head facsimile scan (`kingjamesfirstdm00jame`) measures only
      // 66.4% dictionary coverage and fails the heading gate. The ebook's text
      // is the 1597 Robert Waldegrave printing: author's preface, three books
      // and 20 chapters, ending at `FINIS.` before the separate *Newes from
      // Scotland*. The cache path is the one the PGLAF mirror serves for this
      // ebook (measured 2026-11-25).
      gutenbergCacheSectioned(
        25929,
        'pg25929-daemonologie',
        'Project Gutenberg eBook #25929 (transcription of the 1597 Robert Waldegrave printing)',
      ),
    ],
  },
  {
    author: 'Cotton Mather',
    authorDates: '1663-1728 AD',
    century: 17,
    era: 'modern',
    title: 'The Wonders of the Invisible World',
    abbreviation: 'Wond.',
    minExpectedChars: 280_000,
    sources: [
      // Gutenberg #28513 reprints the 1693 London edition inside the 1862 John
      // Russell Smith volume, which also carries Increase Mather's *A Farther
      // Account*. The extractor stops at Increase's title, so only Cotton's
      // work is stored: title page, Author's Defence, Enchantments Encountered,
      // the discourse, the hortatory address, the apparition narrative, the
      // Hale trial, five Salem trials, four Curiosities and The Devil Discovered.
      gutenbergCacheSectioned(
        28513,
        'pg28513-wonders',
        'Project Gutenberg eBook #28513 (1862 John Russell Smith reprint of the 1693 London edition)',
      ),
    ],
  },
  {
    author: 'Heinrich Kramer',
    authorDates: 'c. 1430-1505 AD',
    century: 15,
    era: 'medieval',
    title: 'Malleus Maleficarum',
    abbreviation: 'Mall.',
    alternateTitles: ['The Malleus Maleficarum'],
    minExpectedChars: 1_000_000,
    sources: [
      // The John Rodker 1928 edition, translated by Montague Summers. Summers
      // died in 1948, so the translation is public domain (Australia: 70 years
      // after the translator's death, expired 2019; United States: published
      // 1928, expired 2024). No clean transcription exists; the archive OCR
      // measures 84.87% dictionary coverage (tokens of >=3 ASCII letters,
      // case-folded) and prints all 55 uppercase QUESTION headings in three
      // consecutive runs (18 + 2 + 35).
      archiveSectioned(
        'b3136245x',
        'ia-b3136245x-malleus',
        'Internet Archive: b3136245x (John Rodker, 1928; translated by Montague Summers)',
        'Rev. Montague Summers',
      ),
    ],
  },

  // ----------------------------------------------------------------- Cyprian
  {
    author: 'Cyprian of Carthage',
    authorDates: 'c. 200-258 AD',
    century: 3,
    era: 'early-church',
    title: 'The Epistles of Cyprian',
    abbreviation: 'Cyp. Ep.',
    minExpectedChars: 500_000,
    sources: [
      // ANF05 (Roberts-Donaldson) prints the 82 letters before the Treatises.
      // Fetched 2026-11-23: `The Epistles of Cyprian.` then `Epistle I.` through
      // `Epistle LXXXII.`, each with its own printed title and `Argument.--`;
      // the volume's ThML breadcrumb for the next work is navigation, not text.
      ccelSectionedText(
        'schaff/anf05',
        'https://www.ccel.org/ccel/s/schaff/anf05/cache/anf05.txt',
        'anf05-cyprian-epistles',
        'Rev. Ernest Wallis, Ph.D.',
      ),
    ],
  },
  {
    author: 'Cyprian of Carthage',
    authorDates: 'c. 200-258 AD',
    century: 3,
    era: 'early-church',
    title: 'The Treatises of Cyprian',
    abbreviation: 'Cyp. Treat.',
    minExpectedChars: 450_000,
    sources: [
      // The same ANF05 download, after the Epistles: `The Treatises of Cyprian.`
      // then `Treatise I.` through `Treatise XII.`, closing before `Elucidations.`
      // (the volume's editorial apparatus, not part of the work).
      ccelSectionedText(
        'schaff/anf05',
        'https://www.ccel.org/ccel/s/schaff/anf05/cache/anf05.txt',
        'anf05-cyprian-treatises',
        'Rev. Ernest Wallis, Ph.D.',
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
    minExpectedChars: 800_000,
    sources: [
      gutenberg(37799, 'Gutenberg #37799 was also mapped to three other works; a verified edition URL is required'),
      // CCEL "Religious Affections". Fetched 2026-11-23: the title page
      // (`A TREATISE` / `CONCERNING` / `RELIGIOUS AFFECTIONS.` / `IN THREE
      // PARTS.` / `BY` / `JONATHAN EDWARDS`), `INTRODUCTION.`, the three
      // `PART` headings, the twelve rule-separated signs in Part II and the
      // twelve in Part III, and the auto-generated `Indexes` end boundary are
      // all intact. Part I prints no chapter subdivision, so it is stored with
      // the title page and Introduction in Book 1's chapter-0 row.
      ccelSectionedText(
        'edwards/affections',
        'https://www.ccel.org/ccel/e/edwards/affections/cache/affections.txt',
        'edwards-affections',
      ),
    ],
  },
  {
    author: 'Jonathan Edwards',
    authorDates: '1703-1758 AD',
    century: 18,
    era: 'modern',
    title: 'Freedom of the Will',
    abbreviation: 'Will',
    minExpectedChars: 400_000,
    sources: [
      gutenberg(37799, 'Gutenberg #37799 was also mapped to three other works; a verified edition URL is required'),
      ccel(
        'edwards/will',
        'CCEL page is the whole work, but the flat download chunks at 20,000 characters and would cut through the Part/Section headings',
      ),
      ccelText(
        'e/edwards/will',
        'https://www.ccel.org/ccel/edwards/will/cache/will.txt',
        'Whole work (608,746 chars) in one file; chunking would cut through the printed Part/Section hierarchy',
      ),
      // Fetched 2026-11-23: four `PART` headings and 5/13/7/7 `Section`
      // ordinals (32 sections), each part restarting at `Section I.`, closing
      // at the generated `Indexes`.
      ccelSectionedText(
        'edwards/will',
        'https://www.ccel.org/ccel/edwards/will/cache/will.txt',
        'edwards-freedom',
      ),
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
    minExpectedChars: 100_000,
    sources: [
      gutenberg(18805, 'Gutenberg #18805 is Athanasius, On the Incarnation, not Tertullian; do not use it'),
      ccel(
        'schaff/anf03',
        'CCEL page is ANF03, the whole Tertullian volume (Apologetic, Anti-Marcion, Ethical), not the single apology',
      ),
      ccelText(
        'schaff/anf03',
        'https://www.ccel.org/ccel/s/schaff/anf03/cache/anf03.txt',
        'Whole ANF03 volume (4,427,171 bytes); needs a section extractor',
      ),
      // Sliced from `The Apology.` to the volume's `Elucidations.` Fetched
      // 2026-11-23: chapters I-L, all consecutive, each heading followed
      // immediately by its body.
      ccelSectionedText(
        'schaff/anf03',
        'https://www.ccel.org/ccel/s/schaff/anf03/cache/anf03.txt',
        'tertullian-apology',
        'Rev. S. Thelwall',
      ),
    ],
  },
  {
    author: 'John Owen',
    authorDates: '1616-1683 AD',
    century: 17,
    era: 'modern',
    title: 'The Death of Death in the Death of Christ',
    abbreviation: 'Death',
    minExpectedChars: 600_000,
    sources: [
      archive('https://archive.org/details/deathofdeathinde00owen'),
      // CCEL's plain-text download of the Banner of Truth 1967 edition
      // (2,859,192 chars). Fetched 2026-11-23: the Latin/English title page,
      // `In four parts.`, the four centred `Book I.`-`Book IV.` headings,
      // the 31 flush-left chapter headings (8 / 5 / 11 / 7, restarting at
      // `Chapter I.` in each book), and the auto-generated `Indexes` boundary
      // are all intact. The printed `Analysis.` summarises chapters with
      // run-in `Chapter I. treats…` text, so only an exact heading line is a
      // chapter.
      ccelSectionedText(
        'owen/deathofdeath',
        'https://www.ccel.org/ccel/owen/deathofdeath/cache/deathofdeath.txt',
        'owen-death-of-death',
      ),
    ],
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
    sources: [
      // ANF04 (Schaff, 1885) prints Origen's *De Principiis* from Rufinus'
      // Latin: Preface, Book I (8 chapters), Book II (11), Book III (6) and
      // Book IV (1). The volume also prints a second, literal translation
      // "from the Greek" of Book III ch. I and Book IV ch. I; those two
      // repeated chapters are skipped so the work is one recension, not a
      // doublet. The volume's own bracket names the translator:
      // "[Translated by the Rev. Frederick Crombie, D.D.]". End boundary:
      // "Origen Against Celsus.".
      ccelSectionedText(
        'schaff/anf04',
        'https://www.ccel.org/ccel/s/schaff/anf04/cache/anf04.txt',
        'anf04-first-principles',
        'Rev. Frederick Crombie',
      ),
      archive('https://archive.org/details/onfirstprinciples00orig'),
      // Project Gutenberg #70561 (The Writings of Origen, Vol. I, 1869) prints
      // the whole work, but Books III and IV are set as parallel columns of
      // Rufinus' Latin and the Greek fragments: the e-book linearises them as
      // repeated `CHAPTER I.` headings with `TRANSLATED FROM LATIN OF RUFINUS.`
      // / `TRANSLATION FROM THE GREEK.` / `FROM THE LATIN.` rubrics between
      // them. Neither the chapter ordinals nor a book-level row can be gated on
      // that run without merging or choosing a stream editorially, so the
      // extractor refuses it (measured 2026-11-23).
      gutenberg(
        70561,
        'The Gutenberg volume interleaves the Latin and Greek versions of Books III-IV (repeated CHAPTER I headings and FROM THE LATIN/FROM THE GREEK rubrics), so no contiguous chapter run can be extracted without editorial merging; the flat ebook path stores no book/chapter structure',
      ),
    ],
  },
  {
    author: 'Origen',
    authorDates: 'c. 185-254 AD',
    century: 3,
    era: 'early-church',
    title: 'Against Celsus',
    abbreviation: 'Cels.',
    // The two Gutenberg volumes are the same work: Volume I prints Origen's
    // Preface and Book I (71 printed chapters), Volume II prints Books II-VIII
    // (79, 81, 99, 65, 81, 70 and 76 chapters). Neither reprints the other, so
    // `combineSources` reads both and fails the work if either cannot be read.
    // The translation is Crombie's for Books I-VI and Cairns's for VII-VIII,
    // as the title page of Volume II states ("Books VII. and VIII. have been
    // translated by the late W. H. CAIRNS ... and the rest by PROFESSOR
    // CROMBIE"). The Gutenberg header names the collection, not this work, so
    // both sources take their title identity from the extracted slice while
    // the header's `Author: Origen` is still required.
    combineSources: true,
    minExpectedChars: 150_000,
    sources: [
      gutenbergCacheSectioned(
        70561,
        'origen-against-celsus',
        'Project Gutenberg eBook #70561 (The Writings of Origen, Vol. I; T. & T. Clark, 1869)',
        'Frederick Crombie (Books I-VI); W. H. Cairns (Books VII-VIII)',
        { identityFromSlice: true },
      ),
      gutenbergCacheSectioned(
        70693,
        'origen-against-celsus-vol2',
        'Project Gutenberg eBook #70693 (The Writings of Origen, Vol. II; T. & T. Clark, 1872)',
        'Frederick Crombie (Books I-VI); W. H. Cairns (Books VII-VIII)',
        { identityFromSlice: true },
      ),
    ],
  },

  // ------------------------------------------------------- John Henry Newman
  //
  // Newman (1801-1890) is absent from CCEL in any usable form: its four titles
  // are an images-only scan (Apologia), a modern Notre Dame Press reprint
  // (Callista), a poem (Gerontius) and a multi-author collection (Tracts).
  // Project Gutenberg has clean public-domain transcriptions, all fetched from
  // the PGLAF mirror because the main host 503s automated requests.
  //
  // Every entry below is a whole Gutenberg ebook sliced at the work's own
  // headings. The extracts are Newman's English originals: no translator, no
  // modern critical apparatus. See docs/audits/2026-11-22-newman.md.
  {
    author: 'John Henry Newman',
    authorDates: '1801-1890 AD',
    century: 19,
    era: 'modern',
    title: 'Apologia pro Vita Sua',
    abbreviation: 'Apol.',
    minExpectedChars: 700_000,
    sources: [
      gutenbergSectioned(
        19690,
        '19690-8.txt',
        'newman-apologia',
        "Project Gutenberg eBook #19690 (J. M. Dent & Sons / E. P. Dutton, Everyman's Library; Newman's text; Wm. Barry's introduction not imported)",
      ),
    ],
  },
  {
    author: 'John Henry Newman',
    authorDates: '1801-1890 AD',
    century: 19,
    era: 'modern',
    title: 'An Essay on the Development of Christian Doctrine',
    abbreviation: 'Dev.',
    minExpectedChars: 700_000,
    sources: [
      gutenbergSectioned(
        35110,
        '35110-0.txt',
        'newman-development',
        'Project Gutenberg eBook #35110 (Newman\'s sixth edition, 1878; the title page names a University of Notre Dame Press reprint but the file contains no modern editorial matter)',
      ),
    ],
  },
  {
    author: 'John Henry Newman',
    authorDates: '1801-1890 AD',
    century: 19,
    era: 'modern',
    title: 'The Idea of a University',
    abbreviation: 'Idea',
    minExpectedChars: 800_000,
    sources: [
      gutenbergSectioned(
        24526,
        '24526-0.txt',
        'newman-idea-university',
        'Project Gutenberg eBook #24526 (undated transcription; no publisher, year or editorial matter stated)',
      ),
    ],
  },
  {
    author: 'John Henry Newman',
    authorDates: '1801-1890 AD',
    century: 19,
    era: 'modern',
    title: 'An Essay in Aid of a Grammar of Assent',
    abbreviation: 'Gram.',
    minExpectedChars: 700_000,
    sources: [
      gutenbergSectioned(
        34022,
        '34022-0.txt',
        'newman-grammar-assent',
        'Project Gutenberg eBook #34022 (Burns, Oates & Co., 1874)',
      ),
    ],
  },
  {
    author: 'John Henry Newman',
    authorDates: '1801-1890 AD',
    century: 19,
    era: 'modern',
    title: 'Parochial and Plain Sermons, Vol. VII',
    abbreviation: 'P&PS VII',
    minExpectedChars: 300_000,
    sources: [
      gutenbergSectioned(
        24256,
        '24256.txt',
        'newman-sermons-vii',
        'Project Gutenberg eBook #24256 (Longmans, Green & Co., 1891, New Edition, Vol. VII)',
      ),
    ],
  },
  {
    author: 'John Henry Newman',
    authorDates: '1801-1890 AD',
    century: 19,
    era: 'modern',
    title: 'Parochial and Plain Sermons, Vol. VIII',
    abbreviation: 'P&PS VIII',
    minExpectedChars: 300_000,
    sources: [
      gutenbergSectioned(
        24284,
        '24284.txt',
        'newman-sermons-viii',
        'Project Gutenberg eBook #24284 (Longmans, Green & Co., 1891, New Edition, Vol. VIII)',
      ),
    ],
  },

  // ---------------------------------------------------------------- Pascal
  {
    author: 'Blaise Pascal',
    authorDates: '1623-1662 AD',
    century: 17,
    era: 'modern',
    title: 'Pensées',
    abbreviation: 'Pensées',
    minExpectedChars: 300_000,
    sources: [
      // Project Gutenberg #18269. The ebook states "Published 1958 by E. P.
      // Dutton & Co., Inc." but does NOT print a translator's name anywhere in
      // its front matter, so no translator is recorded: the reader must say
      // "not stated in source", not repeat a name the edition withholds. The
      // printed structure is 14 `SECTION` headings and 923 thoughts numbered
      // 1–923 (measured 2026-11-23), which the extractor gates.
      gutenbergSectioned(
        18269,
        '18269-0.txt',
        'pascal-pensees',
        'Project Gutenberg eBook #18269 (E. P. Dutton & Co. paperback edition, 1958)',
      ),
    ],
  },

  // ------------------------------------------------ Taylor, Law, and Wesley
  {
    author: 'Jeremy Taylor',
    authorDates: '1613-1667 AD',
    century: 17,
    era: 'modern',
    title: 'Holy Living',
    abbreviation: 'Holy Living',
    minExpectedChars: 300_000,
    sources: [
      // CCEL "Holy Living" (The Rule and Exercises of Holy Living). Fetched
      // 2026-11-23: four `CHAPTER` headings and 23 Roman `SECTION` headings
      // (3, 6, 4 and 10 per chapter), ending at the auto-generated `Indexes`.
      // Written in English, so the edition names no translator.
      ccelSectionedText(
        'taylor/holy_living',
        'https://www.ccel.org/ccel/taylor/holy_living/cache/holy_living.txt',
        'taylor-holy-living',
      ),
    ],
  },
  {
    author: 'William Law',
    authorDates: '1686-1761 AD',
    century: 18,
    era: 'modern',
    title: 'A Serious Call to a Devout and Holy Life',
    abbreviation: 'Serious Call',
    minExpectedChars: 300_000,
    sources: [
      // CCEL "A Serious Call to a Devout and Holy Life". Fetched 2026-11-23:
      // the 1729 first edition's title page and 24 `CHAPTER` headings
      // (I–XXIV), ending at the auto-generated `Indexes`. Original English.
      ccelSectionedText(
        'law/serious_call',
        'https://www.ccel.org/ccel/law/serious_call/cache/serious_call.txt',
        'law-serious-call',
      ),
    ],
  },
  {
    author: 'John Wesley',
    authorDates: '1703-1791 AD',
    century: 18,
    era: 'modern',
    title: 'Sermons on Several Occasions',
    abbreviation: 'Sermons',
    minExpectedChars: 1_500_000,
    sources: [
      // CCEL "Sermons on Several Occasions". Fetched 2026-11-23: five printed
      // series (`First Series` … `Fifth Series`) holding 141 consecutive
      // numbered sermons (53, 55, 18, 7 and 8 per series), ending at the
      // auto-generated `Indexes`. Original English.
      ccelSectionedText(
        'wesley/sermons',
        'https://www.ccel.org/ccel/wesley/sermons/cache/sermons.txt',
        'wesley-sermons',
      ),
    ],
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
      if (source.kind === 'internet-archive' && !source.sections) {
        const reason = 'Internet Archive extraction is not implemented without a named section extractor'
        issues.push({ level: 'warning', workId, message: `${source.url}: ${reason}` })
        reasons.push(reason)
        continue
      }
      if (!source.url || !source.edition) {
        issues.push({ level: 'error', workId, message: `${source.kind} source is missing url or edition` })
        reasons.push('source is missing url or edition')
        continue
      }

      // A URL may be shared by several works only when each claim slices a
      // DIFFERENT work out of that volume with its own named extractor. The
      // whole-volume claim ("whole") is still single-owner, and two works can
      // never share the same extractor: that would duplicate one slice.
      const normalizedUrl = source.url.replace(/\/+$/, '').toLowerCase()
      const sourceKey = `${normalizedUrl}::${source.sections?.extractor ?? 'whole'}`
      const owner = usedUrls.get(sourceKey)
      if (owner && owner !== workId) {
        const reason = `source URL is already assigned to ${owner}`
        issues.push({ level: 'warning', workId, message: `${source.url}: ${reason}` })
        reasons.push(reason)
        continue
      }

      accepted.push(source)
      usedUrls.set(sourceKey, workId)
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
