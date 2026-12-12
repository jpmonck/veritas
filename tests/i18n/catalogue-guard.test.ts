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
import { join, relative, sep } from 'node:path'

import ts from 'typescript'
import { beforeAll, describe, expect, it } from 'vitest'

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

interface CatalogueScan {
  merged: Catalogue
  /** Distinct keys each discovered namespace file parsed to, before merging. */
  perFile: Map<string, number>
}

/**
 * Read every namespace the directory advertises, and record what each file
 * yielded.
 *
 * `perFile` is the walk's own inventory: the guard asserts against it, so a
 * file that parses to nothing fails loudly instead of shrinking the merged
 * total until an arithmetic floor no longer notices.
 */
function catalogue(locale: SupportedLocale): CatalogueScan {
  const merged: Catalogue = new Map()
  const perFile = new Map<string, number>()
  for (const namespace of NAMESPACES) {
    const path = join(LOCALES_DIR, locale, `${namespace}.json`)
    const entries = flatten(JSON.parse(readFileSync(path, 'utf8')))
    perFile.set(namespace, entries.size)
    for (const [key, value] of entries) {
      // `loadAllMessages` assigns namespaces in order, so a collision is the
      // last writer; mirror that rather than inventing a merge rule.
      merged.set(key, value)
    }
  }
  return { merged, perFile }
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

/**
 * The same file set, enumerated by Node's own recursive `readdir`.
 *
 * The walk in `sourceFiles` recurses by hand; this is a different
 * implementation over the same tree. Comparing the two counts is what makes a
 * short walk fail: an arithmetic key floor (`keys.size > 300`) passes on a
 * truncated walk and fails on a legitimate refactor.
 */
function enumerateSourceFiles(dir: string): string[] {
  return (readdirSync(dir, { recursive: true }) as string[])
    .filter((path) => path.endsWith('.ts') || path.endsWith('.tsx'))
    .filter(
      (path) =>
        !path
          .split(sep)
          .some(
            (segment) =>
              segment === 'node_modules' || segment === '.next' || segment.startsWith('.'),
          ),
    )
}

type CodeRoot = (typeof CODE_ROOTS)[number]

/**
 * A cheap rejection before the parser, and the reason the walk is cheap.
 *
 * It must be a superset of what the AST keeps — a call whose callee is the
 * identifier `t` — so it is deliberately loose: `$t(` and `obj.t(` also reach
 * the parser and are then rejected by the AST. The earlier filter was
 * `text.includes('t(')`, which admitted 397 of 649 files because `split(` and
 * `format(` contain `t(`; parsing those was most of the walk's ~1.4 s.
 */
const MAYBE_T_CALL = /\bt\s*\(/

interface SourceScan {
  /** Every static `t('…')` key, mapped to the files that reference it. */
  keys: Map<string, string[]>
  /** Files the hand-written recursion visited, per root. */
  walked: Record<CodeRoot, number>
  /** Static keys found per root; zero means that root was not walked at all. */
  found: Record<CodeRoot, number>
}

function zeroed(): Record<CodeRoot, number> {
  return Object.fromEntries(CODE_ROOTS.map((root) => [root, 0])) as Record<CodeRoot, number>
}

/** Every static first argument of a call to an identifier named `t`. */
function scanSources(): SourceScan {
  const keys = new Map<string, string[]>()
  const walked = zeroed()
  const found = zeroed()
  for (const root of CODE_ROOTS) {
    for (const path of sourceFiles(join(ROOT, root))) {
      walked[root] += 1
      const text = readFileSync(path, 'utf8')
      if (!MAYBE_T_CALL.test(text)) continue
      const kind = path.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
      // Parent pointers are not read by this walk, and setting them is a second
      // pass over every node.
      const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, false, kind)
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
            found[root] += 1
          }
        }
        ts.forEachChild(node, visit)
      }
      visit(source)
    }
  }
  return { keys, walked, found }
}

const ENGLISH_SCAN = catalogue('en')
const ENGLISH = ENGLISH_SCAN.merged

describe('locale catalogues', () => {
  it('parses every catalogue file the glob discovers', () => {
    expect(NAMESPACES.length).toBeGreaterThan(0)
    // Every file the glob found was read, and each yielded at least one key.
    // This replaces `merged.size > 500`: a truncated walk or a file that
    // silently parses to nothing fails here instead of shrinking the total
    // until a magic floor stops noticing.
    expect([...ENGLISH_SCAN.perFile.keys()].sort()).toEqual(NAMESPACES)
    for (const [namespace, keyCount] of ENGLISH_SCAN.perFile) {
      expect(keyCount, `locales/en/${namespace}.json`).toBeGreaterThan(0)
    }
    // And every key in every discovered file survives the merge: the merged
    // catalogue is not allowed to omit a namespace, only to let a later one
    // overwrite a colliding key.
    for (const namespace of NAMESPACES) {
      const path = join(LOCALES_DIR, 'en', `${namespace}.json`)
      for (const key of flatten(JSON.parse(readFileSync(path, 'utf8'))).keys()) {
        expect(ENGLISH.has(key), `${namespace}: ${key}`).toBe(true)
      }
    }
  })

  it('never loads the dead `docs` namespace, which still describes features that do not exist', () => {
    // `locales/*/docs.json` holds 700-odd docs-page strings that no surface
    // reads: `loadAllMessages` builds its own namespace list and leaves `docs`
    // out. That matters because the file still carries fabricated product
    // claims — "Slide Deck", "Bulletin Insert", "Use the illustration
    // database", "Denominational Context" — so wiring the namespace in would
    // render them on the docs pages instead of leaving them inert. The page
    // itself was corrected in `14a4e4c` and `eb540b4`; this pins the other
    // half of the reason those corrections stay visible and the dead strings
    // stay invisible. Delete the namespace when it is worth a separate change,
    // and remove this test then.
    const source = readFileSync(join(CODE_ROOTS[2], 'i18n.ts'), 'utf8')
    const match = /const namespaces: TranslationNamespace\[\] = \[([\s\S]*?)\]/.exec(source)
    expect(
      match,
      'loadAllMessages builds its namespace list differently now; update this test rather than deleting it',
    ).not.toBeNull()
    expect(match![1], 'adding `docs` renders fabricated docs-page claims').not.toContain("'docs'")
  })

  it('gives every locale exactly the English key set, with no empty string', () => {
    const englishKeys = [...ENGLISH.keys()].sort()
    for (const locale of SUPPORTED_LOCALES) {
      const { merged: messages } = catalogue(locale)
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
  let scan: SourceScan

  beforeAll(() => {
    // One walk per file, outside the per-test budget. This is not a timeout
    // waiver: the assertions below fail when the walk is short, and the walk
    // itself is ~0.3 s because only files that can contain a `t()` call are
    // parsed.
    scan = scanSources()
  })

  it('resolves every static t() key in app, components and lib', () => {
    for (const root of CODE_ROOTS) {
      // The hand-written recursion and Node's recursive `readdir` are different
      // implementations over the same tree, so a disagreement means the walk
      // lost a directory. This is the structural replacement for
      // `keys.size > 300`, which both passed on a truncated walk and failed on
      // a legitimate refactor.
      expect(scan.walked[root], `${root}: files walked`).toBe(
        enumerateSourceFiles(join(ROOT, root)).length,
      )
      // A root that contributed no key was not walked at all.
      expect(scan.found[root], `${root}: t() keys found`).toBeGreaterThan(0)
    }

    const missing = [...scan.keys]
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
