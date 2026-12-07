/**
 * `search_scripture` serves the most relevant eight, not the canon's first
 * eight.
 *
 * The candidate window was completed on 2026-12-08, and that alone did not put
 * a Gospel kingdom verse in front of the model: the selection was a canonical
 * sort, so `kingdom` served `Genesis 10:10`, `Genesis 20:9`, `Exodus 19:6`,
 * `Deuteronomy 3:4` … while its Gospel candidates sat unread. These tests pin
 * the selection rule three ways:
 *
 * - a broad term's eight is not the canonically first eight (fails on the
 *   canonical-sort tree);
 * - a longer word that merely begins with the term does not outrank a verse
 *   that uses the term itself (`Sinite` vs `sin`);
 * - equal scores still come back in canonical order, so the sort is total and
 *   a process cannot reorder a tie.
 */
import { describe, expect, it } from 'vitest'

import { searchOutcome, type StoredVerseHit } from '@/lib/services/general-tools'

function hit(reference: string, text: string): StoredVerseHit {
  return { reference, text }
}

interface SearchPayload {
  results?: Array<{ reference: string; text: string; version: string }>
  note?: string
}

async function references(hits: StoredVerseHit[], query: string): Promise<string[]> {
  const outcome = await searchOutcome(hits, query, 8, 'AIV')
  return (outcome.payload as SearchPayload).results?.map((row) => row.reference) ?? []
}

describe('a broad search serves relevance, not the canon’s start', () => {
  it('serves a Gospel kingdom verse instead of the canonically first eight', async () => {
    // The eight rows canonical order served for `kingdom` on the live corpus,
    // each a long verse mentioning a mundane realm once.
    const torah = [
      hit('Genesis 10:10', 'And the beginning of his kingdom was Babel, and Erech, and Accad, and Calneh, in the land of Shinar.'),
      hit('Genesis 20:9', 'Then Abimelech summoned Abraham and said, What have you done to us? And how have I sinned against you, that you have brought upon me and upon my kingdom a great sin? You have done to me deeds that ought not to be done.'),
      hit('Exodus 19:6', 'And you shall be to Me a kingdom of priests and a holy nation. These are the words which you shall speak to the children of Israel.'),
      hit('Deuteronomy 3:4', 'And we captured all his cities at that time; there was not a single town that we did not take from them—sixty cities, the entire region of Argob, the kingdom of Og in Bashan.'),
      hit('Deuteronomy 3:10', 'All the cities of the plain, and all of Gilead, and all of Bashan, as far as Salecah and Edrei—cities of the kingdom of Og in Bashan.'),
      hit('Deuteronomy 3:13', 'And the rest of Gilead, and all of Bashan, the kingdom of Og, I gave to the half-tribe of Manasseh—all the region of Argob, with all of Bashan, which is called the land of Rephaim.'),
      hit('Deuteronomy 3:21', 'And I commanded Joshua at that time, saying, Your own eyes have seen all that the LORD your God has done to these two kings; so will the LORD do to all the kingdoms into which you are about to cross.'),
      hit('Deuteronomy 17:18', 'And it shall be, when he sits upon the throne of his kingdom, that he shall write for himself a copy of this law in a book, from before the priests, the Levites.'),
    ]
    // The Gospel row the canonical slice could not reach: eleven words built
    // on the kingdom of heaven.
    const gospel = hit('Matthew 3:2', 'and saying, Repent, for the kingdom of heaven has drawn near.')

    const served = await references([...torah, gospel], 'kingdom')

    expect(served[0]).toBe('Matthew 3:2')
    // Not the canonical eight: the selection is a relevance order, so at least
    // one of the canonically-first rows is displaced.
    expect(served).not.toEqual(torah.map((row) => row.reference))
    expect(served).toHaveLength(8)
  })

  it('does not let a longer word that merely begins with the term outrank the term', async () => {
    // `Sinite` starts with `sin` and passes the read's left-hand word-start
    // filter, but it is a people, not the word. Half weight for a prefix
    // mention keeps it behind a verse that says `sin` twice.
    const hits = [
      hit('Genesis 10:17', 'the Hivite, the Arkite, and the Sinite'),
      hit('1 John 5:17', 'All unrighteousness is sin, and there is a sin not leading to death.'),
    ]

    // Canonical order would put Genesis first; relevance puts the verse about
    // sin first.
    expect(await references(hits, 'sin')).toEqual(['1 John 5:17', 'Genesis 10:17'])
  })

  it('keeps canonical order for equal scores, whatever the input order', async () => {
    const text = 'The kingdom and the kingdom.'
    const hits = [hit('Romans 12:1', text), hit('Genesis 1:1', text)]

    // Same length and the same two whole-word mentions: a tie. The sort must
    // break it canonically and deterministically, not by the read's order.
    expect(await references(hits, 'kingdom')).toEqual(['Genesis 1:1', 'Romans 12:1'])
    expect(await references([...hits].reverse(), 'kingdom')).toEqual(['Genesis 1:1', 'Romans 12:1'])
  })
})
