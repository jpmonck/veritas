import { describe, expect, it } from 'vitest'
import {
  buildTranslationLine,
  buildVerseUnit,
  emptyVerseUnit,
  truncateGloss,
  type VerseUnitTokenRow,
} from '@/lib/bible/verse-unit'

/**
 * These tests pin the contract's honesty rules, not the database. Every row is
 * injected, so nothing here touches Supabase or a provider.
 *
 * The measured shapes are real:
 * - Daniel 2:4 has 12 tokens, 4 Hebrew (`H…`) and 8 Aramaic (`A…`);
 * - Genesis 31:47 has 9 tokens, 7 Hebrew and 2 Aramaic;
 * - Nehemiah 7:68 has no stored verse at all.
 */

const daniel24: VerseUnitTokenRow[] = [
  { index: 1, form: 'וַיְדַבְּרוּ', morph: 'HC/Vpw3mp' },
  { index: 2, form: 'הַכַּשְׂדִּים', morph: 'HTd/Ngmpa' },
  { index: 3, form: 'לַמֶּלֶךְ', morph: 'HRd/Ncmsa' },
  { index: 4, form: 'אֲרָמִית', morph: 'HNgfsa' },
  { index: 5, form: 'מַלְכָּא', morph: 'ANcmsd/Td' },
  { index: 6, form: 'לְעָלְמִין', morph: 'AR/Ncmpa' },
  { index: 7, form: 'חֱיִי', morph: 'AVqv2ms' },
  { index: 8, form: 'אֱמַר', morph: 'AVqv2ms' },
  { index: 9, form: 'חֶלְמָא', morph: 'ANcmsd/Td' },
  { index: 10, form: 'לְעַבְדָּךְ', morph: 'AR/Ncmpc/Sp2ms' },
  { index: 11, form: 'וּפִשְׁרָא', morph: 'AC/Ncmsd/Td' },
  { index: 12, form: 'נְחַוֵּא', morph: 'AVpi1cp' },
]

describe('buildVerseUnit language classification', () => {
  it('marks Daniel 2:4 mixed with exactly 4 Hebrew and 8 Aramaic tokens', () => {
    const unit = buildVerseUnit({
      reference: 'Daniel 2:4',
      chapter: 2,
      verse: 4,
      corpus: 'hebrew',
      rows: daniel24,
      stored: [{ chapter: 2, verse: 4 }],
    })

    expect(unit.contractVersion).toBe(1)
    expect(unit.source.language).toBe('mixed')
    expect(unit.source.tokens).toHaveLength(12)
    expect(unit.source.tokens.filter((token) => token.language === 'hebrew')).toHaveLength(4)
    expect(unit.source.tokens.filter((token) => token.language === 'aramaic')).toHaveLength(8)
    // A mixed verse is never flattened: every token carries its own language.
    expect(unit.source.tokens.every((token) => token.language !== undefined)).toBe(true)
    expect(unit.source.coverage.complete).toBe(true)
    expect(unit.source.runningTextBasis).toBe('joined-tokens')
    expect(unit.source.runningText).toBe(daniel24.map((row) => row.form).join(' '))
  })

  it('classifies Genesis 31:47 as mixed with 2 Aramaic tokens', () => {
    const rows: VerseUnitTokenRow[] = [
      { index: 1, form: 'וַיִּקְרָא', morph: 'HC/Vqw3ms' },
      { index: 2, form: 'לוֹ', morph: 'HR/Sp3ms' },
      { index: 3, form: 'לָבָן', morph: 'HNp' },
      { index: 4, form: 'יְגַר', morph: 'ANp' },
      { index: 5, form: 'שָׂהֲדוּתָא', morph: 'ANp' },
      { index: 6, form: 'וְיַעֲקֹב', morph: 'HC/Np' },
      { index: 7, form: 'קָרָא', morph: 'HVqp3ms' },
      { index: 8, form: 'לוֹ', morph: 'HR/Sp3ms' },
      { index: 9, form: 'גַּלְעֵד', morph: 'HNp' },
    ]
    const unit = buildVerseUnit({
      reference: 'Genesis 31:47',
      chapter: 31,
      verse: 47,
      corpus: 'hebrew',
      rows,
      stored: [{ chapter: 31, verse: 47 }],
    })

    expect(unit.source.language).toBe('mixed')
    expect(unit.source.tokens.filter((token) => token.language === 'aramaic')).toHaveLength(2)
    expect(unit.source.tokens.filter((token) => token.language === 'hebrew')).toHaveLength(7)
  })

  it('never defaults an unclassifiable morphology code to Hebrew', () => {
    const unit = buildVerseUnit({
      reference: 'Genesis 1:1',
      chapter: 1,
      verse: 1,
      corpus: 'hebrew',
      rows: [{ index: 1, form: 'בְּרֵאשִׁית', morph: 'G' }],
      stored: [{ chapter: 1, verse: 1 }],
    })

    expect(unit.source.language).toBe('unknown')
    expect(unit.source.tokens[0]?.language).toBeUndefined()
  })
})

describe('buildVerseUnit running text gate', () => {
  it('withholds running text when the stored positions have a gap', () => {
    const unit = buildVerseUnit({
      reference: 'Ruth 1:1',
      chapter: 1,
      verse: 1,
      corpus: 'hebrew',
      rows: [
        { index: 1, form: 'a', morph: 'HNcmsa' },
        { index: 2, form: 'b', morph: 'HNcmsa' },
        { index: 4, form: 'd', morph: 'HNcmsa' },
      ],
      stored: [{ chapter: 1, verse: 1 }],
    })

    expect(unit.source.coverage.complete).toBe(false)
    expect(unit.source.coverage.reason).toBe('gap')
    expect(unit.source.runningText).toBeNull()
    expect(unit.source.runningTextBasis).toBe('none')
    // The stored tokens are still real, so they remain addressable; only the
    // claim that they are the whole verse is withheld.
    expect(unit.source.tokens).toHaveLength(3)
  })

  it('withholds running text when a Greek window proves truncation', () => {
    const unit = buildVerseUnit({
      reference: 'John 11:35',
      chapter: 11,
      verse: 35,
      corpus: 'greek',
      rows: [
        {
          index: 1,
          form: 'ἐδάκρυσεν',
          morph: 'VAAI3S',
          contextWindow: 'one two three four five six seven eight nine ten',
        },
        {
          index: 2,
          form: 'ὁ',
          morph: 'RA',
          contextWindow: 'one two three four five six seven eight nine ten',
        },
      ],
      stored: [{ chapter: 11, verse: 35 }],
    })

    expect(unit.source.coverage.complete).toBe(false)
    expect(unit.source.coverage.reason).toBe('truncated')
    expect(unit.source.runningText).toBeNull()
  })

  it('uses the stored whole-verse text for Greek and joined forms for Hebrew', () => {
    const greek = buildVerseUnit({
      reference: 'John 1:1',
      chapter: 1,
      verse: 1,
      corpus: 'greek',
      rows: [
        { index: 1, form: 'Ἐν', morph: 'P', contextWindow: 'Ἐν ἀρχῇ ἦν ὁ λόγος' },
        { index: 2, form: 'ἀρχῇ', morph: 'N', contextWindow: 'Ἐν ἀρχῇ ἦν ὁ λόγος' },
        { index: 3, form: 'ἦν', morph: 'V', contextWindow: 'Ἐν ἀρχῇ ἦν ὁ λόγος' },
        { index: 4, form: 'ὁ', morph: 'RA', contextWindow: 'Ἐν ἀρχῇ ἦν ὁ λόγος' },
        { index: 5, form: 'λόγος', morph: 'N', contextWindow: 'Ἐν ἀρχῇ ἦν ὁ λόγος' },
      ],
      stored: [{ chapter: 1, verse: 1 }],
    })

    expect(greek.source.runningText).toBe('Ἐν ἀρχῇ ἦν ὁ λόγος')
    expect(greek.source.runningTextBasis).toBe('stored-verse')
    expect(greek.source.language).toBe('greek')
    expect(greek.source.tokens.every((token) => token.language === 'greek')).toBe(true)

    const cited = buildVerseUnit({
      reference: 'John 1:1',
      chapter: 1,
      verse: 1,
      corpus: 'greek',
      rows: [
        { index: 1, form: 'ἐγώ', morph: 'P', gloss: 'I/we', glossSource: 'tbesg' },
        { index: 2, form: 'λόγος', morph: 'N', gloss: 'a word' },
      ],
      stored: [{ chapter: 1, verse: 1 }],
    })

    expect(cited.source.tokens[0]?.gloss).toBe('I/we')
    expect(cited.source.tokens[0]?.glossSource).toBe('tbesg')
    // A head read straight out of the stored definition cites no fallback.
    expect(cited.source.tokens[1]?.gloss).toBe('a word')
    expect(cited.source.tokens[1]?.glossSource).toBeUndefined()

    // The chapter scope cuts `gloss` to six words but carries the whole head
    // sense alongside it, so the hover card is not forced to publish a
    // mid-phrase fragment ("a brother (literally or figuratively) near").
    const glossed = buildVerseUnit({
      reference: 'Matthew 1:2',
      chapter: 1,
      verse: 2,
      corpus: 'greek',
      rows: [
        {
          index: 1,
          form: 'ἀδελφός',
          morph: 'N',
          gloss: 'a brother (literally or figuratively) near',
          fullGloss: 'a brother (literally or figuratively) near or remote (much like G1 (Α))',
        },
      ],
      stored: [{ chapter: 1, verse: 2 }],
      glossWords: 6,
    })

    expect(glossed.source.tokens[0]?.gloss).toBe('a brother (literally or figuratively) near')
    expect(glossed.source.tokens[0]?.fullGloss).toBe(
      'a brother (literally or figuratively) near or remote (much like G1 (Α))',
    )

    const hebrew = buildVerseUnit({
      reference: 'Genesis 1:1',
      chapter: 1,
      verse: 1,
      corpus: 'hebrew',
      rows: [
        { index: 1, form: 'בְּרֵאשִׁית', morph: 'HNcfsa' },
        { index: 2, form: 'בָּרָא', morph: 'HVqp3ms' },
      ],
      stored: [{ chapter: 1, verse: 1 }],
    })

    expect(hebrew.source.runningText).toBe('בְּרֵאשִׁית בָּרָא')
    expect(hebrew.source.runningTextBasis).toBe('joined-tokens')
  })
})

describe('buildVerseUnit versification', () => {
  it('keeps both stored rows of a combined English verse', () => {
    const unit = buildVerseUnit({
      reference: '3 John 1:14',
      chapter: 1,
      verse: 14,
      corpus: 'greek',
      rows: [
        { index: 1, form: 'εἰρήνη', morph: 'N', contextWindow: 'stored fourteen' },
        { index: 2, form: 'σοι', morph: 'P', contextWindow: 'stored fourteen' },
        { index: 3, form: 'φίλοι', morph: 'N', contextWindow: 'stored fifteen' },
        { index: 4, form: 'ἀσπάζονται', morph: 'V', contextWindow: 'stored fifteen' },
      ],
      stored: [
        { chapter: 1, verse: 14 },
        { chapter: 1, verse: 15 },
      ],
    })

    expect(unit.stored).toEqual([
      { chapter: 1, verse: 14 },
      { chapter: 1, verse: 15 },
    ])
    expect(unit.mapping).toEqual({ combined: true })
    expect(unit.source.coverage.complete).toBe(true)
    // One stored window per stored verse, in canon order.
    expect(unit.source.runningText).toBe('stored fourteen stored fifteen')
  })

  it('returns an empty-but-valid unit when no stored verse exists', () => {
    const unit = emptyVerseUnit({
      reference: 'Nehemiah 7:68',
      corpus: 'hebrew',
      stored: [],
      mapping: { unresolved: true },
    })

    expect(unit.stored).toEqual([])
    expect(unit.mapping).toEqual({ unresolved: true })
    expect(unit.source.tokens).toEqual([])
    expect(unit.source.coverage.complete).toBe(false)
    expect(unit.source.coverage.reason).toBe('empty')
    expect(unit.source.runningText).toBeNull()
    expect(unit.source.language).toBe('unknown')
  })
})

describe('buildTranslationLine served editions', () => {
  it('reports CSB and NASB stand-ins as WEB with a notice', () => {
    for (const requested of ['CSB', 'NASB']) {
      const line = buildTranslationLine({
        requestedCode: requested,
        servedVersion: `${requested}*`,
        text: 'For God so loved the world.',
      })

      expect(line.requestedCode).toBe(requested)
      expect(line.servedCode).toBe('WEB')
      expect(line.source).toBe('provider')
      expect(line.notice).toContain('WEB')
      expect(line.notice).toContain(requested)
    }
  })

  it('does not invent a notice when the requested edition was served', () => {
    const line = buildTranslationLine({
      requestedCode: 'ESV',
      servedVersion: 'ESV',
      text: 'In the beginning was the Word.',
    })

    expect(line.servedCode).toBe('ESV')
    expect(line.notice).toBeUndefined()
  })

  it('classifies licensed, local and AI sources', () => {
    expect(
      buildTranslationLine({ requestedCode: 'NIV', servedVersion: 'NIV', text: 'x' }).source,
    ).toBe('licensed-api')
    expect(
      buildTranslationLine({ requestedCode: 'VUL', servedVersion: 'VUL', text: 'x' }).source,
    ).toBe('local')
    expect(
      buildTranslationLine({ requestedCode: 'AIV', servedVersion: 'AIV', text: 'x' }).source,
    ).toBe('ai')
  })
})

describe('truncateGloss', () => {
  it('cuts to whole words without opening a bracket it cannot close', () => {
    expect(truncateGloss('to say, speak, command, promise, think, suppose', 3)).toBe(
      'to say, speak',
    )
    expect(truncateGloss('king king Aramaic of me.lekh (מֶלֶךְ king) royal', 6)).toBe(
      'king king Aramaic of me.lekh',
    )
    expect(truncateGloss('one two three four five six seven', 6)).toBe(
      'one two three four five six',
    )
  })
})
