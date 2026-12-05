import { describe, expect, it } from 'vitest'
import { createStringMemo } from '@/lib/services/string-memo'
import {
  clearSoundKeyMemo,
  soundKey,
  soundKeyMemoSize,
} from '@/lib/services/phonetic-match'
import {
  clearFoldMemo,
  foldMemoSize,
  foldTransliteration,
} from '@/lib/services/transliteration-match'

describe('createStringMemo', () => {
  function counter() {
    const calls: string[] = []
    return { calls }
  }

  it('computes once per distinct input and answers from the memo afterwards', () => {
    const seen = counter()
    const memo = createStringMemo({
      limit: 10,
      maxLength: 20,
      compute: (value) => {
        seen.calls.push(value)
        return value.toUpperCase()
      },
    })

    expect(memo.fold('alpha')).toBe('ALPHA')
    expect(memo.fold('alpha')).toBe('ALPHA')
    expect(seen.calls).toEqual(['alpha'])
    expect(memo.size()).toBe(1)
  })

  it('evicts the oldest entry past the cap and still computes a correct miss', () => {
    const seen = counter()
    const memo = createStringMemo({
      limit: 3,
      maxLength: 20,
      compute: (value) => {
        seen.calls.push(value)
        return value.toUpperCase()
      },
    })

    for (const value of ['a', 'b', 'c', 'd']) memo.fold(value)
    expect(memo.size()).toBe(3)
    // `a` was the oldest and is gone; the cap only decides what is remembered.
    expect(memo.fold('a')).toBe('A')
    expect(seen.calls.filter((value) => value === 'a')).toHaveLength(2)
    expect(memo.size()).toBe(3)
  })

  it('folds an over-long input without holding it', () => {
    const memo = createStringMemo({
      limit: 10,
      maxLength: 4,
      compute: (value) => value.toUpperCase(),
    })

    expect(memo.fold('toolong')).toBe('TOOLONG')
    expect(memo.fold('toolong')).toBe('TOOLONG')
    expect(memo.size()).toBe(0)
  })

  it('clears every entry', () => {
    const memo = createStringMemo({
      limit: 10,
      maxLength: 20,
      compute: (value) => value.toUpperCase(),
    })
    memo.fold('alpha')
    memo.clear()
    expect(memo.size()).toBe(0)
    expect(memo.fold('alpha')).toBe('ALPHA')
  })
})

describe('soundKey memo', () => {
  it('returns the same key it always did, including on a cached repeat', () => {
    clearSoundKeyMemo()
    expect(soundKey('chesed')).toBe('hesed')
    expect(soundKey('hesed')).toBe('hesed')
    expect(soundKey('chesed')).toBe('hesed')
    expect(soundKey('chesed')).toBe(soundKey('chesed'))
    expect(soundKey('agape')).not.toBe(soundKey('agapi'))
  })

  it('holds one entry per distinct spelling', () => {
    clearSoundKeyMemo()
    soundKey('chesed')
    soundKey('chesed')
    soundKey('hesed')
    expect(soundKeyMemoSize()).toBe(2)
  })

  it('does not hold an over-long value but still folds it', () => {
    clearSoundKeyMemo()
    const long = 'a'.repeat(250)
    expect(soundKey(long)).toBe('a'.repeat(250))
    expect(soundKeyMemoSize()).toBe(0)
    clearSoundKeyMemo()
  })
})

describe('foldTransliteration memo', () => {
  it('returns the same fold it always did, including on a cached repeat', () => {
    clearFoldMemo()
    expect(foldTransliteration('Bərēšîṯ')).toBe('bereshit')
    expect(foldTransliteration('Bərēšîṯ')).toBe('bereshit')
    expect(foldTransliteration('Bərēšîṯ')).toBe(foldTransliteration('bereshit'))
  })

  it('holds one entry per distinct spelling', () => {
    clearFoldMemo()
    foldTransliteration('bereshit')
    foldTransliteration('bereshit')
    foldTransliteration('reshit')
    expect(foldMemoSize()).toBe(2)
  })

  it('does not hold an over-long value but still folds it', () => {
    clearFoldMemo()
    const long = `${'a'.repeat(250)}!`
    expect(foldTransliteration(long)).toBe('a'.repeat(250))
    expect(foldMemoSize()).toBe(0)
    clearFoldMemo()
  })
})
