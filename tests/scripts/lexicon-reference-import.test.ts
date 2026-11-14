import { describe, expect, it } from 'vitest'

import {
  parseStepBible,
  parseStrongsHebrew,
  toPlainText,
} from '../../scripts/import-lexicon-references'

/**
 * The importer is the chain of custody for every attested sentence on a word
 * page. These tests fix the parts that could silently corrupt provenance:
 * which column becomes which field, that an Aramaic morphology code wins over
 * the page's default language, that extended/numberless rows are not imported,
 * and that citation markup becomes readable text without losing the source's
 * own line structure.
 */
describe('toPlainText', () => {
  it('unwraps citation references and keeps the source line breaks', () => {
    const text = toPlainText(
      "1. a word <ref='Mat.8.8'>Mat.8:8</ref><br>2. reason, account<BR />3. <b>statement</b>",
    )
    expect(text).toBe('1. a word Mat.8:8\n2. reason, account\n3. statement')
  })

  it('decodes entities rather than leaving them visible', () => {
    expect(toPlainText('A &amp; B &lt; C&nbsp;D')).toBe('A & B < C D')
  })

  it('removes STEPBible emphasis markers instead of showing them as text', () => {
    expect(toPlainText('__I. Of that by which __1. a word')).toBe('I. Of that by which 1. a word')
  })
})

describe('parseStepBible', () => {
  const allowed = new Map<string, 'hebrew' | 'aramaic' | 'greek'>([
    ['H7225', 'hebrew'],
    ['H4430', 'hebrew'],
    ['G3056', 'greek'],
  ])

  it('keeps the source columns without rewriting the entry', () => {
    const line = [
      'H7225',
      'H7225G =',
      'H7225G',
      'רֵאשִׁית',
      're.shit',
      'H:N-F',
      'first: beginning',
      ': beginning<br>1) first, beginning<br>1a) beginning<br>Also means: <i>re.shit</i> (H7225H)',
    ].join('\t')

    const [row] = parseStepBible(line, 'tbesh', allowed)
    expect(row.strongs_number).toBe('H7225')
    expect(row.language).toBe('hebrew')
    expect(row.headword).toBe('רֵאשִׁית')
    expect(row.transliteration).toBe('re.shit')
    expect(row.morphology).toBe('H:N-F')
    expect(row.gloss).toBe('first: beginning')
    expect(row.entry_ref).toBe('H7225G')
    expect(row.body_text).toBe(
      'beginning\n1) first, beginning\n1a) beginning\nAlso means: re.shit (H7225H)',
    )
    expect(row.content_hash).toMatch(/^[a-f0-9]{64}$/)
  })

  it('takes Aramaic from the morphology prefix, not the Strong number default', () => {
    const line = [
      'H4430',
      'H4430 =',
      'H4430',
      'מֶלֶךְ',
      'me.lekh',
      'A:N-M',
      'king',
      ': king<br>1) king',
    ].join('\t')

    const [row] = parseStepBible(line, 'tbesh', allowed)
    expect(row.language).toBe('aramaic')
    expect(row.body_text).toBe('king\n1) king')
  })

  it('marks every TBESG row Greek and preserves Greek citation markup as text', () => {
    const line = [
      'G3056',
      'G3056 =',
      'G3056',
      'λόγος',
      'logos',
      'G:N-M',
      'word',
      " <b>λόγος</b>, -ου, ὁ <ref='Mat.8.8'>Mat.8:8</ref>",
    ].join('\t')

    const [row] = parseStepBible(line, 'tbesg', allowed)
    expect(row.language).toBe('greek')
    expect(row.source_id).toBe('tbesg')
    expect(row.body_text).toBe('λόγος, -ου, ὁ Mat.8:8')
  })

  it('skips numbers this corpus cannot serve, including 9000-series prefixes', () => {
    const text = [
      'H9001\tH9001 =\tH9001\t/וַ\tv\tH:Conj\t&\tVerbal vav',
      'H7225\tH7225G =\tH7225G\tרֵאשִׁית\tre.shit\tH:N-F\tfirst\t: beginning',
    ].join('\n')
    const rows = parseStepBible(text, 'tbesh', allowed)
    expect(rows.map((row) => row.strongs_number)).toEqual(['H7225'])
  })

  it('numbers multiple entries for one number in file order', () => {
    const line = (ref: string, gloss: string) =>
      ['H7225', ref, 'H7225G', 'רֵאשִׁית', 're.shit', 'H:N-F', gloss, `: ${gloss}<br>1) sense`].join(
        '\t',
      )
    const rows = parseStepBible(
      [line('H7225G =', 'first'), line('H7225H = a Meaning of', 'best')].join('\n'),
      'tbesh',
      allowed,
    )
    expect(rows.map((row) => row.source_order)).toEqual([0, 1])
    expect(rows.map((row) => row.entry_ref)).toEqual(['H7225G', 'H7225H = a Meaning of'])
  })
})

describe('parseStrongsHebrew', () => {
  const allowed = new Map<string, 'hebrew' | 'aramaic' | 'greek'>([
    ['H2', 'hebrew'],
    ['H5', 'aramaic'],
    ['H7225', 'hebrew'],
  ])

  const xml = `
    <entry id="H2">
      <w pos="n-m" pron="ab" xlit="ʼab" xml:lang="arc">אַב</w>
      <source>(Aramaic) corresponding to <w src="H1">1</w>;</source>
      <usage>father.</usage>
    </entry>
    <entry id="H5">
      <w pos="n-pr-m" xlit="Ăbagthâʼ" xml:lang="x-pn">אֲבַגְתָא</w>
      <source>of foreign origin;</source>
      <meaning><def>Abagtha</def>, a eunuch</meaning>
      <usage>Abagtha.</usage>
    </entry>
    <entry id="H7225">
      <w pos="n-f" pron="ray-sheeth'" xlit="rêʼshîyth" xml:lang="heb">רֵאשִׁית</w>
      <source>from the same as 7218;</source>
      <meaning>the first, in place, time, order or rank</meaning>
      <usage>beginning, chief(-est), first(-fruits).</usage>
    </entry>
  `

  it('uses xml:lang=arc for Aramaic even when our lexicon row defaults to Hebrew', () => {
    const rows = parseStrongsHebrew(xml, allowed)
    const h2 = rows.find((row) => row.strongs_number === 'H2')
    expect(h2?.language).toBe('aramaic')
    expect(h2?.body_text).toContain("Derivation (Strong's own): (Aramaic) corresponding to 1;")
  })

  it('falls back to our own row for proper names that carry no language', () => {
    const rows = parseStrongsHebrew(xml, allowed)
    expect(rows.find((row) => row.strongs_number === 'H5')?.language).toBe('aramaic')
  })

  it('keeps the Hebrew entry and its Strong-owned derivation, attributed in the text', () => {
    const rows = parseStrongsHebrew(xml, allowed)
    const h7225 = rows.find((row) => row.strongs_number === 'H7225')
    expect(h7225?.language).toBe('hebrew')
    expect(h7225?.headword).toBe('רֵאשִׁית')
    expect(h7225?.body_text).toContain('Meaning: the first, in place, time, order or rank')
  })

  it('never turns a Strong number into a Greek entry', () => {
    const greekOnly = new Map<string, 'hebrew' | 'aramaic' | 'greek'>([['G3056', 'greek']])
    expect(parseStrongsHebrew(xml, greekOnly)).toEqual([])
  })
})
