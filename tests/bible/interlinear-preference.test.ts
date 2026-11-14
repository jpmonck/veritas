import { describe, expect, it, vi } from 'vitest'
import {
  INTERLINEAR_PARAM,
  INTERLINEAR_STORAGE_KEY,
  interlinearSearch,
  parseInterlinearValue,
  readStoredInterlinear,
  resolveInterlinearPreference,
  writeStoredInterlinear,
} from '@/lib/bible/interlinear-preference'

/**
 * The interlinear control's persistence contract.
 *
 * The source line was shipped ON, so these pin the two things a regression
 * would break: a bare deep link still shows it, and an explicit choice (URL or
 * storage) is not lost. Nothing here touches the DOM.
 */

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value)
    },
    values,
  }
}

describe('interlinear default', () => {
  it('is ON when the URL and storage are both silent', () => {
    expect(resolveInterlinearPreference({})).toBe(true)
    expect(resolveInterlinearPreference({ param: null, stored: null })).toBe(true)
    expect(resolveInterlinearPreference({ param: '', stored: '' })).toBe(true)
  })

  it('treats an unreadable value as absent rather than OFF', () => {
    expect(resolveInterlinearPreference({ param: 'maybe', stored: 'nonsense' })).toBe(true)
    expect(parseInterlinearValue('maybe')).toBeNull()
  })
})

describe('precedence', () => {
  it('lets an explicit URL parameter win over storage', () => {
    expect(resolveInterlinearPreference({ param: 'on', stored: 'off' })).toBe(true)
    expect(resolveInterlinearPreference({ param: 'off', stored: 'on' })).toBe(false)
  })

  it('falls back to the stored preference when the URL says nothing', () => {
    expect(resolveInterlinearPreference({ param: null, stored: 'off' })).toBe(false)
    expect(resolveInterlinearPreference({ param: null, stored: 'on' })).toBe(true)
  })

  it('accepts the spellings a hand-edited URL may use', () => {
    expect(parseInterlinearValue('ON')).toBe(true)
    expect(parseInterlinearValue('0')).toBe(false)
    expect(parseInterlinearValue('true')).toBe(true)
    expect(parseInterlinearValue('false')).toBe(false)
    expect(parseInterlinearValue('  off  ')).toBe(false)
  })
})

describe('toggling', () => {
  it('keeps every deep-link parameter while writing the toggle', () => {
    const search = interlinearSearch('?book=John&chapter=1&translation=VUL', false)
    const params = new URLSearchParams(search)

    expect(params.get('book')).toBe('John')
    expect(params.get('chapter')).toBe('1')
    expect(params.get('translation')).toBe('VUL')
    expect(params.get(INTERLINEAR_PARAM)).toBe('off')
  })

  it('round-trips back to ON without dropping the translation', () => {
    const off = interlinearSearch('?book=John&chapter=1&translation=VUL', false)
    const on = interlinearSearch(`?${off}`, true)
    const params = new URLSearchParams(on)

    expect(params.get('translation')).toBe('VUL')
    expect(params.get(INTERLINEAR_PARAM)).toBe('on')
  })

  it('works when the current search has no leading question mark', () => {
    expect(new URLSearchParams(interlinearSearch('book=Psalms&chapter=119', true)).get('book')).toBe(
      'Psalms',
    )
  })

  it('writes the same value to storage that it writes to the URL', () => {
    const storage = memoryStorage()
    writeStoredInterlinear(storage, false)
    expect(storage.values.get(INTERLINEAR_STORAGE_KEY)).toBe('off')
    writeStoredInterlinear(storage, true)
    expect(storage.values.get(INTERLINEAR_STORAGE_KEY)).toBe('on')
  })
})

describe('storage failures', () => {
  it('reads null when storage itself throws', () => {
    const hostile = {
      getItem: vi.fn(() => {
        throw new Error('storage disabled')
      }),
    }
    expect(readStoredInterlinear(hostile)).toBeNull()
  })

  it('does not throw when writing is refused', () => {
    const hostile = {
      setItem: vi.fn(() => {
        throw new Error('quota exceeded')
      }),
    }
    expect(() => writeStoredInterlinear(hostile, false)).not.toThrow()
  })

  it('treats missing storage as no preference', () => {
    expect(readStoredInterlinear(null)).toBeNull()
    expect(() => writeStoredInterlinear(undefined, true)).not.toThrow()
  })
})
