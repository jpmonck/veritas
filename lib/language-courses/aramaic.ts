import { aramaicCorpusLessons } from './aramaic-corpus'
import { aramaicCorpusMoreLessons } from './aramaic-corpus-more'
import { aramaicCorpusMore2Lessons } from './aramaic-corpus-more2'
import { aramaicCorpusMore3Lessons } from './aramaic-corpus-more3'
import { aramaicCorpusMore4Lessons } from './aramaic-corpus-more4'
import { aramaicExegesisLessons } from './aramaic-exegesis'
import { aramaicExegesisMoreLessons } from './aramaic-exegesis-more'
import { aramaicExegesisMore2Lessons } from './aramaic-exegesis-more2'
import { aramaicExegesisMore3Lessons } from './aramaic-exegesis-more3'
import { aramaicExegesisMore4Lessons } from './aramaic-exegesis-more4'
import { aramaicResearchLessons } from './aramaic-research'
import { aramaicResearchMoreLessons } from './aramaic-research-more'
import { aramaicResearchMore2Lessons } from './aramaic-research-more2'
import { aramaicWorkbenchLessons } from './aramaic-workbench'
import { aramaicWorkbenchMoreLessons } from './aramaic-workbench-more'
import { aramaicWorkbenchMore2Lessons } from './aramaic-workbench-more2'
import { aramaicEzraLessons } from './aramaic-ezra'
import { aramaicSceneLessons } from './aramaic-readings'
import { aramaicSyntaxLessons } from './aramaic-syntax'
import { aramaicSyntaxMoreLessons } from './aramaic-syntax-more'
import { aramaicSyntaxMore2Lessons } from './aramaic-syntax-more2'
import { aramaicSyntaxMore3Lessons } from './aramaic-syntax-more3'
import { languageStages } from './stages'
import type { LanguageCourse } from './types'

const readDaniel = '/word/read?book=Daniel&chapter=2&translation=ESV'

export const aramaicCourse: LanguageCourse = {
  id: 'aramaic',
  name: 'Learn Aramaic',
  description: 'Biblical Aramaic for Daniel, Ezra, Jeremiah 10:11, and the Aramaic words of the New Testament. The script is the same square script as Hebrew.',
  direction: 'rtl',
  script: 'hebrew',
  pathNote: 'Six stages. Reader, Syntax, Exegesis, Corpus, Research, and Workbench can be practiced.',
  stages: languageStages(
    [
      'Daniel 2:4, then the Aramaic of Daniel and Ezra',
      'The sentences of Daniel 2–7',
      'One Aramaic chapter, read for what it says',
      'The determined state, the passive of find, and the shaphel, across the Aramaic the reader stores',
      'In Daniel’s Aramaic, when a noun is determined, and when the absolute still names a class or a new thing',
      'The reader and the lexicon, with a question of your own',
    ],
    'Read Daniel 2:4 and look one word up in the lexicon.',
  ),
  opening: {
    script: 'מַלְכָּא לְעָלְמִין חֱיִי',
    sound: 'mal-ka le-al-meen khe-yee',
    gloss: 'O king, live forever.',
    reference: 'Daniel 2:4',
    href: readDaniel,
    words: [
      { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king' },
      { form: 'לְעָלְמִין', sound: 'le-al-meen', gloss: 'forever' },
      { form: 'חֱיִי', sound: 'khe-yee', gloss: 'live' },
    ],
  },
  lessons: [
    {
      slug: 'alphabet',
      title: 'The same square script',
      aim: 'Name the 22 letters with their Aramaic names, and notice where a Hebrew name differs.',
      practices: ['Read a letter from right to left', 'Give both the Aramaic name and the Hebrew name you may already know'],
      status: 'ready',
      notes: [
        {
          title: 'Same letters, another language',
          body: 'Daniel and Ezra switch into Aramaic without changing the script. If you are learning Hebrew, this alphabet will look familiar. The names, and later the grammar, are where Aramaic starts to differ.',
        },
        {
          title: 'Where it is in Scripture',
          body: 'The long Aramaic passages are Ezra 4:8–6:18 and 7:12–26, Daniel 2:4–7:28, and one verse in Jeremiah. A few New Testament words, such as Abba, are Aramaic too.',
        },
      ],
      letters: [
        { id: 'alaph', glyph: 'א', forms: 'א', name: 'Alaph', sound: 'silent', note: 'Hebrew calls this letter aleph.', example: 'אֱלָהּ', exampleSound: 'e-lah', exampleGloss: 'God' },
        { id: 'beth', glyph: 'ב', forms: 'ב', name: 'Beth', sound: 'b with a dot, v without', note: 'Hebrew calls this letter bet.', example: 'בַּר', exampleSound: 'bar', exampleGloss: 'son' },
        { id: 'gamal', glyph: 'ג', forms: 'ג', name: 'Gamal', sound: 'g, as in go', note: 'Hebrew calls this letter gimel.', example: 'גְּבַר', exampleSound: 'ge-var', exampleGloss: 'man' },
        { id: 'dalath', glyph: 'ד', forms: 'ד', name: 'Dalath', sound: 'd, as in dog', note: 'Hebrew calls this letter dalet.', example: 'דִּי', exampleSound: 'dee', exampleGloss: 'who, which, of' },
        { id: 'he', glyph: 'ה', forms: 'ה', name: 'He', sound: 'h, as in hat', example: 'הֵיכְלָא', exampleSound: 'hay-khe-la', exampleGloss: 'the temple' },
        { id: 'waw', glyph: 'ו', forms: 'ו', name: 'Waw', sound: 'v, or a vowel', note: 'Hebrew calls this letter vav. As a prefix it often means and.', example: 'וּ', exampleSound: 'oo', exampleGloss: 'and' },
        { id: 'zayn', glyph: 'ז', forms: 'ז', name: 'Zayn', sound: 'z, as in zoo', note: 'Hebrew calls this letter zayin.', example: 'זְמָן', exampleSound: 'ze-man', exampleGloss: 'time' },
        { id: 'heth', glyph: 'ח', forms: 'ח', name: 'Heth', sound: 'ch, as in Bach', note: 'Hebrew calls this letter chet.', example: 'חַכִּים', exampleSound: 'kha-keem', exampleGloss: 'wise' },
        { id: 'teth', glyph: 'ט', forms: 'ט', name: 'Teth', sound: 't, as in top', note: 'Hebrew calls this letter tet.', example: 'טָב', exampleSound: 'tav', exampleGloss: 'good' },
        { id: 'yodh', glyph: 'י', forms: 'י', name: 'Yodh', sound: 'y, as in yes', note: 'Hebrew calls this letter yod.', example: 'יוֹמָא', exampleSound: 'yo-ma', exampleGloss: 'the day' },
        { id: 'kaph', glyph: 'כ', forms: 'כ ך', name: 'Kaph', sound: 'k with a dot, kh without', note: 'At the end of a word it is ך. Hebrew calls this letter kaf.', example: 'כֹּל', exampleSound: 'kol', exampleGloss: 'all' },
        { id: 'lamadh', glyph: 'ל', forms: 'ל', name: 'Lamadh', sound: 'l, as in love', note: 'Hebrew calls this letter lamed.', example: 'לָא', exampleSound: 'la', exampleGloss: 'not' },
        { id: 'mem', glyph: 'מ', forms: 'מ ם', name: 'Mem', sound: 'm, as in mother', note: 'At the end of a word it is ם.', example: 'מַלְכָּא', exampleSound: 'mal-ka', exampleGloss: 'the king' },
        { id: 'nun', glyph: 'נ', forms: 'נ ן', name: 'Nun', sound: 'n, as in never', note: 'At the end of a word it is ן.', example: 'נְבִיאַיָּא', exampleSound: 'ne-vee-ah-ya', exampleGloss: 'the prophets' },
        { id: 'samekh', glyph: 'ס', forms: 'ס', name: 'Samekh', sound: 's, as in sun', example: 'סָפְרָא', exampleSound: 'saf-ra', exampleGloss: 'the scribe' },
        { id: 'ayin', glyph: 'ע', forms: 'ע', name: 'Ayin', sound: 'a throat sound, often left silent in class', example: 'עֲבַד', exampleSound: 'a-vad', exampleGloss: 'he made' },
        { id: 'pe', glyph: 'פ', forms: 'פ ף', name: 'Pe', sound: 'p with a dot, f without', note: 'At the end of a word it is ף.', example: 'פִּתְגָם', exampleSound: 'pit-gam', exampleGloss: 'decree' },
        { id: 'sadhe', glyph: 'צ', forms: 'צ ץ', name: 'Sadhe', sound: 'ts, as in bits', note: 'At the end of a word it is ץ. Hebrew calls this letter tsade.', example: 'צְלֵם', exampleSound: 'tse-lem', exampleGloss: 'image' },
        { id: 'qoph', glyph: 'ק', forms: 'ק', name: 'Qoph', sound: 'k, farther back in the throat', note: 'Hebrew calls this letter qof.', example: 'קֳדָם', exampleSound: 'ko-dam', exampleGloss: 'before' },
        { id: 'resh', glyph: 'ר', forms: 'ר', name: 'Resh', sound: 'r, as in red', example: 'רַב', exampleSound: 'rav', exampleGloss: 'great' },
        { id: 'shin', glyph: 'ש', forms: 'שׁ', name: 'Shin', sound: 'sh, as in shoe', example: 'שְׁמַיָּא', exampleSound: 'she-ma-ya', exampleGloss: 'heaven' },
        { id: 'taw', glyph: 'ת', forms: 'ת', name: 'Taw', sound: 't, as in top', note: 'Hebrew calls this letter tav.', example: 'תְּלָת', exampleSound: 'te-lat', exampleGloss: 'three' },
      ],
    },
    {
      slug: "sounds",
      title: "Vowels you already know",
      aim: "Use the same vowel points as Biblical Hebrew, and hear the hateph under a throat letter.",
      practices: ["The Tiberian vowels, read as in Hebrew", "Shewa under a throat letter", "How מַלְכָּא is stressed"],
      passage: { reference: "Daniel 2:4", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
      status: 'ready',
      steps: [
        {
          title: 'Hear it and say it',
          body: "Say the line aloud. The reader’s English is O king, live forever.",
          lines: [
            { form: "מַלְכָּא לְעָלְמִין חֱיִי", sound: "mal-ka le-al-meen khe-yee", gloss: "O king, live forever." },
          ],
        },
        {
          title: 'The words',
          body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
          lines: [
            { form: "מַלְכָּא", sound: "mal-ka", gloss: "the king", note: "Qamats under the kaf is the a you already know." },
            { form: "לְעָלְמִין", sound: "le-al-meen", gloss: "forever", note: "Hireq-yod is ee. The Hebrew look-alike is לְעוֹלָם." },
            { form: "חֱיִי", sound: "khe-yee", gloss: "live", note: "Hateph segol under the het." },
          ],
        },
        {
          title: "A throat letter takes a hateph",
          body: "The vowel signs are the Tiberian ones used for Hebrew. Throat letters are א, ה, ח, and ע. Under these, a plain shewa is avoided; instead a hateph is written, a reduced vowel you can hear. In חֱיִי the het takes hateph segol, so you say khe, a short e. מַלְכָּא has stress on the last syllable, the long a of the ending: mal-KA.",
        },
        {
          title: 'Say it again',
          body: "Say the greeting again. Stress the last syllable of the first word, and keep the short e on the het.",
          lines: [
            { form: "מַלְכָּא לְעָלְמִין חֱיִי", sound: "mal-ka le-al-meen khe-yee", gloss: "O king, live forever." },
          ],
        },
      ],
      checks: [
        { prompt: "What vowel signs are these?", answer: "The same Tiberian signs used for Biblical Hebrew." },
        { prompt: "Why does חֱיִי start with khe?", answer: "The het has hateph segol, a short e. A throat letter takes a hateph rather than a plain shewa." },
        { prompt: "Where is מַלְכָּא stressed?", answer: "On the last syllable: mal-KA." },
      ],
    },
    {
      slug: "words",
      title: "Words that are not quite Hebrew",
      aim: "Learn the small words that show you the line has switched into Aramaic.",
      practices: ["דִּי, who or of", "לָא, not", "אֱלָהּ beside Hebrew אֱלֹהִים"],
      passage: { reference: "Daniel 2:20", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
      status: 'ready',
      steps: [
        {
          title: 'Hear it and say it',
          body: "Say the line aloud. The reader’s English is the name of God.",
          lines: [
            { form: "שְׁמֵהּ דִּי אֱלָהָא", sound: "she-meh dee e-la-ha", gloss: "the name of God" },
          ],
        },
        {
          title: 'The words',
          body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
          lines: [
            { form: "דִּי", sound: "dee", gloss: "who, which, that, of", note: "The Hebrew look-alike for who is אֲשֶׁר. Here דִּי means of." },
            { form: "לָא", sound: "la", gloss: "not", note: "The Hebrew look-alike is לֹא." },
            { form: "אֱלָהּ", sound: "e-lah", gloss: "God", note: "אֱלָהָא in the line is the same word with the ending. The Hebrew look-alike of the idea is אֱלֹהִים. The closer look-alike of the form is אֱלוֹהַּ." },
          ],
        },
        {
          title: "דִּי can mean of",
          body: "דִּי is a small word with two jobs. It means who, which, or that, doing the work of Hebrew אֲשֶׁר. It also means of. שְׁמֵהּ דִּי אֱלָהָא means the name of God. Hebrew would often use a construct there, name-of God, and keep אֲשֶׁר for a clause. Seeing דִּי tells you the line is Aramaic. לָא means not, looking like לֹא. אֱלָהּ means God, alongside Hebrew אֱלֹהִים.",
        },
        {
          title: 'Say it again',
          body: "Say שְׁמֵהּ דִּי אֱלָהָא again, and hear דִּי as of.",
          lines: [
            { form: "שְׁמֵהּ דִּי אֱלָהָא", sound: "she-meh dee e-la-ha", gloss: "the name of God" },
          ],
        },
      ],
      checks: [
        { prompt: "What does דִּי mean in the name of God?", answer: "Of. It also means who, which, or that." },
        { prompt: "What is the Hebrew look-alike of לָא?", answer: "לֹא, not." },
        { prompt: "Which Hebrew word is the look-alike of אֱלָהּ?", answer: "אֱלוֹהַּ in form, and אֱלֹהִים for God as you meet the word in Hebrew." },
      ],
    },
    {
      slug: "sentence",
      title: "The emphatic state",
      aim: "See the final א that often means the, as in מַלְכָּא, the king.",
      practices: ["Absolute and emphatic", "Why the king is מַלְכָּא", "A noun with לְ, to"],
      passage: { reference: "Daniel 2:4", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
      status: 'ready',
      steps: [
        {
          title: 'Hear it and say it',
          body: "Say the line aloud. The reader’s English is the king.",
          lines: [
            { form: "מַלְכָּא", sound: "mal-ka", gloss: "the king" },
          ],
        },
        {
          title: 'The words',
          body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
          lines: [
            { form: "מֶלֶךְ", sound: "me-lekh", gloss: "a king", note: "Absolute. No ending for the." },
            { form: "מַלְכָּא", sound: "mal-ka", gloss: "the king", note: "Emphatic. The final א is the." },
            { form: "לְמַלְכָּא", sound: "le-mal-ka", gloss: "to the king", note: "לְ is to, as in Hebrew, on the emphatic noun." },
          ],
        },
        {
          title: "The final א means the",
          body: "Aramaic does not use הַ before a noun to express the. An ending is added instead. מֶלֶךְ, the absolute, is a king. מַלְכָּא, the emphatic, is the king. For the second, Hebrew would say הַמֶּלֶךְ. The sign is the א at the end. לְ means to, the same preposition you know. לְמַלְכָּא is to the king: first the preposition, then the emphatic noun.",
        },
        {
          title: 'Say it again',
          body: "Say מַלְכָּא again, and hear the last syllable as the.",
          lines: [
            { form: "מַלְכָּא", sound: "mal-ka", gloss: "the king" },
          ],
        },
      ],
      checks: [
        { prompt: "What does the final א of מַלְכָּא mark?", answer: "The emphatic: the king. Hebrew would use הַמֶּלֶךְ." },
        { prompt: "What is the absolute form, a king?", answer: "מֶלֶךְ." },
        { prompt: "What does לְ add in לְמַלְכָּא?", answer: "To. The phrase is to the king." },
      ],
    },
    {
      slug: "verse",
      title: "O king, live forever",
      aim: "Read the greeting that opens the Aramaic of Daniel.",
      practices: ["Three words from right to left", "The emphatic מַלְכָּא", "A gloss you can check against the English"],
      passage: { reference: "Daniel 2:4", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
      status: 'ready',
      notes: [{ title: "The first clause is Hebrew", body: "You do not translate the opening clause as Aramaic. The speech inside the quotation is the Aramaic." }],
      steps: [
        {
          title: 'Hear it and say it',
          body: "Say the line aloud. The reader’s English is O king, live forever.",
          lines: [
            { form: "מַלְכָּא לְעָלְמִין חֱיִי", sound: "mal-ka le-al-meen khe-yee", gloss: "O king, live forever." },
          ],
        },
        {
          title: 'The words',
          body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
          lines: [
            { form: "מַלְכָּא", sound: "mal-ka", gloss: "O king, the king", note: "Emphatic, used as the address." },
            { form: "לְעָלְמִין", sound: "le-al-meen", gloss: "forever", note: "לְ plus the plural ages. The plural ends in nun, where Hebrew עוֹלָמִים ends in mem." },
            { form: "חֱיִי", sound: "khe-yee", gloss: "live", note: "A command. The Hebrew look-alike is the command of חָיָה." },
          ],
        },
        {
          title: "The verse changes language here",
          body: "Daniel 2:4 opens in Hebrew with the Chaldeans addressing the king. The word אֲרָמִית carries the sense \"in Aramaic,\" and the following word marks the switch. Read starting from the right. The first word you pronounce is מַלְכָּא. חֱיִי is an imperative meaning \"live.\" Addressed to a king, it functions as a wish. The reader's English renders it \"O king, live forever.\" Match the three words to that English, one by one.",
        },
        {
          title: 'Say it again',
          body: "Say the three words from right to left, then look at the English of the greeting.",
          lines: [
            { form: "מַלְכָּא לְעָלְמִין חֱיִי", sound: "mal-ka le-al-meen khe-yee", gloss: "O king, live forever." },
          ],
        },
      ],
      checks: [
        { prompt: "Where does the Aramaic of Daniel 2:4 begin?", answer: "At מַלְכָּא, after the Hebrew clause and the word אֲרָמִית." },
        { prompt: "What kind of verb is חֱיִי?", answer: "A command: live." },
        { prompt: "What is the English of the three words?", answer: "O king, live forever." },
      ],
    },
    {
      slug: "reading",
      title: "Read Daniel 2 with the lexicon",
      aim: "Move from the course into the Bible reader where the Aramaic begins.",
      practices: ["Open Daniel 2 in the reader", "Start at verse 4, where the language changes", "Follow one word into its lexicon entry"],
      passage: { reference: "Daniel 2:4", href: "/word/read?book=Daniel&chapter=2&translation=ESV" },
      status: 'ready',
      notes: [{ title: "Only this stage is open", body: "The later stages stay later. Deeper Aramaic continues inside Hebrew once you can read Hebrew narrative." }],
      steps: [
        {
          title: 'Hear it and say it',
          body: "Say the line aloud. The reader’s English is O king, live forever.",
          lines: [
            { form: "מַלְכָּא לְעָלְמִין חֱיִי", sound: "mal-ka le-al-meen khe-yee", gloss: "O king, live forever." },
          ],
        },
        {
          title: 'The words',
          body: "Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.",
          lines: [
            { form: "מַלְכָּא", sound: "mal-ka", gloss: "the king" },
            { form: "חֶלְמָא", sound: "khel-ma", gloss: "the dream", note: "Emphatic of the dream." },
            { form: "וּפִשְׁרָא", sound: "u-fish-ra", gloss: "and the interpretation" },
          ],
        },
        {
          title: "The gate of this stage",
          body: "Turn to Daniel 2 in the reader. Verse 4 serves as the gate. Read the Hebrew clause first, then the greeting, then the remainder of the verse. Below the text, the chapter lexicon gives the words. Open a single entry, then return. You have passed the gate once you can read Daniel 2:4 and look up one word without being told which one. Unfamiliar words are the task.",
        },
        {
          title: 'Say it again',
          body: "Say the greeting once more, then open the chapter and look up one word from verse 4.",
          lines: [
            { form: "מַלְכָּא לְעָלְמִין חֱיִי", sound: "mal-ka le-al-meen khe-yee", gloss: "O king, live forever." },
          ],
        },
      ],
      checks: [
        { prompt: "Where do you look a word up while you are reading the chapter?", answer: "In the chapter lexicon under the text. Open the word’s entry, then return to the verse." },
        { prompt: "Which verse is the gate?", answer: "Daniel 2:4, where the speech turns into Aramaic." },
        { prompt: "What is the gate of this stage?", answer: "Read Daniel 2:4 and look one word up in the lexicon." },
      ],
    },
    ...aramaicSceneLessons,
    ...aramaicEzraLessons,
    ...aramaicSyntaxLessons,
    ...aramaicSyntaxMoreLessons,
    ...aramaicSyntaxMore2Lessons,
    ...aramaicSyntaxMore3Lessons,
    ...aramaicExegesisLessons,
    ...aramaicExegesisMoreLessons,
    ...aramaicExegesisMore2Lessons,
    ...aramaicExegesisMore3Lessons,
    ...aramaicExegesisMore4Lessons,
    ...aramaicCorpusLessons,
    ...aramaicCorpusMoreLessons,
    ...aramaicCorpusMore2Lessons,
    ...aramaicCorpusMore3Lessons,
    ...aramaicCorpusMore4Lessons,
    ...aramaicResearchLessons,
    ...aramaicResearchMoreLessons,
    ...aramaicResearchMore2Lessons,
    ...aramaicWorkbenchLessons,
    ...aramaicWorkbenchMoreLessons,
    ...aramaicWorkbenchMore2Lessons,
  ],
}
