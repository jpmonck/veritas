export type SourceLanguage = 'greek' | 'hebrew' | 'aramaic'

export interface HotPassage {
  passage: string
  sourceLanguage: SourceLanguage
}

export const HOT_PASSAGES: HotPassage[] = [
  { passage: 'John 1:1', sourceLanguage: 'greek' },
  { passage: 'John 1:14', sourceLanguage: 'greek' },
  { passage: 'Romans 8:1', sourceLanguage: 'greek' },
  { passage: 'Genesis 1:1', sourceLanguage: 'hebrew' },
  { passage: 'Psalm 23:1', sourceLanguage: 'hebrew' },
  { passage: 'Isaiah 53:5', sourceLanguage: 'hebrew' },
  { passage: 'Daniel 7:13', sourceLanguage: 'aramaic' },
]

