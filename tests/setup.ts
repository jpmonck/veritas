import { afterEach, vi } from 'vitest'

/**
 * The suite must pass with no network. Modules under test are pure or use an
 * injected client, so any fetch is a mistake; make it loud rather than letting
 * a test depend on the machine's connectivity.
 *
 * The stub is installed once, before any test module is imported, and is not
 * restored by `restoreMocks` (that only restores `vi.spyOn`/`vi.fn` mocks).
 */
const offlineFetch = vi.fn(() => {
  throw new Error('network access is disabled in unit tests')
})

vi.stubGlobal('fetch', offlineFetch)

afterEach(() => {
  offlineFetch.mockClear()
})
