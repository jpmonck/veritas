import type { CourseLesson, LessonCheck, LessonStep } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

function syntaxLesson(spec: {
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
    stageId: 'syntax',
    notes: [{ title: spec.noteTitle, body: spec.note }],
    steps: spec.steps,
    checks: spec.checks,
  }
}

export const hebrewSyntaxLessons: CourseLesson[] = [
  syntaxLesson({
    slug: 'syn-gen-verb-first',
    title: 'The verb stands first',
    aim: 'Hear Genesis 1:1 put the verb before the one who creates.',
    practices: ['בָּרָא stands before אֱלֹהִים', 'The English line starts with God'],
    reference: 'Genesis 1:1',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Verb, then the actor',
    note: 'A Hebrew story often names the act before the one who does it. בָּרָא is the verb. אֱלֹהִים follows it. The English of the verse starts with God. The Hebrew starts with created.',
    steps: [
      {
        title: 'Created, then God',
        body: 'Read the two words in Hebrew order. The act is named first.',
        lines: [
          { form: 'בָּרָא אֱלֹהִים', sound: 'ba-ra e-lo-heem', gloss: 'he created, God', note: 'The verb stands first.', href: '/lexicon/H1254' },
        ],
      },
      {
        title: 'The same line in English order',
        body: 'The ESV opens with God. When you read the Hebrew, keep the verb in front.',
        lines: [
          { form: 'בָּרָא אֱלֹהִים אֵת', sound: 'ba-ra e-lo-heem et', gloss: 'God created', note: 'אֵת marks the object. It is not the verb and not the subject.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word comes first in Hebrew, בָּרָא or אֱלֹהִים?', answer: 'בָּרָא. The verb stands first. God follows it.' },
      { prompt: 'Where does the ESV put God in this verse?', answer: 'At the beginning: In the beginning, God created.' },
      { prompt: 'What does אֵת do in the line?', answer: 'It marks the object. It is not the verb.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-gen-subject-earth',
    title: 'The earth is the subject',
    aim: 'Name הָאָרֶץ as the subject of הָיְתָה.',
    practices: ['וְהָאָרֶץ is the subject', 'הָיְתָה agrees with the earth'],
    reference: 'Genesis 1:2',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Which word is the subject',
    note: 'הָיְתָה means was, said of a feminine noun. The noun that matches it is הָאָרֶץ, the earth. Darkness and the deep come later. They are not the subject of this verb.',
    steps: [
      {
        title: 'The earth was',
        body: 'The noun stands before the verb. The ending of the verb matches the earth.',
        lines: [
          { form: 'וְהָאָרֶץ הָיְתָה', sound: 've-ha-a-rets ha-ye-ta', gloss: 'And the earth was', note: 'הָאָרֶץ is the subject.', href: '/lexicon/H776' },
        ],
      },
      {
        title: 'The verb takes her ending',
        body: 'הָיְתָה is feminine. It is looking back at the earth, not forward at the deep.',
        lines: [
          { form: 'הָיְתָה', sound: 'ha-ye-ta', gloss: 'was', note: 'Feminine: she was. The subject is the earth.', href: '/lexicon/H1961' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the subject of הָיְתָה?', answer: 'הָאָרֶץ, the earth.' },
      { prompt: 'Why is the verb feminine?', answer: 'The earth is feminine. הָיְתָה agrees with it.' },
      { prompt: 'Is תְהוֹם the subject of הָיְתָה?', answer: 'No. The deep comes later. The subject is the earth.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-gen-face-of-the-deep',
    title: 'Face of the deep',
    aim: 'Hear פְּנֵי תְהוֹם as a construct chain, face bound to the deep.',
    practices: ['פְּנֵי is bound', 'תְהוֹם is the free noun'],
    reference: 'Genesis 1:2',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'A construct chain',
    note: 'פְּנֵי does not stand alone. It is bound to תְהוֹם. Davidson describes the first noun as the bound form and the second as the free noun. The English is of the deep. The ESV says over the face of the deep.',
    steps: [
      {
        title: 'Two nouns, one phrase',
        body: 'Read them as one chain. Face belongs to the deep.',
        lines: [
          { form: 'פְּנֵי תְהוֹם', sound: 'pe-ney te-hom', gloss: 'the face of the deep', note: 'פְּנֵי is bound. תְהוֹם is free.', href: '/lexicon/H6440' },
        ],
      },
      {
        title: 'The first noun leans',
        body: 'A bound noun is waiting for the next word. פְּנֵי waits for תְהוֹם.',
        lines: [
          { form: 'פְּנֵי', sound: 'pe-ney', gloss: 'face of', note: 'Bound form. It does not mean faces by itself here.', href: '/lexicon/H6440' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is bound in פְּנֵי תְהוֹם?', answer: 'פְּנֵי. It is the face of the deep.' },
      { prompt: 'What is the free noun?', answer: 'תְהוֹם, the deep.' },
      { prompt: 'What is the ESV of the phrase?', answer: 'The face of the deep.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-gen-hovering',
    title: 'Hovering is a participle',
    aim: 'Hear מְרַחֶפֶת as a participle, not a second main verb.',
    practices: ['מְרַחֶפֶת is a piel participle', 'הָיְתָה carries was'],
    reference: 'Genesis 1:2',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Participle',
    note: 'מְרַחֶפֶת is a piel participle of רחף, hovering. It tells what the Spirit was doing. It is not a story verb with the waw-consecutive. The ESV says was hovering.',
    steps: [
      {
        title: 'Was hovering',
        body: 'The participle describes the Spirit over the waters. The English supplies was.',
        lines: [
          { form: 'מְרַחֶפֶת', sound: 'me-ra-khe-fet', gloss: 'was hovering', note: 'Piel participle. Not a finite story verb.', href: '/lexicon/H7363' },
        ],
      },
      {
        title: 'The finite verb is earlier',
        body: 'הָיְתָה is the finite verb of the opening clause, said of the earth. The hovering is a participle clause of its own.',
        lines: [
          { form: 'הָיְתָה', sound: 'ha-ye-ta', gloss: 'was', note: 'Finite verb of the earth clause.' },
          { form: 'מְרַחֶפֶת', sound: 'me-ra-khe-fet', gloss: 'hovering', note: 'Participle.', href: '/lexicon/H7363' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is מְרַחֶפֶת?', answer: 'A piel participle: hovering.' },
      { prompt: 'Is מְרַחֶפֶת the story verb and then she hovered?', answer: 'No. It is a participle. The ESV says was hovering.' },
      { prompt: 'Which stem is it?', answer: 'Piel.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-gen-and-god-said',
    title: 'And God said',
    aim: 'Name וַיֹּאמֶר as the waw-consecutive, the story past.',
    practices: ['וַיֹּאמֶר is waw-consecutive', 'The vav has a short a and the yod has a dagesh'],
    reference: 'Genesis 1:6',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Waw-consecutive',
    note: 'וַיֹּאמֶר is not the ordinary and, which is וְ. The vav has patah, and the next letter has a dagesh. Harper calls this the waw-consecutive. It carries the story: and he said. The ESV is And God said.',
    steps: [
      {
        title: 'And he said',
        body: 'The shape of the vav is the story past. God is the one who speaks, and the verb is already in the story chain.',
        lines: [
          { form: 'וַיֹּאמֶר אֱלֹהִים', sound: 'va-yo-mer e-lo-heem', gloss: 'And God said', note: 'Waw-consecutive on אמר.', href: '/lexicon/H559' },
        ],
      },
      {
        title: 'Not the plain and',
        body: 'וְ is and, said ve. וַיֹּאמֶר is a different pattern. The a and the dagesh put the verb in the narrative past.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', note: 'Patah under the vav, dagesh in the yod.', href: '/lexicon/H559' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the syntax name for the vav in וַיֹּאמֶר?', answer: 'Waw-consecutive. It is the story past: and he said.' },
      { prompt: 'How is that vav different from וְ?', answer: 'It has a short a, and the next letter has a dagesh. וְ is the plain and.' },
      { prompt: 'What is the ESV of וַיֹּאמֶר אֱלֹהִים here?', answer: 'And God said.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-gen-he-separated',
    title: 'He separated',
    aim: 'Hear וַיַּבְדֵּל as hiphil: he separated the light from the darkness.',
    practices: ['וַיַּבְדֵּל is hiphil', 'The qal of this root is be separate'],
    reference: 'Genesis 1:4',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Hiphil',
    note: 'בָּדַל in the qal is to be separate. The hiphil is to make a separation. וַיַּבְדֵּל is that hiphil in the story past. BDB lists the form under the hiphil. The ESV is God separated the light from the darkness.',
    steps: [
      {
        title: 'And he separated',
        body: 'The stem is hiphil. God is the one who makes the division.',
        lines: [
          { form: 'וַיַּבְדֵּל', sound: 'va-yav-del', gloss: 'and he separated', note: 'Hiphil of בדל, waw-consecutive.', href: '/lexicon/H914' },
        ],
      },
      {
        title: 'The stem is the point',
        body: 'The story-vav is already familiar. Here the new fact is the stem. Hiphil means he caused the separation. He did not merely stand apart.',
        lines: [
          { form: 'וַיַּבְדֵּל אֱלֹהִים', sound: 'va-yav-del e-lo-heem', gloss: 'God separated', note: 'אֱלֹהִים is the one who separates.', href: '/lexicon/H914' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַיַּבְדֵּל?', answer: 'Hiphil.' },
      { prompt: 'What does the hiphil add to בדל?', answer: 'He made a separation. The ESV is God separated the light from the darkness.' },
      { prompt: 'What would the plain qal mean?', answer: 'To be separate, rather than to separate something.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-gen-be-gathered',
    title: 'Let them be gathered',
    aim: 'Hear יִקָּווּ as niphal: the waters are gathered, they do not gather themselves in the qal.',
    practices: ['יִקָּווּ is niphal', 'The waters are the ones gathered'],
    reference: 'Genesis 1:9',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Niphal',
    note: 'יִקָּווּ is niphal. The dagesh in the qof shows the nun of the niphal drawn into the next letter. The waters undergo the gathering. The ESV is Let the waters under the heavens be gathered together. The lexicon headword also means wait. Here the ESV sense is gathered.',
    steps: [
      {
        title: 'Be gathered',
        body: 'The niphal is passive or middle. The waters are gathered to one place.',
        lines: [
          { form: 'יִקָּווּ הַמַּיִם', sound: 'yik-ka-vu ha-ma-yim', gloss: 'Let the waters be gathered together', note: 'Niphal. The waters are gathered.', href: '/lexicon/H6960' },
        ],
      },
      {
        title: 'The nun is hidden',
        body: 'A niphal often keeps a nun, or hides it as a dagesh. Here the dagesh in the qof is that hidden nun.',
        lines: [
          { form: 'יִקָּווּ', sound: 'yik-ka-vu', gloss: 'be gathered together', note: 'Niphal, with dagesh for the nun.', href: '/lexicon/H6960' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is יִקָּווּ?', answer: 'Niphal.' },
      { prompt: 'What is the ESV sense here?', answer: 'Be gathered together. Let the waters be gathered together.' },
      { prompt: 'What does the dagesh in the qof show?', answer: 'The nun of the niphal, drawn into the next letter.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-gen-dividing',
    title: 'Let it divide',
    aim: 'Hear מַבְדִּיל as a hiphil participle after וִיהִי.',
    practices: ['מַבְדִּיל is a hiphil participle', 'וִיהִי is the finite verb'],
    reference: 'Genesis 1:6',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Participle',
    note: 'וִיהִי is let it be. מַבְדִּיל is a hiphil participle, dividing. The participle names the role. It is not a second finite verb. The ESV is let it separate the waters from the waters.',
    steps: [
      {
        title: 'Let it be a divider',
        body: 'The finite verb is וִיהִי. The participle tells what it is to be doing.',
        lines: [
          { form: 'וִיהִי מַבְדִּיל', sound: 'vi-hi mav-dil', gloss: 'and let it separate', note: 'וִיהִי is the verb. מַבְדִּיל is a participle.', href: '/lexicon/H914' },
        ],
      },
      {
        title: 'Hiphil participle',
        body: 'The mem at the front is the participle prefix of the hiphil. The same root, in the story past, was וַיַּבְדֵּל.',
        lines: [
          { form: 'מַבְדִּיל', sound: 'mav-dil', gloss: 'separating', note: 'Hiphil participle.', href: '/lexicon/H914' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is מַבְדִּיל?', answer: 'A hiphil participle: dividing, separating.' },
      { prompt: 'Which word is the finite verb in וִיהִי מַבְדִּיל?', answer: 'וִיהִי. Let it be.' },
      { prompt: 'What is the ESV idea?', answer: 'Let it separate the waters from the waters.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-gen-to-give-light',
    title: 'To give light',
    aim: 'Hear לְהָאִיר as an infinitive of purpose, not the main verb.',
    practices: ['לְהָאִיר is an infinitive', 'The lamed marks purpose'],
    reference: 'Genesis 1:15',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Infinitive',
    note: 'לְהָאִיר is the hiphil infinitive of אור with ל. It names the purpose: to give light. It does not carry the clause. The ESV is to give light upon the earth.',
    steps: [
      {
        title: 'To give light upon the earth',
        body: 'The infinitive tells why the lights are there. It is not a story verb.',
        lines: [
          { form: 'לְהָאִיר עַל הָאָרֶץ', sound: 'le-ha-ir al ha-a-rets', gloss: 'to give light upon the earth', note: 'Infinitive of purpose.', href: '/lexicon/H215' },
        ],
      },
      {
        title: 'לְ plus the infinitive',
        body: 'The lamed is to. The form after it is not a finite he gave light. It is the act as a purpose.',
        lines: [
          { form: 'לְהָאִיר', sound: 'le-ha-ir', gloss: 'to give light', note: 'Hiphil infinitive.', href: '/lexicon/H215' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is לְהָאִיר?', answer: 'An infinitive: to give light.' },
      { prompt: 'Is it the main verb of the clause?', answer: 'No. It names the purpose.' },
      { prompt: 'What is the ESV?', answer: 'To give light upon the earth.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-gen-beast-of-the-earth',
    title: 'Beast of the earth',
    aim: 'Hear וְחַיְתוֹ אֶרֶץ as a construct chain, beast bound to earth.',
    practices: ['חַיְתוֹ is the bound form', 'The ending is of, not his'],
    reference: 'Genesis 1:24',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Construct chain',
    note: 'וְחַיְתוֹ אֶרֶץ is beast of the earth. The holem-vav is the old bound ending. It does not mean his beast. The second noun, אֶרֶץ, is free. The ESV is beasts of the earth.',
    steps: [
      {
        title: 'One chain',
        body: 'Read the two words as one phrase. The first leans on the second.',
        lines: [
          { form: 'וְחַיְתוֹ אֶרֶץ', sound: 've-khay-to e-rets', gloss: 'beasts of the earth', note: 'Bound noun, then the free noun.', href: '/lexicon/H2416' },
        ],
      },
      {
        title: 'The ending is the bond',
        body: 'The וֹ on חַיְתוֹ is the construct ending of this word, beast of. The earth is what it is bound to.',
        lines: [
          { form: 'וְחַיְתוֹ', sound: 've-khay-to', gloss: 'beast of', note: 'Bound form.', href: '/lexicon/H2416' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of phrase is וְחַיְתוֹ אֶרֶץ?', answer: 'A construct chain: beast of the earth.' },
      { prompt: 'Does the ending on חַיְתוֹ mean his?', answer: 'No. It is the bound ending, beast of.' },
      { prompt: 'What is the ESV?', answer: 'Beasts of the earth.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-gen-he-blessed',
    title: 'He blessed them',
    aim: 'Hear וַיְבָרֶךְ as piel of ברך.',
    practices: ['וַיְבָרֶךְ is piel', 'The qal of this root is kneel'],
    reference: 'Genesis 1:22',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Piel',
    note: 'בָּרַךְ in the qal is to kneel. The piel is to bless. וַיְבָרֶךְ is that piel in the story past. The ESV is And God blessed them.',
    steps: [
      {
        title: 'And he blessed',
        body: 'The stem is piel. God is the one who blesses.',
        lines: [
          { form: 'וַיְבָרֶךְ אֹתָם אֱלֹהִים', sound: 'va-ye-va-rekh o-tam e-lo-heem', gloss: 'And God blessed them', note: 'Piel of ברך.', href: '/lexicon/H1288' },
        ],
      },
      {
        title: 'Why piel',
        body: 'Blessing in this narrative is the piel, not the qal of kneeling. The story-vav only places it in the past of the story.',
        lines: [
          { form: 'וַיְבָרֶךְ', sound: 'va-ye-va-rekh', gloss: 'and he blessed', note: 'Piel.', href: '/lexicon/H1288' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַיְבָרֶךְ?', answer: 'Piel.' },
      { prompt: 'What is the ESV?', answer: 'And God blessed them.' },
      { prompt: 'What is the qal of this root?', answer: 'To kneel. The piel is to bless.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-gen-image-of-god',
    title: 'In the image of God',
    aim: 'Hear בְּצֶלֶם אֱלֹהִים as in plus a construct chain.',
    practices: ['צֶלֶם is bound to אֱלֹהִים', 'בְּ is the preposition in'],
    reference: 'Genesis 1:27',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Construct chain',
    note: 'בְּ is in. צֶלֶם is bound to אֱלֹהִים. The chain is image of God. The ESV is in the image of God. The reader points צֶלֶם with segol.',
    steps: [
      {
        title: 'Image of God',
        body: 'The preposition is in. The two nouns are a construct chain.',
        lines: [
          { form: 'בְּצֶלֶם אֱלֹהִים', sound: 'be-tse-lem e-lo-heem', gloss: 'in the image of God', note: 'צֶלֶם is bound to אֱלֹהִים.', href: '/lexicon/H6754' },
        ],
      },
      {
        title: 'Bound, then free',
        body: 'The first noun does not take the article here. It is bound to the name that follows.',
        lines: [
          { form: 'בְּצֶלֶם', sound: 'be-tse-lem', gloss: 'in the image of', note: 'Bound form after בְּ.', href: '/lexicon/H6754' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the construct chain in בְּצֶלֶם אֱלֹהִים?', answer: 'Image of God. צֶלֶם is bound to אֱלֹהִים.' },
      { prompt: 'What does בְּ add?', answer: 'In.' },
      { prompt: 'What is the ESV?', answer: 'In the image of God.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-gen-god-created-man',
    title: 'God created the man',
    aim: 'Name אֱלֹהִים as the subject, and הָאָדָם as the object after אֶת.',
    practices: ['אֱלֹהִים is the subject', 'אֶת marks הָאָדָם'],
    reference: 'Genesis 1:27',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Which word is the subject',
    note: 'וַיִּבְרָא is and he created. The subject is the next word, אֱלֹהִים. אֶת marks הָאָדָם as the object. The man is not the subject. The ESV is So God created man.',
    steps: [
      {
        title: 'God, then the object',
        body: 'After a story verb, the noun that follows is often the subject. אֶת then marks what was created.',
        lines: [
          { form: 'וַיִּבְרָא אֱלֹהִים אֶת הָאָדָם', sound: 'va-yiv-ra e-lo-heem et ha-a-dam', gloss: 'God created the man', note: 'אֱלֹהִים is the subject. הָאָדָם is the object.', href: '/lexicon/H430' },
        ],
      },
      {
        title: 'אֶת is the object marker',
        body: 'הָאָדָם comes after אֶת. That is how you know it is not a second subject.',
        lines: [
          { form: 'אֶת הָאָדָם', sound: 'et ha-a-dam', gloss: 'the man, as object', note: 'אֶת marks the object.', href: '/lexicon/H120' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the subject of וַיִּבְרָא?', answer: 'אֱלֹהִים. God.' },
      { prompt: 'What is הָאָדָם in this clause?', answer: 'The object. אֶת marks it.' },
      { prompt: 'What is the ESV opening?', answer: 'So God created man.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-gen-he-made',
    title: 'He made is qal',
    aim: 'Hear וַיַּעַשׂ as qal of עשה, even though the prefix vowel is a.',
    practices: ['וַיַּעַשׂ is qal', 'The ayin keeps the prefix vowel as a'],
    reference: 'Genesis 1:16',
    book: 'Genesis',
    chapter: 1,
    noteTitle: 'Qal',
    note: 'וַיַּעַשׂ looks a little like a hiphil, because the vowel under the yod is a. It is qal of עשה, he made. The ayin is a guttural, so the prefix takes patah. The ESV is And God made. BDB lists the narrative form under the qal.',
    steps: [
      {
        title: 'And God made',
        body: 'The stem is the simple qal. God made the lights.',
        lines: [
          { form: 'וַיַּעַשׂ אֱלֹהִים', sound: 'va-ya-as e-lo-heem', gloss: 'And God made', note: 'Qal of עשה.', href: '/lexicon/H6213' },
        ],
      },
      {
        title: 'Why the vowel is a',
        body: 'A hiphil also likes an a in the prefix. Here the a is from the guttural ayin in a qal story form. The meaning is he made, the simple act.',
        lines: [
          { form: 'וַיַּעַשׂ', sound: 'va-ya-as', gloss: 'and he made', note: 'Qal, not hiphil.', href: '/lexicon/H6213' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַיַּעַשׂ?', answer: 'Qal.' },
      { prompt: 'Why is the vowel under the yod a?', answer: 'The ayin is a guttural, so the qal prefix takes patah.' },
      { prompt: 'What is the ESV?', answer: 'And God made.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-word-of-the-lord',
    title: 'The word of the LORD',
    aim: 'Hear דְּבַר יְהוָה as a construct chain, and בֶּן אֲמִתַּי as a second one.',
    practices: ['דְּבַר is bound to יְהוָה', 'בֶּן is bound to אֲמִתַּי'],
    reference: 'Jonah 1:1',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Construct chain',
    note: 'דְּבַר is the bound form of דָּבָר. It leans on יְהוָה. Say a-do-nai. The same verse binds בֶּן to אֲמִתַּי, son of Amittai. The ESV is the word of the LORD came to Jonah the son of Amittai.',
    steps: [
      {
        title: 'Word of the LORD',
        body: 'The first noun is bound. The name is free.',
        lines: [
          { form: 'דְּבַר יְהוָה', sound: 'de-var a-do-nai', gloss: 'the word of the LORD', note: 'דְּבַר is bound. Say a-do-nai.', href: '/lexicon/H1697' },
        ],
      },
      {
        title: 'Son of Amittai',
        body: 'The same pattern again. Son does not stand alone. It is son of Amittai.',
        lines: [
          { form: 'בֶן אֲמִתַּי', sound: 'ben a-mi-tai', gloss: 'the son of Amittai', note: 'A second construct chain.', href: '/lexicon/H1121' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is דְּבַר יְהוָה?', answer: 'A construct chain: the word of the LORD.' },
      { prompt: 'Which noun is bound in בֶּן אֲמִתַּי?', answer: 'בֶּן. Son of Amittai.' },
      { prompt: 'How do you say יְהוָה?', answer: 'a-do-nai.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-to-tarshish',
    title: 'To Tarshish',
    aim: 'Hear the final he of תַּרְשִׁישָׁה as the directive he.',
    practices: ['תַּרְשִׁישָׁה is toward Tarshish', 'The he is direction, not a feminine ending'],
    reference: 'Jonah 1:3',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Directive he',
    note: 'תַּרְשִׁישׁ is the place. The he on תַּרְשִׁישָׁה turns the name into the destination. Gesenius–Kautzsch–Cowley call this the he of direction. The ESV is to Tarshish.',
    steps: [
      {
        title: 'Toward the city',
        body: 'Jonah rises in order to flee, and the he names where.',
        lines: [
          { form: 'לִבְרֹחַ תַּרְשִׁישָׁה', sound: 'liv-ro-akh tar-shi-sha', gloss: 'to flee to Tarshish', note: 'The final he is direction.', href: '/lexicon/H8659' },
        ],
      },
      {
        title: 'The he is not she',
        body: 'Tarshish is a place name. The he does not make it feminine. It means toward.',
        lines: [
          { form: 'תַּרְשִׁישָׁה', sound: 'tar-shi-sha', gloss: 'to Tarshish', note: 'Directive he.', href: '/lexicon/H8659' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final he on תַּרְשִׁישָׁה do?', answer: 'It is the directive he: toward Tarshish, to Tarshish.' },
      { prompt: 'Is that he a feminine ending?', answer: 'No. It marks direction.' },
      { prompt: 'What is the ESV?', answer: 'To Tarshish.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-to-flee',
    title: 'To flee',
    aim: 'Hear לִבְרֹחַ as an infinitive of purpose after וַיָּקָם.',
    practices: ['לִבְרֹחַ is an infinitive', 'וַיָּקָם is the main verb'],
    reference: 'Jonah 1:3',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Infinitive',
    note: 'וַיָּקָם is the story verb, he rose. לִבְרֹחַ is the infinitive of ברח with ל, to flee. The infinitive tells why he rose. It is not a second main verb. The ESV is Jonah rose to flee to Tarshish.',
    steps: [
      {
        title: 'Rose to flee',
        body: 'The finite verb is rose. To flee is the purpose.',
        lines: [
          { form: 'וַיָּקָם יוֹנָה לִבְרֹחַ', sound: 'va-ya-kom yo-na liv-ro-akh', gloss: 'Jonah rose to flee', note: 'לִבְרֹחַ is the infinitive.', href: '/lexicon/H1272' },
        ],
      },
      {
        title: 'The lamed of purpose',
        body: 'לִ on the infinitive is to. The main event in the story chain is וַיָּקָם.',
        lines: [
          { form: 'לִבְרֹחַ', sound: 'liv-ro-akh', gloss: 'to flee', note: 'Infinitive construct with ל.', href: '/lexicon/H1272' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is לִבְרֹחַ?', answer: 'An infinitive: to flee.' },
      { prompt: 'Which word is the main story verb?', answer: 'וַיָּקָם. He rose.' },
      { prompt: 'What is the ESV?', answer: 'Jonah rose to flee to Tarshish.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-the-lord-hurled',
    title: 'The LORD hurled',
    aim: 'See וַיהוָה הֵטִיל put the subject before a perfect, off the waw-consecutive chain.',
    practices: ['The subject stands before הֵטִיל', 'הֵטִיל is a perfect, not וַיָּטֶל'],
    reference: 'Jonah 1:4',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Word order',
    note: 'A waw-consecutive would look like וַיָּטֶל, and he hurled. This line is different. וַ is and, the subject יְהוָה stands next, and הֵטִיל is a perfect. The subject before a perfect breaks the and-then chain and names who did it. Say va-do-nai. The ESV is But the LORD hurled a great wind.',
    steps: [
      {
        title: 'Subject, then the perfect',
        body: 'Read the name before the verb. That order is the syntax.',
        lines: [
          { form: 'וַיהוָה הֵטִיל', sound: 'va-do-nai he-til', gloss: 'But the LORD hurled', note: 'Subject before a perfect. Say va-do-nai.', href: '/lexicon/H2904' },
        ],
      },
      {
        title: 'Not the story-vav pattern',
        body: 'הֵטִיל has no yod prefix and no dagesh of the waw-consecutive. The perfect, with the subject in front, is a new start.',
        lines: [
          { form: 'הֵטִיל', sound: 'he-til', gloss: 'hurled', note: 'Perfect. The subject is יְהוָה.', href: '/lexicon/H2904' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the word order of וַיהוָה הֵטִיל?', answer: 'The subject stands before the perfect.' },
      { prompt: 'Is הֵטִיל a waw-consecutive?', answer: 'No. It is a perfect. The subject comes first.' },
      { prompt: 'What is the ESV?', answer: 'But the LORD hurled a great wind.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-the-ship',
    title: 'The ship thought to break',
    aim: 'Hear חִשְּׁבָה as piel, with the ship as the one who is minded to break up.',
    practices: ['חִשְּׁבָה is piel', 'The ship is the one who is minded'],
    reference: 'Jonah 1:4',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Piel',
    note: 'חִשְּׁבָה is piel perfect, she was minded. The subject is וְהָאֳנִיָּה, the ship, feminine. The ESV says the ship threatened to break up. The lexicon gloss think or devise is the same verb. Follow the ESV threatened.',
    steps: [
      {
        title: 'The ship threatened',
        body: 'Piel of חשב. The ship is feminine, so the verb ends in ה.',
        lines: [
          { form: 'וְהָאֳנִיָּה חִשְּׁבָה', sound: 've-ha-o-ni-ya khish-she-va', gloss: 'the ship threatened', note: 'Piel perfect, said of the ship.', href: '/lexicon/H2803' },
        ],
      },
      {
        title: 'Minded to break',
        body: 'The piel is the verb of the clause. The ESV threatened is this stem. The qal of the root would be he thought or he devised, without the ship being minded to break.',
        lines: [
          { form: 'חִשְּׁבָה', sound: 'khish-she-va', gloss: 'threatened', note: 'Piel of חשב.', href: '/lexicon/H2803' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is חִשְּׁבָה?', answer: 'Piel.' },
      { prompt: 'Who is the verb said of?', answer: 'The ship, וְהָאֳנִיָּה.' },
      { prompt: 'What is the ESV?', answer: 'The ship threatened to break up.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-to-break-up',
    title: 'To break up',
    aim: 'Hear לְהִשָּׁבֵר as a niphal infinitive, not the main verb.',
    practices: ['לְהִשָּׁבֵר is a niphal infinitive', 'חִשְּׁבָה is the main verb'],
    reference: 'Jonah 1:4',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Infinitive',
    note: 'לְהִשָּׁבֵר is the niphal infinitive of שבר, to be broken. The main verb is חִשְּׁבָה. The infinitive names what the ship was minded to do. The ESV is to break up.',
    steps: [
      {
        title: 'Threatened to break up',
        body: 'The infinitive is not a second finite verb. It completes threatened.',
        lines: [
          { form: 'חִשְּׁבָה לְהִשָּׁבֵר', sound: 'khish-she-va le-hish-sha-ver', gloss: 'threatened to break up', note: 'The infinitive is לְהִשָּׁבֵר.', href: '/lexicon/H7665' },
        ],
      },
      {
        title: 'Niphal infinitive',
        body: 'The הִ and the dagesh are the niphal. The ship is broken. It does not break something else.',
        lines: [
          { form: 'לְהִשָּׁבֵר', sound: 'le-hish-sha-ver', gloss: 'to break up', note: 'Niphal infinitive.', href: '/lexicon/H7665' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is לְהִשָּׁבֵר?', answer: 'A niphal infinitive: to break up, to be broken.' },
      { prompt: 'Which word is the main verb?', answer: 'חִשְּׁבָה. Threatened.' },
      { prompt: 'What stem is the infinitive?', answer: 'Niphal.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-jonah-had-gone-down',
    title: 'Jonah had gone down',
    aim: 'See וְיוֹנָה יָרַד put the subject before a perfect, a side scene off the story chain.',
    practices: ['יוֹנָה stands before יָרַד', 'יָרַד is a perfect'],
    reference: 'Jonah 1:5',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Word order',
    note: 'The sailors act in waw-consecutive verbs. Jonah’s line is different. וְיוֹנָה is and Jonah, and יָרַד is a perfect, he had gone down. Subject before perfect sets him beside the main chain. The ESV is But Jonah had gone down.',
    steps: [
      {
        title: 'Jonah, then the perfect',
        body: 'The name comes first. The verb is not וַיֵּרֶד.',
        lines: [
          { form: 'וְיוֹנָה יָרַד', sound: 've-yo-na ya-rad', gloss: 'But Jonah had gone down', note: 'Subject before a perfect.', href: '/lexicon/H3381' },
        ],
      },
      {
        title: 'A side scene',
        body: 'יָרַד is qal perfect. The order says this is background to what the sailors are doing.',
        lines: [
          { form: 'יָרַד', sound: 'ya-rad', gloss: 'had gone down', note: 'Qal perfect.', href: '/lexicon/H3381' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the word order of וְיוֹנָה יָרַד?', answer: 'The subject Jonah stands before the perfect.' },
      { prompt: 'Is יָרַד a waw-consecutive?', answer: 'No. It is a perfect. The subject comes first.' },
      { prompt: 'What is the ESV?', answer: 'But Jonah had gone down.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-fast-asleep',
    title: 'He was fast asleep',
    aim: 'Hear וַיֵּרָדַם as niphal: he was in a deep sleep.',
    practices: ['וַיֵּרָדַם is niphal', 'The stem means he was asleep'],
    reference: 'Jonah 1:5',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Niphal',
    note: 'וַיֵּרָדַם is niphal of רדם, he was fast asleep. The niphal is the stem of that deep sleep. The ESV is and was fast asleep.',
    steps: [
      {
        title: 'And was fast asleep',
        body: 'The story-vav places it in the narrative. The stem is niphal.',
        lines: [
          { form: 'וַיֵּרָדַם', sound: 'va-ye-ra-dam', gloss: 'and was fast asleep', note: 'Niphal.', href: '/lexicon/H7290' },
        ],
      },
      {
        title: 'The stem',
        body: 'He does not put someone else to sleep here. The niphal says he himself was sunk in sleep.',
        lines: [
          { form: 'וַיֵּרָדַם', sound: 'va-ye-ra-dam', gloss: 'was fast asleep', note: 'Niphal of רדם.', href: '/lexicon/H7290' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַיֵּרָדַם?', answer: 'Niphal.' },
      { prompt: 'What is the ESV?', answer: 'And was fast asleep.' },
      { prompt: 'Who is asleep?', answer: 'Jonah. The verb is said of him.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-they-cast',
    title: 'They cast lots',
    aim: 'Hear וַיַּפִּלוּ as hiphil of נפל: they cast, they did not fall.',
    practices: ['וַיַּפִּלוּ is hiphil', 'The ESV is cast, not fell'],
    reference: 'Jonah 1:7',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Hiphil',
    note: 'נָפַל in the qal is to fall. The hiphil is to cause to fall, to cast. וַיַּפִּלוּ is that hiphil. The catalog gloss fall belongs to the qal. The ESV is So they cast lots.',
    steps: [
      {
        title: 'And they cast',
        body: 'The stem changes fall into cast. They make the lots fall.',
        lines: [
          { form: 'וַיַּפִּלוּ', sound: 'va-ya-pi-lu', gloss: 'and they cast', note: 'Hiphil of נפל.', href: '/lexicon/H5307' },
        ],
      },
      {
        title: 'Follow the ESV',
        body: 'A lexicon that stops at fall is describing the qal. This form is hiphil. The English of the verse is cast.',
        lines: [
          { form: 'וַיַּפִּלוּ', sound: 'va-ya-pi-lu', gloss: 'cast', note: 'Hiphil.', href: '/lexicon/H5307' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַיַּפִּלוּ?', answer: 'Hiphil.' },
      { prompt: 'What is the ESV sense?', answer: 'They cast lots.' },
      { prompt: 'What would the qal mean?', answer: 'To fall. The hiphil is to cast.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-the-lot-fell',
    title: 'The lot fell',
    aim: 'Name הַגּוֹרָל as the subject of וַיִּפֹּל.',
    practices: ['הַגּוֹרָל is the subject', 'The men were the subject of the casting verb'],
    reference: 'Jonah 1:7',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Which word is the subject',
    note: 'וַיַּפִּלוּ has the men as its subject: they cast. The next verb is different. וַיִּפֹּל is qal, it fell, and the subject is הַגּוֹרָל, the lot. The ESV is and the lot fell on Jonah.',
    steps: [
      {
        title: 'The lot fell',
        body: 'After the story verb, the noun is the subject. The lot fell. Jonah is where it fell, not the subject.',
        lines: [
          { form: 'וַיִּפֹּל הַגּוֹרָל', sound: 'va-yi-pol ha-go-ral', gloss: 'and the lot fell', note: 'הַגּוֹרָל is the subject.', href: '/lexicon/H1486' },
        ],
      },
      {
        title: 'A different subject from the men',
        body: 'וַיַּפִּלוּ was they cast. וַיִּפֹּל is the lot fell. Keep the subjects apart.',
        lines: [
          { form: 'הַגּוֹרָל', sound: 'ha-go-ral', gloss: 'the lot', note: 'Subject of וַיִּפֹּל.', href: '/lexicon/H1486' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the subject of וַיִּפֹּל?', answer: 'הַגּוֹרָל, the lot.' },
      { prompt: 'Who is the subject of וַיַּפִּלוּ?', answer: 'The men. They cast.' },
      { prompt: 'What is the ESV?', answer: 'And the lot fell on Jonah.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-i-fear',
    title: 'I fear',
    aim: 'Hear יָרֵא as a participle, with אֲנִי as the subject.',
    practices: ['יָרֵא is a qal participle', 'אֲנִי is the subject'],
    reference: 'Jonah 1:9',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Participle',
    note: 'יָרֵא is the qal participle of ירא, fearing. It is not a story verb. אֲנִי is the subject: I. The ESV is I fear the LORD.',
    steps: [
      {
        title: 'I am one who fears',
        body: 'The participle describes Jonah. The pronoun is the subject.',
        lines: [
          { form: 'אֲנִי יָרֵא', sound: 'a-ni ya-re', gloss: 'I fear', note: 'יָרֵא is a participle.', href: '/lexicon/H3373' },
        ],
      },
      {
        title: 'Not and he feared',
        body: 'A story verb would be וַיִּירָא. This line uses a participle. He is telling who he is.',
        lines: [
          { form: 'יָרֵא', sound: 'ya-re', gloss: 'fearing', note: 'Qal participle.', href: '/lexicon/H3373' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is יָרֵא here?', answer: 'A qal participle: fearing.' },
      { prompt: 'Which word is the subject?', answer: 'אֲנִי. I.' },
      { prompt: 'What is the ESV?', answer: 'I fear the LORD.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-appointed',
    title: 'The LORD appointed a fish',
    aim: 'Hear וַיְמַן as piel of מנה: he appointed.',
    practices: ['וַיְמַן is piel', 'יְהוָה is the one who appoints'],
    reference: 'Jonah 2:1 (MT; English 1:17)',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Piel',
    note: 'This is Hebrew 2:1, the fish. מָנָה in the qal is to count. The piel is to appoint. וַיְמַן is that piel in the story past. The ESV, at English 1:17, is the LORD appointed a great fish.',
    steps: [
      {
        title: 'Appointed',
        body: 'The stem is piel. The LORD appoints the fish.',
        lines: [
          { form: 'וַיְמַן יְהוָה דָּג', sound: 'va-ye-man a-do-nai dag', gloss: 'the LORD appointed a fish', note: 'Piel. Say a-do-nai. Hebrew 2:1.', href: '/lexicon/H4487' },
        ],
      },
      {
        title: 'Count, or appoint',
        body: 'The qal would be he counted. The piel in this story is he appointed.',
        lines: [
          { form: 'וַיְמַן', sound: 'va-ye-man', gloss: 'and he appointed', note: 'Piel of מנה.', href: '/lexicon/H4487' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַיְמַן?', answer: 'Piel.' },
      { prompt: 'What is the ESV sense?', answer: 'The LORD appointed a great fish.' },
      { prompt: 'Which verse is this in the Hebrew numbering?', answer: 'Jonah 2:1, the fish.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-to-swallow',
    title: 'To swallow Jonah',
    aim: 'Hear לִבְלֹעַ as an infinitive of purpose after appointed.',
    practices: ['לִבְלֹעַ is an infinitive', 'וַיְמַן is the main verb'],
    reference: 'Jonah 2:1 (MT; English 1:17)',
    book: 'Jonah',
    chapter: 1,
    noteTitle: 'Infinitive',
    note: 'לִבְלֹעַ is the infinitive of בלע, to swallow. It tells why the fish was appointed. וַיְמַן is the main verb. The ESV, at English 1:17, is to swallow up Jonah.',
    steps: [
      {
        title: 'Appointed to swallow',
        body: 'The infinitive is the purpose. It is not a second story verb.',
        lines: [
          { form: 'וַיְמַן יְהוָה דָּג גָּדוֹל לִבְלֹעַ', sound: 'va-ye-man a-do-nai dag ga-dol liv-lo-a', gloss: 'the LORD appointed a great fish to swallow', note: 'לִבְלֹעַ is the infinitive.', href: '/lexicon/H1104' },
        ],
      },
      {
        title: 'לִ on the infinitive',
        body: 'The lamed is to. Swallow is the act aimed at, not the main event of the clause.',
        lines: [
          { form: 'לִבְלֹעַ', sound: 'liv-lo-a', gloss: 'to swallow', note: 'Infinitive.', href: '/lexicon/H1104' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is לִבְלֹעַ?', answer: 'An infinitive: to swallow.' },
      { prompt: 'Which word is the main verb?', answer: 'וַיְמַן. Appointed.' },
      { prompt: 'What is the ESV?', answer: 'To swallow up Jonah.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-he-prayed',
    title: 'Jonah prayed',
    aim: 'Hear וַיִּתְפַּלֵּל as hithpael of פלל.',
    practices: ['וַיִּתְפַּלֵּל is hithpael', 'The tav in the middle is the stem'],
    reference: 'Jonah 2:2',
    book: 'Jonah',
    chapter: 2,
    noteTitle: 'Hithpael',
    note: 'וַיִּתְפַּלֵּל is hithpael of פלל, he prayed. The tav after the prefix is the mark of the hithpael. Hebrew 2:2 is English 2:1. The ESV is Then Jonah prayed to the LORD his God.',
    steps: [
      {
        title: 'And he prayed',
        body: 'The stem is hithpael. Jonah is the one who prays.',
        lines: [
          { form: 'וַיִּתְפַּלֵּל יוֹנָה', sound: 'va-yit-pa-lel yo-na', gloss: 'Jonah prayed', note: 'Hithpael. Hebrew 2:2.', href: '/lexicon/H6419' },
        ],
      },
      {
        title: 'The tav of the stem',
        body: 'Hithpael puts a tav in the middle of the prefix. That tav is the stem, not a suffix meaning you.',
        lines: [
          { form: 'וַיִּתְפַּלֵּל', sound: 'va-yit-pa-lel', gloss: 'and he prayed', note: 'Hithpael of פלל.', href: '/lexicon/H6419' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַיִּתְפַּלֵּל?', answer: 'Hithpael.' },
      { prompt: 'What does the tav in the middle mark?', answer: 'The hithpael stem.' },
      { prompt: 'What is the ESV?', answer: 'Then Jonah prayed to the LORD his God.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-belly-of-sheol',
    title: 'The belly of Sheol',
    aim: 'Hear מִבֶּטֶן שְׁאוֹל as from plus a construct chain.',
    practices: ['בֶּטֶן is bound to שְׁאוֹל', 'מִן is from'],
    reference: 'Jonah 2:3',
    book: 'Jonah',
    chapter: 2,
    noteTitle: 'Construct chain',
    note: 'מִן is from. בֶּטֶן is bound to שְׁאוֹל, belly of Sheol. Hebrew 2:3 is English 2:2. The ESV is from the belly of Sheol.',
    steps: [
      {
        title: 'Belly of Sheol',
        body: 'The two nouns are one chain. From sits in front of the chain.',
        lines: [
          { form: 'מִבֶּטֶן שְׁאוֹל', sound: 'mi-be-ten she-ol', gloss: 'out of the belly of Sheol', note: 'בֶּטֶן is bound to שְׁאוֹל.', href: '/lexicon/H990' },
        ],
      },
      {
        title: 'Bound noun',
        body: 'בֶּטֶן in the chain does not mean a belly by itself. It is the belly of Sheol.',
        lines: [
          { form: 'מִבֶּטֶן', sound: 'mi-be-ten', gloss: 'from the belly of', note: 'Bound form after מִן.', href: '/lexicon/H990' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the construct chain?', answer: 'Belly of Sheol. בֶּטֶן is bound to שְׁאוֹל.' },
      { prompt: 'What does the מִן mean?', answer: 'From, out of.' },
      { prompt: 'What is the ESV?', answer: 'From the belly of Sheol.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-you-brought-up',
    title: 'You brought up my life',
    aim: 'Hear וַתַּעַל as hiphil of עלה: you brought up, you did not merely go up.',
    practices: ['וַתַּעַל is hiphil', 'The ESV is brought up'],
    reference: 'Jonah 2:7',
    book: 'Jonah',
    chapter: 2,
    noteTitle: 'Hiphil',
    note: 'עָלָה in the qal is to go up. The hiphil is to bring up. וַתַּעַל is that hiphil, you brought up. The catalog gloss ascend is the qal. The ESV is you brought up my life from the pit. Hebrew 2:7 is English 2:6.',
    steps: [
      {
        title: 'You brought up',
        body: 'The tav of the prefix is you. The stem is hiphil, so the act reaches my life.',
        lines: [
          { form: 'וַתַּעַל מִשַּׁחַת חַיַּי', sound: 'va-ta-al mi-shakh-at khay-yai', gloss: 'you brought up my life from the pit', note: 'Hiphil. Hebrew 2:7.', href: '/lexicon/H5927' },
        ],
      },
      {
        title: 'Not you went up',
        body: 'Qal would be he or you went up. Hiphil brings something up. Here it is my life.',
        lines: [
          { form: 'וַתַּעַל', sound: 'va-ta-al', gloss: 'you brought up', note: 'Hiphil of עלה.', href: '/lexicon/H5927' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַתַּעַל?', answer: 'Hiphil.' },
      { prompt: 'What is the ESV?', answer: 'You brought up my life from the pit.' },
      { prompt: 'What would the qal mean?', answer: 'To go up. The hiphil is to bring up.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-overthrown',
    title: 'Nineveh shall be overthrown',
    aim: 'Hear נֶהְפָּכֶת as a niphal participle, the predicate of the city.',
    practices: ['נֶהְפָּכֶת is a niphal participle', 'The city is feminine'],
    reference: 'Jonah 3:4',
    book: 'Jonah',
    chapter: 3,
    noteTitle: 'Participle',
    note: 'נֶהְפָּכֶת is a niphal participle, feminine, overthrown. It agrees with Nineveh. There is no finite story verb in the threat. The participle is the predicate. The ESV is Nineveh shall be overthrown.',
    steps: [
      {
        title: 'Shall be overthrown',
        body: 'The participle is feminine because the city is feminine. It is the whole predicate.',
        lines: [
          { form: 'וְנִינְוֵה נֶהְפָּכֶת', sound: 've-ni-ne-ve ne-he-pa-khet', gloss: 'Nineveh shall be overthrown', note: 'Niphal participle.', href: '/lexicon/H2015' },
        ],
      },
      {
        title: 'Not a story verb',
        body: 'A waw-consecutive would say and she was overthrown, as a past event. This participle announces what is coming.',
        lines: [
          { form: 'נֶהְפָּכֶת', sound: 'ne-he-pa-khet', gloss: 'overthrown', note: 'Niphal participle, feminine.', href: '/lexicon/H2015' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is נֶהְפָּכֶת?', answer: 'A niphal participle: overthrown.' },
      { prompt: 'Why is it feminine?', answer: 'Nineveh is feminine. The participle agrees with the city.' },
      { prompt: 'What is the ESV?', answer: 'Nineveh shall be overthrown.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-they-believed',
    title: 'The people believed',
    aim: 'Hear וַיַּאֲמִינוּ as hiphil of אמן: they believed.',
    practices: ['וַיַּאֲמִינוּ is hiphil', 'The ESV is believed'],
    reference: 'Jonah 3:5',
    book: 'Jonah',
    chapter: 3,
    noteTitle: 'Hiphil',
    note: 'אָמַן in the hiphil is to believe. וַיַּאֲמִינוּ is that hiphil in the story past. The qal of this root is not the verb of believing. The ESV is And the people of Nineveh believed God.',
    steps: [
      {
        title: 'And they believed',
        body: 'The stem is hiphil. The people of Nineveh are the ones who believe.',
        lines: [
          { form: 'וַיַּאֲמִינוּ אַנְשֵׁי נִינְוֵה', sound: 'va-ya-a-mi-nu an-shey ni-ne-ve', gloss: 'the people of Nineveh believed', note: 'Hiphil of אמן.', href: '/lexicon/H539' },
        ],
      },
      {
        title: 'Believe is the hiphil',
        body: 'The a under the prefix and the sense believed belong to the hiphil. Follow the ESV, not a qal gloss such as support.',
        lines: [
          { form: 'וַיַּאֲמִינוּ', sound: 'va-ya-a-mi-nu', gloss: 'and they believed', note: 'Hiphil.', href: '/lexicon/H539' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַיַּאֲמִינוּ?', answer: 'Hiphil.' },
      { prompt: 'What is the ESV?', answer: 'And the people of Nineveh believed God.' },
      { prompt: 'Who believed?', answer: 'The people of Nineveh.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-jon-he-was-faint',
    title: 'He became faint',
    aim: 'Hear וַיִּתְעַלָּף as hithpael of עלף.',
    practices: ['וַיִּתְעַלָּף is hithpael', 'The tav marks the stem'],
    reference: 'Jonah 4:8',
    book: 'Jonah',
    chapter: 4,
    noteTitle: 'Hithpael',
    note: 'וַיִּתְעַלָּף is hithpael of עלף, he became faint. The tav is the hithpael. The ESV is he became faint.',
    steps: [
      {
        title: 'And he became faint',
        body: 'The stem is hithpael. Jonah is the one who faints.',
        lines: [
          { form: 'וַיִּתְעַלָּף', sound: 'va-yit-a-laf', gloss: 'and he became faint', note: 'Hithpael of עלף.', href: '/lexicon/H5968' },
        ],
      },
      {
        title: 'The middle tav',
        body: 'As in וַיִּתְפַּלֵּל, the tav after the yod is the stem marker of the hithpael.',
        lines: [
          { form: 'וַיִּתְעַלָּף', sound: 'va-yit-a-laf', gloss: 'became faint', note: 'Hithpael.', href: '/lexicon/H5968' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַיִּתְעַלָּף?', answer: 'Hithpael.' },
      { prompt: 'What marks the hithpael here?', answer: 'The tav after the prefix.' },
      { prompt: 'What is the ESV?', answer: 'He became faint.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-days-of-judging',
    title: 'In the days of judging',
    aim: 'Hear שְׁפֹט as an infinitive construct inside בִּימֵי שְׁפֹט.',
    practices: ['שְׁפֹט is an infinitive', 'It is not a finite the judges ruled'],
    reference: 'Ruth 1:1',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'Infinitive',
    note: 'בִּימֵי is in the days of. שְׁפֹט is the infinitive construct of שפט, judging. It is not a finite verb and not the participle הַשֹּׁפְטִים. The ESV is when the judges ruled.',
    steps: [
      {
        title: 'Days of judging',
        body: 'The infinitive names the act as a noun of time. There is no he judged in this phrase.',
        lines: [
          { form: 'בִּימֵי שְׁפֹט', sound: 'bi-mey she-fot', gloss: 'in the days when the judges ruled', note: 'שְׁפֹט is an infinitive.', href: '/lexicon/H8199' },
        ],
      },
      {
        title: 'Infinitive, not a story verb',
        body: 'A story verb would be וַיִּשְׁפֹּט, and he judged. שְׁפֹט has no prefix of person. It is the bare infinitive.',
        lines: [
          { form: 'שְׁפֹט', sound: 'she-fot', gloss: 'judging', note: 'Infinitive construct.', href: '/lexicon/H8199' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is שְׁפֹט in בִּימֵי שְׁפֹט?', answer: 'An infinitive construct: judging.' },
      { prompt: 'Is it a finite verb?', answer: 'No. It is an infinitive. The ESV is when the judges ruled.' },
      { prompt: 'What does בִּימֵי mean in the phrase?', answer: 'In the days of.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-fields-of-moab',
    title: 'The fields of Moab',
    aim: 'Hear בִּשְׂדֵי מוֹאָב as in plus a construct chain.',
    practices: ['שְׂדֵי is bound to מוֹאָב', 'Sin is s'],
    reference: 'Ruth 1:1',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'Construct chain',
    note: 'שְׂדֵי is the bound plural, fields of. It leans on מוֹאָב. The letter is sin, so s. The ESV is in the country of Moab.',
    steps: [
      {
        title: 'Fields of Moab',
        body: 'The first noun is bound. Moab is free.',
        lines: [
          { form: 'בִּשְׂדֵי מוֹאָב', sound: 'bi-se-de mo-av', gloss: 'in the country of Moab', note: 'שְׂדֵי is bound to מוֹאָב.', href: '/lexicon/H7704' },
        ],
      },
      {
        title: 'The bound plural',
        body: 'The ending י is the bound plural, of. It is fields of Moab, not fields and then a separate Moab.',
        lines: [
          { form: 'בִּשְׂדֵי', sound: 'bi-se-de', gloss: 'in the fields of', note: 'Bound plural. Sin, so s.', href: '/lexicon/H7704' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is bound in בִּשְׂדֵי מוֹאָב?', answer: 'שְׂדֵי. Fields of Moab.' },
      { prompt: 'How do you sound the sin?', answer: 'S. bi-se-de.' },
      { prompt: 'What is the ESV?', answer: 'In the country of Moab.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-elimelech-died',
    title: 'Elimelech died',
    aim: 'Name אֱלִימֶלֶךְ as the subject of וַיָּמָת.',
    practices: ['אֱלִימֶלֶךְ is the subject', 'The verb stands first'],
    reference: 'Ruth 1:3',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'Which word is the subject',
    note: 'וַיָּמָת is and he died. The subject is the next name, אֱלִימֶלֶךְ. Naomi is named as his wife, not as the one who died. The ESV is But Elimelech, the husband of Naomi, died.',
    steps: [
      {
        title: 'He died, Elimelech',
        body: 'The story verb comes first. The name that follows is the subject.',
        lines: [
          { form: 'וַיָּמָת אֱלִימֶלֶךְ', sound: 'va-ya-mot e-li-me-lekh', gloss: 'Elimelech died', note: 'אֱלִימֶלֶךְ is the subject.', href: '/lexicon/H458' },
        ],
      },
      {
        title: 'The name after the verb',
        body: 'In this order the verb does not leave the subject inside a suffix only. The subject is the word אֱלִימֶלֶךְ.',
        lines: [
          { form: 'אֱלִימֶלֶךְ', sound: 'e-li-me-lekh', gloss: 'Elimelech', note: 'Subject of וַיָּמָת.', href: '/lexicon/H458' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the subject of וַיָּמָת?', answer: 'אֱלִימֶלֶךְ. Elimelech.' },
      { prompt: 'Is Naomi the subject of that verb?', answer: 'No. She is named as his wife. Elimelech died.' },
      { prompt: 'What is the ESV?', answer: 'But Elimelech, the husband of Naomi, died.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-she-was-left',
    title: 'She was left',
    aim: 'Hear וַתִּשָּׁאֵר as niphal of שאר.',
    practices: ['וַתִּשָּׁאֵר is niphal', 'The dagesh hides the nun'],
    reference: 'Ruth 1:5',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'Niphal',
    note: 'שָׁאַר in the qal is to remain. The niphal וַתִּשָּׁאֵר is she was left. The dagesh in the shin is the nun of the niphal. The subject in the verb is she, and הָאִשָּׁה names her. The ESV is the woman was left.',
    steps: [
      {
        title: 'And she was left',
        body: 'The stem is niphal. The woman is the one left.',
        lines: [
          { form: 'וַתִּשָּׁאֵר הָאִשָּׁה', sound: 'va-tish-sha-er ha-i-sha', gloss: 'and the woman was left', note: 'Niphal.', href: '/lexicon/H7604' },
        ],
      },
      {
        title: 'The hidden nun',
        body: 'Niphal of a pe-nun verb often shows a dagesh instead of a written nun. That dagesh is in the shin.',
        lines: [
          { form: 'וַתִּשָּׁאֵר', sound: 'va-tish-sha-er', gloss: 'and she was left', note: 'Niphal of שאר.', href: '/lexicon/H7604' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַתִּשָּׁאֵר?', answer: 'Niphal.' },
      { prompt: 'What does the dagesh in the shin show?', answer: 'The nun of the niphal.' },
      { prompt: 'What is the ESV?', answer: 'The woman was left.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-there',
    title: 'The place where she was',
    aim: 'Hear the final he of שָׁמָּה as the he of place.',
    practices: ['שָׁמָּה is there, with the he of place', 'The accented qamats is a'],
    reference: 'Ruth 1:7',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'Directive he',
    note: 'שָׁם is there. שָׁמָּה adds the he of place, the same directive he that marks toward. The accent sits on the first syllable, so that qamats is a: sham-ma. The ESV is the place where she was.',
    steps: [
      {
        title: 'There',
        body: 'The he is not a feminine she. It marks the place.',
        lines: [
          { form: 'שָׁמָּה', sound: 'sham-ma', gloss: 'there', note: 'Directive he of place.', href: '/lexicon/H8033' },
        ],
      },
      {
        title: 'Where she was',
        body: 'הָיְתָה שָׁמָּה is she was there. The ESV folds it into where she was.',
        lines: [
          { form: 'הָיְתָה שָׁמָּה', sound: 'ha-ye-ta sham-ma', gloss: 'where she was', note: 'The he is the place.', href: '/lexicon/H8033' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the final he on שָׁמָּה?', answer: 'The directive he of place: there.' },
      { prompt: 'How do you say שָׁמָּה?', answer: 'sham-ma. The accented qamats is a.' },
      { prompt: 'What is the ESV idea?', answer: 'The place where she was.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-to-return',
    title: 'To return',
    aim: 'Hear לָשׁוּב as an infinitive of purpose on the road.',
    practices: ['לָשׁוּב is an infinitive', 'The walking verbs are finite'],
    reference: 'Ruth 1:7',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'Infinitive',
    note: 'לָשׁוּב is the infinitive of שוב, to return. It names the purpose of the journey. The finite verbs of the verse are she went out and they went. The ESV is to return to the land of Judah.',
    steps: [
      {
        title: 'To return',
        body: 'The infinitive tells where the road is aimed. It is not and she returned as a story verb.',
        lines: [
          { form: 'לָשׁוּב', sound: 'la-shuv', gloss: 'to return', note: 'Infinitive of שוב.', href: '/lexicon/H7725' },
        ],
      },
      {
        title: 'Purpose',
        body: 'A story form would be וַתָּשָׁב, and she returned. לָשׁוּב is the act as a goal.',
        lines: [
          { form: 'לָשׁוּב', sound: 'la-shuv', gloss: 'to return', note: 'Infinitive with ל.', href: '/lexicon/H7725' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is לָשׁוּב?', answer: 'An infinitive: to return.' },
      { prompt: 'Is it the main story verb?', answer: 'No. It names the purpose.' },
      { prompt: 'What is the ESV?', answer: 'To return to the land of Judah.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-she-clung',
    title: 'Ruth clung',
    aim: 'Hear דָּבְקָה as qal of דבק: she clung.',
    practices: ['דָּבְקָה is qal', 'The subject is Ruth'],
    reference: 'Ruth 1:14',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'Qal',
    note: 'דָּבְקָה is qal perfect, she clung. The stem is the simple one. A hiphil would mean she caused someone else to cling. The name in the reader is וְרוּת, Ruth, with shureq only. The ESV is but Ruth clung to her.',
    steps: [
      {
        title: 'She clung',
        body: 'Qal perfect, feminine. Ruth is the one who clings.',
        lines: [
          { form: 'וְרוּת דָּבְקָה', sound: 've-rut da-ve-ka', gloss: 'but Ruth clung', note: 'Qal.', href: '/lexicon/H1692' },
        ],
      },
      {
        title: 'The simple stem',
        body: 'The qal is cling. The perfect ending ה is she.',
        lines: [
          { form: 'דָּבְקָה', sound: 'da-ve-ka', gloss: 'clung', note: 'Qal perfect, she.', href: '/lexicon/H1692' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is דָּבְקָה?', answer: 'Qal.' },
      { prompt: 'Who clung?', answer: 'Ruth.' },
      { prompt: 'What is the ESV?', answer: 'But Ruth clung to her.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-where-you-go',
    title: 'Where you go, I will go',
    aim: 'See the where-clause stand before the main verb אֵלֵךְ.',
    practices: ['תֵּלְכִי is inside where you go', 'אֵלֵךְ is the main verb'],
    reference: 'Ruth 1:16',
    book: 'Ruth',
    chapter: 1,
    noteTitle: 'Word order',
    note: 'The line puts her going first and his answer second. תֵּלְכִי is where you go. אֵלֵךְ is I will go, the main verb of the vow. The ESV is where you go I will go.',
    steps: [
      {
        title: 'You go, I will go',
        body: 'Read them in that order. Her path is named, then his.',
        lines: [
          { form: 'תֵּלְכִי אֵלֵךְ', sound: 'te-le-khi e-lekh', gloss: 'you go, I will go', note: 'אֵלֵךְ is the main verb of the vow.', href: '/lexicon/H3212' },
        ],
      },
      {
        title: 'The main verb is I will go',
        body: 'תֵּלְכִי sits in the where clause. It does not take the vow. אֵלֵךְ does.',
        lines: [
          { form: 'אֵלֵךְ', sound: 'e-lekh', gloss: 'I will go', note: 'Main verb.', href: '/lexicon/H3212' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of the vow?', answer: 'אֵלֵךְ. I will go.' },
      { prompt: 'Where does תֵּלְכִי sit?', answer: 'In the where clause: where you go.' },
      { prompt: 'What is the ESV order?', answer: 'Where you go I will go.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-she-gleaned',
    title: 'She gleaned',
    aim: 'Hear וַתְּלַקֵּט as piel of לקט.',
    practices: ['וַתְּלַקֵּט is piel', 'The dagesh in the qof is the stem'],
    reference: 'Ruth 2:3',
    book: 'Ruth',
    chapter: 2,
    noteTitle: 'Piel',
    note: 'לָקַט in the qal is to gather. The gleaning in Ruth is piel. וַתְּלַקֵּט is that piel in the story past, and she gleaned. The dagesh in the qof is the piel. The ESV is and gleaned.',
    steps: [
      {
        title: 'And she gleaned',
        body: 'The stem is piel. The tav of the prefix is she.',
        lines: [
          { form: 'וַתְּלַקֵּט', sound: 'va-te-la-ket', gloss: 'and she gleaned', note: 'Piel of לקט.', href: '/lexicon/H3950' },
        ],
      },
      {
        title: 'The doubled middle letter',
        body: 'Piel doubles the middle root letter. Here that dagesh is in the qof.',
        lines: [
          { form: 'וַתְּלַקֵּט', sound: 'va-te-la-ket', gloss: 'gleaned', note: 'Piel.', href: '/lexicon/H3950' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַתְּלַקֵּט?', answer: 'Piel.' },
      { prompt: 'What does the dagesh in the qof mark?', answer: 'The piel.' },
      { prompt: 'What is the ESV?', answer: 'And gleaned.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-her-chance',
    title: 'Her chance happened',
    aim: 'Name מִקְרֶהָ as the subject of וַיִּקֶר.',
    practices: ['מִקְרֶהָ is the subject', 'The verb is masculine because chance is masculine'],
    reference: 'Ruth 2:3',
    book: 'Ruth',
    chapter: 2,
    noteTitle: 'Which word is the subject',
    note: 'וַיִּקֶר is and it happened, masculine. The subject is מִקְרֶהָ, her chance, not Ruth. The ESV says she happened to come. The Hebrew subject is her chance.',
    steps: [
      {
        title: 'Her chance',
        body: 'The verb is masculine. The noun that matches it is מִקְרֶהָ.',
        lines: [
          { form: 'וַיִּקֶר מִקְרֶהָ', sound: 'va-yi-ker mik-re-ha', gloss: 'her chance happened', note: 'מִקְרֶהָ is the subject.', href: '/lexicon/H4745' },
        ],
      },
      {
        title: 'Why the verb is not she',
        body: 'A verb about Ruth as subject would be feminine, וַתִּקֶר. This verb has yod, he. The subject is the masculine noun chance.',
        lines: [
          { form: 'מִקְרֶהָ', sound: 'mik-re-ha', gloss: 'her chance', note: 'Subject.', href: '/lexicon/H4745' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the subject of וַיִּקֶר?', answer: 'מִקְרֶהָ, her chance.' },
      { prompt: 'Why is the verb masculine?', answer: 'Chance is masculine. The subject is not Ruth.' },
      { prompt: 'What does the ESV say?', answer: 'She happened to come. The Hebrew subject is her chance.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-who-came-back',
    title: 'Who came back',
    aim: 'Hear הַשָּׁבָה as a qal participle with the article.',
    practices: ['הַשָּׁבָה is a participle', 'It describes the young woman'],
    reference: 'Ruth 2:6',
    book: 'Ruth',
    chapter: 2,
    noteTitle: 'Participle',
    note: 'הַשָּׁבָה is the qal participle of שוב, feminine, with the article: the one who came back. It describes her. It is not the main verb. The main verb of the verse is the servant answered. The ESV is who came back with Naomi.',
    steps: [
      {
        title: 'The one who returned',
        body: 'Article plus participle can name a person by what she did.',
        lines: [
          { form: 'הַשָּׁבָה', sound: 'ha-sha-va', gloss: 'who came back', note: 'Qal participle with the article.', href: '/lexicon/H7725' },
        ],
      },
      {
        title: 'Not the main verb',
        body: 'The servant’s answer uses this participle to tell which woman. It does not mean and she returned as a new story event.',
        lines: [
          { form: 'הַשָּׁבָה', sound: 'ha-sha-va', gloss: 'who came back', note: 'Participle.', href: '/lexicon/H7725' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is הַשָּׁבָה?', answer: 'A qal participle with the article: who came back.' },
      { prompt: 'Is it the main verb of the verse?', answer: 'No. It describes her.' },
      { prompt: 'What is the ESV?', answer: 'Who came back with Naomi.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-to-the-ground',
    title: 'To the ground',
    aim: 'Hear the final he of אָרְצָה as the directive he.',
    practices: ['אָרְצָה is to the ground', 'The he is direction'],
    reference: 'Ruth 2:10',
    book: 'Ruth',
    chapter: 2,
    noteTitle: 'Directive he',
    note: 'אֶרֶץ is land or ground. אָרְצָה adds the directive he: to the ground. The he is not the ordinary feminine ending of a noun in the absolute. The ESV is bowed herself to the ground.',
    steps: [
      {
        title: 'Toward the ground',
        body: 'The he turns ground into the place she bows toward.',
        lines: [
          { form: 'אָרְצָה', sound: 'ar-tsa', gloss: 'to the ground', note: 'Directive he.', href: '/lexicon/H776' },
        ],
      },
      {
        title: 'Direction',
        body: 'The same he, on a place name, sent Jonah toward Tarshish. Here it sends the bow to the ground.',
        lines: [
          { form: 'אָרְצָה', sound: 'ar-tsa', gloss: 'to the ground', note: 'He of direction.', href: '/lexicon/H776' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the final he on אָרְצָה?', answer: 'The directive he: to the ground.' },
      { prompt: 'What is the ESV?', answer: 'To the ground.' },
      { prompt: 'How do you say אָרְצָה?', answer: 'ar-tsa.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-to-lie-down',
    title: 'To lie down',
    aim: 'Hear לִשְׁכַּב as an infinitive after וַיָּבֹא.',
    practices: ['לִשְׁכַּב is an infinitive', 'וַיָּבֹא is the main verb'],
    reference: 'Ruth 3:7',
    book: 'Ruth',
    chapter: 3,
    noteTitle: 'Infinitive',
    note: 'וַיָּבֹא is and he went. לִשְׁכַּב is the infinitive of שכב, to lie down. It tells the purpose of his going. The ESV is and he went to lie down.',
    steps: [
      {
        title: 'Went to lie down',
        body: 'The story verb is went. To lie down is the infinitive.',
        lines: [
          { form: 'וַיָּבֹא לִשְׁכַּב', sound: 'va-ya-vo lish-kav', gloss: 'he went to lie down', note: 'לִשְׁכַּב is the infinitive.', href: '/lexicon/H7901' },
        ],
      },
      {
        title: 'Not and he lay',
        body: 'And he lay down as a story verb would be וַיִּשְׁכַּב. לִשְׁכַּב is the purpose.',
        lines: [
          { form: 'לִשְׁכַּב', sound: 'lish-kav', gloss: 'to lie down', note: 'Infinitive.', href: '/lexicon/H7901' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is לִשְׁכַּב?', answer: 'An infinitive: to lie down.' },
      { prompt: 'Which word is the main verb?', answer: 'וַיָּבֹא. He went.' },
      { prompt: 'What is the ESV?', answer: 'And he went to lie down.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-a-redeemer',
    title: 'You are a redeemer',
    aim: 'Hear גֹאֵל as a qal participle, the predicate after אָתָּה.',
    practices: ['גֹאֵל is a qal participle', 'אָתָּה is the subject'],
    reference: 'Ruth 3:9',
    book: 'Ruth',
    chapter: 3,
    noteTitle: 'Participle',
    note: 'גֹאֵל is the qal participle of גאל, a redeemer, one who redeems. אָתָּה is the subject: you. The participle is the predicate. The reader’s אָתָּה is the pointed form in this verse. The ESV is for you are a redeemer.',
    steps: [
      {
        title: 'You are a redeemer',
        body: 'The pronoun is the subject. The participle names what he is.',
        lines: [
          { form: 'גֹאֵל אָתָּה', sound: 'go-el a-ta', gloss: 'you are a redeemer', note: 'גֹאֵל is a participle. אָתָּה is the subject.', href: '/lexicon/H1350' },
        ],
      },
      {
        title: 'One who redeems',
        body: 'A participle can stand as a title. Redeemer is that title. It is not and he redeemed as a story verb.',
        lines: [
          { form: 'גֹאֵל', sound: 'go-el', gloss: 'a redeemer', note: 'Qal participle.', href: '/lexicon/H1350' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is גֹאֵל?', answer: 'A qal participle: a redeemer.' },
      { prompt: 'Which word is the subject?', answer: 'אָתָּה. You.' },
      { prompt: 'What is the ESV?', answer: 'For you are a redeemer.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-boaz-went-up',
    title: 'Boaz went up to the gate',
    aim: 'See וּבֹעַז עָלָה put the subject before a perfect.',
    practices: ['בֹּעַז stands before עָלָה', 'עָלָה is a perfect'],
    reference: 'Ruth 4:1',
    book: 'Ruth',
    chapter: 4,
    noteTitle: 'Word order',
    note: 'A story chain would use וַיַּעַל, and he went up. This line puts וּבֹעַז first and עָלָה as a perfect. Subject before perfect opens the scene. The ESV is Now Boaz had gone up to the gate.',
    steps: [
      {
        title: 'Boaz, then the perfect',
        body: 'The name comes first. The verb is not a waw-consecutive.',
        lines: [
          { form: 'וּבֹעַז עָלָה הַשַּׁעַר', sound: 'u-vo-az a-la ha-sha-ar', gloss: 'Boaz had gone up to the gate', note: 'Subject before a perfect.', href: '/lexicon/H5927' },
        ],
      },
      {
        title: 'A new scene',
        body: 'עָלָה is qal perfect, he went up. With the subject in front, the sentence starts the gate scene.',
        lines: [
          { form: 'עָלָה', sound: 'a-la', gloss: 'had gone up', note: 'Qal perfect.', href: '/lexicon/H5927' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the word order of וּבֹעַז עָלָה?', answer: 'The subject Boaz stands before the perfect.' },
      { prompt: 'Is עָלָה a waw-consecutive?', answer: 'No. It is a perfect. The subject comes first.' },
      { prompt: 'What is the ESV?', answer: 'Now Boaz had gone up to the gate.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-to-raise-the-name',
    title: 'To raise up the name',
    aim: 'Hear לְהָקִים as a hiphil infinitive of purpose.',
    practices: ['לְהָקִים is an infinitive', 'It is not the main verb'],
    reference: 'Ruth 4:5',
    book: 'Ruth',
    chapter: 4,
    noteTitle: 'Infinitive',
    note: 'לְהָקִים is the hiphil infinitive of קום, to raise up. With שֵׁם הַמֵּת it is to perpetuate the name of the dead. The infinitive is the purpose. The ESV is in order to perpetuate the name of the dead. One word earlier in the verse is unpointed in the reader, so this lesson stays with the pointed infinitive.',
    steps: [
      {
        title: 'To perpetuate the name',
        body: 'The infinitive tells the aim of the purchase. It is not a finite he raised.',
        lines: [
          { form: 'לְהָקִים שֵׁם הַמֵּת', sound: 'le-ha-kim shem ha-met', gloss: 'to perpetuate the name of the dead', note: 'Hiphil infinitive.', href: '/lexicon/H6965' },
        ],
      },
      {
        title: 'לְ plus the infinitive',
        body: 'The lamed is to, or in order to. קום in the hiphil infinitive is to raise, and the ESV says perpetuate.',
        lines: [
          { form: 'לְהָקִים', sound: 'le-ha-kim', gloss: 'to raise up, to perpetuate', note: 'Hiphil infinitive.', href: '/lexicon/H6965' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is לְהָקִים?', answer: 'A hiphil infinitive: to raise up, to perpetuate.' },
      { prompt: 'Is it the main verb?', answer: 'No. It names the purpose.' },
      { prompt: 'What is the ESV?', answer: 'To perpetuate the name of the dead.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-the-lord-gave',
    title: 'The LORD gave conception',
    aim: 'Name יְהוָה as the subject of וַיִּתֵּן, and Boaz as the subject of וַיִּקַּח.',
    practices: ['יְהוָה is the subject of וַיִּתֵּן', 'בֹּעַז is the subject of וַיִּקַּח'],
    reference: 'Ruth 4:13',
    book: 'Ruth',
    chapter: 4,
    noteTitle: 'Which word is the subject',
    note: 'Two story verbs, two subjects. וַיִּקַּח has בֹּעַז as subject: Boaz took Ruth. וַיִּתֵּן has יְהוָה as subject: the LORD gave conception. Say a-do-nai. The ESV is and the LORD gave her conception.',
    steps: [
      {
        title: 'The LORD gave',
        body: 'The noun after וַיִּתֵּן is the subject. Conception is what he gave.',
        lines: [
          { form: 'וַיִּתֵּן יְהוָה לָהּ הֵרָיוֹן', sound: 'va-yit-ten a-do-nai lah he-ra-yon', gloss: 'the LORD gave conception', note: 'יְהוָה is the subject. Say a-do-nai.', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'Boaz took',
        body: 'Earlier in the verse the subject is Boaz. Do not carry that subject into the giving.',
        lines: [
          { form: 'וַיִּקַּח בֹּעַז', sound: 'va-yik-kakh bo-az', gloss: 'Boaz took', note: 'בֹּעַז is the subject of this verb.', href: '/lexicon/H1162' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the subject of וַיִּתֵּן?', answer: 'יְהוָה. The LORD. Say a-do-nai.' },
      { prompt: 'Which word is the subject of וַיִּקַּח?', answer: 'בֹּעַז. Boaz.' },
      { prompt: 'What is the ESV of the giving?', answer: 'The LORD gave her conception.' },
    ],
  }),
  syntaxLesson({
    slug: 'syn-ruth-father-of-jesse',
    title: 'The father of Jesse',
    aim: 'Hear אֲבִי יִשַׁי אֲבִי דָוִד as two construct chains.',
    practices: ['אֲבִי is the bound form of father', 'Each chain is father of'],
    reference: 'Ruth 4:17',
    book: 'Ruth',
    chapter: 4,
    noteTitle: 'Construct chain',
    note: 'אָב in the construct is אֲבִי, father of. It is bound first to יִשַׁי and then to דָוִד. The ESV is the father of Jesse, the father of David.',
    steps: [
      {
        title: 'Father of, father of',
        body: 'The same bound noun twice. Each time the next name is the free noun.',
        lines: [
          { form: 'אֲבִי יִשַׁי אֲבִי דָוִד', sound: 'a-vi yi-shai a-vi da-vid', gloss: 'the father of Jesse, the father of David', note: 'Two construct chains.', href: '/lexicon/H1' },
        ],
      },
      {
        title: 'The bound form of father',
        body: 'אָב does not stay אָב in a chain. The bound form is אֲבִי.',
        lines: [
          { form: 'אֲבִי', sound: 'a-vi', gloss: 'father of', note: 'Bound form.', href: '/lexicon/H1' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is אֲבִי?', answer: 'The construct of father: father of.' },
      { prompt: 'What are the two chains?', answer: 'Father of Jesse, and father of David.' },
      { prompt: 'What is the ESV?', answer: 'The father of Jesse, the father of David.' },
    ],
  }),
]
