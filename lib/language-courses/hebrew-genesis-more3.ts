import type { CourseLesson } from './types'

export const hebrewGenesisMore3Lessons: CourseLesson[] = [
  {
    slug: 'gen-more3-21-1',
    title: 'The LORD visited Sarah as he had said',
    aim: 'Read the opening of the birth story and notice how the narrative names the LORD and repeats the promise formula.',
    practices: ['Read Genesis 21:1 aloud and find the two verbs of speaking.', 'Match each clause to its subject.'],
    passage: { reference: 'Genesis 21:1–5', href: '/word/read?book=Genesis&chapter=21' },
    status: 'ready',
    notes: [
      { title: 'A promise kept', body: 'The verse opens with the divine name followed by a verb, then the object marker and the name Sarah. The same pattern returns with the second verb. The phrase כַּאֲשֶׁר אָמָר and the phrase כַּאֲשֶׁר דִּבֵּר both point back to what was said earlier. Read the two halves side by side and note that the LORD is the subject of both verbs.' },
    ],
    steps: [
      {
        title: 'Hear the opening',
        body: 'The first word joins the conjunction to the divine name. Read it as a-do-nai and let the waw carry the narrative forward.',
        lines: [
          { form: 'וַיהוָה', sound: 'wa-a-do-nai', gloss: 'and the LORD', note: 'The name is read a-do-nai.', href: '/lexicon/H3068' },
          { form: 'פָּקַד', sound: 'pa-kad', gloss: 'visited', href: '/lexicon/H6485' },
          { form: 'אֶת', sound: 'et', gloss: '[object marker]', href: '/lexicon/H853' },
        ],
      },
      {
        title: 'The promise formula',
        body: 'Two clauses close the verse with the same shape: the LORD acts, and the action matches what was said.',
        lines: [
          { form: 'כַּאֲשֶׁר אָמָר', sound: 'ka-a-sher a-mar', gloss: 'as he had said' },
          { form: 'וַיַּעַשׂ', sound: 'vai-ya-as', gloss: 'and he did', href: '/lexicon/H6213' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is the subject of פָּקַד in this verse?', answer: 'The LORD, named by the divine name at the start of the verse.' },
      { prompt: 'What two verbs of speech close the two halves of the verse?', answer: 'אָמָר and דִּבֵּר, both in the formula כַּאֲשֶׁר.' },
    ],
  },
  {
    slug: 'gen-more3-21-6',
    title: 'Sarah speaks of laughter',
    aim: 'Read Sarah\'s two sayings and see how the same verb of speaking introduces each.',
    practices: ['Read both verses and find the repeated opening word.', 'Note who laughs and who hears.'],
    passage: { reference: 'Genesis 21:6–7', href: '/word/read?book=Genesis&chapter=21' },
    status: 'ready',
    notes: [
      { title: 'Two sayings, one opening', body: 'Both verses begin with the same form of the verb saying, joined to the conjunction and pointed with a prefixed waw. That form marks a new speech by Sarah. The first saying names laughter as something God made; the second is a question beginning with the interrogative מִי. Reading the two openings together shows how the narrator frames her words.' },
    ],
    steps: [
      {
        title: 'The opening of each saying',
        body: 'The same pointed form appears at the head of both verses.',
        lines: [
          { form: 'וַתֹּאמֶר', sound: 'va-to-mer', gloss: 'and she said', href: '/lexicon/H559' },
          { form: 'שָׂרָה', sound: 'sa-rah', gloss: 'Sarah', href: '/lexicon/H8283' },
        ],
      },
      {
        title: 'Laughter named and made',
        body: 'The noun for laughter and the verb for making stand close together in the first saying.',
        lines: [
          { form: 'צְחֹק', sound: 'tse-khok', gloss: 'laughter', href: '/lexicon/H6712' },
          { form: 'עָשָׂה', sound: 'a-sah', gloss: 'has made', href: '/lexicon/H6213' },
          { form: 'אֱלֹהִים', sound: 'e-lo-heem', gloss: 'God', href: '/lexicon/H430' },
        ],
      },
    ],
    checks: [
      { prompt: 'What word opens both of Sarah\'s sayings?', answer: 'The form וַתֹּאמֶר, and she said.' },
      { prompt: 'In the first saying, what has God made?', answer: 'Laughter, צְחֹק.' },
    ],
  },
  {
    slug: 'gen-more3-21-8',
    title: 'The child grows and is weaned',
    aim: 'Read the feast scene and notice the chain of waw-prefixed verbs that carries the story.',
    practices: ['Read verse 8 and count the verbs joined by waw.', 'Find the day on which the feast was made.'],
    passage: { reference: 'Genesis 21:8–11', href: '/word/read?book=Genesis&chapter=21' },
    status: 'ready',
    notes: [
      { title: 'A chain of events', body: 'Verse 8 strings several verbs together, each beginning with waw and a prefixed vowel. This is the usual way Hebrew narrative moves from one event to the next. The child grows, is weaned, and Abraham makes a great feast. The last clause names the day and repeats the weaning verb as a noun-like form with the preposition בְּ.' },
    ],
    steps: [
      {
        title: 'The growing child',
        body: 'Two verbs open the verse, both joined to waw.',
        lines: [
          { form: 'וַיִּגְדַּל', sound: 'vai-yig-dal', gloss: 'and grew', href: '/lexicon/H1431' },
          { form: 'הַיֶּלֶד', sound: 'hai-ye-led', gloss: 'the child', href: '/lexicon/H3206' },
          { form: 'וַיִּגָּמַל', sound: 'vai-yig-ga-mal', gloss: 'and was weaned', href: '/lexicon/H1580' },
        ],
      },
      {
        title: 'The feast and its day',
        body: 'Abraham\'s action and the day that names it.',
        lines: [
          { form: 'וַיַּעַשׂ', sound: 'vai-ya-as', gloss: 'and he made', href: '/lexicon/H6213' },
          { form: 'אַבְרָהָם', sound: 'av-ra-ham', gloss: 'Abraham', href: '/lexicon/H85' },
          { form: 'מִשְׁתֶּה', sound: 'mish-teh', gloss: 'a feast', href: '/lexicon/H4960' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does verse 8 link its events together?', answer: 'Each verb begins with waw, forming a chain of narrative events.' },
      { prompt: 'What did Abraham make on the day of weaning?', answer: 'A great feast, מִשְׁתֶּה גָדוֹל.' },
    ],
  },
  {
    slug: 'gen-more3-21-12',
    title: 'God speaks to Abraham about the son',
    aim: 'Read God\'s instruction and notice the imperative forms that carry the command.',
    practices: ['Read verse 12 and find the two commands.', 'Note the negative particle that opens God\'s words.'],
    passage: { reference: 'Genesis 21:12–14', href: '/word/read?book=Genesis&chapter=21' },
    status: 'ready',
    notes: [
      { title: 'Commands in God\'s speech', body: 'God\'s words begin with a negative particle and a verb, telling Abraham not to be displeased. Later in the verse a positive command tells him to listen to Sarah\'s voice. The two commands differ in form: one is negated, the other stands alone. Reading them together shows how Hebrew marks a prohibition and a plain imperative.' },
    ],
    steps: [
      {
        title: 'The prohibition',
        body: 'The negative particle comes first, then the verb.',
        lines: [
          { form: 'אַל', sound: 'al', gloss: 'do not', href: '/lexicon/H408' },
          { form: 'יֵרַע', sound: 'ye-ra', gloss: 'be displeasing', href: '/lexicon/H7489' },
          { form: 'בְּעֵינֶיךָ', sound: 'be-ei-nei-kha', gloss: 'in your eyes', href: '/lexicon/H5869' },
        ],
      },
      {
        title: 'The positive command',
        body: 'A plain imperative closes the instruction.',
        lines: [
          { form: 'שְׁמַע', sound: 'she-ma', gloss: 'listen', href: '/lexicon/H8085' },
          { form: 'בְּקֹלָהּ', sound: 'be-ko-lah', gloss: 'to her voice', href: '/lexicon/H6963' },
          { form: 'כִּי', sound: 'kee', gloss: 'for', href: '/lexicon/H3588' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word marks the prohibition in God\'s speech?', answer: 'The negative particle אַל before the verb יֵרַע.' },
      { prompt: 'What does God tell Abraham to do about Sarah\'s voice?', answer: 'To listen to her voice, with the imperative שְׁמַע.' },
    ],
  },
  {
    slug: 'gen-more3-21-15',
    title: 'The water in the skin came to an end',
    aim: 'Read a short narrative clause and notice how a plural verb agrees with its subject.',
    practices: ['Say the clause וַיִּכְלוּ הַמַּיִם aloud twice.', 'Point to the verb and the noun it agrees with.'],
    passage: { reference: 'Genesis 21:15–19', href: '/word/read?book=Genesis&chapter=21' },
    status: 'ready',
    notes: [
      { title: 'Verb and subject together', body: 'In וַיִּכְלוּ הַמַּיִם the verb comes first and the subject follows. The verb is plural and the noun is plural, so they agree. Hebrew often puts the verb before the subject in narrative.' },
    ],
    steps: [
      {
        title: 'Hear the clause',
        body: 'The verb leads and the subject follows it.',
        lines: [
          { form: 'וַיִּכְלוּ', sound: 'vai-yikh-loo', gloss: 'to end: finish', href: '/lexicon/H3615' },
          { form: 'הַמַּיִם', sound: 'ham-ma-yim', gloss: 'water', href: '/lexicon/H4325' },
        ],
      },
      {
        title: 'Where the water ran out',
        body: 'The clause names the place the water failed.',
        lines: [
          { form: 'מִן הַחֵמֶת', sound: 'min ha-khe-met', gloss: 'from the bottle', note: 'the waterskin' },
        ],
      },
    ],
    checks: [
      { prompt: 'In וַיִּכְלוּ הַמַּיִם, which word is the subject?', answer: 'הַמַּיִם, the water, follows the verb as its subject.' },
      { prompt: 'Why is the verb וַיִּכְלוּ plural?', answer: 'Because its subject הַמַּיִם is plural, so the two agree.' },
    ],
  },
  {
    slug: 'gen-more3-21-20',
    title: 'God was with the boy',
    aim: 'See how a preposition carries a pronoun suffix.',
    practices: ['Read וַיְהִי אֱלֹהִים אֶת הַנַּעַר aloud.', 'Find the word that means with you in the next verse.'],
    passage: { reference: 'Genesis 21:20–27', href: '/word/read?book=Genesis&chapter=21' },
    status: 'ready',
    notes: [
      { title: 'With plus a pronoun', body: 'The preposition עִם means with. When a pronoun is attached to it, the two are written as one word, as in עִמְּךָ, with you. The same preposition appears in עִמָּדִי, with me.' },
    ],
    steps: [
      {
        title: 'God with the boy',
        body: 'The preposition joins God and the boy in one short clause.',
        lines: [
          { form: 'וַיְהִי', sound: 'vai-hee', gloss: 'to be', href: '/lexicon/H1961' },
          { form: 'אֶת הַנַּעַר', sound: 'et han-na-ar', gloss: 'with the boy', note: 'here אֶת means with' },
        ],
      },
      {
        title: 'With you',
        body: 'A pronoun suffix is written onto the preposition.',
        lines: [
          { form: 'עִמְּךָ', sound: 'im-kha', gloss: 'with you', href: '/lexicon/H5973' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does עִמְּךָ mean?', answer: 'It means with you, the preposition with carrying a pronoun suffix.' },
      { prompt: 'Which word in the verse means with the boy?', answer: 'אֶת הַנַּעַר, where אֶת here means with.' },
    ],
  },
  {
    slug: 'gen-more3-21-28',
    title: 'Seven ewe lambs set apart',
    aim: 'Notice a number joined to a plural noun.',
    practices: ['Say שֶׁבַע כִּבְשֹׂת הַצֹּאן aloud.', 'Count the nouns in the phrase.'],
    passage: { reference: 'Genesis 21:28–34', href: '/word/read?book=Genesis&chapter=21' },
    status: 'ready',
    notes: [
      { title: 'A number before its noun', body: 'The number שֶׁבַע, seven, stands before the noun it counts. The noun כִּבְשֹׂת is plural, ewe lambs, and the whole flock is named after it with הַצֹּאן.' },
    ],
    steps: [
      {
        title: 'The number and the noun',
        body: 'The number comes first, then the plural noun.',
        lines: [
          { form: 'שֶׁבַע', sound: 'she-va', gloss: 'seven', href: '/lexicon/H7651' },
          { form: 'כִּבְשֹׂת', sound: 'kiv-shot', gloss: 'ewe lambs', href: '/lexicon/H3535' },
        ],
      },
      {
        title: 'Of the flock',
        body: 'The phrase ends by naming the flock the lambs come from.',
        lines: [
          { form: 'הַצֹּאן', sound: 'ha-tson', gloss: 'the flock', href: '/lexicon/H6629' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does שֶׁבַע mean here?', answer: 'It means seven, the number placed before the plural noun כִּבְשֹׂת.' },
      { prompt: 'Is כִּבְשֹׂת singular or plural?', answer: 'It is plural, ewe lambs, matching the number seven.' },
    ],
  },
  {
    slug: 'gen-more3-22-1',
    title: 'God tested Abraham',
    aim: 'Read a narrative opening and a short reply.',
    practices: ['Read וַיְהִי אַחַר הַדְּבָרִים הָאֵלֶּה aloud.', 'Say הִנֵּנִי as a one-word answer.'],
    passage: { reference: 'Genesis 22:1–3', href: '/word/read?book=Genesis&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Opening a scene', body: 'The story opens with וַיְהִי, and it came about, followed by אַחַר, after, and the events just told. This is a common way to begin a new scene in narrative.' },
    ],
    steps: [
      {
        title: 'After these things',
        body: 'A time phrase sets the scene before the action.',
        lines: [
          { form: 'וַיְהִי', sound: 'vai-hee', gloss: 'and it came about', href: '/lexicon/H1961' },
          { form: 'אַחַר הַדְּבָרִים הָאֵלֶּה', sound: 'a-khar had-de-va-reem ha-el-le', gloss: 'after these things' },
        ],
      },
      {
        title: 'Here I am',
        body: 'One word answers the call.',
        lines: [
          { form: 'הִנֵּנִי', sound: 'hin-ney-nee', gloss: 'here I am', href: '/lexicon/H2009' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הִנֵּנִי mean?', answer: 'It means here I am, a one-word reply to a call.' },
      { prompt: 'What does the opening phrase וַיְהִי אַחַר הַדְּבָרִים הָאֵלֶּה mark?', answer: 'It marks a new scene, meaning and it came about after these things.' },
    ],
  },
  {
    slug: 'gen-more3-22-4',
    title: 'The third day and lifted eyes',
    aim: 'Read the wayyiqtol narrative chain in Genesis 22:4 and recognize its simple past sense.',
    practices: ['Say the wayyiqtol forms aloud with their short e shewa.', 'Trace who lifts and what is seen in the verse.'],
    passage: { reference: 'Genesis 22:4–8', href: '/word/read?book=Genesis&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Wayyiqtol tells the story', body: 'A verb with vav and a doubled prefix vowel moves the account forward: וַיִּשָּׂא then וַיַּרְא. Read each as a past event in sequence. Gesenius–Kautzsch–Cowley treats this narrative form under the waw consecutive.' },
    ],
    steps: [
      {
        title: 'Hear the chain',
        body: 'Two verbs carry the action, one after the other.',
        lines: [
          { form: 'וַיִּשָּׂא', sound: 'va-yis-sa', gloss: 'and he lifted', note: 'vav plus prefixed verb', href: '/lexicon/H5375' },
          { form: 'וַיַּרְא', sound: 'va-yar', gloss: 'and he saw', href: '/lexicon/H7200' },
        ],
      },
      {
        title: 'Name the object',
        body: 'The sign אֶת marks the definite thing that follows.',
        lines: [
          { form: 'אֶת עֵינָיו', sound: 'ei-nav', gloss: 'his eyes' },
          { form: 'אֶת הַמָּקוֹם', sound: 'et ha-ma-kom', gloss: 'the place' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the vav plus verb form do in this verse?', answer: 'It carries the narrative forward with a past sense.' },
      { prompt: 'Which word marks the definite object of lifting?', answer: 'The sign אֶת before עֵינָיו.' },
    ],
  },
  {
    slug: 'gen-more3-22-9',
    title: 'Building and binding at the place',
    aim: 'Notice how a series of wayyiqtol verbs reports each action in Genesis 22:9.',
    practices: ['Read the verb series in order without pausing.', 'Match each verb to the object that follows it.'],
    passage: { reference: 'Genesis 22:9–12', href: '/word/read?book=Genesis&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'A run of past verbs', body: 'The verse strings several vav-prefixed verbs: he came, he built, he arranged, he bound, he set. Each names the next step. Davidson notes that this form is the usual narrative tense in Hebrew prose.' },
    ],
    steps: [
      {
        title: 'Follow the actions',
        body: 'Each verb takes its own object.',
        lines: [
          { form: 'וַיִּבֶן', sound: 'va-yi-ven', gloss: 'and he built', href: '/lexicon/H1129' },
          { form: 'וַיַּעֲרֹךְ', sound: 'va-ya-a-rokh', gloss: 'and he arranged', href: '/lexicon/H6186' },
          { form: 'וַיַּעֲקֹד', sound: 'va-ya-a-kod', gloss: 'and he bound', href: '/lexicon/H6123' },
        ],
      },
      {
        title: 'The place clause',
        body: 'A relative word links the place to what God had said.',
        lines: [
          { form: 'אֶל הַמָּקוֹם', sound: 'el ha-ma-kom', gloss: 'to the place' },
          { form: 'אֲשֶׁר אָמַר', sound: 'a-sher a-mar', gloss: 'which he had said' },
        ],
      },
    ],
    checks: [
      { prompt: 'How do the verbs in this verse relate to one another?', answer: 'They form a sequence of past actions, each moving the story on.' },
      { prompt: 'What does אֲשֶׁר do after הַמָּקוֹם?', answer: 'It introduces the clause describing that place.' },
    ],
  },
  {
    slug: 'gen-more3-22-13',
    title: 'A ram caught in the thicket',
    aim: 'Read the passive-looking form נֶאֱחַז and the preposition תַּחַת in Genesis 22:13.',
    practices: ['Say the word with its hateph segol aloud.', 'Locate what is under what.'],
    passage: { reference: 'Genesis 22:13–14', href: '/word/read?book=Genesis&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'A verb with a prefixed nun', body: 'נֶאֱחַז begins with nun and a hateph vowel. Here it describes the ram as caught. BDB lists this form under the root for grasping. Read it as a passive description rather than an active deed.' },
    ],
    steps: [
      {
        title: 'The caught ram',
        body: 'The word follows אַיִל and tells its condition.',
        lines: [
          { form: 'אַיִל', sound: 'a-yil', gloss: 'a ram', href: '/lexicon/H352' },
          { form: 'נֶאֱחַז', sound: 'ne-e-khaz', gloss: 'caught', note: 'nun-prefixed form', href: '/lexicon/H270' },
          { form: 'בַּסְּבַךְ', sound: 'bas-se-vakh', gloss: 'in the thicket', href: '/lexicon/H5442' },
        ],
      },
      {
        title: 'Under the son',
        body: 'תַּחַת states what the ram replaces.',
        lines: [
          { form: 'תַּחַת בְּנוֹ', sound: 'ta-khat be-no', gloss: 'instead of his son' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the nun-prefixed form נֶאֱחַז describe?', answer: 'The ram as caught in the thicket.' },
      { prompt: 'What does תַּחַת express here?', answer: 'That the ram was offered in place of the son.' },
    ],
  },
  {
    slug: 'gen-more3-22-15',
    title: 'A second call from heaven',
    aim: 'Recognize the adverb שֵׁנִית and the oath opening in Genesis 22:15–16.',
    practices: ['Read the adverb with its tsere vowels.', 'Find the speaker and the source of the call.'],
    passage: { reference: 'Genesis 22:15–19', href: '/word/read?book=Genesis&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Saying how many times', body: 'שֵׁנִית means a second time. It stands after the object and tells how the call came again. Harper lists such adverbs of number as simple modifiers of the verb.' },
    ],
    steps: [
      {
        title: 'The call repeated',
        body: 'The messenger calls, and the adverb marks the repetition.',
        lines: [
          { form: 'וַיִּקְרָא', sound: 'va-yik-ra', gloss: 'and he called', href: '/lexicon/H7121' },
          { form: 'שֵׁנִית', sound: 'she-neet', gloss: 'a second time', href: '/lexicon/H8145' },
          { form: 'מִן הַשָּׁמָיִם', sound: 'min hash-sha-ma-yim', gloss: 'from heaven' },
        ],
      },
      {
        title: 'The oath',
        body: 'The speech opens with a first-person verb of swearing.',
        lines: [
          { form: 'נִשְׁבַּעְתִּי', sound: 'nish-ba-ti', gloss: 'I have sworn', href: '/lexicon/H7650' },
          { form: 'נְאֻם יְהוָה', sound: 'ne-um a-do-nai', gloss: 'declares the LORD', note: 'the divine name is read a-do-nai' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does שֵׁנִית add to the sentence?', answer: 'It says the call came a second time.' },
      { prompt: 'How does the speech in verse 16 begin?', answer: 'With the sworn first-person verb נִשְׁבַּעְתִּי.' },
    ],
  },
  {
    slug: 'gen-more3-22-20',
    title: 'The word וַיְהִי opens a new scene',
    aim: 'Read the opening of a narrative report and see how וַיְהִי marks a new turn.',
    practices: ['Read וַיְהִי אַחֲרֵי הַדְּבָרִים הָאֵלֶּה aloud twice.', 'Point to the word that begins the report and say what it does.'],
    passage: { reference: 'Genesis 22:20–24', href: '/word/read?book=Genesis&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'A narrative hinge', body: 'The form וַיְהִי begins a clause and moves the story forward. Read it as va-ye-hee. The same pattern opens many reports in Genesis, as Gesenius–Kautzsch–Cowley describes for narrative wayyiqtol forms.' },
    ],
    steps: [
      {
        title: 'Hear the opening',
        body: 'The verse starts with a short verb form that signals a new event.',
        lines: [
          { form: 'וַיְהִי', sound: 'va-ye-hee', gloss: 'and it came to pass', href: '/lexicon/H1961' },
          { form: 'אַחֲרֵי', sound: 'a-kha-ray', gloss: 'after', href: '/lexicon/H310' },
          { form: 'הַדְּבָרִים', sound: 'had-de-va-reem', gloss: 'these things', href: '/lexicon/H1697' },
        ],
      },
      {
        title: 'The report itself',
        body: 'After the hinge comes the announcement, introduced by a word for seeing or pointing.',
        lines: [
          { form: 'וַיֻּגַּד', sound: 'va-yug-gad', gloss: 'it was told', href: '/lexicon/H5046' },
          { form: 'הִנֵּה', sound: 'hin-nay', gloss: 'behold', href: '/lexicon/H2009' },
          { form: 'יָלְדָה', sound: 'ya-le-da', gloss: 'she has borne', href: '/lexicon/H3205' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַיְהִי do at the start of the verse?', answer: 'It opens a new narrative clause and moves the story forward.' },
      { prompt: 'Which word introduces the announcement that follows?', answer: 'הִנֵּה, meaning behold.' },
    ],
  },
  {
    slug: 'gen-more3-23-1',
    title: 'Counting the years of a life',
    aim: 'Read a list of numbers and years and see how they are joined.',
    practices: ['Read the number phrase מֵאָה שָׁנָה וְעֶשְׂרִים שָׁנָה aloud.', 'Find the word שָׁנָה and note how often it repeats.'],
    passage: { reference: 'Genesis 23:1–4', href: '/word/read?book=Genesis&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'Years joined by waw', body: 'The ages are given as a chain of numbers with the word שָׁנָה, year. The conjunction וְ links the parts. BDB lists שָׁנָה as the ordinary word for a year.' },
    ],
    steps: [
      {
        title: 'The first number',
        body: 'The count begins with a hundred and continues with twenty.',
        lines: [
          { form: 'מֵאָה', sound: 'me-a', gloss: 'a hundred', href: '/lexicon/H3967' },
          { form: 'שָׁנָה', sound: 'sha-na', gloss: 'year', href: '/lexicon/H8141' },
          { form: 'וְעֶשְׂרִים', sound: 've-es-reem', gloss: 'and twenty', href: '/lexicon/H6242' },
        ],
      },
      {
        title: 'The closing summary',
        body: 'The verse ends by naming the years of Sarah\'s life again.',
        lines: [
          { form: 'שְׁנֵי', sound: 'she-nay', gloss: 'the years of', href: '/lexicon/H8141' },
          { form: 'חַיֵּי', sound: 'khai-yay', gloss: 'the life of', href: '/lexicon/H2416' },
          { form: 'שָׂרָה', sound: 'sa-ra', gloss: 'Sarah', href: '/lexicon/H8283' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word means year in this verse?', answer: 'שָׁנָה.' },
      { prompt: 'How are the number phrases linked?', answer: 'They are linked with the conjunction וְ.' },
    ],
  },
  {
    slug: 'gen-more3-23-5',
    title: 'A polite request with an imperative',
    aim: 'Read a direct request and recognize the imperative forms that carry it.',
    practices: ['Read שְׁמָעֵנוּ and קְבֹר aloud.', 'Say which word asks the hearers to listen.'],
    passage: { reference: 'Genesis 23:5–9', href: '/word/read?book=Genesis&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'Asking someone to act', body: 'The speakers address Abraham with a plural imperative, שְׁמָעֵנוּ, hear us, and then a singular imperative, קְבֹר, bury. Davidson notes that the imperative gives a direct command or request.' },
    ],
    steps: [
      {
        title: 'The opening address',
        body: 'The Hittites begin by calling on Abraham to listen.',
        lines: [
          { form: 'שְׁמָעֵנוּ', sound: 'she-ma-ay-noo', gloss: 'hear us', href: '/lexicon/H8085' },
          { form: 'אֲדֹנִי', sound: 'a-do-nee', gloss: 'my lord', href: '/lexicon/H113' },
          { form: 'נְשִׂיא', sound: 'ne-see', gloss: 'a prince', href: '/lexicon/H5387' },
        ],
      },
      {
        title: 'The request to bury',
        body: 'The command to bury is repeated with the word for the dead.',
        lines: [
          { form: 'קְבֹר', sound: 'ke-vor', gloss: 'bury', href: '/lexicon/H6912' },
          { form: 'מֵתֶךָ', sound: 'me-te-kha', gloss: 'your dead', href: '/lexicon/H4191' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the imperative קְבֹר ask Abraham to do?', answer: 'It asks him to bury his dead.' },
      { prompt: 'Which form is plural, addressed to more than one hearer?', answer: 'שְׁמָעֵנוּ, hear us.' },
    ],
  },
  {
    slug: 'gen-more3-23-10',
    title: 'Speaking in the hearing of others',
    aim: 'Read a public speech formula and see how the audience is named.',
    practices: ['Read בְּאָזְנֵי בְנֵי חֵת aloud.', 'Name the word that means ear in this phrase.'],
    passage: { reference: 'Genesis 23:10–16', href: '/word/read?book=Genesis&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'In the ears of', body: 'The phrase בְּאָזְנֵי introduces the people who hear the words. The noun is the plural of ear with the preposition בְּ, in. Harper lists אֹזֶן as ear.' },
    ],
    steps: [
      {
        title: 'Who is speaking',
        body: 'Ephron is named and identified before he answers.',
        lines: [
          { form: 'וַיַּעַן', sound: 'va-ya-an', gloss: 'and he answered', href: '/lexicon/H6030' },
          { form: 'עֶפְרוֹן', sound: 'ef-ron', gloss: 'Ephron', href: '/lexicon/H6085' },
          { form: 'הַחִתִּי', sound: 'ha-khit-tee', gloss: 'the Hittite', href: '/lexicon/H2850' },
        ],
      },
      {
        title: 'Who is listening',
        body: 'The audience is named with the ear phrase and the gate.',
        lines: [
          { form: 'בְּאָזְנֵי', sound: 'be-oz-nay', gloss: 'in the hearing of', href: '/lexicon/H241' },
          { form: 'בְּנֵי', sound: 'be-nay', gloss: 'the sons of', href: '/lexicon/H1121' },
          { form: 'שַׁעַר', sound: 'sha-ar', gloss: 'the gate of', href: '/lexicon/H8179' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the phrase בְּאָזְנֵי tell you?', answer: 'It names the people who hear the words.' },
      { prompt: 'Which word means ear?', answer: 'אָזְנֵי, the plural of ear.' },
    ],
  },
  {
    slug: 'gen-more3-23-17',
    title: 'The field and the cave became Abraham\'s',
    aim: 'Read a report of a purchase and notice the noun pairs joined by ve.',
    practices: ['Say the pair הַשָּׂדֶה וְהַמְּעָרָה aloud.', 'Point to the word סָבִיב and give its gloss.'],
    passage: { reference: 'Genesis 23:17–20', href: '/word/read?book=Genesis&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'Two nouns, one ve', body: 'Hebrew joins two nouns with ve, the same letter that means and. In הַשָּׂדֶה וְהַמְּעָרָה the field and the cave are named together as one piece of property. The definite article stays on each noun.' },
    ],
    steps: [
      {
        title: 'Hear the pair',
        body: 'The two nouns share one ve and keep their own article.',
        lines: [
          { form: 'הַשָּׂדֶה', sound: 'has-sa-deh', gloss: 'the field', href: '/lexicon/H7704' },
          { form: 'וְהַמְּעָרָה', sound: 've-ham-me-a-rah', gloss: 'and the cave', href: '/lexicon/H4631' },
        ],
      },
      {
        title: 'The whole boundary',
        body: 'The last phrase closes the description of the property.',
        lines: [
          { form: 'בְּכָל גְּבֻלוֹ', sound: 'be-khol ge-vu-lo', gloss: 'in all its border' },
          { form: 'סָבִיב', sound: 'sa-veev', gloss: 'around', href: '/lexicon/H5439' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ve do in הַשָּׂדֶה וְהַמְּעָרָה?', answer: 'It joins the two nouns as and, naming field and cave together.' },
      { prompt: 'Does the second noun keep its definite article?', answer: 'Yes, both nouns carry the article.' },
    ],
  },
  {
    slug: 'gen-more3-24-1',
    title: 'Abraham was old, and the LORD had blessed him',
    aim: 'See how a clause beginning with ve continues a report.',
    practices: ['Read the first clause slowly.', 'Find the word בַּכֹּל and gloss it.'],
    passage: { reference: 'Genesis 24:1–4', href: '/word/read?book=Genesis&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Ve starts a new clause', body: 'A clause can open with ve without meaning and in the tight sense. Here וַיהוָה begins a fresh statement about the LORD. Read the name as a-do-nai. Davidson notes that the conjunction often simply carries the narrative forward.' },
    ],
    steps: [
      {
        title: 'The opening report',
        body: 'The subject comes first, then the verb.',
        lines: [
          { form: 'וְאַבְרָהָם', sound: 've-av-ra-ham', gloss: 'and Abraham', href: '/lexicon/H85' },
          { form: 'זָקֵן', sound: 'za-ken', gloss: 'was old', href: '/lexicon/H2204' },
          { form: 'בָּא בַּיָּמִים', sound: 'ba-ya-meem', gloss: 'advanced in days' },
        ],
      },
      {
        title: 'The LORD\'s blessing',
        body: 'The second clause names the LORD and his action.',
        lines: [
          { form: 'וַיהוָה', sound: 'va-do-nai', gloss: 'and the LORD', href: '/lexicon/H3068' },
          { form: 'בֵּרַךְ', sound: 'be-rakh', gloss: 'had blessed', href: '/lexicon/H1288' },
          { form: 'בַּכֹּל', sound: 'bak-kol', gloss: 'in all things', href: '/lexicon/H3605' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ve on וַיהוָה do?', answer: 'It opens a new clause that continues the report.' },
      { prompt: 'How is יְהוָה read aloud?', answer: 'It is read a-do-nai.' },
    ],
  },
  {
    slug: 'gen-more3-24-5',
    title: 'The servant asks about the woman',
    aim: 'Notice an infinitive after a verb of motion and a question formed by word order.',
    practices: ['Say לָלֶכֶת and give its gloss.', 'Read the question clause and find the subject.'],
    passage: { reference: 'Genesis 24:5–9', href: '/word/read?book=Genesis&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'An infinitive after a verb', body: 'After a verb of motion Hebrew often adds an infinitive with lamed: לָלֶכֶת, to go. It names the action the woman is unwilling to do. Gesenius–Kautzsch–Cowley describes this lamed as marking purpose or the action itself.' },
    ],
    steps: [
      {
        title: 'Unwilling to go',
        body: 'The negative comes before the verb, and the infinitive follows.',
        lines: [
          { form: 'לֹא תֹאבֶה', sound: 'lo to-veh', gloss: 'is not willing' },
          { form: 'הָאִשָּׁה', sound: 'ha-ish-shah', gloss: 'the woman', href: '/lexicon/H802' },
          { form: 'לָלֶכֶת', sound: 'la-le-khet', gloss: 'to go', href: '/lexicon/H3212' },
        ],
      },
      {
        title: 'The question',
        body: 'The servant asks whether he must bring the son back.',
        lines: [
          { form: 'הֶהָשֵׁב', sound: 'he-he-shev', gloss: 'must I surely bring back', href: '/lexicon/H7725' },
          { form: 'אָשִׁיב', sound: 'a-shiv', gloss: 'bring back', href: '/lexicon/H7725' },
          { form: 'אֶת בִּנְךָ', sound: 'et bin-kha', gloss: 'your son' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the lamed on לָלֶכֶת mark?', answer: 'It marks the infinitive, to go, naming the action she refuses.' },
      { prompt: 'Where does the negative stand in לֹא תֹאבֶה?', answer: 'It stands before the verb.' },
    ],
  },
  {
    slug: 'gen-more3-24-10',
    title: 'The servant sets out for Nahor',
    aim: 'Follow a chain of wayyiqtol verbs that carry a journey forward.',
    practices: ['Read the three verbs in order.', 'Find the place name at the end of the verse.'],
    passage: { reference: 'Genesis 24:10–14', href: '/word/read?book=Genesis&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Verbs in sequence', body: 'A series of verbs each opening with va marks steps in a story: he took, he went, he arose, he went. Each form carries the narrative to the next action. Harper calls this the usual way of telling a past sequence.' },
    ],
    steps: [
      {
        title: 'Taking and going',
        body: 'The first two verbs begin the journey.',
        lines: [
          { form: 'וַיִּקַּח', sound: 'vai-yik-kakh', gloss: 'and he took', href: '/lexicon/H3947' },
          { form: 'הָעֶבֶד', sound: 'ha-e-ved', gloss: 'the servant', href: '/lexicon/H5650' },
          { form: 'וַיֵּלֶךְ', sound: 'vai-ye-lekh', gloss: 'and he went', href: '/lexicon/H3212' },
        ],
      },
      {
        title: 'Rising and arriving',
        body: 'The chain ends with the destination.',
        lines: [
          { form: 'וַיָּקָם', sound: 'vai-ya-kam', gloss: 'and he arose', href: '/lexicon/H6965' },
          { form: 'אֶל עִיר נָחוֹר', sound: 'el eer na-khor', gloss: 'to the city of Nahor' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the verbs וַיִּקַּח, וַיֵּלֶךְ, וַיָּקָם have in common?', answer: 'Each opens with va and carries the story to the next step.' },
      { prompt: 'What is the destination named at the end?', answer: 'The city of Nahor.' },
    ],
  },
  {
    slug: 'gen-more3-24-15',
    title: 'The jar on her shoulder',
    aim: 'Read a scene-setting clause and notice how a noun with a pronoun ending names its owner.',
    practices: ['Say the phrase וְכַדָּהּ עַל שִׁכְמָהּ aloud twice.', 'Point to the word that means jar and the word that means shoulder.'],
    passage: { reference: 'Genesis 24:15–20', href: '/word/read?book=Genesis&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'A noun that carries its owner', body: 'Hebrew can attach a pronoun to the end of a noun. The noun keeps its meaning and gains a possessor. Gesenius–Kautzsch–Cowley treats these endings as pronominal suffixes. Read the base noun first, then add the owner.' },
    ],
    steps: [
      {
        title: 'Hear the phrase',
        body: 'The clause describes Rebekah at the well. Read it as one unit: her jar, upon her shoulder.',
        lines: [
          { form: 'וְכַדָּהּ', sound: 've-khad-dah', gloss: 'and her jar', note: 'The ending adds her.', href: '/lexicon/H3537' },
          { form: 'עַל', sound: 'al', gloss: 'upon', href: '/lexicon/H5921' },
          { form: 'שִׁכְמָהּ', sound: 'shikh-mah', gloss: 'her shoulder', note: 'Same ending, now on shoulder.', href: '/lexicon/H7926' },
        ],
      },
      {
        title: 'Find the owner',
        body: 'The ending on each noun points back to Rebekah. Nothing else in the clause marks possession.',
        lines: [
          { form: 'רִבְקָה', sound: 'riv-kah', gloss: 'Rebekah', href: '/lexicon/H7259' },
          { form: 'יֹצֵאת', sound: 'yo-tzet', gloss: 'coming out', href: '/lexicon/H3318' },
        ],
      },
    ],
    checks: [
      { prompt: 'In וְכַדָּהּ, what does the ending tell you?', answer: 'It means her, so the phrase is her jar.' },
      { prompt: 'Which word in the clause means shoulder?', answer: 'שִׁכְמָהּ, meaning her shoulder.' },
    ],
  },
  {
    slug: 'gen-more3-24-21',
    title: 'Watching to know',
    aim: 'Read two participles in a row and see how they describe the man\'s posture.',
    practices: ['Read the opening clause of the verse slowly.', 'Name the two words that describe what the man is doing.'],
    passage: { reference: 'Genesis 24:21–27', href: '/word/read?book=Genesis&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Words that describe an ongoing state', body: 'A participle names an action as ongoing rather than finished. Here two of them sit side by side and paint the servant\'s stance at the well. Davidson describes this form as the adjective-like verb. Read each one as an English -ing word.' },
    ],
    steps: [
      {
        title: 'Two descriptions',
        body: 'The man is the subject. Both words that follow tell what he is doing while he waits.',
        lines: [
          { form: 'מִשְׁתָּאֵה', sound: 'mish-ta-eh', gloss: 'gazing', href: '/lexicon/H7583' },
          { form: 'מַחֲרִישׁ', sound: 'ma-kha-reesh', gloss: 'keeping silent', href: '/lexicon/H2790' },
        ],
      },
      {
        title: 'The purpose clause',
        body: 'The next phrase gives the reason for his silence: he wants to know whether the LORD made his journey succeed.',
        lines: [
          { form: 'לָדַעַת', sound: 'la-da-at', gloss: 'to know', href: '/lexicon/H3045' },
          { form: 'דַּרְכּוֹ', sound: 'dar-koh', gloss: 'his way', href: '/lexicon/H1870' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the two opening descriptions tell you about the man?', answer: 'He is gazing and staying silent as he watches.' },
      { prompt: 'What is he waiting to find out?', answer: 'Whether the LORD has made his journey succeed.' },
    ],
  },
  {
    slug: 'gen-more3-24-28',
    title: 'She ran and told',
    aim: 'Read a short narrative chain of two verbs and follow who acts.',
    practices: ['Read the verse aloud and clap once at each verb.', 'Say who ran and who was told.'],
    passage: { reference: 'Genesis 24:28–33', href: '/word/read?book=Genesis&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Verbs joined by and', body: 'Hebrew narrative often strings verbs together with a prefixed and. Each verb carries the action forward in order. Harper calls this the common narrative way of linking events. Read the verbs one after another and let the order carry the story.' },
    ],
    steps: [
      {
        title: 'The chain',
        body: 'The girl is the subject of the first verb. The second verb tells what she did next.',
        lines: [
          { form: 'וַתָּרָץ', sound: 'va-ta-rots', gloss: 'and she ran', href: '/lexicon/H7323' },
          { form: 'הַנַּעֲרָ', sound: 'ha-na-a-rah', gloss: 'the girl', href: '/lexicon/H5291' },
          { form: 'וַתַּגֵּד', sound: 'va-ta-ged', gloss: 'and she told', href: '/lexicon/H5046' },
        ],
      },
      {
        title: 'What was told',
        body: 'The report goes to her mother\'s household, and its content is named at the end of the verse.',
        lines: [
          { form: 'לְבֵית', sound: 'le-veyt', gloss: 'to the house of', href: '/lexicon/H1004' },
          { form: 'אִמָּהּ', sound: 'im-mah', gloss: 'her mother', href: '/lexicon/H517' },
          { form: 'כַּדְּבָרִים', sound: 'kad-va-reem', gloss: 'according to these words', href: '/lexicon/H1697' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is the subject of וַתָּרָץ?', answer: 'The girl, so it reads and she ran.' },
      { prompt: 'What does the second verb add to the story?', answer: 'It moves the action on: and she told.' },
    ],
  },
  {
    slug: 'gen-more3-24-34',
    title: 'I am his servant',
    aim: 'Read a verbless sentence and see how Hebrew says I am.',
    practices: ['Read the whole verse as one breath.', 'Find the word that means I.'],
    passage: { reference: 'Genesis 24:34–41', href: '/word/read?book=Genesis&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Saying I am without a verb', body: 'Hebrew often makes a statement of identity with no verb at all. A pronoun plus a noun is enough. BDB lists this pronoun among the independent personal pronouns. Supply am in English, but do not look for a Hebrew word for it.' },
    ],
    steps: [
      {
        title: 'The sentence',
        body: 'The speaker names himself and his master. There is no word for am in the line.',
        lines: [
          { form: 'עֶבֶד', sound: 'e-ved', gloss: 'servant of', href: '/lexicon/H5650' },
          { form: 'אַבְרָהָם', sound: 'av-ra-ham', gloss: 'Abraham', href: '/lexicon/H85' },
          { form: 'אָנֹכִי', sound: 'a-no-khee', gloss: 'I', href: '/lexicon/H595' },
        ],
      },
      {
        title: 'The verb that opens',
        body: 'The line begins with a wayyiqtol form of to say, which sets the speech in motion.',
        lines: [
          { form: 'וַיֹּאמַר', sound: 'va-yo-mar', gloss: 'and he said', href: '/lexicon/H559' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word in the verse means I?', answer: 'אָנֹכִי.' },
      { prompt: 'Why is there no Hebrew word for am?', answer: 'Hebrew can state identity with a pronoun and a noun alone.' },
    ],
  },
  {
    slug: 'gen-more3-24-42',
    title: 'Saying what you came to do',
    aim: 'Read a first-person account of arriving and praying, and notice the verb that carries the speaker\'s purpose.',
    practices: ['Read Genesis 24:42 aloud and find the two verbs that begin with וָא.', 'Point to the phrase that names the road the speaker is traveling.'],
    passage: { reference: 'Genesis 24:42–49', href: '/word/read?book=Genesis&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'A verb that tells the story', body: 'Hebrew often strings events with verbs that begin with a short prefix. In this verse the speaker says וָאָבֹא, I came, and וָאֹמַר, I said. The prefix marks a completed action in the first person. Read each form as one word and let the gloss carry the sense.' },
    ],
    steps: [
      {
        title: 'Hear the arrival',
        body: 'The speaker opens with a completed action: he came to the spring.',
        lines: [
          { form: 'וָאָבֹא', sound: 'va-a-vo', gloss: 'I came', note: 'First person, completed action.', href: '/lexicon/H935' },
          { form: 'הַיּוֹם', sound: 'hai-yom', gloss: 'today', note: 'The same word also means day.', href: '/lexicon/H3117' },
        ],
      },
      {
        title: 'Hear the prayer',
        body: 'He then reports what he said, using the same kind of verb.',
        lines: [
          { form: 'וָאֹמַר', sound: 'va-o-mar', gloss: 'and I said', href: '/lexicon/H559' },
          { form: 'אֶל הָעָיִן', sound: 'el ha-a-yin', gloss: 'to the spring', note: 'The word for eye also names a spring of water.' },
        ],
      },
      {
        title: 'Name the road',
        body: 'The request concerns the journey he is on.',
        lines: [
          { form: 'דַּרְכִּי', sound: 'dar-kee', gloss: 'my way', note: 'The ending marks my.', href: '/lexicon/H1870' },
          { form: 'אֲשֶׁר אָנֹכִי הֹלֵךְ', sound: 'a-sher a-no-khee ho-lekh', gloss: 'which I am going', note: 'A relative word plus a pronoun and a participle.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefix on וָאָבֹא and וָאֹמַר show?', answer: 'It marks a completed action in the first person, so the forms mean I came and I said.' },
      { prompt: 'What does דַּרְכִּי mean here?', answer: 'It means my way or my journey, the road the speaker is traveling.' },
    ],
  },
  {
    slug: 'gen-more3-24-50',
    title: 'When the matter comes from the LORD',
    aim: 'Read the family\'s reply and see how a noun with the article anchors the sentence.',
    practices: ['Read Genesis 24:50 and find the word that means the matter or the word.', 'Say the phrase that begins with מֵיְהוָה.'],
    passage: { reference: 'Genesis 24:50–56', href: '/word/read?book=Genesis&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'The matter has come out', body: 'The speakers say מֵיְהוָה יָצָא הַדָּבָר, from the LORD the matter has gone out. The noun הַדָּבָר carries the article, and the verb follows it. Hebrew word order here puts the source first and the verb before its subject, so read the line as a whole rather than word by word. Gesenius–Kautzsch–Cowley treats such order under word order.' },
    ],
    steps: [
      {
        title: 'Name the source',
        body: 'The reply begins with a preposition and the covenant name.',
        lines: [
          { form: 'מֵיְהוָה', sound: 'me-a-do-nai', gloss: 'from the LORD', note: 'The name is read a-do-nai.', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'Name the matter',
        body: 'The noun carries the article and follows the verb.',
        lines: [
          { form: 'יָצָא', sound: 'ya-tsa', gloss: 'it has gone out', href: '/lexicon/H3318' },
          { form: 'הַדָּבָר', sound: 'ha-da-var', gloss: 'the matter', note: 'The same word also means word or thing.', href: '/lexicon/H1697' },
        ],
      },
      {
        title: 'Name the limit',
        body: 'The speakers say they cannot answer either way.',
        lines: [
          { form: 'לֹא נוּכַל', sound: 'lo noo-khal', gloss: 'we are not able' },
          { form: 'רַע אוֹ טוֹב', sound: 'ra o tov', gloss: 'bad or good' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word in Genesis 24:50 carries the article and names what came from the LORD?', answer: 'הַדָּבָר, the matter or the word.' },
      { prompt: 'What does the phrase רַע אוֹ טוֹב express?', answer: 'It means bad or good, that is, either way or not at all.' },
    ],
  },
  {
    slug: 'gen-more3-24-57',
    title: 'Asking the young woman herself',
    aim: 'Read the request to call Rebekah and notice a plural verb that includes the speakers.',
    practices: ['Read Genesis 24:57 and find the two verbs that begin with נ.', 'Point to the word that means her mouth.'],
    passage: { reference: 'Genesis 24:57–67', href: '/word/read?book=Genesis&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Let us call and let us ask', body: 'The family says נִקְרָא לַנַּעֲרָ and וְנִשְׁאֲלָה אֶת פִּיהָ. Both verbs begin with נ and describe action the speakers share. The second form ends in ָה, a common ending for a first-person plural wish or resolve. Read the pair as let us call and let us ask.' },
    ],
    steps: [
      {
        title: 'Call the young woman',
        body: 'The first verb names the person to be summoned.',
        lines: [
          { form: 'נִקְרָא', sound: 'ni-kra', gloss: 'let us call', href: '/lexicon/H7121' },
          { form: 'לַנַּעֲרָ', sound: 'la-na-a-ra', gloss: 'to the young woman', href: '/lexicon/H5291' },
        ],
      },
      {
        title: 'Ask her',
        body: 'The second verb adds the object and the ending that marks we.',
        lines: [
          { form: 'וְנִשְׁאֲלָה', sound: 've-nish-a-la', gloss: 'and let us ask', note: 'The ending ָה marks a shared resolve.', href: '/lexicon/H7592' },
          { form: 'אֶת פִּיהָ', sound: 'et pee-ha', gloss: 'her mouth', note: 'The word for mouth also means speech.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the two verbs in Genesis 24:57 have in common?', answer: 'Both begin with נ and describe action the speakers share, so they mean let us call and let us ask.' },
      { prompt: 'What does אֶת פִּיהָ mean?', answer: 'It means her mouth, that is, what she has to say.' },
    ],
  },
  {
    slug: 'gen-more3-25-1',
    title: 'Abraham took another wife',
    aim: 'Read the short opening of a new chapter and see how a name is given with a pronoun ending.',
    practices: ['Read Genesis 25:1 and find the word that means her name.', 'Say the two verbs that open the verse.'],
    passage: { reference: 'Genesis 25:1–6', href: '/word/read?book=Genesis&chapter=25' },
    status: 'ready',
    notes: [
      { title: 'Her name was', body: 'The verse says וּשְׁמָהּ קְטוּרָה, and her name was Keturah. The noun שֵׁם, name, takes the ending ָהּ, which means her. Hebrew often gives a name this way, with no separate verb for was. Read the phrase as her name, then the name itself.' },
    ],
    steps: [
      {
        title: 'Two actions',
        body: 'The verse opens with two completed verbs joined by ו.',
        lines: [
          { form: 'וַיֹּסֶף', sound: 'vai-yo-sef', gloss: 'and he continued', note: 'The same root also means to add.', href: '/lexicon/H3254' },
          { form: 'וַיִּקַּח', sound: 'vai-yi-kakh', gloss: 'and he took', href: '/lexicon/H3947' },
        ],
      },
      {
        title: 'Her name',
        body: 'The name is attached to the noun by an ending.',
        lines: [
          { form: 'אִשָּׁה', sound: 'i-sha', gloss: 'a wife', note: 'The same word also means woman.', href: '/lexicon/H802' },
          { form: 'וּשְׁמָהּ', sound: 'oosh-ma', gloss: 'and her name', note: 'The ending ָהּ means her.', href: '/lexicon/H8034' },
          { form: 'קְטוּרָה', sound: 'ke-too-ra', gloss: 'Keturah', href: '/lexicon/H6989' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending on וּשְׁמָהּ show?', answer: 'It means her, so the phrase means and her name.' },
      { prompt: 'How does the verse give the wife\'s name without a verb for was?', answer: 'It sets the noun with its ending next to the name, so the phrase reads and her name, Keturah.' },
    ],
  },
  {
    slug: 'gen-more3-25-7',
    title: 'Years of a life told in years',
    aim: 'Read a lifespan counted with the word for year and notice how the number comes before it.',
    practices: ['Say the phrase for seventy years aloud.', 'Find the word for hundred in the verse.'],
    passage: { reference: 'Genesis 25:7–11', href: '/word/read?book=Genesis&chapter=25' },
    status: 'ready',
    notes: [
      { title: 'Counting years', body: 'Hebrew puts a number before the word שָׁנָה, year. A larger sum is built by joining parts with וְ, and. The same word appears in singular and plural forms in this verse.' },
    ],
    steps: [
      {
        title: 'The number first',
        body: 'The count comes before the noun it counts.',
        lines: [
          { form: 'וְשִׁבְעִים שָׁנָה', sound: 've-shiv-eem sha-na', gloss: 'and seventy years' },
        ],
      },
      {
        title: 'The closing sum',
        body: 'The last part of the total is joined with וְ.',
        lines: [
          { form: 'וְחָמֵשׁ שָׁנִים', sound: 've-kha-mesh sha-neem', gloss: 'and five years' },
        ],
      },
    ],
    checks: [
      { prompt: 'In מְאַת שָׁנָה, which word means year?', answer: 'שָׁנָה means year.' },
      { prompt: 'How is the last part of the total joined to the rest?', answer: 'With the conjunction וְ, and.' },
    ],
  },
  {
    slug: 'gen-more3-25-12',
    title: 'Names listed for a family',
    aim: 'See how a list of names is introduced and counted.',
    practices: ['Read the opening phrase of the list aloud.', 'Point to the word for twelve.'],
    passage: { reference: 'Genesis 25:12–18', href: '/word/read?book=Genesis&chapter=25' },
    status: 'ready',
    notes: [
      { title: 'Introducing a list', body: 'The word אֵלֶּה, these, opens a list. A name may follow, then the same word again before the names are given one by one. Gesenius–Kautzsch–Cowley notes such listing style.' },
    ],
    steps: [
      {
        title: 'Opening the list',
        body: 'The list begins with the word for these.',
        lines: [
          { form: 'וְאֵלֶּה שְׁמוֹת', sound: 've-ey-leh she-mot', gloss: 'and these are the names' },
        ],
      },
      {
        title: 'Counting the names',
        body: 'The total is given with the number before the noun.',
        lines: [
          { form: 'שְׁנֵים עָשָׂר', sound: 'she-neym a-sar', gloss: 'twelve' },
          { form: 'נְשִׂיאִם', sound: 'ne-see-eem', gloss: 'princes', href: '/lexicon/H5387' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word opens the list of names?', answer: 'אֵלֶּה, these.' },
      { prompt: 'What does שְׁנֵים עָשָׂר mean?', answer: 'It means twelve.' },
    ],
  },
  {
    slug: 'gen-more3-25-19',
    title: 'A son born to Abraham',
    aim: 'Notice a verb that names the father as the one who fathered.',
    practices: ['Say the short clause aloud.', 'Find the sign of the direct object before the name.'],
    passage: { reference: 'Genesis 25:19–26', href: '/word/read?book=Genesis&chapter=25' },
    status: 'ready',
    notes: [
      { title: 'Fathering stated with a verb', body: 'The verb הוֹלִיד means he fathered or became the father of. The father is the subject, and the sign אֶת marks the one named as object. Davidson lists this form under the causative stem of ילד.' },
    ],
    steps: [
      {
        title: 'The father as subject',
        body: 'The name comes first, then the verb.',
        lines: [
          { form: 'אַבְרָהָם הוֹלִיד', sound: 'av-ra-ham ho-leed', gloss: 'Abraham fathered' },
        ],
      },
      {
        title: 'Marking the object',
        body: 'The sign אֶת comes before the name of the child.',
        lines: [
          { form: 'אֶת יִצְחָק', sound: 'et yits-khak', gloss: 'Isaac' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is the subject of הוֹלִיד in this verse?', answer: 'Abraham is the subject.' },
      { prompt: 'What does the sign אֶת mark?', answer: 'It marks the definite direct object.' },
    ],
  },
  {
    slug: 'gen-more3-25-27',
    title: 'Two brothers described',
    aim: 'Read a short description built with the word for man.',
    practices: ['Say the phrase for a man of the field aloud.', 'Find the word for tents.'],
    passage: { reference: 'Genesis 25:27–34', href: '/word/read?book=Genesis&chapter=25' },
    status: 'ready',
    notes: [
      { title: 'Describing with אִישׁ', body: 'The word אִישׁ, man, can introduce a description: a man of the field, a man of tents. The second word names what characterizes him. BDB lists these senses under אִישׁ.' },
    ],
    steps: [
      {
        title: 'A man of the field',
        body: 'The description joins man with a noun of place.',
        lines: [
          { form: 'אִישׁ שָׂדֶה', sound: 'eesh sa-deh', gloss: 'a man of the field' },
        ],
      },
      {
        title: 'A man of tents',
        body: 'The same pattern describes Jacob.',
        lines: [
          { form: 'אִישׁ תָּם', sound: 'eesh tam', gloss: 'a quiet man' },
          { form: 'יֹשֵׁב אֹהָלִים', sound: 'yo-shev o-ha-leem', gloss: 'dwelling in tents' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אִישׁ שָׂדֶה mean here?', answer: 'It means a man of the field.' },
      { prompt: 'Which word means tents?', answer: 'אֹהָלִים means tents.' },
    ],
  },
]
