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

describe('historical reader labels for the 2026-11-25 works', () => {
  it('names a Conference by its printed number and groups by Part', () => {
    expect(sectionLabel('The Conferences', 2, 14, true)).toBe('Conference 14')
    expect(sectionLabel('The Conferences', 2, 0, true)).toBe('Part 2')
    expect(partLabel('The Conferences', 3)).toBe('Part 3')
  })

  it('names the Procatechesis and the printed Lectures', () => {
    expect(sectionLabel('The Catechetical Lectures', 1, 0, true)).toBe('Procatechesis')
    expect(sectionLabel('The Catechetical Lectures', 1, 23, true)).toBe('Lecture 23')
  })

  it('marks the Institutes\' untranslated Book VI instead of calling it an introduction', () => {
    expect(sectionLabel('The Institutes', 6, 0, true)).toBe('Book 6 — Omitted')
    expect(sectionLabel('The Institutes', 5, 0, true)).toBe('Book 5 — Introduction')
    expect(sectionLabel('The Institutes', 12, 33, true)).toBe('Chapter 33')
  })
})

describe('historical reader labels for the 2026-11-25 Constitutions and Severus', () => {
  it('addresses a Constitution by its printed Sec. division, and the book title page by its Book', () => {
    // Books I, II, VII and VIII carry a chapter-0 row that is CCEL's book title
    // page; Books III-VI print no such row, so their first Section holds the
    // book's own heading inside the section text.
    expect(sectionLabel('The Apostolic Constitutions', 1, 0, true)).toBe('Book 1')
    expect(sectionLabel('The Apostolic Constitutions', 2, 4, true)).toBe('Section 4')
    expect(sectionLabel('The Apostolic Constitutions', 8, 2, true)).toBe('Section 2')
    expect(partLabel('The Apostolic Constitutions', 8)).toBe('Book 8')
  })

  it('calls the Life\'s opening row the Preface, not an introduction', () => {
    expect(sectionLabel('The Life of St. Martin', 1, 0, true)).toBe('Preface')
    expect(sectionLabel('The Life of St. Martin', 1, 7, true)).toBe('Chapter 7')
  })

  it('names a Dialogue chapter under its printed Dialogue, which restarts at Chapter I', () => {
    expect(sectionLabel('Dialogues of Sulpitius Severus', 1, 0, true)).toBe('Dialogue 1')
    expect(sectionLabel('Dialogues of Sulpitius Severus', 2, 9, true)).toBe('Chapter 9')
    expect(sectionLabel('Dialogues of Sulpitius Severus', 3, 18, true)).toBe('Chapter 18')
    expect(partLabel('Dialogues of Sulpitius Severus', 3)).toBe('Dialogue 3')
  })
})

describe('historical reader labels for the 2026-11-25 early-modern demonology works', () => {
  it('names the Daemonologie preface and numbers its chapters within each book', () => {
    // The 1597 printing gives the author's preface no ordinal, then restarts
    // `Chap. I.` in each of the three books. Chapter 0 must say "Preface",
    // not the generic "Book 1 — Introduction".
    expect(sectionLabel('Daemonologie', 1, 0, true)).toBe('Preface')
    expect(sectionLabel('Daemonologie', 1, 4, true)).toBe('Chapter 4')
    expect(sectionLabel('Daemonologie', 2, 7, true)).toBe('Chapter 7')
    expect(sectionLabel('Daemonologie', 3, 6, true)).toBe('Chapter 6')
    expect(partLabel('Daemonologie', 2)).toBe('Book 2')
  })

  it('calls the Wonders title page Front Matter and numbers its chapters from the Author\'s Defence', () => {
    expect(sectionLabel('The Wonders of the Invisible World', 1, 0, true)).toBe('Front Matter')
    expect(sectionLabel('The Wonders of the Invisible World', 1, 1, true)).toBe('Chapter 1')
    expect(sectionLabel('The Wonders of the Invisible World', 1, 8, true)).toBe('Chapter 8')
    expect(sectionLabel('The Wonders of the Invisible World', 1, 16, true)).toBe('Chapter 16')
  })

  it('names the Malleus Parts, its General Introduction and its Questions', () => {
    // Part III prints an unnumbered "GENERAL & INTRODUCTORY" section before
    // QUESTION I: it is not a Part title page, so it must not render "Part 3".
    expect(sectionLabel('Malleus Maleficarum', 1, 0, true)).toBe('Part 1')
    expect(sectionLabel('Malleus Maleficarum', 1, 7, true)).toBe('Question 7')
    expect(sectionLabel('Malleus Maleficarum', 2, 0, true)).toBe('Part 2')
    expect(sectionLabel('Malleus Maleficarum', 3, 0, true)).toBe('General Introduction')
    expect(sectionLabel('Malleus Maleficarum', 3, 35, true)).toBe('Question 35')
    expect(partLabel('Malleus Maleficarum', 3)).toBe('Part 3')
  })
})

describe('historical reader labels for the Dialogues import (2026-11-25)', () => {
  it('keeps Gregory\'s Dialogues on the printed Book/Chapter/Introduction vocabulary', () => {
    // The edition prints BOOK THE FIRST..FOURTH and CHAPTER I..LX, and books
    // I-III each print an unnumbered INTRODUCTION. No branch is needed, and
    // that is the point of this test: a work whose opening row is chapter 0
    // must not be silently captured by an earlier branch, and the generic
    // fallback must keep saying "Book N — Introduction" rather than "Part N"
    // or "Dialogue N" (which belongs to Sulpitius Severus' Dialogues).
    expect(sectionLabel('Dialogues', 1, 0, true)).toBe('Book 1 — Introduction')
    expect(sectionLabel('Dialogues', 2, 0, true)).toBe('Book 2 — Introduction')
    expect(sectionLabel('Dialogues', 3, 0, true)).toBe('Book 3 — Introduction')
    expect(sectionLabel('Dialogues', 1, 1, true)).toBe('Chapter 1')
    expect(sectionLabel('Dialogues', 2, 38, true)).toBe('Chapter 38')
    expect(sectionLabel('Dialogues', 4, 60, true)).toBe('Chapter 60')
    expect(partLabel('Dialogues', 4)).toBe('Book 4')
    // Book IV prints no INTRODUCTION, so its first row is Chapter 1 and no
    // chapter-0 row exists below bookNumber 4.
    expect(sectionLabel('Dialogues', 4, 0, true)).toBe('Book 4 — Introduction')
  })
})
