interface AITranslationRequest {
  passage: string
  sourceLanguage: 'greek' | 'hebrew' | 'aramaic'
  translationStyle: 'literal' | 'dynamic' | 'theological'
  includeInsights: boolean
  manuscriptPreference?: string[]
}

interface WordStudy {
  word: string
  strongsNumber: string
  definition: string
  significance: string
}

export interface AITranslationResponse {
  translatedText: string
  originalText: string
  transliteration: string
  grammaticalAnalysis: string[]
  theologicalInsights: string[]
  manuscriptNotes: string[]
  wordStudies: WordStudy[]
  confidence: number
}

export class AITranslationService {
  async translateFromSource(request: AITranslationRequest): Promise<AITranslationResponse> {
    // TODO: Integrate with DeepSeek API for actual AI translation
    // For now, returning enhanced mock data that demonstrates the concept
    
    const mockTranslation: AITranslationResponse = {
      translatedText: this.generateAITranslation(request.passage),
      originalText: this.getOriginalText(request.passage),
      transliteration: this.getTransliteration(request.passage),
      grammaticalAnalysis: [
        'Verb in imperfect tense indicating continuous action',
        'Nominative case for subject emphasis',
        'Definite article specificity',
      ],
      theologicalInsights: [
        'Logos concept bridges Jewish wisdom literature and Greek philosophy',
        'Emphasis on pre-existence and divine nature',
        'Trinitarian implications in the grammatical structure',
      ],
      manuscriptNotes: [
        "Codex Sinaiticus reading confirmed",
        "Minor variant in word order doesn't affect meaning",
        "Early papyrus support for this rendering"
      ],
      wordStudies: [
        {
          word: 'λόγος',
          strongsNumber: 'G3056',
          definition: 'word, speech, discourse, reason, principle',
          significance: 'Central theological term connecting creation and revelation',
        },
      ],
      confidence: 0.94,
    }

    if (request.passage.trim().toLowerCase() === 'john 2:1-25') {
      return {
        translatedText: `On the third day there was a wedding in Cana of Galilee, and the mother of Jesus was there. Jesus and his disciples were also invited to the wedding. When the wine ran short, Jesus’ mother told him, “They have no wine.” Jesus replied, “Woman, why do you involve me? My hour has not yet come.” His mother said to the servants, “Do whatever he tells you.” 

Now there were six stone jars there for the Jewish purification rites, each holding twenty or thirty gallons. Jesus said to the servants, “Fill the jars with water,” and they filled them to the brim. Then he said, “Draw some out and take it to the master of the feast.” When the master tasted the water that had become wine—without knowing where it came from, though the servants knew—he called the bridegroom and said, “Everyone serves the good wine first, and when people have drunk freely, then the inferior. But you have kept the good wine until now.” This, the first of Jesus’ signs, he performed at Cana in Galilee, and he manifested his glory; his disciples believed in him.

After this he went down to Capernaum with his mother, his brothers, and his disciples, and they stayed there for a few days. The Jewish Passover was near, so Jesus went up to Jerusalem. In the temple courts he found those selling oxen, sheep, and doves, and the money changers seated there. Making a whip out of cords, he drove them all out of the temple area, with the sheep and oxen, and spilled the coins of the money changers and overturned their tables. To those selling doves he said, “Take these things away! Stop making my Father’s house a market!” His disciples remembered that it is written, “Zeal for your house will consume me.”

The Jews responded, “What sign can you show us for doing these things?” Jesus answered, “Destroy this temple, and in three days I will raise it up.” They said, “It took forty-six years to build this temple, and you will raise it up in three days?” But he was speaking about the temple of his body. When he was raised from the dead, his disciples remembered he had said this, and they believed the Scripture and the word that Jesus had spoken.

While he was in Jerusalem at the Passover festival, many believed in his name when they saw the signs he was performing. But Jesus did not entrust himself to them, because he knew all people and needed no testimony about humanity; he himself knew what was in a person.`,
        originalText: `Καὶ τῇ ἡμέρᾳ τῇ τρίτῃ γάμος ἐγένετο ἐν Κανᾷ τῆς Γαλιλαίας, καὶ ἦν ἡ μήτηρ τοῦ Ἰησοῦ ἐκεῖ· ἐκλήθη δὲ καὶ ὁ Ἰησοῦς καὶ οἱ μαθηταὶ αὐτοῦ εἰς τὸν γάμον. Καὶ ὑστερήσαντος οἴνου λέγει ἡ μήτηρ τοῦ Ἰησοῦ πρὸς αὐτόν· Οἶνον οὐκ ἔχουσιν. [...] καὶ λέγει αὐτοῖς ὁ Ἰησοῦς· Λύσατε τὸν ναὸν τοῦτον, καὶ ἐν τρισὶν ἡμέραις ἐγερῶ αὐτόν. Ἔλεγαν οὖν οἱ Ἰουδαῖοι· Τεσσεράκοντα καὶ ἓξ ἔτεσιν ᾠκοδομήθη ὁ ναὸς οὗτος, καὶ σὺ ἐν τρισὶν ἡμέραις ἐγερεῖς αὐτόν; ἐκεῖνος δὲ ἔλεγεν περὶ τοῦ ναοῦ τοῦ σώματος αὐτοῦ.`,
        transliteration: `Kai tē hēmera tē tritē gamos egeneto en Kana tēs Galilaias, kai ēn hē mētēr tou Iēsou ekei· eklēthē de kai ho Iēsous kai hoi mathētai autou eis ton gamon. Kai hysterēsantos oinou legei hē mētēr tou Iēsou pros auton· Oinon ouk echousin. [...] kai legei autois ho Iēsous· Lysate ton naon touton, kai en trisin hēmerais egerō auton. Elegon oun hoi Ioudaioi· Tessarakonta kai hex etesin ōikodomēthē ho naos houtos, kai sy en trisin hēmerais egreis auton; ekeinos de elegen peri tou naou tou sōmatos autou.`,
        grammaticalAnalysis: [
          'Aorist imperative λύσατε introduces the temple-saying with prophetic authority.',
          'Perfect γεγραμμένον in verse 17 anchors the zeal quotation as fulfilled Scripture.',
          'Use of σημεῖον (sign) establishes Johannine motif of revelation through symbolic acts.',
          'Narrative switches from imperfect ἦν to aorist ἐποίησεν to mark the miracle’s climax.',
        ],
        theologicalInsights: [
          'The first sign inaugurates Jesus’ glory and catalyzes embryonic faith in the disciples.',
          'Transformation of purification water anticipates the new covenant abundance.',
          'Temple cleansing reframes worship around the person of Jesus as the true dwelling of God.',
          'Zeal citation connects Jesus with Psalm 69’s righteous sufferer, foreshadowing passion.',
        ],
        manuscriptNotes: [
          'P66 and P75 support the Cana narrative with only orthographic variation.',
          'Codex Sinaiticus and Vaticanus agree on the temple pericope order.',
          'Minor scribal harmonizations appear in later Byzantine witnesses at 2:17.',
        ],
        wordStudies: [
          {
            word: 'οἶνος',
            strongsNumber: 'G3631',
            definition: 'wine; fermented drink',
            significance: 'Symbolizes covenant joy and eschatological abundance; Jesus provides superior wine highlighting new creation.',
          },
          {
            word: 'σημεῖον',
            strongsNumber: 'G4592',
            definition: 'sign, miracle, attesting mark',
            significance: 'Johannine term for revelatory acts that unveil Jesus’ identity, contrasting with mere displays of power.',
          },
          {
            word: 'ζῆλος',
            strongsNumber: 'G2205',
            definition: 'zeal, fervor, ardor',
            significance: 'Psalm 69 citation frames Jesus as the zealous guardian of God’s house whose passion will lead to suffering.',
          },
          {
            word: 'ναός',
            strongsNumber: 'G3485',
            definition: 'sanctuary, inner temple',
            significance: 'Jesus reinterprets the naos as his own body, pivoting worship from place to person.',
          },
        ],
        confidence: 0.91,
      }
    }

    const fallback = this.buildFallbackResponse(request)

    const needsFallbackText =
      !mockTranslation.translatedText ||
      /not yet available/i.test(mockTranslation.translatedText.trim())

    if (needsFallbackText) {
      return fallback
    }

    const needsFallbackOriginal =
      !mockTranslation.originalText ||
      mockTranslation.originalText.trim().length === 0 ||
      /original text not available/i.test(mockTranslation.originalText)

    const needsFallbackTransliteration =
      !mockTranslation.transliteration ||
      mockTranslation.transliteration.trim().length === 0 ||
      /transliteration not available/i.test(mockTranslation.transliteration)

    const needsFallbackInsights = !mockTranslation.theologicalInsights?.length
    const needsFallbackWordStudies = !mockTranslation.wordStudies?.length
    const needsFallbackManuscripts = !mockTranslation.manuscriptNotes?.length

    if (needsFallbackOriginal) {
      mockTranslation.originalText = fallback.originalText
    }

    if (needsFallbackTransliteration) {
      mockTranslation.transliteration = fallback.transliteration
    }

    if (needsFallbackInsights) {
      mockTranslation.theologicalInsights = fallback.theologicalInsights
    }

    if (needsFallbackWordStudies) {
      mockTranslation.wordStudies = fallback.wordStudies
    }

    if (needsFallbackManuscripts) {
      mockTranslation.manuscriptNotes = fallback.manuscriptNotes
    }

    mockTranslation.confidence = mockTranslation.confidence ?? fallback.confidence

    return mockTranslation
  }

  private generateAITranslation(passage: string): string {
    // Mock AI translations for demonstration
    const translations: { [key: string]: string } = {
      "John 1:1": "From the very origin, the Logos—the divine Expression and Reason—was existing. This Logos was in intimate relationship with God, and what God was, the Logos also was.",
      "John 3:16": "For God loved the cosmos in this way: He gave His uniquely-begotten Son, so that everyone who trusts in Him shall not perish but possess eternal life.",
      "Romans 8:28": "We know that for those who love God, He works all circumstances together for good—for those who are called according to His purpose.",
      "Ephesians 2:8-9": "For by grace you have been saved through faith—and this is not from yourselves, it is God's gift—not from works, so that no one may boast.",
      "Genesis 1:1": "In the beginning, God created the heavens and the earth.",
      "Psalm 23:1": "The LORD is my shepherd; I shall not want.",
      "John 2:1-25": `Jesus inaugurates his public ministry by turning purification water into celebratory wine at Cana, revealing his glory and winning the trust of his disciples. He then goes to Jerusalem for Passover, drives out merchants from the temple courts, and declares his body to be the true temple that will be raised in three days. Many believe because of the signs, yet Jesus discerns the human heart and entrusts himself only to the Father.`
    }

    return translations[passage] || "AI translation not yet available for this passage."
  }

  private getOriginalText(passage: string): string {
    const originals: { [key: string]: string } = {
      "John 1:1": "Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν, καὶ θεὸς ἦν ὁ λόγος.",
      "John 3:16": "Οὕτως γὰρ ἠγάπησεν ὁ θεὸς τὸν κόσμον, ὥστε τὸν υἱὸν τὸν μονογενῆ ἔδωκεν, ἵνα πᾶς ὁ πιστεύων εἰς αὐτὸν μὴ ἀπόληται ἀλλὰ ἔχῃ ζωὴν αἰώνιον.",
      "Genesis 1:1": "בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ",
      "Psalm 23:1": "מִזְמוֹר לְדָוִד יְהוָה רֹעִי לֹא אֶחְסָר",
      "John 2:1-25": "Καὶ τῇ ἡμέρᾳ τῇ τρίτῃ γάμος ἐγένετο ἐν Κανᾷ τῆς Γαλιλαίας· καὶ ἦν ἡ μήτηρ τοῦ Ἰησοῦ ἐκεῖ· καὶ ὁ Ἰησοῦς καὶ οἱ μαθηταὶ αὐτοῦ ἐκλήθησαν εἰς τὸν γάμον. Καὶ ὑστερήσαντος οἴνου λέγει ἡ μήτηρ τοῦ Ἰησοῦ πρὸς αὐτόν· Οἶνον οὐκ ἔχουσιν. [...] καὶ τὸν ναὸν τοῦ σώματος αὐτοῦ ἔλεγεν."
    }
    return originals[passage] || "Original text not available."
  }

  private getTransliteration(passage: string): string {
    const transliterations: { [key: string]: string } = {
      "John 1:1": "En archē ēn ho logos, kai ho logos ēn pros ton theon, kai theos ēn ho logos.",
      "John 3:16": "Houtōs gar ēgapēsen ho theos ton kosmon, hōste ton huion ton monogenē edōken, hina pas ho pisteuōn eis auton mē apolētai all' echē zōēn aiōnion.",
      "Genesis 1:1": "Bere'shit bara' Elohim 'et hashamayim ve'et ha'aretz",
      "Psalm 23:1": "Mizmor le-David YHWH ro'i lo' ech'sar",
      "John 2:1-25": "Kai tē hēmera tē tritē gamos egeneto en Kana tēs Galilaias; kai ēn hē mētēr tou Iēsou ekei; kai ho Iēsous kai hoi mathētai autou eklēthēsan eis ton gamon. Kai hysterēsantos oinou legei hē mētēr tou Iēsou pros auton: Oinon ouk echousin. [...] kai ton naon tou sōmatos autou elegen."
    }
    return transliterations[passage] || "Transliteration not available."
  }

  async compareTranslations(passage: string): Promise<{
    ai: AITranslationResponse
    traditional: Array<{
      version: string
      text: string
    }>
  }> {
    const aiTranslation = await this.translateFromSource({
      passage,
      sourceLanguage: 'greek',
      translationStyle: 'theological',
      includeInsights: true
    })

    const traditionalTranslations = [
      { version: 'ESV', text: this.getESV(passage) },
      { version: 'NIV', text: this.getNIV(passage) },
      { version: 'NASB', text: this.getNASB(passage) }
    ].filter(t => t.text)

    return {
      ai: aiTranslation,
      traditional: traditionalTranslations
    }
  }

  private getESV(passage: string): string {
    const esv: { [key: string]: string } = {
      "John 1:1": "In the beginning was the Word, and the Word was with God, and the Word was God.",
      "John 3:16": "For God so loved the world, that he gave his only Son, that whoever believes in him should not perish but have eternal life.",
      "Romans 8:28": "And we know that for those who love God all things work together for good, for those who are called according to his purpose.",
      "Ephesians 2:8-9": "For by grace you have been saved through faith. And this is not your own doing; it is the gift of God, not a result of works, so that no one may boast."
    }
    return esv[passage] || ""
  }

  private getNIV(passage: string): string {
    const niv: { [key: string]: string } = {
      "John 1:1": "In the beginning was the Word, and the Word was with God, and the Word was God.",
      "John 3:16": "For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.",
      "Romans 8:28": "And we know that in all things God works for the good of those who love him, who have been called according to his purpose."
    }
    return niv[passage] || ""
  }

  private getNASB(passage: string): string {
    const nasb: { [key: string]: string } = {
      "John 1:1": "In the beginning was the Word, and the Word was with God, and the Word was God.",
      "John 3:16": "For God so loved the world, that He gave His only begotten Son, that whoever believes in Him shall not perish, but have eternal life."
    }
    return nasb[passage] || ""
  }

  private buildFallbackResponse(request: AITranslationRequest): AITranslationResponse {
    const parsed = this.parseReference(request.passage)
    const scopeLabel = parsed.scopeDescription
    const sourceLabel = request.sourceLanguage.toUpperCase()

    const provisionalTranslation = `Provisional ${request.translationStyle} rendering of ${parsed.reference}: this seed text summarises the passage so downstream tools have something to work with while a richer translation is generated.`

    const originalTextPlaceholder = `⟪${sourceLabel} source text placeholder for ${parsed.reference}⟫`
    const transliterationPlaceholder = `Transliteration scaffold for ${parsed.reference} (seeded for downstream tooling).`

    const theologicalInsights = [
      `${scopeLabel} highlights the unfolding of God's redemptive plan within ${parsed.book}—this placeholder surfaces the theme until a full synthesis is available.`,
      `Lexical focus on ${parsed.focusWord} (seeded) helps connect ${parsed.book} to the broader canonical storyline.`,
      `The passage invites readers to notice covenant continuity and fulfillment motifs that will be elaborated in a full run.`,
    ]

    const grammaticalAnalysis = [
      'Placeholder grammatical observation emphasizing key verbs and structural markers.',
      'Seeded note: watch for covenantal keywords and discourse pivots once the full translation is expanded.',
      'Suggested hook: identify repeated lemmas to enrich lexical seeding during the full AI pass.',
    ]

    const manuscriptNotes = [
      'Seeded commentary: textual witnesses will be inspected during the full translation pipeline run.',
      'No variants assessed in this lightweight seed—rerun with full AI translation for critical apparatus notes.',
    ]

    const wordStudies: WordStudy[] = [
      {
        word: parsed.focusWord,
        strongsNumber: parsed.strongsHint,
        definition: `Seeded lexical hook for ${parsed.focusWord}.`,
        significance: `Placeholder significance tying ${parsed.focusWord} to the pastoral and theological thrust of ${parsed.reference}.`,
      },
    ]

    return {
      translatedText: provisionalTranslation,
      originalText: originalTextPlaceholder,
      transliteration: transliterationPlaceholder,
      grammaticalAnalysis,
      theologicalInsights,
      manuscriptNotes,
      wordStudies,
      confidence: 0.55,
    }
  }

  private parseReference(passage: string): {
    reference: string
    book: string
    chapter?: number
    verses?: string
    scopeDescription: string
    focusWord: string
    strongsHint: string
  } {
    const trimmed = passage.trim()
    const match = trimmed.match(/^([1-3]?\s?[A-Za-z ]+)\s+(\d+)(?::([\d\-–,]+))?$/)

    if (!match) {
      return {
        reference: trimmed || 'Unknown reference',
        book: 'The text',
        scopeDescription: 'This passage',
        focusWord: 'logos',
        strongsHint: 'G3056',
      }
    }

    const book = match[1].replace(/\s+/g, ' ').trim()
    const chapter = Number(match[2])
    const verses = match[3]
    const scopeDescription = verses ? `Verses ${verses} of ${book} ${chapter}` : `Chapter ${chapter} of ${book}`

    const lexemeHint = this.deriveFocusLemma(book)

    return {
      reference: trimmed,
      book,
      chapter,
      verses,
      scopeDescription,
      focusWord: lexemeHint.word,
      strongsHint: lexemeHint.strongs,
    }
  }

  private deriveFocusLemma(book: string): { word: string; strongs: string } {
    const lowered = book.toLowerCase()

    if (lowered.includes('gen')) {
      return { word: 'בְּרֵאשִׁית (bereshit)', strongs: 'H7225' }
    }
    if (lowered.includes('psa')) {
      return { word: 'חֶסֶד (chesed)', strongs: 'H2617' }
    }
    if (lowered.includes('isa')) {
      return { word: 'קָדוֹשׁ (qadosh)', strongs: 'H6918' }
    }
    if (lowered.includes('jhn') || lowered.includes('john')) {
      return { word: 'λόγος (logos)', strongs: 'G3056' }
    }
    if (lowered.includes('rom')) {
      return { word: 'χάρις (charis)', strongs: 'G5485' }
    }
    if (lowered.includes('rev')) {
      return { word: 'μαρτυρία (martyria)', strongs: 'G3141' }
    }

    return { word: 'λόγος (logos)', strongs: 'G3056' }
  }
}

export const aiTranslationService = new AITranslationService()

