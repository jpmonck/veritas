interface WordReference {
  strongsNumber: string
  originalWord: string
  transliteration: string
  definition: string
  usageCount: number
  passages: {
    passage: string
    context: string
    translation: string
  }[]
  semanticDomain?: string
  morphology?: string
}

interface CrossReferenceResult {
  word: string
  strongsNumber: string
  definition: string
  references: Array<{
    passage: string
    translation: string
    context: string
    semanticSimilarity: number
  }>
  relatedWords: string[]
}

class WordCrossReferenceService {
  private wordDatabase: Map<string, WordReference> = new Map()
  private semanticNetworks: Map<string, string[]> = new Map()

  constructor() {
    this.initializeDatabase()
    this.initializeSemanticNetworks()
  }

  private initializeDatabase() {
    // Greek word database
    const greekWords: WordReference[] = [
      {
        strongsNumber: 'G3056',
        originalWord: 'λόγος',
        transliteration: 'logos',
        definition: 'word, speech, discourse, reason',
        usageCount: 330,
        passages: [
          { passage: 'John 1:1', context: 'In the beginning was the Word', translation: 'Word' },
          { passage: 'John 1:14', context: 'The Word became flesh', translation: 'Word' },
          { passage: '1 John 1:1', context: 'concerning the Word of life', translation: 'Word' },
          { passage: 'Revelation 19:13', context: 'He is called The Word of God', translation: 'Word' },
        ],
        semanticDomain: 'theology, philosophy',
        morphology: 'Noun, Masculine',
      },
      {
        strongsNumber: 'G5485',
        originalWord: 'χάρις',
        transliteration: 'charis',
        definition: 'grace, kindness, favor, goodwill',
        usageCount: 155,
        passages: [
          { passage: 'Ephesians 2:8', context: 'For by grace you have been saved', translation: 'grace' },
          { passage: 'John 1:14', context: 'full of grace and truth', translation: 'grace' },
          { passage: 'Romans 3:24', context: 'justified by his grace', translation: 'grace' },
          { passage: '2 Corinthians 12:9', context: 'My grace is sufficient', translation: 'grace' },
        ],
        semanticDomain: 'soteriology, theology',
        morphology: 'Noun, Feminine',
      },
      {
        strongsNumber: 'G4102',
        originalWord: 'πίστις',
        transliteration: 'pistis',
        definition: 'faith, belief, trust, faithfulness',
        usageCount: 243,
        passages: [
          { passage: 'Ephesians 2:8', context: 'through faith', translation: 'faith' },
          { passage: 'Hebrews 11:1', context: 'faith is the assurance', translation: 'faith' },
          { passage: 'Romans 1:17', context: 'The righteous shall live by faith', translation: 'faith' },
          { passage: 'Galatians 2:16', context: 'justified by faith in Christ', translation: 'faith' },
        ],
        semanticDomain: 'soteriology, spirituality',
        morphology: 'Noun, Feminine',
      },
      {
        strongsNumber: 'G0026',
        originalWord: 'ἀγάπη',
        transliteration: 'agape',
        definition: 'love, charity, unconditional love',
        usageCount: 116,
        passages: [
          { passage: 'John 3:16', context: 'God so loved the world', translation: 'loved' },
          { passage: '1 Corinthians 13:4', context: 'Love is patient', translation: 'Love' },
          { passage: '1 John 4:8', context: 'God is love', translation: 'love' },
          { passage: 'Romans 5:8', context: 'God shows his love for us', translation: 'love' },
        ],
        semanticDomain: 'theology, ethics',
        morphology: 'Noun, Feminine',
      },
      {
        strongsNumber: 'G4982',
        originalWord: 'σώζω',
        transliteration: 'sozo',
        definition: 'to save, rescue, deliver',
        usageCount: 110,
        passages: [
          { passage: 'Ephesians 2:8', context: 'by grace you have been saved', translation: 'saved' },
          { passage: 'Romans 10:9', context: 'you will be saved', translation: 'saved' },
          { passage: 'Acts 16:31', context: 'Believe and you will be saved', translation: 'saved' },
        ],
        semanticDomain: 'soteriology',
        morphology: 'Verb',
      },
    ]

    // Hebrew word database
    const hebrewWords: WordReference[] = [
      {
        strongsNumber: 'H0726',
        originalWord: 'אֲדֹנָי',
        transliteration: 'Adonai',
        definition: 'Lord, Master',
        usageCount: 434,
        passages: [
          { passage: 'Genesis 15:2', context: 'Lord GOD', translation: 'Lord' },
          { passage: 'Psalm 110:1', context: 'The LORD says to my Lord', translation: 'Lord' },
          { passage: 'Isaiah 6:1', context: 'I saw the Lord', translation: 'Lord' },
        ],
        semanticDomain: 'theology, divinity',
        morphology: 'Noun, Masculine',
      },
      {
        strongsNumber: 'H2617',
        originalWord: 'חֶסֶד',
        transliteration: 'chesed',
        definition: 'lovingkindness, mercy, steadfast love',
        usageCount: 248,
        passages: [
          { passage: 'Psalm 23:6', context: 'goodness and mercy', translation: 'mercy' },
          { passage: 'Psalm 136:1', context: 'His mercy endures forever', translation: 'mercy' },
          { passage: 'Exodus 34:6-7', context: 'abounding in steadfast love', translation: 'steadfast love' },
        ],
        semanticDomain: 'theology, character of God',
        morphology: 'Noun, Masculine',
      },
      {
        strongsNumber: 'H3068',
        originalWord: 'יְהוָה',
        transliteration: 'YHWH',
        definition: 'LORD, the proper name of God',
        usageCount: 6828,
        passages: [
          { passage: 'Exodus 3:14', context: 'I AM WHO I AM', translation: 'LORD' },
          { passage: 'Genesis 2:4', context: 'the LORD God', translation: 'LORD' },
          { passage: 'Deuteronomy 6:4', context: 'Hear, O Israel: The LORD our God', translation: 'LORD' },
        ],
        semanticDomain: 'theology, divinity',
        morphology: 'Proper Noun',
      },
    ]

    // Add to database
    ;[...greekWords, ...hebrewWords].forEach((word) => {
      this.wordDatabase.set(word.strongsNumber, word)
    })
  }

  private initializeSemanticNetworks() {
    this.semanticNetworks.set('G3056', ['G4487', 'G5456']) // logos related to rhema, sophia
    this.semanticNetworks.set('G5485', ['G1656', 'G1431']) // charis related to eleos, dorea
    this.semanticNetworks.set('G4102', ['G4103', 'G3982']) // pistis related to pistos, peitho
    this.semanticNetworks.set('G0026', ['G5360', 'G5361']) // agape related to phileo, storge
    this.semanticNetworks.set('G4982', ['G4991', 'G4990']) // sozo related to soteria
    this.semanticNetworks.set('H0726', ['H3068', 'H0136']) // Adonai related to Yahweh, Adon
    this.semanticNetworks.set('H2617', ['H0576', 'H734']) // chesed related to emet, racham
  }

  async findWordReferences(strongsNumber: string): Promise<CrossReferenceResult | null> {
    const wordRef = this.wordDatabase.get(strongsNumber)
    if (!wordRef) return null

    const relatedWords = this.semanticNetworks.get(strongsNumber) || []

    return {
      word: wordRef.originalWord,
      strongsNumber: wordRef.strongsNumber,
      definition: wordRef.definition,
      references: wordRef.passages.map((p) => ({
        passage: p.passage,
        translation: p.translation,
        context: p.context,
        semanticSimilarity: 0.85 + Math.random() * 0.14, // Simulated similarity score
      })),
      relatedWords,
    }
  }

  async findReferencesByWord(word: string): Promise<CrossReferenceResult[]> {
    const results: CrossReferenceResult[] = []

    for (const [strongsNumber, wordRef] of this.wordDatabase.entries()) {
      if (
        wordRef.originalWord.toLowerCase().includes(word.toLowerCase()) ||
        wordRef.transliteration.toLowerCase().includes(word.toLowerCase()) ||
        wordRef.definition.toLowerCase().includes(word.toLowerCase())
      ) {
        const result = await this.findWordReferences(strongsNumber)
        if (result) results.push(result)
      }
    }

    return results
  }

  async getSemanticNetwork(strongsNumber: string): Promise<string[]> {
    return this.semanticNetworks.get(strongsNumber) || []
  }

  async searchBySemanticDomain(domain: string): Promise<WordReference[]> {
    const results: WordReference[] = []

    for (const wordRef of this.wordDatabase.values()) {
      if (wordRef.semanticDomain?.toLowerCase().includes(domain.toLowerCase())) {
        results.push(wordRef)
      }
    }

    return results
  }

  async findByStrongsNumber(strongsNumber: string): Promise<WordReference | null> {
    return this.wordDatabase.get(strongsNumber) || null
  }
}

export const wordCrossReferenceService = new WordCrossReferenceService()

