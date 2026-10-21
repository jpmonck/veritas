import type { CourseLesson, LessonCheck, LessonStep } from './types'

function readDaniel(chapter: number): string {
  return `/word/read?book=Daniel&chapter=${chapter}&translation=ESV`
}

function readEzra(chapter: number): string {
  return `/word/read?book=Ezra&chapter=${chapter}&translation=ESV`
}

function workbench(spec: {
  slug: string
  title: string
  aim: string
  practices: string[]
  passage: { reference: string; href: string }
  noteTitle: string
  note: string
  line: { form: string; sound: string; gloss: string; ask: string }
  checks: LessonCheck[]
}): CourseLesson {
  const step: LessonStep = {
    title: 'Say the line',
    body: 'Say the line aloud.',
    lines: [
      {
        form: spec.line.form,
        sound: spec.line.sound,
        gloss: spec.line.gloss,
        note: spec.line.ask,
      },
    ],
  }
  return {
    slug: spec.slug,
    title: spec.title,
    aim: spec.aim,
    practices: spec.practices,
    passage: spec.passage,
    status: 'ready',
    stageId: 'workbench',
    notes: [{ title: spec.noteTitle, body: spec.note }],
    steps: [step],
    checks: spec.checks,
  }
}

export const aramaicWorkbenchLessons: CourseLesson[] = [
  workbench({
    slug: 'wb-before-the-king',
    title: 'Before the king',
    aim: 'Decide whether מַלְכָּא is determined or absolute.',
    practices: ['Determined or absolute'],
    passage: { reference: 'Daniel 2:10', href: readDaniel(2) },
    noteTitle: 'They answer',
    note: 'The Chaldeans are answering. Daniel 2:10.',
    line: {
      form: 'עֲנוֹ כַשְׂדָּיֵא קֳדָם מַלְכָּא',
      sound: 'a-no khas-da-ay ko-dam mal-ka',
      gloss: 'the Chaldeans answered before the king',
      ask: 'Is מַלְכָּא determined or absolute?',
    },
    checks: [
      {
        prompt: 'Is מַלְכָּא determined or absolute?',
        answer: 'Determined. The king they are answering. The final aleph marks that state.',
      },
    ],
  }),
  workbench({
    slug: 'wb-any-king',
    title: 'Under any',
    aim: 'Decide whether מֶלֶךְ is determined or absolute.',
    practices: ['Determined or absolute'],
    passage: { reference: 'Daniel 2:10', href: readDaniel(2) },
    noteTitle: 'The answer goes on',
    note: 'The same verse continues after the king in front of them. Daniel 2:10.',
    line: {
      form: 'כָּל מֶלֶךְ רַב וְשַׁלִּיט',
      sound: 'kol me-lekh rav ve-shal-leet',
      gloss: 'any great and mighty king',
      ask: 'Is מֶלֶךְ determined or absolute?',
    },
    checks: [
      {
        prompt: 'Is מֶלֶךְ determined or absolute?',
        answer: 'Absolute. Any king, a class, under כָּל. There is no determined ending.',
      },
    ],
  }),
  workbench({
    slug: 'wb-he-blessed',
    title: 'After the mystery',
    aim: 'Decide whether בָּרִךְ is a participle or a finite verb.',
    practices: ['Participle or finite'],
    passage: { reference: 'Daniel 2:19', href: readDaniel(2) },
    noteTitle: 'The night the mystery is shown',
    note: 'The mystery has been shown. Daniel 2:19.',
    line: {
      form: 'אֱדַיִן דָּנִיֵּאל בָּרִךְ לֶאֱלָהּ שְׁמַיָּא',
      sound: 'e-da-yin da-ni-yel ba-rikh le-e-la-h she-ma-ya',
      gloss: 'then Daniel blessed the God of heaven',
      ask: 'Is בָּרִךְ a participle or a finite verb?',
    },
    checks: [
      {
        prompt: 'Is בָּרִךְ a participle or a finite verb?',
        answer: 'Finite. The vowel is hiriq. Daniel 6:10 stores בָּרֵךְ with tsere, and that form is a participle.',
      },
    ],
  }),
  workbench({
    slug: 'wb-no-place-found',
    title: 'No place left',
    aim: 'Decide whether הִשְׁתֲּכַח is the passive of find.',
    practices: ['Passive of find'],
    passage: { reference: 'Daniel 2:35', href: readDaniel(2) },
    noteTitle: 'After the image is struck',
    note: 'The pieces of the image are gone. Daniel 2:35.',
    line: {
      form: 'וְכָל אֲתַר לָא הִשְׁתֲּכַח',
      sound: 've-khol a-tar la hish-te-khakh',
      gloss: 'and every place was not found',
      ask: 'Is הִשְׁתֲּכַח the passive of find?',
    },
    checks: [
      {
        prompt: 'Is הִשְׁתֲּכַח the passive of find?',
        answer: 'Yes. The passive of find. The hateph is under the tav. The shin belongs to the root. It is not a shaphel.',
      },
    ],
  }),
  workbench({
    slug: 'wb-there-are-men',
    title: 'There are men',
    aim: 'Decide whether גֻּבְרִין is determined or absolute.',
    practices: ['Determined or absolute'],
    passage: { reference: 'Daniel 3:12', href: readDaniel(3) },
    noteTitle: 'The report',
    note: 'Men are named in the report against them. Daniel 3:12.',
    line: {
      form: 'אִיתַי גֻּבְרִין',
      sound: 'ee-tay guv-reen',
      gloss: 'there are men',
      ask: 'Is גֻּבְרִין determined or absolute?',
    },
    checks: [
      {
        prompt: 'Is גֻּבְרִין determined or absolute?',
        answer: 'Absolute plural. Men being named. Later in the verse גֻּבְרַיָּא אִלֵּךְ is the determined plural, these men.',
      },
    ],
  }),
  workbench({
    slug: 'wb-who-will-rescue',
    title: 'Who will rescue',
    aim: 'Decide whether יְשֵׁיזְבִנְכוֹן is a shaphel.',
    practices: ['Shaphel or not'],
    passage: { reference: 'Daniel 3:15', href: readDaniel(3) },
    noteTitle: 'The king’s question',
    note: 'The king has told them what the furnace is for. Daniel 3:15.',
    line: {
      form: 'וּמַן הוּא אֱלָהּ דֵּי יְשֵׁיזְבִנְכוֹן',
      sound: 'u-man hu e-lah day ye-she-ziv-ne-khon',
      gloss: 'and who is the god that will rescue you',
      ask: 'Is יְשֵׁיזְבִנְכוֹן a shaphel, or not?',
    },
    checks: [
      {
        prompt: 'Is יְשֵׁיזְבִנְכוֹן a shaphel, or not?',
        answer: 'A shaphel, not a hithpaal. The shin is the shaphel of rescue. The line stores דֵּי before it. Leave דֵּי.',
      },
    ],
  }),
  workbench({
    slug: 'wb-four-walking',
    title: 'Walking in the fire',
    aim: 'Say who the subject of מַהְלְכִין is.',
    practices: ['Who the subject is'],
    passage: { reference: 'Daniel 3:25', href: readDaniel(3) },
    noteTitle: 'The king looks in',
    note: 'The king is looking into the furnace. Daniel 3:25.',
    line: {
      form: 'גֻּבְרִין אַרְבְּעָה שְׁרַיִן מַהְלְכִין בְּגוֹא נוּרָא',
      sound: 'guv-reen ar-be-a she-ra-yin mah-le-kheen be-go noo-ra',
      gloss: 'walking in the midst of the fire',
      ask: 'Who is the subject of מַהְלְכִין?',
    },
    checks: [
      {
        prompt: 'Who is the subject of מַהְלְכִין?',
        answer: 'גֻּבְרִין אַרְבְּעָה, four men. שְׁרַיִן agrees with them: loose. They are the ones walking.',
      },
    ],
  }),
  workbench({
    slug: 'wb-kingdom-forever',
    title: 'Kingdom forever',
    aim: 'Decide whether מַלְכוּת in מַלְכוּת עָלַם is determined or absolute.',
    practices: ['Determined or absolute'],
    passage: { reference: 'Daniel 4:3', href: readDaniel(4) },
    noteTitle: 'The letter',
    note: 'The proclamation is still speaking of his kingdom. Daniel 4:3. The Hebrew text numbers this line Daniel 3:33.',
    line: {
      form: 'מַלְכוּתֵהּ מַלְכוּת עָלַם',
      sound: 'mal-khu-teh mal-khut a-lam',
      gloss: 'his kingdom, kingdom of eternity',
      ask: 'Is מַלְכוּת in מַלְכוּת עָלַם determined or absolute?',
    },
    checks: [
      {
        prompt: 'Is מַלְכוּת in מַלְכוּת עָלַם determined or absolute?',
        answer: 'Absolute. A kingdom of eternity, with no determined ending. מַלְכוּתֵהּ is a different word: his kingdom. Daniel 4:3 is Hebrew Daniel 3:33.',
      },
    ],
  }),
  workbench({
    slug: 'wb-behold-a-tree',
    title: 'Behold, a tree',
    aim: 'Decide whether אִילָן is determined or absolute.',
    practices: ['Determined or absolute'],
    passage: { reference: 'Daniel 4:10', href: readDaniel(4) },
    noteTitle: 'The vision',
    note: 'The king is telling what he saw. Daniel 4:10. The Hebrew text numbers this line Daniel 4:7.',
    line: {
      form: 'וַאֲלוּ אִילָן',
      sound: 'va-a-lu ee-lan',
      gloss: 'and behold, a tree',
      ask: 'Is אִילָן determined or absolute?',
    },
    checks: [
      {
        prompt: 'Is אִילָן determined or absolute?',
        answer: 'Absolute. A tree just coming into the vision. Daniel 4:10 is Hebrew Daniel 4:7.',
      },
    ],
  }),
  workbench({
    slug: 'wb-it-grew',
    title: 'It grew',
    aim: 'Say who the subject of רְבָה is.',
    practices: ['Who the subject is'],
    passage: { reference: 'Daniel 4:11', href: readDaniel(4) },
    noteTitle: 'The next line of the vision',
    note: 'The vision continues. Daniel 4:11. The Hebrew text numbers this line Daniel 4:8.',
    line: {
      form: 'רְבָה אִילָנָא וּתְקִף',
      sound: 're-va ee-la-na u-te-kif',
      gloss: 'grew and was strong',
      ask: 'Who is the subject of רְבָה?',
    },
    checks: [
      {
        prompt: 'Who is the subject of רְבָה?',
        answer: 'אִילָנָא, the tree. It is determined. Daniel 4:11 is Hebrew Daniel 4:8.',
      },
    ],
  }),
  workbench({
    slug: 'wb-there-is-a-man',
    title: 'There is a man',
    aim: 'Decide whether גְּבַר is determined or absolute.',
    practices: ['Determined or absolute'],
    passage: { reference: 'Daniel 5:11', href: readDaniel(5) },
    noteTitle: 'The queen speaks',
    note: 'The queen is speaking to Belshazzar. Daniel 5:11.',
    line: {
      form: 'אִיתַי גְּבַר בְּמַלְכוּתָךְ',
      sound: 'ee-tay ge-var be-mal-khu-takh',
      gloss: 'there is a man in your kingdom',
      ask: 'Is גְּבַר determined or absolute?',
    },
    checks: [
      {
        prompt: 'Is גְּבַר determined or absolute?',
        answer: 'Absolute. A man being introduced. There is a man in your kingdom.',
      },
    ],
  }),
  workbench({
    slug: 'wb-found-wanting',
    title: 'In the balances',
    aim: 'Say who the subject of וְהִשְׁתְּכַחַתְּ is.',
    practices: ['Who the subject is'],
    passage: { reference: 'Daniel 5:27', href: readDaniel(5) },
    noteTitle: 'The writing is read',
    note: 'The third word of the writing is being interpreted. Daniel 5:27.',
    line: {
      form: 'תְּקֵל תְּקִילְתָּה בְמֹאזַנְיָא וְהִשְׁתְּכַחַתְּ חַסִּיר',
      sound: 'te-kel te-keel-ta be-mo-zan-ya ve-hish-te-kha-khat kha-seer',
      gloss: 'weighed in the balances',
      ask: 'Who is the subject of וְהִשְׁתְּכַחַתְּ?',
    },
    checks: [
      {
        prompt: 'Who is the subject of וְהִשְׁתְּכַחַתְּ?',
        answer: 'You, Belshazzar. The ending is the subject. The verb is the passive of find. חַסִּיר is the predicate, lacking.',
      },
    ],
  }),
  workbench({
    slug: 'wb-killed-that-night',
    title: 'That night',
    aim: 'Say who the subject of קְטִיל is.',
    practices: ['Who the subject is'],
    passage: { reference: 'Daniel 5:30', href: readDaniel(5) },
    noteTitle: 'The night of the banquet',
    note: 'The banquet is over. Daniel 5:30.',
    line: {
      form: 'בְּלֵילְיָא קְטִיל בֵּלְאשַׁצַּר מַלְכָּא',
      sound: 'be-lay-le-ya ke-teel bel-sha-tsar mal-ka',
      gloss: 'in the night, was killed',
      ask: 'Who is the subject of קְטִיל?',
    },
    checks: [
      {
        prompt: 'Who is the subject of קְטִיל?',
        answer: 'בֵּלְאשַׁצַּר מַלְכָּא, the king. קְטִיל is passive, was killed. The king is not the doer. He stands after the verb.',
      },
    ],
  }),
  workbench({
    slug: 'wb-times-in-the-day',
    title: 'Times in the day',
    aim: 'Say what תְּלָתָה is.',
    practices: ['What the number is'],
    passage: { reference: 'Daniel 6:10', href: readDaniel(6) },
    noteTitle: 'He has gone home',
    note: 'The writing has been signed, and he is in his house. Daniel 6:10. The Hebrew text numbers this line Daniel 6:11.',
    line: {
      form: 'וְזִמְנִין תְּלָתָה בְיוֹמָא',
      sound: 've-zim-neen te-la-ta be-yo-ma',
      gloss: 'and times in the day',
      ask: 'What is תְּלָתָה?',
    },
    checks: [
      {
        prompt: 'What is תְּלָתָה?',
        answer: 'Three. The cardinal, not an ordinal. The reader’s English is three times. Daniel 6:10 is Hebrew Daniel 6:11.',
      },
    ],
  }),
  workbench({
    slug: 'wb-on-his-knees',
    title: 'On his knees',
    aim: 'Decide whether בָּרֵךְ is a participle or a finite verb.',
    practices: ['Participle or finite'],
    passage: { reference: 'Daniel 6:10', href: readDaniel(6) },
    noteTitle: 'The same verse',
    note: 'He is at the windows. Daniel 6:10. The Hebrew text numbers this line Daniel 6:11.',
    line: {
      form: 'הוּא בָּרֵךְ עַל בִּרְכוֹהִי וּמְצַלֵּא וּמוֹדֵא',
      sound: 'hu ba-rekh al bir-kho-hee u-me-tsal-le u-mo-de',
      gloss: 'he, on his knees, praying, giving thanks',
      ask: 'Is בָּרֵךְ a participle or a finite verb?',
    },
    checks: [
      {
        prompt: 'Is בָּרֵךְ a participle or a finite verb?',
        answer: 'A participle. The vowel is tsere. Daniel 2:19 stores בָּרִךְ with hiriq, and that form is finite.',
      },
    ],
  }),
  workbench({
    slug: 'wb-nothing-found',
    title: 'Nothing against him',
    aim: 'Decide whether הִשְׁתְּכַחַת is the passive of find.',
    practices: ['Passive of find'],
    passage: { reference: 'Daniel 6:4', href: readDaniel(6) },
    noteTitle: 'They have been looking',
    note: 'The officials have been looking for a ground of complaint. Daniel 6:4. The Hebrew text numbers this line Daniel 6:5.',
    line: {
      form: 'וְכָל שָׁלוּ וּשְׁחִיתָה לָא הִשְׁתְּכַחַת',
      sound: 've-khol sha-lu u-she-khee-ta la hish-te-kha-khat',
      gloss: 'and any negligence and corruption was not found',
      ask: 'Is הִשְׁתְּכַחַת the passive of find?',
    },
    checks: [
      {
        prompt: 'Is הִשְׁתְּכַחַת the passive of find?',
        answer: 'Yes. The passive of find. Negligence and corruption were not found. It is not he found. Daniel 6:4 is Hebrew Daniel 6:5.',
      },
    ],
  }),
  workbench({
    slug: 'wb-before-him',
    title: 'Before him',
    aim: 'Say who the subject of הִשְׁתְּכַחַת is.',
    practices: ['Who the subject is'],
    passage: { reference: 'Daniel 6:22', href: readDaniel(6) },
    noteTitle: 'In the morning',
    note: 'He is speaking to the king at the den. Daniel 6:22. The Hebrew text numbers this line Daniel 6:23.',
    line: {
      form: 'קָדָמוֹהִי זָכוּ הִשְׁתְּכַחַת',
      sound: 'ka-da-mo-hee za-khu hish-te-kha-khat',
      gloss: 'before him it was found',
      ask: 'Who is the subject of הִשְׁתְּכַחַת?',
    },
    checks: [
      {
        prompt: 'Who is the subject of הִשְׁתְּכַחַת?',
        answer: 'זָכוּ, innocence. The verb is the passive of find. Daniel 6:22 is Hebrew Daniel 6:23.',
      },
    ],
  }),
  workbench({
    slug: 'wb-the-heading',
    title: 'The heading',
    aim: 'Decide whether חֵלֶם is determined or absolute.',
    practices: ['Determined or absolute'],
    passage: { reference: 'Daniel 7:1', href: readDaniel(7) },
    noteTitle: 'The night visions',
    note: 'The chapter opens. Daniel 7:1.',
    line: {
      form: 'חֵלֶם חֲזָה',
      sound: 'khe-lem kha-za',
      gloss: 'a dream he saw',
      ask: 'Is חֵלֶם determined or absolute?',
    },
    checks: [
      {
        prompt: 'Is חֵלֶם determined or absolute?',
        answer: 'Absolute. A dream he saw. The same verse stores חֶלְמָא for the dream he wrote, and that form is determined.',
      },
    ],
  }),
  workbench({
    slug: 'wb-coming-with-the-clouds',
    title: 'With the clouds',
    aim: 'Say who the subject of אָתֵה is.',
    practices: ['Who the subject is'],
    passage: { reference: 'Daniel 7:13', href: readDaniel(7) },
    noteTitle: 'The night vision goes on',
    note: 'He is still watching in the night. Daniel 7:13.',
    line: {
      form: 'כְּבַר אֱנָשׁ אָתֵה הֲוָה',
      sound: 'ke-var e-nash a-teh ha-va',
      gloss: 'was coming',
      ask: 'Who is the subject of אָתֵה?',
    },
    checks: [
      {
        prompt: 'Who is the subject of אָתֵה?',
        answer: 'כְּבַר אֱנָשׁ, one like a son of man. אָתֵה is coming, and הֲוָה is was.',
      },
    ],
  }),
  workbench({
    slug: 'wb-he-will-humble',
    title: 'He will bring kings low',
    aim: 'Decide whether יְהַשְׁפִּל is a shaphel.',
    practices: ['Shaphel or not'],
    passage: { reference: 'Daniel 7:24', href: readDaniel(7) },
    noteTitle: 'The horns',
    note: 'The interpreter has come to the horns. Daniel 7:24.',
    line: {
      form: 'וּתְלָתָה מַלְכִין יְהַשְׁפִּל',
      sound: 'u-te-la-ta mal-kheen ye-hash-pil',
      gloss: 'and kings he will bring low',
      ask: 'Is יְהַשְׁפִּל a shaphel, or not?',
    },
    checks: [
      {
        prompt: 'Is יְהַשְׁפִּל a shaphel, or not?',
        answer: 'Not a shaphel. The shin is the first letter of שׁפל, to be low. The he is the causative: he will humble. תְּלָתָה is three, the cardinal. The object is three kings.',
      },
    ],
  }),
  workbench({
    slug: 'wb-if-the-city',
    title: 'If the city',
    aim: 'Decide whether יִשְׁתַּכְלְלוּן is a shaphel or a hithpaal.',
    practices: ['Shaphel or not'],
    passage: { reference: 'Ezra 4:13', href: readEzra(4) },
    noteTitle: 'The letter about the city',
    note: 'The letter warns the king what will follow if the building goes on. Ezra 4:13.',
    line: {
      form: 'הֵן קִרְיְתָא דָךְ תִּתְבְּנֵא וְשׁוּרַיָּה יִשְׁתַּכְלְלוּן',
      sound: 'hen kir-ya-ta dakh tit-be-ne ve-shu-ra-ya yish-tak-le-lun',
      gloss: 'if the city is rebuilt and its walls are finished',
      ask: 'Is יִשְׁתַּכְלְלוּן a shaphel or a hithpaal?',
    },
    checks: [
      {
        prompt: 'Is יִשְׁתַּכְלְלוּן a shaphel or a hithpaal?',
        answer: 'A shaphel, not a hithpaal. The shin is the shaphel of finish, and the tav makes it passive: they shall be finished. דָךְ is feminine that, with קִרְיְתָא. Leave דָךְ. Do not change it.',
      },
    ],
  }),
  workbench({
    slug: 'wb-to-build',
    title: 'To build',
    aim: 'Say what this line stores for to build.',
    practices: ['The form the line stores'],
    passage: { reference: 'Ezra 5:3', href: readEzra(5) },
    noteTitle: 'The governor asks',
    note: 'The governor is asking who gave a decree for the house. Ezra 5:3.',
    line: {
      form: 'בַּיְתָא דְנָה לִבְּנֵא וְאֻשַּׁרְנָא דְנָה לְשַׁכְלָלָה',
      sound: 'bay-ta de-na lib-be-ne ve-ush-shar-na de-na le-shakh-le-la',
      gloss: 'this house to build, and this structure to finish',
      ask: 'What does this line store for to build?',
    },
    checks: [
      {
        prompt: 'What does this line store for to build?',
        answer: 'לִבְּנֵא. Do not replace it. Ezra 5:9 stores לְמִבְנְיָה, with the mem. This line does not. לְשַׁכְלָלָה is the shaphel infinitive, to finish.',
      },
    ],
  }),
  workbench({
    slug: 'wb-a-scroll',
    title: 'In the citadel',
    aim: 'Say who the subject of וְהִשְׁתְּכַח is.',
    practices: ['Who the subject is'],
    passage: { reference: 'Ezra 6:2', href: readEzra(6) },
    noteTitle: 'The search',
    note: 'A search is made in the house of the archives. Ezra 6:2.',
    line: {
      form: 'וְהִשְׁתְּכַח בְּאַחְמְתָא בְּבִירְתָא דִּי בְּמָדַי מְדִינְתָּה מְגִלָּה חֲדָה',
      sound: 've-hish-te-khakh be-akh-me-ta be-vee-re-ta dee be-ma-dai me-dee-ne-tah me-gil-la kha-da',
      gloss: 'and it was found in Achmetha, in the citadel that is in the province of Media',
      ask: 'Who is the subject of וְהִשְׁתְּכַח?',
    },
    checks: [
      {
        prompt: 'Who is the subject of וְהִשְׁתְּכַח?',
        answer: 'מְגִלָּה חֲדָה, one scroll. It follows the place. וְהִשְׁתְּכַח is the passive of find. The shin belongs to the root.',
      },
    ],
  }),
  workbench({
    slug: 'wb-let-the-work-alone',
    title: 'Let the work alone',
    aim: 'Say what דֵךְ is.',
    practices: ['The word the line stores'],
    passage: { reference: 'Ezra 6:7', href: readEzra(6) },
    noteTitle: 'The decree',
    note: 'The decree turns to the work on the house. Ezra 6:7.',
    line: {
      form: 'שְׁבֻקוּ לַעֲבִידַת בֵּית אֱלָהָא דֵךְ',
      sound: 'she-vu-ku la-a-vi-dat bet e-la-ha dekh',
      gloss: 'let the work of the house of God alone',
      ask: 'What is דֵךְ?',
    },
    checks: [
      {
        prompt: 'What is דֵךְ?',
        answer: 'Masculine that, with בֵּית. Leave דֵךְ. Do not change it to דָךְ or to דְּנָה.',
      },
    ],
  }),
  workbench({
    slug: 'wb-a-day-and-a-year',
    title: 'A day and a year',
    aim: 'Say what תְּלָתָה and שֵׁת are.',
    practices: ['What the numbers are'],
    passage: { reference: 'Ezra 6:15', href: readEzra(6) },
    noteTitle: 'The house is finished',
    note: 'A date is given for the finishing of the house. Ezra 6:15.',
    line: {
      form: 'עַד יוֹם תְּלָתָה לִירַח אֲדָר דִּי הִיא שְׁנַת שֵׁת',
      sound: 'ad yom te-la-ta li-rakh a-dar dee hee she-nat shet',
      gloss: 'until a day of the month Adar, which is a year of the reign',
      ask: 'What are תְּלָתָה and שֵׁת?',
    },
    checks: [
      {
        prompt: 'What are תְּלָתָה and שֵׁת?',
        answer: 'תְּלָתָה is three. שֵׁת is six. They are cardinals, not ordinals. On a date the reader’s English is the third day and the sixth year.',
      },
    ],
  }),
  workbench({
    slug: 'wb-the-letter-opens',
    title: 'The letter opens',
    aim: 'Say what גְּמִיר means.',
    practices: ['What the closing word means'],
    passage: { reference: 'Ezra 7:12', href: readEzra(7) },
    noteTitle: 'The king’s letter',
    note: 'The letter opens with the king’s name and the scribe he is writing to. Ezra 7:12.',
    line: {
      form: 'אַרְתַּחְשַׁסְתְּא מֶלֶךְ מַלְכַיָּא לְעֶזְרָא כָהֲנָא סָפַר דָּתָא דִּי אֱלָהּ שְׁמַיָּא גְּמִיר',
      sound: 'ar-takh-shast me-lekh mal-ka-ya le-ez-ra ka-ha-na sa-far da-ta dee e-lah she-ma-ya ge-meer',
      gloss: 'Artaxerxes, king of kings, to Ezra the priest, scribe of the law of the God of heaven',
      ask: 'What does גְּמִיר mean?',
    },
    checks: [
      {
        prompt: 'What does גְּמִיר mean?',
        answer: 'Complete. The reader’s English is Peace. It is not שְׁלָם.',
      },
    ],
  }),
  workbench({
    slug: 'wb-teach-the-end',
    title: 'Teach the end of the matter',
    aim: 'Teach this line as a Reader lesson.',
    practices: ['Teach the line as a Reader lesson'],
    passage: { reference: 'Daniel 7:28', href: readDaniel(7) },
    noteTitle: 'The Aramaic of Daniel closes',
    note: 'The visions stop on this line. Daniel 7:28.',
    line: {
      form: 'עַד כָּה סוֹפָא דִי מִלְּתָא',
      sound: 'ad ka so-fa dee mil-ta',
      gloss: 'here is the end of the matter',
      ask: 'Teach this line as a Reader lesson. What do you have the beginner say, and what one thing do you ask them to notice?',
    },
    checks: [
      {
        prompt: 'What does the Reader lesson have the beginner do?',
        answer: 'Say עַד כָּה סוֹפָא דִי מִלְּתָא, ad ka so-fa dee mil-ta, here is the end of the matter, then say it again from right to left. The one thing to notice is סוֹפָא, the end, determined. A Reader lesson gives the line, a sound, and a gloss before a parse.',
      },
    ],
  }),
  workbench({
    slug: 'wb-teach-the-servants',
    title: 'Teach the builders’ answer',
    aim: 'Teach this line as a Reader lesson.',
    practices: ['Teach the line as a Reader lesson'],
    passage: { reference: 'Ezra 5:11', href: readEzra(5) },
    noteTitle: 'The builders answer',
    note: 'The elders answer the governor. Ezra 5:11.',
    line: {
      form: 'אֲנַחְנָא הִמּוֹ עַבְדוֹהִי דִי אֱלָהּ שְׁמַיָּא וְאַרְעָא',
      sound: 'a-nakh-na him-mo av-do-hee dee e-la-ha she-ma-ya ve-ar-a',
      gloss: 'we are his servants, of the God of heaven and earth',
      ask: 'Teach this line as a Reader lesson. What do you have the beginner say, and what one thing do you ask them to notice?',
    },
    checks: [
      {
        prompt: 'What does the Reader lesson have the beginner do?',
        answer: 'Say אֲנַחְנָא הִמּוֹ עַבְדוֹהִי דִי אֱלָהּ שְׁמַיָּא וְאַרְעָא, we are his servants, of the God of heaven and earth. The line names God, אֱלָהּ, before heaven and earth. The one thing to notice is that שְׁמַיָּא and אַרְעָא are determined. A Reader lesson gives the line, a sound, and a gloss, then one thing to practice.',
      },
    ],
  }),
]
