export type Testament = 'OT' | 'NT'

export interface AuthorDefinition {
  author: string
  displayName: string
  era: string
  tradition: Testament
  books: string[]
  notes?: string
}

export const AUTHOR_DEFINITIONS: AuthorDefinition[] = [
  {
    author: 'Moses',
    displayName: 'Moses',
    era: 'Torah (15th–13th c. BCE)',
    tradition: 'OT',
    books: ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy'],
    notes: 'Pentateuch core narratives and law.',
  },
  {
    author: 'Joshua',
    displayName: 'Joshua',
    era: 'Conquest Era (13th c. BCE)',
    tradition: 'OT',
    books: ['Joshua'],
  },
  {
    author: 'Samuel',
    displayName: 'Samuel',
    era: 'Early Monarchy (11th c. BCE)',
    tradition: 'OT',
    books: ['Judges', 'Ruth', '1 Samuel', '2 Samuel'],
    notes: 'Traditional Deuteronomistic compiler.',
  },
  {
    author: 'David',
    displayName: 'Davidic Collection',
    era: 'United Monarchy (10th c. BCE)',
    tradition: 'OT',
    books: ['Psalms'],
    notes: 'Davidic core Psalms (Book I–II).',
  },
  {
    author: 'Solomon',
    displayName: 'Solomonic Wisdom',
    era: 'United Monarchy (10th c. BCE)',
    tradition: 'OT',
    books: ['Proverbs', 'Ecclesiastes', 'Song of Solomon'],
  },
  {
    author: 'Isaiah',
    displayName: 'Isaiah',
    era: '8th c. BCE',
    tradition: 'OT',
    books: ['Isaiah'],
  },
  {
    author: 'Jeremiah',
    displayName: 'Jeremiah',
    era: '7th–6th c. BCE',
    tradition: 'OT',
    books: ['Jeremiah', 'Lamentations'],
  },
  {
    author: 'Ezekiel',
    displayName: 'Ezekiel',
    era: '6th c. BCE',
    tradition: 'OT',
    books: ['Ezekiel'],
  },
  {
    author: 'Daniel',
    displayName: 'Daniel',
    era: '6th–5th c. BCE',
    tradition: 'OT',
    books: ['Daniel'],
  },
  {
    author: 'Ezra',
    displayName: 'Ezra-Nehemiah Chronicler',
    era: '5th c. BCE',
    tradition: 'OT',
    books: ['Ezra', 'Nehemiah', '1 Chronicles', '2 Chronicles'],
  },
  {
    author: 'Minor Prophets',
    displayName: 'The Twelve (Minor Prophets)',
    era: '8th–5th c. BCE',
    tradition: 'OT',
    books: [
      'Hosea',
      'Joel',
      'Amos',
      'Obadiah',
      'Jonah',
      'Micah',
      'Nahum',
      'Habakkuk',
      'Zephaniah',
      'Haggai',
      'Zechariah',
      'Malachi',
    ],
  },
  {
    author: 'Matthew',
    displayName: 'Matthew',
    era: 'Apostolic Era (1st c. CE)',
    tradition: 'NT',
    books: ['Matthew'],
  },
  {
    author: 'Mark',
    displayName: 'Mark',
    era: 'Apostolic Era (1st c. CE)',
    tradition: 'NT',
    books: ['Mark'],
  },
  {
    author: 'Luke',
    displayName: 'Luke',
    era: 'Apostolic Era (1st c. CE)',
    tradition: 'NT',
    books: ['Luke', 'Acts'],
  },
  {
    author: 'John',
    displayName: 'Johannine Corpus',
    era: 'Late 1st c. CE',
    tradition: 'NT',
    books: ['John', '1 John', '2 John', '3 John', 'Revelation'],
  },
  {
    author: 'Paul',
    displayName: 'Pauline Epistles',
    era: 'Apostolic Missions (40–60 CE)',
    tradition: 'NT',
    books: [
      'Romans',
      '1 Corinthians',
      '2 Corinthians',
      'Galatians',
      'Ephesians',
      'Philippians',
      'Colossians',
      '1 Thessalonians',
      '2 Thessalonians',
      '1 Timothy',
      '2 Timothy',
      'Titus',
      'Philemon',
    ],
  },
  {
    author: 'James',
    displayName: 'James',
    era: 'Jerusalem Church (mid 1st c. CE)',
    tradition: 'NT',
    books: ['James'],
  },
  {
    author: 'Peter',
    displayName: 'Petrine Letters',
    era: 'Apostolic Era (mid 1st c. CE)',
    tradition: 'NT',
    books: ['1 Peter', '2 Peter'],
  },
  {
    author: 'Jude',
    displayName: 'Jude',
    era: 'Apostolic Era (late 1st c. CE)',
    tradition: 'NT',
    books: ['Jude'],
  },
  {
    author: 'Hebrews',
    displayName: 'Hebrews (Anonymous)',
    era: 'Late 1st c. CE',
    tradition: 'NT',
    books: ['Hebrews'],
    notes: 'Anonymous; often compared with Pauline style.',
  },
]

const BOOK_TO_AUTHOR = AUTHOR_DEFINITIONS.reduce<Record<string, AuthorDefinition>>((acc, def) => {
  def.books.forEach((book) => {
    acc[book.toLowerCase()] = def
  })
  return acc
}, {})

export const getAuthorByBook = (book: string): AuthorDefinition | undefined =>
  BOOK_TO_AUTHOR[book.toLowerCase()]

export const getBooksForAuthor = (author: string): string[] => {
  const def = AUTHOR_DEFINITIONS.find(
    (item) => item.author.toLowerCase() === author.toLowerCase() || item.displayName.toLowerCase() === author.toLowerCase(),
  )
  return def ? def.books : []
}

export const getBooksForAuthors = (authors: string[]): string[] => {
  const results = new Set<string>()
  authors.forEach((author) => {
    getBooksForAuthor(author).forEach((book) => results.add(book))
  })
  return Array.from(results)
}


