import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * The header must carry real section anchors, not only disclosure buttons.
 *
 * Measured 2026-11-24 against production: `/$ curl -s …/ | count anchors in
 * <nav>` answered `anchors: 1 (the logo) buttons: 6`. Every top-level label was
 * a `<button>` whose links existed only after a click, so a breadth-first crawl
 * from `/` reached its first lexicon entry at depth 5 — the shape of the
 * 15,459-URL "Discovered — currently not indexed" queue.
 *
 * The fix is a link plus a separate sibling toggle. These assertions read the
 * JSX because the component is a client component that needs Next's router
 * and the i18n provider; the rendered proof is the production HTML measured
 * after the build (`/` must contain `/lexicon`, `/explore`, `/create` and
 * `/community` as `<a href>`).
 */
const source = readFileSync(join(process.cwd(), 'components/navigation.tsx'), 'utf8')

const SECTION_ROOTS = [
  ['Study', '/lexicon'],
  ['Explore', '/explore'],
  ['Create', '/create'],
  ['Community', '/community'],
] as const

describe('the header navigation emits section anchors', () => {
  it('gives every top-level label a real href to a section root', () => {
    for (const [name, href] of SECTION_ROOTS) {
      expect(source, `${name} has no href`).toContain(`name: "${name}"`)
      expect(source, `${name} does not link ${href}`).toContain(`href: "${href}"`)
    }
  })

  it('renders the label as a Link, twice: desktop and mobile', () => {
    const links = source.match(/href=\{category\.href\}/g) ?? []
    expect(links).toHaveLength(2)
  })

  it('keeps the disclosure a sibling, never a parent, of the link', () => {
    // The known-bad shape is a <Link> inside a <button>: nested interactive
    // content, and the inner link is unreachable by keyboard. The link must
    // close before the toggle opens, and the panel must come after both.
    let from = 0
    for (let occurrence = 0; occurrence < 2; occurrence += 1) {
      const link = source.indexOf('href={category.href}', from)
      expect(link).toBeGreaterThan(-1)
      const closeLink = source.indexOf('</Link>', link)
      const toggle = source.indexOf('<button', link)
      const panel = source.indexOf('aria-controls=', link)
      expect(closeLink).toBeGreaterThan(link)
      expect(toggle, 'the toggle is a sibling after the link').toBeGreaterThan(closeLink)
      expect(panel).toBeGreaterThan(closeLink)
      from = toggle
    }
  })

  it('keeps the disclosure labelled, expanded and associated', () => {
    expect(source).toMatch(/aria-expanded=\{openDropdown === category\.name\}/)
    expect(source).toMatch(/aria-haspopup="true"/)
    expect(source).toMatch(/aria-controls=\{`nav-panel-\$\{category\.key\}`\}/)
    expect(source).toMatch(/aria-controls=\{`mobile-nav-panel-\$\{category\.key\}`\}/)
    // The toggle's name says what it does. Repeating the label would give two
    // tab stops that announce the same word, and neither would say which one
    // navigates.
    expect(source.match(/aria-label=\{sectionMenuLabel\(category\)\}/g)).toHaveLength(2)
  })

  it('still closes the mobile menu when a link is followed', () => {
    // Same-path hash links do not change `pathname`, so the effect alone is
    // not enough; both the category link and every item link close it directly.
    expect(source.match(/setMobileMenuOpen\(false\)/g)?.length ?? 0).toBeGreaterThan(2)
    expect(source).toMatch(/useEffect\(\(\) => \{\s*setMobileMenuOpen\(false\)\s*setOpenDropdown\(null\)\s*\}, \[pathname\]\)/)
  })

  it('keeps Escape closing both menus', () => {
    expect(source).toMatch(/event\.key !== "Escape"/)
    expect(source).toContain('setOpenDropdown(null)')
  })
})

describe('the disclosure label is localised in every catalogue', () => {
  const LOCALES = ['en', 'es', 'fr', 'zh', 'zh-Hant'] as const

  it.each(LOCALES)('%s carries nav.sectionMenu', (locale) => {
    const catalogue = JSON.parse(
      readFileSync(join(process.cwd(), `locales/${locale}/common.json`), 'utf8'),
    ) as Record<string, string>
    expect(catalogue['nav.sectionMenu']).toContain('{section}')
  })
})
