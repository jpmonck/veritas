/**
 * One place that decides which BCP 47 tag an original-language run carries.
 *
 * Why this module exists
 * ----------------------
 * The document language of every page here is English. A screen reader reads
 * untagged text in the document's voice, so `<h1>λόγος</h1>` under
 * `lang="en-AU"` is pronounced as English letters. The lexicon is the one place
 * where original-language text is the content rather than a quotation, and the
 * tag had been added ad hoc: the entry headword got one, the breadcrumb lemma,
 * the cognates, the gloss runs and every imported reference-work body did not.
 * Scattering `<span lang="…">` across a dozen components is how that happened
 * the first time, so the mapping and the run splitting live here and the
 * components ask for props instead of writing tags.
 *
 * What the tags mean here
 * -----------------------
 *  · Hebrew → `he`; Aramaic → `arc`. The corpus does distinguish the two at the
 *    entry level (`hebrew_words` / `aramaic_words`, `language: 'aramaic'`), and
 *    a page that knows which one it is passes that in. Inside an imported
 *    reference-work body there is no per-word language: Hebrew and Aramaic
 *    share the square script, so a run detected from the characters alone is
 *    tagged `he`. That is the honest limit of the stored data — tagging every
 *    square-script run inside BDB `arc` would mislabel the Hebrew citations,
 *    which are the majority.
 *  · Greek → `grc`. `el` would claim Modern Greek pronunciation for a text
 *    written without modern orthography.
 *  · Latin → `la`. Used only where the data says Latin (the curated Vulgate
 *    entries, the language courses). Latin words inside English philology
 *    ("Lat. oratio, sermo") are left untagged on purpose: Latin script cannot be
 *    told apart from English or from a transliteration without a dictionary,
 *    and mistagging English prose as Latin is worse than leaving those few
 *    words in the document voice.
 *
 * `dir` is returned with the tag but is only for a run displayed on its own.
 * Setting `dir="rtl"` on a Hebrew phrase inside an English sentence moves the
 * punctuation that follows it, which is a reordering, not a language claim.
 *
 * When a caller passes the entry's own language to `scriptRuns`, a square-script
 * run is tagged `arc` for an Aramaic entry. That override is only for text that
 * is the entry's own word (the breadcrumb crumb). It is deliberately not used
 * for gloss prose: an Aramaic entry's gloss can quote the Hebrew cognate (H4430
 * מֶ֫לֶךְ cites H4428), and the letters cannot say which is which.
 */

export type ScriptLanguage = 'hebrew' | 'aramaic' | 'greek' | 'latin'

export interface ScriptTag {
  /** BCP 47 primary language subtag. */
  lang: string
  /** The direction of a run displayed on its own, never of an inline run. */
  dir: 'ltr' | 'rtl'
}

const TAGS: Record<ScriptLanguage, ScriptTag> = {
  hebrew: { lang: 'he', dir: 'rtl' },
  aramaic: { lang: 'arc', dir: 'rtl' },
  greek: { lang: 'grc', dir: 'ltr' },
  latin: { lang: 'la', dir: 'ltr' },
}

/** The tag for a language name the corpus uses, or `undefined` for anything else. */
export function scriptTag(language: string | null | undefined): ScriptTag | undefined {
  if (!language) return undefined
  const key = language.trim().toLowerCase() as ScriptLanguage
  return Object.prototype.hasOwnProperty.call(TAGS, key) ? TAGS[key] : undefined
}

export interface OriginalLanguageProps {
  lang?: string
  dir?: 'ltr' | 'rtl'
}

/**
 * Props to spread onto the element that already holds the text.
 *
 * `direction` is for a run displayed on its own (an entry headword, a token
 * tile). Leave it off for anything inline in English prose or a breadcrumb.
 * An unknown language yields `{}`, so a caller never has to branch.
 */
export function scriptProps(
  language: string | null | undefined,
  options: { direction?: boolean } = {},
): OriginalLanguageProps {
  const tag = scriptTag(language)
  if (!tag) return {}
  return options.direction ? { lang: tag.lang, dir: tag.dir } : { lang: tag.lang }
}

const HEBREW = /\p{Script=Hebrew}/u
const GREEK = /\p{Script=Greek}/u
const MARK = /\p{M}/u

type RunClass = 'hebrew' | 'greek' | 'other'

function classOf(character: string): RunClass {
  if (HEBREW.test(character)) return 'hebrew'
  if (GREEK.test(character)) return 'greek'
  return 'other'
}

export interface ScriptRun {
  text: string
  /** Present only when the run is Hebrew or Greek script. */
  tag?: ScriptTag
}

/**
 * Split stored text into the runs a screen reader should hear differently.
 *
 * A run is a maximal stretch of one original script. Combining marks that
 * Unicode classifies as inherited (a decomposed Greek accent, U+0300–U+036F)
 * stay with the run they follow; Hebrew points are inside the Hebrew block and
 * need no special case. Whitespace between two runs of the same script is
 * absorbed, so `Ἐν ἀρχῇ` is one span rather than three.
 *
 * The returned text is the input, character for character: this function only
 * decides where the boundaries are, never rewrites the corpus.
 *
 * `language` is optional and refines one thing the characters cannot: when it is
 * Aramaic, a square-script run is tagged `arc` rather than the `he` default.
 */
export function scriptRuns(text: string, language?: string | null): ScriptRun[] {
  if (!text) return []

  const characters = Array.from(text)
  const classes: RunClass[] = []
  for (let index = 0; index < characters.length; index += 1) {
    const character = characters[index]
    let cls = classOf(character)
    // An inherited combining mark belongs to whatever it modifies. If nothing
    // original precedes it, it is ordinary text.
    if (cls === 'other' && MARK.test(character) && index > 0 && classes[index - 1] !== 'other') {
      cls = classes[index - 1]
    }
    classes.push(cls)
  }

  const groups: { start: number; end: number; cls: RunClass }[] = []
  for (let index = 0; index < classes.length; index += 1) {
    const last = groups[groups.length - 1]
    if (last && last.cls === classes[index]) last.end = index + 1
    else groups.push({ start: index, end: index + 1, cls: classes[index] })
  }

  // A whitespace-only gap between two runs of one script stays inside it:
  // "Ἐν ἀρχῇ" is one phrase, not three spans. A gap between two different
  // scripts is left alone, so the boundary is where the reader switches voice.
  const merged: typeof groups = []
  for (let index = 0; index < groups.length; index += 1) {
    const group = groups[index]
    const next = groups[index + 1]
    const previous = merged[merged.length - 1]
    const whitespaceOnly = characters.slice(group.start, group.end).join('').trim() === ''
    if (
      group.cls === 'other' &&
      whitespaceOnly &&
      previous &&
      previous.cls !== 'other' &&
      next &&
      next.cls === previous.cls
    ) {
      previous.end = next.end
      index += 1
      continue
    }
    merged.push({ ...group })
  }

  // A caller that knows the entry's own language can refine the square script,
  // which the characters alone cannot tell apart: an Aramaic entry's word is
  // `arc` even though it is written in the same letters as Hebrew.
  const squareScript = scriptTag(language)?.lang === 'arc' ? TAGS.aramaic : undefined

  return merged.map((group) => {
    const runText = characters.slice(group.start, group.end).join('')
    if (group.cls === 'other') return { text: runText }
    if (group.cls === 'hebrew' && squareScript) return { text: runText, tag: squareScript }
    return { text: runText, tag: TAGS[group.cls] }
  })
}

/** True when the text contains at least one Hebrew or Greek character. */
export function hasOriginalScript(text: string): boolean {
  return HEBREW.test(text) || GREEK.test(text)
}
