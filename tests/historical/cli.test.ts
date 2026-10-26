import { describe, expect, it } from 'vitest'

import { CCEL_CATALOG, primarySource, selectImportableWorks } from '@/scripts/lib/ccel/catalog'
import { buildAdHocWork, isEntryPoint, parseArgs, runCli } from '@/scripts/lib/ccel/cli'
import { chunkLocator } from '@/scripts/lib/ccel/keys'

describe('parseArgs', () => {
  it('accepts space-separated and --key=value forms', () => {
    const parsed = parseArgs([
      '--batch',
      '--author',
      'Augustine of Hippo',
      '--work=Confessions',
      '--century',
      '4',
      '--dry-run',
    ])

    expect(parsed.errors).toEqual([])
    expect(parsed.flags.has('batch')).toBe(true)
    expect(parsed.flags.has('dry-run')).toBe(true)
    expect(parsed.values.get('author')).toBe('Augustine of Hippo')
    expect(parsed.values.get('work')).toBe('Confessions')
    expect(parsed.values.get('century')).toBe('4')
  })

  it('reports unknown flags and missing values', () => {
    const parsed = parseArgs(['--wat', '--author'])
    expect(parsed.errors).toContain('unknown option: --wat')
    expect(parsed.errors).toContain('--author requires a value')
  })

  it('does not treat the next flag as a value', () => {
    const parsed = parseArgs(['--url', '--dry-run'])
    expect(parsed.errors).toContain('--url requires a value')
    expect(parsed.flags.has('dry-run')).toBe(true)
  })
})

describe('buildAdHocWork', () => {
  it('derives a CCEL source and requires an explicit public-domain decision', () => {
    const parsed = parseArgs([
      '--url',
      'https://www.ccel.org/ccel/augustine/confessions',
      '--author',
      'Augustine of Hippo',
      '--work',
      'Confessions',
      '--century',
      '4',
      '--era',
      'early-church',
      '--public-domain',
    ])

    const work = buildAdHocWork(parsed)
    expect(work.author).toBe('Augustine of Hippo')
    expect(work.century).toBe(4)
    expect(work.era).toBe('early-church')
    expect(work.publicDomain).toBe(true)
    expect(primarySource(work)).toMatchObject({
      kind: 'ccel',
      url: 'https://www.ccel.org/ccel/augustine/confessions',
      edition: 'CCEL: ccel.org/ccel/augustine/confessions',
    })
  })

  it('rejects missing public-domain flags and invalid eras', () => {
    const missingFlag = parseArgs([
      '--url',
      'https://www.ccel.org/ccel/x/y',
      '--author',
      'A',
      '--work',
      'W',
      '--century',
      '4',
      '--era',
      'early-church',
    ])
    expect(() => buildAdHocWork(missingFlag)).toThrow(/--public-domain or --not-public-domain/)

    const badEra = parseArgs([
      '--url',
      'https://www.ccel.org/ccel/x/y',
      '--author',
      'A',
      '--work',
      'W',
      '--century',
      '4',
      '--era',
      'ancient',
      '--public-domain',
    ])
    expect(() => buildAdHocWork(badEra)).toThrow(/--era must be one of/)
  })

  it('rejects unsupported Internet Archive URLs', () => {
    const parsed = parseArgs([
      '--url',
      'https://archive.org/details/whatever',
      '--author',
      'A',
      '--work',
      'W',
      '--century',
      '4',
      '--era',
      'modern',
      '--public-domain',
    ])
    expect(() => buildAdHocWork(parsed)).toThrow(/Internet Archive/)
  })
})

describe('entry point detection', () => {
  it('matches by absolute path or by file name', () => {
    expect(isEntryPoint('file:///repo/scripts/import-ccel-texts.ts', '/repo/scripts/import-ccel-texts.ts')).toBe(true)
    expect(isEntryPoint('file:///repo/scripts/import-ccel-texts.ts', 'scripts/import-ccel-texts.ts')).toBe(true)
    expect(isEntryPoint('file:///repo/scripts/import-ccel-texts.ts', '/repo/node_modules/vitest/vitest.mjs')).toBe(false)
    expect(isEntryPoint('file:///repo/scripts/import-ccel-texts.ts', undefined)).toBe(false)
  })
})

describe('runCli usage handling', () => {
  it('prints usage for --help and exits 0', async () => {
    const lines: string[] = []
    const code = await runCli(['--help'], { log: (line) => lines.push(line), error: () => {} })
    expect(code).toBe(0)
    expect(lines.join('\n')).toContain('--dry-run')
  })

  it('exits nonzero with no arguments', async () => {
    const code = await runCli([], { log: () => {}, error: () => {} })
    expect(code).toBe(1)
  })

  it('rejects --batch combined with --url', async () => {
    const errors: string[] = []
    const code = await runCli(['--batch', '--url', 'https://example.test/x'], {
      log: () => {},
      error: (line) => errors.push(line),
    })
    expect(code).toBe(1)
    expect(errors.join('\n')).toContain('cannot be combined')
  })
})

describe('catalog validation', () => {
  it('never assigns one source URL to two enabled works', () => {
    const selection = selectImportableWorks()
    const urls = selection.enabled.flatMap((work) => work.sources.map((source) => source.url.toLowerCase()))

    expect(new Set(urls).size).toBe(urls.length)
    expect(selection.enabled.length).toBeGreaterThan(0)
    expect(selection.enabled.length + selection.disabled.length).toBe(CCEL_CATALOG.length)
  })

  it('keeps Athanasius on Gutenberg #18805 and drops Anselm’s bogus reuse of it', () => {
    const selection = selectImportableWorks()
    const athanasius = selection.enabled.find((work) => work.title === 'On the Incarnation')
    const anselm = selection.enabled.find((work) => work.title === 'Proslogion')

    expect(athanasius?.sources.map((source) => source.url)).toContain(
      'https://www.gutenberg.org/files/18805/18805-0.txt',
    )
    expect(anselm?.sources.some((source) => source.url.includes('18805'))).toBe(false)
  })

  it('reports archive-only works instead of silently importing nothing for them', () => {
    const selection = selectImportableWorks()
    const disabledTitles = selection.disabled.map((entry) => entry.work.title)
    expect(disabledTitles).toContain('The Death of Death in the Death of Christ')
    expect(disabledTitles).toContain('Apology')
  })
})

describe('chunk locators in keys', () => {
  it('are zero-padded and stable', () => {
    expect(chunkLocator(0)).toBe('chunk:0001')
    expect(chunkLocator(41)).toBe('chunk:0042')
  })
})
