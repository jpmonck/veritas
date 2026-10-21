import type { CourseLesson, LessonCheck, LessonStep } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

function workbenchLesson(spec: {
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
    stageId: 'workbench',
    notes: [{ title: spec.noteTitle, body: spec.note }],
    steps: spec.steps,
    checks: spec.checks,
  }
}

export const hebrewWorkbenchLessons: CourseLesson[] = [
  workbenchLesson({
    slug: 'wb-gen12-said',
    title: 'The LORD said',
    aim: 'Ask one question of the opening of the call: is the first verb a wayyiqtol?',
    practices: ['One question: wayyiqtol or not'],
    reference: 'Genesis 12:1',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'Haran',
    note: 'Abram is still in Haran. The call begins with this line. Say a-do-nai for the name.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is וַיֹּאמֶר a wayyiqtol?',
        lines: [
          { form: 'וַיֹּאמֶר יְהוָה אֶל אַבְרָם', sound: 'va-yo-mer a-do-nai el av-ram', gloss: 'And the LORD said to Abram' },
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is וַיֹּאמֶר a wayyiqtol?', answer: 'Yes. And he said. Davidson calls the verb with patah under the vav the waw-consecutive.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-go',
    title: 'Go from your land',
    aim: 'Ask one question of the command in the call: is לֶךְ a wayyiqtol?',
    practices: ['One question: wayyiqtol or not'],
    reference: 'Genesis 12:1',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'The command',
    note: 'The speech after the opening verb tells Abram to leave. Final kaf is kh.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is לֶךְ a wayyiqtol?',
        lines: [
          { form: 'לֶךְ מֵאַרְצְךָ', sound: 'lekh me-ar-tse-kha', gloss: 'Go from your land' },
          { form: 'לֶךְ', sound: 'lekh', gloss: 'go', href: '/lexicon/H3212' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is לֶךְ a wayyiqtol?', answer: 'No. It is a command: go. The sound is lekh.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-land',
    title: 'From your land',
    aim: 'Ask one question of מֵאַרְצְךָ: is the land-word construct?',
    practices: ['One question: construct or not'],
    reference: 'Genesis 12:1',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'Land',
    note: 'The command names what Abram is to leave. The suffix is your.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is אַרְצְ construct?',
        lines: [
          { form: 'מֵאַרְצְךָ', sound: 'me-ar-tse-kha', gloss: 'from your land', href: '/lexicon/H776' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is אַרְצְ construct?', answer: 'Yes. Your land. It is bound to the suffix. BDB lists the absolute as אֶרֶץ.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-show',
    title: 'I will show you',
    aim: 'Ask the stem of אַרְאֶךָּ.',
    practices: ['One question: the stem'],
    reference: 'Genesis 12:1',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'The land ahead',
    note: 'The call ends by pointing Abram to a land still unnamed. The final kaf has a dagesh, so k.',
    steps: [
      {
        title: 'The line',
        body: 'Say the word. Then answer the one question: what stem is אַרְאֶךָּ?',
        lines: [
          { form: 'אַרְאֶךָּ', sound: 'ar-e-ka', gloss: 'I will show you', href: '/lexicon/H7200' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is אַרְאֶךָּ?', answer: 'Hiphil. I will show you. Gesenius–Kautzsch–Cowley class this imperfect, with the ה hidden, as hiphil.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-nation',
    title: 'A great nation',
    aim: 'Ask one question of the promise: is וְאֶעֶשְׂךָ a wayyiqtol?',
    practices: ['One question: wayyiqtol or not'],
    reference: 'Genesis 12:2',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'The promise',
    note: 'The speech continues. Sin is s. Ayin is silent. The final kaf has no dagesh, so kh.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is וְאֶעֶשְׂךָ a wayyiqtol?',
        lines: [
          { form: 'וְאֶעֶשְׂךָ לְגוֹי גָּדוֹל', sound: 've-e-es-kha le-goy ga-dol', gloss: 'I will make you a great nation' },
          { form: 'וְאֶעֶשְׂךָ', sound: 've-e-es-kha', gloss: 'I will make you', href: '/lexicon/H6213' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is וְאֶעֶשְׂךָ a wayyiqtol?', answer: 'No. The vav has shewa. I will make you.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-bless',
    title: 'I will bless you',
    aim: 'Ask one question of וַאֲבָרֶכְךָ: is it a wayyiqtol?',
    practices: ['One question: wayyiqtol or not'],
    reference: 'Genesis 12:2',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'Blessing',
    note: 'The promise turns to blessing. Hateph patah is a. Bet has no dagesh, so v.',
    steps: [
      {
        title: 'The line',
        body: 'Say the word. Then answer the one question: is וַאֲבָרֶכְךָ a wayyiqtol?',
        lines: [
          { form: 'וַאֲבָרֶכְךָ', sound: 'va-a-va-rekh-kha', gloss: 'and I will bless you', href: '/lexicon/H1288' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is וַאֲבָרֶכְךָ a wayyiqtol?', answer: 'Yes. And I will bless you. Harper’s waw-consecutive is this vav with patah.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-be',
    title: 'Be a blessing',
    aim: 'Ask the stem of וֶהְיֵה.',
    practices: ['One question: the stem'],
    reference: 'Genesis 12:2',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'The charge',
    note: 'The promise closes on what Abram is to be. The vav before he has segol.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: what stem is וֶהְיֵה?',
        lines: [
          { form: 'וֶהְיֵה בְּרָכָה', sound: 've-he-ye be-ra-kha', gloss: 'and be a blessing' },
          { form: 'וֶהְיֵה', sound: 've-he-ye', gloss: 'and be', href: '/lexicon/H1961' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וֶהְיֵה?', answer: 'Qal. A command: be.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-curse',
    title: 'The one who curses you',
    aim: 'Ask the stem of מְקַלֶּלְךָ.',
    practices: ['One question: the stem'],
    reference: 'Genesis 12:3',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'The other side',
    note: 'Blessing was named first. This word names the opposite. Qof is k.',
    steps: [
      {
        title: 'The line',
        body: 'Say the word. Then answer the one question: what stem is מְקַלֶּלְךָ?',
        lines: [
          { form: 'וּמְקַלֶּלְךָ', sound: 'oo-me-kal-lel-kha', gloss: 'and the one who curses you', href: '/lexicon/H7043' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is מְקַלֶּלְךָ?', answer: 'Piel. The one who curses you.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-families',
    title: 'Families of the ground',
    aim: 'Ask one question of מִשְׁפְּחֹת: is it construct?',
    practices: ['One question: construct or not'],
    reference: 'Genesis 12:3',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'The ground',
    note: 'The promise reaches past Abram to the families. Chet is kh. Pe has a dagesh, so p.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is מִשְׁפְּחֹת construct?',
        lines: [
          { form: 'מִשְׁפְּחֹת הָאֲדָמָה', sound: 'mish-pe-khot ha-a-da-ma', gloss: 'the families of the ground' },
          { form: 'מִשְׁפְּחֹת', sound: 'mish-pe-khot', gloss: 'families', href: '/lexicon/H4940' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is מִשְׁפְּחֹת construct?', answer: 'Yes. Families of the ground. Davidson calls this bound form the construct.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-blessed',
    title: 'They will be blessed',
    aim: 'Ask the stem of נִבְרְכוּ.',
    practices: ['One question: the stem'],
    reference: 'Genesis 12:3',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'In you',
    note: 'The families are the ones named with this verb. Bet has no dagesh, so v. Kaf has no dagesh, so kh.',
    steps: [
      {
        title: 'The line',
        body: 'Say the word. Then answer the one question: what stem is נִבְרְכוּ?',
        lines: [
          { form: 'וְנִבְרְכוּ', sound: 've-niv-re-khu', gloss: 'and they will be blessed', href: '/lexicon/H1288' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is נִבְרְכוּ?', answer: 'Niphal. And they will be blessed. BDB gives the niphal of ברך as be blessed.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-went',
    title: 'Abram went',
    aim: 'Ask one question of the narrator’s next verb: is וַיֵּלֶךְ a wayyiqtol?',
    practices: ['One question: wayyiqtol or not'],
    reference: 'Genesis 12:4',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'He leaves',
    note: 'The speech is over. The story moves. Final kaf is kh.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is וַיֵּלֶךְ a wayyiqtol?',
        lines: [
          { form: 'וַיֵּלֶךְ אַבְרָם', sound: 'va-ye-lekh av-ram', gloss: 'And Abram went' },
          { form: 'וַיֵּלֶךְ', sound: 'va-ye-lekh', gloss: 'and he went', href: '/lexicon/H3212' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is וַיֵּלֶךְ a wayyiqtol?', answer: 'Yes. And he went.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-appeared',
    title: 'The LORD appeared',
    aim: 'Ask the stem of וַיֵּרָא.',
    practices: ['One question: the stem'],
    reference: 'Genesis 12:7',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'Shechem',
    note: 'The LORD meets Abram in the land. Say a-do-nai for the name.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: what stem is וַיֵּרָא?',
        lines: [
          { form: 'וַיֵּרָא יְהוָה אֶל אַבְרָם', sound: 'va-ye-ra a-do-nai el av-ram', gloss: 'And the LORD appeared to Abram' },
          { form: 'וַיֵּרָא', sound: 'va-ye-ra', gloss: 'and he appeared', href: '/lexicon/H7200' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַיֵּרָא?', answer: 'Niphal. He appeared.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-seed',
    title: 'To your seed',
    aim: 'Ask one question of לְזַרְעֲךָ: is the seed-word construct?',
    practices: ['One question: construct or not'],
    reference: 'Genesis 12:7',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'The gift',
    note: 'The land is given, and the receiver is named in one word. Ayin is silent. Hateph patah is a.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is זַרְעֲ construct?',
        lines: [
          { form: 'לְזַרְעֲךָ אֶתֵּן', sound: 'le-zar-a-kha e-ten', gloss: 'to your seed I will give' },
          { form: 'לְזַרְעֲךָ', sound: 'le-zar-a-kha', gloss: 'to your seed', href: '/lexicon/H2233' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is זַרְעֲ construct?', answer: 'Yes. Your seed. It is bound to the suffix.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-altar',
    title: 'He built an altar',
    aim: 'Ask who the subject of וַיִּבֶן is.',
    practices: ['One question: who the subject is'],
    reference: 'Genesis 12:7',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'The altar',
    note: 'An altar is raised there. The patah under the final chet is furtive: akh, not kha.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: who is the subject of וַיִּבֶן?',
        lines: [
          { form: 'וַיִּבֶן שָׁם מִזְבֵּחַ', sound: 'va-yi-ven sham miz-be-akh', gloss: 'and he built an altar there' },
          { form: 'וַיִּבֶן', sound: 'va-yi-ven', gloss: 'and he built', href: '/lexicon/H1129' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is the subject of וַיִּבֶן?', answer: 'Abram. He is not renamed on this clause. The altar is what he built.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-famine',
    title: 'A famine in the land',
    aim: 'Ask one question of וַיְהִי: is it a wayyiqtol?',
    practices: ['One question: wayyiqtol or not'],
    reference: 'Genesis 12:10',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'The land fails',
    note: 'The journey is no longer only a promise. Hireq-yod is ee. Ayin is silent.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is וַיְהִי a wayyiqtol?',
        lines: [
          { form: 'וַיְהִי רָעָב בָּאָרֶץ', sound: 'va-ye-hee ra-av ba-a-rets', gloss: 'And there was a famine in the land' },
          { form: 'וַיְהִי', sound: 'va-ye-hee', gloss: 'and it was', href: '/lexicon/H1961' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is וַיְהִי a wayyiqtol?', answer: 'Yes. And there was.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-tested',
    title: 'God tested Abraham',
    aim: 'Ask one question of נִסָּה: is it a wayyiqtol?',
    practices: ['One question: wayyiqtol or not'],
    reference: 'Genesis 22:1',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'After these things',
    note: 'The binding opens with a test. Hateph segol is e.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is נִסָּה a wayyiqtol?',
        lines: [
          { form: 'וְהָאֱלֹהִים נִסָּה אֶת אַבְרָהָם', sound: 've-ha-e-lo-heem ni-sa et av-ra-ham', gloss: 'And God tested Abraham' },
          { form: 'נִסָּה', sound: 'ni-sa', gloss: 'he tested', href: '/lexicon/H5254' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is נִסָּה a wayyiqtol?', answer: 'No. It is a perfect: he tested.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-here',
    title: 'Here I am',
    aim: 'Ask who the subject of הִנֵּנִי is.',
    practices: ['One question: who the subject is'],
    reference: 'Genesis 22:1',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'The answer',
    note: 'A name is called. Someone answers with this word.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: who is the subject of הִנֵּנִי?',
        lines: [
          { form: 'וַיֹּאמֶר הִנֵּנִי', sound: 'va-yo-mer hin-ne-nee', gloss: 'And he said, Here I am' },
          { form: 'הִנֵּנִי', sound: 'hin-ne-nee', gloss: 'here I am', href: '/lexicon/H2009' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is the subject of הִנֵּנִי?', answer: 'Abraham. Here I am. He answers when his name is called.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-only',
    title: 'Your only son',
    aim: 'Ask one question of יְחִידְךָ: is it construct?',
    practices: ['One question: construct or not'],
    reference: 'Genesis 22:2',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'The son',
    note: 'The command names the son twice. Chet is kh. Hireq-yod is ee.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is יְחִידְ construct?',
        lines: [
          { form: 'בִּנְךָ אֶת יְחִידְךָ', sound: 'bin-kha et ye-khee-de-kha', gloss: 'your son, your only one' },
          { form: 'יְחִידְךָ', sound: 'ye-khee-de-kha', gloss: 'your only one', href: '/lexicon/H3173' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is יְחִידְ construct?', answer: 'Yes. Your only one. It is bound to the suffix.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-offer',
    title: 'Offer him up',
    aim: 'Ask the stem of הַעֲלֵהוּ.',
    practices: ['One question: the stem'],
    reference: 'Genesis 22:2',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'Moriah',
    note: 'The son is to be taken to a mountain. Ayin is silent. Hateph patah is a.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: what stem is הַעֲלֵהוּ?',
        lines: [
          { form: 'וְהַעֲלֵהוּ שָׁם לְעֹלָה', sound: 've-ha-a-le-hu sham le-o-la', gloss: 'and offer him up there as a burnt offering' },
          { form: 'וְהַעֲלֵהוּ', sound: 've-ha-a-le-hu', gloss: 'and offer him up', href: '/lexicon/H5927' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is הַעֲלֵהוּ?', answer: 'Hiphil. Offer him up.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-early',
    title: 'He rose early',
    aim: 'Ask the stem of וַיַּשְׁכֵּם.',
    practices: ['One question: the stem'],
    reference: 'Genesis 22:3',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'Morning',
    note: 'The next scene is the morning of the journey. Kaf has a dagesh, so k.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: what stem is וַיַּשְׁכֵּם?',
        lines: [
          { form: 'וַיַּשְׁכֵּם אַבְרָהָם בַּבֹּקֶר', sound: 'va-yash-kem av-ra-ham ba-bo-ker', gloss: 'And Abraham rose early in the morning' },
          { form: 'וַיַּשְׁכֵּם', sound: 'va-yash-kem', gloss: 'and he rose early', href: '/lexicon/H7925' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַיַּשְׁכֵּם?', answer: 'Hiphil. He rose early.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-two',
    title: 'Two young men',
    aim: 'Ask one question of שְׁנֵי: is it construct?',
    practices: ['One question: construct or not'],
    reference: 'Genesis 22:3',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'The company',
    note: 'Two servants go with the father and the son. Ayin is silent.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is שְׁנֵי construct?',
        lines: [
          { form: 'שְׁנֵי נְעָרָיו', sound: 'she-ne ne-a-rav', gloss: 'his two young men' },
          { form: 'שְׁנֵי', sound: 'she-ne', gloss: 'two', href: '/lexicon/H8147' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is שְׁנֵי construct?', answer: 'Yes. Two of his young men. The absolute is שְׁנַיִם.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-we',
    title: 'We will go',
    aim: 'Ask one question of נֵלְכָה: is it a wayyiqtol?',
    practices: ['One question: wayyiqtol or not'],
    reference: 'Genesis 22:5',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'Stay here',
    note: 'Abraham speaks to the young men and leaves them with the donkey. Chet is kh.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is נֵלְכָה a wayyiqtol?',
        lines: [
          { form: 'נֵלְכָה עַד כֹּה וְנִשְׁתַּחֲוֶה וְנָשׁוּבָה', sound: 'ne-le-kha ad ko ve-nish-ta-kha-ve ve-na-shu-va', gloss: 'we will go as far as there, and we will bow, and we will return' },
          { form: 'נֵלְכָה', sound: 'ne-le-kha', gloss: 'we will go', href: '/lexicon/H3212' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is נֵלְכָה a wayyiqtol?', answer: 'No. We will go. It stands in the speech.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-wood',
    title: 'Wood of the offering',
    aim: 'Ask one question of עֲצֵי: is it construct?',
    practices: ['One question: construct or not'],
    reference: 'Genesis 22:6',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'The wood',
    note: 'Father and son walk on alone. The wood is on the son. Ayin is silent. Hateph patah is a.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is עֲצֵי construct?',
        lines: [
          { form: 'עֲצֵי הָעֹלָה', sound: 'a-tse ha-o-la', gloss: 'the wood of the burnt offering' },
          { form: 'עֲצֵי', sound: 'a-tse', gloss: 'wood', href: '/lexicon/H6086' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is עֲצֵי construct?', answer: 'Yes. Wood of the burnt offering. The absolute plural is עֵצִים.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-see',
    title: 'God will see',
    aim: 'Ask the stem of יִרְאֶה.',
    practices: ['One question: the stem'],
    reference: 'Genesis 22:8',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'The lamb',
    note: 'Isaac has asked about the lamb. Abraham answers. Sin is s. Aleph is silent.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: what stem is יִרְאֶה?',
        lines: [
          { form: 'אֱלֹהִים יִרְאֶה לּוֹ הַשֶּׂה', sound: 'e-lo-heem yir-e lo ha-se', gloss: 'God will see to the lamb' },
          { form: 'יִרְאֶה', sound: 'yir-e', gloss: 'he will see', href: '/lexicon/H7200' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is יִרְאֶה?', answer: 'Qal. He will see.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-bound',
    title: 'He bound Isaac',
    aim: 'Ask who the subject of וַיַּעֲקֹד is.',
    practices: ['One question: who the subject is'],
    reference: 'Genesis 22:9',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'The altar',
    note: 'They have reached the place. Ayin is silent. Hateph patah is a. Qof is k.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: who is the subject of וַיַּעֲקֹד?',
        lines: [
          { form: 'וַיַּעֲקֹד אֶת יִצְחָק בְּנוֹ', sound: 'va-ya-a-kod et yits-khak be-no', gloss: 'and he bound Isaac his son' },
          { form: 'וַיַּעֲקֹד', sound: 'va-ya-a-kod', gloss: 'and he bound', href: '/lexicon/H6123' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is the subject of וַיַּעֲקֹד?', answer: 'Abraham. He is named earlier in the verse, not on this clause.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-knife',
    title: 'To slaughter',
    aim: 'Ask one question of לִשְׁחֹט: is it an infinitive construct?',
    practices: ['One question: construct or not'],
    reference: 'Genesis 22:10',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'The knife',
    note: 'The hand takes the knife. Chet is kh. Holem is o.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is לִשְׁחֹט an infinitive construct?',
        lines: [
          { form: 'לִשְׁחֹט אֶת בְּנוֹ', sound: 'lish-khot et be-no', gloss: 'to slaughter his son' },
          { form: 'לִשְׁחֹט', sound: 'lish-khot', gloss: 'to slaughter', href: '/lexicon/H7819' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is לִשְׁחֹט an infinitive construct?', answer: 'Yes. To slaughter. The lamed is to.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-angel',
    title: 'The angel of the LORD',
    aim: 'Ask one question of מַלְאַךְ: is it construct?',
    practices: ['One question: construct or not'],
    reference: 'Genesis 22:11',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'From heaven',
    note: 'A voice comes from heaven. Say a-do-nai for the name. Final kaf is kh.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is מַלְאַךְ construct?',
        lines: [
          { form: 'מַלְאַךְ יְהוָה', sound: 'mal-akh a-do-nai', gloss: 'the angel of the LORD' },
          { form: 'מַלְאַךְ', sound: 'mal-akh', gloss: 'angel', href: '/lexicon/H4397' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is מַלְאַךְ construct?', answer: 'Yes. Angel of the LORD. The absolute is מַלְאָךְ.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-hand',
    title: 'Do not stretch out your hand',
    aim: 'Ask one question of תִּשְׁלַח: is it a wayyiqtol?',
    practices: ['One question: wayyiqtol or not'],
    reference: 'Genesis 22:12',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'Stop',
    note: 'The voice stops the hand. Final kaf is kh.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: is תִּשְׁלַח a wayyiqtol?',
        lines: [
          { form: 'אַל תִּשְׁלַח יָדְךָ', sound: 'al tish-lakh ya-de-kha', gloss: 'Do not stretch out your hand' },
          { form: 'תִּשְׁלַח', sound: 'tish-lakh', gloss: 'stretch out', href: '/lexicon/H7971' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is תִּשְׁלַח a wayyiqtol?', answer: 'No. Do not stretch out your hand. There is no vav on the verb.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-ram',
    title: 'Caught in the thicket',
    aim: 'Ask the stem of נֶאֱחַז.',
    practices: ['One question: the stem'],
    reference: 'Genesis 22:13',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'The ram',
    note: 'Abraham lifts his eyes. Hateph segol is e. Chet is kh. Final kaf is kh.',
    steps: [
      {
        title: 'The line',
        body: 'Say the line. Then answer the one question: what stem is נֶאֱחַז?',
        lines: [
          { form: 'נֶאֱחַז בַּסְּבַךְ', sound: 'ne-e-khaz ba-se-vakh', gloss: 'caught in the thicket' },
          { form: 'נֶאֱחַז', sound: 'ne-e-khaz', gloss: 'caught', href: '/lexicon/H270' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is נֶאֱחַז?', answer: 'Niphal. Caught. Gesenius–Kautzsch–Cowley take the prefixed nun as the niphal.' },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen12-teach',
    title: 'Teach the call',
    aim: 'Teach Genesis 12:1 as a Reader lesson: say the line, name the words, and stop.',
    practices: ['Say it', 'Name the words', 'Stop'],
    reference: 'Genesis 12:1',
    book: 'Genesis',
    chapter: 12,
    noteTitle: 'Teach it',
    note: 'A Reader lesson says the line, names the words, and stops. Do that with this line, aloud.',
    steps: [
      {
        title: 'The line',
        body: 'Teach this line as a Reader lesson. Say it. Name the words. Stop.',
        lines: [
          { form: 'לֶךְ מֵאַרְצְךָ וּמִמּוֹלַדְתְּךָ וּמִבֵּית אָבִיךָ', sound: 'lekh me-ar-tse-kha oo-mi-mo-lad-te-kha oo-mi-bet a-vee-kha', gloss: 'Go from your land, and from your kindred, and from your father’s house' },
        ],
      },
    ],
    checks: [
      {
        prompt: 'You taught the line. Which words did you name, and where did you stop?',
        answer: 'לֶךְ go. מֵאַרְצְךָ from your land. וּמִמּוֹלַדְתְּךָ and from your kindred. וּמִבֵּית and from the house. אָבִיךָ of your father. Then stop.',
      },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-teach-lamb',
    title: 'Teach the lamb',
    aim: 'Teach Genesis 22:8 as a Reader lesson: say the line, name the words, and stop.',
    practices: ['Say it', 'Name the words', 'Stop'],
    reference: 'Genesis 22:8',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'Teach it',
    note: 'Say the line a Reader would say. Name each word. Do not go on.',
    steps: [
      {
        title: 'The line',
        body: 'Teach this line as a Reader lesson. Say it. Name the words. Stop.',
        lines: [
          { form: 'אֱלֹהִים יִרְאֶה לּוֹ הַשֶּׂה לְעֹלָה', sound: 'e-lo-heem yir-e lo ha-se le-o-la', gloss: 'God will see to the lamb for a burnt offering' },
        ],
      },
    ],
    checks: [
      {
        prompt: 'You taught the line. Which words did you name, and where did you stop?',
        answer: 'אֱלֹהִים God. יִרְאֶה he will see. הַשֶּׂה the lamb. לְעֹלָה for a burnt offering. Then stop.',
      },
    ],
  }),
  workbenchLesson({
    slug: 'wb-gen22-teach-name',
    title: 'Teach the name',
    aim: 'Teach Genesis 22:14 as a Reader lesson: say the line, name the words, and stop.',
    practices: ['Say it', 'Name the words', 'Stop'],
    reference: 'Genesis 22:14',
    book: 'Genesis',
    chapter: 22,
    noteTitle: 'Teach it',
    note: 'The place receives a name. Say that name as a Reader lesson, then stop. The name is a-do-nai.',
    steps: [
      {
        title: 'The line',
        body: 'Teach this line as a Reader lesson. Say it. Name the words. Stop.',
        lines: [
          { form: 'יְהוָה יִרְאֶה', sound: 'a-do-nai yir-e', gloss: 'The LORD will see' },
        ],
      },
    ],
    checks: [
      {
        prompt: 'You taught the line. Which words did you name, and where did you stop?',
        answer: 'יְהוָה the LORD, said a-do-nai. יִרְאֶה he will see. Then stop.',
      },
    ],
  }),
]
