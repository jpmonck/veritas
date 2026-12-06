/**
 * The element a stage fragment names.
 *
 * `stagePath` writes `/education/<course>#stage-<id>`; the element carrying
 * that id is the stage's `<li>`. The `#` alone is stripped — the `stage-` part
 * is the id, not the prefix — because reading it as a prefix opened nothing and
 * a fragment link then scrolled to a stage whose lessons stayed shut.
 *
 * Kept free of the course data so the client component that opens the target
 * does not bundle every lesson.
 */
const STAGE_HASH = '#stage-'

export function stageElementId(hash: string): string | null {
  if (!hash.startsWith(STAGE_HASH)) return null
  const id = hash.slice(1)
  return id.length > STAGE_HASH.length - 1 ? id : null
}
