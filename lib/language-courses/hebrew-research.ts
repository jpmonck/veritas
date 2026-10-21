import type { CourseLesson, LessonCheck, LessonStep } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

function researchLesson(spec: {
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
    stageId: 'research',
    notes: [{ title: spec.noteTitle, body: spec.note }],
    steps: spec.steps,
    checks: spec.checks,
  }
}

export const hebrewResearchLessons: CourseLesson[] = [
  researchLesson({
    slug: 'res-jon-open',
    title: 'One verb, then saying',
    aim: 'See the narrator’s chain open on a single wayyiqtol, then stop where speech is announced.',
    practices: ['וַיְהִי is the narrator’s wayyiqtol', 'לֵאמֹר announces the speech'],
    reference: 'Jonah 1:1',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'The question',
    note: 'The question for this stage is one question: In Jonah, where does the narrator’s wayyiqtol chain run, and where does a speech break it? Jonah 1:1 is the first piece. וַיְהִי is the narrator’s wayyiqtol. לֵאמֹר, saying, announces that the next words will be speech. Gesenius–Kautzsch–Cowley call this prefixed verb the narrative tense. Say a-do-nai for the name.',
    steps: [
      {
        title: 'The narrator’s verb',
        body: 'The line opens with one wayyiqtol. The word of the LORD comes to Jonah. The name is a-do-nai.',
        lines: [
          { form: 'וַיְהִי', sound: 'va-ye-hee', gloss: 'and it was', note: 'Wayyiqtol. Patah under the vav is a. Hireq-yod is ee.', href: '/lexicon/H1961' },
          { form: 'דְּבַר יְהוָה', sound: 'de-var a-do-nai', gloss: 'the word of the LORD', note: 'Say a-do-nai.', href: '/lexicon/H3068' },
          { form: 'יוֹנָה בֶן אֲמִתַּי', sound: 'yo-na ben a-mi-tai', gloss: 'Jonah son of Amittai' },
        ],
      },
      {
        title: 'Saying hands the line on',
        body: 'לֵאמֹר is saying. It is the narrator’s infinitive, and it tells you the next verse is speech. The wayyiqtol chain has only this one verb before that announcement.',
        lines: [
          { form: 'לֵאמֹר', sound: 'le-mor', gloss: 'saying', note: 'Tsere is e. Holem is o. Aleph is silent.', href: '/lexicon/H559' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the question of this stage?', answer: 'In Jonah, where does the narrator’s wayyiqtol chain run, and where does a speech break it?' },
      { prompt: 'Which word in Jonah 1:1 is the narrator’s wayyiqtol?', answer: 'וַיְהִי. And it was.' },
      { prompt: 'What does לֵאמֹר do on this line?', answer: 'It announces speech. The chain has one wayyiqtol before it.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-command',
    title: 'The command leaves the chain',
    aim: 'Hear Jonah 1:2 as speech: three commands, and no narrator wayyiqtol.',
    practices: ['קוּם and לֵךְ are commands', 'וּקְרָא stays inside the speech'],
    reference: 'Jonah 1:2',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Commands, after saying',
    note: 'Jonah 1:2 is the speech לֵאמֹר announced. קוּם, לֵךְ, and וּקְרָא are commands. None of them is a narrator wayyiqtol. Davidson counts a clause after the verb of saying as the speaker’s own. Final kaf is kh. Shureq is oo. The shewa under the qof of וּקְרָא is vocal, a short e.',
    steps: [
      {
        title: 'Arise, go',
        body: 'These two words are the speech. Shureq is oo. The final kaf of לֵךְ is kh.',
        lines: [
          { form: 'קוּם', sound: 'koom', gloss: 'arise', note: 'Shureq is oo.', href: '/lexicon/H6965' },
          { form: 'לֵךְ', sound: 'lekh', gloss: 'go', note: 'Final kaf is kh.', href: '/lexicon/H3212' },
          { form: 'אֶל נִינְוֵה', sound: 'el nee-ne-ve', gloss: 'to Nineveh' },
        ],
      },
      {
        title: 'And call',
        body: 'וּקְרָא is still the speech. The vav is shureq, oo, and the shewa is a short e. It is a third command. The narrator’s chain does not resume in this verse.',
        lines: [
          { form: 'וּקְרָא', sound: 'oo-ke-ra', gloss: 'and call', note: 'Inside the speech. Vocal shewa is a short e.', href: '/lexicon/H7121' },
          { form: 'עָלֶיהָ', sound: 'a-le-ha', gloss: 'against it' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which three words are the speech of Jonah 1:2?', answer: 'קוּם, לֵךְ, and וּקְרָא. Arise, go, and call.' },
      { prompt: 'Is וּקְרָא a narrator wayyiqtol?', answer: 'No. It is a command inside the speech. The sound is oo-ke-ra.' },
      { prompt: 'How do you say קוּם and לֵךְ?', answer: 'koom. lekh. Shureq is oo. Final kaf is kh.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-flight',
    title: 'Flight with no speech',
    aim: 'Follow the wayyiqtols of Jonah 1:3, with no quotation between them.',
    practices: ['וַיָּקָם opens the chain again', 'Four more wayyiqtols follow with no speech'],
    reference: 'Jonah 1:3',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'The chain resumes',
    note: 'After the command, Jonah 1:3 is the narrator again. וַיָּקָם, וַיֵּרֶד, וַיִּמְצָא, וַיִּתֵּן, and a second וַיֵּרֶד stand in a row. No quotation stands between the first and the last. The chain runs through the whole verse.',
    steps: [
      {
        title: 'He rose, he went down, he found',
        body: 'Three wayyiqtols, and no one is quoted between them. Tsere and segol are e. Hireq is i. The shewa in וַיִּמְצָא is silent.',
        lines: [
          { form: 'וַיָּקָם', sound: 'va-ya-kom', gloss: 'and he rose', href: '/lexicon/H6965' },
          { form: 'וַיֵּרֶד', sound: 'va-ye-red', gloss: 'and he went down', note: 'The first descent, to Joppa.', href: '/lexicon/H3381' },
          { form: 'וַיִּמְצָא', sound: 'va-yim-tsa', gloss: 'and he found', note: 'Silent shewa after the hireq.', href: '/lexicon/H4672' },
        ],
      },
      {
        title: 'He gave, he went down',
        body: 'Two more wayyiqtols close the verse. Still no speech. The shewa in וַיִּתֵּן is silent.',
        lines: [
          { form: 'וַיִּתֵּן', sound: 'va-yit-ten', gloss: 'and he gave', note: 'Silent shewa. Tsere is e.', href: '/lexicon/H5414' },
          { form: 'וַיֵּרֶד', sound: 'va-ye-red', gloss: 'and he went down', note: 'The second descent in the same verse.', href: '/lexicon/H3381' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which wayyiqtols run through Jonah 1:3?', answer: 'וַיָּקָם, וַיֵּרֶד, וַיִּמְצָא, וַיִּתֵּן, and וַיֵּרֶד again.' },
      { prompt: 'Where is the speech in this verse?', answer: 'There is none. No quotation stands between these wayyiqtols.' },
      { prompt: 'How do you say וַיִּמְצָא and וַיִּתֵּן?', answer: 'va-yim-tsa. va-yit-ten. The shewa in each is silent.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-captain',
    title: 'The captain’s speech',
    aim: 'Stop the chain at וַיֹּאמֶר, and hear the captain’s commands as speech.',
    practices: ['וַיִּקְרַב and וַיֹּאמֶר are the narrator', 'קוּם and קְרָא are the speech'],
    reference: 'Jonah 1:6',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'The frame, then the words',
    note: 'Jonah 1:6 gives the narrator two wayyiqtols, וַיִּקְרַב and וַיֹּאמֶר. The words after וַיֹּאמֶר are the captain’s speech: קוּם, קְרָא, then יִתְעַשֵּׁת and נֹאבֵד. Those are a command, a command, a yiqtol, and a yiqtol. The chain stops at וַיֹּאמֶר. Ayin in יִתְעַשֵּׁת is silent. Bet in נֹאבֵד has no dagesh, so v.',
    steps: [
      {
        title: 'The narrator comes and says',
        body: 'Two wayyiqtols bring the captain to Jonah and open his mouth. Holem is o.',
        lines: [
          { form: 'וַיִּקְרַב', sound: 'va-yik-rav', gloss: 'and he came near', note: 'Silent shewa after the hireq.', href: '/lexicon/H7126' },
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', note: 'The chain stops here. The next words are speech.', href: '/lexicon/H559' },
        ],
      },
      {
        title: 'Arise, call',
        body: 'The speech begins with two commands, then two yiqtols. None of these is the narrator’s wayyiqtol.',
        lines: [
          { form: 'קוּם', sound: 'koom', gloss: 'arise', note: 'Shureq is oo.', href: '/lexicon/H6965' },
          { form: 'קְרָא', sound: 'ke-ra', gloss: 'call', note: 'Vocal shewa at the start of the word.', href: '/lexicon/H7121' },
          { form: 'יִתְעַשֵּׁת', sound: 'yit-a-shet', gloss: 'he will give a thought', note: 'Ayin is silent. Silent shewa after the hireq.', href: '/lexicon/H6245' },
          { form: 'נֹאבֵד', sound: 'no-ved', gloss: 'we perish', note: 'Bet has no dagesh, so v. Aleph is silent.', href: '/lexicon/H6' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does the narrator’s chain stop in Jonah 1:6?', answer: 'At וַיֹּאמֶר. The captain’s words come after it.' },
      { prompt: 'Which words of the speech are commands?', answer: 'קוּם and קְרָא. Arise, call.' },
      { prompt: 'How do you say יִתְעַשֵּׁת and נֹאבֵד?', answer: 'yit-a-shet. no-ved.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-lots',
    title: 'The lots, then the chain',
    aim: 'Hear a proposal in speech, then two wayyiqtols when the lots are cast.',
    practices: ['לְכוּ וְנַפִּילָה is the speech', 'וַיַּפִּלוּ וַיִּפֹּל resumes the chain'],
    reference: 'Jonah 1:7',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'A resolve, then the deed',
    note: 'Jonah 1:7 opens with the narrator’s וַיֹּאמְרוּ, and the speech is לְכוּ וְנַפִּילָה. Kaf in לְכוּ has no dagesh, so kh, and the shureq is oo. Hireq in וְנַפִּילָה is i. After that speech the narrator returns: וַיַּפִּלוּ and וַיִּפֹּל. The chain runs again from the casting to the falling of the lot.',
    steps: [
      {
        title: 'The speech',
        body: 'וַיֹּאמְרוּ is the narrator. לְכוּ and וְנַפִּילָה are what the sailors say. The vav of וְנַפִּילָה is vocal shewa, ve, a short e.',
        lines: [
          { form: 'וַיֹּאמְרוּ', sound: 'va-yo-me-roo', gloss: 'and they said', note: 'Shureq is oo. Vocal shewa under the mem.', href: '/lexicon/H559' },
          { form: 'לְכוּ', sound: 'le-khoo', gloss: 'come', note: 'Kaf has no dagesh, so kh.', href: '/lexicon/H3212' },
          { form: 'וְנַפִּילָה', sound: 've-na-pee-la', gloss: 'and let us cast', note: 'Hireq-yod is ee. Pe has a dagesh, so p.', href: '/lexicon/H5307' },
        ],
      },
      {
        title: 'The chain returns',
        body: 'The next two verbs are the narrator again. They cast, and the lot falls. No further quotation stands between these two wayyiqtols.',
        lines: [
          { form: 'וַיַּפִּלוּ', sound: 'va-ya-pi-loo', gloss: 'and they cast', note: 'Hireq is i. Shureq is oo.', href: '/lexicon/H5307' },
          { form: 'גּוֹרָלוֹת', sound: 'go-ra-lot', gloss: 'lots', note: 'The reader’s form in the casting clause has a dagesh in the gimel.' },
          { form: 'וַיִּפֹּל', sound: 'va-yi-pol', gloss: 'and it fell', note: 'Holem is o. Pe has a dagesh, so p.', href: '/lexicon/H5307' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which words are the sailors’ speech in Jonah 1:7?', answer: 'לְכוּ וְנַפִּילָה. Come, and let us cast.' },
      { prompt: 'Where does the narrator’s chain run again?', answer: 'At וַיַּפִּלוּ and וַיִּפֹּל. They cast, and the lot fell.' },
      { prompt: 'How do you say לְכוּ and וַיַּפִּלוּ?', answer: 'le-khoo. va-ya-pi-loo.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-hurl-me',
    title: 'A vav inside the speech',
    aim: 'Keep וַהֲטִילֻנִי inside Jonah’s speech, after the narrator’s וַיֹּאמֶר.',
    practices: ['וַיֹּאמֶר is the narrator’s last wayyiqtol here', 'וַהֲטִילֻנִי is a command inside the speech'],
    reference: 'Jonah 1:12',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Patah under the vav, still the speech',
    note: 'Jonah 1:12 lets the narrator say וַיֹּאמֶר, and then Jonah speaks. שָׂאוּנִי and וַהֲטִילֻנִי are commands, with me on the end. וַהֲטִילֻנִי has patah under the vav, and a hateph patah, a. It has no yod of the narrative prefix. וְיִשְׁתֹּק is a yiqtol in the same speech. The narrator’s chain has stopped.',
    steps: [
      {
        title: 'He said',
        body: 'One wayyiqtol opens the verse. Everything after it, in this piece, is Jonah speaking.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
          { form: 'אֲלֵיהֶם', sound: 'a-le-hem', gloss: 'to them' },
        ],
      },
      {
        title: 'Pick me up and hurl me',
        body: 'Sin is s. Qamats is a. Shureq is oo. The qibbuts in וַהֲטִילֻנִי is a short u. Hateph patah is a. The vav of וְיִשְׁתֹּק is vocal shewa, ve.',
        lines: [
          { form: 'שָׂאוּנִי', sound: 'sa-oo-nee', gloss: 'pick me up', note: 'Sin is s. Qamats is a. Hireq-yod is ee.', href: '/lexicon/H5375' },
          { form: 'וַהֲטִילֻנִי', sound: 'va-ha-tee-lu-nee', gloss: 'and hurl me', note: 'Hateph patah is a. Inside the speech.', href: '/lexicon/H2904' },
          { form: 'וְיִשְׁתֹּק', sound: 've-yish-tok', gloss: 'and let it be quiet', note: 'Vocal shewa. Silent shewa after the hireq. Holem is o.', href: '/lexicon/H8367' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the narrator’s wayyiqtol in Jonah 1:12?', answer: 'וַיֹּאמֶר. And he said.' },
      { prompt: 'Where does וַהֲטִילֻנִי sit?', answer: 'Inside Jonah’s speech, after וַיֹּאמֶר. It is a command: and hurl me.' },
      { prompt: 'How do you say שָׂאוּנִי and וַהֲטִילֻנִי?', answer: 'sa-oo-nee. va-ha-tee-lu-nee.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-sailors-prayer',
    title: 'The sailors’ prayer',
    aim: 'Leave the chain at וַיֹּאמְרוּ, and hear the prayer as jussive and perfect.',
    practices: ['וַיִּקְרְאוּ וַיֹּאמְרוּ are the narrator', 'אַל נֹאבְדָה and תִּתֵּן are the prayer'],
    reference: 'Jonah 1:14',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'They called, they said, then the plea',
    note: 'Jonah 1:14 gives the narrator וַיִּקְרְאוּ and וַיֹּאמְרוּ. The prayer after that is אַל נֹאבְדָה and וְאַל תִּתֵּן, then the perfects חָפַצְתָּ and עָשִׂיתָ. Chet is kh. Pe in חָפַצְתָּ has no dagesh, so f. Bet in נֹאבְדָה has no dagesh, so v, and the shewa is vocal. The prayer is speech. The chain stops at וַיֹּאמְרוּ. Say a-do-nai.',
    steps: [
      {
        title: 'The narrator’s two verbs',
        body: 'They call to the LORD, and they say. Both verbs are wayyiqtol. Shureq is oo. The second shewa of וַיִּקְרְאוּ is vocal.',
        lines: [
          { form: 'וַיִּקְרְאוּ', sound: 'va-yik-re-oo', gloss: 'and they called', note: 'Shureq is oo.', href: '/lexicon/H7121' },
          { form: 'אֶל יְהוָה', sound: 'el a-do-nai', gloss: 'to the LORD', note: 'Say a-do-nai.' },
          { form: 'וַיֹּאמְרוּ', sound: 'va-yo-me-roo', gloss: 'and they said', note: 'The speech begins after this verb.', href: '/lexicon/H559' },
        ],
      },
      {
        title: 'The plea',
        body: 'אַל with a yiqtol is the plea. The perfects at the end are still the sailors speaking. Sin in עָשִׂיתָ is s.',
        lines: [
          { form: 'אַל נָא נֹאבְדָה', sound: 'al na no-ve-da', gloss: 'let us not perish', note: 'Vocal shewa. Bet is v.', href: '/lexicon/H6' },
          { form: 'וְאַל תִּתֵּן', sound: 've-al tit-ten', gloss: 'and do not give', href: '/lexicon/H5414' },
          { form: 'חָפַצְתָּ', sound: 'kha-fats-ta', gloss: 'you have pleased', note: 'Chet is kh. Pe is f. Silent shewa.', href: '/lexicon/H2654' },
          { form: 'עָשִׂיתָ', sound: 'a-see-ta', gloss: 'you have done', note: 'Sin is s.', href: '/lexicon/H6213' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which two wayyiqtols belong to the narrator in Jonah 1:14?', answer: 'וַיִּקְרְאוּ and וַיֹּאמְרוּ.' },
      { prompt: 'What kind of verbs follow וַיֹּאמְרוּ?', answer: 'The prayer: אַל נֹאבְדָה, תִּתֵּן, and the perfects חָפַצְתָּ and עָשִׂיתָ.' },
      { prompt: 'How do you say נֹאבְדָה and חָפַצְתָּ?', answer: 'no-ve-da. kha-fats-ta.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-hurled',
    title: 'The hurling resumes',
    aim: 'See three wayyiqtols in Jonah 1:15 with no quotation between them.',
    practices: ['וַיִּשְׂאוּ וַיְטִלֻהוּ וַיַּעֲמֹד', 'No speech in the verse'],
    reference: 'Jonah 1:15',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'After the prayer',
    note: 'The prayer of 1:14 is over. Jonah 1:15 is the narrator: וַיִּשְׂאוּ, וַיְטִלֻהוּ, וַיַּעֲמֹד. No quotation stands between them. Sin is s. The qibbuts in וַיְטִלֻהוּ is a short u, and the shureq of הוּ is oo. Hateph patah in וַיַּעֲמֹד is a, and ayin is silent.',
    steps: [
      {
        title: 'They lifted, they hurled',
        body: 'Two wayyiqtols. The men are the actors. Shureq is oo.',
        lines: [
          { form: 'וַיִּשְׂאוּ', sound: 'va-yis-oo', gloss: 'and they lifted', note: 'Sin is s. Silent shewa. Shureq is oo.', href: '/lexicon/H5375' },
          { form: 'אֶת יוֹנָה', sound: 'et yo-na', gloss: 'Jonah' },
          { form: 'וַיְטִלֻהוּ', sound: 'va-ye-ti-lu-hoo', gloss: 'and they hurled him', note: 'Qibbuts is a short u. Shureq on הוּ is oo.', href: '/lexicon/H2904' },
        ],
      },
      {
        title: 'The sea stood',
        body: 'A third wayyiqtol, still with no speech. The sea is the actor of this verb.',
        lines: [
          { form: 'וַיַּעֲמֹד', sound: 'va-ya-a-mod', gloss: 'and it stood', note: 'Hateph patah is a. Ayin is silent. Holem is o.', href: '/lexicon/H5975' },
          { form: 'הַיָּם', sound: 'ha-yam', gloss: 'the sea' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which three wayyiqtols run through Jonah 1:15?', answer: 'וַיִּשְׂאוּ, וַיְטִלֻהוּ, and וַיַּעֲמֹד.' },
      { prompt: 'Is there a speech in this verse?', answer: 'No. No quotation stands between these three verbs.' },
      { prompt: 'How do you say וַיִּשְׂאוּ and וַיְטִלֻהוּ?', answer: 'va-yis-oo. va-ye-ti-lu-hoo.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-inside-prayer',
    title: 'A wayyiqtol inside the prayer',
    aim: 'Keep וַיַּעֲנֵנִי inside Jonah’s speech, after the narrator’s וַיֹּאמֶר.',
    practices: ['וַיֹּאמֶר is the narrator in Hebrew 2:3', 'קָרָאתִי and שָׁמַעְתָּ are perfects in the speech'],
    reference: 'Jonah 2:3',
    book: 'Jonah',
    chapter: 2,
    noteTitle: 'Hebrew 2:3',
    note: 'Hebrew Jonah 2:3 opens with the narrator’s וַיֹּאמֶר. The prayer follows. קָרָאתִי, שִׁוַּעְתִּי, and שָׁמַעְתָּ are perfects in that speech. וַיַּעֲנֵנִי is a wayyiqtol, and it sits in the same speech, with me on the end. It belongs to Jonah speaking. It does not resume the narrator’s chain. Hateph patah is a. Ayin is silent. Shin is sh.',
    steps: [
      {
        title: 'The narrator says that he spoke',
        body: 'One wayyiqtol. After it, the prayer is Jonah’s words. Hebrew 2:1 is the fish. This verse is the opening of the prayer.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', note: 'Hebrew 2:3. The narrator’s frame.', href: '/lexicon/H559' },
        ],
      },
      {
        title: 'Perfects, and one wayyiqtol, in the speech',
        body: 'The perfects are Jonah’s. The wayyiqtol וַיַּעֲנֵנִי is Jonah’s too. The narrator’s chain is waiting outside the prayer.',
        lines: [
          { form: 'קָרָאתִי', sound: 'ka-ra-tee', gloss: 'I called', href: '/lexicon/H7121' },
          { form: 'וַיַּעֲנֵנִי', sound: 'va-ya-a-ne-nee', gloss: 'and he answered me', note: 'Wayyiqtol inside the speech. Hateph patah is a.', href: '/lexicon/H6030' },
          { form: 'שִׁוַּעְתִּי', sound: 'shi-va-tee', gloss: 'I cried out', note: 'Shin is sh. Ayin is silent.', href: '/lexicon/H7768' },
          { form: 'שָׁמַעְתָּ', sound: 'sha-ma-ta', gloss: 'you heard', note: 'Ayin is silent. Silent shewa.', href: '/lexicon/H8085' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word in Hebrew Jonah 2:3 is the narrator’s wayyiqtol?', answer: 'וַיֹּאמֶר. And he said.' },
      { prompt: 'Where does וַיַּעֲנֵנִי sit?', answer: 'Inside the prayer, after וַיֹּאמֶר. It is Jonah speaking, and he answered me.' },
      { prompt: 'How do you say קָרָאתִי and שָׁמַעְתָּ?', answer: 'ka-ra-tee. sha-ma-ta.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-no-quotation',
    title: 'Said, with no quotation',
    aim: 'See וַיֹּאמֶר and וַיָּקֵא in Hebrew 2:11 with no quoted words between them.',
    practices: ['וַיֹּאמֶר לַדָּג has no quoted speech', 'וַיָּקֵא continues the chain'],
    reference: 'Jonah 2:11',
    book: 'Jonah',
    chapter: 2,
    noteTitle: 'Hebrew 2:11',
    note: 'Hebrew Jonah 2:11 is the narrator. וַיֹּאמֶר and וַיָּקֵא are both wayyiqtols. The line stores no quoted words between them: the LORD, to the fish, and it vomited. A verb of saying with no quotation does not break the chain. BDB lists אמר under say. Say a-do-nai. Tsere in וַיָּקֵא is e, and the aleph is silent.',
    steps: [
      {
        title: 'He said to the fish',
        body: 'The wayyiqtol of say is here, and the reader stores no speech after it. The next verb is still the narrator.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', note: 'Say a-do-nai.', href: '/lexicon/H3068' },
          { form: 'לַדָּג', sound: 'la-dag', gloss: 'to the fish', href: '/lexicon/H1709' },
        ],
      },
      {
        title: 'And it vomited',
        body: 'וַיָּקֵא follows at once. The chain runs from said to vomited because nothing is quoted.',
        lines: [
          { form: 'וַיָּקֵא', sound: 'va-ya-ke', gloss: 'and it vomited', note: 'Tsere is e. Aleph is silent.', href: '/lexicon/H6958' },
          { form: 'אֶת יוֹנָה', sound: 'et yo-na', gloss: 'Jonah' },
          { form: 'אֶל הַיַּבָּשָׁה', sound: 'el ha-ya-ba-sha', gloss: 'to the dry land' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stands between וַיֹּאמֶר and וַיָּקֵא in Hebrew 2:11?', answer: 'יְהוָה לַדָּג. The LORD, to the fish. No quoted speech.' },
      { prompt: 'Does this וַיֹּאמֶר break the chain?', answer: 'The chain continues. וַיָּקֵא is the next wayyiqtol, and nothing is quoted.' },
      { prompt: 'How do you say וַיָּקֵא and יְהוָה?', answer: 'va-ya-ke. a-do-nai.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-forty-days',
    title: 'Forty days, a participle',
    aim: 'Stop the chain at וַיֹּאמַר, and hear נֶהְפָּכֶת as the proclamation.',
    practices: ['וַיָּחֶל וַיִּקְרָא וַיֹּאמַר are the narrator', 'נֶהְפָּכֶת is the speech'],
    reference: 'Jonah 3:4',
    book: 'Jonah',
    chapter: 3,
    noteTitle: 'Patah in this said',
    note: 'Jonah 3:4 lets the narrator run וַיָּחֶל, וַיִּקְרָא, and וַיֹּאמַר. This וַיֹּאמַר has patah, a, so the sound is va-yo-mar. The speech is עוֹד אַרְבָּעִים יוֹם וְנִינְוֵה נֶהְפָּכֶת. נֶהְפָּכֶת is a participle. Pe has a dagesh, so p. Kaf has no dagesh, so kh. The chain stops at וַיֹּאמַר.',
    steps: [
      {
        title: 'He began, he called, he said',
        body: 'Three wayyiqtols. Chet is kh. The third verb has patah under the mem.',
        lines: [
          { form: 'וַיָּחֶל', sound: 'va-ya-khel', gloss: 'and he began', note: 'Chet is kh. Tsere is e.', href: '/lexicon/H2490' },
          { form: 'וַיִּקְרָא', sound: 'va-yik-ra', gloss: 'and he called', note: 'Silent shewa. Qamats is a.', href: '/lexicon/H7121' },
          { form: 'וַיֹּאמַר', sound: 'va-yo-mar', gloss: 'and he said', note: 'Patah is a, so mar.', href: '/lexicon/H559' },
        ],
      },
      {
        title: 'The proclamation',
        body: 'After וַיֹּאמַר the words are the speech. The city’s verb is a participle. The vocal shewa under the he is a short e.',
        lines: [
          { form: 'עוֹד אַרְבָּעִים יוֹם', sound: 'od ar-ba-eem yom', gloss: 'yet forty days', note: 'Hireq-yod is ee. Silent shewa in אַרְבָּעִים.' },
          { form: 'וְנִינְוֵה נֶהְפָּכֶת', sound: 've-nee-ne-ve ne-he-pa-khet', gloss: 'and Nineveh is overthrown', note: 'Pe is p. Kaf is kh.', href: '/lexicon/H2015' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does the chain stop in Jonah 3:4?', answer: 'At וַיֹּאמַר. The proclamation follows.' },
      { prompt: 'What is נֶהְפָּכֶת in this speech?', answer: 'A participle: Nineveh overthrown. It is the speech, after וַיֹּאמַר.' },
      { prompt: 'How do you say this verse’s וַיֹּאמַר?', answer: 'va-yo-mar. The patah is a.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-decree',
    title: 'The decree’s jussives',
    aim: 'Stop the chain at וַיֹּאמֶר and לֵאמֹר, and hear אַל with yiqtol as the decree.',
    practices: ['וַיַּזְעֵק וַיֹּאמֶר are the narrator', 'אַל יִטְעֲמוּ is the speech'],
    reference: 'Jonah 3:7',
    book: 'Jonah',
    chapter: 3,
    noteTitle: 'Let them not',
    note: 'Jonah 3:7 gives the narrator וַיַּזְעֵק and וַיֹּאמֶר, then לֵאמֹר again. The decree is אַל יִטְעֲמוּ, אַל יִרְעוּ, and אַל יִשְׁתּוּ. Those are jussives. Hateph patah in יִטְעֲמוּ is a, and ayin is silent. Shureq is oo. The chain stops before these pleas. Ayin in וַיַּזְעֵק is silent, and tsere is e.',
    steps: [
      {
        title: 'He cried out and said',
        body: 'Two wayyiqtols, then saying. The decree is what follows לֵאמֹר.',
        lines: [
          { form: 'וַיַּזְעֵק', sound: 'va-yaz-ek', gloss: 'and he cried out', note: 'Ayin is silent. Tsere is e.', href: '/lexicon/H2199' },
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
          { form: 'לֵאמֹר', sound: 'le-mor', gloss: 'saying', note: 'The speech is announced again.', href: '/lexicon/H559' },
        ],
      },
      {
        title: 'Let them not taste, feed, or drink',
        body: 'Three jussives with אַל. They are the king’s speech. The narrator’s chain is not running through them.',
        lines: [
          { form: 'אַל יִטְעֲמוּ', sound: 'al yit-a-moo', gloss: 'let them not taste', note: 'Hateph patah is a. Shureq is oo.', href: '/lexicon/H2938' },
          { form: 'אַל יִרְעוּ', sound: 'al yir-oo', gloss: 'let them not feed', note: 'Ayin is silent. Shureq is oo.', href: '/lexicon/H7462' },
          { form: 'אַל יִשְׁתּוּ', sound: 'al yish-too', gloss: 'let them not drink', note: 'Shin is sh. Shureq is oo.', href: '/lexicon/H8354' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which wayyiqtols frame the decree in Jonah 3:7?', answer: 'וַיַּזְעֵק and וַיֹּאמֶר, then לֵאמֹר.' },
      { prompt: 'What are אַל יִטְעֲמוּ, אַל יִרְעוּ, and אַל יִשְׁתּוּ?', answer: 'Jussives in the speech. Let them not taste, feed, or drink.' },
      { prompt: 'How do you say וַיַּזְעֵק and יִטְעֲמוּ?', answer: 'va-yaz-ek. yit-a-moo.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-god-saw',
    title: 'The chain after the decree',
    aim: 'See the narrator’s wayyiqtols return in Jonah 3:10 after the decree-speech.',
    practices: ['וַיַּרְא and וַיִּנָּחֶם are the chain', 'שָׁבוּ is a perfect beside them'],
    reference: 'Jonah 3:10',
    book: 'Jonah',
    chapter: 3,
    noteTitle: 'The narrator again',
    note: 'The decree of 3:7 is over. Jonah 3:10 is the narrator. וַיַּרְא and וַיִּנָּחֶם are wayyiqtols, and no quotation stands between them. שָׁבוּ is a perfect in the כִּי clause, and עָשָׂה is a perfect in the אֲשֶׁר clause. Those perfects are the narrator’s, and they are the chain’s company. Chet in וַיִּנָּחֶם is kh. Ayin in וַיַּרְא is silent.',
    steps: [
      {
        title: 'He saw, he relented',
        body: 'Two wayyiqtols. God is the actor of both. The decree is no longer being spoken.',
        lines: [
          { form: 'וַיַּרְא', sound: 'va-yar', gloss: 'and he saw', note: 'Ayin is silent.', href: '/lexicon/H7200' },
          { form: 'הָאֱלֹהִים', sound: 'ha-e-lo-heem', gloss: 'God' },
          { form: 'וַיִּנָּחֶם', sound: 'va-yin-na-khem', gloss: 'and he relented', note: 'Chet is kh. Segol is e.', href: '/lexicon/H5162' },
        ],
      },
      {
        title: 'A perfect beside the chain',
        body: 'שָׁבוּ is a perfect. It tells what he saw. The כִּי clause stays with the narrator, beside the two wayyiqtols.',
        lines: [
          { form: 'כִּי שָׁבוּ', sound: 'kee sha-voo', gloss: 'that they turned', note: 'Perfect. Hireq-yod is ee. Shureq is oo. Shin is sh.', href: '/lexicon/H7725' },
          { form: 'וְלֹא עָשָׂה', sound: 've-lo a-sa', gloss: 'and he did not do it', note: 'Perfect in the narrator’s clause. Ayin is silent.', href: '/lexicon/H6213' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which wayyiqtols run in Jonah 3:10?', answer: 'וַיַּרְא and וַיִּנָּחֶם. He saw, and he relented.' },
      { prompt: 'Is there a quoted speech between them?', answer: 'No. שָׁבוּ and עָשָׂה are perfects in the narrator’s clauses.' },
      { prompt: 'How do you say וַיַּרְא and וַיִּנָּחֶם?', answer: 'va-yar. va-yin-na-khem.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-booth',
    title: 'The booth, with no speech',
    aim: 'Follow four wayyiqtols in Jonah 4:5 with no quotation between them.',
    practices: ['וַיֵּצֵא וַיֵּשֶׁב וַיַּעַשׂ וַיֵּשֶׁב', 'יִרְאֶה is a yiqtol under עַד אֲשֶׁר in the narrator’s sentence'],
    reference: 'Jonah 4:5',
    book: 'Jonah',
    chapter: 4,
    noteTitle: 'Four, then a yiqtol',
    note: 'Jonah 4:5 is the narrator. וַיֵּצֵא, וַיֵּשֶׁב, וַיַּעַשׂ, and וַיֵּשֶׁב again have no quotation between them. Bet in וַיֵּשֶׁב has no dagesh, so v. Ayin in וַיַּעַשׂ is silent, and sin is s. יִרְאֶה is a yiqtol under עַד אֲשֶׁר. It is the narrator’s until-clause. Harper’s waw-consecutive is the and-then verb of this run. Qibbuts in סֻכָּה is a short u, and kaf has a dagesh, so k.',
    steps: [
      {
        title: 'He went out, he sat, he made, he sat',
        body: 'Four wayyiqtols. No one speaks between them.',
        lines: [
          { form: 'וַיֵּצֵא', sound: 'va-ye-tse', gloss: 'and he went out', href: '/lexicon/H3318' },
          { form: 'וַיֵּשֶׁב', sound: 'va-ye-shev', gloss: 'and he sat', note: 'Bet has no dagesh, so v. The first sitting.', href: '/lexicon/H3427' },
          { form: 'וַיַּעַשׂ', sound: 'va-ya-as', gloss: 'and he made', note: 'Ayin is silent. Sin is s.', href: '/lexicon/H6213' },
          { form: 'סֻכָּה', sound: 'su-ka', gloss: 'a booth', note: 'Qibbuts is a short u. Kaf is k.' },
          { form: 'וַיֵּשֶׁב', sound: 'va-ye-shev', gloss: 'and he sat', note: 'The second sitting, under the booth.', href: '/lexicon/H3427' },
        ],
      },
      {
        title: 'Until he should see',
        body: 'יִרְאֶה is a yiqtol. עַד אֲשֶׁר keeps it in the narrator’s sentence, after the four wayyiqtols.',
        lines: [
          { form: 'עַד אֲשֶׁר', sound: 'ad a-sher', gloss: 'until' },
          { form: 'יִרְאֶה', sound: 'yir-e', gloss: 'he should see', note: 'Yiqtol. Silent shewa. Segol is e.', href: '/lexicon/H7200' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which four wayyiqtols run in Jonah 4:5?', answer: 'וַיֵּצֵא, וַיֵּשֶׁב, וַיַּעַשׂ, and וַיֵּשֶׁב.' },
      { prompt: 'What is יִרְאֶה doing in the verse?', answer: 'It is a yiqtol under עַד אֲשֶׁר, in the narrator’s sentence, after the four wayyiqtols.' },
      { prompt: 'How do you say וַיֵּשֶׁב and וַיַּעַשׂ?', answer: 'va-ye-shev. va-ya-as.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-ending',
    title: 'The book ends in speech',
    aim: 'See Jonah 4:10–11 stay in speech after וַיֹּאמֶר, through to the last verse.',
    practices: ['וַיֹּאמֶר is the last narrator wayyiqtol', 'חַסְתָּ is a perfect and אָחוּס is a yiqtol'],
    reference: 'Jonah 4:10',
    book: 'Jonah',
    chapter: 4,
    noteTitle: 'No wayyiqtol after this said',
    note: 'Jonah 4:10 opens with the narrator’s וַיֹּאמֶר. The speech runs through 4:11 and the book ends there. חַסְתָּ and יָדַע are perfects. אָחוּס is a yiqtol. וַאֲנִי is and I, with hateph patah, a. Chet is kh. Shureq in אָחוּס is oo. No wayyiqtol follows וַיֹּאמֶר. Say a-do-nai.',
    steps: [
      {
        title: 'He said, and the speech begins',
        body: 'One wayyiqtol. The name speaks. The rest of this piece is that speech.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', note: 'Say a-do-nai.', href: '/lexicon/H3068' },
          { form: 'אַתָּה חַסְתָּ', sound: 'at-ta khas-ta', gloss: 'you pitied', note: 'Chet is kh. Silent shewa. Perfect.', href: '/lexicon/H2347' },
        ],
      },
      {
        title: 'And I, through the last verse',
        body: 'Jonah 4:11 continues the same speech. וַאֲנִי is the speaker. אָחוּס is a yiqtol. יָדַע is a perfect. The chapter has no later wayyiqtol.',
        lines: [
          { form: 'וַאֲנִי', sound: 'va-a-nee', gloss: 'and I', note: 'Hateph patah is a. Hireq-yod is ee. Jonah 4:11.', href: '/lexicon/H589' },
          { form: 'לֹא אָחוּס', sound: 'lo a-khoos', gloss: 'I do not pity', note: 'Yiqtol. Chet is kh. Shureq is oo.', href: '/lexicon/H2347' },
          { form: 'לֹא יָדַע', sound: 'lo ya-da', gloss: 'he does not know', note: 'Perfect. Ayin is silent.', href: '/lexicon/H3045' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the last narrator wayyiqtol of the book?', answer: 'וַיֹּאמֶר in Jonah 4:10. And the LORD said.' },
      { prompt: 'What verbs does the speech use after that?', answer: 'Perfects such as חַסְתָּ and יָדַע, and the yiqtol אָחוּס. No further wayyiqtol.' },
      { prompt: 'How do you say חַסְתָּ and אָחוּס?', answer: 'khas-ta. a-khoos.' },
    ],
  }),
  researchLesson({
    slug: 'res-jon-answer',
    title: 'Where the chain runs',
    aim: 'Answer from the pieces already read: where the narrator’s wayyiqtol chain runs, and where a speech breaks it.',
    practices: ['The chain runs where no quotation stands between wayyiqtols', 'Speech after לֵאמֹר or וַיֹּאמֶר leaves that chain'],
    reference: 'Jonah 4:11',
    book: 'Jonah',
    chapter: 4,
    noteTitle: 'The answer',
    note: 'The narrator’s wayyiqtol chain opens with וַיְהִי in Jonah 1:1 and stops at לֵאמֹר, then runs with no quotation between the verbs in 1:3, from וַיַּפִּלוּ to וַיִּפֹּל in 1:7, through וַיִּשְׂאוּ וַיְטִלֻהוּ וַיַּעֲמֹד in 1:15, from וַיֹּאמֶר to וַיָּקֵא in 2:11, through וַיַּרְא and וַיִּנָּחֶם in 3:10, and through וַיֵּצֵא וַיֵּשֶׁב וַיַּעַשׂ וַיֵּשֶׁב in 4:5. Speech breaks that chain in the imperatives of 1:2 and 1:6, in וַהֲטִילֻנִי of 1:12, in the jussives of 1:14 and of 3:7, and in נֶהְפָּכֶת after וַיֹּאמַר in 3:4. וַיַּעֲנֵנִי in 2:3 is a wayyiqtol inside the prayer, after וַיֹּאמֶר, and after וַיֹּאמֶר in 4:10 the book stays in speech through חַסְתָּ and אָחוּס, with no further wayyiqtol.',
    steps: [
      {
        title: 'Where it runs',
        body: 'These are the stretches already read, and only those. Each is wayyiqtol after wayyiqtol, with no quotation between the verbs.',
        lines: [
          { form: 'וַיָּקָם … וַיֵּרֶד', sound: 'va-ya-kom … va-ye-red', gloss: 'Jonah 1:3, from he rose through he went down' },
          { form: 'וַיַּפִּלוּ … וַיִּפֹּל', sound: 'va-ya-pi-loo … va-yi-pol', gloss: 'Jonah 1:7, they cast, and it fell' },
          { form: 'וַיִּשְׂאוּ … וַיַּעֲמֹד', sound: 'va-yis-oo … va-ya-a-mod', gloss: 'Jonah 1:15, they lifted, and the sea stood' },
          { form: 'וַיֹּאמֶר … וַיָּקֵא', sound: 'va-yo-mer … va-ya-ke', gloss: 'Hebrew 2:11, he said, and it vomited, with no quotation' },
          { form: 'וַיַּרְא … וַיִּנָּחֶם', sound: 'va-yar … va-yin-na-khem', gloss: 'Jonah 3:10, he saw, and he relented' },
          { form: 'וַיֵּצֵא … וַיֵּשֶׁב', sound: 'va-ye-tse … va-ye-shev', gloss: 'Jonah 4:5, he went out, and he sat' },
        ],
      },
      {
        title: 'Where a speech breaks it',
        body: 'After לֵאמֹר, or after וַיֹּאמֶר and וַיֹּאמְרוּ, the next words already read are commands, jussives, or a participle. וַהֲטִילֻנִי is one of those commands.',
        lines: [
          { form: 'קוּם לֵךְ', sound: 'koom lekh', gloss: 'Jonah 1:2, arise, go' },
          { form: 'קוּם קְרָא', sound: 'koom ke-ra', gloss: 'Jonah 1:6, arise, call' },
          { form: 'וַהֲטִילֻנִי', sound: 'va-ha-tee-lu-nee', gloss: 'Jonah 1:12, and hurl me, inside the speech' },
          { form: 'אַל נָא נֹאבְדָה', sound: 'al na no-ve-da', gloss: 'Jonah 1:14, let us not perish' },
          { form: 'נֶהְפָּכֶת', sound: 'ne-he-pa-khet', gloss: 'Jonah 3:4, overthrown, after וַיֹּאמַר' },
          { form: 'אַל יִטְעֲמוּ', sound: 'al yit-a-moo', gloss: 'Jonah 3:7, let them not taste' },
        ],
      },
      {
        title: 'Inside the prayer, and at the end',
        body: 'וַיַּעֲנֵנִי is a wayyiqtol, and the prayer of Hebrew 2:3 holds it after וַיֹּאמֶר. The book’s last wayyiqtol is וַיֹּאמֶר in 4:10. חַסְתָּ and אָחוּס carry the speech through 4:11.',
        lines: [
          { form: 'וַיַּעֲנֵנִי', sound: 'va-ya-a-ne-nee', gloss: 'Hebrew 2:3, and he answered me, inside the prayer' },
          { form: 'חַסְתָּ', sound: 'khas-ta', gloss: 'Jonah 4:10, you pitied' },
          { form: 'אָחוּס', sound: 'a-khoos', gloss: 'Jonah 4:11, I pity' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does the narrator’s wayyiqtol chain run?', answer: 'Where wayyiqtol follows wayyiqtol with no quotation between them: Jonah 1:3, the lots in 1:7, the hurling in 1:15, said and vomited in Hebrew 2:11, God saw and relented in 3:10, and the booth verbs in 4:5. It opens with וַיְהִי in 1:1 and stops at לֵאמֹר.' },
      { prompt: 'Where does a speech break it?', answer: 'After לֵאמֹר or after וַיֹּאמֶר and וַיֹּאמְרוּ: the commands of 1:2 and 1:6, וַהֲטִילֻנִי in 1:12, the jussives of 1:14 and 3:7, and נֶהְפָּכֶת in 3:4. The book ends in that speech, from 4:10 through אָחוּס in 4:11.' },
      { prompt: 'What is וַיַּעֲנֵנִי, if it is a wayyiqtol?', answer: 'It sits inside the prayer of Hebrew 2:3, after וַיֹּאמֶר. Jonah is the one speaking. The narrator’s chain is the run of wayyiqtols outside that speech.' },
    ],
  }),
]
