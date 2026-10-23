import { johnSceneLessons } from './greek-john'
import { lukeReaderLessons } from './greek-luke'
import { greekLukeNextLessons } from './greek-luke-next'
import { greekLukeMoreLessons } from './greek-luke-more'
import { greekLukeMore2Lessons } from './greek-luke-more2'
import { greekLukeMore3Lessons } from './greek-luke-more3'
import { greekLukeMore4Lessons } from './greek-luke-more4'
import { greekLukeMore5Lessons } from './greek-luke-more5'
import { greekLukeMore6Lessons } from './greek-luke-more6'
import { greekActsLessons } from './greek-acts'
import { greekActsMoreLessons } from './greek-acts-more'
import { greekActsMore2Lessons } from './greek-acts-more2'
import { greekActsMore3Lessons } from './greek-acts-more3'
import { greekSyntaxLessons } from './greek-syntax'
import { greekSyntaxMoreLessons } from './greek-syntax-more'
import { greekExegesisLessons } from './greek-exegesis'
import { greekCorpusLessons } from './greek-corpus'
import { greekCorpusRomansLessons } from './greek-corpus-romans'
import { greekResearchLessons } from './greek-research'
import { greekWorkbenchLessons } from './greek-workbench'
import { greekSyntaxExpansionLessons } from './greek-syntax-expansion'
import { greekExegesisExpansionLessons } from './greek-exegesis-expansion'
import { greekResearchExpansionLessons } from './greek-research-expansion'
import { greekWorkbenchExpansionLessons } from './greek-workbench-expansion'
import { languageStages } from './stages'
import type { CourseLesson, LanguageCourse } from './types'

const readJohn = '/word/read?book=John&chapter=1&translation=ESV'

export const greekCourse: LanguageCourse = {
  id: 'greek',
  name: 'Learn Greek',
  description: 'Koine for reading the New Testament, using the classroom pronunciation most courses teach.',
  direction: 'ltr',
  script: 'greek',
  pathNote: 'Six stages. Reader, Syntax, Exegesis, Corpus, Research, and Workbench have lessons. Workbench asks one question of a line in James, and the answer stays hidden. Research answers one question in the Gospel of John: the difference between εἰμί and γίνομαι. Corpus reads Jonah in Swete’s public-domain Septuagint, because the reader has no Greek Jonah, then Romans, so the prophet’s narrative can be set beside an apostle’s argument.',
  stages: languageStages(
    [
      'The Gospel of John',
      'Mark, 1 John, and one short letter of Paul',
      'One New Testament book, read slowly',
      'Jonah in the Septuagint, then Romans: a prophet’s narrative and an apostle’s argument, read for the difference',
      'In the Gospel of John, the difference between εἰμί and γίνομαι',
      'The Epistle of James, one question on a line, with the answer kept off the page',
    ],
    'Read John 1:1 and look one word up in the lexicon.',
  ),
  opening: {
    script: 'Ἐν ἀρχῇ ἦν ὁ λόγος',
    sound: 'en ar-KHAY ayn ho LO-gos',
    gloss: 'In the beginning was the Word.',
    reference: 'John 1:1',
    href: readJohn,
    words: [
      { form: 'Ἐν', sound: 'en', gloss: 'in' },
      { form: 'ἀρχῇ', sound: 'ar-KHAY', gloss: 'beginning' },
      { form: 'ἦν', sound: 'ayn', gloss: 'was' },
      { form: 'ὁ', sound: 'ho', gloss: 'the' },
      { form: 'λόγος', sound: 'LO-gos', gloss: 'Word' },
    ],
  },
  lessons: [
    {
      slug: 'alphabet',
      title: 'The alphabet',
      aim: 'Name all 24 letters, say the classroom sound, and recognize a final sigma.',
      practices: ['Point to a letter and say its name', 'Read the opening of John 1:1 letter by letter'],
      status: 'ready',
      notes: [
        {
          title: 'Classroom sound',
          body: 'Beta is b, and eta is a long a. This is the pronunciation used in most New Testament classrooms.',
        },
        {
          title: 'Final sigma',
          body: 'Sigma is ς at the end of a word, and σ everywhere else. λόγος ends in ς.',
        },
      ],
      letters: [
        { id: 'alpha', glyph: 'Α α', forms: 'Α α', name: 'Alpha', sound: 'a, as in father', example: 'ἀγάπη', exampleSound: 'a-GA-pay', exampleGloss: 'love' },
        { id: 'beta', glyph: 'Β β', forms: 'Β β', name: 'Beta', sound: 'b, as in boy', example: 'βιβλίον', exampleSound: 'bib-LEE-on', exampleGloss: 'book' },
        { id: 'gamma', glyph: 'Γ γ', forms: 'Γ γ', name: 'Gamma', sound: 'g, as in go', note: 'Before γ, κ, ξ, or χ it sounds like ng.', example: 'γῆ', exampleSound: 'ghay', exampleGloss: 'earth' },
        { id: 'delta', glyph: 'Δ δ', forms: 'Δ δ', name: 'Delta', sound: 'd, as in dog', example: 'δόξα', exampleSound: 'DOX-a', exampleGloss: 'glory' },
        { id: 'epsilon', glyph: 'Ε ε', forms: 'Ε ε', name: 'Epsilon', sound: 'e, as in met', example: 'ἐγώ', exampleSound: 'e-GO', exampleGloss: 'I' },
        { id: 'zeta', glyph: 'Ζ ζ', forms: 'Ζ ζ', name: 'Zeta', sound: 'z, as in zoo', example: 'ζωή', exampleSound: 'dzo-AY', exampleGloss: 'life' },
        { id: 'eta', glyph: 'Η η', forms: 'Η η', name: 'Eta', sound: 'ay, as in they', example: 'ἡμέρα', exampleSound: 'hay-ME-ra', exampleGloss: 'day' },
        { id: 'theta', glyph: 'Θ θ', forms: 'Θ θ', name: 'Theta', sound: 'th, as in thin', example: 'θεός', exampleSound: 'the-OS', exampleGloss: 'God' },
        { id: 'iota', glyph: 'Ι ι', forms: 'Ι ι', name: 'Iota', sound: 'i, as in machine', example: 'Ἰησοῦς', exampleSound: 'ee-ay-SOOS', exampleGloss: 'Jesus' },
        { id: 'kappa', glyph: 'Κ κ', forms: 'Κ κ', name: 'Kappa', sound: 'k, as in king', example: 'κύριος', exampleSound: 'KOO-ree-os', exampleGloss: 'Lord' },
        { id: 'lambda', glyph: 'Λ λ', forms: 'Λ λ', name: 'Lambda', sound: 'l, as in love', example: 'λόγος', exampleSound: 'LO-gos', exampleGloss: 'word' },
        { id: 'mu', glyph: 'Μ μ', forms: 'Μ μ', name: 'Mu', sound: 'm, as in mother', example: 'μήτηρ', exampleSound: 'MAY-tayr', exampleGloss: 'mother' },
        { id: 'nu', glyph: 'Ν ν', forms: 'Ν ν', name: 'Nu', sound: 'n, as in never', example: 'νόμος', exampleSound: 'NO-mos', exampleGloss: 'law' },
        { id: 'xi', glyph: 'Ξ ξ', forms: 'Ξ ξ', name: 'Xi', sound: 'x, as in axe', example: 'ξύλον', exampleSound: 'XOO-lon', exampleGloss: 'wood' },
        { id: 'omicron', glyph: 'Ο ο', forms: 'Ο ο', name: 'Omicron', sound: 'o, as in not', example: 'οὐρανός', exampleSound: 'oo-ra-NOS', exampleGloss: 'heaven' },
        { id: 'pi', glyph: 'Π π', forms: 'Π π', name: 'Pi', sound: 'p, as in paper', example: 'πατήρ', exampleSound: 'pa-TAYR', exampleGloss: 'father' },
        { id: 'rho', glyph: 'Ρ ρ', forms: 'Ρ ρ', name: 'Rho', sound: 'r, as in red', note: 'At the start of a word it usually has a rough breathing, so it sounds like rh.', example: 'ῥῆμα', exampleSound: 'HRAY-ma', exampleGloss: 'saying' },
        { id: 'sigma', glyph: 'Σ σ', forms: 'Σ σ ς', name: 'Sigma', sound: 's, as in sun', note: 'Use ς only at the end of a word.', example: 'σάρξ', exampleSound: 'sarx', exampleGloss: 'flesh' },
        { id: 'tau', glyph: 'Τ τ', forms: 'Τ τ', name: 'Tau', sound: 't, as in top', example: 'τέκνον', exampleSound: 'TEK-non', exampleGloss: 'child' },
        { id: 'upsilon', glyph: 'Υ υ', forms: 'Υ υ', name: 'Upsilon', sound: 'u, close to the French u', example: 'υἱός', exampleSound: 'hwee-OS', exampleGloss: 'son' },
        { id: 'phi', glyph: 'Φ φ', forms: 'Φ φ', name: 'Phi', sound: 'ph, as in phone', example: 'φῶς', exampleSound: 'fos', exampleGloss: 'light' },
        { id: 'chi', glyph: 'Χ χ', forms: 'Χ χ', name: 'Chi', sound: 'ch, as in Bach', example: 'Χριστός', exampleSound: 'khris-TOS', exampleGloss: 'Christ' },
        { id: 'psi', glyph: 'Ψ ψ', forms: 'Ψ ψ', name: 'Psi', sound: 'ps, as in lapse', example: 'ψυχή', exampleSound: 'psoo-KHAY', exampleGloss: 'soul' },
        { id: 'omega', glyph: 'Ω ω', forms: 'Ω ω', name: 'Omega', sound: 'o, as in go', example: 'ὥρα', exampleSound: 'HO-ra', exampleGloss: 'hour' },
      ],
    },
    soundsLesson(readJohn),
    wordsLesson(readJohn),
    sentenceLesson(readJohn),
    verseLesson(readJohn),
    readingLesson(readJohn),
    ...johnSceneLessons,
    ...lukeReaderLessons,
    ...greekLukeNextLessons,
    ...greekLukeMoreLessons,
    ...greekLukeMore2Lessons,
    ...greekLukeMore3Lessons,
    ...greekLukeMore4Lessons,
    ...greekLukeMore5Lessons,
    ...greekLukeMore6Lessons,
    ...greekActsLessons,
    ...greekActsMoreLessons,
    ...greekActsMore2Lessons,
    ...greekActsMore3Lessons,
    ...greekSyntaxLessons,
    ...greekSyntaxMoreLessons,
    ...greekExegesisLessons,
    ...greekCorpusLessons,
    ...greekCorpusRomansLessons,
    ...greekResearchLessons,
    ...greekWorkbenchLessons,
    ...greekSyntaxExpansionLessons,
    ...greekExegesisExpansionLessons,
    ...greekResearchExpansionLessons,
    ...greekWorkbenchExpansionLessons,
  ],
}

function soundsLesson(href: string): CourseLesson {
  return {
    slug: 'sounds',
    title: 'Breathings, accents, and diphthongs',
    aim: 'Read the marks on the letters, and say a diphthong as one sound.',
    practices: ['Rough and smooth breathing on an opening vowel', 'The accent as the stressed syllable', 'The diphthongs in John 1'],
    passage: { reference: 'John 1', href },
    status: 'ready',
    notes: [
      {
        title: 'Classroom sound',
        body: 'These are the sounds most New Testament classrooms use. The lexicon writes some of them differently. Trust this lesson while you are learning the marks, then use the lexicon for the word itself.',
      },
    ],
    steps: [
      {
        title: 'Breathing',
        body: 'A vowel at the start of a word carries a breathing mark. The rough breathing adds an h. The smooth breathing adds nothing. The mark sits on the second vowel of a diphthong.',
        lines: [
          { form: 'ὁ', sound: 'ho', gloss: 'the', note: 'Rough breathing. The h is the mark, not a letter.' },
          { form: 'ἐν', sound: 'en', gloss: 'in', note: 'Smooth breathing. No h.' },
          { form: 'αὐτοῦ', sound: 'ow-TOO', gloss: 'of him', note: 'The breathing sits on the upsilon, so the word starts with ow, not how.' },
        ],
      },
      {
        title: 'Accent',
        body: 'The accent marks the stressed syllable. Acute, grave, and circumflex are one fact at this stage: say that syllable louder. A grave is an acute that softened because another word follows.',
        lines: [
          { form: 'λόγος', sound: 'LO-gos', gloss: 'word', note: 'Stress the first syllable.' },
          { form: 'ἀρχῇ', sound: 'ar-KHAY', gloss: 'beginning', note: 'Stress the last syllable. The small iota under the eta is silent.' },
          { form: 'ἦν', sound: 'AYN', gloss: 'was', note: 'One syllable, so the accent has nowhere else to go.' },
        ],
      },
      {
        title: 'Diphthongs',
        body: 'Two vowels written together are one sound. Learn these seven. You will meet most of them in John 1.',
        lines: [
          { form: 'αι', sound: 'ai, as in aisle', gloss: 'καί, and' },
          { form: 'ει', sound: 'ay, as in eight', gloss: 'εἰμί, I am' },
          { form: 'οι', sound: 'oi, as in oil', gloss: 'οἶδα, I know' },
          { form: 'αυ', sound: 'ow, as in cow', gloss: 'αὐτός, he' },
          { form: 'ευ', sound: 'eu, as in feud', gloss: 'εὑρίσκω, I find' },
          { form: 'ου', sound: 'oo, as in food', gloss: 'οὐρανός, heaven' },
          { form: 'υι', sound: 'wee', gloss: 'υἱός, son' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why does ὁ start with an h, while ἐν does not?', answer: 'ὁ has a rough breathing. ἐν has a smooth breathing.' },
      { prompt: 'In λόγος, which syllable is stressed?', answer: 'The first: LO-gos.' },
      { prompt: 'How do you say the αυ in αὐτός?', answer: 'ow, as in cow. The breathing is smooth, so the word does not start with h.' },
    ],
  }
}

function wordsLesson(href: string): CourseLesson {
  return {
    slug: 'words',
    title: 'Words you will meet at once',
    aim: 'Learn the short words that hold John 1 together, and three nouns from the same chapter.',
    practices: ['The article ὁ, ἡ, τό', 'καί, δέ, and ἐν', 'ἀρχή, λόγος, and θεός'],
    passage: { reference: 'John 1', href },
    status: 'ready',
    steps: [
      {
        title: 'The article',
        body: 'Greek has a word for the, and it changes with the noun. John 1:1 uses the masculine singular. Learn that row first. The feminine and the neuter can wait until a verse needs them.',
        lines: [
          { form: 'ὁ', sound: 'ho', gloss: 'the, subject', note: 'Nominative. ὁ λόγος is the subject.' },
          { form: 'τοῦ', sound: 'too', gloss: 'of the', note: 'Genitive.' },
          { form: 'τῷ', sound: 'to', gloss: 'to the, in the', note: 'Dative.' },
          { form: 'τόν', sound: 'ton', gloss: 'the, object', note: 'Accusative. τὸν θεόν is the object of πρός.' },
        ],
      },
      {
        title: 'Three small words',
        body: 'καί joins clauses. δέ also means and or but, and it never stands first: the word before it is the one δέ leans on. ἐν means in, and the noun after it takes the dative ending.',
        lines: [
          { form: 'καί', sound: 'kahee', gloss: 'and' },
          { form: 'οἱ δέ', sound: 'hoy de', gloss: 'and they, but they', note: 'John 1:38. δέ is the second word, not the first.' },
          { form: 'ἐν', sound: 'en', gloss: 'in', note: 'Followed by a dative: ἐν ἀρχῇ, in the beginning.' },
        ],
      },
      {
        title: 'Three nouns from John 1',
        body: 'Learn these as dictionary forms, the shape a lexicon lists. You will meet them changed by an ending in the next lesson.',
        lines: [
          { form: 'ἀρχή', sound: 'ar-KHAY', gloss: 'beginning', href: '/lexicon/G746' },
          { form: 'λόγος', sound: 'LO-gos', gloss: 'word', href: '/lexicon/G3056' },
          { form: 'θεός', sound: 'the-OS', gloss: 'God', href: '/lexicon/G2316' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form of the article marks the object?', answer: 'τόν. In John 1:1, τὸν θεόν is the object of πρός.' },
      { prompt: 'Where is δέ allowed to stand?', answer: 'Second, never first. οἱ δέ means and they, or but they.' },
      { prompt: 'What case follows ἐν?', answer: 'The dative. ἐν ἀρχῇ is in the beginning.' },
    ],
  }
}

function sentenceLesson(href: string): CourseLesson {
  return {
    slug: 'sentence',
    title: 'The article and a noun',
    aim: 'See how a case ending tells you what λόγος is doing in the sentence.',
    practices: ['Nominative, genitive, dative, and accusative of λόγος', 'The article agreeing with the noun', 'Why ὁ λόγος is the subject in John 1:1'],
    passage: { reference: 'John 1:1', href },
    status: 'ready',
    notes: [
      {
        title: 'Word order is a hint, not the rule',
        body: 'English uses position: the word before the verb is the subject. Greek uses the ending. ὁ λόγος can move and still be the subject, as long as the ending and the article say so.',
      },
    ],
    steps: [
      {
        title: 'λόγος through four cases',
        body: 'This is the masculine pattern you will see constantly. The article changes with the noun.',
        lines: [
          { form: 'ὁ λόγος', sound: 'ho LO-gos', gloss: 'the word, subject', note: 'Nominative.' },
          { form: 'τοῦ λόγου', sound: 'too LO-goo', gloss: 'of the word', note: 'Genitive.' },
          { form: 'τῷ λόγῳ', sound: 'to LO-go', gloss: 'to the word, in the word', note: 'Dative.' },
          { form: 'τὸν λόγον', sound: 'ton LO-gon', gloss: 'the word, object', note: 'Accusative.' },
        ],
      },
      {
        title: 'The same pattern on θεός',
        body: 'θεός follows λόγος. John 1:1 has both forms: τὸν θεόν with the article, and θεός without it in the last clause, where it is the predicate — θεὸς ἦν ὁ λόγος, the Word was God.',
        lines: [
          { form: 'θεός', sound: 'the-OS', gloss: 'God, predicate', note: 'No article: θεὸς ἦν ὁ λόγος. The article belongs to ὁ λόγος, the subject.' },
          { form: 'τὸν θεόν', sound: 'ton the-ON', gloss: 'God, object', note: 'This is the form in πρὸς τὸν θεόν, with God.' },
        ],
      },
      {
        title: 'Why ὁ λόγος is the subject',
        body: 'In ἦν ὁ λόγος, the verb is ἦν, was. ὁ λόγος is nominative, so the word is what was. The English subject is decided by that ending, not by the word standing first. The verse actually begins with ἐν ἀρχῇ, in the beginning.',
      },
    ],
    checks: [
      { prompt: 'What is the case of λόγος in ὁ λόγος?', answer: 'Nominative. It is the subject form.' },
      { prompt: 'What is the case of θεόν in τὸν θεόν?', answer: 'Accusative. It is the object form.' },
      { prompt: 'What tells you the subject if the word is not first?', answer: 'The nominative ending, and the article that matches it. Position does not decide the subject.' },
    ],
  }
}

function verseLesson(href: string): CourseLesson {
  return {
    slug: 'verse',
    title: 'John 1:1, slowly',
    aim: 'Read the three clauses of John 1:1 as words, then check them against the English.',
    practices: ['Each clause in order', 'The imperfect ἦν', 'Which noun is the subject of the last clause'],
    passage: { reference: 'John 1:1', href },
    status: 'ready',
    notes: [
      {
        title: 'Three clauses, one verse',
        body: 'John 1:1 is three sentences joined by καί. Read one clause, then the next. Do not try to hold the whole line at once.',
      },
    ],
    steps: [
      {
        title: 'In the beginning was the Word',
        body: 'ἐν takes the dative, so ἀρχῇ is beginning as the place in. ἦν is the past of εἰμί, I am: he, she, or it was. It describes a state, not a beginning of being. ὁ λόγος is nominative, the subject.',
        lines: [
          { form: 'Ἐν', sound: 'en', gloss: 'in' },
          { form: 'ἀρχῇ', sound: 'ar-KHAY', gloss: 'beginning', note: 'Dative. The iota under the eta is silent.', href: '/lexicon/G746' },
          { form: 'ἦν', sound: 'ayn', gloss: 'was', href: '/lexicon/G1510' },
          { form: 'ὁ λόγος', sound: 'ho LO-gos', gloss: 'the Word', href: '/lexicon/G3056' },
        ],
      },
      {
        title: 'And the Word was with God',
        body: 'πρός with an accusative is with, or toward. τὸν θεόν is accusative, so God is the one the Word was with. ὁ λόγος is still the subject.',
        lines: [
          { form: 'καί', sound: 'kahee', gloss: 'and' },
          { form: 'ὁ λόγος', sound: 'ho LO-gos', gloss: 'the Word' },
          { form: 'ἦν', sound: 'ayn', gloss: 'was' },
          { form: 'πρός', sound: 'pros', gloss: 'with, toward' },
          { form: 'τὸν θεόν', sound: 'ton the-ON', gloss: 'God', note: 'Accusative.', href: '/lexicon/G2316' },
        ],
      },
      {
        title: 'And the Word was God',
        body: 'A linking verb can have two nominatives. The one with the article is the subject. ὁ λόγος has the article, so the Word is the subject. θεός has no article: it says what the Word was. That is why the English is the Word was God, and not a claim that the Word and the Father are the same person. The next clauses have already said the Word was with God.',
        lines: [
          { form: 'καί', sound: 'kahee', gloss: 'and' },
          { form: 'θεός', sound: 'the-OS', gloss: 'God', note: 'Nominative, no article. The predicate.' },
          { form: 'ἦν', sound: 'ayn', gloss: 'was' },
          { form: 'ὁ λόγος', sound: 'ho LO-gos', gloss: 'the Word', note: 'Nominative, with the article. The subject.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἦν mean, and what verb is it from?', answer: 'Was. It is the past, third person singular, of εἰμί, I am.' },
      { prompt: 'Why is θεόν accusative in the second clause?', answer: 'Because πρός takes the accusative. τὸν θεόν is the one the Word was with.' },
      { prompt: 'In θεὸς ἦν ὁ λόγος, which word is the subject?', answer: 'ὁ λόγος. It has the article. θεός tells what the Word was.' },
    ],
  }
}

function readingLesson(href: string): CourseLesson {
  return {
    slug: 'reading',
    title: 'Read a chapter with the lexicon',
    aim: 'Leave the lesson, open John 1 in the reader, and check a word you do not yet know.',
    practices: ['Open John 1 in the reader', 'Use the chapter lexicon under the text', 'Follow one word into its lexicon entry'],
    passage: { reference: 'John 1', href },
    status: 'ready',
    notes: [
      {
        title: 'The gate for this stage',
        body: 'You are ready for the next stage when you can read John 1:1 aloud and look up one word without being told which one. The rest of John 1 is the place to practice. Unknown words are the work, not a failure.',
      },
    ],
    steps: [
      {
        title: 'Open the chapter',
        body: 'The reader shows the Greek in word order, with a sound under each word and the English of the verse. Read verse 1 before you scroll. Say the classroom sounds from the earlier lessons.',
      },
      {
        title: 'Three entries worth opening',
        body: 'Each of these is the dictionary form. ἦν will not be listed as its own headword. It belongs to εἰμί. In the chapter, later verses use ἐγένετο, became, when the writer wants a start rather than a state. You do not need to parse that verb yet. Noticing the difference is enough.',
        lines: [
          { form: 'ἀρχή', sound: 'ar-KHAY', gloss: 'beginning', href: '/lexicon/G746' },
          { form: 'εἰμί', sound: 'ee-MEE', gloss: 'I am, the verb behind ἦν', href: '/lexicon/G1510' },
          { form: 'λόγος', sound: 'LO-gos', gloss: 'word', href: '/lexicon/G3056' },
          { form: 'θεός', sound: 'the-OS', gloss: 'God', href: '/lexicon/G2316' },
        ],
      },
      {
        title: 'Then stay in the chapter',
        body: 'Verse 2 repeats verse 1 in shorter form. Verse 3 moves to πάντα, all things, and ἐγένετο, came into being. Look one of those up in the lexicon under the text, then come back and read the English. That round trip is the whole skill of this stage.',
      },
    ],
    checks: [
      { prompt: 'Where do you look a word up while you are reading the chapter?', answer: 'In the chapter lexicon under the text, or by opening the word’s entry. λόγος is G3056.' },
      { prompt: 'Which lexicon entry explains ἦν?', answer: 'εἰμί, G1510. ἦν is one of its forms, not a separate headword.' },
      { prompt: 'What is the gate of this stage?', answer: 'Read John 1:1 aloud and look up one word in the lexicon without being told which word.' },
    ],
  }
}
