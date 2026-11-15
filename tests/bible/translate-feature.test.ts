/**
 * The translate feature's edition, locale and honesty contracts.
 *
 * These are the claims the feature makes to readers, so they are asserted as
 * facts rather than snapshots:
 *
 * - every user language has a served public-domain edition, read as one chapter
 *   per upstream call;
 * - `zh` stays Simplified and `zh-Hant` is a complete, separate locale;
 * - a machine rendering is labelled, never produced beside a published edition,
 *   and never produced from an empty source;
 * - a token with no stored gloss says so instead of showing a guess.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import {
  BIBLE_EDITIONS,
  editionGroups,
  editionForCode,
  type BibleEdition,
} from '@/lib/bible/versions'
import {
  TRANSLATE_TARGETS,
  detectSourceLanguage,
  normalizeTargetLanguage,
  translationTarget,
} from '@/lib/bible/translation-targets'
import {
  MACHINE_TRANSLATION_LABEL,
  buildAttestedTokens,
  buildTranslateLayers,
  decideMachineLayer,
  machineLayerAllowed,
} from '@/lib/bible/translate-layers'
import { validateFreeTextRequest } from '@/lib/bible/translation-input'
import { normalizeLocale, SUPPORTED_LOCALES } from '@/lib/i18n'
import {
  editionOptionText,
  formatMessage,
  servedEditionNoticeFor,
} from '@/lib/bible/edition-copy'
import type { VerseUnit } from '@/lib/bible/verse-unit'

const editions = BIBLE_EDITIONS as readonly BibleEdition[]

function edition(code: string): BibleEdition {
  const found = editionForCode(code)
  if (!found) throw new Error(`missing edition ${code}`)
  return found
}

describe('editions added for the user languages', () => {
  const expected: Array<{
    code: string
    language: string
    upstreamId: string
    year: number
  }> = [
    { code: 'CUVT', language: 'zh-Hant', upstreamId: 'cmn_cuv', year: 1919 },
    { code: 'CUVS', language: 'zh-Hans', upstreamId: 'cmn_cu1', year: 1919 },
    { code: 'LSG', language: 'fr', upstreamId: 'fra_lsg', year: 1910 },
    { code: 'RV1909', language: 'es', upstreamId: 'spa_r09', year: 1909 },
    { code: 'DRA', language: 'en', upstreamId: 'eng_dra', year: 1899 },
  ]

  for (const row of expected) {
    it(`${row.code} is a served, one-call chapter read in ${row.language}`, () => {
      const found = edition(row.code)
      expect(found.served).toBe(true)
      expect(found.language).toBe(row.language)
      expect(found.upstream).toBe('helloao')
      expect(found.upstreamId).toBe(row.upstreamId)
      expect(found.cost).toBe('chapter')
      expect(found.year).toBe(row.year)
      expect(found.attribution.length).toBeGreaterThan(0)
    })
  }

  it('only the Douay-Rheims claims to be Vulgate-based', () => {
    const vulgateBased = editions.filter((entry) => entry.vulgateBased).map((entry) => entry.code)
    expect(vulgateBased).toEqual(['DRA'])
  })

  it('the existing Latin Vulgate is unchanged and still served', () => {
    expect(edition('VUL').language).toBe('la')
    expect(edition('VUL').upstreamId).toBe('lat_clv')
  })

  it('every translate target names a served edition', () => {
    for (const target of TRANSLATE_TARGETS) {
      expect(target.editionCode, target.language).toBeTruthy()
      expect(edition(target.editionCode!).served, target.language).toBe(true)
    }
  })

  it('each language has its own picker group', () => {
    const ids = editionGroups().map((group) => group.id)
    expect(ids).toEqual(expect.arrayContaining(['zh-Hant', 'zh-Hans', 'fr', 'es', 'latin']))
  })

  it('CUVT and CUVS are distinct editions, not one code served twice', () => {
    expect(edition('CUVT').language).toBe('zh-Hant')
    expect(edition('CUVS').language).toBe('zh-Hans')
    expect(edition('CUVT').upstreamId).not.toBe(edition('CUVS').upstreamId)
  })
})

describe('target language canonicalisation', () => {
  it('keeps Traditional and Simplified apart', () => {
    expect(normalizeTargetLanguage('zh-Hant')).toBe('zh-Hant')
    expect(normalizeTargetLanguage('zh-TW')).toBe('zh-Hant')
    expect(normalizeTargetLanguage('zh-HK')).toBe('zh-Hant')
    expect(normalizeTargetLanguage('zh-Hans')).toBe('zh-Hans')
    expect(normalizeTargetLanguage('zh-CN')).toBe('zh-Hans')
    // Bare `zh` is the existing Simplified locale, not Traditional.
    expect(normalizeTargetLanguage('zh')).toBe('zh-Hans')
  })

  it('rejects a language no edition serves', () => {
    expect(translationTarget('de')).toBeNull()
    expect(translationTarget('')).toBeNull()
  })

  it('English has the Vulgate-based published edition and the others do not', () => {
    expect(translationTarget('en')?.vulgateEditionCode).toBe('DRA')
    for (const code of ['zh-Hant', 'zh-Hans', 'fr', 'es']) {
      expect(translationTarget(code)?.vulgateEditionCode, code).toBeUndefined()
    }
  })
})

describe('source language detection', () => {
  it('never lets a caller declare an ancient language', () => {
    expect(detectSourceLanguage('hebrew')).toBe('hebrew')
    expect(detectSourceLanguage('aramaic')).toBe('aramaic')
    expect(detectSourceLanguage('greek')).toBe('greek')
    expect(detectSourceLanguage('mixed')).toBe('mixed')
  })

  it('Latin is only reachable by opting into the Vulgate', () => {
    expect(detectSourceLanguage('hebrew', { latin: true })).toBe('latin')
    expect(detectSourceLanguage('hebrew')).toBe('hebrew')
  })
})

describe('the UI locales', () => {
  it('keeps `zh` and adds `zh-Hant` side by side', () => {
    expect(SUPPORTED_LOCALES).toContain('zh')
    expect(SUPPORTED_LOCALES).toContain('zh-Hant')
  })

  it('folds script and region subtags to the right locale', () => {
    expect(normalizeLocale('zh-TW')).toBe('zh-Hant')
    expect(normalizeLocale('zh-HK')).toBe('zh-Hant')
    expect(normalizeLocale('zh-CN')).toBe('zh')
    expect(normalizeLocale('zh')).toBe('zh')
    expect(normalizeLocale('zh-Hans')).toBe('zh')
    expect(normalizeLocale('EN')).toBe('en')
    expect(normalizeLocale('de-DE')).toBeNull()
  })

  const root = join(process.cwd(), 'locales')
  const namespaces = readdirSync(join(root, 'en'))
    .filter((file) => file.endsWith('.json'))
    .sort()

  function messages(locale: string, file: string): Record<string, string> {
    return JSON.parse(readFileSync(join(root, locale, file), 'utf8')) as Record<string, string>
  }

  it('ships every English namespace for zh-Hant', () => {
    const zhHantFiles = readdirSync(join(root, 'zh-Hant')).filter((file) => file.endsWith('.json'))
    for (const file of namespaces) {
      expect(zhHantFiles, file).toContain(file)
    }
  })

  for (const locale of ['es', 'fr', 'zh', 'zh-Hant']) {
    it(`${locale} has every key English has`, () => {
      for (const file of namespaces) {
        const en = messages('en', file)
        const other = messages(locale, file)
        const missing = Object.keys(en).filter((key) => !(key in other))
        expect(missing, `${locale}/${file}`).toEqual([])
      }
    })
  }

  it('zh-Hant is Traditional where zh is Simplified (not a mechanical copy)', () => {
    const simplified = messages('zh', 'components.json')
    const traditional = messages('zh-Hant', 'components.json')
    // The two locales exist to say the same things in different scripts.
    let differences = 0
    for (const key of Object.keys(simplified)) {
      if (simplified[key] !== traditional[key]) differences += 1
    }
    expect(differences).toBeGreaterThan(50)
    // A Traditional-Chinese article and pronoun that do not appear in Simplified.
    const joined = Object.values(traditional).join('')
    expect(joined).toMatch(/[這們個說為對時會]/)
  })

  it('zh-Hant uses Taiwanese vocabulary, not only converted characters', () => {
    const traditional = messages('zh-Hant', 'components.json')
    const joined = Object.values(traditional).join('')
    // Phrase-level Taiwan usage: 搜尋 (search), 資訊 (information), 程式 (program),
    // 連結 (link), 伺服器 (server).
    const taiwanTerms = ['搜尋', '資訊', '程式', '連結', '伺服器']
    const present = taiwanTerms.filter((term) => joined.includes(term))
    expect(present.length).toBeGreaterThanOrEqual(3)
  })

  it('the translate and editions namespaces are present in every locale', () => {
    for (const locale of ['en', 'es', 'fr', 'zh', 'zh-Hant']) {
      for (const file of ['translate.json', 'editions.json']) {
        expect(readdirSync(join(root, locale)), `${locale}/${file}`).toContain(file)
      }
    }
  })

  it('the edition picker and machine labels are localised, not English everywhere', () => {
    const en = messages('en', 'editions.json')
    const zhHant = messages('zh-Hant', 'editions.json')
    expect(zhHant['edition.label']).not.toBe(en['edition.label'])
    expect(zhHant['edition.group.machine']).not.toBe(en['edition.group.machine'])
    const enTranslate = messages('en', 'translate.json')
    const zhHantTranslate = messages('zh-Hant', 'translate.json')
    expect(zhHantTranslate['translate.machine.label']).not.toBe(enTranslate['translate.machine.label'])
  })
})

describe('attested glosses', () => {
  const tokens = buildAttestedTokens([
    { index: 1, form: 'בְּרֵאשִׁית', strongs: 'H7225', gloss: 'beginning', transliteration: 'bereshit' },
    { index: 2, form: 'בָּרָא', strongs: 'H1254' },
    { index: 3, form: 'אֱלֹהִים', strongs: 'H430', gloss: 'God' },
  ])

  it('marks a token with no stored gloss as none-recorded, not empty', () => {
    expect(tokens[1].glossState).toBe('none-recorded')
    expect(tokens[1].gloss).toBeNull()
  })

  it('links a real Strong number and nothing else', () => {
    expect(tokens[0].lexiconHref).toBe('/lexicon/H7225')
    expect(buildAttestedTokens([{ index: 1, form: 'x', strongs: 'H' }])[0].lexiconHref).toBeNull()
  })

  it('keeps the headword sense and drops the numbered apparatus', () => {
    const [token] = buildAttestedTokens([
      {
        index: 1,
        form: 'הָאָרֶץ',
        strongs: 'H776',
        gloss: 'land: country/planet; land: soil : country/field 1) land, earth 1a) earth 1a1) whole earth',
      },
    ])
    expect(token.gloss).toBe('land: country/planet; land: soil : country/field')
    expect(token.gloss).not.toContain('1a)')
    expect(token.glossState).toBe('attested')
  })
})

describe('the machine layer cannot pretend', () => {
  const unit = {
    reference: 'Genesis 1:1',
    source: {
      language: 'hebrew',
      runningText: 'בְּרֵאשִׁית בָּרָא',
      coverage: { complete: true },
      tokens: [{ index: 1, form: 'בְּרֵאשִׁית', strongs: 'H7225', gloss: 'beginning' }],
    },
    translations: [],
  } as unknown as VerseUnit

  const published = {
    code: 'CUVT',
    name: '新標點和合本',
    language: 'zh-Hant',
    text: '起初,神創造天地。',
    attribution: 'public domain',
    notice: null,
    servedCode: 'CUVT',
    vulgateBased: false,
  }

  it('is refused outright when a published edition serves the verse', () => {
    const allowed = machineLayerAllowed({
      hasPublishedEdition: true,
      sourceLanguage: 'hebrew',
      sourceTokenCount: 5,
      sourceText: 'text',
    })
    expect(allowed.allowed).toBe(false)
  })

  it('does not appear beside a published edition even if a model answered', () => {
    const layers = buildTranslateLayers({
      reference: 'Genesis 1:1',
      sourceLanguage: 'hebrew',
      unit,
      published,
      machine: { text: 'In the beginning', provider: 'deepseek', model: 'deepseek-chat', cached: false },
    })
    expect(layers.machine.status).toBe('not-needed')
    expect(layers.machine).not.toHaveProperty('line')
  })

  it('is refused when the verse has no stored source', () => {
    const layers = buildTranslateLayers({
      reference: 'Genesis 1:99',
      sourceLanguage: 'hebrew',
      unit: null,
      published: null,
    })
    expect(layers.machine.status).toBe('unavailable')
    expect(layers.source.tokens).toEqual([])
  })

  it('carries its label in the payload, so no client can show it bare', () => {
    const layers = buildTranslateLayers({
      reference: 'Genesis 1:1',
      sourceLanguage: 'hebrew',
      unit,
      published: null,
      machine: { text: 'In the beginning', provider: 'deepseek', model: 'deepseek-chat', cached: true },
    })
    expect(layers.machine.status).toBe('available')
    if (layers.machine.status === 'available') {
      expect(layers.machine.line.label).toBe(MACHINE_TRANSLATION_LABEL)
      expect(layers.machine.line.label.toLowerCase()).toContain('machine-generated')
      expect(layers.machine.line.label.toLowerCase()).toContain('not a published edition')
    }
  })

  it('refuses a source language it cannot classify', () => {
    const decision = decideMachineLayer({
      published: null,
      machine: null,
      sourceLanguage: 'unknown',
      sourceTokenCount: 4,
      sourceText: 'x',
    })
    expect(decision.status).toBe('unavailable')
  })

  it('Latin needs the Vulgate text, not tokens', () => {
    expect(
      machineLayerAllowed({
        hasPublishedEdition: false,
        sourceLanguage: 'latin',
        sourceTokenCount: 0,
        sourceText: 'In principio',
      }).allowed,
    ).toBe(true)
    expect(
      machineLayerAllowed({
        hasPublishedEdition: false,
        sourceLanguage: 'latin',
        sourceTokenCount: 0,
        sourceText: null,
      }).allowed,
    ).toBe(false)
  })
})

describe('free text is fenced to modern languages', () => {
  it('accepts a modern pair', () => {
    const result = validateFreeTextRequest({
      text: 'The Lord is my shepherd.',
      sourceLanguage: 'en',
      targetLanguage: 'zh-Hant',
    })
    expect(result.ok).toBe(true)
  })

  it('refuses a declared ancient source', () => {
    for (const source of ['hebrew', 'aramaic', 'greek', 'latin', 'hbo', 'grc']) {
      const result = validateFreeTextRequest({
        text: 'hello',
        sourceLanguage: source,
        targetLanguage: 'en',
      })
      expect(result.ok, source).toBe(false)
    }
  })

  it('refuses ancient script even when the caller declares English', () => {
    const hebrew = validateFreeTextRequest({
      text: 'בְּרֵאשִׁית בָּרָא',
      sourceLanguage: 'en',
      targetLanguage: 'fr',
    })
    expect(hebrew.ok).toBe(false)

    const greek = validateFreeTextRequest({
      text: 'Ἐν ἀρχῇ ἦν ὁ λόγος',
      sourceLanguage: 'en',
      targetLanguage: 'fr',
    })
    expect(greek.ok).toBe(false)
  })

  it('refuses the same source and target', () => {
    expect(
      validateFreeTextRequest({ text: 'hi', sourceLanguage: 'en', targetLanguage: 'en' }).ok,
    ).toBe(false)
  })
})

describe('edition copy in the reader’s language', () => {
  const messages = (locale: string) =>
    JSON.parse(readFileSync(join(process.cwd(), 'locales', locale, 'editions.json'), 'utf8')) as Record<
      string,
      string
    >
  const tFor = (locale: string) => {
    const table = messages(locale)
    return (key: string, fallback?: string) => table[key] ?? fallback ?? key
  }

  it('substitutes placeholders without losing the edition code', () => {
    expect(formatMessage('{code} — {name}', { code: 'CUVT', name: '和合本' })).toBe('CUVT — 和合本')
    expect(formatMessage('no {missing} here', {})).toBe('no {missing} here')
  })

  it('names the served edition in the reader’s language', () => {
    expect(servedEditionNoticeFor('ESV', 'ESV', 'chapter', tFor('en'))).toBeNull()
    const notice = servedEditionNoticeFor('CSB*', 'CSB', 'chapter', tFor('zh-Hant'))
    expect(notice).toBeTruthy()
    expect(notice).toContain('CSB')
    expect(notice).toContain('WEB')
    // Traditional Chinese, not the English sentence.
    expect(notice).toMatch(/[經節真實經文]/)
  })

  it('option labels are localised but the code is not translated', () => {
    const en = editionOptionText(edition('CUVT'), {}, tFor('en'))
    const zh = editionOptionText(edition('CUVT'), {}, tFor('zh-Hant'))
    expect(en.startsWith('CUVT — ')).toBe(true)
    expect(zh.startsWith('CUVT — ')).toBe(true)
    expect(zh).not.toBe(en)
    expect(zh).toContain('繁體中文')
  })

  it('a key-less edition is labelled as such, not offered as normal', () => {
    const label = editionOptionText(edition('NIV'), { NIV: 'no key' }, tFor('en'))
    expect(label).toContain('unavailable here')
  })
})
