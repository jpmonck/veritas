/**
 * IndexNow key hosting.
 *
 * IndexNow asks a crawler to fetch `https://<host>/<key>.txt` and confirm the
 * body is exactly the key before accepting any URL. The key is public by
 * design — it is printed in that file — so it is not a credential: the only
 * thing that must not happen is serving a key the operator has not set.
 *
 * Nothing activates until `INDEXNOW_KEY` is present in the environment: with
 * the variable unset the route answers 404, so a deployment without it behaves
 * exactly as it does today.
 *
 * The root path is mapped here rather than by a file in `public/` because the
 * key is an operator choice, not a source file: `next.config.mjs` rewrites
 * `/{key}.txt` to this handler, and the handler compares the requested segment
 * with the environment value.
 */
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ key: string }> }

export async function GET(_request: Request, { params }: RouteContext) {
  const configured = (process.env.INDEXNOW_KEY ?? '').trim()
  if (!/^[A-Za-z0-9-]{8,128}$/.test(configured)) {
    return new NextResponse('Not found', { status: 404 })
  }

  const { key } = await params
  const requested = (key ?? '').replace(/\.txt$/i, '').trim()
  if (requested !== configured) {
    return new NextResponse('Not found', { status: 404 })
  }

  return new NextResponse(configured, {
    status: 200,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  })
}
