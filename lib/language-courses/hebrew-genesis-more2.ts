import type { CourseLesson } from './types'

export const hebrewGenesisMore2Lessons: CourseLesson[] = [
  {
    slug: 'gen-more2-16-1',
    title: 'Sarai\'s maidservant and the name Hagar',
    aim: 'Read a short narrative clause and notice how a name is attached to a person with a following word.',
    practices: ['Say the phrase שָׂרַי אֵשֶׁת אַבְרָם aloud, keeping the shewa silent in אֵשֶׁת.', 'Point out the word וּשְׁמָהּ and say what it tells about Hagar.'],
    passage: { reference: 'Genesis 16:1–3', href: '/word/read?book=Genesis&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'A name plus a description', body: 'Hebrew often puts a name first and then a word that describes the person. In שָׂרַי אֵשֶׁת אַבְרָם the second word is joined to the name and tells whose wife she is. The same pattern appears with הָגָר, whose name is followed by וּשְׁמָהּ, a form of the word for name with a pronoun ending.' },
    ],
    steps: [
      {
        title: 'Hear the phrase',
        body: 'The two words run together as one unit of meaning.',
        lines: [
          { form: 'שָׂרַי', sound: 'sa-rai', gloss: 'Sarai', href: '/lexicon/H8297' },
          { form: 'אֵשֶׁת', sound: 'e-shet', gloss: 'wife of', note: 'The first vowel is tsere; the shewa under the shin is silent.', href: '/lexicon/H802' },
          { form: 'אַבְרָם', sound: 'av-ram', gloss: 'Abram', href: '/lexicon/H87' },
        ],
      },
      {
        title: 'The name of the maidservant',
        body: 'A pronoun ending is added to the word for name.',
        lines: [
          { form: 'שִׁפְחָה', sound: 'shif-khah', gloss: 'a maidservant', href: '/lexicon/H8198' },
          { form: 'וּשְׁמָהּ', sound: 'oo-she-mah', gloss: 'and her name', note: 'The final letter with a dot is the pronoun ending for her.', href: '/lexicon/H8034' },
          { form: 'הָגָר', sound: 'ha-gar', gloss: 'Hagar', href: '/lexicon/H1904' },
        ],
      },
    ],
    checks: [
      { prompt: 'In שָׂרַי אֵשֶׁת אַבְרָם, which word tells whose wife Sarai is?', answer: 'The word אַבְרָם follows אֵשֶׁת and names her husband.' },
      { prompt: 'What does the ending on וּשְׁמָהּ show?', answer: 'It shows the name belongs to her, that is, Hagar.' },
    ],
  },
  {
    slug: 'gen-more2-16-4',
    title: 'Sarai speaks and Hagar conceives',
    aim: 'Notice a way Hebrew links a report to its reason with the word כִּי.',
    practices: ['Read וַתֵּרֶא כִּי הָרָתָה and say which word introduces the reason.', 'Say the phrase וַתֵּקַל גְּבִרְתָּהּ and give its sense.'],
    passage: { reference: 'Genesis 16:4–6', href: '/word/read?book=Genesis&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'Giving the reason', body: 'The word כִּי often introduces the reason for what comes before it. In וַתֵּרֶא כִּי הָרָתָה the seeing comes first, and כִּי then gives what she saw, namely that she had conceived. The same word opens the next clause in verse five.' },
    ],
    steps: [
      {
        title: 'The reason clause',
        body: 'The short word stands between the verb of seeing and its content.',
        lines: [
          { form: 'וַתֵּרֶא', sound: 'va-te-re', gloss: 'and she saw', href: '/lexicon/H7200' },
          { form: 'כִּי', sound: 'kee', gloss: 'that', note: 'Here it introduces what was seen.', href: '/lexicon/H3588' },
          { form: 'הָרָתָה', sound: 'ha-ra-tah', gloss: 'she had conceived', href: '/lexicon/H2029' },
        ],
      },
      {
        title: 'A change in standing',
        body: 'The next clause reports how the mistress looked in Hagar\'s eyes.',
        lines: [
          { form: 'וַתֵּקַל', sound: 'va-te-kal', gloss: 'and she was lightly esteemed', href: '/lexicon/H7043' },
          { form: 'גְּבִרְתָּהּ', sound: 'gevir-tah', gloss: 'her mistress', note: 'The ending refers to Hagar.', href: '/lexicon/H1404' },
          { form: 'בְּעֵינֶיהָ', sound: 'be-ei-ne-hah', gloss: 'in her eyes', href: '/lexicon/H5869' },
        ],
      },
    ],
    checks: [
      { prompt: 'What work does כִּי do in וַתֵּרֶא כִּי הָרָתָה?', answer: 'It introduces the content of what she saw, that she had conceived.' },
      { prompt: 'Whose eyes are meant in בְּעֵינֶיהָ?', answer: 'The pronoun ending points to Hagar, in whose eyes Sarai was lightly esteemed.' },
    ],
  },
  {
    slug: 'gen-more2-16-7',
    title: 'The messenger finds Hagar by the water',
    aim: 'Read a question and an answer, and notice the word עַל with a place.',
    practices: ['Read the question אֵי מִזֶּה בָאת and give its sense.', 'Say עַל עֵין הַמַּיִם and name the place it describes.'],
    passage: { reference: 'Genesis 16:7–9', href: '/word/read?book=Genesis&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'Asking where', body: 'A short question word opens the question in verse eight. The word אֵי asks where, and it is followed by מִזֶּה, from this place. The answer uses מִפְּנֵי with a name to say from whom she was fleeing.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'Two short words set up the question before the verb.',
        lines: [
          { form: 'אֵי', sound: 'ei', gloss: 'where?', href: '/lexicon/H335' },
          { form: 'מִזֶּה', sound: 'miz-zeh', gloss: 'from this place', href: '/lexicon/H2088' },
          { form: 'בָאת', sound: 'vat', gloss: 'have you come', href: '/lexicon/H935' },
        ],
      },
      {
        title: 'By the water',
        body: 'The preposition עַל marks the spot where the messenger found her.',
        lines: [
          { form: 'עַל', sound: 'al', gloss: 'by', href: '/lexicon/H5921' },
          { form: 'עֵין', sound: 'ein', gloss: 'the spring of', href: '/lexicon/H5869' },
          { form: 'הַמַּיִם', sound: 'ham-ma-yim', gloss: 'water', href: '/lexicon/H4325' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the question word אֵי ask?', answer: 'It asks where, here about the place Hagar came from.' },
      { prompt: 'What does עַל עֵין הַמַּיִם describe?', answer: 'It describes the spring of water where the messenger found Hagar.' },
    ],
  },
  {
    slug: 'gen-more2-16-10',
    title: 'A promise about Ishmael\'s name',
    aim: 'See how a name is explained by a word that sounds like it.',
    practices: ['Read וְקָרָאת שְׁמוֹ יִשְׁמָעֵאל and say what the name means in the sentence.', 'Point to the word שָׁמַע and connect it to the name.'],
    passage: { reference: 'Genesis 16:10–13', href: '/word/read?book=Genesis&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'A name that carries a word', body: 'The name יִשְׁמָעֵאל contains the sound of the verb שָׁמַע, to hear. The verse gives the reason for the name with כִּי שָׁמַע יְהוָה, so the hearer links the name to the hearing. Gesenius–Kautzsch–Cowley notes such wordplay in names.' },
    ],
    steps: [
      {
        title: 'Naming the son',
        body: 'The verb for calling comes before the word for name.',
        lines: [
          { form: 'וְקָרָאת', sound: 've-ka-rat', gloss: 'and you shall call', href: '/lexicon/H7121' },
          { form: 'שְׁמוֹ', sound: 'she-mo', gloss: 'his name', href: '/lexicon/H8034' },
          { form: 'יִשְׁמָעֵאל', sound: 'yish-ma-el', gloss: 'Ishmael', note: 'The name begins with the sound of the verb to hear.', href: '/lexicon/H3458' },
        ],
      },
      {
        title: 'The reason given',
        body: 'The short word כִּי introduces why the name fits.',
        lines: [
          { form: 'כִּי', sound: 'kee', gloss: 'because', href: '/lexicon/H3588' },
          { form: 'שָׁמַע', sound: 'sha-ma', gloss: 'has heard', href: '/lexicon/H8085' },
          { form: 'עָנְיֵךְ', sound: 'on-yekh', gloss: 'your affliction', href: '/lexicon/H6040' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb in the verse sounds like the name יִשְׁמָעֵאל?', answer: 'The verb שָׁמַע, to hear, echoes the name.' },
      { prompt: 'Why is the name given, according to the verse?', answer: 'Because the LORD heard Hagar\'s affliction.' },
    ],
  },
  {
    slug: 'gen-more2-16-14',
    title: 'The well named by a call',
    aim: 'Read the naming of the well and the birth notice that follows.',
    practices: ['Say the name of the well aloud in syllables.', 'Find the two place names joined by between.'],
    passage: { reference: 'Genesis 16:14–16', href: '/word/read?book=Genesis&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'A name given by a verb', body: 'The verb קָרָא means to call or proclaim. Here a name is given to the well, so the line reads as a naming. The same verb returns in the next verse for the naming of the child.' },
    ],
    steps: [
      {
        title: 'The naming line',
        body: 'Read the opening words of the verse as one phrase.',
        lines: [
          { form: 'קָרָא', sound: 'qa-ra', gloss: 'he called', href: '/lexicon/H7121' },
          { form: 'לַבְּאֵר', sound: 'lab-be-er', gloss: 'the well', href: '/lexicon/H875' },
        ],
      },
      {
        title: 'Between two places',
        body: 'The word בֵין marks a space between two points. It appears twice, once with a conjunction.',
        lines: [
          { form: 'בֵין', sound: 'ben', gloss: 'between', href: '/lexicon/H996' },
          { form: 'וּבֵין', sound: 'oo-ven', gloss: 'and between', href: '/lexicon/H996' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does קָרָא mean here?', answer: 'It means he called, giving a name to the well.' },
      { prompt: 'Which word means between?', answer: 'בֵין, and with the conjunction וּבֵין.' },
    ],
  },
  {
    slug: 'gen-more2-17-1',
    title: 'Abram falls on his face',
    aim: 'Read the appearance of the LORD and Abram\'s response.',
    practices: ['Read the divine name as a-do-nai.', 'Note the two commands given to Abram.'],
    passage: { reference: 'Genesis 17:1–3', href: '/word/read?book=Genesis&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'A command with a prefixed verb form', body: 'The form הִתְהַלֵּךְ is an instruction to walk about. The next form וֶהְיֵה is also an instruction, joined by a conjunction. Both are addressed to Abram.' },
    ],
    steps: [
      {
        title: 'The appearance',
        body: 'The narrative opens with a statement of age, then the LORD appears.',
        lines: [
          { form: 'וַיֵּרָא', sound: 'vai-ye-ra', gloss: 'and he appeared', href: '/lexicon/H7200' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'Two instructions',
        body: 'The speech ends with two commands placed side by side.',
        lines: [
          { form: 'הִתְהַלֵּךְ', sound: 'hit-hal-lekh', gloss: 'walk', href: '/lexicon/H1980' },
          { form: 'וֶהְיֵה', sound: 'veh-yeh', gloss: 'and be', href: '/lexicon/H1961' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is יְהוָה read aloud?', answer: 'It is read a-do-nai.' },
      { prompt: 'What kind of forms are הִתְהַלֵּךְ and וֶהְיֵה?', answer: 'Both are commands addressed to Abram.' },
    ],
  },
  {
    slug: 'gen-more2-17-4',
    title: 'A covenant with a promise of nations',
    aim: 'Read the promise that Abram will become a father of many nations.',
    practices: ['Read the phrase father of a multitude of nations.', 'Compare the two names Abram and Abraham.'],
    passage: { reference: 'Genesis 17:4–6', href: '/word/read?book=Genesis&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'The word for covenant with a suffix', body: 'בְרִיתִי is the noun for covenant with a first person suffix, so it reads my covenant. The same noun appears in the next verses without the suffix.' },
    ],
    steps: [
      {
        title: 'The promise phrase',
        body: 'The promise is built from three nouns in a chain.',
        lines: [
          { form: 'לְאַב', sound: 'le-av', gloss: 'for a father', href: '/lexicon/H1' },
          { form: 'הֲמוֹן', sound: 'ha-mon', gloss: 'a multitude', href: '/lexicon/H1995' },
          { form: 'גּוֹיִם', sound: 'go-yim', gloss: 'of nations', href: '/lexicon/H1471' },
        ],
      },
      {
        title: 'The change of name',
        body: 'The old name is set against the new name in one sentence.',
        lines: [
          { form: 'אַבְרָם', sound: 'av-ram', gloss: 'Abram', href: '/lexicon/H87' },
          { form: 'אַבְרָהָם', sound: 'av-ra-ham', gloss: 'Abraham', href: '/lexicon/H85' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does בְרִיתִי mean?', answer: 'It means my covenant.' },
      { prompt: 'Which two names are set side by side?', answer: 'Abram and Abraham.' },
    ],
  },
  {
    slug: 'gen-more2-17-7',
    title: 'An everlasting covenant',
    aim: 'Read the promise of an everlasting covenant and the command to keep it.',
    practices: ['Find the word for everlasting twice.', 'Note the verb for keeping at the end.'],
    passage: { reference: 'Genesis 17:7–9', href: '/word/read?book=Genesis&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'A noun with a suffix in a phrase', body: 'זַרְעֲךָ is the noun for seed with a second person suffix, so it reads your seed. It is repeated in the promise and again in the command.' },
    ],
    steps: [
      {
        title: 'The covenant phrase',
        body: 'The promise names the covenant and its duration.',
        lines: [
          { form: 'לִבְרִית', sound: 'liv-reet', gloss: 'for a covenant', href: '/lexicon/H1285' },
          { form: 'עוֹלָם', sound: 'o-lam', gloss: 'everlasting', href: '/lexicon/H5769' },
        ],
      },
      {
        title: 'The command to keep',
        body: 'The last verse turns to Abraham\'s duty.',
        lines: [
          { form: 'תִשְׁמֹר', sound: 'tish-mor', gloss: 'you shall keep', href: '/lexicon/H8104' },
          { form: 'בְּרִיתִי', sound: 'be-ree-tee', gloss: 'my covenant', href: '/lexicon/H1285' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does זַרְעֲךָ mean?', answer: 'It means your seed.' },
      { prompt: 'What is Abraham told to keep?', answer: 'He is told to keep the covenant, בְּרִיתִי.' },
    ],
  },
  {
    slug: 'gen-more2-17-10',
    title: 'Saying what must be kept',
    aim: 'Read the covenant sentence and notice the infinitive absolute paired with a finite verb.',
    practices: ['Say the paired forms aloud and mark the repeated root.', 'Find the word that names who is included.'],
    passage: { reference: 'Genesis 17:10–14', href: '/word/read?book=Genesis&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'A doubled verb for emphasis', body: 'Hebrew can place an infinitive absolute right before a finite verb of the same root. The pair reads like an emphatic command. In this verse הִמּוֹל and the finite form share the root for circumcising, so the sense is a firm requirement, not a suggestion.' },
    ],
    steps: [
      {
        title: 'Hear the pair',
        body: 'The two forms stand side by side at the end of the verse. Read them as one emphatic unit.',
        lines: [
          { form: 'הִמּוֹל', sound: 'him-mohl', gloss: 'to circumcise', href: '/lexicon/H4135' },
          { form: 'כָּל', sound: 'kahl', gloss: 'all', href: '/lexicon/H3605' },
          { form: 'זָכָר', sound: 'za-khar', gloss: 'male', href: '/lexicon/H2145' },
        ],
      },
      {
        title: 'Name the parties',
        body: 'The preposition between is repeated with pronoun endings. Each form marks one side of the agreement.',
        lines: [
          { form: 'בֵּינִי', sound: 'bei-nee', gloss: 'between', href: '/lexicon/H996' },
          { form: 'וּבֵינֵיכֶם', sound: 'oo-vei-nei-khem', gloss: 'between', href: '/lexicon/H996' },
          { form: 'בְּרִיתִי', sound: 'be-ree-tee', gloss: 'covenant', href: '/lexicon/H1285' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the doubled form הִמּוֹל add to the sentence?', answer: 'It strengthens the command that follows, giving the force of a firm requirement.' },
      { prompt: 'Which word shows that the requirement covers every male?', answer: 'כָּל, meaning all, stands before זָכָר.' },
    ],
  },
  {
    slug: 'gen-more2-17-15',
    title: 'A name that is changed',
    aim: 'See how a negative command is built and how a name is announced.',
    practices: ['Read the negative command aloud twice.', 'Point to the two spellings of the same name.'],
    passage: { reference: 'Genesis 17:15–18', href: '/word/read?book=Genesis&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'Not plus an imperfect', body: 'A prohibition in Hebrew is often לֹא followed by an imperfect verb. The imperfect here is תִקְרָא, from the root for calling. Together they mean you must not call, a plain instruction about the future.' },
    ],
    steps: [
      {
        title: 'The prohibition',
        body: 'The negative particle comes first, then the verb, then the object.',
        lines: [
          { form: 'לֹא', sound: 'lo', gloss: 'not', href: '/lexicon/H3808' },
          { form: 'תִקְרָא', sound: 'tik-rah', gloss: 'to call', href: '/lexicon/H7121' },
          { form: 'אֶת', sound: 'et', gloss: '[Obj.]', href: '/lexicon/H853' },
        ],
      },
      {
        title: 'The old and the new',
        body: 'The same person is named twice, first with the older spelling and then with the new one. The particle between them gives the reason.',
        lines: [
          { form: 'שָׂרַי', sound: 'sa-rai', gloss: 'Sarai', href: '/lexicon/H8297' },
          { form: 'כִּי', sound: 'kee', gloss: 'for', href: '/lexicon/H3588' },
          { form: 'שָׂרָה', sound: 'sah-rah', gloss: 'Sarah', href: '/lexicon/H8283' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is the negative command formed here?', answer: 'The particle לֹא comes before the imperfect verb תִקְרָא.' },
      { prompt: 'Which two forms in the verse are the same name spelled differently?', answer: 'שָׂרַי and שָׂרָה.' },
    ],
  },
  {
    slug: 'gen-more2-17-19',
    title: 'A promise set up to stand',
    aim: 'Read a promise about a son and notice the verb for establishing.',
    practices: ['Read the promise clause aloud.', 'Match the verb to its object.'],
    passage: { reference: 'Genesis 17:19–22', href: '/word/read?book=Genesis&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'Establishing a covenant', body: 'The verb וַהֲקִמֹתִי comes from a root meaning to rise or stand. With a covenant as its object it means to set it up firmly. The form is first person, so God is the speaker who will do it.' },
    ],
    steps: [
      {
        title: 'The son promised',
        body: 'The participle describes the mother, and the following clause names the child.',
        lines: [
          { form: 'שָׂרָה', sound: 'sah-rah', gloss: 'Sarah', href: '/lexicon/H8283' },
          { form: 'יֹלֶדֶת', sound: 'yoh-le-det', gloss: 'to beget', href: '/lexicon/H3205' },
          { form: 'בֵּן', sound: 'ben', gloss: 'son', href: '/lexicon/H1121' },
        ],
      },
      {
        title: 'The covenant made firm',
        body: 'The verb takes the covenant as its object, and the phrase after it describes the covenant.',
        lines: [
          { form: 'וַהֲקִמֹתִי', sound: 'va-ha-kee-moh-tee', gloss: 'to rise, establish', href: '/lexicon/H6965' },
          { form: 'בְּרִיתִי', sound: 'be-ree-tee', gloss: 'covenant', href: '/lexicon/H1285' },
          { form: 'עוֹלָם', sound: 'o-lam', gloss: 'everlasting', href: '/lexicon/H5769' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the verb וַהֲקִמֹתִי mean with בְּרִיתִי as its object?', answer: 'It means to establish or set up the covenant firmly.' },
      { prompt: 'Who is named as the mother of the promised son?', answer: 'Sarah, שָׂרָה.' },
    ],
  },
  {
    slug: 'gen-more2-17-23',
    title: 'Doing it that same day',
    aim: 'Read the account of obedience and notice the phrase that marks the day.',
    practices: ['Read the day phrase aloud.', 'Find the verb that reports what Abraham did.'],
    passage: { reference: 'Genesis 17:23–27', href: '/word/read?book=Genesis&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'On that very day', body: 'The phrase בְּעֶצֶם הַיּוֹם הַזֶּה uses the word for bone in an idiom meaning the very same day. It marks the action as happening immediately, exactly as commanded.' },
    ],
    steps: [
      {
        title: 'The action taken',
        body: 'The narrative verb comes first, then its object, then the detail of who was included.',
        lines: [
          { form: 'וַיִּקַּח', sound: 'vai-yik-kakh', gloss: 'to take', href: '/lexicon/H3947' },
          { form: 'אַבְרָהָם', sound: 'av-ra-ham', gloss: 'Abraham', href: '/lexicon/H85' },
          { form: 'אֶת', sound: 'et', gloss: '[Obj.]', href: '/lexicon/H853' },
        ],
      },
      {
        title: 'The day marked',
        body: 'The idiom stands at the end of the verse and closes the report of obedience.',
        lines: [
          { form: 'בְּעֶצֶם', sound: 'be-e-tsem', gloss: 'bone', href: '/lexicon/H6106' },
          { form: 'הַיּוֹם', sound: 'hai-yohm', gloss: 'day', href: '/lexicon/H3117' },
          { form: 'הַזֶּה', sound: 'haz-zeh', gloss: 'this', href: '/lexicon/H2088' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the phrase בְּעֶצֶם הַיּוֹם הַזֶּה mean?', answer: 'It means on that very same day.' },
      { prompt: 'Which verb reports what Abraham took?', answer: 'The verb וַיִּקַּח, meaning he took.' },
    ],
  },
  {
    slug: 'gen-more2-18-1',
    title: 'Seeing and running to greet',
    aim: 'Read the opening of the visit at Mamre and notice how the narrative moves with prefixed waw verbs.',
    practices: ['Read Genesis 18:1–2 aloud, pausing at each וַיְ form.', 'Match each וַיְ verb to its gloss before reading the phrase around it.'],
    passage: { reference: 'Genesis 18:1–5', href: '/word/read?book=Genesis&chapter=18' },
    status: 'ready',
    notes: [
      { title: 'The waw-consecutive narrative form', body: 'Hebrew narrative often chains events with a prefixed waw plus a shortened verb form. In this passage וַיֵּרָא, וַיַּרְא, וַיָּרָץ, and וַיִּשְׁתַּחוּ each carry the story forward one action at a time. Read each as a simple past step: he appeared, he saw, he ran, he bowed.' },
    ],
    steps: [
      {
        title: 'Hear the chain of actions',
        body: 'Each line below is a narrative step. The waw prefix keeps the sequence moving.',
        lines: [
          { form: 'וַיֵּרָא', sound: 'vai-ye-ra', gloss: 'he appeared', note: 'The subject follows in the next line.', href: '/lexicon/H7200' },
          { form: 'וַיַּרְא', sound: 'va-yar', gloss: 'and he saw', href: '/lexicon/H7200' },
          { form: 'וַיָּרָץ', sound: 'va-ya-rats', gloss: 'and he ran', href: '/lexicon/H7323' },
        ],
      },
      {
        title: 'The scene at the tent entrance',
        body: 'These phrases set the place and posture of the scene.',
        lines: [
          { form: 'פֶּתַח הָאֹהֶל', sound: 'pe-takh ha-o-hel', gloss: 'the entrance of the tent' },
          { form: 'כְּחֹם הַיּוֹם', sound: 'ke-khom ha-yom', gloss: 'in the heat of the day' },
          { form: 'שְׁלֹשָׁה אֲנָשִׁים', sound: 'she-lo-sha a-na-sheem', gloss: 'three men' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefixed waw on וַיַּרְא signal in this narrative?', answer: 'It links the next past action in sequence, so the form means and he saw.' },
      { prompt: 'Where was the man sitting in verse 1?', answer: 'At the entrance of the tent, in the heat of the day.' },
    ],
  },
  {
    slug: 'gen-more2-18-6',
    title: 'Commands to prepare a meal',
    aim: 'Recognize feminine singular imperative commands as Abraham directs Sarah and the servant.',
    practices: ['Read Genesis 18:6–7 and point to each command form.', 'Say each command aloud with its gloss.'],
    passage: { reference: 'Genesis 18:6–8', href: '/word/read?book=Genesis&chapter=18' },
    status: 'ready',
    notes: [
      { title: 'Imperative commands', body: 'A command can stand alone without a prefixed waw. In this passage מַהֲרִי, לוּשִׁי, and וַעֲשִׂי are addressed to Sarah, and each is a feminine singular command. The waw on וַעֲשִׂי simply joins it to the command before it. Read them as direct instructions: hurry, knead, and make.' },
    ],
    steps: [
      {
        title: 'Commands to Sarah',
        body: 'These forms tell Sarah what to do.',
        lines: [
          { form: 'מַהֲרִי', sound: 'ma-ha-ree', gloss: 'hurry', href: '/lexicon/H4116' },
          { form: 'לוּשִׁי', sound: 'loo-shee', gloss: 'knead', href: '/lexicon/H3888' },
          { form: 'וַעֲשִׂי', sound: 'va-a-see', gloss: 'and make', href: '/lexicon/H6213' },
        ],
      },
      {
        title: 'What is prepared',
        body: 'The commands name the food and its amount.',
        lines: [
          { form: 'קֶמַח סֹלֶת', sound: 'ke-makh so-let', gloss: 'fine flour' },
          { form: 'עֻגוֹת', sound: 'u-got', gloss: 'cakes', href: '/lexicon/H5692' },
          { form: 'בֶּן בָּקָר', sound: 'ben ba-kar', gloss: 'a calf' },
        ],
      },
    ],
    checks: [
      { prompt: 'To whom are מַהֲרִי and לוּשִׁי addressed?', answer: 'They are feminine singular commands addressed to Sarah.' },
      { prompt: 'What does וַעֲשִׂי add to the instruction?', answer: 'It joins a further command, and make, to the commands before it.' },
    ],
  },
  {
    slug: 'gen-more2-18-9',
    title: 'Where is Sarah',
    aim: 'Notice a question word and a participle describing ongoing action.',
    practices: ['Read Genesis 18:9–10 and find the question.', 'Identify the form that describes Sarah listening.'],
    passage: { reference: 'Genesis 18:9–12', href: '/word/read?book=Genesis&chapter=18' },
    status: 'ready',
    notes: [
      { title: 'Asking where', body: 'The word אַיֵּה opens a question about location: where? In this passage the visitors ask אַיֵּה שָׂרָה אִשְׁתֶּךָ, where is Sarah your wife. The answer follows at once with הִנֵּה בָאֹהֶל, behold, in the tent.' },
    ],
    steps: [
      {
        title: 'The question and answer',
        body: 'The question asks a location; the reply points to the tent.',
        lines: [
          { form: 'אַיֵּה', sound: 'a-yeh', gloss: 'where?', href: '/lexicon/H346' },
          { form: 'שָׂרָה אִשְׁתֶּךָ', sound: 'sa-ra ish-te-kha', gloss: 'Sarah your wife' },
          { form: 'הִנֵּה בָאֹהֶל', sound: 'hin-neh ba-o-hel', gloss: 'behold, in the tent' },
        ],
      },
      {
        title: 'Sarah listening',
        body: 'A participle can describe action in progress at that moment.',
        lines: [
          { form: 'שֹׁמַעַת', sound: 'sho-ma-at', gloss: 'listening', href: '/lexicon/H8085' },
          { form: 'פֶּתַח הָאֹהֶל', sound: 'pe-takh ha-o-hel', gloss: 'the entrance of the tent' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אַיֵּה ask about?', answer: 'It asks where something or someone is located.' },
      { prompt: 'What does the form שֹׁמַעַת describe?', answer: 'It describes Sarah as listening at the tent entrance.' },
    ],
  },
  {
    slug: 'gen-more2-18-13',
    title: 'A question and a denial',
    aim: 'Read the LORD\'s question to Abraham and Sarah\'s denial, noticing the negative word לֹא.',
    practices: ['Read Genesis 18:13 and 15 and mark each לֹא.', 'Say the question and the denial aloud.'],
    passage: { reference: 'Genesis 18:13–15', href: '/word/read?book=Genesis&chapter=18' },
    status: 'ready',
    notes: [
      { title: 'Negating with לֹא', body: 'The word לֹא stands before a verb to deny it. In this passage Sarah says לֹא צָחַקְתִּי, I did not laugh, and the reply comes לֹא כִּי צָחָקְתְּ, no, but you laughed. The same small word turns a statement into a denial.' },
    ],
    steps: [
      {
        title: 'The question about laughing',
        body: 'The question uses a form of the verb to laugh.',
        lines: [
          { form: 'לָמָּה זֶּה צָחֲקָה שָׂרָה', sound: 'lam-ma zeh tsa-kha-ka sa-ra', gloss: 'why did Sarah laugh' },
          { form: 'הֲיִפָּלֵא', sound: 'ha-yip-pa-le', gloss: 'is anything too hard', href: '/lexicon/H6381' },
        ],
      },
      {
        title: 'Denial and correction',
        body: 'The negative word marks Sarah\'s denial, and the reply corrects it.',
        lines: [
          { form: 'לֹא צָחַקְתִּי', sound: 'lo tsa-kak-tee', gloss: 'I did not laugh' },
          { form: 'לֹא כִּי צָחָקְתְּ', sound: 'lo kee tsa-kakt', gloss: 'no, but you laughed' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does לֹא do before a verb?', answer: 'It denies the verb, turning the statement into a negative.' },
      { prompt: 'How does the reply in verse 15 correct Sarah?', answer: 'It uses לֹא with the verb to say no, but you did laugh.' },
    ],
  },
  {
    slug: 'gen-more2-18-16',
    title: 'The men look toward Sodom',
    aim: 'Read a short narrative line and notice how a prefixed וַיְ form carries the action forward.',
    practices: ['Say וַיָּקֻמוּ and וַיַּשְׁקִפוּ aloud, keeping the first syllable short.', 'Find the two וַיְ forms in the verse and give each gloss.'],
    passage: { reference: 'Genesis 18:16–19', href: '/word/read?book=Genesis&chapter=18' },
    status: 'ready',
    notes: [
      { title: 'The וַיְ narrative form', body: 'Many Hebrew verbs in narrative begin with וַיְ plus a short a-vowel and a doubled next consonant. This form moves the story along: וַיָּקֻמוּ, they rose; וַיַּשְׁקִפוּ, they looked. Read the ו as va, not as a full word.' },
    ],
    steps: [
      {
        title: 'Hear the opening pair',
        body: 'Two actions start the verse, one after the other.',
        lines: [
          { form: 'וַיָּקֻמוּ', sound: 'va-ya-qu-moo', gloss: 'and they rose', href: '/lexicon/H6965' },
          { form: 'וַיַּשְׁקִפוּ', sound: 'va-yash-shi-foo', gloss: 'and they looked', href: '/lexicon/H8259' },
        ],
      },
      {
        title: 'See who goes with Abraham',
        body: 'The last clause names Abraham and his posture.',
        lines: [
          { form: 'הֹלֵךְ', sound: 'ho-lekh', gloss: 'going', href: '/lexicon/H1980' },
          { form: 'עִמָּם', sound: 'i-mam', gloss: 'with them', href: '/lexicon/H5973' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefixed וַיְ signal in וַיָּקֻמוּ?', answer: 'It marks a past narrative action, so the form means and they rose.' },
      { prompt: 'Who is going with them in the last clause?', answer: 'Abraham is going with them.' },
    ],
  },
  {
    slug: 'gen-more2-18-20',
    title: 'An outcry heard and a descent promised',
    aim: 'Read the LORD\'s speech and notice the cohortative ending ה on a first-person verb.',
    practices: ['Say אֵרֲדָה and אֵדָעָה aloud and point to the final ה.', 'Give the gloss of נָּא and of מְאֹד.'],
    passage: { reference: 'Genesis 18:20–22', href: '/word/read?book=Genesis&chapter=18' },
    status: 'ready',
    notes: [
      { title: 'The cohortative ה', body: 'A first-person verb may add ה at the end to express intention or resolve. אֵרֲדָה means let me go down; אֵדָעָה means let me know. The added ה does not change the root meaning, only the tone of the speaker\'s purpose.' },
    ],
    steps: [
      {
        title: 'The resolve to go down',
        body: 'The LORD speaks of going down to see.',
        lines: [
          { form: 'אֵרֲדָה', sound: 'e-ra-da', gloss: 'let me go down', href: '/lexicon/H3381' },
          { form: 'נָּא', sound: 'na', gloss: 'please', href: '/lexicon/H4994' },
          { form: 'וְאֶרְאֶה', sound: 've-er-e', gloss: 'and let me see', href: '/lexicon/H7200' },
        ],
      },
      {
        title: 'The outcry and its weight',
        body: 'The verse names the cry and how heavy it is.',
        lines: [
          { form: 'זַעֲקַת', sound: 'za-a-qat', gloss: 'outcry of', href: '/lexicon/H2201' },
          { form: 'כָבְדָה', sound: 'khav-da', gloss: 'it is heavy', href: '/lexicon/H3513' },
          { form: 'מְאֹד', sound: 'me-od', gloss: 'very', href: '/lexicon/H3966' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final ה add in אֵרֲדָה?', answer: 'It gives a sense of intention or resolve, so the form means let me go down.' },
      { prompt: 'How is the outcry described at the end of the verse?', answer: 'It is very heavy.' },
    ],
  },
  {
    slug: 'gen-more2-18-23',
    title: 'Will the righteous be swept away',
    aim: 'Read Abraham\'s question and notice the interrogative ה prefixed to a word.',
    practices: ['Say הַאַף and תִּסְפֶּה aloud, then give their glosses.', 'Find the word for righteous and the word for wicked in the verse.'],
    passage: { reference: 'Genesis 18:23–26', href: '/word/read?book=Genesis&chapter=18' },
    status: 'ready',
    notes: [
      { title: 'The interrogative ה', body: 'A ה placed before a word can turn a statement into a question. הַאַף opens Abraham\'s plea as a question. The same ה appears again in the next verse before the same word. Read it as ha, joined to what follows.' },
    ],
    steps: [
      {
        title: 'Abraham draws near and asks',
        body: 'The question opens with the prefixed ה.',
        lines: [
          { form: 'וַיִּגַּשׁ', sound: 'va-yi-gash', gloss: 'and he drew near', href: '/lexicon/H5066' },
          { form: 'הַאַף', sound: 'ha-af', gloss: 'will you indeed', href: '/lexicon/H637' },
          { form: 'תִּסְפֶּה', sound: 'tis-pe', gloss: 'sweep away', href: '/lexicon/H5595' },
        ],
      },
      {
        title: 'The two parties named',
        body: 'The question sets one group against another.',
        lines: [
          { form: 'צַדִּיק', sound: 'tsa-diq', gloss: 'righteous', href: '/lexicon/H6662' },
          { form: 'עִם', sound: 'im', gloss: 'with', href: '/lexicon/H5973' },
          { form: 'רָשָׁע', sound: 'ra-sha', gloss: 'wicked', href: '/lexicon/H7563' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ה at the start of הַאַף do?', answer: 'It marks the clause as a question.' },
      { prompt: 'Whom does Abraham ask about being swept away with the wicked?', answer: 'He asks whether the righteous will be swept away with the wicked.' },
    ],
  },
  {
    slug: 'gen-more2-18-27',
    title: 'Dust and ashes before the Lord',
    aim: 'Read Abraham\'s humble reply and notice the word אָנֹכִי for I.',
    practices: ['Say וְאָנֹכִי and עָפָר וָאֵפֶר aloud.', 'Give the gloss of הוֹאַלְתִּי and of נָא.'],
    passage: { reference: 'Genesis 18:27–33', href: '/word/read?book=Genesis&chapter=18' },
    status: 'ready',
    notes: [
      { title: 'Two words for I', body: 'Hebrew has more than one word for I. אֲנִי and אָנֹכִי both mean I; the second is the longer form and often stands in solemn or emphatic speech. Here Abraham says וְאָנֹכִי, and I, before naming himself dust and ashes.' },
    ],
    steps: [
      {
        title: 'A plea to speak',
        body: 'Abraham begins with a request and a confession.',
        lines: [
          { form: 'הִנֵּה', sound: 'hin-ne', gloss: 'behold', href: '/lexicon/H2009' },
          { form: 'נָא', sound: 'na', gloss: 'please', href: '/lexicon/H4994' },
          { form: 'הוֹאַלְתִּי', sound: 'ho-al-ti', gloss: 'I have been willing', href: '/lexicon/H2974' },
        ],
      },
      {
        title: 'Dust and ashes',
        body: 'The longer word for I introduces the confession.',
        lines: [
          { form: 'וְאָנֹכִי', sound: 've-a-no-khi', gloss: 'and I', href: '/lexicon/H595' },
          { form: 'עָפָר', sound: 'a-far', gloss: 'dust', href: '/lexicon/H6083' },
          { form: 'וָאֵפֶר', sound: 'va-e-fer', gloss: 'and ashes', href: '/lexicon/H665' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וְאָנֹכִי mean?', answer: 'It means and I, using the longer Hebrew word for I.' },
      { prompt: 'How does Abraham describe himself before the Lord?', answer: 'He describes himself as dust and ashes.' },
    ],
  },
  {
    slug: 'gen-more2-19-1',
    title: 'Two messengers come to Sodom',
    aim: 'Read the opening of the Sodom scene and notice the waw-consecutive wayyiqtol that carries the narrative forward.',
    practices: ['Say each wayyiqtol aloud and give its gloss.', 'Trace who does what in verse 1.'],
    passage: { reference: 'Genesis 19:1–3', href: '/word/read?book=Genesis&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'The narrative verb', body: 'Hebrew narrative often chains verbs with waw plus a prefixed form. Each such form moves the story to its next event. Gesenius–Kautzsch–Cowley treats this as the standard narrative tense.' },
    ],
    steps: [
      {
        title: 'Hear the chain',
        body: 'These forms each begin with waw and a doubled consonant, then a prefixed vowel. Read them as one sequence of events.',
        lines: [
          { form: 'וַיָּבֹאוּ', sound: 'va-ya-vo-oo', gloss: 'and they came', href: '/lexicon/H935' },
          { form: 'וַיַּרְא', sound: 'va-yar', gloss: 'and he saw', href: '/lexicon/H7200' },
          { form: 'וַיָּקָם', sound: 'va-ya-qom', gloss: 'and he rose', href: '/lexicon/H6965' },
        ],
      },
      {
        title: 'The scene',
        body: 'Lot sits in the gate, sees the two, and bows low. The phrase אַפַּיִם אָרְצָה shows how low he went.',
        lines: [
          { form: 'בְּשַׁעַר', sound: 'be-sha-ar', gloss: 'in the gate', href: '/lexicon/H8179' },
          { form: 'אַפַּיִם', sound: 'a-pa-yim', gloss: 'face', href: '/lexicon/H639' },
          { form: 'אָרְצָה', sound: 'ar-tsa', gloss: 'to the ground', href: '/lexicon/H776' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the waw before a prefixed verb usually do in this narrative?', answer: 'It links the verb to the previous event and moves the story forward.' },
      { prompt: 'Where was Lot sitting when the messengers arrived?', answer: 'He was sitting in the gate of Sodom.' },
    ],
  },
  {
    slug: 'gen-more2-19-4',
    title: 'The men of the city surround the house',
    aim: 'Read the crowd scene and learn to recognize the imperative, the form used for a direct command.',
    practices: ['Find each imperative and say its gloss.', 'Note who speaks and to whom.'],
    passage: { reference: 'Genesis 19:4–8', href: '/word/read?book=Genesis&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'Commands', body: 'A command to a group often ends in a plural ending. Davidson lists these as imperatives, the mood of direct address.' },
    ],
    steps: [
      {
        title: 'Commands in the crowd',
        body: 'The men of the city shout orders at Lot. Each verb below is a command, not a report.',
        lines: [
          { form: 'הוֹצִיאֵם', sound: 'ho-tsee-em', gloss: 'bring them out', href: '/lexicon/H3318' },
          { form: 'תָּרֵעוּ', sound: 'ta-re-oo', gloss: 'do not act wickedly', href: '/lexicon/H7489' },
          { form: 'וַעֲשׂוּ', sound: 'va-a-soo', gloss: 'and do', href: '/lexicon/H6213' },
        ],
      },
      {
        title: 'Lot\'s answer',
        body: 'Lot offers his daughters and pleads with the crowd. The negative command uses אַל with a prefixed form.',
        lines: [
          { form: 'אַל', sound: 'al', gloss: 'do not', href: '/lexicon/H408' },
          { form: 'תַּעֲשׂוּ', sound: 'ta-a-soo', gloss: 'you shall do', href: '/lexicon/H6213' },
          { form: 'דָבָר', sound: 'da-var', gloss: 'thing', href: '/lexicon/H1697' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of verb is הוֹצִיאֵם?', answer: 'It is an imperative, a direct command to bring someone out.' },
      { prompt: 'Which word marks a negative command in verse 7?', answer: 'The word אַל, meaning do not.' },
    ],
  },
  {
    slug: 'gen-more2-19-9',
    title: 'The crowd presses against the door',
    aim: 'Read the confrontation at the door and notice the infinitive construct, the form used after a preposition or another verb.',
    practices: ['Say each infinitive and give its gloss.', 'Follow the action from threat to rescue.'],
    passage: { reference: 'Genesis 19:9–11', href: '/word/read?book=Genesis&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'The infinitive construct', body: 'A verb can take a form that names the action itself rather than a person doing it. With a prefixed ל it often means to do something. Harper describes this form as the infinitive construct.' },
    ],
    steps: [
      {
        title: 'Purpose and attempt',
        body: 'These forms follow a preposition or another verb and name the action.',
        lines: [
          { form: 'לָגוּר', sound: 'la-goor', gloss: 'to sojourn', href: '/lexicon/H1481' },
          { form: 'לִשְׁבֹּר', sound: 'lish-bor', gloss: 'to break', href: '/lexicon/H7665' },
          { form: 'לִמְצֹא', sound: 'lim-tso', gloss: 'to find', href: '/lexicon/H4672' },
        ],
      },
      {
        title: 'The rescue',
        body: 'The men reach out, pull Lot inside, and shut the door. The crowd is struck and cannot find the entrance.',
        lines: [
          { form: 'וַיָּבִיאוּ', sound: 'va-ya-vee-oo', gloss: 'and they brought', href: '/lexicon/H935' },
          { form: 'הַבָּיְתָה', sound: 'ha-ba-ye-ta', gloss: 'into the house', href: '/lexicon/H1004' },
          { form: 'הַפָּתַח', sound: 'ha-pa-takh', gloss: 'the entrance', href: '/lexicon/H6607' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefixed ל on לָגוּר signal?', answer: 'It marks an infinitive construct, here meaning to sojourn.' },
      { prompt: 'What happened to the men at the door?', answer: 'They were struck with blindness and could not find the entrance.' },
    ],
  },
  {
    slug: 'gen-more2-19-12',
    title: 'The messengers warn Lot',
    aim: 'Read the warning and notice the participle, a form that describes a person or thing in an ongoing state or action.',
    practices: ['Find each participle and say its gloss.', 'Note how Lot\'s sons-in-law react.'],
    passage: { reference: 'Genesis 19:12–14', href: '/word/read?book=Genesis&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'The participle', body: 'A participle names the one doing an action or being in a state. It can stand alone as a noun-like word. BDB lists these forms under their verb roots.' },
    ],
    steps: [
      {
        title: 'Who is doing what',
        body: 'These participles describe the messengers and the men who took Lot\'s daughters.',
        lines: [
          { form: 'מַשְׁחִתִים', sound: 'mash-khee-teem', gloss: 'destroying', href: '/lexicon/H7843' },
          { form: 'לֹקְחֵי', sound: 'loq-khe', gloss: 'taking', href: '/lexicon/H3947' },
          { form: 'מַשְׁחִית', sound: 'mash-kheet', gloss: 'destroying', href: '/lexicon/H7843' },
        ],
      },
      {
        title: 'Lot\'s plea',
        body: 'Lot goes out and urges his sons-in-law to leave. To them his words seemed like a joke.',
        lines: [
          { form: 'קוּמוּ', sound: 'qoo-moo', gloss: 'rise up', href: '/lexicon/H6965' },
          { form: 'צְּאוּ', sound: 'tse-oo', gloss: 'go out', href: '/lexicon/H3318' },
          { form: 'כִמְצַחֵק', sound: 'khim-tsa-kheq', gloss: 'like one joking', href: '/lexicon/H6711' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does a participle like מַשְׁחִתִים describe?', answer: 'It describes ones who are destroying, naming the doers of the action.' },
      { prompt: 'How did Lot\'s sons-in-law take his warning?', answer: 'It seemed to them like a joke.' },
    ],
  },
  {
    slug: 'gen-more2-19-15',
    title: 'The messengers urge Lot to rise',
    aim: 'Read the opening of the rescue scene and notice the imperative קוּם.',
    practices: ['Say קוּם aloud and give its gloss.', 'Find the two people named with אֶת in the verse.'],
    passage: { reference: 'Genesis 19:15–17', href: '/word/read?book=Genesis&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'An urgent command', body: 'The messengers speak quickly. קוּם is a short command, rise. Hebrew commands often come first in a clause, before the object. Gesenius–Kautzsch–Cowley treats such forms as imperatives.' },
    ],
    steps: [
      {
        title: 'Hear the command',
        body: 'The word opens the speech of the messengers.',
        lines: [
          { form: 'קוּם', sound: 'koom', gloss: 'rise', href: '/lexicon/H6965' },
          { form: 'קַח', sound: 'kakh', gloss: 'take', href: '/lexicon/H3947' },
        ],
      },
      {
        title: 'Name those taken',
        body: 'The sign of the direct object marks the wife and the two daughters.',
        lines: [
          { form: 'אֶת אִשְׁתְּךָ', sound: 'et ish-te-kha', gloss: 'your wife' },
          { form: 'שְׁתֵּי בְנֹתֶיךָ', sound: 'she-tei ve-no-te-kha', gloss: 'two daughters' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does קוּם tell Lot to do?', answer: 'It tells him to rise.' },
      { prompt: 'Which word marks the wife as the direct object?', answer: 'The word אֶת before אִשְׁתְּךָ.' },
    ],
  },
  {
    slug: 'gen-more2-19-18',
    title: 'Lot pleads for the small city',
    aim: 'See how נָא softens a request and how אַל forbids.',
    practices: ['Read אַל נָא and say what each word adds.', 'Point to the city Lot calls small.'],
    passage: { reference: 'Genesis 19:18–22', href: '/word/read?book=Genesis&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'Please and do not', body: 'נָא adds urgency or politeness to a request. אַל is the negative used with commands and wishes. Together they shape a plea, not a statement. Davidson lists נָא among the particles of entreaty.' },
    ],
    steps: [
      {
        title: 'The plea opens',
        body: 'Lot addresses his hearers and asks for a hearing.',
        lines: [
          { form: 'אַל נָא', sound: 'al na', gloss: 'please, do not' },
          { form: 'אֲדֹנָי', sound: 'a-do-nai', gloss: 'Lord', href: '/lexicon/H136' },
        ],
      },
      {
        title: 'The small city',
        body: 'He describes the town and asks to escape there.',
        lines: [
          { form: 'הָעִיר הַזֹּאת', sound: 'ha-eer haz-zot', gloss: 'this city' },
          { form: 'מִצְעָר', sound: 'mits-ar', gloss: 'small', href: '/lexicon/H4705' },
          { form: 'אִמָּלְטָה', sound: 'im-mal-ta', gloss: 'let me escape', href: '/lexicon/H4422' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does נָא add to a request?', answer: 'It adds a tone of pleading or politeness.' },
      { prompt: 'Which word does Lot use to call the town small?', answer: 'מִצְעָר.' },
    ],
  },
  {
    slug: 'gen-more2-19-23',
    title: 'Fire on the cities of the plain',
    aim: 'Read the report of the overthrow and the fate of Lot\'s wife.',
    practices: ['Say the phrase for brimstone and fire.', 'Note what Lot\'s wife became.'],
    passage: { reference: 'Genesis 19:23–26', href: '/word/read?book=Genesis&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'A plain report', body: 'The narrative moves in short clauses. The subject comes first, then the verb, as in הַשֶּׁמֶשׁ יָצָא. Hebrew narrative often chains clauses with וַי plus a verb form; Harper describes this pattern in the narrative books.' },
    ],
    steps: [
      {
        title: 'The sun and the rain',
        body: 'The scene opens at sunrise and then the sky acts.',
        lines: [
          { form: 'הַשֶּׁמֶשׁ יָצָא', sound: 'hash-she-mesh ya-tsa', gloss: 'the sun had risen' },
          { form: 'הִמְטִיר', sound: 'him-teer', gloss: 'he rained', href: '/lexicon/H4305' },
        ],
      },
      {
        title: 'Brimstone and fire',
        body: 'The two nouns are joined as a pair.',
        lines: [
          { form: 'גָּפְרִית וָאֵשׁ', sound: 'gof-reet va-esh', gloss: 'brimstone and fire' },
          { form: 'מִן הַשָּׁמָיִם', sound: 'min hash-sha-ma-yim', gloss: 'from heaven' },
        ],
      },
      {
        title: 'Lot\'s wife looks back',
        body: 'She looks and becomes something else.',
        lines: [
          { form: 'וַתַּבֵּט', sound: 'vat-ta-bet', gloss: 'she looked', href: '/lexicon/H5027' },
          { form: 'נְצִיב מֶלַח', sound: 'ne-tseev me-lakh', gloss: 'a pillar of salt' },
        ],
      },
    ],
    checks: [
      { prompt: 'What did Lot\'s wife become when she looked back?', answer: 'She became a pillar of salt.' },
      { prompt: 'Where did the brimstone and fire come from?', answer: 'From the LORD, out of heaven.' },
    ],
  },
  {
    slug: 'gen-more2-19-27',
    title: 'Abraham looks toward the plain',
    aim: 'Read Abraham\'s early rising and his view of the smoke.',
    practices: ['Say the phrase for the smoke of the land.', 'Note the comparison with a kiln.'],
    passage: { reference: 'Genesis 19:27–29', href: '/word/read?book=Genesis&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'Looking and seeing', body: 'The verb וַיַּשְׁקֵף describes looking down or out over a wide view. It is followed by עַל with what is seen. The next verb, וַיַּרְא, reports what he saw.' },
    ],
    steps: [
      {
        title: 'Early at the place',
        body: 'Abraham rises and goes to where he had stood.',
        lines: [
          { form: 'וַיַּשְׁכֵּם אַבְרָהָם בַּבֹּקֶר', sound: 'vai-yash-kem av-ra-ham bab-bo-ker', gloss: 'Abraham went early in the morning' },
          { form: 'אֶל הַמָּקוֹם', sound: 'el ham-ma-kom', gloss: 'to the place' },
        ],
      },
      {
        title: 'Smoke like a kiln',
        body: 'He looks over the plain and sees smoke rising.',
        lines: [
          { form: 'וַיַּשְׁקֵף', sound: 'vai-yash-kef', gloss: 'he looked down', href: '/lexicon/H8259' },
          { form: 'קִיטֹר הָאָרֶץ', sound: 'kee-tor ha-a-rets', gloss: 'the smoke of the land' },
          { form: 'כְּקִיטֹר הַכִּבְשָׁן', sound: 'ke-kee-tor hak-kiv-shan', gloss: 'like the smoke of a kiln' },
        ],
      },
    ],
    checks: [
      { prompt: 'When did Abraham go to the place where he had stood?', answer: 'Early in the morning.' },
      { prompt: 'What did the smoke look like?', answer: 'Like the smoke of a kiln.' },
    ],
  },
  {
    slug: 'gen-more2-19-30',
    title: 'Two daughters with Lot in the cave',
    aim: 'Read the cave scene and notice the phrase וּשְׁתֵּי בְנֹתָיו, where the number \'two\' is joined to a plural noun.',
    practices: ['Say וּשְׁתֵּי בְנֹתָיו aloud until the join is smooth.', 'Find the word for \'cave\' in the verse.'],
    passage: { reference: 'Genesis 19:30–38', href: '/word/read?book=Genesis&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'Number before a noun', body: 'Hebrew puts the number before the noun it counts. With \'two\' the noun stays plural: וּשְׁתֵּי בְנֹתָיו is \'and his two daughters\'. The number agrees in gender with the noun, so \'two\' has a masculine and a feminine form.' },
    ],
    steps: [
      {
        title: 'Hear the phrase',
        body: 'The verse opens with Lot going up from Zoar and living in the hill country.',
        lines: [
          { form: 'וַיַּעַל', sound: 'va-ya-al', gloss: 'and he went up', href: '/lexicon/H5927' },
          { form: 'לוֹט', sound: 'lot', gloss: 'Lot', href: '/lexicon/H3876' },
          { form: 'מִצּוֹעַר', sound: 'mi-tso-ar', gloss: 'from Zoar', href: '/lexicon/H6820' },
        ],
      },
      {
        title: 'Count the daughters',
        body: 'The number comes first, then the plural noun with its ending.',
        lines: [
          { form: 'וּשְׁתֵּי', sound: 'oo-shtei', gloss: 'and two', href: '/lexicon/H8147' },
          { form: 'בְנֹתָיו', sound: 'be-no-tav', gloss: 'his daughters', href: '/lexicon/H1323' },
          { form: 'עִמּוֹ', sound: 'im-mo', gloss: 'with him', href: '/lexicon/H5973' },
        ],
      },
    ],
    checks: [
      { prompt: 'In וּשְׁתֵּי בְנֹתָיו, why is the noun plural?', answer: 'Because the number \'two\' is followed by a plural noun.' },
      { prompt: 'What does וּשְׁתֵּי mean?', answer: 'It means \'and two\'.' },
    ],
  },
  {
    slug: 'gen-more2-20-1',
    title: 'Abraham journeys to the Negeb',
    aim: 'Read the travel report and see how a place name is introduced with a prefixed preposition.',
    practices: ['Read the first clause aloud, pausing after אַבְרָהָם.', 'Point to the two place names between בֵּין and וּבֵין.'],
    passage: { reference: 'Genesis 20:1–5', href: '/word/read?book=Genesis&chapter=20' },
    status: 'ready',
    notes: [
      { title: 'Preposition on a name', body: 'A preposition can be written as a prefix on a name: מִשָּׁם is \'from there\' and בִּגְרָר is \'in Gerar\'. The same pattern appears with the article, as in בַּחֲלוֹם later in this chapter.' },
    ],
    steps: [
      {
        title: 'Set out',
        body: 'Abraham moves from his place and settles between two sites.',
        lines: [
          { form: 'וַיִּסַּע', sound: 'va-yis-sa', gloss: 'and he journeyed', href: '/lexicon/H5265' },
          { form: 'מִשָּׁם', sound: 'mi-sham', gloss: 'from there', href: '/lexicon/H8033' },
          { form: 'אַבְרָהָם', sound: 'av-ra-ham', gloss: 'Abraham', href: '/lexicon/H85' },
        ],
      },
      {
        title: 'Between two places',
        body: 'The word for \'between\' is repeated before each name.',
        lines: [
          { form: 'בֵּין', sound: 'ben', gloss: 'between', href: '/lexicon/H996' },
          { form: 'קָדֵשׁ', sound: 'ka-desh', gloss: 'Kadesh', href: '/lexicon/H6946' },
          { form: 'וּבֵין', sound: 'oo-ven', gloss: 'and between', href: '/lexicon/H996' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefix in בִּגְרָר do?', answer: 'It puts the preposition \'in\' on the place name Gerar.' },
      { prompt: 'Which word means \'from there\'?', answer: 'מִשָּׁם.' },
    ],
  },
  {
    slug: 'gen-more2-20-6',
    title: 'God warns Abimelech in a dream',
    aim: 'Read the warning and notice the infinitive with prefixed ל, which names the action that was prevented.',
    practices: ['Say לִנְגֹּעַ slowly, then in the clause.', 'Find the two words for \'also\' in the verse.'],
    passage: { reference: 'Genesis 20:6–8', href: '/word/read?book=Genesis&chapter=20' },
    status: 'ready',
    notes: [
      { title: 'Purpose after a verb', body: 'A verb form with prefixed ל can name the action in view: נְתַתִּיךָ לִנְגֹּעַ is \'I let you\' with \'to touch\' following. The ל marks the action that the main verb governs.' },
    ],
    steps: [
      {
        title: 'God speaks',
        body: 'The speech comes in a dream at night.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
          { form: 'אֵלָיו', sound: 'e-lav', gloss: 'to him', href: '/lexicon/H413' },
          { form: 'הָאֱלֹהִים', sound: 'ha-e-lo-heem', gloss: 'God', href: '/lexicon/H430' },
        ],
      },
      {
        title: 'The prevented act',
        body: 'The last clause names what God did not allow.',
        lines: [
          { form: 'לֹא', sound: 'lo', gloss: 'not', href: '/lexicon/H3808' },
          { form: 'נְתַתִּיךָ', sound: 'ne-ta-tee-kha', gloss: 'I allowed you', href: '/lexicon/H5414' },
          { form: 'לִנְגֹּעַ', sound: 'li-go-a', gloss: 'to touch', href: '/lexicon/H5060' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ל on לִנְגֹּעַ mark?', answer: 'It marks the action that the main verb governs, here \'to touch\'.' },
      { prompt: 'Where does the speech take place?', answer: 'In a dream, as בַּחֲלֹם says.' },
    ],
  },
  {
    slug: 'gen-more2-20-9',
    title: 'Abimelech questions Abraham',
    aim: 'Read the rebuke and notice the question word מֶה at the head of a clause.',
    practices: ['Read מֶה עָשִׂיתָ as one unit.', 'Find the second question word וּמֶה.'],
    passage: { reference: 'Genesis 20:9–11', href: '/word/read?book=Genesis&chapter=20' },
    status: 'ready',
    notes: [
      { title: 'Asking what', body: 'The word מֶה asks \'what?\' and stands first in its clause. It can carry the conjunction ו, giving וּמֶה, \'and what?\'. The verb that follows supplies the action asked about.' },
    ],
    steps: [
      {
        title: 'The summons',
        body: 'Abimelech calls Abraham and speaks.',
        lines: [
          { form: 'וַיִּקְרָא', sound: 'va-yik-ra', gloss: 'and he called', href: '/lexicon/H7121' },
          { form: 'אֲבִימֶלֶךְ', sound: 'a-vee-me-lekh', gloss: 'Abimelech', href: '/lexicon/H40' },
          { form: 'לְאַבְרָהָם', sound: 'le-av-ra-ham', gloss: 'to Abraham', href: '/lexicon/H85' },
        ],
      },
      {
        title: 'Two questions',
        body: 'Each question opens with the question word.',
        lines: [
          { form: 'מֶה', sound: 'me', gloss: 'what?', href: '/lexicon/H4100' },
          { form: 'עָשִׂיתָ', sound: 'a-see-ta', gloss: 'have you done', href: '/lexicon/H6213' },
          { form: 'וּמֶה', sound: 'oo-me', gloss: 'and what?', href: '/lexicon/H4100' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does מֶה ask?', answer: 'It asks \'what?\' and stands first in its clause.' },
      { prompt: 'What is the difference between מֶה and וּמֶה?', answer: 'וּמֶה adds the conjunction \'and\' to the question word.' },
    ],
  },
  {
    slug: 'gen-more2-20-12',
    title: 'Saying a sister and a daughter of the same father',
    aim: 'Read a short clause that names a family relationship with a possessive ending.',
    practices: ['Find the word for sister with the ending that means my.', 'Say the phrase for daughter of my father aloud.'],
    passage: { reference: 'Genesis 20:12–18', href: '/word/read?book=Genesis&chapter=20' },
    status: 'ready',
    notes: [
      { title: 'Possessive endings on nouns', body: 'Hebrew can attach a short ending to a noun to show the owner. The ending י after the noun means my. So the noun for sister carries my, and the noun for father carries my. The same ending appears on the noun for mother. Read each form as one word.' },
    ],
    steps: [
      {
        title: 'Hear the ending for my',
        body: 'Each of these nouns ends with the sound ee, which marks a first person owner.',
        lines: [
          { form: 'אֲחֹתִי', sound: 'o-kho-tee', gloss: 'my sister', href: '/lexicon/H269' },
          { form: 'אָבִי', sound: 'a-vee', gloss: 'my father', href: '/lexicon/H1' },
          { form: 'אִמִּי', sound: 'im-mee', gloss: 'my mother', href: '/lexicon/H517' },
        ],
      },
      {
        title: 'Read the clause',
        body: 'The clause joins two family phrases with a word of limitation.',
        lines: [
          { form: 'אֲחֹתִי בַת אָבִי', sound: 'a-kho-tee vat a-vee', gloss: 'my sister, daughter of my father', note: 'The word for daughter is joined to the next noun.' },
          { form: 'אַךְ לֹא בַת אִמִּי', sound: 'akh lo vat im-mee', gloss: 'only not daughter of my mother' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending י on אֲחֹתִי show?', answer: 'It shows that the sister belongs to the speaker, so the form means my sister.' },
      { prompt: 'How is the phrase בַת אָבִי built?', answer: 'It joins the noun for daughter to the noun for father with the ending for my.' },
    ],
  },
]
