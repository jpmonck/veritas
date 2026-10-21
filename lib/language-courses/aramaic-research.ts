import type { CourseLesson, LessonCheck, LessonStep } from './types'

function read(chapter: number): string {
  return `/word/read?book=Daniel&chapter=${chapter}&translation=ESV`
}

function research(spec: {
  slug: string
  title: string
  aim: string
  practices: string[]
  passage?: { reference: string; href: string }
  /** Set when the lesson argues from the lessons above instead of one passage. */
  synthesis?: string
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
    passage: spec.passage,
    synthesis: spec.synthesis,
    status: 'ready',
    stageId: 'research',
    notes: [{ title: spec.noteTitle, body: spec.note }],
    steps: spec.steps,
    checks: spec.checks,
  }
}

export const aramaicResearchLessons: CourseLesson[] = [
  research({
    slug: 'res-the-king-and-any-king',
    title: 'The king, and any king',
    aim: 'See מַלְכָּא, the king already addressed, beside כָּל מֶלֶךְ, any king.',
    practices: ['מַלְכָּא, determined', 'כָּל מֶלֶךְ, absolute, a class'],
    passage: { reference: 'Daniel 2:10', href: read(2) },
    noteTitle: 'One verse, two states',
    note: 'The Chaldeans answer before the king, and then say that any great and mighty king has not asked such a thing. מַלְכָּא is determined. Marti takes that final aleph as the determined state. כָּל מֶלֶךְ is absolute. רַב וְשַׁלִּיט follow it, so the noun is a king, any king. Kautzsch calls the form without the determined ending the absolute.',
    steps: [
      {
        title: 'The king they answer',
        body: 'The king is already the one in front of them. The noun is determined.',
        lines: [
          { form: 'עֲנוֹ כַשְׂדָּיֵא קֳדָם מַלְכָּא', sound: 'a-no khas-da-ay ko-dam mal-ka', gloss: 'the Chaldeans answered before the king', note: 'Daniel 2:10. מַלְכָּא is determined.' },
        ],
      },
      {
        title: 'Any king',
        body: 'כָּל takes the absolute. The line names kings as a class: any great and mighty king.',
        lines: [
          { form: 'כָּל מֶלֶךְ רַב וְשַׁלִּיט', sound: 'kol me-lekh rav ve-shal-leet', gloss: 'any great and mighty king', note: 'Daniel 2:10. מֶלֶךְ is absolute.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is מַלְכָּא in עֲנוֹ קֳדָם מַלְכָּא?', answer: 'Determined. The king they are answering. Marti takes the final aleph as the determined state.' },
      { prompt: 'What does כָּל מֶלֶךְ name?', answer: 'Any king, a class. מֶלֶךְ is absolute. Kautzsch calls that ending-less form the absolute.' },
    ],
  }),
  research({
    slug: 'res-any-man-and-eyes-of-a-man',
    title: 'Any man, and eyes of a man',
    aim: 'See absolute אֲנָשׁ for any man, and determined אֲנָשָׁא in eyes like a man’s eyes.',
    practices: ['לָא אִיתַי אֲנָשׁ, a class', 'כְּעַיְנֵי אֲנָשָׁא, determined'],
    passage: { reference: 'Daniel 2:10', href: read(2) },
    noteTitle: 'The same noun, two lines',
    note: 'Daniel 2:10 stores אֲנָשׁ, absolute, in לָא אִיתַי אֲנָשׁ, there is not a man. Daniel 7:8 stores אֲנָשָׁא, determined, in כְּעַיְנֵי אֲנָשָׁא, eyes like a man’s eyes.',
    steps: [
      {
        title: 'There is not a man',
        body: 'The absolute stands where the claim is about any man.',
        lines: [
          { form: 'לָא אִיתַי אֲנָשׁ', sound: 'la ee-tay a-nash', gloss: 'there is not a man', note: 'Daniel 2:10. אֲנָשׁ is absolute.' },
        ],
      },
      {
        title: 'Eyes like a man’s eyes',
        body: 'The determined ending is on man. The eyes are being compared with that kind.',
        lines: [
          { form: 'כְּעַיְנֵי אֲנָשָׁא', sound: 'ke-ay-ne a-na-sha', gloss: 'like the eyes of a man', note: 'Daniel 7:8. אֲנָשָׁא is determined.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is אֲנָשׁ in Daniel 2:10?', answer: 'Absolute. There is not a man: any man.' },
      { prompt: 'What state is אֲנָשָׁא in Daniel 7:8?', answer: 'Determined. Eyes like a man’s eyes. The line names that kind.' },
    ],
  }),
  research({
    slug: 'res-there-is-a-man',
    title: 'There is a man',
    aim: 'See גְּבַר, absolute, when a man is introduced.',
    practices: ['אִיתַי גְּבַר', 'A new man, absolute'],
    passage: { reference: 'Daniel 5:11', href: read(5) },
    noteTitle: 'A man brought in',
    note: 'The queen tells Belshazzar that there is a man in his kingdom. גְּבַר is absolute. The line is introducing him. The reader’s English is there is a man in your kingdom.',
    steps: [
      {
        title: 'There is a man',
        body: 'אִיתַי says there is. The man is absolute: one now being named.',
        lines: [
          { form: 'אִיתַי גְּבַר', sound: 'ee-tay ge-var', gloss: 'there is a man', note: 'Daniel 5:11. גְּבַר is absolute.' },
        ],
      },
      {
        title: 'In your kingdom',
        body: 'The next word places him. The state of the man stays absolute.',
        lines: [
          { form: 'אִיתַי גְּבַר בְּמַלְכוּתָךְ', sound: 'ee-tay ge-var be-mal-khu-takh', gloss: 'there is a man in your kingdom', note: 'Daniel 5:11.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is גְּבַר in Daniel 5:11?', answer: 'Absolute. There is a man, one being introduced.' },
      { prompt: 'What does אִיתַי contribute?', answer: 'There is. The man follows as גְּבַר.' },
    ],
  }),
  research({
    slug: 'res-men-then-these-men',
    title: 'Men, then these men',
    aim: 'See גֻּבְרִין, absolute, become גֻּבְרַיָּא אִלֵּךְ, these men.',
    practices: ['אִיתַי גֻּבְרִין', 'גֻּבְרַיָּא אִלֵּךְ, determined'],
    passage: { reference: 'Daniel 3:12', href: read(3) },
    noteTitle: 'Both states in one report',
    note: 'Daniel 3:12 stores אִיתַי גֻּבְרִין and then גֻּבְרַיָּא אִלֵּךְ. גֻּבְרִין is the absolute plural, men being named. גֻּבְרַיָּא is the determined plural, and אִלֵּךְ is these. The reader’s English moves from men to these men.',
    steps: [
      {
        title: 'There are men',
        body: 'The absolute plural introduces them.',
        lines: [
          { form: 'אִיתַי גֻּבְרִין', sound: 'ee-tay guv-reen', gloss: 'there are men', note: 'Daniel 3:12. גֻּבְרִין is absolute plural.' },
        ],
      },
      {
        title: 'These men',
        body: 'The same report then uses the determined plural, with these.',
        lines: [
          { form: 'גֻּבְרַיָּא אִלֵּךְ', sound: 'guv-ra-ya il-lekh', gloss: 'these men', note: 'Daniel 3:12. גֻּבְרַיָּא is the determined plural.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is גֻּבְרִין?', answer: 'Absolute plural. There are men.' },
      { prompt: 'What state is גֻּבְרַיָּא?', answer: 'Determined plural. These men, with אִלֵּךְ.' },
    ],
  }),
  research({
    slug: 'res-a-stone-then-the-stone',
    title: 'A stone, then the stone',
    aim: 'See אֶבֶן, a stone just cut, become וְאַבְנָא, and the stone.',
    practices: ['אֶבֶן, absolute', 'וְאַבְנָא, determined'],
    passage: { reference: 'Daniel 2:34', href: read(2) },
    noteTitle: 'First the cutting, then the stone',
    note: 'Daniel 2:34 stores אֶבֶן, absolute, a stone cut not by hands. Daniel 2:35 stores וְאַבְנָא for the stone that struck. The final aleph determines that word. The reader’s English is a stone was cut out, then the stone that struck the image.',
    steps: [
      {
        title: 'A stone',
        body: 'The absolute names the stone as it is cut into view.',
        lines: [
          { form: 'הִתְגְּזֶרֶת אֶבֶן דִּי לָא בִידַיִן', sound: 'hit-ge-ze-ret e-ven dee la vee-da-yin', gloss: 'a stone was cut, which was not by hands', note: 'Daniel 2:34. אֶבֶן is absolute.' },
        ],
      },
      {
        title: 'The stone',
        body: 'The next verse determines the same stone.',
        lines: [
          { form: 'וְאַבְנָא דִּי מְחָת', sound: 've-av-na dee me-khat', gloss: 'and the stone that struck', note: 'Daniel 2:35. וְאַבְנָא is determined.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is אֶבֶן in Daniel 2:34?', answer: 'Absolute. A stone cut, not by hands.' },
      { prompt: 'What ending does וְאַבְנָא show in Daniel 2:35?', answer: 'The final aleph. And the stone that struck.' },
    ],
  }),
  research({
    slug: 'res-a-dream-then-the-dream',
    title: 'A dream, then the dream',
    aim: 'See חֵלֶם, a dream he saw, and חֶלְמָא, the dream he wrote.',
    practices: ['חֵלֶם, absolute', 'חֶלְמָא, determined'],
    passage: { reference: 'Daniel 7:1', href: read(7) },
    noteTitle: 'Both in the heading',
    note: 'The heading says he saw a dream, and then that he wrote the dream. חֵלֶם is absolute. חֶלְמָא is determined. The reader’s English is Daniel had a dream, and he wrote down the dream.',
    steps: [
      {
        title: 'A dream',
        body: 'The absolute names the dream as what he saw.',
        lines: [
          { form: 'חֵלֶם חֲזָה', sound: 'khe-lem kha-za', gloss: 'a dream he saw', note: 'Daniel 7:1. חֵלֶם is absolute.' },
        ],
      },
      {
        title: 'The dream',
        body: 'Later in the verse the dream is determined, the one he wrote.',
        lines: [
          { form: 'חֶלְמָא כְתַב', sound: 'khel-ma ke-tav', gloss: 'the dream he wrote', note: 'Daniel 7:1. חֶלְמָא is determined.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is חֵלֶם?', answer: 'Absolute. A dream he saw.' },
      { prompt: 'What state is חֶלְמָא in the same verse?', answer: 'Determined. The dream he wrote.' },
    ],
  }),
  research({
    slug: 'res-a-tree-then-the-tree',
    title: 'A tree, then the tree',
    aim: 'See אִילָן, a tree in the vision, become אִילָנָא, the tree.',
    practices: ['וַאֲלוּ אִילָן', 'רְבָה אִילָנָא'],
    passage: { reference: 'Daniel 4:10', href: read(4) },
    noteTitle: 'Behold a tree',
    note: 'The king sees, and behold, a tree. אִילָן is absolute, a tree just appearing. The next verse says the tree grew. אִילָנָא is determined. The reader’s verse for the behold is Daniel 4:10. The Hebrew text numbers it Daniel 4:7. The growing is Daniel 4:11, Hebrew Daniel 4:8. The reader’s English is a tree in the midst of the earth, then the tree grew.',
    steps: [
      {
        title: 'A tree',
        body: 'The absolute comes with behold. The tree is new in the vision.',
        lines: [
          { form: 'וַאֲלוּ אִילָן', sound: 'va-a-lu ee-lan', gloss: 'and behold, a tree', note: 'Daniel 4:10. Hebrew numbering: Daniel 4:7. אִילָן is absolute.' },
        ],
      },
      {
        title: 'The tree',
        body: 'Growth is said of the tree now in view. The aleph determines it.',
        lines: [
          { form: 'רְבָה אִילָנָא', sound: 're-va ee-la-na', gloss: 'the tree grew', note: 'Daniel 4:11. Hebrew numbering: Daniel 4:8. אִילָנָא is determined.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is אִילָן?', answer: 'Absolute. And behold, a tree. Daniel 4:10, Hebrew Daniel 4:7.' },
      { prompt: 'What state is אִילָנָא?', answer: 'Determined. The tree grew. Daniel 4:11, Hebrew Daniel 4:8.' },
    ],
  }),
  research({
    slug: 'res-another-kingdom',
    title: 'Another kingdom',
    aim: 'See מַלְכוּ אָחֳרִי, another kingdom, beside מַלְכוּתָא, the kingdom already given.',
    practices: ['מַלְכוּ, absolute, a new kingdom', 'מַלְכוּתָא, determined'],
    passage: { reference: 'Daniel 2:37', href: read(2) },
    noteTitle: 'The one he has, and another',
    note: 'Daniel 2:37 stores מַלְכוּתָא, determined, the kingdom that has been given. Daniel 2:39 stores תְּקוּם מַלְכוּ אָחֳרִי, another kingdom shall arise. מַלְכוּ is absolute. The reader’s English is the kingdom, then another kingdom shall arise.',
    steps: [
      {
        title: 'The kingdom given',
        body: 'The kingdom he already holds is determined.',
        lines: [
          { form: 'מַלְכוּתָא', sound: 'mal-khu-ta', gloss: 'the kingdom', note: 'Daniel 2:37. Determined. It is what has been given.' },
        ],
      },
      {
        title: 'Another kingdom',
        body: 'A kingdom that will arise after him is absolute.',
        lines: [
          { form: 'תְּקוּם מַלְכוּ אָחֳרִי', sound: 'te-kum mal-khu o-kho-ree', gloss: 'another kingdom shall arise', note: 'Daniel 2:39. מַלְכוּ is absolute.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is מַלְכוּתָא in Daniel 2:37?', answer: 'Determined. The kingdom given to the king.' },
      { prompt: 'What state is מַלְכוּ in תְּקוּם מַלְכוּ אָחֳרִי?', answer: 'Absolute. Another kingdom, one that shall arise.' },
    ],
  }),
  research({
    slug: 'res-any-people',
    title: 'Any people, nation, and tongue',
    aim: 'See three absolute singulars under כָל, naming any of a class.',
    practices: ['כָל עַם אֻמָּה וְלִשָּׁן', 'Absolute singulars for a class'],
    passage: { reference: 'Daniel 3:29', href: read(3) },
    noteTitle: 'Any of them',
    note: 'Daniel 3:29 stores כָל עַם אֻמָּה וְלִשָּׁן, any people, nation, and tongue. Each noun is absolute singular. The phrase names a class. The reader’s English is any people, nation, or language.',
    steps: [
      {
        title: 'Under כָל',
        body: 'Three absolute singulars follow any.',
        lines: [
          { form: 'כָל עַם אֻמָּה וְלִשָּׁן', sound: 'khol am u-ma ve-li-shan', gloss: 'any people, nation, and tongue', note: 'Daniel 3:29. Each noun is absolute.' },
        ],
      },
      {
        title: 'A class',
        body: 'The decree is about whoever might speak. The nouns stay absolute.',
        lines: [
          { form: 'עַם', sound: 'am', gloss: 'a people', note: 'Absolute singular.' },
          { form: 'אֻמָּה', sound: 'u-ma', gloss: 'a nation', note: 'Absolute singular.' },
          { form: 'וְלִשָּׁן', sound: 've-li-shan', gloss: 'and a tongue', note: 'Absolute singular. Daniel 3:29.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state are עַם, אֻמָּה, and וְלִשָּׁן in Daniel 3:29?', answer: 'Absolute singular. Any people, nation, and tongue.' },
      { prompt: 'What does כָל do with them?', answer: 'It names any of that class.' },
    ],
  }),
  research({
    slug: 'res-mysteries',
    title: 'Mysteries, then the mysteries',
    aim: 'See רָזִין, absolute plural, and רָזַיָּא, determined plural.',
    practices: ['גָּלֵא רָזִין', 'וְגָלֵא רָזַיָּא'],
    passage: { reference: 'Daniel 2:28', href: read(2) },
    noteTitle: 'The ending changes',
    note: 'Daniel 2:28 stores גָּלֵא רָזִין, a revealer of mysteries. רָזִין is absolute plural. Daniel 2:29 stores וְגָלֵא רָזַיָּא, and a revealer of the mysteries. רָזַיָּא is the determined plural. The reader’s English is he who reveals mysteries, then he who reveals mysteries.',
    steps: [
      {
        title: 'Mysteries',
        body: 'The absolute plural names mysteries as what such a revealer reveals.',
        lines: [
          { form: 'גָּלֵא רָזִין', sound: 'ga-le ra-zeen', gloss: 'a revealer of mysteries', note: 'Daniel 2:28. רָזִין is absolute plural.' },
        ],
      },
      {
        title: 'The mysteries',
        body: 'The next verse uses the determined plural.',
        lines: [
          { form: 'וְגָלֵא רָזַיָּא', sound: 've-ga-le ra-za-ya', gloss: 'and a revealer of the mysteries', note: 'Daniel 2:29. רָזַיָּא is determined plural.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is רָזִין?', answer: 'Absolute plural. Mysteries, the class of things revealed. Daniel 2:28.' },
      { prompt: 'What state is רָזַיָּא?', answer: 'Determined plural. The mysteries. Daniel 2:29.' },
    ],
  }),
  research({
    slug: 'res-enchanters',
    title: 'Enchanters, then the enchanters',
    aim: 'See אָשְׁפִין, a class who cannot, and לְאָשְׁפַיָּא, the enchanters who are called.',
    practices: ['אָשְׁפִין, absolute plural', 'לְאָשְׁפַיָּא, determined plural'],
    passage: { reference: 'Daniel 2:27', href: read(2) },
    noteTitle: 'A class, then the group called',
    note: 'Daniel 2:27 stores אָשְׁפִין among those who cannot show the mystery. The plural is absolute: enchanters as a class. Daniel 5:7 stores לְאָשְׁפַיָּא, the determined plural, the enchanters to be brought in. The reader’s English of 2:27 is that the enchanters cannot show it. The English of 5:7 is to bring in the enchanters.',
    steps: [
      {
        title: 'A class who cannot',
        body: 'The absolute plural names enchanters as a class.',
        lines: [
          { form: 'אָשְׁפִין', sound: 'ash-feen', gloss: 'enchanters', note: 'Daniel 2:27. Absolute plural.' },
        ],
      },
      {
        title: 'The enchanters called',
        body: 'Belshazzar calls for them as the group to be brought in. The plural is determined.',
        lines: [
          { form: 'לְאָשְׁפַיָּא', sound: 'le-ash-fa-ya', gloss: 'for the enchanters', note: 'Daniel 5:7. Determined plural.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is אָשְׁפִין in Daniel 2:27?', answer: 'Absolute plural. Enchanters as a class who cannot show it.' },
      { prompt: 'What state is לְאָשְׁפַיָּא?', answer: 'Determined plural. Daniel 5:7, the enchanters who are called.' },
    ],
  }),
  research({
    slug: 'res-another-beast',
    title: 'A beast, and the beasts',
    aim: 'See חֵיוָה, a beast just appearing, and כָּל חֵיוָתָא, all the beasts already there.',
    practices: ['חֵיוָה, absolute', 'חֵיוָתָא, determined'],
    passage: { reference: 'Daniel 7:7', href: read(7) },
    noteTitle: 'New, beside the ones before it',
    note: 'Daniel sees, and behold, a beast, and the beast is different from all the beasts that were before it. חֵיוָה is absolute: a beast coming into the night vision. חֵיוָתָא is determined: the beasts already there. The reader’s English is a fourth beast, different from all the beasts that were before it.',
    steps: [
      {
        title: 'A beast',
        body: 'Behold introduces it. The noun is absolute.',
        lines: [
          { form: 'וַאֲרוּ חֵיוָה', sound: 'va-a-ru khe-va', gloss: 'and behold, a beast', note: 'Daniel 7:7. חֵיוָה is absolute.' },
        ],
      },
      {
        title: 'All the beasts',
        body: 'The beasts it is set apart from are determined.',
        lines: [
          { form: 'מִן כָּל חֵיוָתָא', sound: 'min kol khe-va-ta', gloss: 'from all the beasts', note: 'Daniel 7:7. חֵיוָתָא is determined.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is חֵיוָה?', answer: 'Absolute. And behold, a beast.' },
      { prompt: 'What state is חֵיוָתָא in מִן כָּל חֵיוָתָא?', answer: 'Determined. All the beasts already there.' },
    ],
  }),
  research({
    slug: 'res-ten-horns',
    title: 'Ten horns, then the horns',
    aim: 'See וְקַרְנַיִן עֲשַׂר, ten horns, and בְּקַרְנַיָּא, the horns.',
    practices: ['וְקַרְנַיִן עֲשַׂר, absolute plural', 'בְּקַרְנַיָּא, determined plural'],
    passage: { reference: 'Daniel 7:7', href: read(7) },
    noteTitle: 'A count, then the horns in view',
    note: 'Daniel 7:7 ends with וְקַרְנַיִן עֲשַׂר, and ten horns. וְקַרְנַיִן is the absolute plural, and עֲשַׂר is ten: a new count. Daniel 7:8 stores בְּקַרְנַיָּא, the determined plural, the horns he was considering. The reader’s English is ten horns, then I considered the horns.',
    steps: [
      {
        title: 'Ten horns',
        body: 'The number sits with the absolute plural. The horns are a count just given.',
        lines: [
          { form: 'וְקַרְנַיִן עֲשַׂר', sound: 've-kar-na-yin a-sar', gloss: 'and ten horns', note: 'Daniel 7:7. וְקַרְנַיִן is absolute plural.' },
        ],
      },
      {
        title: 'The horns',
        body: 'Considering them, the next verse determines the plural.',
        lines: [
          { form: 'בְּקַרְנַיָּא', sound: 'be-kar-na-ya', gloss: 'in the horns', note: 'Daniel 7:8. בְּקַרְנַיָּא is the determined plural.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is וְקַרְנַיִן?', answer: 'Absolute plural. And ten horns, a count. Daniel 7:7.' },
      { prompt: 'What state is בְּקַרְנַיָּא in Daniel 7:8?', answer: 'Determined plural. In the horns.' },
    ],
  }),
  research({
    slug: 'res-another-horn',
    title: 'Another horn, then this horn',
    aim: 'See קֶרֶן אָחֳרִי, another horn, and בְּקַרְנָא דָא, in this horn.',
    practices: ['קֶרֶן אָחֳרִי, absolute, a new horn', 'בְּקַרְנָא דָא, determined'],
    passage: { reference: 'Daniel 7:8', href: read(7) },
    noteTitle: 'A new horn, then this one',
    note: 'Daniel 7:8 stores קֶרֶן אָחֳרִי זְעֵירָה, another horn, a little one. קֶרֶן is absolute. The same verse stores בְּקַרְנָא דָא, in this horn. בְּקַרְנָא is determined, and דָא is this. The reader’s English is another horn, a little one, then in this horn.',
    steps: [
      {
        title: 'Another horn',
        body: 'The absolute singular names a horn that is only now coming up.',
        lines: [
          { form: 'קֶרֶן אָחֳרִי זְעֵירָה', sound: 'ke-ren o-kho-ree ze-ee-ra', gloss: 'another horn, a little one', note: 'Daniel 7:8. קֶרֶן is absolute.' },
        ],
      },
      {
        title: 'This horn',
        body: 'The eyes are in the horn now singled out. The noun is determined.',
        lines: [
          { form: 'בְּקַרְנָא דָא', sound: 'be-kar-na da', gloss: 'in this horn', note: 'Daniel 7:8. בְּקַרְנָא is determined. דָא is this.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is קֶרֶן in קֶרֶן אָחֳרִי?', answer: 'Absolute. Another horn, a new one.' },
      { prompt: 'What state is בְּקַרְנָא in בְּקַרְנָא דָא?', answer: 'Determined. In this horn.' },
    ],
  }),
  research({
    slug: 'res-what-the-pairs-show',
    title: 'What the pairs show',
    aim: 'Answer, from these lines only, when a noun is determined and when the absolute names a class or a new thing.',
    practices: ['Determined: the one already in view', 'Absolute: a class, or a new thing'],
    synthesis: 'The answer to the whole Research unit, drawn from the pairs above. It cites no single passage, so it holds no forms for check:fidelity to audit.',
    noteTitle: 'The answer',
    note: 'In these lines a noun is determined when the line treats it as the one already in view: the king addressed, the kingdom given to him, these men, the stone, the dream, the tree, the mysteries, the enchanters called in, the beasts already there, the horns, and this horn. The absolute names a class, any king, any man, any people, nation, and tongue, mysteries, and enchanters as a class, or a new thing, a man just introduced, men not yet these men, another kingdom, a stone, a dream, a tree, a beast just appearing, ten horns, and another horn. אֲנָשָׁא, determined, is what Daniel 7:8 stores for eyes like a man’s eyes.',
    steps: [
      {
        title: 'From the pairs',
        body: 'In these lines a noun is determined when the line treats it as the one already in view: the king addressed, the kingdom given to him, these men, the stone, the dream, the tree, the mysteries, the enchanters called in, the beasts already there, the horns, and this horn. The absolute names a class, any king, any man, any people, nation, and tongue, mysteries, and enchanters as a class, or a new thing, a man just introduced, men not yet these men, another kingdom, a stone, a dream, a tree, a beast just appearing, ten horns, and another horn. אֲנָשָׁא, determined, is what Daniel 7:8 stores for eyes like a man’s eyes.',
      },
    ],
    checks: [
      { prompt: 'When is the noun determined in these lines?', answer: 'When the line treats it as the one already in view: the king, the kingdom given, these men, the stone, the dream, the tree, the mysteries, the enchanters called, the beasts already there, the horns, and this horn.' },
      { prompt: 'When does the absolute name a class or a new thing?', answer: 'A class: any king, any man, any people, nation, and tongue, mysteries, enchanters as a class. A new thing: a man just introduced, men not yet these men, another kingdom, a stone, a dream, a tree, a beast just appearing, ten horns, another horn.' },
    ],
  }),
]
