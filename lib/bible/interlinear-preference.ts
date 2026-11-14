/**
 * The reader's interlinear (source-line) preference.
 *
 * The source line was added ON for everyone, so the default has to stay ON:
 * an existing deep link (`?book=John&chapter=1&translation=VUL`) must render
 * exactly what it rendered before this control existed. A reader who turns it
 * off is remembered in two places, in this order of precedence:
 *
 *   1. the `?interlinear=on|off` query parameter (a shared link is explicit);
 *   2. `localStorage` (the reader's own last choice);
 *   3. ON (the pre-control behaviour).
 *
 * The parameter is always written on a toggle — including ON — so a reader can
 * share either state. An absent parameter is what falls back to storage, which
 * is why a bare deep link does not overwrite a stored preference.
 *
 * This module is pure and DOM-free: the component supplies the storage object,
 * so the rules can be tested without a browser.
 */

export const INTERLINEAR_PARAM = 'interlinear'
export const INTERLINEAR_STORAGE_KEY = 'veritas.reader.interlinear'

/** The two values the query parameter writes. */
export type InterlinearParamValue = 'on' | 'off'

/**
 * A URL or stored value, or `null` when it says nothing usable.
 * `1/0` and `true/false` are accepted because a hand-edited URL should not
 * silently flip the line to the default.
 */
export function parseInterlinearValue(value: string | null | undefined): boolean | null {
  const normalized = (value ?? '').trim().toLowerCase()
  if (normalized === 'on' || normalized === '1' || normalized === 'true') return true
  if (normalized === 'off' || normalized === '0' || normalized === 'false') return false
  return null
}

/**
 * Resolve the effective state. The URL wins over storage, and both fall back
 * to ON. An unreadable value is treated as absent rather than as OFF.
 */
export function resolveInterlinearPreference(input: {
  param?: string | null
  stored?: string | null
}): boolean {
  return parseInterlinearValue(input.param) ?? parseInterlinearValue(input.stored) ?? true
}

/** The storage shape this module needs; `localStorage` satisfies it. */
export type ReadableStorage = Pick<Storage, 'getItem'>
export type WritableStorage = Pick<Storage, 'setItem'>

/**
 * Read the stored preference, never throwing. Private browsing, a disabled
 * storage policy and a full quota are all "no preference", not a reader error.
 */
export function readStoredInterlinear(storage: ReadableStorage | null | undefined): string | null {
  if (!storage) return null
  try {
    return storage.getItem(INTERLINEAR_STORAGE_KEY)
  } catch {
    return null
  }
}

/** Persist the preference, never throwing. */
export function writeStoredInterlinear(
  storage: WritableStorage | null | undefined,
  enabled: boolean,
): void {
  if (!storage) return
  try {
    storage.setItem(INTERLINEAR_STORAGE_KEY, enabled ? 'on' : 'off')
  } catch {
    // The URL parameter still carries the choice for this visit.
  }
}

/**
 * The query string after a toggle, with every existing parameter preserved.
 *
 * `search` may include the leading `?`. Book, chapter and translation are left
 * untouched, so toggling cannot break a `translation=VUL` deep link.
 */
export function interlinearSearch(search: string, enabled: boolean): string {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  params.set(INTERLINEAR_PARAM, enabled ? 'on' : 'off')
  return params.toString()
}
