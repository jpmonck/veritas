/**
 * The query set for `scripts/lexicon-ranking-benchmark.ts`, kept out of the
 * script so the recording and the test that checks its evidence read the same
 * list.
 *
 * Each entry names the language whose tab a reader would use and the entry the
 * reader is presumably after. The same English word appears under more than one
 * language on purpose: `beginning` must resolve to H7225 on the Hebrew tab and
 * to a G-number on the Greek tab, and pairing the two is what proves a
 * recording did not mix them up.
 */

export interface BenchmarkQuery {
  language: 'hebrew' | 'greek' | 'aramaic'
  q: string
  /** The entry a reader is presumably after, for the before/after table. */
  expect?: string
  /**
   * Highest acceptable 1-based position of `expect` in the *full* result list,
   * not just the recorded top ten. A move inside the top ten is still a move,
   * and the recording must be able to show it.
   */
  maxRank?: number
  /**
   * Numbers that must not be the first hit. Recorded because they were the
   * first hit of a defect this set pins, so the defect cannot come back
   * silently.
   */
  forbidTop?: string[]
  note?: string
}

export const BENCHMARK_QUERIES: BenchmarkQuery[] = [
  // English glosses, common.
  { language: 'hebrew', q: 'beginning', expect: 'H7225', maxRank: 1, note: 'Genesis 1:1 word' },
  { language: 'hebrew', q: 'brother', expect: 'H251' },
  { language: 'hebrew', q: 'head', expect: 'H7218' },
  { language: 'hebrew', q: 'morning', expect: 'H1242' },
  { language: 'hebrew', q: 'lord', expect: 'H113' },
  { language: 'hebrew', q: 'first', expect: 'H7223' },
  { language: 'hebrew', q: 'east', expect: 'H6924' },
  { language: 'hebrew', q: 'heavens', expect: 'H8064' },
  { language: 'hebrew', q: 'earth', expect: 'H776', note: 'head gloss is "land"; "earth" is in its outline' },
  { language: 'hebrew', q: 'create', expect: 'H1254' },
  { language: 'hebrew', q: 'light', expect: 'H216', maxRank: 1 },
  { language: 'hebrew', q: 'covenant', expect: 'H1285', maxRank: 3, note: 'YHWH and karat also carry the word in the head line' },
  { language: 'hebrew', q: 'spirit', expect: 'H7307' },
  { language: 'hebrew', q: 'peace', expect: 'H7965' },
  { language: 'hebrew', q: 'mercy', expect: 'H2617' },
  { language: 'hebrew', q: 'glory', expect: 'H3519' },
  // English glosses, rarer.
  { language: 'hebrew', q: 'sackcloth', expect: 'H8242' },
  { language: 'hebrew', q: 'abomination', expect: 'H8441' },
  { language: 'hebrew', q: 'cleave', note: 'rare verb, split senses' },
  // Deliberately ambiguous single English words. Each one was led by a phonetic
  // coincidence before the spelling band was split.
  { language: 'hebrew', q: 'love', expect: 'H157' },
  { language: 'hebrew', q: 'day', expect: 'H3117', maxRank: 3, note: 'H1767 is literally transliterated "day" ("sufficiency")' },
  { language: 'hebrew', q: 'hand', expect: 'H3027' },
  { language: 'hebrew', q: 'said', expect: 'H559', forbidTop: ['H6666', 'H6664'], note: 'H559 stores "to say"; "said" needs stemming, so only the junk leaders are asserted away' },
  { language: 'hebrew', q: 'father', expect: 'H1', maxRank: 1 },
  { language: 'hebrew', q: 'law', expect: 'H8451', maxRank: 10, note: 'the reported defect: 39 of 40 rows were band-1 prefix artifacts' },
  { language: 'hebrew', q: 'sin', expect: 'H2403', maxRank: 3 },
  { language: 'hebrew', q: 'son', expect: 'H1121', maxRank: 3 },
  // Transliterations (also covered by the fused-form contract).
  { language: 'hebrew', q: 'bereshit', expect: 'H7225', maxRank: 1 },
  { language: 'hebrew', q: "b'reshit", expect: 'H7225', maxRank: 1 },
  { language: 'hebrew', q: 'bərēšîṯ', expect: 'H7225', maxRank: 1 },
  { language: 'hebrew', q: 'Bereshit', expect: 'H7225', maxRank: 1 },
  { language: 'hebrew', q: 'reshit', expect: 'H7225', maxRank: 1 },
  { language: 'hebrew', q: 'hashamayim', expect: 'H8064', maxRank: 1 },
  { language: 'hebrew', q: 'hesed', expect: 'H2617' },
  { language: 'hebrew', q: 'shalom', expect: 'H7965' },
  { language: 'hebrew', q: 'elohim', expect: 'H430' },
  { language: 'hebrew', q: 'torah', expect: 'H8451' },
  // Strong's numbers: must be exactly one row.
  { language: 'hebrew', q: 'H7225', expect: 'H7225', maxRank: 1 },
  { language: 'hebrew', q: 'h7225', expect: 'H7225', maxRank: 1 },
  { language: 'hebrew', q: 'H430', expect: 'H430', maxRank: 1 },
  { language: 'hebrew', q: 'H1254', expect: 'H1254', maxRank: 1 },
  // Lemmas in the original script.
  { language: 'hebrew', q: 'רֵאשִׁית', expect: 'H7225' },
  { language: 'hebrew', q: 'אֱלֹהִים', expect: 'H430' },
  { language: 'hebrew', q: 'אָח', expect: 'H251' },
  // Greek: glosses, transliterations, numbers. These queries share their text
  // with Hebrew ones above, and their expected entries are G-numbers.
  { language: 'greek', q: 'beginning', expect: 'G746' },
  { language: 'greek', q: 'love', expect: 'G26' },
  { language: 'greek', q: 'word', expect: 'G3056' },
  { language: 'greek', q: 'grace', expect: 'G5485' },
  { language: 'greek', q: 'faith', expect: 'G4102' },
  { language: 'greek', q: 'light', expect: 'G5457' },
  { language: 'greek', q: 'life', expect: 'G2222' },
  { language: 'greek', q: 'day', expect: 'G2250' },
  { language: 'greek', q: 'logos', expect: 'G3056' },
  { language: 'greek', q: 'agape', expect: 'G26' },
  { language: 'greek', q: 'charis', expect: 'G5485' },
  { language: 'greek', q: 'λόγος', expect: 'G3056' },
  { language: 'greek', q: 'G3056', expect: 'G3056', maxRank: 1 },
  { language: 'greek', q: 'G26', expect: 'G26', maxRank: 1 },
  // Aramaic.
  { language: 'aramaic', q: 'king', expect: 'H4430' },
  { language: 'aramaic', q: 'son', expect: 'H1247' },
  // Typos: the phonetic path must stay useful.
  { language: 'hebrew', q: 'chesed', expect: 'H2617', maxRank: 1, note: 'sound-key spelling of hesed' },
  { language: 'greek', q: 'logoz', expect: 'G3056', maxRank: 1, note: 'one-edit typo of logos' },
]
