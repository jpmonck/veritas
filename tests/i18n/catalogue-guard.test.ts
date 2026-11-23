/**
 * The catalogue guard.
 *
 * The defect this pins: the reader's navigation labels (`reader.nav.previous`,
 * `reader.nav.next`, `reader.status.loading`) were referenced in
 * `components/bible-reader.tsx` but absent from all five locales, so a
 * non-English reader saw raw keys. The Latin hover's five strings were the same
 * class: referenced in code, absent from every catalogue, surviving only on the
 * inline English default.
 *
 * Three invariants, each independent of the others:
 *
 *  1. every locale carries exactly the English key set, with no empty value;
 *  2. every static `t('…')` key in `app`, `components` and `lib` exists in the
 *     English catalogue (and therefore in all five, by 1);
 *  3. the runtime resolver falls back to the call site's English source rather
 *     than rendering a raw key.
 *
 * The scan reads the TypeScript AST rather than matching text, so a key in a
 * comment, a doc string or a test fixture cannot satisfy it, and a `t()` call
 * split across lines is still seen. Dynamic keys (`nav.${item.key}.name`) are
 * outside this static check by construction; their values are closed lists and
 * their call sites always pass an English fallback, which the resolver test
 * covers.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import ts from 'typescript'
import { describe, expect, it } from 'vitest'

import { SUPPORTED_LOCALES, loadAllMessages, type SupportedLocale } from '@/lib/i18n'

const ROOT = process.cwd()
const LOCALES_DIR = join(ROOT, 'locales')
const CODE_ROOTS = ['app', 'components', 'lib'] as const

const NAMESPACES = readdirSync(join(LOCALES_DIR, 'en'))
  .filter((file) => file.endsWith('.json'))
  .map((file) => file.slice(0, -'.json'.length))
  .sort()

type Catalogue = Map<string, string>

function flatten(value: unknown, prefix = '', into: Catalogue = new Map()): Catalogue {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return into
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    const full = prefix ? `${prefix}.${key}` : key
    if (child && typeof child === 'object' && !Array.isArray(child)) {
      flatten(child, full, into)
    } else {
      into.set(full, typeof child === 'string' ? child : '')
    }
  }
  return into
}

function catalogue(locale: SupportedLocale): Catalogue {
  const merged: Catalogue = new Map()
  for (const namespace of NAMESPACES) {
    const path = join(LOCALES_DIR, locale, `${namespace}.json`)
    for (const [key, value] of flatten(JSON.parse(readFileSync(path, 'utf8')))) {
      // `loadAllMessages` assigns namespaces in order, so a collision is the
      // last writer; mirror that rather than inventing a merge rule.
      merged.set(key, value)
    }
  }
  return merged
}

function sourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === '.next' || entry.startsWith('.')) continue
    const path = join(dir, entry)
    const stat = statSync(path)
    if (stat.isDirectory()) out.push(...sourceFiles(path))
    else if (entry.endsWith('.ts') || entry.endsWith('.tsx')) out.push(path)
  }
  return out
}

/** Every static first argument of a call to an identifier named `t`. */
function referencedKeys(): Map<string, string[]> {
  const keys = new Map<string, string[]>()
  for (const root of CODE_ROOTS) {
    for (const path of sourceFiles(join(ROOT, root))) {
      const text = readFileSync(path, 'utf8')
      // A cheap rejection before the parser: most files never call `t`.
      if (!text.includes('t(')) continue
      const kind = path.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
      const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, kind)
      const visit = (node: ts.Node): void => {
        if (
          ts.isCallExpression(node) &&
          ts.isIdentifier(node.expression) &&
          node.expression.text === 't' &&
          node.arguments.length > 0
        ) {
          const argument = node.arguments[0]
          if (ts.isStringLiteral(argument) || ts.isNoSubstitutionTemplateLiteral(argument)) {
            const key = argument.text
            const files = keys.get(key) ?? []
            files.push(relative(ROOT, path))
            keys.set(key, files)
          }
        }
        ts.forEachChild(node, visit)
      }
      visit(source)
    }
  }
  return keys
}

const ENGLISH = catalogue('en')

describe('locale catalogues', () => {
  it('has a non-empty English catalogue in every namespace', () => {
    expect(NAMESPACES.length).toBeGreaterThan(0)
    expect(ENGLISH.size).toBeGreaterThan(500)
    for (const namespace of NAMESPACES) {
      const path = join(LOCALES_DIR, 'en', `${namespace}.json`)
      expect(Object.keys(JSON.parse(readFileSync(path, 'utf8'))).length).toBeGreaterThan(0)
    }
  })

  it('gives every locale exactly the English key set, with no empty string', () => {
    const englishKeys = [...ENGLISH.keys()].sort()
    for (const locale of SUPPORTED_LOCALES) {
      const messages = catalogue(locale)
      const keys = [...messages.keys()].sort()
      const missing = englishKeys.filter((key) => !messages.has(key))
      const extra = keys.filter((key) => !ENGLISH.has(key))
      const empty = [...messages].filter(([, value]) => value.trim().length === 0).map(([key]) => key)
      const label =
        missing.length || extra.length || empty.length
          ? `${locale}: missing ${JSON.stringify(missing.slice(0, 20))}, ` +
            `extra ${JSON.stringify(extra.slice(0, 20))}, empty ${JSON.stringify(empty.slice(0, 20))}`
          : locale
      expect(label).toBe(locale)
    }
  })
})

describe('catalogue references', () => {
  it('resolves every static t() key in app, components and lib', () => {
    const keys = referencedKeys()
    expect(keys.size).toBeGreaterThan(300)
    const missing = [...keys]
      .filter(([key]) => !ENGLISH.has(key))
      .map(([key, files]) => `${key} (${[...new Set(files)].join(', ')})`)
      .sort()
    expect(missing).toEqual([])
  })

  it('resolves the reader navigation labels the class was found in', () => {
    for (const key of [
      'reader.nav.title',
      'reader.nav.previous',
      'reader.nav.next',
      'reader.status.loading',
    ]) {
      expect(ENGLISH.get(key)).toBeTruthy()
    }
  })

  it('resolves the Latin hover strings in every locale at runtime', async () => {
    const keys = [
      'translate.source.latinHoverNote',
      'translate.source.latinHoverSyncope',
      'translate.source.latinHoverPrefix',
      'translate.source.latinHoverAttached',
      'translate.source.latinHoverNoStrongs',
    ]
    for (const key of keys) expect(ENGLISH.get(key)).toBeTruthy()

    for (const locale of SUPPORTED_LOCALES) {
      const messages = await loadAllMessages(locale)
      for (const key of keys) {
        expect(typeof messages[key], `${locale} ${key}`).toBe('string')
        expect(messages[key].trim().length, `${locale} ${key}`).toBeGreaterThan(0)
      }
    }
  })
})

describe('runtime fallback', () => {
  it('prefers the locale string, then the English source, then the key', async () => {
    const { translateMessage } = await import('@/components/i18n-provider')
    expect(translateMessage({ 'reader.nav.previous': 'Capitulo anterior' }, 'reader.nav.previous', 'Previous chapter')).toBe(
      'Capitulo anterior',
    )
    expect(translateMessage({}, 'reader.nav.previous', 'Previous chapter')).toBe('Previous chapter')
    expect(translateMessage({}, 'reader.nav.previous')).toBe('reader.nav.previous')
  })
})
