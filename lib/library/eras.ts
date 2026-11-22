/**
 * The four shelves of the historical library.
 *
 * The era strings are the values stored in `historical_texts.era`, so this
 * module is the single place that knows their order and their display names.
 * `app/scholar/historical-texts/data.ts` imports them rather than repeating the
 * list, because a fifth era added to the corpus should sort and label itself
 * instead of falling to the end as an `undefined` index.
 */

export const ERA_ORDER = ['early-church', 'medieval', 'reformation', 'modern'] as const

export type Era = (typeof ERA_ORDER)[number]

export const ERA_LABELS: Record<Era, string> = {
  'early-church': 'Early Church',
  medieval: 'Medieval',
  reformation: 'Reformation',
  modern: 'Modern',
}

/**
 * One sentence per shelf, used as the shop-window line on the library index and
 * as the introduction to each era page. Presentation copy only: it never
 * represents a claim about a particular text.
 */
export const ERA_BLURBS: Record<Era, string> = {
  'early-church':
    'The first centuries, when the fathers read Scripture in Greek and Latin and argued the faith into its creedal shape.',
  medieval:
    'The schools and monasteries of the Latin West, where reason was pressed into the service of prayer.',
  reformation:
    'The sixteenth-century recovery of the gospel, and the commentaries and confessions that carried it.',
  modern:
    'Puritan, evangelical and revival voices reading the same Scriptures in a new age.',
}

export function isEra(value: string): value is Era {
  return (ERA_ORDER as readonly string[]).includes(value)
}

/** A stored era string, labelled if known and shown verbatim if not. */
export function eraLabel(value: string): string {
  return isEra(value) ? ERA_LABELS[value] : value
}
