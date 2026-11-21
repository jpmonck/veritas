/**
 * The chapter's most frequent lexicon numbers, read from the verse units the
 * chapter already loaded.
 *
 * This is the chapter → lexicon direction of the cross-link: a passage page
 * links to the words a reader is most likely to look up, without a second
 * database read and without a second glossing rule. Every word, gloss and
 * count here comes from the same `VerseUnit` tokens the interlinear renders, so
 * the chip and the line cannot disagree.
 *
 * Pure: callers pass already-built units, and tests pass fixtures.
 */
export interface ChapterKeyWord {
  /** The Strong's number, e.g. `H7225`. This is the `/lexicon/<n>` key. */
  strongs: string
  /**
   * The token's corpus language. Aramaic shares Hebrew numbers, so the link
   * must carry the hint that chooses the Aramaic entry; Hebrew and Greek do not
   * need one.
   */
  language: string
  /** The first written form in the chapter, for the chip's headword. */
  form: string
  /** The chapter-scope gloss (already cut to six words by the loader). */
  gloss: string
  /** Token occurrences in the chapter. */
  tokens: number
  /** Distinct verses the number occurs in. */
  verses: number
}

interface TokenLike {
  strongs?: string
  form?: string
  gloss?: string
  language?: string
}

interface UnitLike {
  verse: number
  source: { tokens: readonly TokenLike[] }
}

/**
 * The most frequent `limit` numbers, ties broken by Strong's id.
 *
 * A number whose token carries no Strong's id is skipped: there is no entry to
 * link to, and inventing one would be the wrong word under a right label.
 * Glosses are optional, so a number with a stored entry but no head gloss still
 * appears — truthfully with an empty gloss rather than a plausible invention.
 */
export function chapterKeyWords(
  units: readonly UnitLike[],
  limit = 24,
): ChapterKeyWord[] {
  const found = new Map<
    string,
    {
      language: string
      form: string
      gloss: string
      tokens: number
      verses: Set<number>
    }
  >()

  for (const unit of units) {
    for (const token of unit.source?.tokens ?? []) {
      const strongs = (token.strongs ?? '').trim().toUpperCase()
      if (!strongs) continue
      const entry =
        found.get(strongs) ?? {
          language: (token.language ?? '').trim(),
          form: (token.form ?? '').trim(),
          gloss: (token.gloss ?? '').trim(),
          tokens: 0,
          verses: new Set<number>(),
        }
      entry.tokens += 1
      entry.verses.add(unit.verse)
      if (!entry.form) entry.form = (token.form ?? '').trim()
      if (!entry.gloss) entry.gloss = (token.gloss ?? '').trim()
      // A number written in two languages must keep the first one; the hint
      // only ever disambiguates Aramaic, and the first token is deterministic.
      if (!entry.language) entry.language = (token.language ?? '').trim()
      found.set(strongs, entry)
    }
  }

  return [...found.entries()]
    .map(([strongs, entry]) => ({
      strongs,
      language: entry.language,
      form: entry.form,
      gloss: entry.gloss,
      tokens: entry.tokens,
      verses: entry.verses.size,
    }))
    .sort(
      (left, right) =>
        right.tokens - left.tokens ||
        right.verses - left.verses ||
        left.strongs.localeCompare(right.strongs),
    )
    .slice(0, Math.max(0, limit))
}
