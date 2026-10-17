const GREEK_LETTERS: Record<string, string> = {
  α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'e', θ: 'th',
  ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p',
  ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'u', φ: 'ph', χ: 'ch', ψ: 'ps', ω: 'o',
}

function greekReading(form: string): string {
  const body = form.split('/').pop() || form
  const marks = body.normalize('NFD')
  const rough = marks.includes('\u0314')
  const letters = [...marks].filter((char) => !/\p{M}/u.test(char))
  let reading = rough ? 'h' : ''
  for (let index = 0; index < letters.length; index += 1) {
    const char = letters[index].toLowerCase()
    const next = letters[index + 1]?.toLowerCase()
    if (char === 'γ' && next && 'γκξχ'.includes(next)) {
      reading += 'n'
      continue
    }
    reading += GREEK_LETTERS[char] || ''
  }
  return reading
}

function sameOpeningSound(phonetic: string, reading: string): boolean {
  const consonants = (value: string) => value.toLowerCase().replace(/[^a-z]/g, '').replace(/[aeiou]/g, '')
  const spoken = consonants(phonetic)
  const written = consonants(reading)
  if (spoken && written) return spoken[0] === written[0]
  return phonetic.toLowerCase().replace(/[^a-z]/g, '')[0] === reading[0]
}

export function spokenReading(language: string, form: string, phonetic: string): string {
  if (language !== 'greek' || !phonetic) return phonetic
  const reading = greekReading(form)
  if (!reading || sameOpeningSound(phonetic, reading)) return phonetic
  return reading
}
