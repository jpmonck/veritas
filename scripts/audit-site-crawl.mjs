#!/usr/bin/env node
/**
 * Whole-site link and route audit against a local server.
 *
 *   node scripts/audit-site-crawl.mjs --base http://localhost:3913 --cap 800
 *
 * Breadth-first from the seeds below, then checks every internal anchor target
 * discovered (even ones beyond the page cap) and the fragments they name.
 * Writes JSON to /tmp/veritas-site-audit.json and a readable summary to stdout.
 *
 * No API calls to the app's model-backed routes; this only GETs HTML.
 */
import { load } from 'cheerio'
import { writeFileSync } from 'node:fs'

const args = process.argv.slice(2)
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i === -1 ? fallback : args[i + 1]
}

const BASE = arg('base', 'http://localhost:3913').replace(/\/$/, '')
const CAP = Number(arg('cap', '800'))
const CONCURRENCY = Number(arg('concurrency', '4'))
const OUT = arg('out', '/tmp/veritas-site-audit.json')

const SEEDS = [
  '/',
  '/word',
  '/word/read',
  '/lexicon',
  '/lexicon/greek',
  '/lexicon/hebrew',
  '/lexicon/latin',
  '/lexicon/analysis',
  '/lexicon/frequency',
  '/scholar',
  '/scholar/historical-texts',
  '/explore',
  '/education',
  '/education/systematic-theology',
  '/education/greek-basics',
  '/education/hebrew-basics',
  '/documentation',
  '/credits',
  '/search',
  '/search/semantic',
  '/translate',
  '/create',
  '/community',
  '/study',
  '/word-study',
  '/words',
  '/settings',
  '/capture',
  '/for-pastors',
  '/for-students',
  '/research-guides',
  '/contributing',
  '/blog/why-original-languages',
  '/blog/ai-theological-integrity',
  '/auth/error',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/read/psalms/119',
  '/read/john/1',
  '/read/genesis/1',
  '/lexicon/H1',
  '/lexicon/G3056',
  '/this-route-does-not-exist-veritas-audit',
]

/** Never fetched: model-backed or mutating surfaces. */
const SKIP_PREFIXES = ['/api/research', '/api/translation/ai', '/api/embeddings']

const seen = new Set()
const discovered = new Set()
const pages = new Map()
const anchors = new Map() // href -> Set(source)
const external = new Map()
const queue = []

const normalize = (raw, from) => {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed || trimmed.startsWith('mailto:') || trimmed.startsWith('tel:'))
    return null
  if (trimmed.startsWith('javascript:')) return { javascript: trimmed }
  let url
  try {
    url = new URL(trimmed, BASE + from)
  } catch {
    return { invalid: trimmed }
  }
  if (url.origin !== new URL(BASE).origin) return { external: url.href }
  return {
    path: url.pathname + url.search,
    hash: url.hash,
  }
}

// A fragment's base page may sit outside the crawl's cap. Fetching it here keeps
// the fragment verdict an observation rather than an assumption. It is kept in
// its own map so it does not inflate the page and status counts.
const extraPages = new Map()

async function loadExtra(path) {
  if (extraPages.has(path)) return extraPages.get(path)
  let ids = null
  try {
    const res = await fetchPage(path)
    // A non-200 base page is unexamined, not a missing anchor: an empty id list
    // would otherwise read as "the hash is absent" and report a false miss.
    if (res.status === 200 && res.text) ids = inspect(path, res, res.text).ids
  } catch {
    ids = null
  }
  extraPages.set(path, ids)
  return ids
}

async function fetchPage(path) {
  const started = Date.now()
  const res = await fetch(BASE + path, {
    redirect: 'manual',
    headers: { 'user-agent': 'veritas-local-link-audit' },
    signal: AbortSignal.timeout(120_000),
  })
  const ms = Date.now() - started
  const type = res.headers.get('content-type') || ''
  const text = type.includes('text/html') ? await res.text() : ''
  return { status: res.status, location: res.headers.get('location'), type, text, ms }
}

function inspect(path, res, text) {
  const $ = load(text)
  const hrefs = new Map()
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href')
    const label = ($(el).text() || '').replace(/\s+/g, ' ').trim().slice(0, 80)
    if (!href) return
    if (!hrefs.has(href)) hrefs.set(href, label)
  })
  const headings = $('h1,h2,h3,h4,h5,h6')
    .map((_, el) => ({ level: Number(el.tagName[1]), text: $(el).text().replace(/\s+/g, ' ').trim().slice(0, 90) }))
    .get()
  const ids = new Set()
  $('[id]').each((_, el) => {
    const id = $(el).attr('id')
    if (id) ids.add(id)
  })
  const forms = $('form').length
  const unlabeledInputs = []
  $('input,select,textarea').each((_, el) => {
    const type = ($(el).attr('type') || '').toLowerCase()
    if (['hidden', 'submit', 'button', 'image'].includes(type)) return
    const id = $(el).attr('id')
    const aria = $(el).attr('aria-label') || $(el).attr('aria-labelledby')
    const wrapped = $(el).closest('label').length > 0
    const labelled = id && $(`label[for="${id}"]`).length > 0
    if (!aria && !wrapped && !labelled) {
      unlabeledInputs.push({ tag: el.tagName, type, name: $(el).attr('name') || null })
    }
  })
  const images = $('img')
  const imagesWithoutAlt = images.filter((_, el) => !$(el).attr('alt') && $(el).attr('aria-hidden') !== 'true').length
  const emptyButtons = []
  $('button').each((_, el) => {
    const name =
      $(el).attr('aria-label') ||
      $(el).attr('aria-labelledby') ||
      ($(el).text() || '').trim() ||
      $(el).attr('title')
    if (!name) emptyButtons.push({ html: $(el).html()?.replace(/\s+/g, ' ').slice(0, 80) })
  })
  return {
    path,
    status: res.status,
    location: res.location,
    ms: res.ms,
    title: $('title').first().text().trim(),
    lang: $('html').attr('lang') || null,
    main: $('main').length,
    navs: $('nav').length,
    header: $('header').length,
    footer: $('footer').length,
    headings,
    ids: [...ids],
    forms,
    unlabeledInputs,
    images: images.length,
    imagesWithoutAlt,
    emptyButtons,
    hrefs: [...hrefs.entries()].map(([href, label]) => ({ href, label })),
  }
}

let queueIndex = 0
let activeFetches = 0

async function worker() {
  while (true) {
    if (queueIndex >= queue.length) {
      if (activeFetches === 0) return
      await new Promise((resolve) => setTimeout(resolve, 80))
      continue
    }
    const path = queue[queueIndex++]
    if (!path || seen.has(path)) continue
    seen.add(path)
    activeFetches += 1
    try {
    if (SKIP_PREFIXES.some((p) => path.startsWith(p))) continue
    let res
    try {
      res = await fetchPage(path)
    } catch (err) {
      pages.set(path, { path, error: String(err) })
      continue
    }
    if (res.status >= 300 && res.status < 400) {
      pages.set(path, { path, status: res.status, location: res.location, ms: res.ms })
      const next = normalize(res.location, path)
      if (next?.path && !seen.has(next.path)) {
        seen.add(next.path)
        pages.set(next.path, { path: next.path, redirectTarget: true })
      }
      continue
    }
    if (res.type.includes('text/html')) {
      const info = inspect(path, res, res.text)
      pages.set(path, info)
      for (const { href } of info.hrefs) {
        const n = normalize(href, path)
        if (n?.external) {
          external.set(n.external, (external.get(n.external) || new Set()).add(path))
          continue
        }
        if (n?.javascript) {
          anchors.set(`javascript: ${path}`, new Set([path]))
          continue
        }
        if (n?.invalid) {
          anchors.set(n.invalid, (anchors.get(n.invalid) || new Set()).add(path))
          continue
        }
        if (!n?.path) continue
        anchors.set(n.path + (n.hash || ''), (anchors.get(n.path + (n.hash || '')) || new Set()).add(path))
        const target = n.path
        if (!discovered.has(target) && discovered.size < CAP) {
          discovered.add(target)
          queue.push(target)
        }
      }
    } else {
      pages.set(path, { path, status: res.status, type: res.type, ms: res.ms })
    }
    } finally {
      activeFetches -= 1
    }
  }
}

async function main() {
  for (const seed of SEEDS) {
    if (!discovered.has(seed)) {
      discovered.add(seed)
      queue.push(seed)
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()))

  // Some links name a redirect target that was never queued; fetch those so the
  // report can say where the redirect actually lands.
  const unfetched = [...anchors.keys()]
    .map((a) => a.split('#')[0])
    .filter((p) => p && !pages.has(p) && !SKIP_PREFIXES.some((s) => p.startsWith(s)))
  for (let i = 0; i < unfetched.length; i += CONCURRENCY) {
    const batch = unfetched.slice(i, i + CONCURRENCY)
    await Promise.all(
      batch.map(async (p) => {
        try {
          const res = await fetchPage(p)
          pages.set(p, {
            path: p,
            status: res.status,
            location: res.location,
            type: res.type,
            ms: res.ms,
            checkedOnly: true,
          })
        } catch (err) {
          pages.set(p, { path: p, error: String(err), checkedOnly: true })
        }
      }),
    )
  }

  // Fragment check: for every internal href with a hash whose base page we hold,
  // see whether the id exists. A base page outside the crawl's reach is fetched
  // once here, because "we did not look" is not "nothing is missing": that is
  // the same defect as a verifier that credits claims past its cap.
  const fragments = []
  for (const [anchor, sources] of anchors) {
    const [base, hash] = anchor.split('#')
    if (!hash) continue
    let ids = pages.get(base || '/')?.ids
    if (!ids?.length) ids = await loadExtra(base || '/')
    if (!ids?.length) {
      fragments.push({
        anchor,
        sources: [...sources],
        status: 'unknown',
        checked: false,
      })
      continue
    }
    if (!ids.includes(hash)) {
      fragments.push({ anchor, sources: [...sources], status: 200, checked: true, missingId: hash })
    } else {
      fragments.push({ anchor, sources: [...sources], status: 200, checked: true })
    }
  }

  const broken = []
  for (const [anchor, sources] of anchors) {
    const base = anchor.split('#')[0] || '/'
    const page = pages.get(base)
    if (!page) continue
    if (page.error || (page.status && page.status >= 400)) {
      broken.push({
        href: anchor,
        status: page.error ? 'error' : page.status,
        location: page.location || null,
        sources: [...sources],
      })
    }
  }
  const placeholders = []
  const pageEntries = [...pages.values()]
  for (const page of pageEntries) {
    if (!page.hrefs) continue
    for (const { href, label } of page.hrefs) {
      if (href === '#' || href === '') {
        placeholders.push({ page: page.path, href, label })
      }
    }
  }

  const fragmentChecked = fragments.filter((f) => f.checked).length
  const fragmentUnchecked = fragments.length - fragmentChecked
  const summary = {
    generatedAt: new Date().toISOString(),
    base: BASE,
    cap: CAP,
    pagesFetched: [...pages.values()].filter((p) => !p.checkedOnly).length,
    anchorsDiscovered: anchors.size,
    fragmentTargets: { checked: fragmentChecked, unchecked: fragmentUnchecked, missing: fragments.filter((f) => f.missingId).length },
    statusCounts: Object.fromEntries(
      Object.entries(
        [...pages.values()].reduce((acc, p) => {
          const k = p.error ? 'error' : String(p.status ?? 'unknown')
          acc[k] = (acc[k] || 0) + 1
          return acc
        }, {}),
      ).sort((a, b) => b[1] - a[1]),
    ),
    broken,
    fragments,
    placeholders,
    external: [...external.entries()].map(([href, sources]) => ({ href, sources: [...sources] })),
    pages: pageEntries,
  }
  writeFileSync(OUT, JSON.stringify(summary, null, 2))
  console.log(`wrote ${OUT}`)
  console.log(`pages fetched: ${summary.pagesFetched}, anchors: ${anchors.size}`)
  console.log('status counts:', summary.statusCounts)
  console.log(`broken: ${broken.length}, fragments: ${fragmentChecked} checked / ${fragmentUnchecked} unchecked / ${fragments.filter((f) => f.missingId).length} missing, placeholders: ${placeholders.length}`)
  if (fragmentUnchecked > 0) {
    console.log(`UNCHECKED ${fragmentUnchecked} fragment target(s): their base page was not readable, so the anchor was not verified.`)
  }
  for (const b of broken.slice(0, 60)) console.log(`BROKEN ${b.status} ${b.href} <- ${b.sources.slice(0, 3).join(', ')}`)
  for (const f of fragments.filter((x) => x.missingId).slice(0, 40)) console.log(`FRAGMENT ${f.anchor} <- ${f.sources.slice(0, 3).join(', ')}`)
  for (const p of placeholders.slice(0, 40)) console.log(`PLACEHOLDER ${p.href} on ${p.page}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
