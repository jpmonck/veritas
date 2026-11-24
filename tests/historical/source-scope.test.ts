import { describe, expect, it } from 'vitest'

import { CCEL_CATALOG, selectImportableWorks } from '@/scripts/lib/ccel/catalog'
import { importWork, type HttpTextClient } from '@/scripts/lib/ccel/importer'
import { parseVolume } from '@/scripts/lib/ccel/parse'
import { MemoryStore } from '@/scripts/lib/ccel/store'
import {
  ParseError,
  type ParseErrorCode,
  type SourceCandidate,
  type WorkDefinition,
} from '@/scripts/lib/ccel/types'

/**
 * Offline fixtures for the scope guard.
 *
 * Identity proves the document is about the right author and work. It cannot
 * prove the document contains ONLY that work, so three real catalog sources
 * passed identity while being whole-volume editions:
 *
 *   - the Outler "Confessions and Enchiridion" volume      -> Confessions
 *   - NPNF1-14, Homilies on John AND Homilies on Hebrews   -> Homilies on John
 *   - Sidney Deane's four-work Anselm volume               -> Proslogion
 *
 * Every title below is the verbatim `Title:` (or Gutenberg header) text that the
 * host served on 2026-10-26, not an invented shape. Nothing here touches the
 * network. Floors are lowered so a short fixture body reaches the gate; the
 * floor itself is exercised elsewhere.
 */
const RETRIEVED_AT = '2026-10-27T00:00:00.000Z'

const RULE = '     __________________________________________________________________'
const BODY = 'The text of the work itself, long enough to clear the fixture floor. '.repeat(20)

const CCEL_TEXT_SOURCE: SourceCandidate = {
  kind: 'ccel',
  url: 'https://www.ccel.org/ccel/x/x/x/cache/x.txt',
  edition: 'CCEL: fixture',
}

const GUTENBERG_SOURCE: SourceCandidate = {
  kind: 'gutenberg',
  url: 'https://www.gutenberg.org/files/3296/3296-0.txt',
  edition: 'Project Gutenberg eBook #3296',
}

function catalogWork(title: string): WorkDefinition {
  const work = CCEL_CATALOG.find((entry) => entry.title === title)
  if (!work) throw new Error(`catalog has no work titled "${title}"`)
  return { ...work, minExpectedChars: 100, sources: [CCEL_TEXT_SOURCE] }
}

function ccelText(title: string, creators: string): string {
  return `${RULE}

           Title: ${title}
      Creator(s): ${creators}
          Rights: Public Domain
   CCEL Subjects: All; Fixture
      LC Call no: BR65
${RULE}

${BODY}
`
}

function gutenberg(title: string, author: string): string {
  return `Title: ${title}
Author: ${author}
Language: English

*** START OF THE PROJECT GUTENBERG EBOOK FIXTURE ***

${BODY}

*** END OF THE PROJECT GUTENBERG EBOOK FIXTURE ***
`
}

function parseFailure(
  body: string,
  work: WorkDefinition,
  source: SourceCandidate = CCEL_TEXT_SOURCE,
): ParseError {
  try {
    parseVolume({ body, source, work, retrievedAt: RETRIEVED_AT })
  } catch (error) {
    if (error instanceof ParseError) return error
    throw error
  }
  throw new Error('expected parseVolume to throw a ParseError')
}

function expectCode(error: ParseError, code: ParseErrorCode): void {
  expect(error.code, error.message).toBe(code)
}

function expectAccepted(body: string, work: WorkDefinition, source: SourceCandidate = CCEL_TEXT_SOURCE): void {
  const parsed = parseVolume({ body, source, work, retrievedAt: RETRIEVED_AT })
  expect(parsed.chunks.length).toBeGreaterThan(0)
}

describe('scope guard: whole-volume editions that pass identity', () => {
  it('rejects the Outler "Confessions and Enchiridion" volume for Confessions', () => {
    const error = parseFailure(
      ccelText(
        'Confessions and Enchiridion, newly translated and edited by Albert C. Outler',
        'Augustine, Saint, Bishop of Hippo (345-430)',
      ),
      catalogWork('Confessions'),
    )

    expectCode(error, 'source_scope_mismatch')
    // Names the catalog work it found inside the volume, not just "wrong".
    expect(error.message).toContain('Enchiridion')
    expect(error.message).toContain('Confessions and Enchiridion')
    expect(error.details?.matchedCatalogWork).toContain('Enchiridion')
  })

  it('rejects the same combined volume when it arrives as a Gutenberg file', () => {
    const error = parseFailure(
      gutenberg('Confessions and Enchiridion', 'Augustine of Hippo'),
      catalogWork('Confessions'),
      GUTENBERG_SOURCE,
    )

    expectCode(error, 'source_scope_mismatch')
    expect(error.message).toContain('Enchiridion')
  })

  it('rejects NPNF1-14 (John + Hebrews) for Homilies on John', () => {
    const error = parseFailure(
      ccelText(
        'NPNF1-14. Saint Chrysostom: Homilies on the Gospel of St. John and the Epistle to the Hebrews',
        'Chrysostom, St.; Schaff, Philip (1819-1893) (Editor)',
      ),
      catalogWork('Homilies on John'),
    )

    expectCode(error, 'source_scope_mismatch')
    expect(error.message).toContain('Epistle to the Hebrews')
    expect(error.details?.titleSegments).toBeDefined()
  })

  it("rejects Anselm's four-work volume for Proslogion", () => {
    const error = parseFailure(
      ccelText(
        'Proslogium; Monologium; An Appendix in Behalf of the Fool by Gaunilon; and Cur Deus Homo',
        'Anselm, Saint, Archbishop of Canterbury (1033-1109)',
      ),
      catalogWork('Proslogion'),
    )

    expectCode(error, 'source_scope_mismatch')
    expect(error.message).toContain('Proslogium')
    expect(error.message).toMatch(/separate titles|Monologium/)
  })

  it('rejects an explicit series-volume title even when the work title matches', () => {
    const error = parseFailure(
      ccelText('NPNF1-14. Homilies on John', 'Chrysostom, St.'),
      catalogWork('Homilies on John'),
    )

    expectCode(error, 'source_scope_mismatch')
    expect(error.message).toMatch(/NPNF/)
  })

  it('rejects a "Selected Sermons" collection that contains this work', () => {
    // The nearest Gutenberg/CCEL publication of Edwards' sermon is a
    // multi-sermon selection; naming the sermon in the title does not make the
    // file a single-work edition.
    const error = parseFailure(
      ccelText(
        'Selected Sermons of Jonathan Edwards: Sinners in the Hands of an Angry God',
        'Edwards, Jonathan (1703-1758)',
      ),
      catalogWork('Sinners in the Hands of an Angry God'),
    )

    expectCode(error, 'source_scope_mismatch')
    expect(error.message).toMatch(/selected|collection/i)
  })

  it('keeps identity as the first verdict when both author and scope are wrong', () => {
    const error = parseFailure(
      ccelText('Confessions and Enchiridion', 'Noah Brooks'),
      catalogWork('Confessions'),
    )

    expectCode(error, 'source_identity_mismatch')
    expect(error.message).toContain('Noah Brooks')
  })

  it('writes no rows for a wrong-scope volume', async () => {
    const store = new MemoryStore()
    const body = ccelText(
      'Confessions and Enchiridion, newly translated and edited by Albert C. Outler',
      'Augustine, Saint, Bishop of Hippo (345-430)',
    )
    const http: HttpTextClient = {
      getText: async (url: string) => ({ body, finalUrl: url, retrievedAt: RETRIEVED_AT, attempts: 1 }),
    }

    const result = await importWork(catalogWork('Confessions'), { http, store, log: () => {} })

    expect(result.status).toBe('failed')
    expect(result.errorCode).toBe('source_scope_mismatch')
    expect(store.count()).toBe(0)
    expect(store.upsertCalls).toBe(0)
  })
})

describe('scope guard: legitimate single works still pass', () => {
  it('accepts "Institutes of the Christian Religion (Vol. 1 of 2)"', () => {
    expectAccepted(
      ccelText(
        'Institutes of the Christian Religion (Vol. 1 of 2)',
        'Calvin, John (1509-1564); Beveridge, Henry (Translator)',
      ),
      catalogWork('Institutes of the Christian Religion'),
    )
  })

  it("accepts Luther's real title mentioning an epistle and an apostle", () => {
    expectAccepted(
      ccelText(
        "A Commentary on St. Paul's Epistle to the Galatians",
        'Luther, Martin (1483-1546); Graebner, Theodore (Translator)',
      ),
      catalogWork('Commentary on Galatians'),
    )
  })

  it('accepts the Enchiridion alias whose title contains "and"', () => {
    expectAccepted(
      ccelText('Handbook on Faith, Hope, and Love', 'Saint Augustine'),
      catalogWork('Enchiridion'),
    )
  })

  it('accepts "Of God and His Creatures" for Summa Contra Gentiles', () => {
    expectAccepted(
      ccelText('Of God and His Creatures', 'Aquinas, Thomas, Saint (1225?-1274)'),
      catalogWork('Summa Contra Gentiles'),
    )
  })

  it('accepts a title with an internal "in Four Books" division', () => {
    expectAccepted(
      ccelText('On Christian Doctrine, in Four Books', 'Saint Augustine'),
      catalogWork('On Christian Doctrine'),
    )
  })

  it('accepts a translator credit joined by "and" in the title line', () => {
    expectAccepted(
      ccelText(
        'Confessions, translated by Edward Bouverie Pusey and John Smith',
        'Augustine of Hippo',
      ),
      catalogWork('Confessions'),
    )
  })

  it('accepts a Gutenberg header that states only the single work', () => {
    expectAccepted(
      gutenberg('The Confessions of St. Augustine', 'Augustine of Hippo'),
      catalogWork('Confessions'),
      GUTENBERG_SOURCE,
    )
  })

  it('accepts an older Gutenberg file whose title page is its first body line', () => {
    const body = `*** START OF THE PROJECT GUTENBERG EBOOK 3296 ***

THE CONFESSIONS OF SAINT AUGUSTINE

By Saint Augustine

Bishop of Hippo

${BODY}

*** END OF THE PROJECT GUTENBERG EBOOK 3296 ***
`
    expectAccepted(body, catalogWork('Confessions'), GUTENBERG_SOURCE)
  })
})

/**
 * The live gate for "does not reject the enabled sources": the `Title:` block of
 * every enabled standalone CCEL plain-text download, read from ccel.org on
 * 2026-10-27, must pass. For the four 2026-11-22 sectioned volumes the title
 * below is the SLICE's own heading (what the identity gate reads), not the
 * volume's `Title:` — the whole-volume title must keep failing. The batch
 * dry-run exercises the real downloads; this keeps the regression visible
 * offline.
 */
describe('scope guard: every enabled CCEL plain-text title passes', () => {
  const ENABLED_TITLES: Array<{
    workTitle: string
    title: string
    creators: string
  }> = [
    { workTitle: 'On Christian Doctrine', title: 'On Christian Doctrine, in Four Books', creators: 'Saint Augustine' },
    { workTitle: 'Enchiridion', title: 'Handbook on Faith, Hope, and Love', creators: 'Saint Augustine' },
    { workTitle: 'Summa Theologica', title: 'Summa Theologica', creators: 'Thomas Aquinas, Saint (1225?-1274)' },
    { workTitle: 'Summa Contra Gentiles', title: 'Of God and His Creatures', creators: 'Aquinas, Thomas, Saint (1225?-1274)' },
    // Institutes is absent from this list on 2026-11-23: its CCEL download is
    // Beveridge's translation, disabled because the stored rows are the two
    // Allen volumes (#45001 / #64392). A second translation cannot share one work.
    { workTitle: 'Commentary on Romans', title: 'Commentary on Romans', creators: 'Calvin, John (1509-1564)' },
    { workTitle: 'Commentary on Genesis', title: 'Commentary on Genesis', creators: 'John Calvin' },
    {
      workTitle: 'Commentary on the Book of Psalms',
      title: 'Commentary on the Book of Psalms',
      creators: 'Calvin, John (1509-1564)',
    },
    {
      workTitle: 'Four Discourses Against the Arians',
      title: 'Four Discourses Against the Arians',
      creators: 'Athanasius',
    },
    {
      workTitle: 'Life of Antony',
      title: 'Life of Antony',
      creators: 'Athanasius',
    },
    {
      workTitle: 'Commentary on the Gospel According to John',
      title: 'Commentary on the Gospel According to John',
      creators: 'John Calvin',
    },
    { workTitle: 'Table Talk', title: 'Table Talk', creators: 'Luther, Martin (1483-1546); WILLIAM HAZLITT, Esq.' },
    { workTitle: 'Commentary on Galatians', title: "A Commentary on St. Paul's Epistle to the Galatians", creators: 'Luther, Martin (1483-1546)' },
    { workTitle: 'On the Incarnation', title: 'On the Incarnation of the Word', creators: 'Athanasius, St. Archbishop of Alexandria (c.296-c.373)' },
    // Sectioned volumes (2026-11-24): the slice heading, not the volume title.
    { workTitle: 'On First Principles', title: 'On First Principles', creators: 'Origen' },
    { workTitle: 'Theologia Germanica', title: 'Theologia Germanica', creators: 'anonymous' },
    // Sectioned volumes (2026-11-22): the slice heading, not the volume title.
    { workTitle: 'On the Trinity', title: 'On the Trinity', creators: 'Aurelius Augustinus (Augustine of Hippo)' },
    { workTitle: 'Homilies on John', title: 'Homilies on the Gospel of St. John', creators: 'St. John Chrysostom, Archbishop of Constantinople' },
    { workTitle: 'Homilies on Hebrews', title: 'Homilies on Hebrews', creators: 'St. John Chrysostom, Archbishop of Constantinople' },
    { workTitle: 'Proslogion', title: "Anselm's Proslogion, or Discourse on the Existence of God", creators: 'Anselm, Archbishop of Canterbury' },
    { workTitle: 'Sinners in the Hands of an Angry God', title: 'Sinners in the Hands of an Angry God', creators: 'Jonathan Edwards' },
    { workTitle: 'Religious Affections', title: 'Religious Affections', creators: 'Edwards, Jonathan (1703-1758)' },
    // Library expansion (2026-11-22).
    { workTitle: 'Confessions', title: 'Confessions', creators: 'Augustine, Saint, Bishop of Hippo (345-430)' },
    { workTitle: 'Tractates on the Gospel of John', title: 'Lectures or Tractates on the Gospel According to St. John', creators: 'St. Augustin (Augustine of Hippo)' },
    { workTitle: 'Homilies on the First Epistle of John', title: 'Ten Homilies on the First Epistle of John', creators: 'St. Augustin (Augustine of Hippo)' },
    { workTitle: 'On the Holy Spirit', title: 'The Book of Saint Basil on the Spirit', creators: 'Saint Basil the Great, Archbishop of Cæsarea' },
    { workTitle: 'Pastoral Rule', title: 'The Book of Pastoral Rule', creators: 'Saint Gregory the Great, Roman Pontiff' },
    { workTitle: 'The Consolation of Philosophy', title: 'The Consolation of Philosophy', creators: 'Anicius Manlius Torquatus Severinus Boethius' },
    { workTitle: 'On Loving God', title: 'On Loving God', creators: 'St. Bernard of Clairvaux' },
    { workTitle: 'Cur Deus Homo', title: "Anselm's Cur Deus Homo", creators: 'Anselm, Archbishop of Canterbury' },
    // Apostolic Fathers and Anselm's Monologium (2026-11-22).
    { workTitle: 'Monologium', title: "Anselm's Monologium", creators: 'Anselm, Archbishop of Canterbury' },
    { workTitle: 'The Trinity is One God Not Three Gods', title: 'The Trinity is One God Not Three Gods', creators: 'Boethius' },
    { workTitle: 'The First Epistle of Clement to the Corinthians', title: 'The First Epistle of Clement to the Corinthians', creators: 'Clement of Rome' },
    { workTitle: 'The Epistle of Barnabas', title: 'The Epistle of Barnabas', creators: 'Barnabas the Apostle' },
    { workTitle: 'The Epistle of Mathetes to Diognetus', title: 'The Epistle of Mathetes to Diognetus', creators: 'Mathetes' },
    // Justin Martyr and Irenaeus (2026-11-22): slices of the same ANF01 volume.
    { workTitle: 'The First Apology', title: 'The First Apology of Justin', creators: 'Justin Martyr' },
    { workTitle: 'The Second Apology', title: 'The Second Apology of Justin', creators: 'Justin Martyr' },
    { workTitle: 'Dialogue with Trypho', title: 'Dialogue with Trypho', creators: 'Justin Martyr' },
    { workTitle: 'Against Heresies', title: 'Against Heresies', creators: 'Irenaeus of Lyons' },
    // Patristic volumes (2026-11-25): each entry is the slice heading, not the
    // volume title, because the sectioned path judges identity on the slice.
  {
    workTitle: 'The Institutes',
    title:
      'The Twelve Books of John Cassian on the Institutes of the Coenobia, and the Remedies for the Eight Principal Faults',
    creators: 'John Cassian',
  },
  { workTitle: 'The Conferences', title: 'The Conferences of John Cassian', creators: 'John Cassian' },
  { workTitle: 'The Divine Institutes', title: 'The Divine Institutes', creators: 'Lactantius' },
  { workTitle: 'A Plea for the Christians', title: 'A Plea for the Christians', creators: 'Athenagoras the Athenian' },
  {
    workTitle: 'The Catechetical Lectures',
    title: 'The Catechetical Lectures of S. Cyril, Archbishop of Jerusalem',
    creators: 'Cyril, Archbishop of Jerusalem',
  },
  // Owen (2026-11-23): CCEL's Banner of Truth 1967 download.
    {
      workTitle: 'The Death of Death in the Death of Christ',
      title: 'The Death of Death in the Death of Christ',
      creators: 'Owen, John (1616-1683)',
    },
    {
      workTitle: 'The Fire of Love',
      title: 'THE FIRE OF LOVE',
      creators: 'Rolle, Richard (1290-1349)',
    },
    {
      workTitle: 'The Mending of Life',
      title: 'THE MENDING OF LIFE',
      creators: 'Rolle, Richard (1290-1349)',
    },
    {
      workTitle: 'Soliloquies',
      title: 'Soliloquies',
      creators: 'Augustine, Saint, Bishop of Hippo',
    },
    {
      workTitle: 'Apology',
      title: 'The Apology.',
      creators: 'Tertullian (c. 160-c. 230)',
    },
    {
      workTitle: 'Freedom of the Will',
      title: 'Jonathan Edwards - On the Freedom of the Will',
      creators: 'Edwards, Jonathan (1703-1758)',
    },
    {
      workTitle: 'The Cloud of Unknowing',
      title: 'The Cloud of Unknowing',
      creators: 'Anonymous (14th. c. English)',
    },
    {
      workTitle: 'The Epistles of Cyprian',
      title: 'The Epistles of Cyprian',
      creators: 'Cyprian, Saint, Bishop of Carthage',
    },
    {
      workTitle: 'The Treatises of Cyprian',
      title: 'The Treatises of Cyprian',
      creators: 'Cyprian, Saint, Bishop of Carthage',
    },
    // 2026-11-23: Taylor, Law and Wesley (standalone CCEL downloads whose
    // sources are sliced for their printed structure).
    { workTitle: 'Holy Living', title: 'Holy Living', creators: 'Taylor, Jeremy (1613-1667)' },
    {
      workTitle: 'A Serious Call to a Devout and Holy Life',
      title: 'A Serious Call to a Devout and Holy Life',
      creators: 'Law, William (1686-1761)',
    },
    {
      workTitle: 'Sermons on Several Occasions',
      title: 'Sermons on Several Occasions',
      creators: 'Wesley, John',
    },
    // 2026-11-24: two treatises sliced from the Parker volume, whose own
    // `Creator(s)` field reads `Dionysius the Areopagite` and whose Part II
    // title page names `REV. JOHN PARKER, M.A.` as the translator.
    {
      workTitle: 'The Heavenly Hierarchy',
      title: 'The Heavenly Hierarchy',
      creators: 'Dionysius the Areopagite',
    },
    {
      workTitle: 'The Ecclesiastical Hierarchy',
      title: 'The Ecclesiastical Hierarchy',
      creators: 'Dionysius the Areopagite',
    },
    // 2026-11-25: three more slices from volumes already in this set (ANF07 and
    // NPNF2-11), so each entry is the slice heading again, and no download URL
    // is added to the verified set below.
    { workTitle: 'The Apostolic Constitutions', title: 'The Apostolic Constitutions', creators: 'Clement of Rome' },
    { workTitle: 'The Life of St. Martin', title: 'On the Life of St. Martin', creators: 'Sulpitius Severus' },
    {
      workTitle: 'Dialogues of Sulpitius Severus',
      title: 'Dialogues of Sulpitius Severus',
      creators: 'Sulpitius Severus',
    },
  ]

  it('covers every enabled CCEL plain-text download', () => {
    const enabledTitles = selectImportableWorks()
      .enabled.flatMap((work) => work.sources.filter((source) => source.kind === 'ccel').map(() => work.title))
      .sort()
    expect([...new Set(enabledTitles)].sort()).toEqual(ENABLED_TITLES.map((entry) => entry.workTitle).sort())
  })

  it.each(ENABLED_TITLES)('accepts "$title" for $workTitle', ({ workTitle, title, creators }) => {
    expectAccepted(ccelText(title, creators), catalogWork(workTitle))
  })
})
