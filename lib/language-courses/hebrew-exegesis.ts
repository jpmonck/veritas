import type { CourseLesson, LessonCheck, LessonStep } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

function exegesisLesson(spec: {
  slug: string
  title: string
  aim: string
  practices: string[]
  reference: string
  book: string
  chapter: number
  noteTitle: string
  note: string
  steps: LessonStep[]
  checks: LessonCheck[]
}): CourseLesson {
  return {
    slug: spec.slug,
    title: spec.title,
    aim: spec.aim,
    practices: spec.practices,
    passage: { reference: spec.reference, href: read(spec.book, spec.chapter) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [{ title: spec.noteTitle, body: spec.note }],
    steps: spec.steps,
    checks: spec.checks,
  }
}

export const hebrewExegesisLessons: CourseLesson[] = [
  exegesisLesson({
    slug: 'exe-ruth-lifted-wives',
    title: 'They lifted wives',
    aim: 'Hear וַיִּשְׂאוּ as they lifted, where the English says took.',
    practices: ['וַיִּשְׂאוּ is they lifted', 'The English is took'],
    reference: 'Ruth 1:4',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'Lifted, then wives',
    note: 'נָשָׂא is to lift. וַיִּשְׂאוּ is they lifted. The object is נָשִׁים, wives. The ESV says they took Moabite wives. The Hebrew keeps the lifting.',
    steps: [
      {
        title: 'Lifted wives',
        body: 'Read the verb, then the object. The act is a lifting.',
        lines: [
          { form: 'וַיִּשְׂאוּ לָהֶם נָשִׁים', sound: 'va-yis-oo la-hem na-shim', gloss: 'they lifted wives', note: 'The ESV says took.', href: '/lexicon/H5375' },
        ],
      },
      {
        title: 'The verb is lift',
        body: 'Sin is s. The ending is shureq, oo. Moabite wives are what they lifted.',
        lines: [
          { form: 'וַיִּשְׂאוּ', sound: 'va-yis-oo', gloss: 'they lifted', note: 'Qal of נשא.', href: '/lexicon/H5375' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַיִּשְׂאוּ say that took does not?', answer: 'They lifted. The wives are what was lifted.' },
      { prompt: 'How do you say וַיִּשְׂאוּ?', answer: 'va-yis-oo. Sin is s. The ending is oo.' },
      { prompt: 'What is the ESV?', answer: 'They took Moabite wives.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-bread',
    title: 'Bread, and Bethlehem',
    aim: 'Hear לָחֶם, food, as the same word that names the bread in Bethlehem.',
    practices: ['לָחֶם is food, bread', 'The English says food'],
    reference: 'Ruth 1:6',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'The same word',
    note: 'She rises because the LORD has given his people לָחֶם. The ESV says food. The letters are the לֶחֶם inside בֵּית לֶחֶם, house of bread. The reader tags this food as H3899. The place name is a different entry, so the link stays on the food.',
    steps: [
      {
        title: 'He gave bread',
        body: 'The gift is bread. The English says food.',
        lines: [
          { form: 'לָתֵת לָהֶם לָחֶם', sound: 'la-tet la-hem la-khem', gloss: 'to give food', note: 'לָחֶם is bread.', href: '/lexicon/H3899' },
        ],
      },
      {
        title: 'House of bread',
        body: 'Bethlehem is house, then bread. The food she heard of is that word.',
        lines: [
          { form: 'לָחֶם', sound: 'la-khem', gloss: 'food, bread', note: 'Chet is kh.', href: '/lexicon/H3899' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ESV call לָחֶם?', answer: 'Food. The Hebrew is bread.' },
      { prompt: 'Where else do those letters sit in this chapter?', answer: 'In Bethlehem, house of bread.' },
      { prompt: 'Which entry is the food?', answer: 'H3899. The place name is not that entry.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-kindness',
    title: 'Steadfast love',
    aim: 'Hear חֶסֶד as a noun, where the English says kindly.',
    practices: ['חֶסֶד is steadfast love', 'The English is deal kindly'],
    reference: 'Ruth 1:8',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'A thing, not a manner',
    note: 'חֶסֶד is steadfast love, a noun. Naomi asks it for the two women, as they have done it with the dead and with her. The ESV says deal kindly. One word in this verse is unpointed in the reader, so the lesson stays with חֶסֶד. BDB lists the noun as kindness and as covenant love. Follow the ESV sense kindly, and hear the noun.',
    steps: [
      {
        title: 'Steadfast love with you',
        body: 'The LORD is asked for a thing. The English turns it into a manner.',
        lines: [
          { form: 'חֶסֶד', sound: 'khe-sed', gloss: 'kindly, steadfast love', note: 'A noun. Chet is kh.', href: '/lexicon/H2617' },
        ],
      },
      {
        title: 'With the dead and with me',
        body: 'The same love is what they have already done. The English is dealt with the dead and with me.',
        lines: [
          { form: 'עֲשִׂיתֶם', sound: 'a-si-tem', gloss: 'you have done', note: 'Said of the two women.', href: '/lexicon/H6213' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of word is חֶסֶד?', answer: 'A noun: steadfast love. The ESV says kindly.' },
      { prompt: 'How do you say חֶסֶד?', answer: 'khe-sed.' },
      { prompt: 'What is the ESV of the wish?', answer: 'May the LORD deal kindly with you.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-one-voice',
    title: 'Their voice',
    aim: 'Hear קוֹלָן as one voice, where the English says voices.',
    practices: ['קוֹלָן is their voice', 'The noun is singular'],
    reference: 'Ruth 1:9',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'One voice',
    note: 'וַתִּשֶּׂאנָה is they lifted. קוֹלָן is their voice. The noun is singular, and the ending is they. The ESV says they lifted up their voices and wept. The Hebrew has one voice for the two of them.',
    steps: [
      {
        title: 'They lifted their voice',
        body: 'The verb is plural. The thing lifted is one voice.',
        lines: [
          { form: 'וַתִּשֶּׂאנָה קוֹלָן', sound: 'va-tis-e-na ko-lan', gloss: 'they lifted their voice', note: 'The ESV says voices.', href: '/lexicon/H6963' },
        ],
      },
      {
        title: 'The noun is singular',
        body: 'קוֹל is voice. The nun is their. Holem is o.',
        lines: [
          { form: 'קוֹלָן', sound: 'ko-lan', gloss: 'their voice', note: 'Singular noun.', href: '/lexicon/H6963' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is קוֹלָן one voice or many?', answer: 'One voice, with a plural ending: their voice.' },
      { prompt: 'What does the ESV say?', answer: 'Their voices.' },
      { prompt: 'How do you say קוֹלָן?', answer: 'ko-lan.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-do-not-press',
    title: 'Do not fall upon me',
    aim: 'Hear תִּפְגְּעִי as fall upon, where the English says urge.',
    practices: ['תִּפְגְּעִי is fall upon me', 'The English is urge'],
    reference: 'Ruth 1:16',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'Press, not a mild urge',
    note: 'פָּגַע is to fall upon, to meet, to press. אַל תִּפְגְּעִי בִי is do not fall upon me. The ESV says do not urge me to leave you. The pressing is harder than urge. לְעָזְבֵךְ is to leave you.',
    steps: [
      {
        title: 'Do not fall upon me',
        body: 'The plea is against a pressing. The English softens it to urge.',
        lines: [
          { form: 'אַל תִּפְגְּעִי', sound: 'al tif-ge-ee', gloss: 'do not urge me', note: 'The verb is fall upon, press.', href: '/lexicon/H6293' },
        ],
      },
      {
        title: 'To leave you',
        body: 'The pressing would be to leave her and turn back. Pe has no dagesh, so f. Hireq-yod is ee.',
        lines: [
          { form: 'לְעָזְבֵךְ', sound: 'le-oz-vekh', gloss: 'to leave you', note: 'Final kaf is kh.', href: '/lexicon/H5800' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does תִּפְגְּעִי add to urge?', answer: 'Fall upon, press. The ESV says urge.' },
      { prompt: 'How do you say תִּפְגְּעִי?', answer: 'tif-ge-ee.' },
      { prompt: 'What would the pressing make her do?', answer: 'Leave Naomi. לְעָזְבֵךְ.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-between',
    title: 'Between me and between you',
    aim: 'Hear בֵּינִי וּבֵינֵךְ as two betweens, where the English says from you.',
    practices: ['בֵּין is said twice', 'The English is from you'],
    reference: 'Ruth 1:17',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'Two betweens',
    note: 'הַמָּוֶת יַפְרִיד is death will separate. Then בֵּינִי וּבֵינֵךְ, between me and between you. The ESV says if anything but death parts me from you. The Hebrew sets a between on each side. Bet in וּבֵינֵךְ has no dagesh, so v.',
    steps: [
      {
        title: 'Death will separate',
        body: 'Death is the one who separates. The place of the separation is named twice.',
        lines: [
          { form: 'בֵּינִי וּבֵינֵךְ', sound: 'bey-nee oo-vey-nekh', gloss: 'between me and you', note: 'Between, and between again.', href: '/lexicon/H996' },
        ],
      },
      {
        title: 'Each side has between',
        body: 'בֵּינִי is between me. וּבֵינֵךְ is and between you. Final kaf is kh.',
        lines: [
          { form: 'וּבֵינֵךְ', sound: 'oo-vey-nekh', gloss: 'and between you', note: 'Shureq is oo. Bet is v.', href: '/lexicon/H996' },
        ],
      },
    ],
    checks: [
      { prompt: 'How many times does between appear?', answer: 'Twice. Between me and between you.' },
      { prompt: 'What does the ESV say instead of the second between?', answer: 'From you. Parts me from you.' },
      { prompt: 'How do you say וּבֵינֵךְ?', answer: 'oo-vey-nekh.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-mara',
    title: 'Call me Bitter',
    aim: 'Hear מָרָא and הֵמַר as one root, bitter.',
    practices: ['מָרָא is Bitter', 'הֵמַר is has dealt bitterly'],
    reference: 'Ruth 1:20',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'The name is the verb',
    note: 'מָרָא is Mara. It is the bitter name she asks. הֵמַר שַׁדַּי is the Almighty has dealt bitterly. The catalog gloss provoke belongs to another sense of the root. The ESV is dealt very bitterly. The name and the verb are one root, which Mara in English does not show.',
    steps: [
      {
        title: 'Call me Mara',
        body: 'The name she wants is the adjective bitter, said as a woman’s name.',
        lines: [
          { form: 'קְרֶאןָ לִי מָרָא', sound: 'ke-re-na li ma-ra', gloss: 'call me Mara', note: 'מָרָא is Bitter.', href: '/lexicon/H4755' },
        ],
      },
      {
        title: 'The Almighty has made it bitter',
        body: 'הֵמַר is the hiphil, he has dealt bitterly. שַׁדַּי is the Almighty. Say shad-dai.',
        lines: [
          { form: 'הֵמַר שַׁדַּי', sound: 'he-mar shad-dai', gloss: 'the Almighty has dealt bitterly', note: 'Same root as מָרָא.', href: '/lexicon/H4843' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does מָרָא mean, under the name?', answer: 'Bitter. Call me Bitter.' },
      { prompt: 'Which verb matches the name?', answer: 'הֵמַר. The Almighty has dealt bitterly.' },
      { prompt: 'What is the ESV?', answer: 'Call me Mara, for the Almighty has dealt very bitterly with me.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-empty',
    title: 'Empty, then he returned me',
    aim: 'Hear וְרֵיקָם before the hiphil הֱשִׁיבַנִי.',
    practices: ['רֵיקָם stands first', 'הֱשִׁיבַנִי is he caused me to return'],
    reference: 'Ruth 1:21',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'Empty stands first',
    note: 'מְלֵאָה הָלַכְתִּי is full I went. Then וְרֵיקָם הֱשִׁיבַנִי, empty he caused me to return. The empty word stands before the verb. הֱשִׁיבַנִי is hiphil of שׁוּב, he caused me to return. The ESV says the LORD has brought me back empty. The Hebrew puts empty first, and the stem is causative.',
    steps: [
      {
        title: 'Empty, then the verb',
        body: 'Read empty before you read the returning. That is the order.',
        lines: [
          { form: 'וְרֵיקָם הֱשִׁיבַנִי', sound: 've-rey-kam he-shee-va-nee', gloss: 'empty he brought me back', note: 'Empty stands first. Hiphil.', href: '/lexicon/H7725' },
        ],
      },
      {
        title: 'He caused the return',
        body: 'The hiphil is not she returned. He caused her to return. Hireq-yod is ee. Bet has no dagesh, so v. Say a-do-nai for the name that follows.',
        lines: [
          { form: 'הֱשִׁיבַנִי', sound: 'he-shee-va-nee', gloss: 'he brought me back', note: 'Hiphil: he caused me to return.', href: '/lexicon/H7725' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word stands first, empty or the verb?', answer: 'וְרֵיקָם, empty. Then הֱשִׁיבַנִי.' },
      { prompt: 'What does the hiphil add?', answer: 'He caused her to return. The ESV says brought me back.' },
      { prompt: 'How do you say הֱשִׁיבַנִי?', answer: 'he-shee-va-nee.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-strength',
    title: 'A mighty man of strength',
    aim: 'Hear גִּבּוֹר חַיִל as might and strength, where the English says worthy.',
    practices: ['גִּבּוֹר is a mighty man', 'חַיִל is strength'],
    reference: 'Ruth 2:1',
    book: 'Ruth',
    chapter: 2,
    noteTitle: 'Worthy flattens strength',
    note: 'גִּבּוֹר is a mighty man. חַיִל is strength. Together they name Boaz. The ESV says a worthy man. Worthy keeps the honor and lets go of the strength. One word earlier in the verse is unpointed in the reader, so the lesson stays with this phrase.',
    steps: [
      {
        title: 'Mighty, of strength',
        body: 'Read the two words. The English uses one, worthy.',
        lines: [
          { form: 'גִּבּוֹר חַיִל', sound: 'gib-bor kha-yil', gloss: 'a worthy man', note: 'Mighty man of strength.', href: '/lexicon/H1368' },
        ],
      },
      {
        title: 'חַיִל is strength',
        body: 'Chet is kh. The same word returns for Ruth as a woman of strength.',
        lines: [
          { form: 'חַיִל', sound: 'kha-yil', gloss: 'strength', note: 'The ESV folds it into worthy.', href: '/lexicon/H2428' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two words does worthy stand for?', answer: 'גִּבּוֹר, a mighty man, and חַיִל, strength.' },
      { prompt: 'How do you say חַיִל?', answer: 'kha-yil.' },
      { prompt: 'What is the ESV?', answer: 'A worthy man.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-foreigner',
    title: 'Notice, and a foreign woman',
    aim: 'Hear לְהַכִּירֵנִי and נָכְרִיָּה as one root.',
    practices: ['הִכִּיר is to recognize', 'נָכְרִיָּה is a foreign woman'],
    reference: 'Ruth 2:10',
    book: 'Ruth',
    chapter: 2,
    noteTitle: 'One root, two English words',
    note: 'לְהַכִּירֵנִי is to recognize me, the hiphil of נכר. נָכְרִיָּה is a foreign woman, from the same root. The ESV says take notice of me, since I am a foreigner. Notice and foreigner do not show that they are one root. The yod in נָכְרִיָּה has its own qamats, so it is a consonant: ya.',
    steps: [
      {
        title: 'To recognize me',
        body: 'The hiphil is he took notice, he recognized. The English is take notice.',
        lines: [
          { form: 'לְהַכִּירֵנִי', sound: 'le-ha-kee-re-nee', gloss: 'to take notice of me', note: 'Hiphil of נכר.', href: '/lexicon/H5234' },
        ],
      },
      {
        title: 'A foreign woman',
        body: 'The same root names her as foreign. Kaf has no dagesh, so kh. The shewa is vocal.',
        lines: [
          { form: 'נָכְרִיָּה', sound: 'na-khe-ri-ya', gloss: 'a foreigner', note: 'Same root. The yod is a consonant.', href: '/lexicon/H5237' },
        ],
      },
    ],
    checks: [
      { prompt: 'What root joins notice and foreigner?', answer: 'נכר. לְהַכִּירֵנִי and נָכְרִיָּה.' },
      { prompt: 'How do you say נָכְרִיָּה?', answer: 'na-khe-ri-ya.' },
      { prompt: 'What is the ESV?', answer: 'That you should take notice of me, since I am a foreigner.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-repay',
    title: 'Make it whole',
    aim: 'Hear יְשַׁלֵּם and שְׁלֵמָה as one root, repay and full.',
    practices: ['יְשַׁלֵּם is piel, make whole', 'שְׁלֵמָה is complete'],
    reference: 'Ruth 2:12',
    book: 'Ruth',
    chapter: 2,
    noteTitle: 'Repay and full are one root',
    note: 'יְשַׁלֵּם is the piel of שׁלם, may he make it whole. שְׁלֵמָה is complete, said of her wage. The ESV says the LORD repay you, and a full reward. Repay and full split one root. The wage is מַשְׂכֻּרְתֵּךְ, your wages.',
    steps: [
      {
        title: 'May he make it whole',
        body: 'The piel asks the LORD to complete her work. Say a-do-nai.',
        lines: [
          { form: 'יְשַׁלֵּם', sound: 'ye-sha-lem', gloss: 'repay', note: 'Piel: make whole.', href: '/lexicon/H7999' },
        ],
      },
      {
        title: 'A complete wage',
        body: 'שְׁלֵמָה is the same root as an adjective: complete. The ESV says full.',
        lines: [
          { form: 'מַשְׂכֻּרְתֵּךְ שְׁלֵמָה', sound: 'mas-kur-tekh she-le-ma', gloss: 'a full reward', note: 'שְׁלֵמָה is complete.', href: '/lexicon/H8003' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do repay and full share?', answer: 'The root שׁלם. יְשַׁלֵּם and שְׁלֵמָה.' },
      { prompt: 'What stem is יְשַׁלֵּם?', answer: 'Piel. May he make it whole.' },
      { prompt: 'What is the ESV?', answer: 'The LORD repay you, and a full reward.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-surely-pull',
    title: 'Pull, you shall pull',
    aim: 'Hear שֹׁל תָּשֹׁלּוּ as a doubled verb, where the English says pull out.',
    practices: ['שֹׁל repeats the verb', 'The doubling is the force'],
    reference: 'Ruth 2:16',
    book: 'Ruth',
    chapter: 2,
    noteTitle: 'The verb is said twice',
    note: 'שֹׁל is the infinitive absolute of שׁלל. תָּשֹׁלּוּ is you shall pull. Hebrew sets the bare verb in front of the finite verb to strengthen it. Gesenius–Kautzsch–Cowley describe that fronted infinitive as intensifying the finite verb. The ESV says pull out some from the bundles. The doubling is what the English does not show.',
    steps: [
      {
        title: 'Pull, you shall pull',
        body: 'Say the verb, then the same verb with you. That is the command.',
        lines: [
          { form: 'שֹׁל תָּשֹׁלּוּ', sound: 'shol ta-shol-loo', gloss: 'pull out', note: 'The verb is doubled.', href: '/lexicon/H7997' },
        ],
      },
      {
        title: 'From the bundles',
        body: 'What they pull is from the bundles, and they are to leave it for her. The force is in the doubling, not in a second English word.',
        lines: [
          { form: 'תָּשֹׁלּוּ', sound: 'ta-shol-loo', gloss: 'you shall pull', note: 'Shureq is oo.', href: '/lexicon/H7997' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the verb there twice?', answer: 'שֹׁל תָּשֹׁלּוּ strengthens pull. The ESV says pull out.' },
      { prompt: 'How do you say תָּשֹׁלּוּ?', answer: 'ta-shol-loo.' },
      { prompt: 'What is the ESV?', answer: 'Pull out some from the bundles.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-softly',
    title: 'In secret',
    aim: 'Hear בַלָּט as secrecy, where the English says softly.',
    practices: ['בַלָּט is secrecy', 'The English is softly'],
    reference: 'Ruth 3:7',
    book: 'Ruth',
    chapter: 3,
    noteTitle: 'Softly is secrecy',
    note: 'בַלָּט is secrecy. She came בַלָּט. The ESV says she came softly. BDB gives secrecy for the noun. The gloss in the lesson follows the ESV, softly, and the Hebrew word is still secret. Bet has no dagesh, so v. The dagesh is in the lamed.',
    steps: [
      {
        title: 'She came in secret',
        body: 'The manner is secrecy. The English hears it as softly.',
        lines: [
          { form: 'בַלָּט', sound: 'val-lat', gloss: 'softly', note: 'The Hebrew word is secrecy.', href: '/lexicon/H3909' },
        ],
      },
      {
        title: 'Bet is v',
        body: 'No dagesh in the bet. The doubled lamed is the dagesh you see.',
        lines: [
          { form: 'בַלָּט', sound: 'val-lat', gloss: 'softly, in secret', note: 'v, then a doubled l.', href: '/lexicon/H3909' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does בַלָּט mean under the ESV softly?', answer: 'Secrecy. She came in secret.' },
      { prompt: 'Why is the first sound v?', answer: 'Bet has no dagesh. val-lat.' },
      { prompt: 'What is the ESV?', answer: 'She came softly.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-wing',
    title: 'Your wing',
    aim: 'Hear כְנָפֶךָ as one wing, where the English says wings.',
    practices: ['כְנָפֶךָ is singular', 'The English is wings'],
    reference: 'Ruth 3:9',
    book: 'Ruth',
    chapter: 3,
    noteTitle: 'One wing',
    note: 'וּפָרַשְׂתָּ כְנָפֶךָ is spread your wing. The noun is singular. It is the edge of a garment as well as a wing. The ESV says spread your wings. Earlier Boaz had spoken of refuge under wings, a plural. Here she asks for one. Kaf and pe have no dagesh, so kh and f. Final kaf with qamats is kha.',
    steps: [
      {
        title: 'Spread your wing',
        body: 'The noun she uses is singular. The English is plural.',
        lines: [
          { form: 'כְנָפֶךָ', sound: 'khe-na-fe-kha', gloss: 'your wings', note: 'Singular: your wing, the edge.', href: '/lexicon/H3671' },
        ],
      },
      {
        title: 'The sounds',
        body: 'Shureq on the and is oo. Pe in the verb has no dagesh, so f. Sin is s.',
        lines: [
          { form: 'וּפָרַשְׂתָּ', sound: 'oo-fa-ras-ta', gloss: 'spread', note: 'And you shall spread.', href: '/lexicon/H6566' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is כְנָפֶךָ one wing or many?', answer: 'One. The ESV says wings.' },
      { prompt: 'How do you say כְנָפֶךָ?', answer: 'khe-na-fe-kha.' },
      { prompt: 'What is the ESV?', answer: 'Spread your wings over your servant.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-worthy-woman',
    title: 'A woman of strength',
    aim: 'Hear אֵשֶׁת חַיִל as strength, where the English says worthy.',
    practices: ['חַיִל is strength', 'The English is a worthy woman'],
    reference: 'Ruth 3:11',
    book: 'Ruth',
    chapter: 3,
    noteTitle: 'The same strength',
    note: 'אֵשֶׁת חַיִל is a woman of strength. אֵשֶׁת is the bound form, woman of. חַיִל is the strength already used of Boaz, where the ESV said a worthy man. Here the ESV says a worthy woman. The gate of his people knows her by that strength. אָתְּ is you.',
    steps: [
      {
        title: 'Woman of strength',
        body: 'The bound noun leans on strength. Worthy is the English for the pair.',
        lines: [
          { form: 'אֵשֶׁת חַיִל', sound: 'e-shet kha-yil', gloss: 'a worthy woman', note: 'חַיִל is strength.', href: '/lexicon/H2428' },
        ],
      },
      {
        title: 'You',
        body: 'אָתְּ is the subject. The strength is what she is.',
        lines: [
          { form: 'אָתְּ', sound: 'at', gloss: 'you', note: 'The reader’s form in this verse.', href: '/lexicon/H859' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does חַיִל add to worthy?', answer: 'Strength. A woman of strength.' },
      { prompt: 'Where did חַיִל already name Boaz?', answer: 'Ruth 2:1, a mighty man of strength. The ESV said a worthy man.' },
      { prompt: 'How do you say אֵשֶׁת חַיִל?', answer: 'e-shet kha-yil.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-so-and-so',
    title: 'Such a one',
    aim: 'Hear פְּלֹנִי אַלְמֹנִי as a withheld name, where the English says friend.',
    practices: ['פְּלֹנִי אַלְמֹנִי withholds the name', 'The English is friend'],
    reference: 'Ruth 4:1',
    book: 'Ruth',
    chapter: 4,
    noteTitle: 'No name',
    note: 'פְּלֹנִי אַלְמֹנִי is such a one, so-and-so. Boaz will not say the man’s name. The ESV says friend. Friend sounds warm. The Hebrew is a blank.',
    steps: [
      {
        title: 'So-and-so',
        body: 'The two words are the name he uses. They are not a name.',
        lines: [
          { form: 'פְּלֹנִי אַלְמֹנִי', sound: 'pe-lo-ni al-mo-ni', gloss: 'friend', note: 'Such a one. The name is withheld.', href: '/lexicon/H6423' },
        ],
      },
      {
        title: 'The second word',
        body: 'אַלְמֹנִי completes the blank. Shewa under the lamed is silent.',
        lines: [
          { form: 'אַלְמֹנִי', sound: 'al-mo-ni', gloss: 'so-and-so', note: 'With פְּלֹנִי.', href: '/lexicon/H492' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does פְּלֹנִי אַלְמֹנִי refuse to do?', answer: 'It refuses the man’s name. The ESV says friend.' },
      { prompt: 'How do you say the pair?', answer: 'pe-lo-ni al-mo-ni.' },
      { prompt: 'What is the ESV?', answer: 'Turn aside, friend.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-seven-sons',
    title: 'Better than seven sons',
    aim: 'Hear מִשִּׁבְעָה as from seven, the Hebrew than.',
    practices: ['מִן is than', 'שִׁבְעָה is seven'],
    reference: 'Ruth 4:15',
    book: 'Ruth',
    chapter: 4,
    noteTitle: 'From seven',
    note: 'טוֹבָה is good, better. מִשִּׁבְעָה בָּנִים is from seven sons. Hebrew says than by saying from. The ESV says she is more to you than seven sons. The nun of מִן is hidden in the dagesh of the shin. Bet has no dagesh, so v.',
    steps: [
      {
        title: 'Good, from seven sons',
        body: 'The comparison is a from. She is good from seven sons, that is, better than they are.',
        lines: [
          { form: 'טוֹבָה לָךְ מִשִּׁבְעָה בָּנִים', sound: 'to-va le-kha mi-shiv-a ba-nim', gloss: 'better than seven sons', note: 'מִן is than.', href: '/lexicon/H7651' },
        ],
      },
      {
        title: 'The nun is in the shin',
        body: 'מִן plus שִׁבְעָה becomes מִשִּׁבְעָה. The dagesh is the nun.',
        lines: [
          { form: 'מִשִּׁבְעָה', sound: 'mi-shiv-a', gloss: 'than seven', note: 'From seven.', href: '/lexicon/H7651' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does Hebrew say than seven?', answer: 'מִשִּׁבְעָה, from seven.' },
      { prompt: 'Where is the nun of מִן?', answer: 'In the dagesh of the shin.' },
      { prompt: 'What is the ESV?', answer: 'Better than seven sons.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-ruth-was-born',
    title: 'A son was born',
    aim: 'Hear יֻלַּד as pual, a son was born, with Naomi as the one to whom.',
    practices: ['יֻלַּד is pual', 'Naomi is not the one who bore'],
    reference: 'Ruth 4:17',
    book: 'Ruth',
    chapter: 4,
    noteTitle: 'Was born',
    note: 'יֻלַּד בֵּן לְנָעֳמִי is a son was born to Naomi. The pual is passive. The women are not saying Naomi bore him. The lamed is to. The ESV says a son has been born to Naomi. The qibbuts is u, and the dagesh is in the lamed.',
    steps: [
      {
        title: 'Was born to Naomi',
        body: 'The verb does not make Naomi the mother in the grammar. The son was born, and he is to her.',
        lines: [
          { form: 'יֻלַּד בֵּן', sound: 'yul-lad ben', gloss: 'a son has been born', note: 'Pual.', href: '/lexicon/H3205' },
        ],
      },
      {
        title: 'To Naomi',
        body: 'לְנָעֳמִי is to Naomi. Hateph qamats is o.',
        lines: [
          { form: 'לְנָעֳמִי', sound: 'le-na-o-mi', gloss: 'to Naomi', note: 'She is the one to whom.', href: '/lexicon/H5281' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is יֻלַּד?', answer: 'Pual. A son was born.' },
      { prompt: 'Did Naomi bear him, in this verb?', answer: 'No. The verb is passive. He was born to her.' },
      { prompt: 'How do you say יֻלַּד?', answer: 'yul-lad.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-before-my-face',
    title: 'Before my face',
    aim: 'Hear לְפָנָי as to my face, where the English says before me.',
    practices: ['פָּנִים is face', 'The English is before me'],
    reference: 'Jonah 1:2',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'To my face',
    note: 'עָלְתָה רָעָתָם is their evil has gone up. לְפָנָי is to my face. The ESV says their evil has come up before me. Before me is the face. Pe has no dagesh, so f. The shewa in עָלְתָה is vocal, so that qamats stays a: a-le-ta.',
    steps: [
      {
        title: 'Their evil has gone up',
        body: 'The evil has come up, and the place is a face.',
        lines: [
          { form: 'לְפָנָי', sound: 'le-fa-nai', gloss: 'before me', note: 'To my face.', href: '/lexicon/H6440' },
        ],
      },
      {
        title: 'Gone up',
        body: 'Ayin is often silent. Vocal shewa is a short e.',
        lines: [
          { form: 'עָלְתָה', sound: 'a-le-ta', gloss: 'has come up', note: 'Said of their evil.', href: '/lexicon/H5927' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does לְפָנָי add to before me?', answer: 'Face. To my face.' },
      { prompt: 'How do you say לְפָנָי?', answer: 'le-fa-nai. Pe is f.' },
      { prompt: 'What is the ESV?', answer: 'Their evil has come up before me.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-her-fare',
    title: 'Her fare',
    aim: 'Hear שְׂכָרָהּ as the ship’s fare, where the English says the fare.',
    practices: ['שְׂכָרָהּ is her fare', 'The ship is feminine'],
    reference: 'Jonah 1:3',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'The fare belongs to the ship',
    note: 'וַיִּתֵּן שְׂכָרָהּ is and he gave her fare. The suffix is her, and the ship אָנִיָּה is feminine. The ESV says he paid the fare. The fare is the ship’s. Sin is s. Kaf has no dagesh, so kh. The he has a mappiq, the mark of her.',
    steps: [
      {
        title: 'He gave her fare',
        body: 'The wage is hers. The English says the fare, with no her.',
        lines: [
          { form: 'שְׂכָרָהּ', sound: 'se-kha-rah', gloss: 'the fare', note: 'Her fare. The ship’s.', href: '/lexicon/H7939' },
        ],
      },
      {
        title: 'Sin and khaf',
        body: 'The dot on the left of shin is sin, s. Kaf without a dagesh is kh.',
        lines: [
          { form: 'שְׂכָרָהּ', sound: 'se-kha-rah', gloss: 'her wages', note: 'Sin, then kh.', href: '/lexicon/H7939' },
        ],
      },
    ],
    checks: [
      { prompt: 'Whose fare is שְׂכָרָהּ?', answer: 'The ship’s. Her fare. The ESV says the fare.' },
      { prompt: 'How do you say שְׂכָרָהּ?', answer: 'se-kha-rah.' },
      { prompt: 'Why kh and not k?', answer: 'Kaf has no dagesh.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-each-god',
    title: 'A man to his god',
    aim: 'Hear אִישׁ as the Hebrew way of saying each.',
    practices: ['אִישׁ is a man, and so each', 'אֱלֹהָיו is his god'],
    reference: 'Jonah 1:5',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Each is a man',
    note: 'וַיִּזְעֲקוּ אִישׁ אֶל אֱלֹהָיו is they cried out, a man to his god. Hebrew says each by saying a man. The ESV says each cried out to his god. אֱלֹהָיו is his god, the same word as God, with his ending.',
    steps: [
      {
        title: 'A man to his god',
        body: 'There is no separate word for each. A man does that work.',
        lines: [
          { form: 'אִישׁ אֶל אֱלֹהָיו', sound: 'ish el e-lo-hav', gloss: 'each to his god', note: 'A man to his god.', href: '/lexicon/H376' },
        ],
      },
      {
        title: 'His god',
        body: 'The ending is his. Hateph segol is a short e.',
        lines: [
          { form: 'אֱלֹהָיו', sound: 'e-lo-hav', gloss: 'his god', note: 'Same word as God.', href: '/lexicon/H430' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does this line say each?', answer: 'אִישׁ, a man. A man to his god.' },
      { prompt: 'What is אֱלֹהָיו?', answer: 'His god.' },
      { prompt: 'What is the ESV?', answer: 'Each cried out to his god.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-give-a-thought',
    title: 'Perhaps he will notice',
    aim: 'Hear יִתְעַשֵּׁת as a rare hithpael of noticing, where the English says give a thought.',
    practices: ['יִתְעַשֵּׁת is hithpael', 'The English is give a thought'],
    reference: 'Jonah 1:6',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'A rare notice',
    note: 'אוּלַי is perhaps. יִתְעַשֵּׁת is the hithpael of עשׁת. The catalog gloss gleam is another sense. The ESV is perhaps the god will give a thought to us, that we may not perish. BDB gives the hithpael as think upon. The tav after the prefix is the hithpael. Shureq in אוּלַי is oo.',
    steps: [
      {
        title: 'Perhaps he will notice',
        body: 'The captain’s hope is a noticing, not a general thought.',
        lines: [
          { form: 'יִתְעַשֵּׁת', sound: 'yit-a-shet', gloss: 'give a thought', note: 'Hithpael. Ayin is often silent.', href: '/lexicon/H6245' },
        ],
      },
      {
        title: 'Perhaps',
        body: 'אוּלַי opens the wish. The god is הָאֱלֹהִים, your god in the line before.',
        lines: [
          { form: 'אוּלַי', sound: 'oo-lai', gloss: 'perhaps', note: 'Shureq is oo.', href: '/lexicon/H194' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is יִתְעַשֵּׁת?', answer: 'Hithpael. Perhaps he will notice.' },
      { prompt: 'What does the ESV say?', answer: 'Perhaps the god will give a thought to us.' },
      { prompt: 'How do you say אוּלַי?', answer: 'oo-lai.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-a-hebrew',
    title: 'A Hebrew, I',
    aim: 'Hear עִבְרִי before אָנֹכִי, where the English starts with I.',
    practices: ['עִבְרִי stands first', 'The English starts with I'],
    reference: 'Jonah 1:9',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Hebrew first',
    note: 'עִבְרִי אָנֹכִי is a Hebrew, I. The predicate stands in front of the pronoun. The ESV says I am a Hebrew. Bet has no dagesh and the shewa is silent, so iv. Hireq-yod is ee.',
    steps: [
      {
        title: 'Hebrew, then I',
        body: 'Read the name of the people before the pronoun. The English opens with I.',
        lines: [
          { form: 'עִבְרִי אָנֹכִי', sound: 'iv-ree a-no-khee', gloss: 'I am a Hebrew', note: 'Hebrew stands first.', href: '/lexicon/H5680' },
        ],
      },
      {
        title: 'The pronoun follows',
        body: 'אָנֹכִי is I. It does not lead the clause.',
        lines: [
          { form: 'אָנֹכִי', sound: 'a-no-khee', gloss: 'I', note: 'After the predicate.', href: '/lexicon/H595' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word comes first, Hebrew or I?', answer: 'עִבְרִי. A Hebrew, I.' },
      { prompt: 'Where does the ESV put I?', answer: 'At the start: I am a Hebrew.' },
      { prompt: 'How do you say עִבְרִי?', answer: 'iv-ree.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-because-of-me',
    title: 'On account of me',
    aim: 'Hear בְשֶׁלִּי as on account of me, the cause of the storm.',
    practices: ['בְשֶׁלִּי is on account of me', 'The storm is the thing caused'],
    reference: 'Jonah 1:12',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'On my account',
    note: 'בְשֶׁלִּי is on account of me. Jonah knows the great storm is on his account. The ESV says it is because of me. Bet has no dagesh, so v. The shewa is vocal. Hireq-yod is ee. The reader tags this word H7945.',
    steps: [
      {
        title: 'On account of me',
        body: 'The cause is a suffix, me, on this little word.',
        lines: [
          { form: 'בְשֶׁלִּי', sound: 've-shel-lee', gloss: 'because of me', note: 'On account of me.', href: '/lexicon/H7945' },
        ],
      },
      {
        title: 'The storm',
        body: 'הַסַּעַר הַגָּדוֹל הַזֶּה is this great tempest. It sits on them because of him.',
        lines: [
          { form: 'הַסַּעַר', sound: 'ha-sa-ar', gloss: 'the tempest', note: 'The thing that is on his account.', href: '/lexicon/H5591' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does בְשֶׁלִּי name?', answer: 'On account of me. The cause of the storm.' },
      { prompt: 'How do you say it?', answer: 've-shel-lee.' },
      { prompt: 'What is the ESV?', answer: 'Because of me.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-they-dug',
    title: 'They dug',
    aim: 'Hear וַיַּחְתְּרוּ as they dug, where the English says rowed hard.',
    practices: ['חָתַר is to dig', 'The English is rowed hard'],
    reference: 'Jonah 1:13',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Digging the sea',
    note: 'וַיַּחְתְּרוּ is they dug. חָתַר is to dig. At sea the digging is rowing. The ESV says the men rowed hard to get back to dry land. BDB lists both dig and row. Chet is kh. The shewa under the tav is vocal. The ending is shureq, oo.',
    steps: [
      {
        title: 'They dug',
        body: 'The verb is dig. The English chooses the sea sense, rowed hard.',
        lines: [
          { form: 'וַיַּחְתְּרוּ', sound: 'va-yakh-te-roo', gloss: 'rowed hard', note: 'They dug.', href: '/lexicon/H2864' },
        ],
      },
      {
        title: 'Toward the dry land',
        body: 'The purpose is to return to the dry land. They could not.',
        lines: [
          { form: 'הַיַּבָּשָׁה', sound: 'ha-yab-ba-sha', gloss: 'dry land', note: 'Where they were rowing.', href: '/lexicon/H3004' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַיַּחְתְּרוּ say under rowed hard?', answer: 'They dug.' },
      { prompt: 'How do you say וַיַּחְתְּרוּ?', answer: 'va-yakh-te-roo.' },
      { prompt: 'What is the ESV?', answer: 'The men rowed hard.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-the-sea-stood',
    title: 'The sea stood',
    aim: 'Hear וַיַּעֲמֹד as the sea stood, where the English says ceased.',
    practices: ['עָמַד is stood', 'הַיָּם is the subject'],
    reference: 'Jonah 1:15',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Stood, not merely ceased',
    note: 'The men hurled Jonah. Then וַיַּעֲמֹד הַיָּם, the sea stood, from its raging. The subject is the sea, not the sailors. The ESV says the sea ceased from its raging. עָמַד is to stand. Pe in מִזַּעְפּוֹ has a dagesh, so p. Ayin is often silent.',
    steps: [
      {
        title: 'The sea stood',
        body: 'After the hurling, the next subject is the sea. It stood.',
        lines: [
          { form: 'וַיַּעֲמֹד הַיָּם', sound: 'va-ya-a-mod ha-yam', gloss: 'the sea ceased', note: 'The sea stood. Hateph patah is a.', href: '/lexicon/H5975' },
        ],
      },
      {
        title: 'From its raging',
        body: 'מִן is from. זַעַף is rage. The pe is p.',
        lines: [
          { form: 'מִזַּעְפּוֹ', sound: 'mi-za-po', gloss: 'from its raging', note: 'Pe has a dagesh, so p.', href: '/lexicon/H2197' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who stood?', answer: 'הַיָּם, the sea. The ESV says the sea ceased.' },
      { prompt: 'What does עָמַד add to ceased?', answer: 'It stood.' },
      { prompt: 'How do you say מִזַּעְפּוֹ?', answer: 'mi-za-po.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-sacrifice-and-vows',
    title: 'A sacrifice, and vows',
    aim: 'Hear the verb and the noun share a root, twice.',
    practices: ['זָבַח and זֶבַח are one root', 'נָדַר and נֵדֶר are one root'],
    reference: 'Jonah 1:16',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'The root is said again',
    note: 'וַיִּזְבְּחוּ זֶבַח is they sacrificed a sacrifice. וַיִּדְּרוּ נְדָרִים is they vowed vows. Each noun repeats its verb. The ESV says they offered a sacrifice to the LORD and made vows. Offered and made do not repeat the roots. Bet in זֶבַח has no dagesh, so v. Chet is kh.',
    steps: [
      {
        title: 'They sacrificed a sacrifice',
        body: 'The noun is the same root as the verb. The English says offered a sacrifice.',
        lines: [
          { form: 'וַיִּזְבְּחוּ זֶבַח', sound: 'va-yiz-be-khoo ze-vakh', gloss: 'offered a sacrifice', note: 'Verb and noun, one root.', href: '/lexicon/H2076' },
        ],
      },
      {
        title: 'They vowed vows',
        body: 'The second pair does the same. The noun is plural.',
        lines: [
          { form: 'וַיִּדְּרוּ נְדָרִים', sound: 'va-yid-de-roo ne-da-rim', gloss: 'made vows', note: 'They vowed vows.', href: '/lexicon/H5087' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does זֶבַח repeat?', answer: 'The root of וַיִּזְבְּחוּ. A sacrifice, after they sacrificed.' },
      { prompt: 'What does נְדָרִים repeat?', answer: 'The root of וַיִּדְּרוּ. Vows, after they vowed.' },
      { prompt: 'How do you say זֶבַח?', answer: 'ze-vakh.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-the-fish',
    title: 'The fish, feminine',
    aim: 'Hear הַדָּגָה as feminine, after the masculine דָּג.',
    practices: ['דָּג in 2:1 is masculine', 'הַדָּגָה in 2:2 is feminine'],
    reference: 'Jonah 2:2',
    book: 'Jonah',
    chapter: 2,
    noteTitle: 'She, the fish',
    note: 'Hebrew 2:1 appointed דָּג, a fish, masculine. Hebrew 2:2 prays from the inward parts of הַדָּגָה, the fish, feminine. The ESV says fish both times. Hebrew 2:2 is English 2:1. The English does not change gender.',
    steps: [
      {
        title: 'From the fish',
        body: 'The prayer comes from inside the feminine fish.',
        lines: [
          { form: 'הַדָּגָה', sound: 'ha-da-ga', gloss: 'the fish', note: 'Feminine. Hebrew 2:2.', href: '/lexicon/H1710' },
        ],
      },
      {
        title: 'The fish of the verse before',
        body: 'דָּג was masculine, the great fish that swallowed him. The next verse shifts.',
        lines: [
          { form: 'דָּג', sound: 'dag', gloss: 'a fish', note: 'Masculine. Hebrew 2:1.', href: '/lexicon/H1709' },
        ],
      },
    ],
    checks: [
      { prompt: 'What gender is הַדָּגָה?', answer: 'Feminine. The fish of Hebrew 2:1, דָּג, is masculine.' },
      { prompt: 'What does the ESV do with the two words?', answer: 'It says fish both times.' },
      { prompt: 'Which English verse is Hebrew 2:2?', answer: 'English 2:1.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-your-eyes',
    title: 'From before your eyes',
    aim: 'Hear עֵינֶיךָ as your eyes, where the English says your sight.',
    practices: ['עֵינֶיךָ is your eyes', 'The English is your sight'],
    reference: 'Jonah 2:5',
    book: 'Jonah',
    chapter: 2,
    noteTitle: 'Eyes, not sight',
    note: 'נִגְרַשְׁתִּי is I have been driven away. מִנֶּגֶד עֵינֶיךָ is from before your eyes. The ESV says I am driven away from your sight. Sight is a reading of eyes. Hebrew 2:5 is English 2:4. Ayin at the start of עֵינֶיךָ is often silent, and the word begins with the e.',
    steps: [
      {
        title: 'Driven from before your eyes',
        body: 'The place he is driven from is in front of eyes, not an abstract sight.',
        lines: [
          { form: 'מִנֶּגֶד עֵינֶיךָ', sound: 'mi-ne-ged e-ne-kha', gloss: 'from your sight', note: 'From before your eyes.', href: '/lexicon/H5869' },
        ],
      },
      {
        title: 'I have been driven away',
        body: 'The niphal is passive. He is the one driven.',
        lines: [
          { form: 'נִגְרַשְׁתִּי', sound: 'nig-rash-tee', gloss: 'I am driven away', note: 'Niphal.', href: '/lexicon/H1644' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does עֵינֶיךָ add to sight?', answer: 'Eyes. From before your eyes.' },
      { prompt: 'What is the ESV?', answer: 'I am driven away from your sight.' },
      { prompt: 'Which English verse is Hebrew 2:5?', answer: 'English 2:4.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-reed',
    title: 'A reed bound to my head',
    aim: 'Hear סוּף as reed, where the English says weeds.',
    practices: ['סוּף is reed', 'חָבוּשׁ is bound'],
    reference: 'Jonah 2:6',
    book: 'Jonah',
    chapter: 2,
    noteTitle: 'Reed',
    note: 'סוּף חָבוּשׁ לְרֹאשִׁי is a reed bound to my head. חָבוּשׁ is a passive participle, bound. The ESV says weeds were wrapped about my head. The catalog also glosses this word as the Red Sea, the sea of reeds. Here the ESV sense is weeds. BDB gives reed. Hebrew 2:6 is English 2:5. Shureq is oo. Bet has no dagesh, so v.',
    steps: [
      {
        title: 'A reed, bound',
        body: 'The noun is reed. The English says weeds. The participle is bound, not a finite they wrapped.',
        lines: [
          { form: 'סוּף חָבוּשׁ', sound: 'soof kha-voosh', gloss: 'weeds were wrapped', note: 'A reed, bound.', href: '/lexicon/H5488' },
        ],
      },
      {
        title: 'To my head',
        body: 'לְרֹאשִׁי is to my head. The binding is on him.',
        lines: [
          { form: 'חָבוּשׁ', sound: 'kha-voosh', gloss: 'wrapped, bound', note: 'Passive participle. Bet is v.', href: '/lexicon/H2280' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is סוּף in this verse?', answer: 'Reed. The ESV says weeds.' },
      { prompt: 'What is חָבוּשׁ?', answer: 'Bound. A participle.' },
      { prompt: 'How do you say סוּף חָבוּשׁ?', answer: 'soof kha-voosh.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-their-love',
    title: 'Their steadfast love, they forsake',
    aim: 'Hear חַסְדָּם before the verb, and no word for hope.',
    practices: ['חַסְדָּם stands first', 'The English adds hope'],
    reference: 'Jonah 2:9',
    book: 'Jonah',
    chapter: 2,
    noteTitle: 'No word for hope',
    note: 'חַסְדָּם יַעֲזֹבוּ is their steadfast love, they forsake. The object stands before the verb. The ESV says forsake their hope of steadfast love. There is no Hebrew word here for hope. Hebrew 2:9 is English 2:8. Chet is kh.',
    steps: [
      {
        title: 'The object first',
        body: 'Read their steadfast love, then the forsaking. The English folds hope into the phrase.',
        lines: [
          { form: 'חַסְדָּם יַעֲזֹבוּ', sound: 'khas-dam ya-a-zo-vu', gloss: 'forsake their hope of steadfast love', note: 'No word for hope. Object first.', href: '/lexicon/H2617' },
        ],
      },
      {
        title: 'They forsake',
        body: 'The verb is plural. The thing forsaken is their חֶסֶד.',
        lines: [
          { form: 'יַעֲזֹבוּ', sound: 'ya-a-zo-vu', gloss: 'they forsake', note: 'After the object.', href: '/lexicon/H5800' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word stands first, the love or the verb?', answer: 'חַסְדָּם. Their steadfast love, they forsake.' },
      { prompt: 'Where is the Hebrew for hope?', answer: 'It is not in the line. The ESV says hope of steadfast love.' },
      { prompt: 'Which English verse is Hebrew 2:9?', answer: 'English 2:8.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-great-to-god',
    title: 'Great to God',
    aim: 'Hear לֵאלֹהִים as to God, where the English says exceedingly.',
    practices: ['לֵאלֹהִים is to God', 'The English is exceedingly'],
    reference: 'Jonah 3:3',
    book: 'Jonah',
    chapter: 3,
    noteTitle: 'To God',
    note: 'עִיר גְּדוֹלָה לֵאלֹהִים is a city great to God. That is how the Hebrew says a greatness beyond ordinary measure. The ESV says an exceedingly great city. Exceedingly replaces to God. The reader’s form is לֵאלֹהִים. Tsere is e.',
    steps: [
      {
        title: 'A great city to God',
        body: 'Great, then to God. The English uses one adverb.',
        lines: [
          { form: 'עִיר גְּדוֹלָה לֵאלֹהִים', sound: 'ir ge-do-la le-lo-heem', gloss: 'an exceedingly great city', note: 'Great to God.', href: '/lexicon/H430' },
        ],
      },
      {
        title: 'The lamed is to',
        body: 'לֵ is to. אֱלֹהִים is God. The reader writes them as one form, לֵאלֹהִים.',
        lines: [
          { form: 'לֵאלֹהִים', sound: 'le-lo-heem', gloss: 'to God, exceedingly', note: 'The ESV is exceedingly.', href: '/lexicon/H430' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does לֵאלֹהִים say that exceedingly does not?', answer: 'To God. A city great to God.' },
      { prompt: 'How do you say לֵאלֹהִים?', answer: 'le-lo-heem.' },
      { prompt: 'What is the ESV?', answer: 'An exceedingly great city.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-a-great-evil',
    title: 'It was evil, a great evil',
    aim: 'Hear the root רעע twice, where the English says displeased exceedingly.',
    practices: ['וַיֵּרַע and רָעָה are one root', 'The English is displeased'],
    reference: 'Jonah 4:1',
    book: 'Jonah',
    chapter: 4,
    noteTitle: 'Evil, said twice',
    note: 'וַיֵּרַע אֶל יוֹנָה רָעָה גְדוֹלָה is it was evil to Jonah, a great evil. The verb and the noun are one root. The ESV says it displeased Jonah exceedingly. Displeased and exceedingly let go of evil. Then וַיִּחַר, he burned, he was angry.',
    steps: [
      {
        title: 'Evil to Jonah, a great evil',
        body: 'The root comes as a verb, then again as a noun.',
        lines: [
          { form: 'וַיֵּרַע אֶל יוֹנָה רָעָה', sound: 'va-ye-ra el yo-na ra-a', gloss: 'it displeased Jonah exceedingly', note: 'It was evil, an evil.', href: '/lexicon/H7489' },
        ],
      },
      {
        title: 'The noun',
        body: 'רָעָה is an evil, and גְדוֹלָה is great. The English says exceedingly.',
        lines: [
          { form: 'רָעָה גְדוֹלָה', sound: 'ra-a ge-do-la', gloss: 'exceedingly', note: 'A great evil.', href: '/lexicon/H7451' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which two words share the root?', answer: 'וַיֵּרַע and רָעָה. It was evil, a great evil.' },
      { prompt: 'What is the ESV?', answer: 'It displeased Jonah exceedingly.' },
      { prompt: 'How do you say וַיֵּרַע?', answer: 'va-ye-ra.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-slow-to-anger',
    title: 'Long of anger',
    aim: 'Hear אֶרֶךְ אַפַּיִם as long of anger, where the English says slow to anger.',
    practices: ['אֶרֶךְ is long', 'אַפַּיִם is anger'],
    reference: 'Jonah 4:2',
    book: 'Jonah',
    chapter: 4,
    noteTitle: 'Long, not slow',
    note: 'אַתָּה אֵל חַנּוּן וְרַחוּם, you are a God gracious and merciful. Then אֶרֶךְ אַפַּיִם, long of anger, and וְרַב חֶסֶד, abundant in steadfast love. The ESV says slow to anger and abounding in steadfast love. Slow is an interpretation of long. אַף is anger. The pe has a dagesh, so p. Final kaf is kh.',
    steps: [
      {
        title: 'Long of anger',
        body: 'The phrase is a construct: long of, then anger. The English says slow to anger.',
        lines: [
          { form: 'אֶרֶךְ אַפַּיִם', sound: 'e-rekh ap-pa-yim', gloss: 'slow to anger', note: 'Long of anger.', href: '/lexicon/H750' },
        ],
      },
      {
        title: 'Anger',
        body: 'אַפַּיִם is the dual of אַף, anger. BDB lists the phrase as slow to anger, and the noun as anger.',
        lines: [
          { form: 'אַפַּיִם', sound: 'ap-pa-yim', gloss: 'anger', note: 'Pe is p.', href: '/lexicon/H639' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֶרֶךְ add to slow?', answer: 'Long. Long of anger.' },
      { prompt: 'What is אַפַּיִם?', answer: 'Anger. The ESV says anger in slow to anger.' },
      { prompt: 'How do you say אֶרֶךְ אַפַּיִם?', answer: 'e-rekh ap-pa-yim.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-son-of-a-night',
    title: 'A son of a night',
    aim: 'Hear שֶׁבִּן לַיְלָה as son of a night, where the English says in a night.',
    practices: ['בֵּן is son', 'The English is in a night'],
    reference: 'Jonah 4:10',
    book: 'Jonah',
    chapter: 4,
    noteTitle: 'Son of a night',
    note: 'The plant שֶׁבִּן לַיְלָה הָיָה, was a son of a night, וּבִן לַיְלָה אָבָד, and a son of a night it perished. The ESV says which came into being in a night and perished in a night. Son of a night is how the Hebrew says that brief span. Bet has a dagesh, so b. Say a-do-nai for the one who speaks.',
    steps: [
      {
        title: 'Son of a night',
        body: 'The plant’s life is kinship with a night, not only a date.',
        lines: [
          { form: 'שֶׁבִּן לַיְלָה', sound: 'she-bin lay-la', gloss: 'in a night', note: 'A son of a night.', href: '/lexicon/H1121' },
        ],
      },
      {
        title: 'It perished the same way',
        body: 'The line says son of a night again for the perishing.',
        lines: [
          { form: 'וּבִן לַיְלָה', sound: 'u-vin lay-la', gloss: 'in a night', note: 'And a son of a night.', href: '/lexicon/H1121' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does שֶׁבִּן לַיְלָה add to in a night?', answer: 'Son. A son of a night.' },
      { prompt: 'How do you say שֶׁבִּן?', answer: 'she-bin. Bet is b.' },
      { prompt: 'What is the ESV?', answer: 'In a night it came into being, and in a night it perished.' },
    ],
  }),
  exegesisLesson({
    slug: 'exe-jon-right-and-left',
    title: 'Between his right and his left',
    aim: 'Hear בֵּין as between, where the English says from.',
    practices: ['בֵּין is between', 'The English is from their left'],
    reference: 'Jonah 4:11',
    book: 'Jonah',
    chapter: 4,
    noteTitle: 'Between',
    note: 'לֹא יָדַע בֵּין יְמִינוֹ לִשְׂמֹאלוֹ is he does not know between his right and his left. The ESV says who do not know their right hand from their left. Between is the Hebrew. The suffix is his, singular, said of the people as a man. Sin is s. Hireq-yod in יְמִינוֹ is ee.',
    steps: [
      {
        title: 'Between right and left',
        body: 'The not-knowing is a between. The English says from.',
        lines: [
          { form: 'בֵּין יְמִינוֹ לִשְׂמֹאלוֹ', sound: 'beyn ye-mee-no lis-mo-lo', gloss: 'their right hand from their left', note: 'Between his right and his left.', href: '/lexicon/H3225' },
        ],
      },
      {
        title: 'His left',
        body: 'Sin is s. Shewa after the short hireq is silent. Aleph is silent. Holem is o.',
        lines: [
          { form: 'לִשְׂמֹאלוֹ', sound: 'lis-mo-lo', gloss: 'his left', note: 'Sin is s.', href: '/lexicon/H8040' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does בֵּין add to from?', answer: 'Between. Between his right and his left.' },
      { prompt: 'Whose hand is the suffix?', answer: 'His. Singular.' },
      { prompt: 'How do you say לִשְׂמֹאלוֹ?', answer: 'lis-mo-lo.' },
    ],
  }),
]
