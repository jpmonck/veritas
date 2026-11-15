/**
 * Psalm numbering in the Latin Vulgate and its English daughter, the
 * Douay-Rheims.
 *
 * The Vulgate Psalter is not numbered like the Hebrew/Protestant Psalter. The
 * offset is traditionally summarised as "-1 from Psalm 10 to 147", but the
 * tradition is not a rule: the Psalter also merges Psalm 9 and 10 into one
 * Vulgate chapter, merges English 114 and 115 into Vulgate 113, splits English
 * 116 across Vulgate 114 and 115, and splits English 147 across Vulgate 146 and
 * 147. A constant offset therefore cannot be applied, and applying one produces
 * exactly the defect this module exists to prevent: the Good Shepherd psalm
 * displayed as "The earth is the Lord's".
 *
 * ── How this table was measured (2026-11-15) ────────────────────────────────
 *
 * Nothing below is copied from a commentary or a traditional list. Every
 * coordinate was derived from the two public-domain texts this reader already
 * serves:
 *
 *   - `eng_dra` (Douay-Rheims 1899 American Edition) from bible.helloao.org;
 *   - `lat_clv` (Clementine Vulgate) from bible.helloao.org;
 *   - `ENGWEBP` (World English Bible) as the English-numbered reference.
 *
 * 1. CHAPTER PAIRING. For each English psalm 1–150, every DRA chapter within
 *    two of the traditional candidate was scored by verse-text similarity
 *    (IDF-weighted word overlap after light stemming). The expected chapter was
 *    the top-scoring chapter for all 150 psalms. The split psalms were scored
 *    against their two sub-ranges as well; the boundaries were chosen where the
 *    score peaks (English 9 = DRA 9:1–21, English 10 = DRA 9:22–39; English 114
 *    = DRA 113:1–8, English 115 = DRA 113:9–26).
 *
 * 2. TITLE VERSES. In 63 psalms the Vulgate/DRA prints the superscription as a
 *    verse of its own, so English verse n is source verse n + k. This was
 *    measured by aligning each psalm's English verses to the source verses and
 *    reading the leading unmatched source verses. 59 psalms have one title
 *    verse and four (51, 52, 54, 60) have two. The set is *not* identical to the
 *    Hebrew one: Psalm 11 has a separate Vulgate title verse while the Hebrew
 *    numbering does not shift. That difference is kept rather than copied from
 *    `PSALM_SUPERSCRIPTION_VERSES`.
 *
 * 3. VERSE EXCEPTIONS. After applying the chapter range and the title offset,
 *    every source verse in the range must be consumed. Chapters where the
 *    counts did not reconcile were aligned verse-by-verse (order-preserving
 *    dynamic programming over the same text score) and every unmatched verse
 *    was read and placed by hand against the actual text. The result is the
 *    explicit `exceptions` map below; there is no implicit "nearest verse"
 *    fallback. Chapters 2, 4, 13, 20, 43, 44, 53, 56, 73, 126 and 136 are the
 *    complete set. Psalm 73 is the only interleaved case: the Vulgate boundary
 *    falls inside the English verses, so verses 22–24 intentionally overlap and
 *    the caller labels them with both references.
 *
 * 4. LATIN vs DRA. `lat_clv` and `eng_dra` share the chapter numbering and the
 *    title verses. Their verse boundaries differ in exactly five chapters,
 *    measured by verse count and read verse-by-verse:
 *
 *      chapter 15 (English 16)   Latin 10 combines DRA 10–11
 *      chapter 19 (English 20)   DRA 9 combines Latin 9–10
 *      chapter 42 (English 43)   Latin 5 combines DRA 5–6
 *      chapter 125 (English 126) Latin 6 combines DRA 6–7
 *      chapter 135 (English 136) Latin 26 combines DRA 26–27
 *
 *    The `sources` override for VUL and the separate exception maps record
 *    those five. Every other chapter is shared.
 *
 * 5. INDEPENDENT CHECK. getbible.net's `vulgate` and `douayrheims` editions
 *    were read for Psalms 9, 22, 23, 113, 114, 115, 145, 146 and 147. They
 *    agree that Vulgate 22:1 is "The Lord ruleth me" (English 23:1), Vulgate
 *    23:1 is "The earth is the Lord's" (English 24:1), Vulgate 9:22 is
 *    "Why, O Lord, hast thou retired afar off?" (English 10:1), Vulgate 113:9
 *    is "Not to us, O Lord" (English 115:1), Vulgate 114:1 is English 116:1,
 *    Vulgate 115:1 is English 116:10, Vulgate 146:1 is English 147:1 and
 *    Vulgate 147:1 is English 147:12.
 *
 * The table is checked structurally by `tests/bible/vulgate-versification.test.ts`:
 * every source verse is either a title or mapped, every exception is inside its
 * chapter range, and the measured English counts equal the WEB Psalter counts.
 *
 * ── The honesty rule ────────────────────────────────────────────────────────
 *
 * `vulgatePsalmVerseSources` answers `null` for a verse it cannot map from this
 * table. Callers must not fall back to the requested verse number or to a
 * neighbour: an unconfirmed verse is refused or reported, never filled with
 * text from a reference that does not contain it.
 */

export type VulgatePsalterEdition = 'DRA' | 'VUL'

/** One verse in the source (Vulgate/DRA) numbering. */
export interface VulgateSourceRef {
  chapter: number
  verse: number
}

/** An inclusive run of source verses. */
export interface VulgateSourceRange {
  chapter: number
  verseFrom: number
  verseTo: number
}

interface VulgatePsalmTableEntry {
  /** English verse count (WEB reference numbering). */
  count: number
  sources: readonly (readonly [chapter: number, verseFrom: number, verseTo: number])[]
  /** Source verses printed as the psalm's superscription. */
  titles: readonly (readonly [chapter: number, verse: number])[]
}

export interface VulgatePsalmPlan {
  englishChapter: number
  edition: VulgatePsalterEdition
  /** English verse count, 1..verseCount. */
  verseCount: number
  sources: readonly VulgateSourceRange[]
  /** Source verses that are the superscription, not an English verse. */
  titles: readonly VulgateSourceRef[]
  /** English verse -> source verses where the default offset does not hold. */
  exceptions: Readonly<Record<number, readonly VulgateSourceRef[]>>
  /**
   * The single source verse an unexcepted English verse maps to, or null when
   * it would fall outside the measured chapter range.
   */
  defaultVerse(englishVerse: number): VulgateSourceRef | null
}

/** True for the two editions whose Psalter carries Vulgate numbering. */
export function isVulgatePsalterEdition(code: string | null | undefined): boolean {
  const normalized = (code ?? '').trim().toUpperCase()
  return normalized === 'DRA' || normalized === 'VUL'
}

/**
 * The five chapters where the Latin and Douay-Rheims verse boundaries differ.
 * Keyed by the English psalm number; the value is the Latin chapter range.
 */
const LATIN_SOURCE_OVERRIDES: Readonly<Record<number, readonly (readonly [number, number, number])[]>> =
  {
    16: [[15, 1, 10]],
    20: [[19, 1, 10]],
    43: [[42, 1, 5]],
    126: [[125, 1, 6]],
    136: [[135, 1, 26]],
  }

const VULGATE_PSALM_TABLE: Readonly<Record<number, VulgatePsalmTableEntry>> = {
  1: { count: 6, sources: [[1, 1, 6]], titles: [] },
  2: { count: 12, sources: [[2, 1, 13]], titles: [] },
  3: { count: 8, sources: [[3, 1, 9]], titles: [[3, 1]] },
  4: { count: 8, sources: [[4, 1, 10]], titles: [[4, 1]] },
  5: { count: 12, sources: [[5, 1, 13]], titles: [[5, 1]] },
  6: { count: 10, sources: [[6, 1, 11]], titles: [[6, 1]] },
  7: { count: 17, sources: [[7, 1, 18]], titles: [[7, 1]] },
  8: { count: 9, sources: [[8, 1, 10]], titles: [[8, 1]] },
  9: { count: 20, sources: [[9, 1, 21]], titles: [[9, 1]] },
  10: { count: 18, sources: [[9, 22, 39]], titles: [] },
  11: { count: 7, sources: [[10, 1, 8]], titles: [[10, 1]] },
  12: { count: 8, sources: [[11, 1, 9]], titles: [[11, 1]] },
  13: { count: 6, sources: [[12, 1, 6]], titles: [] },
  14: { count: 7, sources: [[13, 1, 7]], titles: [] },
  15: { count: 5, sources: [[14, 1, 5]], titles: [] },
  16: { count: 11, sources: [[15, 1, 11]], titles: [] },
  17: { count: 15, sources: [[16, 1, 15]], titles: [] },
  18: { count: 50, sources: [[17, 1, 51]], titles: [[17, 1]] },
  19: { count: 14, sources: [[18, 1, 15]], titles: [[18, 1]] },
  20: { count: 9, sources: [[19, 1, 9]], titles: [[19, 1]] },
  21: { count: 13, sources: [[20, 1, 14]], titles: [[20, 1]] },
  22: { count: 31, sources: [[21, 1, 32]], titles: [[21, 1]] },
  23: { count: 6, sources: [[22, 1, 6]], titles: [] },
  24: { count: 10, sources: [[23, 1, 10]], titles: [] },
  25: { count: 22, sources: [[24, 1, 22]], titles: [] },
  26: { count: 12, sources: [[25, 1, 12]], titles: [] },
  27: { count: 14, sources: [[26, 1, 14]], titles: [] },
  28: { count: 9, sources: [[27, 1, 9]], titles: [] },
  29: { count: 11, sources: [[28, 1, 11]], titles: [] },
  30: { count: 12, sources: [[29, 1, 13]], titles: [[29, 1]] },
  31: { count: 24, sources: [[30, 1, 25]], titles: [[30, 1]] },
  32: { count: 11, sources: [[31, 1, 11]], titles: [] },
  33: { count: 22, sources: [[32, 1, 22]], titles: [] },
  34: { count: 22, sources: [[33, 1, 23]], titles: [[33, 1]] },
  35: { count: 28, sources: [[34, 1, 28]], titles: [] },
  36: { count: 12, sources: [[35, 1, 13]], titles: [[35, 1]] },
  37: { count: 40, sources: [[36, 1, 40]], titles: [] },
  38: { count: 22, sources: [[37, 1, 23]], titles: [[37, 1]] },
  39: { count: 13, sources: [[38, 1, 14]], titles: [[38, 1]] },
  40: { count: 17, sources: [[39, 1, 18]], titles: [[39, 1]] },
  41: { count: 13, sources: [[40, 1, 14]], titles: [[40, 1]] },
  42: { count: 11, sources: [[41, 1, 12]], titles: [[41, 1]] },
  43: { count: 5, sources: [[42, 1, 6]], titles: [] },
  44: { count: 26, sources: [[43, 1, 26]], titles: [[43, 1]] },
  45: { count: 17, sources: [[44, 1, 18]], titles: [[44, 1]] },
  46: { count: 11, sources: [[45, 1, 12]], titles: [[45, 1]] },
  47: { count: 9, sources: [[46, 1, 10]], titles: [[46, 1]] },
  48: { count: 14, sources: [[47, 1, 15]], titles: [[47, 1]] },
  49: { count: 20, sources: [[48, 1, 21]], titles: [[48, 1]] },
  50: { count: 23, sources: [[49, 1, 23]], titles: [] },
  51: { count: 19, sources: [[50, 1, 21]], titles: [[50, 1], [50, 2]] },
  52: { count: 9, sources: [[51, 1, 11]], titles: [[51, 1], [51, 2]] },
  53: { count: 6, sources: [[52, 1, 7]], titles: [[52, 1]] },
  54: { count: 7, sources: [[53, 1, 9]], titles: [[53, 1], [53, 2]] },
  55: { count: 23, sources: [[54, 1, 24]], titles: [[54, 1]] },
  56: { count: 13, sources: [[55, 1, 13]], titles: [[55, 1]] },
  57: { count: 11, sources: [[56, 1, 12]], titles: [[56, 1]] },
  58: { count: 11, sources: [[57, 1, 12]], titles: [[57, 1]] },
  59: { count: 17, sources: [[58, 1, 18]], titles: [[58, 1]] },
  60: { count: 12, sources: [[59, 1, 14]], titles: [[59, 1], [59, 2]] },
  61: { count: 8, sources: [[60, 1, 9]], titles: [[60, 1]] },
  62: { count: 12, sources: [[61, 1, 13]], titles: [[61, 1]] },
  63: { count: 11, sources: [[62, 1, 12]], titles: [[62, 1]] },
  64: { count: 10, sources: [[63, 1, 11]], titles: [[63, 1]] },
  65: { count: 13, sources: [[64, 1, 14]], titles: [[64, 1]] },
  66: { count: 20, sources: [[65, 1, 20]], titles: [] },
  67: { count: 7, sources: [[66, 1, 8]], titles: [[66, 1]] },
  68: { count: 35, sources: [[67, 1, 36]], titles: [[67, 1]] },
  69: { count: 36, sources: [[68, 1, 37]], titles: [[68, 1]] },
  70: { count: 5, sources: [[69, 1, 6]], titles: [[69, 1]] },
  71: { count: 24, sources: [[70, 1, 24]], titles: [] },
  72: { count: 20, sources: [[71, 1, 20]], titles: [] },
  73: { count: 28, sources: [[72, 1, 28]], titles: [] },
  74: { count: 23, sources: [[73, 1, 23]], titles: [] },
  75: { count: 10, sources: [[74, 1, 11]], titles: [[74, 1]] },
  76: { count: 12, sources: [[75, 1, 13]], titles: [[75, 1]] },
  77: { count: 20, sources: [[76, 1, 21]], titles: [[76, 1]] },
  78: { count: 72, sources: [[77, 1, 72]], titles: [] },
  79: { count: 13, sources: [[78, 1, 13]], titles: [] },
  80: { count: 19, sources: [[79, 1, 20]], titles: [[79, 1]] },
  81: { count: 16, sources: [[80, 1, 17]], titles: [[80, 1]] },
  82: { count: 8, sources: [[81, 1, 8]], titles: [] },
  83: { count: 18, sources: [[82, 1, 19]], titles: [[82, 1]] },
  84: { count: 12, sources: [[83, 1, 13]], titles: [[83, 1]] },
  85: { count: 13, sources: [[84, 1, 14]], titles: [[84, 1]] },
  86: { count: 17, sources: [[85, 1, 17]], titles: [] },
  87: { count: 7, sources: [[86, 1, 7]], titles: [] },
  88: { count: 18, sources: [[87, 1, 19]], titles: [[87, 1]] },
  89: { count: 52, sources: [[88, 1, 53]], titles: [[88, 1]] },
  90: { count: 17, sources: [[89, 1, 17]], titles: [] },
  91: { count: 16, sources: [[90, 1, 16]], titles: [] },
  92: { count: 15, sources: [[91, 1, 16]], titles: [[91, 1]] },
  93: { count: 5, sources: [[92, 1, 5]], titles: [] },
  94: { count: 23, sources: [[93, 1, 23]], titles: [] },
  95: { count: 11, sources: [[94, 1, 11]], titles: [] },
  96: { count: 13, sources: [[95, 1, 13]], titles: [] },
  97: { count: 12, sources: [[96, 1, 12]], titles: [] },
  98: { count: 9, sources: [[97, 1, 9]], titles: [] },
  99: { count: 9, sources: [[98, 1, 9]], titles: [] },
  100: { count: 5, sources: [[99, 1, 5]], titles: [] },
  101: { count: 8, sources: [[100, 1, 8]], titles: [] },
  102: { count: 28, sources: [[101, 1, 29]], titles: [[101, 1]] },
  103: { count: 22, sources: [[102, 1, 22]], titles: [] },
  104: { count: 35, sources: [[103, 1, 35]], titles: [] },
  105: { count: 45, sources: [[104, 1, 45]], titles: [] },
  106: { count: 48, sources: [[105, 1, 48]], titles: [] },
  107: { count: 43, sources: [[106, 1, 43]], titles: [] },
  108: { count: 13, sources: [[107, 1, 14]], titles: [[107, 1]] },
  109: { count: 31, sources: [[108, 1, 31]], titles: [] },
  110: { count: 7, sources: [[109, 1, 7]], titles: [] },
  111: { count: 10, sources: [[110, 1, 10]], titles: [] },
  112: { count: 10, sources: [[111, 1, 10]], titles: [] },
  113: { count: 9, sources: [[112, 1, 9]], titles: [] },
  114: { count: 8, sources: [[113, 1, 8]], titles: [] },
  115: { count: 18, sources: [[113, 9, 26]], titles: [] },
  116: { count: 19, sources: [[114, 1, 9], [115, 1, 10]], titles: [] },
  117: { count: 2, sources: [[116, 1, 2]], titles: [] },
  118: { count: 29, sources: [[117, 1, 29]], titles: [] },
  119: { count: 176, sources: [[118, 1, 176]], titles: [] },
  120: { count: 7, sources: [[119, 1, 7]], titles: [] },
  121: { count: 8, sources: [[120, 1, 8]], titles: [] },
  122: { count: 9, sources: [[121, 1, 9]], titles: [] },
  123: { count: 4, sources: [[122, 1, 4]], titles: [] },
  124: { count: 8, sources: [[123, 1, 8]], titles: [] },
  125: { count: 5, sources: [[124, 1, 5]], titles: [] },
  126: { count: 6, sources: [[125, 1, 7]], titles: [] },
  127: { count: 5, sources: [[126, 1, 5]], titles: [] },
  128: { count: 6, sources: [[127, 1, 6]], titles: [] },
  129: { count: 8, sources: [[128, 1, 8]], titles: [] },
  130: { count: 8, sources: [[129, 1, 8]], titles: [] },
  131: { count: 3, sources: [[130, 1, 3]], titles: [] },
  132: { count: 18, sources: [[131, 1, 18]], titles: [] },
  133: { count: 3, sources: [[132, 1, 3]], titles: [] },
  134: { count: 3, sources: [[133, 1, 3]], titles: [] },
  135: { count: 21, sources: [[134, 1, 21]], titles: [] },
  136: { count: 26, sources: [[135, 1, 27]], titles: [] },
  137: { count: 9, sources: [[136, 1, 9]], titles: [] },
  138: { count: 8, sources: [[137, 1, 8]], titles: [] },
  139: { count: 24, sources: [[138, 1, 24]], titles: [] },
  140: { count: 13, sources: [[139, 1, 14]], titles: [[139, 1]] },
  141: { count: 10, sources: [[140, 1, 10]], titles: [] },
  142: { count: 7, sources: [[141, 1, 8]], titles: [[141, 1]] },
  143: { count: 12, sources: [[142, 1, 12]], titles: [] },
  144: { count: 15, sources: [[143, 1, 15]], titles: [] },
  145: { count: 21, sources: [[144, 1, 21]], titles: [] },
  146: { count: 10, sources: [[145, 1, 10]], titles: [] },
  147: { count: 20, sources: [[146, 1, 11], [147, 1, 9]], titles: [] },
  148: { count: 14, sources: [[148, 1, 14]], titles: [] },
  149: { count: 9, sources: [[149, 1, 9]], titles: [] },
  150: { count: 6, sources: [[150, 1, 6]], titles: [] },
}

const DRA_PSALM_VERSE_EXCEPTIONS: Readonly<
  Record<number, Readonly<Record<number, readonly VulgateSourceRef[]>>>
> = {
  2: { 12: [{ chapter: 2, verse: 12 }, { chapter: 2, verse: 13 }] },
  4: { 8: [{ chapter: 4, verse: 9 }, { chapter: 4, verse: 10 }] },
  13: {
    2: [{ chapter: 12, verse: 2 }, { chapter: 12, verse: 3 }],
    3: [{ chapter: 12, verse: 4 }],
    4: [{ chapter: 12, verse: 5 }],
    5: [{ chapter: 12, verse: 6 }],
    6: [{ chapter: 12, verse: 6 }],
  },
  20: {
    8: [{ chapter: 19, verse: 9 }],
    9: [{ chapter: 19, verse: 9 }],
  },
  43: { 5: [{ chapter: 42, verse: 5 }, { chapter: 42, verse: 6 }] },
  44: {
    21: [{ chapter: 43, verse: 22 }],
    22: [{ chapter: 43, verse: 22 }],
    23: [{ chapter: 43, verse: 23 }],
    24: [{ chapter: 43, verse: 24 }],
    25: [{ chapter: 43, verse: 25 }],
    26: [{ chapter: 43, verse: 26 }],
  },
  53: { 1: [{ chapter: 52, verse: 1 }, { chapter: 52, verse: 2 }] },
  56: {
    10: [{ chapter: 55, verse: 11 }],
    11: [{ chapter: 55, verse: 11 }],
    12: [{ chapter: 55, verse: 12 }],
    13: [{ chapter: 55, verse: 13 }],
  },
  73: {
    22: [{ chapter: 72, verse: 22 }, { chapter: 72, verse: 23 }],
    23: [{ chapter: 72, verse: 23 }, { chapter: 72, verse: 24 }],
    24: [{ chapter: 72, verse: 24 }],
  },
  126: { 6: [{ chapter: 125, verse: 6 }, { chapter: 125, verse: 7 }] },
  136: { 26: [{ chapter: 135, verse: 26 }, { chapter: 135, verse: 27 }] },
}

const VUL_PSALM_VERSE_EXCEPTIONS: Readonly<
  Record<number, Readonly<Record<number, readonly VulgateSourceRef[]>>>
> = {
  2: { 12: [{ chapter: 2, verse: 12 }, { chapter: 2, verse: 13 }] },
  4: { 8: [{ chapter: 4, verse: 9 }, { chapter: 4, verse: 10 }] },
  13: {
    2: [{ chapter: 12, verse: 2 }, { chapter: 12, verse: 3 }],
    3: [{ chapter: 12, verse: 4 }],
    4: [{ chapter: 12, verse: 5 }],
    5: [{ chapter: 12, verse: 6 }],
    6: [{ chapter: 12, verse: 6 }],
  },
  16: {
    10: [{ chapter: 15, verse: 10 }],
    11: [{ chapter: 15, verse: 10 }],
  },
  44: {
    21: [{ chapter: 43, verse: 22 }],
    22: [{ chapter: 43, verse: 22 }],
    23: [{ chapter: 43, verse: 23 }],
    24: [{ chapter: 43, verse: 24 }],
    25: [{ chapter: 43, verse: 25 }],
    26: [{ chapter: 43, verse: 26 }],
  },
  53: { 1: [{ chapter: 52, verse: 1 }, { chapter: 52, verse: 2 }] },
  56: {
    10: [{ chapter: 55, verse: 11 }],
    11: [{ chapter: 55, verse: 11 }],
    12: [{ chapter: 55, verse: 12 }],
    13: [{ chapter: 55, verse: 13 }],
  },
  73: {
    22: [{ chapter: 72, verse: 22 }, { chapter: 72, verse: 23 }],
    23: [{ chapter: 72, verse: 23 }, { chapter: 72, verse: 24 }],
    24: [{ chapter: 72, verse: 24 }],
  },
}

const planCache = new Map<string, VulgatePsalmPlan>()

/**
 * The measured plan for one English psalm in one Vulgate-based edition, or
 * `null` when the chapter is outside the measured Psalter.
 *
 * The caller supplies the English chapter number it is displaying. Nothing here
 * accepts a source chapter: a source chapter cannot be turned back into an
 * English reference without ambiguity (Vulgate 113 serves both English 114 and
 * 115), which is exactly the lossy direction the old code took.
 */
export function vulgatePsalmPlan(
  englishChapter: number,
  edition: VulgatePsalterEdition,
): VulgatePsalmPlan | null {
  if (!Number.isInteger(englishChapter) || englishChapter < 1 || englishChapter > 150) return null
  const key = `${edition}:${englishChapter}`
  const cached = planCache.get(key)
  if (cached) return cached

  const entry = VULGATE_PSALM_TABLE[englishChapter]
  if (!entry) return null

  const rawSources =
    edition === 'VUL' ? (LATIN_SOURCE_OVERRIDES[englishChapter] ?? entry.sources) : entry.sources
  const sources: VulgateSourceRange[] = rawSources.map(([chapter, verseFrom, verseTo]) => ({
    chapter,
    verseFrom,
    verseTo,
  }))
  const exceptions =
    edition === 'VUL'
      ? (VUL_PSALM_VERSE_EXCEPTIONS[englishChapter] ?? {})
      : (DRA_PSALM_VERSE_EXCEPTIONS[englishChapter] ?? {})

  const plan: VulgatePsalmPlan = {
    englishChapter,
    edition,
    verseCount: entry.count,
    sources,
    titles: entry.titles.map(([chapter, verse]) => ({ chapter, verse })),
    exceptions,
    defaultVerse(englishVerse: number): VulgateSourceRef | null {
      if (
        !Number.isInteger(englishVerse) ||
        englishVerse < 1 ||
        englishVerse > entry.count ||
        exceptions[englishVerse]
      ) {
        return null
      }
      let remaining = englishVerse + entry.titles.length
      for (const source of sources) {
        const length = source.verseTo - source.verseFrom + 1
        if (remaining <= length) {
          return { chapter: source.chapter, verse: source.verseFrom + remaining - 1 }
        }
        remaining -= length
      }
      return null
    },
  }
  planCache.set(key, plan)
  return plan
}

/**
 * Every source verse that carries an English verse.
 *
 * `null` means the table cannot confirm the mapping. It never means "use the
 * same number": that is the defect this function replaces.
 */
export function vulgatePsalmVerseSources(
  plan: VulgatePsalmPlan,
  englishVerse: number,
): VulgateSourceRef[] | null {
  const exception = plan.exceptions[englishVerse]
  if (exception) return [...exception]
  const mapped = plan.defaultVerse(englishVerse)
  return mapped ? [mapped] : null
}

/** The distinct source chapters a psalm needs, in display order. */
export function vulgatePsalmChapterNumbers(englishChapter: number): number[] {
  const entry = VULGATE_PSALM_TABLE[englishChapter]
  if (!entry) return []
  return Array.from(new Set(entry.sources.map(([chapter]) => chapter)))
}

/** True when the Vulgate chapter number differs from the English one. */
export function vulgatePsalmIsRenumbered(englishChapter: number): boolean {
  const chapters = vulgatePsalmChapterNumbers(englishChapter)
  return chapters.length > 0 && !(chapters.length === 1 && chapters[0] === englishChapter)
}

/**
 * The last verse of each source chapter, measured from the table itself: the
 * largest `verseTo` any English psalm asks for. Every Vulgate psalm chapter is
 * consumed by at least one English psalm, so this is the chapter's length for
 * the purpose of deciding whether a source range covers a whole chapter.
 */
const SOURCE_CHAPTER_LAST_VERSE: ReadonlyMap<number, number> = (() => {
  const last = new Map<number, number>()
  for (const entry of Object.values(VULGATE_PSALM_TABLE)) {
    for (const [chapter, , verseTo] of entry.sources) {
      last.set(chapter, Math.max(last.get(chapter) ?? 0, verseTo))
    }
  }
  return last
})()

export interface VulgatePsalmSourcePart {
  chapter: number
  verseFrom: number
  verseTo: number
  /** True when the range is the whole source chapter. */
  wholeChapter: boolean
}

/**
 * The source chapter ranges a psalm covers, for display. English 23 is
 * `[{chapter: 22, wholeChapter: true}]`; English 115 is
 * `[{chapter: 113, verseFrom: 9, verseTo: 26, wholeChapter: false}]`; English
 * 116 is two whole chapters.
 */
export function vulgatePsalmSourceParts(plan: VulgatePsalmPlan): VulgatePsalmSourcePart[] {
  return plan.sources.map((source) => ({
    ...source,
    wholeChapter:
      source.verseFrom === 1 && source.verseTo === (SOURCE_CHAPTER_LAST_VERSE.get(source.chapter) ?? -1),
  }))
}

/**
 * A neutral, non-localised label such as `22` or `113:1–8` or `146 & 147`.
 * API responses use it; the reader builds the localised equivalent from the
 * same parts.
 */
export function vulgatePsalmSourceLabel(plan: VulgatePsalmPlan): string {
  return vulgatePsalmSourceParts(plan)
    .map((part) => (part.wholeChapter ? `${part.chapter}` : `${part.chapter}:${part.verseFrom}–${part.verseTo}`))
    .join(' & ')
}

/** The facts an API response attaches so a client can disclose the numbering. */
export interface VulgatePsalmDisclosure {
  edition: VulgatePsalterEdition
  englishChapter: number
  sourceChapters: number[]
  /** Neutral label, e.g. `22`, `113:1–8`, `146 & 147`. */
  sourceLabel: string
  renumbered: boolean
  complete: boolean
  missing: number[]
}

export function vulgatePsalmDisclosure(
  plan: VulgatePsalmPlan,
  missing: readonly number[] = [],
): VulgatePsalmDisclosure {
  return {
    edition: plan.edition,
    englishChapter: plan.englishChapter,
    sourceChapters: Array.from(new Set(plan.sources.map((source) => source.chapter))),
    sourceLabel: vulgatePsalmSourceLabel(plan),
    renumbered: vulgatePsalmIsRenumbered(plan.englishChapter),
    complete: missing.length === 0,
    missing: [...missing],
  }
}

/** A source verse with its served text. */
export interface VulgateSourceVerse {
  verse: number
  text: string
}

export interface VulgatePsalmChapter {
  englishChapter: number
  edition: VulgatePsalterEdition
  /** English-numbered verses, each assembled from its measured source verses. */
  verses: Array<{ verse: number; text: string; sources: VulgateSourceRef[] }>
  /** Superscription text, excluded from the verse flow. */
  titles: Array<{ chapter: number; verse: number; text: string }>
  /** English verse numbers whose source text was not returned by the provider. */
  missing: number[]
  complete: boolean
}

/**
 * Assemble an English-numbered chapter from the source chapters.
 *
 * `readChapter` is the caller's raw provider read (no versification). A verse
 * is included only when every source verse it needs is present and non-empty;
 * otherwise its English number is reported in `missing`. The chapter is never
 * padded with the requested verse number or a neighbouring verse.
 *
 * A superscription that is also part of an assembled verse (Psalm 53, where
 * the Vulgate prints the title and the first half of the verse in one verse) is
 * not repeated in `titles`.
 */
export async function assembleVulgatePsalmChapter(
  plan: VulgatePsalmPlan,
  readChapter: (
    chapter: number,
  ) => readonly VulgateSourceVerse[] | null | Promise<readonly VulgateSourceVerse[] | null>,
): Promise<VulgatePsalmChapter | null> {
  const byChapter = new Map<number, Map<number, string>>()
  for (const source of plan.sources) {
    if (byChapter.has(source.chapter)) continue
    const verses = await readChapter(source.chapter)
    if (!verses) return null
    byChapter.set(
      source.chapter,
      new Map(verses.filter((entry) => entry.text.trim()).map((entry) => [entry.verse, entry.text])),
    )
  }

  const verses: VulgatePsalmChapter['verses'] = []
  const missing: number[] = []
  const usedSourceKeys = new Set<string>()

  for (let verse = 1; verse <= plan.verseCount; verse++) {
    const sources = vulgatePsalmVerseSources(plan, verse)
    if (!sources) {
      missing.push(verse)
      continue
    }
    const parts: string[] = []
    let ok = true
    for (const source of sources) {
      const text = byChapter.get(source.chapter)?.get(source.verse)
      if (!text) {
        ok = false
        break
      }
      parts.push(text)
      usedSourceKeys.add(`${source.chapter}:${source.verse}`)
    }
    if (!ok) {
      missing.push(verse)
      continue
    }
    verses.push({ verse, text: parts.join(' ').replace(/\s+/g, ' ').trim(), sources })
  }

  const titles: VulgatePsalmChapter['titles'] = []
  for (const title of plan.titles) {
    if (usedSourceKeys.has(`${title.chapter}:${title.verse}`)) continue
    const text = byChapter.get(title.chapter)?.get(title.verse)
    if (text) titles.push({ ...title, text })
  }

  return {
    englishChapter: plan.englishChapter,
    edition: plan.edition,
    verses,
    titles,
    missing: missing.sort((a, b) => a - b),
    complete: missing.length === 0 && verses.length === plan.verseCount,
  }
}
