import { jonahInserted, jonahRestLessons } from './hebrew-jonah'
import { hebrewReadingLessons } from './hebrew-readings'
import { hebrewGenesisNextLessons } from './hebrew-genesis-next'
import { hebrewFloodLessons } from './hebrew-flood'
import { hebrewBabelLessons } from './hebrew-babel'
import { hebrewGenesisMoreLessons } from './hebrew-genesis-more'
import { hebrewGenesisMore2Lessons } from './hebrew-genesis-more2'
import { hebrewGenesisMore3Lessons } from './hebrew-genesis-more3'
import { hebrewGenesisMore4Lessons } from './hebrew-genesis-more4'
import { hebrewGenesisMore5Lessons } from './hebrew-genesis-more5'
import { hebrewGenesisMore6Lessons } from './hebrew-genesis-more6'
import { hebrewGenesisMore7Lessons } from './hebrew-genesis-more7'
import { hebrewExodusLessons } from './hebrew-exodus'
import { hebrewExodusMoreLessons } from './hebrew-exodus-more'
import { ruthLessons } from './hebrew-ruth'
import { hebrewCorpusLessons } from './hebrew-corpus'
import { hebrewExegesisLessons } from './hebrew-exegesis'
import { hebrewResearchLessons } from './hebrew-research'
import { hebrewSyntaxLessons } from './hebrew-syntax'
import { hebrewWorkbenchLessons } from './hebrew-workbench'
import { hebrewReaderMoreLessons } from './hebrew-reader-more'
import { hebrewCorpusMoreLessons } from './hebrew-corpus-more'
import { hebrewResearchMoreLessons } from './hebrew-research-more'
import { hebrewExegesisMoreLessons } from './hebrew-exegesis-more'
import { hebrewWorkbenchMoreLessons } from './hebrew-workbench-more'
import { hebrewSyntaxMoreLessons } from './hebrew-syntax-more'
import { languageStages } from './stages'
import type { CourseLesson, LanguageCourse } from './types'

function withJonahGaps(lessons: CourseLesson[]): CourseLesson[] {
  const out = [...lessons]
  for (const item of jonahInserted) {
    const index = out.findIndex((lesson) => lesson.slug === item.after)
    const at = index < 0 ? out.length : index + 1
    out.splice(at, 0, ...item.lessons)
  }
  return out
}

const readGenesis = '/word/read?book=Genesis&chapter=1&translation=ESV'

export const hebrewCourse: LanguageCourse = {
  id: 'hebrew',
  name: 'Learn Hebrew',
  description: 'Biblical Hebrew for reading the Old Testament, beginning with the consonants and the sounds of the classroom.',
  direction: 'rtl',
  script: 'hebrew',
  pathNote: 'Six stages. Reader is open. Syntax can be practiced on Genesis 1, Jonah, and Ruth. Exegesis can be practiced on Ruth and Jonah. Corpus compares the waw-consecutive, the construct chain, and the divine name across those books. Research asks where the narrator’s wayyiqtol chain runs in Jonah, and where a speech breaks it. Workbench opens Genesis 12 and Genesis 22 and asks one question of the line.',
  stages: languageStages(
    [
      'Genesis 1 for the first steps, then Jonah and Ruth',
      'Genesis 1, Jonah, and Ruth',
      'Ruth and Jonah',
      'Genesis 1, Jonah, and Ruth, compared',
      'Jonah: where the wayyiqtol chain runs, and where speech breaks it',
      'Genesis 12 and Genesis 22, one question of the line',
    ],
    'Read Genesis 1:1 and look one word up in the lexicon.',
  ),
  opening: {
    script: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים',
    sound: 'be-ray-sheet ba-ra e-lo-heem',
    gloss: 'In the beginning God created.',
    reference: 'Genesis 1:1',
    href: readGenesis,
    words: [
      { form: 'בְּרֵאשִׁית', sound: 'be-ray-sheet', gloss: 'in the beginning' },
      { form: 'בָּרָא', sound: 'ba-ra', gloss: 'he created' },
      { form: 'אֱלֹהִים', sound: 'e-lo-heem', gloss: 'God' },
    ],
  },
  lessons: [
    {
      slug: 'alphabet',
      title: 'The aleph-bet',
      aim: 'Name the 22 consonants, read from right to left, and spot the five final forms.',
      practices: ['Find aleph at the right of a line', 'Say the classroom sound of each letter'],
      status: 'ready',
      notes: [
        {
          title: 'Right to left',
          body: 'A Hebrew word starts at the right. The alphabet below is set the same way, with aleph first on the right.',
        },
        {
          title: 'Vowels come next',
          body: 'The letters here are consonants. The dots and dashes of Genesis 1:1 are vowels, and the next lesson is theirs.',
        },
      ],
      letters: [
        { id: 'aleph', glyph: 'א', forms: 'א', name: 'Aleph', sound: 'silent', note: 'A consonant with no sound of its own. The vowel under or beside it is what you hear.', example: 'אָב', exampleSound: 'av', exampleGloss: 'father' },
        { id: 'bet', glyph: 'ב', forms: 'ב', name: 'Bet', sound: 'b with a dot, v without', note: 'The dot is a dagesh. בָּ is ba, and בְ is a soft v.', example: 'בַּיִת', exampleSound: 'ba-yit', exampleGloss: 'house' },
        { id: 'gimel', glyph: 'ג', forms: 'ג', name: 'Gimel', sound: 'g, as in go', example: 'גָּדוֹל', exampleSound: 'ga-dol', exampleGloss: 'great' },
        { id: 'dalet', glyph: 'ד', forms: 'ד', name: 'Dalet', sound: 'd, as in dog', example: 'דָּבָר', exampleSound: 'da-var', exampleGloss: 'word' },
        { id: 'he', glyph: 'ה', forms: 'ה', name: 'He', sound: 'h, as in hat', example: 'הוּא', exampleSound: 'hoo', exampleGloss: 'he' },
        { id: 'vav', glyph: 'ו', forms: 'ו', name: 'Vav', sound: 'v, or a vowel', note: 'וּ is oo, and וֹ is o. As a prefix, וְ is and.', example: 'וְ', exampleSound: 've', exampleGloss: 'and' },
        { id: 'zayin', glyph: 'ז', forms: 'ז', name: 'Zayin', sound: 'z, as in zoo', example: 'זָהָב', exampleSound: 'za-hav', exampleGloss: 'gold' },
        { id: 'chet', glyph: 'ח', forms: 'ח', name: 'Chet', sound: 'ch, as in Bach', example: 'חֶסֶד', exampleSound: 'khe-sed', exampleGloss: 'steadfast love' },
        { id: 'tet', glyph: 'ט', forms: 'ט', name: 'Tet', sound: 't, as in top', example: 'טוֹב', exampleSound: 'tov', exampleGloss: 'good' },
        { id: 'yod', glyph: 'י', forms: 'י', name: 'Yod', sound: 'y, as in yes', example: 'יוֹם', exampleSound: 'yom', exampleGloss: 'day' },
        { id: 'kaf', glyph: 'כ', forms: 'כ ך', name: 'Kaf', sound: 'k with a dot, kh without', note: 'At the end of a word it is ך.', example: 'כֹּהֵן', exampleSound: 'ko-hen', exampleGloss: 'priest' },
        { id: 'lamed', glyph: 'ל', forms: 'ל', name: 'Lamed', sound: 'l, as in love', example: 'לֵב', exampleSound: 'lev', exampleGloss: 'heart' },
        { id: 'mem', glyph: 'מ', forms: 'מ ם', name: 'Mem', sound: 'm, as in mother', note: 'At the end of a word it is ם.', example: 'מַיִם', exampleSound: 'ma-yim', exampleGloss: 'water' },
        { id: 'nun', glyph: 'נ', forms: 'נ ן', name: 'Nun', sound: 'n, as in never', note: 'At the end of a word it is ן.', example: 'נָבִיא', exampleSound: 'na-vee', exampleGloss: 'prophet' },
        { id: 'samekh', glyph: 'ס', forms: 'ס', name: 'Samekh', sound: 's, as in sun', example: 'סוּס', exampleSound: 'soos', exampleGloss: 'horse' },
        { id: 'ayin', glyph: 'ע', forms: 'ע', name: 'Ayin', sound: 'a throat sound, often left silent in class', example: 'עַיִן', exampleSound: 'a-yin', exampleGloss: 'eye' },
        { id: 'pe', glyph: 'פ', forms: 'פ ף', name: 'Pe', sound: 'p with a dot, f without', note: 'At the end of a word it is ף.', example: 'פֶּה', exampleSound: 'peh', exampleGloss: 'mouth' },
        { id: 'tsade', glyph: 'צ', forms: 'צ ץ', name: 'Tsade', sound: 'ts, as in bits', note: 'At the end of a word it is ץ, as in אֶרֶץ, earth.', example: 'צֶדֶק', exampleSound: 'tse-dek', exampleGloss: 'righteousness' },
        { id: 'qof', glyph: 'ק', forms: 'ק', name: 'Qof', sound: 'k, farther back in the throat', example: 'קוֹל', exampleSound: 'kol', exampleGloss: 'voice' },
        { id: 'resh', glyph: 'ר', forms: 'ר', name: 'Resh', sound: 'r, as in red', example: 'רוּחַ', exampleSound: 'ru-akh', exampleGloss: 'spirit, wind' },
        { id: 'shin', glyph: 'ש', forms: 'שׁ שׂ', name: 'Shin', sound: 'sh, or s', note: 'A dot on the right is sh. A dot on the left is s, and that letter is called sin.', example: 'שָׁלוֹם', exampleSound: 'sha-lom', exampleGloss: 'peace' },
        { id: 'tav', glyph: 'ת', forms: 'ת', name: 'Tav', sound: 't, as in top', example: 'תּוֹרָה', exampleSound: 'to-rah', exampleGloss: 'instruction, law' },
      ],
    },
    soundsLesson(readGenesis),
    wordsLesson(readGenesis),
    sentenceLesson(readGenesis),
    verseLesson(readGenesis),
    readingLesson(readGenesis),
    ...withJonahGaps(hebrewReadingLessons),
    ...jonahRestLessons,
    ...ruthLessons,
    ...hebrewGenesisNextLessons,
    ...hebrewFloodLessons,
    ...hebrewBabelLessons,
    ...hebrewGenesisMoreLessons,
    ...hebrewGenesisMore2Lessons,
    ...hebrewGenesisMore3Lessons,
    ...hebrewGenesisMore4Lessons,
    ...hebrewGenesisMore5Lessons,
    ...hebrewGenesisMore6Lessons,
    ...hebrewGenesisMore7Lessons,
    ...hebrewExodusLessons,
    ...hebrewExodusMoreLessons,
    ...hebrewReaderMoreLessons,
    ...hebrewSyntaxLessons,
    ...hebrewSyntaxMoreLessons,
    ...hebrewExegesisLessons,
    ...hebrewExegesisMoreLessons,
    ...hebrewCorpusLessons,
    ...hebrewCorpusMoreLessons,
    ...hebrewResearchLessons,
    ...hebrewResearchMoreLessons,
    ...hebrewWorkbenchLessons,
    ...hebrewWorkbenchMoreLessons,
  ],
}

function soundsLesson(href: string): CourseLesson {
  return {
    slug: 'sounds',
    title: 'Vowels and shewa',
    aim: 'Read the dots and dashes that tell you the vowel, including a silent shewa.',
    practices: ['A, e, i, o, and u in the Tiberian points', 'Shewa, vocal and silent', 'Dagesh in bet, kaf, and pe'],
    passage: { reference: 'Genesis 1', href },
    status: 'ready',
    notes: [
      {
        title: 'Classroom sound',
        body: 'Qamats and patah are a, as in בָּרָא ba-ra. Tsere and segol are e, as in לֵב lev. Hireq is i, and hireq with yod is ee. Holem is o. Shureq is oo. This course keeps the familiar be-ray-sheet for the first word of the Bible.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the opening line. You already know the consonants. The marks under them are the vowels.',
        lines: [
          { form: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים', sound: 'be-ray-sheet ba-ra e-lo-heem', gloss: 'In the beginning God created' },
        ],
      },
      {
        title: 'The words',
        body: 'Five signs cover a, e, i, o, and u. Read the mark under the letter, then move left.',
        lines: [
          { form: 'בָּרָא', sound: 'ba-ra', gloss: 'he created', note: 'Qamats is a. Patah, the small line, is the same a.' },
          { form: 'לֵב', sound: 'lev', gloss: 'heart', note: 'Tsere is e. Segol, three dots, is the same e. אֶרֶץ is e-rets.' },
          { form: 'בַּיִת', sound: 'ba-yit', gloss: 'house', note: 'Hireq is i. Hireq with a yod is ee, as in אֱלֹהִים e-lo-heem.' },
          { form: 'טוֹב', sound: 'tov', gloss: 'good', note: 'Holem, and holem written with vav, is o. יוֹם is yom, day.' },
          { form: 'הוּא', sound: 'hoo', gloss: 'he', note: 'Shureq, vav with a dot, is oo.' },
        ],
      },
      {
        title: 'Shewa, and the dot in bet',
        body: 'Shewa is two dots in a vertical pair. At the start of a word you hear a short e. After a short vowel, closing a syllable, you hear nothing. A dot inside bet, kaf, or pe makes b, k, or p. Without the dot they are v, kh, or f. Gimel, dalet, and tav stay g, d, and t.',
        lines: [
          { form: 'בְּ', sound: 'be', gloss: 'in', note: 'Vocal shewa, and a dagesh, so b. This is the be of בְּרֵאשִׁית.' },
          { form: 'חֹשֶׁךְ', sound: 'kho-shekh', gloss: 'darkness', note: 'The shewa under the final kaf is silent.' },
          { form: 'עֶרֶב', sound: 'e-rev', gloss: 'evening', note: 'Bet with no dagesh is v.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the opening line once more. Short e on the first shewa, a in בָּרָא, ee at the end of אֱלֹהִים.',
        lines: [
          { form: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים', sound: 'be-ray-sheet ba-ra e-lo-heem', gloss: 'In the beginning God created' },
        ],
      },
    ],
    checks: [
      { prompt: 'What vowel is the sign under the bet of בָּרָא?', answer: 'בָּ is a. The sign is qamats.' },
      { prompt: 'Do you hear the shewa in בְּרֵאשִׁית?', answer: 'Yes. A short e: be. The shewa at the end of חֹשֶׁךְ is silent.' },
      { prompt: 'When does bet sound like v?', answer: 'When it has no dagesh. עֶרֶב ends in v. בָּרָא starts with b.' },
    ],
  }
}

function wordsLesson(href: string): CourseLesson {
  return {
    slug: 'words',
    title: 'Words you will meet at once',
    aim: 'Learn a few words that carry the opening of the Old Testament.',
    practices: ['אֱלֹהִים, יְהוָה, and אָדָם', 'The prefix וְ, and', 'בְּ, in or with, and לְ, to'],
    passage: { reference: 'Genesis 1', href },
    status: 'ready',
    notes: [
      {
        title: 'The name',
        body: 'Genesis 1 says אֱלֹהִים. The name יְהוָה meets you as soon as Jonah begins. In class you say a-do-nai. The English is the LORD.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the word for God, then the line it sits in.',
        lines: [
          { form: 'אֱלֹהִים', sound: 'e-lo-heem', gloss: 'God', href: '/lexicon/H430' },
          { form: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים', sound: 'be-ray-sheet ba-ra e-lo-heem', gloss: 'In the beginning God created' },
        ],
      },
      {
        title: 'The words',
        body: 'Three nouns carry a great deal of the Old Testament. Learn the shape a lexicon lists.',
        lines: [
          { form: 'אֱלֹהִים', sound: 'e-lo-heem', gloss: 'God', href: '/lexicon/H430' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', note: 'The vowels are a signal to say a-do-nai, not a sounding-out of the letters.', href: '/lexicon/H3068' },
          { form: 'אָדָם', sound: 'a-dam', gloss: 'man', note: 'Genesis 1:26, Let us make man.', href: '/lexicon/H120' },
        ],
      },
      {
        title: 'And, in, to',
        body: 'Three prefixes cling to the front of a word. וְ is and. בְּ is in or with. לְ is to or for. The vowel can shift, but the consonant is the meaning.',
        lines: [
          { form: 'וְאֵת', sound: 've-et', gloss: 'and', note: 'Before bet, mem, or pe the prefix is often וּ, as in וּבֵין u-ven, and between.' },
          { form: 'בְּרֵאשִׁית', sound: 'be-ray-sheet', gloss: 'in the beginning', note: 'בְּ is in.', href: '/lexicon/H7225' },
          { form: 'לָאוֹר', sound: 'la-or', gloss: 'the light', note: 'לְ is to or for. Here God gives the light its name, Day.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the opening line. Hear the prefix in as you start.',
        lines: [
          { form: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים', sound: 'be-ray-sheet ba-ra e-lo-heem', gloss: 'In the beginning God created' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do you say for יְהוָה in class, and what is the English?', answer: 'a-do-nai. The English is the LORD.' },
      { prompt: 'What does the בְּ of בְּרֵאשִׁית mean?', answer: 'In. In the beginning.' },
      { prompt: 'What does וְ add to a word?', answer: 'And. וְאֵת is and.' },
    ],
  }
}

function sentenceLesson(href: string): CourseLesson {
  return {
    slug: 'sentence',
    title: 'A noun and its root',
    aim: 'See a three-letter root inside a word, and read a noun with its ending.',
    practices: ['Three consonants as the core', 'A masculine and a feminine noun', 'The word בְּרֵאשִׁית taken apart'],
    passage: { reference: 'Genesis 1:1', href },
    status: 'ready',
    notes: [
      {
        title: 'The core is three letters',
        body: 'Most Hebrew words are built on three consonants. Vowels, prefixes, and endings are hung on that core. The lexicon lists the core, not every prefix.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the first word until the prefix and the noun come apart in your ear.',
        lines: [
          { form: 'בְּרֵאשִׁית', sound: 'be-ray-sheet', gloss: 'in the beginning' },
        ],
      },
      {
        title: 'The words',
        body: 'בְּ is in. רֵאשִׁית is beginning. The three consonants are resh, aleph, shin, the same core as the word for head. A beginning is the head of what follows.',
        lines: [
          { form: 'בְּ', sound: 'be', gloss: 'in' },
          { form: 'רֵאשִׁית', sound: 'ray-sheet', gloss: 'beginning', href: '/lexicon/H7225' },
          { form: 'שָׁמָיִם', sound: 'sha-ma-yim', gloss: 'heavens', note: 'Ends in ים, a masculine plural shape.', href: '/lexicon/H8064' },
          { form: 'אֶרֶץ', sound: 'e-rets', gloss: 'earth', note: 'Feminine. No plural ending.', href: '/lexicon/H776' },
          { form: 'יוֹם', sound: 'yom', gloss: 'day', note: 'Masculine.', href: '/lexicon/H3117' },
        ],
      },
      {
        title: 'Masculine and feminine',
        body: 'יוֹם is masculine. אֶרֶץ is feminine. You cannot always see the gender on the noun. You hear it when a word agrees with it. In the next verse הָיְתָה, was, takes a feminine ending because הָאָרֶץ is feminine. שָׁמָיִם is masculine, and the ים ending is the plural you will see constantly.',
        lines: [
          { form: 'יוֹם', sound: 'yom', gloss: 'day', note: 'Masculine.' },
          { form: 'הָאָרֶץ', sound: 'ha-a-rets', gloss: 'the earth', note: 'Feminine. The article before aleph is הָ, with no dagesh.' },
          { form: 'הַשָּׁמַיִם', sound: 'ha-sha-ma-yim', gloss: 'the heavens', note: 'Masculine plural. The article is הַ, and the shin has a dagesh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the whole of Genesis 1:1. In, then beginning, then he created, then God, then the two objects.',
        lines: [
          { form: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ', sound: 'be-ray-sheet ba-ra e-lo-heem et ha-sha-ma-yim ve-et ha-a-rets', gloss: 'In the beginning God created the heavens and the earth' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are the three consonants at the core of רֵאשִׁית?', answer: 'Resh, aleph, shin.' },
      { prompt: 'Which noun is feminine, יוֹם or אֶרֶץ?', answer: 'אֶרֶץ, the earth. יוֹם, day, is masculine.' },
      { prompt: 'What does the ים on שָׁמָיִם mark?', answer: 'A masculine plural: heavens.' },
    ],
  }
}

function verseLesson(href: string): CourseLesson {
  return {
    slug: 'verse',
    title: 'Genesis 1:1, slowly',
    aim: 'Read the first line of the Bible as Hebrew words, then check them against the English.',
    practices: ['Each word from right to left', 'בָּרָא as a completed act', 'A gloss you can check against the English'],
    passage: { reference: 'Genesis 1:1', href },
    status: 'ready',
    notes: [
      {
        title: 'One line',
        body: 'Genesis 1:1 is one sentence. Read it from the right. Do not hold every letter at once. Say a word, then the next.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the verse as one line. The English you are aiming at is In the beginning, God created the heavens and the earth.',
        lines: [
          { form: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ', sound: 'be-ray-sheet ba-ra e-lo-heem et ha-sha-ma-yim ve-et ha-a-rets', gloss: 'In the beginning God created the heavens and the earth' },
        ],
      },
      {
        title: 'The words',
        body: 'Seven words. אֵת is real Hebrew and absent English. It marks a definite object. The heavens and the earth are what God created.',
        lines: [
          { form: 'בְּרֵאשִׁית', sound: 'be-ray-sheet', gloss: 'in the beginning', href: '/lexicon/H7225' },
          { form: 'בָּרָא', sound: 'ba-ra', gloss: 'he created', href: '/lexicon/H1254' },
          { form: 'אֱלֹהִים', sound: 'e-lo-heem', gloss: 'God', href: '/lexicon/H430' },
          { form: 'אֵת', sound: 'et', gloss: 'the object marker', note: 'The English leaves it untranslated.', href: '/lexicon/H853' },
          { form: 'הַשָּׁמַיִם', sound: 'ha-sha-ma-yim', gloss: 'the heavens', href: '/lexicon/H8064' },
          { form: 'וְאֵת', sound: 've-et', gloss: 'and' },
          { form: 'הָאָרֶץ', sound: 'ha-a-rets', gloss: 'the earth', href: '/lexicon/H776' },
        ],
      },
      {
        title: 'בָּרָא is a completed act',
        body: 'בָּרָא means he created. The act is presented as done. It is the shape the lexicon lists, with no ending added for I or you or they. The English of this verse is created.',
        lines: [
          { form: 'בָּרָא', sound: 'ba-ra', gloss: 'he created', note: 'A completed act. God is the one who did it.', href: '/lexicon/H1254' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the verse once more, and let בָּרָא be the hinge between God and the world.',
        lines: [
          { form: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ', sound: 'be-ray-sheet ba-ra e-lo-heem et ha-sha-ma-yim ve-et ha-a-rets', gloss: 'In the beginning God created the heavens and the earth' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does בָּרָא mean?', answer: 'He created. A completed act. The English is created.' },
      { prompt: 'What is אֵת doing in the line?', answer: 'It marks the object. The English does not translate it. The heavens and the earth are what God created.' },
      { prompt: 'What does the הַ on הַשָּׁמַיִם do?', answer: 'It means the. The shin takes a dagesh. הָאָרֶץ is also the, with qamats and no dagesh before aleph.' },
    ],
  }
}

function readingLesson(href: string): CourseLesson {
  return {
    slug: 'reading',
    title: 'Read a chapter with the lexicon',
    aim: 'Leave the lesson, open Genesis 1 in the reader, and check a word you do not yet know.',
    practices: ['Open Genesis 1 in the reader', 'Use the chapter lexicon under the text', 'Follow one word into its lexicon entry'],
    passage: { reference: 'Genesis 1', href },
    status: 'ready',
    notes: [
      {
        title: 'The gate for this stage',
        body: 'Read Genesis 1:1 and look one word up in the lexicon. The rest of the chapter is the place to practice. An unknown word is the work.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say Genesis 1:1 once more before you open the reader. The reader shows the Hebrew in word order, a sound under each word, and the English of the verse.',
        lines: [
          { form: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ', sound: 'be-ray-sheet ba-ra e-lo-heem et ha-sha-ma-yim ve-et ha-a-rets', gloss: 'In the beginning God created the heavens and the earth' },
        ],
      },
      {
        title: 'The words',
        body: 'These are dictionary forms. Open one. בָּרָא will be listed as בָּרָא. A form with an ending later in the chapter still belongs to its headword.',
        lines: [
          { form: 'בָּרָא', sound: 'ba-ra', gloss: 'he created', href: '/lexicon/H1254' },
          { form: 'אֱלֹהִים', sound: 'e-lo-heem', gloss: 'God', href: '/lexicon/H430' },
          { form: 'שָׁמָיִם', sound: 'sha-ma-yim', gloss: 'heavens', href: '/lexicon/H8064' },
          { form: 'אֶרֶץ', sound: 'e-rets', gloss: 'earth', href: '/lexicon/H776' },
          { form: 'הָיָה', sound: 'ha-ya', gloss: 'to be, the verb behind הָיְתָה', note: 'Verse 2 uses הָיְתָה, was. The headword is הָיָה.', href: '/lexicon/H1961' },
        ],
      },
      {
        title: 'Look one word up',
        body: 'Verse 2 is the next line in the reader. תֹהוּ, without form, and רוּחַ, Spirit, are both worth opening. Pick one. Read the English of the verse, then come back to the Hebrew. That round trip is the skill of this stage.',
        lines: [
          { form: 'רוּחַ', sound: 'ru-akh', gloss: 'Spirit, wind', href: '/lexicon/H7307' },
          { form: 'אוֹר', sound: 'or', gloss: 'light', note: 'Verse 3.', href: '/lexicon/H216' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Close the lexicon and say Genesis 1:1 aloud. Then look up one word you were not told to choose.',
        lines: [
          { form: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים', sound: 'be-ray-sheet ba-ra e-lo-heem', gloss: 'In the beginning God created' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where do you look a word up while you are reading the chapter?', answer: 'In the chapter lexicon under the text, or by opening the word. בָּרָא is H1254.' },
      { prompt: 'Which lexicon entry explains הָיְתָה?', answer: 'הָיָה, H1961. הָיְתָה is one of its forms.' },
      { prompt: 'What is the gate of this stage?', answer: 'Read Genesis 1:1 and look one word up in the lexicon.' },
    ],
  }
}
