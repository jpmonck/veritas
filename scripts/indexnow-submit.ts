/**
 * Submit the sitemap's URLs to IndexNow (Bing, Yandex, Seznam, Naver).
 *
 * Google does not use IndexNow; this is the only push channel available
 * without a Google credential, so it is wired here rather than left as advice.
 *
 * Nothing runs unless `INDEXNOW_KEY` is set in the environment, and the same
 * value must be served at `https://<host>/<key>.txt` — the rewrite in
 * `next.config.mjs` serves it from `/api/indexnow/key/[key]` once the variable
 * is present in the deployment. The protocol requires the endpoint to verify
 * that file before it accepts any URL, so an unset or mismatched key is
 * rejected by the endpoint rather than silently ignored.
 *
 * Usage
 *   INDEXNOW_KEY=… npx tsx scripts/indexnow-submit.ts            # everything
 *   INDEXNOW_KEY=… npx tsx scripts/indexnow-submit.ts --limit=500 # first 500
 *   INDEXNOW_KEY=… npx tsx scripts/indexnow-submit.ts --dry      # print only
 *
 * The URL list is read from the live sitemap rather than rebuilt, so what is
 * submitted is exactly what a crawler can fetch.
 */
const HOST = process.env.INDEXNOW_HOST ?? 'www.veritasapp.au'
const ENDPOINT = 'https://api.indexnow.org/indexnow'
/** IndexNow accepts up to 10,000 URLs per request. */
const BATCH = 10_000

function arg(name: string): string | undefined {
  const hit = process.argv.find((value) => value.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : undefined
}

async function sitemapUrls(): Promise<string[]> {
  const response = await fetch(`https://${HOST}/sitemap.xml`)
  if (!response.ok) throw new Error(`sitemap: HTTP ${response.status}`)
  const xml = await response.text()
  return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1].trim())
}

async function main() {
  const key = (process.env.INDEXNOW_KEY ?? '').trim()
  if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) {
    console.error('INDEXNOW_KEY is not set to a valid key; nothing was submitted.')
    console.error('Set it, deploy so /' + '<key>.txt serves it, then run this again.')
    process.exitCode = 1
    return
  }

  const dry = process.argv.includes('--dry')
  const limit = Number(arg('limit') ?? '0')

  const all = await sitemapUrls()
  const urls = limit > 0 ? all.slice(0, limit) : all
  console.log(`${urls.length} of ${all.length} sitemap URLs selected for ${HOST}.`)

  // The key file must answer before any submission is worth sending.
  const proof = await fetch(`https://${HOST}/${key}.txt`)
  const body = proof.ok ? (await proof.text()).trim() : ''
  if (body !== key) {
    console.error(`https://${HOST}/${key}.txt did not return the key (HTTP ${proof.status}).`)
    process.exitCode = 1
    return
  }

  for (let start = 0; start < urls.length; start += BATCH) {
    const urlList = urls.slice(start, start + BATCH)
    if (dry) {
      console.log(`[dry] would submit ${urlList.length} URLs (${urlList[0]} … ${urlList.at(-1)})`)
      continue
    }
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: HOST,
        key,
        keyLocation: `https://${HOST}/${key}.txt`,
        urlList,
      }),
    })
    console.log(
      `submitted ${urlList.length} URLs: HTTP ${response.status}${
        response.status === 200 || response.status === 202 ? '' : ` — ${await response.text()}`
      }`,
    )
    // A burst of requests looks like abuse; one batch per second is ample.
    if (start + BATCH < urls.length) await new Promise((resolve) => setTimeout(resolve, 1000))
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
