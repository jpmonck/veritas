/**
 * Honest script detection for the plain translate box.
 *
 * What this CAN do: say which writing system a pasted string is in. What it
 * CANNOT do is identify a language from a script, so it does not pretend to.
 *
 * The cases it deliberately refuses to collapse:
 *
 *  - **Hebrew vs Aramaic.** Both are written in the same square script. A
 *    pasted sentence does not reliably distinguish them, so the box says
 *    "Hebrew or Aramaic" and lets the reader override. It never asserts one.
 *  - **Ancient vs modern Greek.** The Greek script is the Greek script. The
 *    box reports Greek and does not claim Koine.
 *  - **Latin script.** English, French, Spanish and Latin share an alphabet,
 *    so "Latin alphabet" is the honest statement, not "English".
 *  - **Traditional vs Simplified Chinese.** Most characters are shared. The box
 *    only names a variant when the text contains characters that exist in ONE
 *    of the two standards and none from the other; otherwise it says the
 *    variant is undecidable and the picker is left to the reader.
 *
 * The detected SCRIPT still gives a correct BCP-47 tag for the text node:
 * `und-Hebr` for undecided Hebrew/Aramaic, `und-Hani` for undecided Chinese,
 * `und-Latn` for undecided Latin-script text. Nobody is told they typed a
 * language the detector cannot see.
 *
 * Detection is shared by the browser and the server so the label the reader
 * sees is computed by the same code that ran on the request.
 */
import type { BoxConcreteSource } from './languages'

export type BoxScript =
  | 'hebrew'
  | 'greek'
  | 'han'
  | 'kana'
  | 'latin'
  | 'arabic'
  | 'other'
  | 'none'

export type BoxDetectionFamily =
  | 'hebrew-aramaic'
  | 'greek'
  | 'chinese-simplified'
  | 'chinese-traditional'
  | 'chinese-ambiguous'
  | 'japanese'
  | 'latin-script'
  | 'arabic'
  | 'mixed'
  | 'other'
  | 'none'

export interface BoxDetection {
  family: BoxDetectionFamily
  script: BoxScript
  /** Every source language the text could honestly be, best first. */
  candidates: BoxConcreteSource[]
  /** True when more than one language (or written standard) is plausible. */
  ambiguous: boolean
  /** BCP-47 for the text node; `und-…` when the script cannot decide. */
  langTag: string
  dir: 'ltr' | 'rtl'
  /** i18n key for the reader-facing label. */
  labelKey: string
  /** Characters that justified a Chinese variant, for transparency. */
  evidence: string[]
}

const HEBREW = /[\u05D0-\u05EA\uFB1D-\uFB4F]/gu
const GREEK = /[\u0370-\u03FF\u1F00-\u1FFF]/gu
const HAN = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/gu
const KANA = /[\u3040-\u30FF\u31F0-\u31FF]/gu
const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/gu
const LATIN = /[A-Za-z\u00C0-\u024F]/gu

/**
 * Characters that exist in only one of the two Chinese standards.
 *
 * Kept conservative on purpose. Characters that are merely *more common* in one
 * standard (面, 里, 后, 与, 万, 征, 发) are excluded: using them would produce
 * the confident-but-wrong label this module exists to avoid.
 */
const SIMPLIFIED_ONLY = new Set(
  '这们个说国学书对时会儿为么过还进开关实应让认识语译读写爱义灵圣从间问显数据处点话谁请谢张'.split(''),
)
const TRADITIONAL_ONLY = new Set(
  '這們個說國學書對時會兒為麼過還進開關實應讓認識語譯讀寫愛義靈聖從間問顯數據處點話誰請謝張'.split(''),
)

function countOf(text: string, pattern: RegExp): number {
  return text.match(pattern)?.length ?? 0
}

function uniqueChars(text: string, set: Set<string>): string[] {
  const found = new Set<string>()
  for (const char of text) if (set.has(char)) found.add(char)
  return [...found].slice(0, 5)
}

function chineseDetection(text: string): BoxDetection {
  const simplified = uniqueChars(text, SIMPLIFIED_ONLY)
  const traditional = uniqueChars(text, TRADITIONAL_ONLY)

  if (simplified.length > 0 && traditional.length === 0) {
    return {
      family: 'chinese-simplified',
      script: 'han',
      candidates: ['zh-Hans'],
      ambiguous: false,
      langTag: 'zh-Hans',
      dir: 'ltr',
      labelKey: 'translate.box.detected.chineseSimplified',
      evidence: simplified,
    }
  }
  if (traditional.length > 0 && simplified.length === 0) {
    return {
      family: 'chinese-traditional',
      script: 'han',
      candidates: ['zh-Hant'],
      ambiguous: false,
      langTag: 'zh-Hant',
      dir: 'ltr',
      labelKey: 'translate.box.detected.chineseTraditional',
      evidence: traditional,
    }
  }
  return {
    family: 'chinese-ambiguous',
    script: 'han',
    candidates: ['zh-Hant', 'zh-Hans'],
    ambiguous: true,
    langTag: 'und-Hani',
    dir: 'ltr',
    labelKey: 'translate.box.detected.chineseAmbiguous',
    evidence: [...simplified, ...traditional].slice(0, 5),
  }
}

export function detectBoxScript(input: string): BoxDetection {
  const text = (input ?? '').slice(0, 20_000)

  const counts = {
    hebrew: countOf(text, HEBREW),
    greek: countOf(text, GREEK),
    han: countOf(text, HAN),
    kana: countOf(text, KANA),
    latin: countOf(text, LATIN),
    arabic: countOf(text, ARABIC),
  }
  const total = Object.values(counts).reduce((sum, value) => sum + value, 0)

  if (total === 0) {
    return {
      family: 'none',
      script: 'none',
      candidates: [],
      ambiguous: false,
      langTag: 'und',
      dir: 'ltr',
      labelKey: 'translate.box.detected.none',
      evidence: [],
    }
  }

  const ranked = (Object.entries(counts) as Array<[BoxScript, number]>).sort(
    (a, b) => b[1] - a[1],
  )
  const [dominantScript, dominantCount] = ranked[0]
  const second = ranked[1]?.[1] ?? 0

  // Two substantial scripts means the text is quoting more than one language.
  // Saying "Hebrew" for a Hebrew clause followed by an English gloss would be a
  // confident label the text does not support.
  if (second > 0 && dominantCount * 3 < total * 2) {
    return {
      family: 'mixed',
      script: 'other',
      candidates: [],
      ambiguous: true,
      langTag: 'und',
      dir: 'ltr',
      labelKey: 'translate.box.detected.mixed',
      evidence: [],
    }
  }

  switch (dominantScript) {
    case 'hebrew':
      return {
        family: 'hebrew-aramaic',
        script: 'hebrew',
        // Aramaic is the second candidate on purpose: the square script does
        // not separate them, and asserting Hebrew would be a guess.
        candidates: ['hebrew', 'aramaic'],
        ambiguous: true,
        langTag: 'und-Hebr',
        dir: 'rtl',
        labelKey: 'translate.box.detected.hebrewAramaic',
        evidence: [],
      }
    case 'greek':
      return {
        family: 'greek',
        script: 'greek',
        candidates: ['greek'],
        ambiguous: false,
        langTag: 'el',
        dir: 'ltr',
        labelKey: 'translate.box.detected.greek',
        evidence: [],
      }
    case 'kana':
      return {
        family: 'japanese',
        script: 'kana',
        candidates: [],
        ambiguous: false,
        langTag: 'ja',
        dir: 'ltr',
        labelKey: 'translate.box.detected.japanese',
        evidence: [],
      }
    case 'han':
      return chineseDetection(text)
    case 'arabic':
      return {
        family: 'arabic',
        script: 'arabic',
        candidates: [],
        ambiguous: false,
        langTag: 'ar',
        dir: 'rtl',
        labelKey: 'translate.box.detected.arabic',
        evidence: [],
      }
    case 'latin':
      return {
        family: 'latin-script',
        script: 'latin',
        // Four languages share these letters. The list is the honest answer.
        candidates: ['en', 'fr', 'es', 'latin'],
        ambiguous: true,
        langTag: 'und-Latn',
        dir: 'ltr',
        labelKey: 'translate.box.detected.latinScript',
        evidence: [],
      }
    default:
      return {
        family: 'other',
        script: 'other',
        candidates: [],
        ambiguous: true,
        langTag: 'und',
        dir: 'ltr',
        labelKey: 'translate.box.detected.other',
        evidence: [],
      }
  }
}

/** At least one letter in any script the box knows or accepts. */
export function hasTranslatableLetters(input: string): boolean {
  const text = input ?? ''
  return (
    countOf(text, HEBREW) +
      countOf(text, GREEK) +
      countOf(text, HAN) +
      countOf(text, KANA) +
      countOf(text, ARABIC) +
      countOf(text, LATIN) >
    0
  )
}
