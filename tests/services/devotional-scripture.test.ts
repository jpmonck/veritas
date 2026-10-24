/**
 * The devotional generators used to throw away `verse.version`, so a subscriber
 * who chose NASB was sent WEB text with nothing recording the swap, and the
 * model was free to label it NASB. These tests pin the shared provenance layer:
 * the served edition is read from the fetch (never guessed from the request),
 * the prompt names it and forbids the requested edition's name, and an
 * empty-handed fetch is stated rather than papered over.
 */
import { describe, expect, it } from 'vitest'
import { WEB_EDITION_NAME } from '@/components/edition-notice'
import {
  devotionalScripturePrompt,
  fetchDevotionalScripture,
  servedEditionLabel,
  type DevotionalVerseSource,
} from '@/lib/services/devotional-scripture'

interface RecordingSource extends DevotionalVerseSource {
  calls: Array<[string, string | undefined]>
}

function source(verse: unknown): RecordingSource {
  const calls: Array<[string, string | undefined]> = []
  return {
    calls,
    async getVerse(reference: string, version?: string) {
      calls.push([reference, version])
      return verse as never
    },
  }
}

const JOHN_316 = 'For God so loved the world, that he gave his only Son.'

describe('fetchDevotionalScripture', () => {
  it('records the WEB stand-in when NASB could not be served', async () => {
    const bible = source({ text: JOHN_316, version: 'NASB*' })

    const result = await fetchDevotionalScripture(bible, 'John 3:16', 'NASB')

    expect(bible.calls).toEqual([['John 3:16', 'NASB']])
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.scripture.requestedVersion).toBe('NASB')
    // The raw marker is kept for the wire, but the reader-facing name is WEB.
    expect(result.scripture.servedVersion).toBe('NASB*')
    expect(result.scripture.servedEdition).toBe(WEB_EDITION_NAME)
    expect(result.scripture.label).toBe('WEB')
    expect(result.scripture.notice).toContain('not NASB')
  })

  it('discloses an ESV request that the provider answered from WEB', async () => {
    const bible = source({ text: JOHN_316, version: 'WEB' })

    const result = await fetchDevotionalScripture(bible, 'John 3:16', 'esv')

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.scripture.requestedVersion).toBe('ESV')
    expect(result.scripture.label).toBe('WEB')
    expect(result.scripture.notice).toContain('The ESV provider did not serve this verse')
  })

  it('stays silent when the requested edition was actually served', async () => {
    const bible = source({ text: JOHN_316, version: 'ESV' })

    const result = await fetchDevotionalScripture(bible, 'John 3:16', 'ESV')

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.scripture.notice).toBeNull()
    expect(result.scripture.label).toBe('ESV')
  })

  it('reports a provider miss instead of inventing text', async () => {
    const result = await fetchDevotionalScripture(source(null), 'John 3:16', 'NASB')

    expect(result).toMatchObject({ ok: false, reason: 'no-verse', reference: 'John 3:16' })
  })

  it('reports a thrown fetch rather than continuing silently', async () => {
    const bible: DevotionalVerseSource = {
      async getVerse() {
        throw new Error('connection reset')
      },
    }

    const result = await fetchDevotionalScripture(bible, 'John 3:16', 'ESV')

    expect(result).toMatchObject({ ok: false, reason: 'fetch-error', detail: 'connection reset' })
  })

  it('does not query the Bible service for a topic', async () => {
    const bible = source({ text: JOHN_316, version: 'ESV' })

    const result = await fetchDevotionalScripture(bible, 'grace and forgiveness', 'ESV')

    expect(result).toMatchObject({ ok: false, reason: 'no-reference' })
    expect(bible.calls).toEqual([])
  })

  it('treats the retired FALLBACK marker as no Scripture', async () => {
    const result = await fetchDevotionalScripture(
      source({ text: 'Some status copy', version: 'FALLBACK' }),
      'John 3:16',
      'ESV',
    )

    expect(result).toMatchObject({ ok: false, reason: 'no-verse' })
  })
})

describe('servedEditionLabel', () => {
  it('shortens the WEB stand-in to its code but keeps mixed chapters descriptive', () => {
    expect(servedEditionLabel('NASB*')).toBe('WEB')
    expect(servedEditionLabel('WEB')).toBe('WEB')
    expect(servedEditionLabel('ESV+WEB')).toBe('a mixture of editions (ESV, WEB)')
    expect(servedEditionLabel(undefined)).toBe('')
  })
})

describe('devotionalScripturePrompt', () => {
  it('names the served edition and forbids the requested label', async () => {
    const result = await fetchDevotionalScripture(
      source({ text: JOHN_316, version: 'NASB*' }),
      'John 3:16',
      'NASB',
    )

    const prompt = devotionalScripturePrompt(result)

    expect(prompt).toContain(JOHN_316)
    expect(prompt).toContain(`served edition: ${WEB_EDITION_NAME}`)
    expect(prompt).toContain('label it "Scripture (WEB)"')
    expect(prompt).toContain('do not label the text NASB')
    expect(prompt).not.toContain('NASB*')
  })

  it('names a matching edition without any caveat', async () => {
    const result = await fetchDevotionalScripture(
      source({ text: JOHN_316, version: 'ESV' }),
      'John 3:16',
      'ESV',
    )

    const prompt = devotionalScripturePrompt(result)

    expect(prompt).toContain('served edition: ESV')
    expect(prompt).toContain('label it "Scripture (ESV)"')
    expect(prompt).not.toContain('did not serve')
  })

  it('tells the model to print the text unlabelled when the provider reported no edition', async () => {
    const result = await fetchDevotionalScripture(
      source({ text: JOHN_316, version: '' }),
      'John 3:16',
      'ESV',
    )

    const prompt = devotionalScripturePrompt(result)

    expect(prompt).toContain('did not report which edition')
    expect(prompt).toContain('without naming any edition')
  })

  it('forbids a quotation when nothing was retrieved', async () => {
    const result = await fetchDevotionalScripture(source(null), 'John 3:16', 'NASB')

    const prompt = devotionalScripturePrompt(result)

    expect(prompt).toContain('NO SCRIPTURE TEXT WAS RETRIEVED')
    expect(prompt).toContain('returned no usable text')
    expect(prompt).toContain('Do not quote, paraphrase, or reconstruct any verse text')
    expect(prompt).not.toContain(JOHN_316)
  })
})
