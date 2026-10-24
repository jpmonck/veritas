import type { CourseLesson, LessonCheck, LessonStep } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

function corpusLesson(spec: {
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
    stageId: 'corpus',
    notes: [{ title: spec.noteTitle, body: spec.note }],
    steps: spec.steps,
    checks: spec.checks,
  }
}

export const hebrewCorpusLessons: CourseLesson[] = [
  corpusLesson({
    slug: 'cor-way-threshold',
    title: 'Where וַיְהִי sits',
    aim: 'See one story form open Jonah and Ruth, and close a day in Genesis.',
    practices: ['וַיְהִי opens Jonah 1 and Jonah 3', 'וַיְהִי opens Ruth', 'וַיְהִי עֶרֶב וַיְהִי בֹקֶר closes a day'],
    reference: 'Jonah 1:1',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'One form, three seats',
    note: 'וַיְהִי is and it was. Harper calls this the waw-consecutive. Jonah 1:1 and Ruth 1:1 both begin with it. Jonah 3:1 begins with it again when the word comes a second time. Genesis 1 does not open on it. There the same form stands in a pair, evening and morning, at the close of a day.',
    steps: [
      {
        title: 'The two books open on it',
        body: 'Jonah and Ruth start the narrative with the same story form. Jonah 3 uses it again for the second sending. Say va-ye-hi. The dalet of דְּבַר has a dagesh. The dalet of דְבַר in Jonah 3:1 does not. Dalet stays d either way.',
        lines: [
          { form: 'וַיְהִי', sound: 'va-ye-hi', gloss: 'and it was', note: 'Jonah 1:1, Ruth 1:1, and Jonah 3:1.', href: '/lexicon/H1961' },
          { form: 'דְּבַר יְהוָה', sound: 'de-var a-do-nai', gloss: 'the word of the LORD', note: 'Jonah 1:1. Say a-do-nai.', href: '/lexicon/H1697' },
          { form: 'דְבַר יְהוָה אֶל יוֹנָה שֵׁנִית', sound: 'de-var a-do-nai el yo-na she-nit', gloss: 'the word of the LORD to Jonah a second time', note: 'Jonah 3:1. No dagesh in the dalet.', href: '/lexicon/H1697' },
        ],
      },
      {
        title: 'Genesis pairs it at day’s end',
        body: 'Genesis 1:5 and 1:8 do not use וַיְהִי to open the chapter. They close the day: and it was evening, and it was morning.',
        lines: [
          { form: 'וַיְהִי עֶרֶב וַיְהִי בֹקֶר', sound: 'va-ye-hi e-rev va-ye-hi bo-ker', gloss: 'and it was evening, and it was morning', note: 'Genesis 1:5 and 1:8.', href: '/lexicon/H1961' },
          { form: 'יוֹם אֶחָד', sound: 'yom e-khad', gloss: 'day one', note: 'Genesis 1:5, after the pair.' },
          { form: 'יוֹם שֵׁנִי', sound: 'yom she-ni', gloss: 'a second day', note: 'Genesis 1:8, after the same pair.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which books open with וַיְהִי?', answer: 'Jonah and Ruth. Jonah 3:1 opens with it again.' },
      { prompt: 'Where does Genesis 1 put the same form?', answer: 'At the close of a day: וַיְהִי עֶרֶב וַיְהִי בֹקֶר.' },
      { prompt: 'How do you say וַיְהִי and יְהוָה?', answer: 'va-ye-hi. a-do-nai.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-way-who-speaks',
    title: 'The story form of said',
    aim: 'Hear the story-vav on אמר change for he, they, and she.',
    practices: ['וַיֹּאמֶר is he said', 'וַיֹּאמְרוּ is they said', 'וַתֹּאמֶר is she said'],
    reference: 'Jonah 4:4',
    book: 'Jonah',
    chapter: 4,
    noteTitle: 'The prefix marks the speaker',
    note: 'The story form of אמר keeps patah under the vav. The next letter tells who speaks. Yod is he. Yod with the plural ending is they. Tav is she. Jonah 4:4 is the LORD. Ruth 2:4 is the reapers. Ruth 1:8 is Naomi. Genesis 1 never needs the she-form or the they-form. Gesenius–Kautzsch–Cowley treat that prefixed vav as the narrative tense.',
    steps: [
      {
        title: 'He, and they',
        body: 'Jonah 4:4 is one speaker, so the form is singular. Ruth 2:4 answers in the plural. The holem is o. The plural ending is u.',
        lines: [
          { form: 'וַיֹּאמֶר יְהוָה', sound: 'va-yo-mer a-do-nai', gloss: 'and the LORD said', note: 'Jonah 4:4. Say a-do-nai.', href: '/lexicon/H559' },
          { form: 'וַיֹּאמֶר לַקּוֹצְרִים', sound: 'va-yo-mer la-ko-tse-rim', gloss: 'and he said to the reapers', note: 'Ruth 2:4.', href: '/lexicon/H559' },
          { form: 'וַיֹּאמְרוּ', sound: 'va-yo-me-ru', gloss: 'and they said', note: 'The reapers answer. Plural ending.', href: '/lexicon/H559' },
        ],
      },
      {
        title: 'She',
        body: 'Naomi’s speeches take tav, not yod. Ruth 1:8 is the first of them. The holem is still o.',
        lines: [
          { form: 'וַתֹּאמֶר נָעֳמִי', sound: 'va-to-mer na-o-mi', gloss: 'and Naomi said', note: 'Ruth 1:8. Tav for she.', href: '/lexicon/H559' },
        ],
      },
    ],
    checks: [
      { prompt: 'What changes between וַיֹּאמֶר and וַתֹּאמֶר?', answer: 'The prefix. Yod is he. Tav is she.' },
      { prompt: 'Who answers with וַיֹּאמְרוּ in Ruth 2:4?', answer: 'The reapers. The ending is plural.' },
      { prompt: 'How do you say וַיֹּאמֶר יְהוָה?', answer: 'va-yo-mer a-do-nai.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-way-went-down',
    title: 'Went down, he and she',
    aim: 'Follow ירד in the story form, masculine in Jonah and feminine in Ruth.',
    practices: ['Jonah 1:3 וַיֵּרֶד twice', 'Ruth 3:6 וַתֵּרֶד', 'Genesis 1 has no ירד'],
    reference: 'Jonah 1:3',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'The same verb, two prefixes',
    note: 'Going down in the narrative is a story-vav. Jonah 1:3 uses וַיֵּרֶד twice: the yod is he. Ruth 3:6 uses וַתֵּרֶד: the tav is she, at the threshing floor. Genesis 1 has no form of this verb. BDB lists ירד as go down.',
    steps: [
      {
        title: 'He went down',
        body: 'Both verbs in Jonah 1:3 are the same story form. Joppa is the first destination. Tsere is e. The resh has segol, e.',
        lines: [
          { form: 'וַיֵּרֶד יָפוֹ', sound: 'va-ye-red ya-fo', gloss: 'and he went down to Joppa', note: 'Jonah 1:3, the first descent.', href: '/lexicon/H3381' },
          { form: 'וַיֵּרֶד', sound: 'va-ye-red', gloss: 'and he went down', note: 'The same form again later in Jonah 1:3.', href: '/lexicon/H3381' },
        ],
      },
      {
        title: 'She went down',
        body: 'Ruth 3:6 changes only the prefix. The threshing floor is הַגֹּרֶן. Holem is o.',
        lines: [
          { form: 'וַתֵּרֶד הַגֹּרֶן', sound: 'va-te-red ha-go-ren', gloss: 'and she went down to the threshing floor', note: 'Ruth 3:6.', href: '/lexicon/H3381' },
        ],
      },
    ],
    checks: [
      { prompt: 'How many times does Jonah 1:3 use וַיֵּרֶד?', answer: 'Twice.' },
      { prompt: 'What is the feminine story form in Ruth 3:6?', answer: 'וַתֵּרֶד. She went down to the threshing floor.' },
      { prompt: 'Does Genesis 1 use this verb?', answer: 'No.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-way-she',
    title: 'The tav of a feminine actor',
    aim: 'Find the feminine story-vav on the earth in Genesis and on the women in Ruth.',
    practices: ['Genesis 1:12 וַתּוֹצֵא הָאָרֶץ', 'Ruth 1:6 וַתָּקָם and וַתָּשָׁב', 'Ruth 4:13 וַתֵּלֶד'],
    reference: 'Ruth 1:6',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'Tav, not yod',
    note: 'When the actor is feminine, the story prefix is tav. Genesis 1:12 is the earth, and she brings forth. Ruth 1:6 is Naomi: she arose, and she returned. Ruth 4:13 is Ruth: she bore a son. Jonah’s narrative verbs stay on yod. The actors there are men, the fish, and the LORD. Gesenius–Kautzsch–Cowley mark this tav as the feminine of the narrative form.',
    steps: [
      {
        title: 'The earth, then Naomi',
        body: 'Read the prefix before the verb. Holem-vav is o in וַתּוֹצֵא. Qamats is a in וַתָּקָם and וַתָּשָׁב. Bet in וַתָּשָׁב has no dagesh, so v.',
        lines: [
          { form: 'וַתּוֹצֵא הָאָרֶץ', sound: 'va-to-tse ha-a-rets', gloss: 'and the earth brought forth', note: 'Genesis 1:12.', href: '/lexicon/H3318' },
          { form: 'וַתָּקָם הִיא', sound: 'va-ta-kom hi', gloss: 'and she arose', note: 'Ruth 1:6.', href: '/lexicon/H6965' },
          { form: 'וַתָּשָׁב', sound: 'va-ta-shav', gloss: 'and she returned', note: 'Ruth 1:6, the next story verb.', href: '/lexicon/H7725' },
        ],
      },
      {
        title: 'She bore',
        body: 'Ruth 4:13 ends the story of the women with another tav. Tsere and segol are e.',
        lines: [
          { form: 'וַתֵּלֶד בֵּן', sound: 'va-te-led ben', gloss: 'and she bore a son', note: 'Ruth 4:13.', href: '/lexicon/H3205' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do וַתּוֹצֵא, וַתָּקָם, and וַתֵּלֶד share?', answer: 'The feminine story prefix, tav.' },
      { prompt: 'Who is the actor in Genesis 1:12?', answer: 'The earth. הָאָרֶץ.' },
      { prompt: 'How do you say וַתָּשָׁב?', answer: 'va-ta-shav. Bet is v.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-way-they',
    title: 'A group takes וּ',
    aim: 'See the plural ending on story verbs for sailors, Nineveh, and Elimelech’s house.',
    practices: ['וַיִּירְאוּ in Jonah 1:5 and 1:16', 'וַיִּקְרְאוּ and וַיִּלְבְּשׁוּ in Jonah 3:5', 'וַיָּבֹאוּ and וַיִּהְיוּ in Ruth 1:2'],
    reference: 'Jonah 1:16',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'The ending is the group',
    note: 'A story-vav with the ending וּ is they. Sailors fear in Jonah 1:5 and again in 1:16. Nineveh calls a fast and puts on sackcloth in Jonah 3:5. Elimelech’s house comes and stays in Ruth 1:2. Genesis 1 does not use this plural story ending. One actor does the acts. Harper’s waw-consecutive takes this plural ending when the subject is a group.',
    steps: [
      {
        title: 'Sailors, then Nineveh',
        body: 'The ending וּ is u. Sin in שַׂקִּים is s. Bet in וַיִּלְבְּשׁוּ has a dagesh, so b. The shewa under the lamed is silent.',
        lines: [
          { form: 'וַיִּירְאוּ', sound: 'va-yi-re-u', gloss: 'and they feared', note: 'Jonah 1:5, and again in 1:16.', href: '/lexicon/H3372' },
          { form: 'וַיִּירְאוּ הָאֲנָשִׁים', sound: 'va-yi-re-u ha-a-na-shim', gloss: 'and the men feared', note: 'Jonah 1:16.', href: '/lexicon/H3372' },
          { form: 'וַיִּקְרְאוּ צוֹם', sound: 'va-yik-re-u tsom', gloss: 'and they called a fast', note: 'Jonah 3:5.', href: '/lexicon/H7121' },
          { form: 'וַיִּלְבְּשׁוּ שַׂקִּים', sound: 'va-yil-be-shu sak-kim', gloss: 'and they put on sackcloth', note: 'Jonah 3:5. Sin is s. Bet is b.', href: '/lexicon/H3847' },
        ],
      },
      {
        title: 'They came and they stayed',
        body: 'Ruth 1:2 uses two plural story verbs for the family. Holem is o. The shewa under the he of וַיִּהְיוּ is silent.',
        lines: [
          { form: 'וַיָּבֹאוּ', sound: 'va-ya-vo-u', gloss: 'and they came', note: 'Ruth 1:2.', href: '/lexicon/H935' },
          { form: 'וַיִּהְיוּ', sound: 'va-yih-yu', gloss: 'and they were', note: 'Ruth 1:2, they stayed there.', href: '/lexicon/H1961' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending marks they on these story verbs?', answer: 'וּ. The sound is u.' },
      { prompt: 'Where do sailors fear with וַיִּירְאוּ?', answer: 'Jonah 1:5 and Jonah 1:16.' },
      { prompt: 'Why does Genesis 1 lack this plural story ending?', answer: 'The acts belong to one actor, not a group.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-way-appointed',
    title: 'The same verb, four times',
    aim: 'Follow וַיְמַן through fish, plant, worm, and east wind, and watch the subject word change.',
    practices: ['Hebrew 2:1 is the fish', '4:6 adds אֱלֹהִים', '4:7 and 4:8 drop the name'],
    reference: 'Jonah 2:1 (MT; English 1:17)',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Four lines, one story form',
    note: 'Hebrew 2:1 is the fish. In the English of the ESV it is Jonah 1:17, so the reader link opens Jonah 1. The story form וַיְמַן returns in Jonah 4:6, 4:7, and 4:8. The verb does not change. The word in the subject slot does: the name, then the name and God, then the God, then God. The thing appointed changes with it: fish, plant, worm, east wind. Genesis 1 and Ruth never use this verb. BDB gives count and appoint for מנה. In these four lines the sense is appointed.',
    steps: [
      {
        title: 'The name, then the name and God',
        body: 'Say a-do-nai. The plant is קִיקָיוֹן. Hireq-yod in the course reading of this word is ki-ka-yon.',
        lines: [
          { form: 'וַיְמַן יְהוָה דָּג', sound: 'va-ye-man a-do-nai dag', gloss: 'the LORD appointed a fish', note: 'Hebrew 2:1.', href: '/lexicon/H4487' },
          { form: 'וַיְמַן יְהוָה אֱלֹהִים קִיקָיוֹן', sound: 'va-ye-man a-do-nai e-lo-heem ki-ka-yon', gloss: 'the LORD God appointed a plant', note: 'Jonah 4:6.', href: '/lexicon/H4487' },
        ],
      },
      {
        title: 'God without the name',
        body: 'The last two lines keep וַיְמַן and change the subject. הָאֱלֹהִים is the God. אֱלֹהִים is God. קָדִים is east. Chet is not in these words. Qamats in קָדִים is a, and the hireq-yod is ee.',
        lines: [
          { form: 'וַיְמַן הָאֱלֹהִים תּוֹלַעַת', sound: 'va-ye-man ha-e-lo-heem to-la-at', gloss: 'God appointed a worm', note: 'Jonah 4:7. Ayin is silent.', href: '/lexicon/H4487' },
          { form: 'וַיְמַן אֱלֹהִים רוּחַ קָדִים', sound: 'va-ye-man e-lo-heem ru-akh ka-deem', gloss: 'God appointed an east wind', note: 'Jonah 4:8.', href: '/lexicon/H4487' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verse is the fish?', answer: 'Hebrew Jonah 2:1. וַיְמַן יְהוָה דָּג.' },
      { prompt: 'What stays the same in all four lines?', answer: 'The story form וַיְמַן.' },
      { prompt: 'What happens to the name after Jonah 4:6?', answer: '4:7 and 4:8 use God, not יְהוָה.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-way-chain',
    title: 'Story verbs in a row',
    aim: 'See a verse carry several story-vavs, with no other and between them.',
    practices: ['Five story verbs in Jonah 1:3', 'Three in a row in Ruth 2:3', 'The evening-morning pair in Genesis'],
    reference: 'Jonah 1:3',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'The vav on the verb is the link',
    note: 'These narratives join acts by putting the story-vav on each verb. Jonah 1:3 holds five: he rose, he went down, he found, he gave, he went down. Ruth 2:3 opens with three feminine ones in a row: she went, she came, she gleaned. Genesis 1:5 joins evening to morning the same way, twice וַיְהִי. Harper calls the series the waw-consecutive.',
    steps: [
      {
        title: 'Jonah’s flight',
        body: 'Other words sit between some of these verbs. Each act is still a story-vav. The second וַיֵּרֶד is the same form as the first.',
        lines: [
          { form: 'וַיָּקָם', sound: 'va-ya-kom', gloss: 'and he rose', note: 'Jonah 1:3.', href: '/lexicon/H6965' },
          { form: 'וַיֵּרֶד יָפוֹ', sound: 'va-ye-red ya-fo', gloss: 'and he went down to Joppa', note: 'Then וַיִּמְצָא, וַיִּתֵּן, and וַיֵּרֶד again.', href: '/lexicon/H3381' },
          { form: 'וַיִּמְצָא', sound: 'va-yim-tsa', gloss: 'and he found', note: 'Jonah 1:3.', href: '/lexicon/H4672' },
          { form: 'וַיִּתֵּן', sound: 'va-yit-ten', gloss: 'and he gave', note: 'Jonah 1:3, before the second descent.', href: '/lexicon/H5414' },
        ],
      },
      {
        title: 'Ruth’s morning, and a day in Genesis',
        body: 'Ruth 2:3 stacks three tav forms with nothing between them. Genesis stacks two וַיְהִי forms around evening and morning.',
        lines: [
          { form: 'וַתֵּלֶךְ וַתָּבוֹא וַתְּלַקֵּט', sound: 'va-te-lekh va-ta-vo va-te-la-ket', gloss: 'and she went, and she came, and she gleaned', note: 'Ruth 2:3. Final kaf is kh.' },
          { form: 'וַיְהִי עֶרֶב וַיְהִי בֹקֶר', sound: 'va-ye-hi e-rev va-ye-hi bo-ker', gloss: 'and it was evening, and it was morning', note: 'Genesis 1:5.', href: '/lexicon/H1961' },
        ],
      },
    ],
    checks: [
      { prompt: 'How many story verbs does Jonah 1:3 hold?', answer: 'Five: וַיָּקָם, וַיֵּרֶד, וַיִּמְצָא, וַיִּתֵּן, and וַיֵּרֶד.' },
      { prompt: 'What are the three verbs at the start of Ruth 2:3?', answer: 'וַתֵּלֶךְ וַתָּבוֹא וַתְּלַקֵּט. She went, she came, she gleaned.' },
      { prompt: 'What links evening to morning in Genesis 1:5?', answer: 'A second וַיְהִי. The vav is on the verb.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-con-house',
    title: 'House of, across Ruth',
    aim: 'Follow the bound noun בֵּית through Bethlehem, a mother, a husband, Israel, and Perez.',
    practices: ['Bethlehem is H1035', 'Other house-of phrases are H1004', 'לָחֶם and לֶחֶם both occur'],
    reference: 'Ruth 1:1',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'The bound noun leans',
    note: 'בֵּית is house of. It does not stand alone in these lines. It leans on bread in the place name, on her mother, on her husband, on Israel, and on Perez. The reader files Bethlehem, both words, under H1035. The other chains are the noun house, H1004. Genesis 1 and Jonah have no בֵּית chain. Davidson calls the leaning noun the bound form. One arrival in Ruth 1:19 spells לָחֶם with qamats. The other Bethlehem lines spell לֶחֶם with segol.',
    steps: [
      {
        title: 'Bethlehem, two spellings',
        body: 'Bet in בֵּית and מִבֵּית has a dagesh, so b. Say a for qamats in לָחֶם and e for segol in לֶחֶם. Chet is kh. The link for these lines is the place, H1035.',
        lines: [
          { form: 'מִבֵּית לֶחֶם יְהוּדָה', sound: 'mi-bet le-khem ye-hu-da', gloss: 'from Bethlehem of Judah', note: 'Ruth 1:1 and 1:2.', href: '/lexicon/H1035' },
          { form: 'בֵּית לָחֶם', sound: 'bet la-khem', gloss: 'Bethlehem', note: 'Ruth 1:19, qamats.', href: '/lexicon/H1035' },
          { form: 'בֵּית לֶחֶם', sound: 'bet le-khem', gloss: 'Bethlehem', note: 'Ruth 1:19 again, and 1:22. Segol.', href: '/lexicon/H1035' },
        ],
      },
      {
        title: 'House of a person, and of a people',
        body: 'These are H1004. Bet without a dagesh is v, in לְבֵית and כְּבֵית. בֵּית before Israel has the dagesh, so b.',
        lines: [
          { form: 'לְבֵית אִמָּהּ', sound: 'le-vet im-mah', gloss: 'to her mother’s house', note: 'Ruth 1:8.', href: '/lexicon/H1004' },
          { form: 'בֵּית אִישָׁהּ', sound: 'bet i-shah', gloss: 'her husband’s house', note: 'Ruth 1:9.', href: '/lexicon/H1004' },
          { form: 'בֵּית יִשְׂרָאֵל', sound: 'bet yis-ra-el', gloss: 'the house of Israel', note: 'Ruth 4:11.', href: '/lexicon/H1004' },
          { form: 'כְּבֵית פֶּרֶץ', sound: 'ke-vet pe-rets', gloss: 'like the house of Perez', note: 'Ruth 4:12.', href: '/lexicon/H1004' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which H-number is Bethlehem?', answer: 'H1035, both words. The other house-of lines are H1004.' },
      { prompt: 'Where does Ruth spell the second word לָחֶם?', answer: 'Ruth 1:19, beside a בֵּית לֶחֶם with segol.' },
      { prompt: 'When is bet v in these chains?', answer: 'When it has no dagesh: לְבֵית and כְּבֵית, le-vet and ke-vet.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-con-god-of',
    title: 'God free, and God of',
    aim: 'Compare אֱלֹהִים standing free in Genesis with אֱלֹהֵי leaning on a realm.',
    practices: ['Genesis 1 uses the free form', 'Jonah 1:9 God of the heavens', 'Ruth 2:12 God of Israel'],
    reference: 'Jonah 1:9',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'The bound form is אֱלֹהֵי',
    note: 'In Genesis 1 the word for God is אֱלֹהִים, and it does not lean on a following noun. Jonah 1:9 and Ruth 2:12 use the bound form אֱלֹהֵי, God of, leaning on the heavens and on Israel. The name stands in front of both chains. Say a-do-nai. Genesis 1:2 has a different chain, וְרוּחַ אֱלֹהִים, and there God is the free word at the end. Davidson calls אֱלֹהֵי the bound form.',
    steps: [
      {
        title: 'Free in Genesis',
        body: 'The opening word for God has no noun after it to lean on. In verse 2 the spirit leans, and God is free.',
        lines: [
          { form: 'אֱלֹהִים', sound: 'e-lo-heem', gloss: 'God', note: 'Genesis 1:1. Free.', href: '/lexicon/H430' },
          { form: 'וְרוּחַ אֱלֹהִים', sound: 've-ru-akh e-lo-heem', gloss: 'and the Spirit of God', note: 'Genesis 1:2. God is the free word.', href: '/lexicon/H430' },
        ],
      },
      {
        title: 'Bound in Jonah and Ruth',
        body: 'Tsere-yod on אֱלֹהֵי is ey. The free noun is the realm. Hateph segol is e.',
        lines: [
          { form: 'יְהוָה אֱלֹהֵי הַשָּׁמַיִם', sound: 'a-do-nai e-lo-hey ha-sha-ma-yim', gloss: 'the LORD, God of the heavens', note: 'Jonah 1:9.', href: '/lexicon/H430' },
          { form: 'יְהוָה אֱלֹהֵי יִשְׂרָאֵל', sound: 'a-do-nai e-lo-hey yis-ra-el', gloss: 'the LORD, God of Israel', note: 'Ruth 2:12.', href: '/lexicon/H430' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the bound form of God in Jonah 1:9 and Ruth 2:12?', answer: 'אֱלֹהֵי. God of the heavens, and God of Israel.' },
      { prompt: 'How does Genesis 1:1 write God?', answer: 'אֱלֹהִים, the free form, with no noun after it.' },
      { prompt: 'How do you say יְהוָה אֱלֹהֵי הַשָּׁמַיִם?', answer: 'a-do-nai e-lo-hey ha-sha-ma-yim.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-con-face',
    title: 'Face of, and the free noun',
    aim: 'Watch פְּנֵי lean on waters, the expanse, the earth, and the name.',
    practices: ['פְּנֵי הַמָּיִם', 'פְּנֵי רְקִיעַ הַשָּׁמָיִם', 'מִלִּפְנֵי יְהוָה'],
    reference: 'Genesis 1:20',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'The free noun changes',
    note: 'פְּנֵי is face of. It is bound, so the next noun is what the face belongs to. Genesis uses waters, the expanse of heaven, and all the earth. Jonah adds from, מִלִּפְנֵי, and the free word is the name. Say a-do-nai. In Genesis 1:20 the mem of הַשָּׁמָיִם has qamats. In other lines the mem of הַשָּׁמַיִם has patah. Both are a. Davidson calls פְּנֵי the bound form. כָל after פְּנֵי has no dagesh, so kh, and the qamats is the short o of all.',
    steps: [
      {
        title: 'Three free nouns in Genesis',
        body: 'Pe in פְּנֵי has a dagesh, so p. The shewa is a short e. ק in רְקִיעַ is k.',
        lines: [
          { form: 'פְּנֵי הַמָּיִם', sound: 'pe-ney ha-ma-yim', gloss: 'the face of the waters', note: 'Genesis 1:2.', href: '/lexicon/H6440' },
          { form: 'פְּנֵי רְקִיעַ הַשָּׁמָיִם', sound: 'pe-ney re-ki-a ha-sha-ma-yim', gloss: 'the face of the expanse of heaven', note: 'Genesis 1:20. Qamats under the mem.', href: '/lexicon/H6440' },
          { form: 'פְּנֵי כָל הָאָרֶץ', sound: 'pe-ney khol ha-a-rets', gloss: 'the face of all the earth', note: 'Genesis 1:29. Kaf is kh.', href: '/lexicon/H6440' },
        ],
      },
      {
        title: 'From the face of the name',
        body: 'Jonah 1:3 uses the same bound noun with from. The free word is יְהוָה. The line occurs twice in the verse.',
        lines: [
          { form: 'מִלִּפְנֵי יְהוָה', sound: 'mi-lif-ney a-do-nai', gloss: 'from the presence of the LORD', note: 'Jonah 1:3, twice. Say a-do-nai.', href: '/lexicon/H6440' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does פְּנֵי lean on in Genesis 1:2, 1:20, and 1:29?', answer: 'The waters, the expanse of heaven, and all the earth.' },
      { prompt: 'What is the free word in Jonah’s מִלִּפְנֵי?', answer: 'יְהוָה. Say a-do-nai.' },
      { prompt: 'How do you say כָל in פְּנֵי כָל הָאָרֶץ?', answer: 'khol. No dagesh, so kh, and the vowel is o.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-con-word-of',
    title: 'Three writings of word of',
    aim: 'Compare דְּבַר, דְבַר, and כִּדְבַר, all leaning on the name.',
    practices: ['Jonah 1:1 has a dagesh in dalet', 'Jonah 3:1 has none', 'Jonah 3:3 adds כִּ'],
    reference: 'Jonah 3:1',
    book: 'Jonah',
    chapter: 3,
    noteTitle: 'Same bound noun, three shapes',
    note: 'The bound form of word leans on יְהוָה in three stored lines. Jonah 1:1 writes דְּבַר, with a dagesh in the dalet. Jonah 3:1 writes דְבַר, with no dagesh, when the word comes a second time. Jonah 3:3 writes כִּדְבַר, as the word of. Dalet is d with or without the dot. Say a-do-nai each time. Davidson’s bound form is the noun in all three. The difference is the dot and the prefix כִּ.',
    steps: [
      {
        title: 'With the dot, and without it',
        body: 'Read the dalet. The sound does not change. שֵׁנִית is a second time. Tsere is e.',
        lines: [
          { form: 'דְּבַר יְהוָה', sound: 'de-var a-do-nai', gloss: 'the word of the LORD', note: 'Jonah 1:1. Dagesh in the dalet.', href: '/lexicon/H1697' },
          { form: 'דְבַר יְהוָה אֶל יוֹנָה שֵׁנִית', sound: 'de-var a-do-nai el yo-na she-nit', gloss: 'the word of the LORD to Jonah a second time', note: 'Jonah 3:1. No dagesh.', href: '/lexicon/H1697' },
        ],
      },
      {
        title: 'As the word of',
        body: 'כִּ is as, or according to. The bound noun is still word, and the name is still free. Hireq is i. The shewa under dalet is a short e.',
        lines: [
          { form: 'כִּדְבַר יְהוָה', sound: 'ki-de-var a-do-nai', gloss: 'according to the word of the LORD', note: 'Jonah 3:3.', href: '/lexicon/H1697' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which line writes the dalet without a dagesh?', answer: 'Jonah 3:1, דְבַר יְהוָה.' },
      { prompt: 'What does Jonah 3:3 add to the bound noun?', answer: 'כִּ. According to the word of the LORD.' },
      { prompt: 'Does the missing dagesh change the sound of dalet?', answer: 'No. Dalet stays d. Both are de-var.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-con-number',
    title: 'Two of, and three of',
    aim: 'Hear a number lean when it is two of or three of, and hear three days stay free.',
    practices: ['שְׁנֵי the lights, his sons', 'שְׁתֵּי her daughters-in-law', 'שְׁלֹשֶׁת days beside שְׁלֹשָׁה days'],
    reference: 'Genesis 1:16',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'The number leans, or it does not',
    note: 'A number leans when the phrase is two of or three of. Genesis 1:16 is two of the lights. Ruth is two of his sons, and two of her daughters-in-law. Jonah 3:3 is three of days, a journey. Hebrew Jonah 2:1 is different: שְׁלֹשָׁה יָמִים is three days, and the number does not take the bound ending. Davidson treats שְׁנֵי, שְׁתֵּי, and שְׁלֹשֶׁת as bound forms. The course sound of שְׁנֵי is shney.',
    steps: [
      {
        title: 'Two of',
        body: 'The ending י is the bond. בָנָיו has no dagesh in bet, so v. Kaf in כַלֹּתֶיהָ is k, with a dagesh in the lamed.',
        lines: [
          { form: 'שְׁנֵי הַמְּאֹרֹת', sound: 'shney ha-me-o-rot', gloss: 'the two great lights, two of the lights', note: 'Genesis 1:16.', href: '/lexicon/H8147' },
          { form: 'וּשְׁנֵי בָנָיו', sound: 'u-shney va-nav', gloss: 'and his two sons', note: 'Ruth 1:1.', href: '/lexicon/H8147' },
          { form: 'לִשְׁתֵּי כַלֹּתֶיהָ', sound: 'lish-tey kal-lo-te-ha', gloss: 'to her two daughters-in-law', note: 'Ruth 1:8. The shewa under shin is silent.', href: '/lexicon/H8147' },
        ],
      },
      {
        title: 'Three of days, and three days',
        body: 'שְׁלֹשֶׁת ends in tav. That tav is the bond. שְׁלֹשָׁה ends in he, and it is free. Hebrew 2:1 is the fish, and the three days there are the free form. Shin is sh.',
        lines: [
          { form: 'שְׁלֹשֶׁת יָמִים', sound: 'she-lo-shet ya-mim', gloss: 'three days’ journey, three of days', note: 'Jonah 3:3.', href: '/lexicon/H7969' },
          { form: 'שְׁלֹשָׁה יָמִים וּשְׁלֹשָׁה לֵילוֹת', sound: 'she-lo-sha ya-mim u-she-lo-sha le-lot', gloss: 'three days and three nights', note: 'Hebrew Jonah 2:1. The number is free.', href: '/lexicon/H7969' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form of three leans, שְׁלֹשֶׁת or שְׁלֹשָׁה?', answer: 'שְׁלֹשֶׁת. Jonah 3:3, three of days. שְׁלֹשָׁה in Hebrew 2:1 is free.' },
      { prompt: 'What does שְׁנֵי lean on in Genesis 1:16 and Ruth 1:1?', answer: 'The lights, and his sons.' },
      { prompt: 'How do you say וּשְׁנֵי בָנָיו?', answer: 'u-shney va-nav. Bet is v.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-con-domain',
    title: 'Of the sea, of the day, of the fish',
    aim: 'See a bound noun name a domain: sea, heavens, day, night, and the fish.',
    practices: ['בִדְגַת הַיָּם', 'לְמֶמְשֶׁלֶת הַיּוֹם and הַלַּיְלָה', 'בִּמְעֵי הַדָּג in Hebrew 2:1'],
    reference: 'Genesis 1:26',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'The second noun is the place',
    note: 'A bound noun hands its meaning to the next word. Fish of the sea, and birds of the heavens, are the domains in Genesis 1:26. Rule of the day and rule of the night are the same bound noun twice in Genesis 1:16. Hebrew Jonah 2:1 is the fish, and בִּמְעֵי הַדָּג is inward parts of the fish. Bet in בִדְגַת has no dagesh, so v. Davidson calls each first noun bound.',
    steps: [
      {
        title: 'Sea and heavens',
        body: 'The shewa under dalet is silent, so vid-gat. Ayin in עוֹף is silent. Pe has no dagesh, so f. The prefix וּ is u.',
        lines: [
          { form: 'בִדְגַת הַיָּם', sound: 'vid-gat ha-yam', gloss: 'over the fish of the sea', note: 'Genesis 1:26.', href: '/lexicon/H1710' },
          { form: 'וּבְעוֹף הַשָּׁמַיִם', sound: 'u-ve-of ha-sha-ma-yim', gloss: 'and over the birds of the heavens', note: 'Genesis 1:26. Patah under the mem.', href: '/lexicon/H5775' },
        ],
      },
      {
        title: 'Day, night, and the fish',
        body: 'One bound noun, rule of, takes two free nouns in Genesis 1:16. The fish line is Hebrew 2:1. Tsere-yod in בִּמְעֵי is ey.',
        lines: [
          { form: 'לְמֶמְשֶׁלֶת הַיּוֹם', sound: 'le-mem-she-let ha-yom', gloss: 'for the rule of the day', note: 'Genesis 1:16.', href: '/lexicon/H4475' },
          { form: 'לְמֶמְשֶׁלֶת הַלַּיְלָה', sound: 'le-mem-she-let ha-lay-la', gloss: 'for the rule of the night', note: 'Genesis 1:16, the same bound noun.', href: '/lexicon/H4475' },
          { form: 'בִּמְעֵי הַדָּג', sound: 'bi-me-ey ha-dag', gloss: 'in the inward parts of the fish', note: 'Hebrew Jonah 2:1.', href: '/lexicon/H4578' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are the two domains after the bound nouns in Genesis 1:26?', answer: 'The sea, and the heavens. Fish of the sea, birds of the heavens.' },
      { prompt: 'What does לְמֶמְשֶׁלֶת lean on?', answer: 'The day, and the night. Same bound noun, two free nouns.' },
      { prompt: 'How do you say בִדְגַת?', answer: 'vid-gat. Bet has no dagesh, so v.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-con-all',
    title: 'All leans on the next word',
    aim: 'Hear all as a bound o, and hear kh when kaf has no dagesh.',
    practices: ['כָּל is kol', 'כָל is khol', 'וּלְכֹל is u-le-khol'],
    reference: 'Genesis 1:29',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Bound all, three writings',
    note: 'All does not stand alone in these lines. It leans on the next word. Before a noun the bound writing is כָּל or כָל, and the qamats is the short o. Kaf with a dagesh is k, so kol. Kaf with no dagesh is kh, so khol. Genesis 1:29 has both in one verse. Genesis 1:30 writes וּלְכֹל with holem before a participle. Ruth 1:19 and Jonah 2:4 use כָּל with the dagesh. Davidson treats כָּל as the bound form of כֹּל.',
    steps: [
      {
        title: 'Kol and khol in one verse',
        body: 'Look at the dot in the kaf. Genesis 1:29 has the dot twice, and lacks it once, after פְּנֵי. Chet is not the kaf. The vowel is o in every case.',
        lines: [
          { form: 'כָּל עֵשֶׂב', sound: 'kol e-sev', gloss: 'every plant', note: 'Genesis 1:29. Dagesh, so k.', href: '/lexicon/H3605' },
          { form: 'כָל הָאָרֶץ', sound: 'khol ha-a-rets', gloss: 'all the earth', note: 'Genesis 1:29, in פְּנֵי כָל הָאָרֶץ. No dagesh.', href: '/lexicon/H3605' },
          { form: 'וּלְכֹל רוֹמֵשׂ', sound: 'u-le-khol ro-mes', gloss: 'and to every thing that creeps', note: 'Genesis 1:30. Holem, and kh.', href: '/lexicon/H3605' },
        ],
      },
      {
        title: 'The same kol in Ruth and Jonah',
        body: 'Both of these have the dagesh, so k. Jonah 2:4 is the prayer, after the fish of Hebrew 2:1.',
        lines: [
          { form: 'כָּל הָעִיר', sound: 'kol ha-ir', gloss: 'all the city', note: 'Ruth 1:19.', href: '/lexicon/H3605' },
          { form: 'כָּל מִשְׁבָּרֶיךָ', sound: 'kol mish-ba-re-kha', gloss: 'all your breakers', note: 'Jonah 2:4.', href: '/lexicon/H3605' },
        ],
      },
    ],
    checks: [
      { prompt: 'When do you say khol rather than kol?', answer: 'When kaf has no dagesh, as in כָל and וּלְכֹל.' },
      { prompt: 'Where does Genesis 1:29 use both sounds?', answer: 'כָּל עֵשֶׂב is kol. כָל הָאָרֶץ is khol.' },
      { prompt: 'What does all lean on in Ruth 1:19 and Jonah 2:4?', answer: 'The city, and your breakers.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-name-where',
    title: 'Where the name is missing',
    aim: 'See that Genesis 1 never writes יְהוָה, and that Jonah and Ruth do.',
    practices: ['Genesis 1 says אֱלֹהִים', 'Jonah 1:1 brings the name', 'Ruth 1:6 brings the name'],
    reference: 'Genesis 1:1',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'God in Genesis, the name after it',
    note: 'Every verse of stored Genesis 1 that names God uses אֱלֹהִים. The name יְהוָה is not in the chapter. Jonah’s first verse has the name, and Ruth 1:6 has it when the LORD visits his people. In class the name is a-do-nai. BDB lists it as the covenant name. Pe in פָקַד has no dagesh, so f. Pe is not dalet: the spirant rule applies.',
    steps: [
      {
        title: 'Genesis says God',
        body: 'The opening line has God and does not have the name. That holds for the whole stored chapter.',
        lines: [
          { form: 'אֱלֹהִים', sound: 'e-lo-heem', gloss: 'God', note: 'Genesis 1:1, and through the chapter.', href: '/lexicon/H430' },
        ],
      },
      {
        title: 'The name enters with the stories',
        body: 'Say a-do-nai. Do not sound the letters of יְהוָה as a word of their own. The vowels are the signal for that reading.',
        lines: [
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', note: 'Jonah 1:1. Absent from Genesis 1.', href: '/lexicon/H3068' },
          { form: 'פָקַד יְהוָה', sound: 'fa-kad a-do-nai', gloss: 'the LORD had visited', note: 'Ruth 1:6. Pe is f.', href: '/lexicon/H3068' },
        ],
      },
    ],
    checks: [
      { prompt: 'Does Genesis 1 contain יְהוָה?', answer: 'No. It says אֱלֹהִים.' },
      { prompt: 'Where does the stored narrative first use the name?', answer: 'Jonah 1:1, and Ruth uses it from 1:6.' },
      { prompt: 'How do you say יְהוָה, and how do you say פָקַד?', answer: 'a-do-nai. fa-kad. Pe is f.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-name-after-the-verb',
    title: 'The word after the verb',
    aim: 'See Genesis fill the subject slot with God, and the narratives fill it with the name.',
    practices: ['וַיִּקְרָא אֱלֹהִים in Genesis 1:5', 'וַיֹּאמֶר יְהוָה in Jonah', 'יִתֵּן יְהוָה in Ruth 1:9'],
    reference: 'Genesis 1:5',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Same seat, different word',
    note: 'A verb often stands first, and the next word names who acts. In Genesis 1:5 that word is אֱלֹהִים. In Jonah 4:4 and in Hebrew Jonah 2:11 it is יְהוָה. Hebrew 2:11 is the speech to the fish. Hebrew 2:1 is the fish itself. Ruth 1:9 uses a wish, יִתֵּן, and the name is again the next word. Say a-do-nai. Gesenius–Kautzsch–Cowley note that the subject commonly follows the verb.',
    steps: [
      {
        title: 'God, then the name',
        body: 'The seat after the verb is the comparison. Genesis puts God there. Jonah puts the name there, including when he speaks to the fish.',
        lines: [
          { form: 'וַיִּקְרָא אֱלֹהִים', sound: 'va-yik-ra e-lo-heem', gloss: 'and God called', note: 'Genesis 1:5.', href: '/lexicon/H430' },
          { form: 'וַיֹּאמֶר יְהוָה', sound: 'va-yo-mer a-do-nai', gloss: 'and the LORD said', note: 'Jonah 4:4.', href: '/lexicon/H3068' },
          { form: 'וַיֹּאמֶר יְהוָה לַדָּג', sound: 'va-yo-mer a-do-nai la-dag', gloss: 'and the LORD said to the fish', note: 'Hebrew Jonah 2:11.', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'A wish in Ruth',
        body: 'Ruth 1:9 is not a story-vav. The name still sits in the seat after the verb. Tav has a dagesh, so t.',
        lines: [
          { form: 'יִתֵּן יְהוָה', sound: 'yit-ten a-do-nai', gloss: 'may the LORD give', note: 'Ruth 1:9.', href: '/lexicon/H3068' },
        ],
      },
    ],
    checks: [
      { prompt: 'What word follows the verb in Genesis 1:5?', answer: 'אֱלֹהִים. God.' },
      { prompt: 'What word follows וַיֹּאמֶר in Jonah 4:4 and Hebrew 2:11?', answer: 'יְהוָה. Say a-do-nai. Hebrew 2:11 is the speech to the fish.' },
      { prompt: 'Where does Ruth put the name after יִתֵּן?', answer: 'Ruth 1:9. יִתֵּן יְהוָה, may the LORD give.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-name-joined',
    title: 'The name written with the vav',
    aim: 'Find וַיהוָה once in Jonah and once in Ruth, and say va-do-nai.',
    practices: ['Jonah 1:4 וַיהוָה', 'Ruth 1:21 וַיהוָה', 'A perfect follows each'],
    reference: 'Ruth 1:21',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'One writing, two books',
    note: 'The separate name is יְהוָה, a-do-nai. Jonah 1:4 and Ruth 1:21 write the vav on the name: וַיהוָה. You say va-do-nai. Genesis 1 has neither writing, because it has no name. In both stored lines a perfect follows the joined name: הֵטִיל in Jonah, עָנָה in Ruth. Ayin is silent, so a-na. BDB enters both lines under the same name.',
    steps: [
      {
        title: 'Jonah, then Ruth',
        body: 'The patah is under the vav, and the yod of the name has no shewa of its own in this writing. Do not say a separate ve.',
        lines: [
          { form: 'וַיהוָה הֵטִיל', sound: 'va-do-nai he-til', gloss: 'and the LORD hurled', note: 'Jonah 1:4.', href: '/lexicon/H3068' },
          { form: 'וַיהוָה עָנָה', sound: 'va-do-nai a-na', gloss: 'and the LORD testified', note: 'Ruth 1:21. Ayin is silent. The headword list opens on dwell, another sense. Here the line is testified.', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'Beside the separate name',
        body: 'The same chapters also write the name without the vav. The sound loses the va.',
        lines: [
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', note: 'The separate writing, as in Jonah 1:1 and Ruth 1:6.', href: '/lexicon/H3068' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where is the name written וַיהוָה?', answer: 'Jonah 1:4 and Ruth 1:21.' },
      { prompt: 'How do you say וַיהוָה?', answer: 'va-do-nai.' },
      { prompt: 'What kind of verb follows it in each line?', answer: 'A perfect: הֵטִיל, and עָנָה.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-name-lamed',
    title: 'Lamed on the name',
    aim: 'Hear לַיהוָה as la-do-nai, in a sacrifice and in two blessings.',
    practices: ['Jonah 1:16 זֶבַח לַיהוָה', 'Ruth 2:20 בָּרוּךְ הוּא לַיהוָה', 'Ruth 3:10 בְּרוּכָה אַתְּ לַיהוָה'],
    reference: 'Jonah 1:16',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'To the LORD, by the LORD',
    note: 'לַיהוָה writes to on the name. Say la-do-nai. Jonah 1:16 puts it on a sacrifice. Ruth 2:20 and 3:10 put it on a blessing, he and she. The lamed is the same. The line around it changes from a gift to a blessing. Genesis 1 has no name, so it has no לַיהוָה. Chet in זֶבַח and in the blessing words is kh. Bet in זֶבַח has no dagesh, so v. Gesenius–Kautzsch–Cowley describe this lamed as the preposition joined to the name.',
    steps: [
      {
        title: 'A sacrifice',
        body: 'The sailors’ line puts the lamed on the one who receives the sacrifice. Patah under the lamed is a.',
        lines: [
          { form: 'זֶבַח לַיהוָה', sound: 'ze-vakh la-do-nai', gloss: 'a sacrifice to the LORD', note: 'Jonah 1:16.', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'A blessing, he and she',
        body: 'Ruth uses the same לַיהוָה for a man and for a woman. Shureq in בָּרוּךְ and בְּרוּכָה is u in this course’s reading. Final kaf is kh. The shewa in בְּרוּכָה is a short e.',
        lines: [
          { form: 'בָּרוּךְ הוּא לַיהוָה', sound: 'ba-rukh hu la-do-nai', gloss: 'blessed be he by the LORD', note: 'Ruth 2:20.', href: '/lexicon/H3068' },
          { form: 'בְּרוּכָה אַתְּ לַיהוָה', sound: 'be-ru-kha at la-do-nai', gloss: 'blessed be you by the LORD', note: 'Ruth 3:10.', href: '/lexicon/H3068' },
        ],
      },
    ],
    checks: [
      { prompt: 'How do you say לַיהוָה?', answer: 'la-do-nai.' },
      { prompt: 'What is the lamed on in Jonah 1:16?', answer: 'A sacrifice. זֶבַח לַיהוָה.' },
      { prompt: 'What is the lamed on in Ruth 2:20 and 3:10?', answer: 'A blessing, of him and of her.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-name-toward',
    title: 'To the name, or with the name',
    aim: 'See Jonah put אֶל before the name, and Ruth place the name in a wish without אֶל.',
    practices: ['Jonah 1:14, 2:3, and 4:2 use אֶל יְהוָה', 'Ruth 1:8 and 2:4 do not', 'Say a-do-nai'],
    reference: 'Jonah 1:14',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Toward, or in the wish',
    note: 'Jonah’s calls and prayers put אֶל in front of the name: to the LORD. The sailors call in 1:14. The prayer says I called, in Hebrew 2:3. Jonah prays again in 4:2. Ruth’s speeches that use the name in a wish do not put אֶל there. Ruth 1:8 is the LORD with you. Ruth 2:4 is the same wish to the reapers. Say a-do-nai. BDB glosses אֶל as toward.',
    steps: [
      {
        title: 'Jonah speaks toward the name',
        body: 'Three lines, one preposition. Hebrew 2:3 is the prayer from the fish, not the appointment in 2:1.',
        lines: [
          { form: 'וַיִּקְרְאוּ אֶל יְהוָה', sound: 'va-yik-re-u el a-do-nai', gloss: 'and they called to the LORD', note: 'Jonah 1:14.', href: '/lexicon/H3068' },
          { form: 'אֶל יְהוָה', sound: 'el a-do-nai', gloss: 'to the LORD', note: 'Hebrew Jonah 2:3, after קָרָאתִי.', href: '/lexicon/H3068' },
          { form: 'וַיִּתְפַּלֵּל אֶל יְהוָה', sound: 'va-yit-pa-lel el a-do-nai', gloss: 'and he prayed to the LORD', note: 'Jonah 4:2.', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'Ruth sets the name in the wish',
        body: 'No אֶל. The name is the one who is with them. Ayin in עִמָּכֶם is silent at the start of the syllable’s vowel.',
        lines: [
          { form: 'יְהוָה עִמָּכֶם', sound: 'a-do-nai im-ma-khem', gloss: 'the LORD be with you', note: 'Ruth 1:8 and Ruth 2:4.', href: '/lexicon/H3068' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Jonah put immediately before the name in 1:14, 2:3, and 4:2?', answer: 'אֶל. To the LORD.' },
      { prompt: 'What does Ruth say instead, in 1:8 and 2:4?', answer: 'יְהוָה עִמָּכֶם. No אֶל.' },
      { prompt: 'Which Jonah 2 verse is the prayer toward the name?', answer: 'Hebrew 2:3. Hebrew 2:1 is the fish.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-name-with-god',
    title: 'The name beside God',
    aim: 'Sort three ways the name stands with God, and notice Genesis has God alone.',
    practices: ['יְהוָה אֱלֹהִים side by side', 'יְהוָה אֱלֹהֵי plus a realm', 'יְהוָה אֱלֹהָי with my'],
    reference: 'Jonah 4:6',
    book: 'Jonah',
    chapter: 4,
    noteTitle: 'Three pairings',
    note: 'The name and God meet in three stored shapes. Side by side, יְהוָה אֱלֹהִים, when the plant is appointed. Bound, יְהוָה אֱלֹהֵי, plus the heavens or Israel. With an ending, יְהוָה אֱלֹהָי, the LORD my God, in the prayer. Genesis 1 has אֱלֹהִים and never pairs it with the name. Say a-do-nai. Hateph segol is e. Davidson’s bound form is only the second shape, אֱלֹהֵי.',
    steps: [
      {
        title: 'Side by side, and my God',
        body: 'Jonah 4:6 puts the two titles next to each other. Neither leans. Hebrew Jonah 2:7, in the prayer, adds my to God. Qamats-yod is ai.',
        lines: [
          { form: 'יְהוָה אֱלֹהִים', sound: 'a-do-nai e-lo-heem', gloss: 'the LORD God', note: 'Jonah 4:6, before the plant.', href: '/lexicon/H3068' },
          { form: 'יְהוָה אֱלֹהָי', sound: 'a-do-nai e-lo-hai', gloss: 'O LORD my God', note: 'Hebrew Jonah 2:7.', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'God of a realm',
        body: 'Here God is bound. The name stays in front of the chain. Tsere-yod is ey.',
        lines: [
          { form: 'יְהוָה אֱלֹהֵי הַשָּׁמַיִם', sound: 'a-do-nai e-lo-hey ha-sha-ma-yim', gloss: 'the LORD, God of the heavens', note: 'Jonah 1:9.', href: '/lexicon/H430' },
          { form: 'יְהוָה אֱלֹהֵי יִשְׂרָאֵל', sound: 'a-do-nai e-lo-hey yis-ra-el', gloss: 'the LORD, God of Israel', note: 'Ruth 2:12.', href: '/lexicon/H430' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which line sets the name and God side by side, neither bound?', answer: 'Jonah 4:6. יְהוָה אֱלֹהִים.' },
      { prompt: 'What does אֱלֹהֵי lean on?', answer: 'The heavens in Jonah 1:9, and Israel in Ruth 2:12.' },
      { prompt: 'What ending is on God in Hebrew Jonah 2:7?', answer: 'My. אֱלֹהָי, e-lo-hai.' },
    ],
  }),
  corpusLesson({
    slug: 'cor-name-wish',
    title: 'The name in a wish',
    aim: 'See Ruth put the name on bless, give, and blessed, and Jonah’s sailors say you, the LORD.',
    practices: ['יְבָרֶכְךָ יְהוָה', 'יִתֵּן יְהוָה', 'בָּרוּךְ יְהוָה and אַתָּה יְהוָה'],
    reference: 'Ruth 2:4',
    book: 'Ruth',
    chapter: 2,
    noteTitle: 'The name is the one asked',
    note: 'Ruth’s people put the name with a wish or with blessed. The reapers say may the LORD bless you. Naomi says may the LORD give. The women say blessed be the LORD. The sailors in Jonah 1:14 say you, the LORD. Genesis 1 has blessings only with אֱלֹהִים, never with this name. Say a-do-nai. Final kaf is kh. BDB lists the name as the one addressed in these lines.',
    steps: [
      {
        title: 'Bless, give, blessed',
        body: 'Three seats in Ruth. The name is last in the first, second in the others. Bet in יְבָרֶכְךָ has no dagesh, so v.',
        lines: [
          { form: 'יְבָרֶכְךָ יְהוָה', sound: 'ye-va-rekh-kha a-do-nai', gloss: 'may the LORD bless you', note: 'Ruth 2:4.', href: '/lexicon/H3068' },
          { form: 'יִתֵּן יְהוָה', sound: 'yit-ten a-do-nai', gloss: 'may the LORD give', note: 'Ruth 1:9, and again in Ruth 4:11.', href: '/lexicon/H3068' },
          { form: 'בָּרוּךְ יְהוָה', sound: 'ba-rukh a-do-nai', gloss: 'blessed be the LORD', note: 'Ruth 4:14.', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'You, the LORD',
        body: 'The sailors address the name. אַתָּה is you. There is no story-vav on this pair.',
        lines: [
          { form: 'אַתָּה יְהוָה', sound: 'at-ta a-do-nai', gloss: 'you, the LORD', note: 'Jonah 1:14.', href: '/lexicon/H3068' },
        ],
      },
    ],
    checks: [
      { prompt: 'What three Ruth lines put the name on a wish or on blessed?', answer: 'יְבָרֶכְךָ יְהוָה, יִתֵּן יְהוָה, and בָּרוּךְ יְהוָה.' },
      { prompt: 'How do the sailors address the name in Jonah 1:14?', answer: 'אַתָּה יְהוָה. You, the LORD.' },
      { prompt: 'How do you say יְבָרֶכְךָ יְהוָה?', answer: 'ye-va-rekh-kha a-do-nai. Final kaf is kh.' },
    ],
  }),
]
