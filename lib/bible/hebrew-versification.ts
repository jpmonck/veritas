export interface HebrewVerse {
  chapter: number
  verse: number
}

export interface HebrewChapterSource {
  chapter: number
  verseFrom: number
  verseTo: number
  displayOffset: number
}

// The Hebrew text keeps Leningrad chapter numbers. The reader asks for the
// English chapter list: Joel has 3 chapters there, Malachi has 4.
// English Joel 2:28–32 is Hebrew Joel 3, and English Joel 3 is Hebrew Joel 4.
// English Malachi 4 is Hebrew Malachi 3:19–24.

export function englishToHebrewVerse(book: string, chapter: number, verse: number): HebrewVerse {
  if (book === 'Joel' && chapter === 2 && verse >= 28) return { chapter: 3, verse: verse - 27 }
  if (book === 'Joel' && chapter === 3) return { chapter: 4, verse }
  if (book === 'Malachi' && chapter === 4) return { chapter: 3, verse: verse + 18 }
  return { chapter, verse }
}

export function hebrewToEnglishVerse(book: string, chapter: number, verse: number): HebrewVerse {
  if (book === 'Joel' && chapter === 3) return { chapter: 2, verse: verse + 27 }
  if (book === 'Joel' && chapter === 4) return { chapter: 3, verse }
  if (book === 'Malachi' && chapter === 3 && verse >= 19) return { chapter: 4, verse: verse - 18 }
  return { chapter, verse }
}

export function englishChapterSources(book: string, chapter: number): HebrewChapterSource[] {
  if (book === 'Joel' && chapter === 2) {
    return [
      { chapter: 2, verseFrom: 1, verseTo: 27, displayOffset: 0 },
      { chapter: 3, verseFrom: 1, verseTo: 5, displayOffset: 27 },
    ]
  }
  if (book === 'Joel' && chapter === 3) {
    return [{ chapter: 4, verseFrom: 1, verseTo: 21, displayOffset: 0 }]
  }
  if (book === 'Malachi' && chapter === 3) {
    return [{ chapter: 3, verseFrom: 1, verseTo: 18, displayOffset: 0 }]
  }
  if (book === 'Malachi' && chapter === 4) {
    return [{ chapter: 3, verseFrom: 19, verseTo: 24, displayOffset: -18 }]
  }
  return [{ chapter, verseFrom: 1, verseTo: 999, displayOffset: 0 }]
}
