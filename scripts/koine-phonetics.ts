/**
 * Koine (Strong's-style) respelling for the Greek course sounds.
 *
 * The lexicon (`greek_words.phonetic`) carries the <pronunciation> field of the
 * public-domain Strong's Greek dictionary (1890), repaired in
 * supabase/migrations/20261021110000_repair_greek_phonetic.sql. The lessons
 * historically used a different, Erasmian-flavoured respelling. This module
 * re-renders a lesson `sound` from the Greek `form` using the Strong's
 * convention, while keeping the lesson's word count, syllable count, syllable
 * boundaries and stress position.
 *
 * Convention (see docs/data/original-language/greek-pronunciation.md):
 *   α a   ε e   η ay   ι i/ee   ο o   υ oo   ω o
 *   αι ahee   ει i/ee   οι oy   υι wee   αυ ow   ευ yoo   ου oo   ηυ ay-oo
 *   β b  γ g  δ d  ζ dz  θ th  κ k  λ l  μ m  ν n  ξ x  π p  ρ r  σ/ς s
 *   τ t  φ f  χ kh  ψ ps
 *   rough breathing h (ῥ hr); γ before γ/κ/χ/ξ = ng
 *   final -ης -ace, -ως -oce, -ους -ooce, -εις -ice
 *
 * The converter is deliberately conservative: when the Greek form and the
 * existing sound do not have the same words, the same syllable count, or one
 * vowel nucleus per syllable, it returns `ok: false` and the caller leaves the
 * string untouched. It never guesses.
 */

export interface KoineConversion {
  ok: boolean
  value?: string
  reason?: string
}

const VOWEL: Record<string, string> = {
  α: 'a',
  ε: 'e',
  η: 'ay',
  ι: 'i',
  ο: 'o',
  υ: 'u',
  ω: 'o',
}

const CONSONANT: Record<string, string> = {
  β: 'b',
  γ: 'g',
  δ: 'd',
  ζ: 'dz',
  θ: 'th',
  κ: 'k',
  λ: 'l',
  μ: 'm',
  ν: 'n',
  ξ: 'x',
  π: 'p',
  ρ: 'r',
  σ: 's',
  ς: 's',
  τ: 't',
  φ: 'f',
  χ: 'kh',
  ψ: 'ps',
}

const DIGRAPH: Record<string, string[]> = {
  ου: ['u'],
  αι: ['ai'],
  ει: ['i'],
  οι: ['oi'],
  υι: ['wee'],
  αυ: ['au'],
  ευ: ['eu'],
  ηυ: ['ayoo'],
}

const VOWEL_TOKENS = new Set(['a', 'e', 'i', 'o', 'u', 'ay', 'ai', 'oi', 'au', 'eu', 'wee', 'ayoo'])

/** Phoneme tokens for a Greek word, in Strong's Koine convention. */
export function greekPhonemes(form: string): string[] {
  const nfd = form.toLowerCase().normalize('NFD')
  let rough = false
  let word = ''
  for (const char of Array.from(nfd)) {
    // Keep a barrier at a diaeresis so αϊ is not read as the αι digraph. The
    // combining mark follows its base letter in NFD, so move the barrier in
    // front of the vowel that carries it.
    if (char === '\u0308') {
      if (word) word = `${word.slice(0, -1)}|${word.slice(-1)}`
      continue
    }
    if (/[\u0300-\u036f\u0345]/.test(char)) {
      if (char === '\u0314') rough = true
      continue
    }
    if (/[α-ω]/.test(char)) word += char
  }

  const tokens: string[] = []
  let index = 0
  let initial = true
  while (index < word.length) {
    if (word[index] === '|') {
      index += 1
      continue
    }

    let matched = false
    for (const [digraph, phonemes] of Object.entries(DIGRAPH)) {
      if (word.startsWith(digraph, index)) {
        tokens.push(...phonemes)
        index += digraph.length
        matched = true
        break
      }
    }
    if (matched) {
      initial = false
      continue
    }

    const char = word[index]
    const next = word[index + 1]
    if (char === 'γ' && next && 'γκχξ'.includes(next)) {
      tokens.push('ng')
      index += 1
      initial = false
      continue
    }
    if (char === 'γ' && next && 'εηι'.includes(next)) {
      // Strong's distinguishes the front-vowel gamma: γένος ghen-os,
      // γίνομαι ghin-om-ahee, but γυνή goo-nay (upsilon stays hard g).
      tokens.push('gh')
      index += 1
      initial = false
      continue
    }
    if (char === 'ρ' && initial) {
      tokens.push(rough ? 'hr' : 'r')
      index += 1
      rough = false
      initial = false
      continue
    }

    if (VOWEL[char]) tokens.push(VOWEL[char])
    else if (CONSONANT[char]) tokens.push(CONSONANT[char])
    else tokens.push(char)

    initial = false
    index += 1
  }

  if (word && VOWEL[word[0]] && rough) tokens.unshift('h')
  return tokens
}

/**
 * Tokens for an existing lesson respelling. This understands the house
 * spellings (ay, ow, oy, ahee, kh, th, ph, z, oo, ee ...) well enough to count
 * nuclei and codas; it is not used to produce output.
 */
const SOUND_RULES: Array<[RegExp, string[]]> = [
  [/^ayoo/, ['ayoo']],
  [/^wee/, ['wee']],
  [/^ahee/, ['ai']],
  [/^yoo/, ['eu']],
  [/^yew/, ['eu']],
  [/^eye/, ['i']],
  [/^ew/, ['eu']],
  [/^eu/, ['eu']],
  [/^ei/, ['i']],
  [/^ey/, ['i']],
  [/^ie/, ['ai']],
  [/^oe/, ['o']],
  [/^au/, ['au']],
  [/^aw/, ['au']],
  [/^ow/, ['au']],
  [/^oy/, ['oi']],
  [/^oi/, ['ai']],
  [/^ou/, ['u']],
  [/^oo/, ['u']],
  [/^ü/, ['u']],
  [/^ane/, ['ay', 'n']],
  [/^one/, ['o', 'n']],
  [/^ore/, ['o', 'r']],
  [/^ace/, ['ay', 's']],
  [/^ahce/, ['a', 's']],
  [/^ece/, ['e', 's']],
  [/^ice/, ['i', 's']],
  [/^oce/, ['o', 's']],
  [/^ee/, ['i']],
  [/^ay/, ['ay']],
  [/^ai/, ['ai']],
  [/^ah/, ['a']],
  [/^eh/, ['e']],
  [/^oh/, ['o']],
  [/^ye/, ['i']],
  [/^kh/, ['kh']],
  [/^ch/, ['kh']],
  [/^gh/, ['g']],
  [/^th/, ['th']],
  [/^ph/, ['f']],
  [/^ps/, ['ps']],
  [/^dz/, ['dz']],
  [/^z/, ['dz']],
  [/^ng/, ['ng']],
  [/^hr/, ['hr']],
  [/^ks/, ['x']],
  [/^x/, ['x']],
  [/^[bcdfgklmnpqrstv]/, []],
]

function soundTokens(syllable: string): string[] {
  const source = syllable.toLowerCase()
  const tokens: string[] = []
  let index = 0
  while (index < source.length) {
    const rest = source.slice(index)
    let matched = false
    for (const [pattern, phonemes] of SOUND_RULES) {
      const match = pattern.exec(rest)
      if (!match) continue
      if (phonemes.length) tokens.push(...phonemes)
      else tokens.push(match[0])
      index += match[0].length
      matched = true
      break
    }
    if (matched) continue

    const char = source[index]
    if ('aeiou'.includes(char)) tokens.push(char)
    else if (char === 'y') tokens.push('i')
    else tokens.push(char)
    index += 1
  }
  return tokens
}

interface ParsedSoundWord {
  syllables: string[][]
  stressed: boolean[]
  codas: number[]
}

function parseSoundWord(sound: string): ParsedSoundWord | null {
  const raw = sound.split('-')
  const syllables = raw.map(soundTokens)
  const stressed = raw.map((syllable) => /[A-Z]/.test(syllable))
  const codas: number[] = []
  for (const tokens of syllables) {
    const nuclei = tokens
      .map((token, index) => (VOWEL_TOKENS.has(token) ? index : -1))
      .filter((index) => index >= 0)
    // One nucleus per syllable is the invariant the converter can preserve.
    if (nuclei.length !== 1) return null
    codas.push(tokens.length - 1 - nuclei[0])
  }
  return { syllables, stressed, codas }
}

const RENDER: Record<string, string> = {
  a: 'a',
  e: 'e',
  i: 'ee',
  o: 'o',
  u: 'oo',
  ay: 'ay',
  ai: 'ahee',
  oi: 'oy',
  au: 'ow',
  eu: 'yoo',
  wee: 'wee',
  ayoo: 'ayoo',
  w: 'w',
  h: 'h',
  kh: 'kh',
  th: 'th',
  f: 'f',
  dz: 'dz',
  ps: 'ps',
  x: 'x',
  ng: 'ng',
}

function render(tokens: string[], codaLength: number): string {
  let out = ''
  for (const token of tokens) {
    if (token === 'i') out += codaLength > 0 ? 'i' : 'ee'
    else out += RENDER[token] ?? token
  }
  return out
}

function bareForm(form: string): string {
  return form
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u0345]/g, '')
    .toLowerCase()
}

function applyFinalSuffix(rendered: string, form: string): string {
  const bare = bareForm(form)
  // Strong's gives the common words εἰς / εἷς the respelling "ice" / "hice",
  // not the literal ει + ς ("is"/"his").
  if (bare === 'εις' && rendered.endsWith('is')) return `${rendered.slice(0, -2)}ice`
  // Ἰησοῦς keeps its -oos in Strong's; the -ους case ending is "ooce".
  if (bare === 'ιησους') return rendered
  const ending = bare.match(/(ης|ως|ους|αις|οις|ευς|εις)$/)?.[1]
  // Pronouns such as οὓς / πούς are not the -ους case ending.
  const suffixable = bare.length > 3
  if (suffixable && ending === 'ης' && rendered.endsWith('ays')) return `${rendered.slice(0, -3)}ace`
  if (suffixable && ending === 'ως' && rendered.endsWith('os')) return `${rendered.slice(0, -2)}oce`
  if (suffixable && ending === 'ους' && rendered.endsWith('oos')) return `${rendered.slice(0, -3)}ooce`
  if (suffixable && ending === 'αις' && rendered.endsWith('ahees')) return `${rendered.slice(0, -5)}aheece`
  if (suffixable && ending === 'οις' && rendered.endsWith('oys')) return `${rendered.slice(0, -3)}oice`
  if (suffixable && ending === 'ευς' && rendered.endsWith('yoos')) return `${rendered.slice(0, -4)}yooce`
  if (suffixable && ending === 'εις' && rendered.endsWith('is')) return `${rendered.slice(0, -2)}ice`
  return rendered
}

/**
 * Erasmian lesson strings split ευ / ηυ over two syllables ("PNEH-oo-ma",
 * "e-LEH-oo-se-tai"). Koine ευ is one syllable, so the two syllables are
 * joined. This is the single documented exception to "never move a syllable
 * boundary", and it only fires when the Greek form actually contains the
 * digraph. Returns null when the sound does not use the split spelling.
 */
function collapseEpsilonUpsilon(form: string, sound: string): string | null {
  const bareForm = form.normalize('NFD').replace(/[\u0300-\u036f\u0345]/g, '')
  if (!bareForm.includes('ευ') && !bareForm.includes('ηυ')) return null
  const syllables = sound.split('-')
  const merged: string[] = []
  let changed = false
  for (let index = 0; index < syllables.length; index += 1) {
    const syllable = syllables[index]
    const next = syllables[index + 1]
    if (!next) {
      merged.push(syllable)
      continue
    }
    const match = /^(.*?)(eh|EH)$/.exec(syllable)
    const continuation = /^(oo|OO|u|U|yoo|YOO)/.test(next)
    if (!match || !continuation) {
      merged.push(syllable)
      continue
    }
    const stem = match[1]
    const stressed = /[A-Z]/.test(syllable) || /[A-Z]/.test(next)
    merged.push(`${stem}${stressed ? 'YOO' : 'yoo'}${next.replace(/^(oo|OO|u|U|yoo|YOO)/, '')}`)
    index += 1
    changed = true
  }
  return changed ? merged.join('-') : null
}

function convertWord(form: string, sound: string): KoineConversion {
  const tokens = greekPhonemes(form)
  const nuclei = tokens
    .map((token, index) => (VOWEL_TOKENS.has(token) ? index : -1))
    .filter((index) => index >= 0)
  if (!nuclei.length) return { ok: false, reason: 'no-vowels' }

  const parsed = parseSoundWord(collapseEpsilonUpsilon(form, sound) ?? sound)
  if (!parsed) return { ok: false, reason: 'syllable-structure' }

  const count = parsed.syllables.length
  if (nuclei.length !== count) {
    return { ok: false, reason: `syllable-count:${count}->${nuclei.length}` }
  }

  const groups: string[][] = []
  let start = 0
  for (let index = 0; index < count; index += 1) {
    const nucleusIndex = nuclei[index]
    const before = tokens.slice(start, nucleusIndex)
    const nucleus = tokens[nucleusIndex]
    const nextNucleus = index + 1 < count ? nuclei[index + 1] : tokens.length
    const after = tokens.slice(nucleusIndex + 1, nextNucleus)
    const codaLength = Math.min(after.length, parsed.codas[index])
    groups.push([...before, nucleus, ...after.slice(0, codaLength)])
    start = nucleusIndex + 1 + codaLength
  }

  const consumed = groups.reduce((total, group) => total + group.length, 0)
  if (consumed < tokens.length) groups[count - 1].push(...tokens.slice(consumed))

  const syllables = groups.map((group, index) => {
    const nucleusIndex = group.findIndex((token) => VOWEL_TOKENS.has(token))
    let syllable = render(group, group.length - 1 - nucleusIndex)
    if (index === count - 1) syllable = applyFinalSuffix(syllable, form)
    if (parsed.stressed[index]) syllable = syllable.toUpperCase()
    return syllable
  })

  return { ok: true, value: syllables.join('-') }
}

/** Convert a lesson `sound` for a Greek `form`, preserving words and syllables. */
export function convertGreekSound(form: string, sound: string): KoineConversion {
  const formWords = form.trim().split(/\s+/).filter(Boolean)
  const soundWords = sound.trim().split(/\s+/).filter(Boolean)
  if (formWords.length !== soundWords.length) {
    return { ok: false, reason: `word-count:${soundWords.length}->${formWords.length}` }
  }

  const converted: string[] = []
  for (let index = 0; index < formWords.length; index += 1) {
    const result = convertWord(formWords[index], soundWords[index])
    if (!result.ok) {
      return { ok: false, reason: `word-${index + 1}:${result.reason}` }
    }
    converted.push(result.value as string)
  }
  return { ok: true, value: converted.join(' ') }
}

/** Canonical phoneme string used for back-testing (notation-insensitive). */
export function canonicalPhonemes(respelling: string): string {
  const tokens = respelling
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, ' ')
    .trim()
    .split(/\s+/)
    .flatMap((word) => {
      let bare = word
      const suffix: string[] = []
      const endings: Array<[RegExp, string[]]> = [
        [/euce$/, ['eu', 's']],
        [/yooce$/, ['eu', 's']],
        [/ooce$/, ['u', 's']],
        [/ace$/, ['ay', 's']],
        [/ice$/, ['i', 's']],
        [/oce$/, ['o', 's']],
        [/ane$/, ['ay', 'n']],
        [/one$/, ['o', 'n']],
        [/ore$/, ['o', 'r']],
        [/oos$/, ['u', 's']],
        [/yoos$/, ['eu', 's']],
        [/is$/, ['i', 's']],
        [/us$/, ['u', 's']],
      ]
      for (const [pattern, tokens] of endings) {
        if (!pattern.test(bare)) continue
        bare = bare.replace(pattern, '')
        suffix.push(...tokens)
        break
      }
      return [...bare.split('-').flatMap(soundTokens), ...suffix]
    })

  const merged: string[] = []
  for (const token of tokens) {
    // Strong's writes the ζ affricate as d + z when it straddles a syllable.
    if (token === 'dz' && merged[merged.length - 1] === 'd') merged[merged.length - 1] = 'dz'
    else merged.push(token)
  }
  return merged.join(' ')
}

/** True when two respellings denote the same Koine phonemes. */
export function samePronunciation(a: string, b: string): boolean {
  return canonicalPhonemes(a) === canonicalPhonemes(b)
}

export function isGreek(text: string): boolean {
  return /[\u0370-\u03FF\u1F00-\u1FFF]/.test(text)
}
