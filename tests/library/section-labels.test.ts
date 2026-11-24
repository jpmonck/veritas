import { describe, expect, it } from 'vitest'

import { partLabel, sectionLabel } from '@/app/scholar/historical-texts/data'

describe('historical reader labels for the 2026-11-23 works', () => {
  it('addresses a Pensée by its printed number under its printed section', () => {
    expect(sectionLabel('Pensées', 3, 0, true)).toBe('Section 3')
    expect(sectionLabel('Pensées', 3, 217, true)).toBe('Pensée 217')
    expect(partLabel('Pensées', 3)).toBe('Section 3')
  })

  it('names both ordinals of a Taylor section, and the chapter alone for its opening', () => {
    expect(sectionLabel('Holy Living', 2, 0, true)).toBe('Chapter 2')
    expect(sectionLabel('Holy Living', 2, 4, true)).toBe('Chapter 2, Section 4')
    expect(partLabel('Holy Living', 2)).toBe('Chapter 2')
  })

  it('names a Wesley sermon by its continuous printed number and groups by series', () => {
    expect(sectionLabel('Sermons on Several Occasions', 4, 129, true)).toBe('Sermon 129')
    expect(partLabel('Sermons on Several Occasions', 1)).toBe('First Series')
    expect(partLabel('Sermons on Several Occasions', 5)).toBe('Fifth Series')
  })

  it('names a Life of Antony division by its printed section number', () => {
    expect(sectionLabel('Life of Antony', 1, 12, true)).toBe('Section 12')
  })

  it('leaves every other work on the Book/Chapter vocabulary', () => {
    expect(sectionLabel('Confessions', 9, 4, true)).toBe('Chapter 4')
    expect(sectionLabel('Confessions', 9, 0, true)).toBe('Book 9 — Introduction')
    expect(partLabel('Confessions', 9)).toBe('Book 9')
  })

  it('names a Dionysian chapter by the CAPUT the edition prints, not "Chapter"', () => {
    expect(sectionLabel('The Heavenly Hierarchy', 1, 4, true)).toBe('Caput 4')
    expect(sectionLabel('The Ecclesiastical Hierarchy', 1, 7, true)).toBe('Caput 7')
  })
})
