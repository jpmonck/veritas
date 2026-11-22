import { ERA_ORDER, type Era } from '@/lib/library/eras'
import { slugify } from '@/lib/library/paths'

/**
 * Presentation metadata for the historical library.
 *
 * The database remains the source of truth for which works exist, how long
 * they are and what their dates are. This module adds only the thing a shelf
 * needs and a table cannot supply: a one-line reason to read each work, keyed
 * by the same `(author, title)` pair the reader uses.
 *
 * A work the catalogue has not seen yet is not hidden. `workBlurb` falls back
 * to a truthful generic line, so a concurrent corpus import appears on the
 * shelf immediately rather than after someone remembers to edit this file.
 */

/** The fields the shelf needs. `WorkSummary` is structurally assignable. */
export interface LibraryWork {
  author: string
  title: string
  authorSlug: string
  workSlug: string
  era: string
  century: number
  authorDates: string | null
  sections: number
}

export interface LibraryAuthor {
  author: string
  authorSlug: string
  authorDates: string | null
  eras: Era[]
  works: number
  sections: number
}

type CatalogEntry = {
  author: string
  title: string
  blurb: string
  featured?: boolean
}

export const CATALOG: readonly CatalogEntry[] = [
  {
    author: 'Athanasius',
    title: 'On the Incarnation',
    blurb:
      'The fourth-century defence of why God became man — short, muscular, and still the place to begin.',
    featured: true,
  },
  {
    author: 'Augustine of Hippo',
    title: 'City of God',
    blurb:
      'Rome has fallen, and Augustine reads all of history as the contest of two loves.',
  },
  {
    author: 'Augustine of Hippo',
    title: 'Confessions',
    blurb:
      'The first spiritual autobiography: a restless life turned to God, told with a psychologist’s honesty.',
    featured: true,
  },
  {
    author: 'Augustine of Hippo',
    title: 'Enchiridion',
    blurb:
      'A short handbook on faith, hope and love — Augustine’s own summary of the Christian life.',
  },
  {
    author: 'Augustine of Hippo',
    title: 'On Christian Doctrine',
    blurb:
      'The first great theory of biblical interpretation and Christian preaching: how to read Scripture, and how to say it.',
  },
  {
    author: 'Augustine of Hippo',
    title: 'On the Trinity',
    blurb:
      'His masterpiece and longest work: fifteen books on the mystery that shapes every other doctrine.',
    featured: true,
  },
  {
    author: 'John Chrysostom',
    title: 'Homilies on John',
    blurb:
      'The greatest preacher of the patristic age reading the Fourth Gospel, line by line, to a congregation.',
  },
  {
    author: 'Anselm of Canterbury',
    title: 'Proslogion',
    blurb:
      'The prayer that produced the ontological argument — “faith seeking understanding” at its most concentrated.',
    featured: true,
  },
  {
    author: 'Thomas Aquinas',
    title: 'Summa Contra Gentiles',
    blurb:
      'Aquinas arguing the faith with those who do not share it: reason, creation, and the God whom all may know.',
  },
  {
    author: 'Thomas Aquinas',
    title: 'Summa Theologica',
    blurb:
      'The medieval summa: everything from the existence of God to the sacraments, in questions, objections and replies.',
  },
  {
    author: 'John Bunyan',
    title: 'Grace Abounding',
    blurb:
      'The tinker-preacher’s own account of despair and mercy — the spiritual autobiography behind Pilgrim’s Progress.',
  },
  {
    author: 'John Bunyan',
    title: 'The Pilgrim\u2019s Progress',
    blurb:
      'The most widely read Protestant allegory in English: the Christian life as a journey, in images that will not leave you.',
  },
  {
    author: 'Jonathan Edwards',
    title: 'Sinners in the Hands of an Angry God',
    blurb:
      'The sermon that became a byword — read it and meet a preacher of God’s sovereignty, not a caricature.',
  },
  {
    author: 'John Calvin',
    title: 'Commentary on Romans',
    blurb:
      'The reformer’s exegesis at its clearest: the letter that shaped the Reformation, read verse by verse.',
  },
  {
    author: 'John Calvin',
    title: 'Institutes of the Christian Religion',
    blurb:
      'The systematic statement of Reformed theology, ordered around the knowledge of God the Creator and Redeemer.',
  },
  {
    author: 'Martin Luther',
    title: 'Commentary on Galatians',
    blurb:
      'Luther on justification by faith, in the commentary he said he had written on his own behalf.',
  },
  {
    author: 'Martin Luther',
    title: 'Table Talk',
    blurb:
      'Luther unbuttoned: the table conversation preserved by his students, by turns profound, earthy and quotable.',
  },
] as const

/** The map is keyed by the pair, so a shared title by two authors cannot collide. */
const BLURBS = new Map(CATALOG.map((entry) => [catalogKey(entry.author, entry.title), entry.blurb]))

export function catalogKey(author: string, title: string): string {
  return `${author}\u001f${title}`
}

/**
 * A work's one-line reason to read it. Unknown works get an honest generic
 * line: the shelf should never render a gap because the catalogue lagged a
 * corpus import.
 */
export function workBlurb(author: string, title: string): string {
  return (
    BLURBS.get(catalogKey(author, title)) ??
    'A public-domain edition, read with its edition, translator and source named on every page.'
  )
}

/** The works the home page puts on its shelf, in reading order. */
export const FEATURED = CATALOG.filter((entry) => entry.featured).map((entry) => ({
  author: entry.author,
  title: entry.title,
  authorSlug: slugify(entry.author),
  workSlug: slugify(entry.title),
  blurb: entry.blurb,
}))

/** Group works in era order, preserving the reader's author/title order within a shelf. */
export function groupWorksByEra<T extends { era: string }>(works: readonly T[]): Array<{
  era: Era
  works: T[]
}> {
  return ERA_ORDER.map((era) => ({
    era,
    works: works.filter((work) => work.era === era),
  })).filter((group) => group.works.length > 0)
}

/** One row per author, with their work and section totals. */
export function authorsFromWorks(works: readonly LibraryWork[]): LibraryAuthor[] {
  const bySlug = new Map<string, LibraryAuthor>()

  for (const work of works) {
    const existing = bySlug.get(work.authorSlug)
    if (existing) {
      existing.works += 1
      existing.sections += work.sections
      if (isEraString(work.era) && !existing.eras.includes(work.era)) existing.eras.push(work.era)
      continue
    }
    bySlug.set(work.authorSlug, {
      author: work.author,
      authorSlug: work.authorSlug,
      authorDates: work.authorDates,
      eras: isEraString(work.era) ? [work.era] : [],
      works: 1,
      sections: work.sections,
    })
  }

  return [...bySlug.values()].sort((a, b) => a.author.localeCompare(b.author))
}

function isEraString(value: string): value is Era {
  return (ERA_ORDER as readonly string[]).includes(value)
}

/** "4th", "11th", "18th" — a century reads as an ordinal on a shelf. */
export function ordinal(value: number): string {
  const mod100 = value % 100
  if (mod100 >= 11 && mod100 <= 13) return `${value}th`
  switch (value % 10) {
    case 1:
      return `${value}st`
    case 2:
      return `${value}nd`
    case 3:
      return `${value}rd`
    default:
      return `${value}th`
  }
}
