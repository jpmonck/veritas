import type { CourseLesson } from './types'

export const hebrewGenesisMore4Lessons: CourseLesson[] = [
  {
    slug: 'gen-more4-26-1',
    title: 'The famine that was first',
    aim: 'Read a narrative opening and notice the word order of a simple clause.',
    practices: ['Read Genesis 26:1 aloud, pausing at each clause.', 'Find the two words for famine in the verse.'],
    passage: { reference: 'Genesis 26:1–6', href: '/word/read?book=Genesis&chapter=26' },
    status: 'ready',
    notes: [
      { title: 'A clause begins with the verb', body: 'Hebrew narrative often opens a clause with a verb, and the subject follows. In וַיְהִי רָעָב בָּאָרֶץ the verb comes first, then the subject, then a phrase of place. Read the line in that order and the sense falls into place.' },
    ],
    steps: [
      {
        title: 'Verb, then subject',
        body: 'The first word is a verb of being, and the next word names what came to be.',
        lines: [
          { form: 'וַיְהִי', sound: 'vay-hee', gloss: 'and there was', href: '/lexicon/H1961' },
          { form: 'רָעָב', sound: 'ra-av', gloss: 'famine', href: '/lexicon/H7458' },
        ],
      },
      {
        title: 'A phrase of place',
        body: 'The preposition on the front of the next word means in or on, and the noun means land.',
        lines: [
          { form: 'בָּאָרֶץ', sound: 'ba-a-rets', gloss: 'in the land', href: '/lexicon/H776' },
        ],
      },
    ],
    checks: [
      { prompt: 'In וַיְהִי רָעָב, which word is the subject?', answer: 'רָעָב, the famine, follows the verb and is the subject.' },
      { prompt: 'What does the prefixed ב on בָּאָרֶץ do?', answer: 'It marks the noun as a phrase of place, in the land.' },
    ],
  },
  {
    slug: 'gen-more4-26-7',
    title: 'Asking about a wife',
    aim: 'See how a question is asked and answered in narrative.',
    practices: ['Read Genesis 26:7 and mark the words spoken by the men of the place.', 'Compare the two statements about the woman.'],
    passage: { reference: 'Genesis 26:7–11', href: '/word/read?book=Genesis&chapter=26' },
    status: 'ready',
    notes: [
      { title: 'A question with no question word', body: 'A yes-or-no question in Hebrew can be asked by the words alone, with no special particle. Here the men simply ask about the woman, and the answer follows at once. Gesenius–Kautzsch–Cowley treats this kind of plain question under its section on interrogation.' },
    ],
    steps: [
      {
        title: 'The men ask',
        body: 'The verb of asking comes first, then those who ask, then the person asked about.',
        lines: [
          { form: 'וַיִּשְׁאֲלוּ', sound: 'va-yish-a-loo', gloss: 'and they asked', href: '/lexicon/H7592' },
          { form: 'אַנְשֵׁי', sound: 'an-shay', gloss: 'the men of', href: '/lexicon/H376' },
          { form: 'הַמָּקוֹם', sound: 'ha-ma-kom', gloss: 'the place', href: '/lexicon/H4725' },
        ],
      },
      {
        title: 'The answer',
        body: 'The reply names her as his sister, and the pronoun closes the sentence.',
        lines: [
          { form: 'אֲחֹתִי', sound: 'a-kho-tee', gloss: 'my sister', href: '/lexicon/H269' },
          { form: 'הִוא', sound: 'hi', gloss: 'she', href: '/lexicon/H1931' },
        ],
      },
    ],
    checks: [
      { prompt: 'Does the question in this verse use a question word?', answer: 'No, it is a plain yes-or-no question formed by the words alone.' },
      { prompt: 'What does אֲחֹתִי mean in Isaac\'s reply?', answer: 'It means my sister, the answer he gave about Rebekah.' },
    ],
  },
  {
    slug: 'gen-more4-26-12',
    title: 'Sowing and a hundredfold',
    aim: 'Read a sequence of wayyiqtol verbs and a number with its noun.',
    practices: ['Read Genesis 26:12 and count the verbs that begin with וַ.', 'Say the number and its noun together.'],
    passage: { reference: 'Genesis 26:12–17', href: '/word/read?book=Genesis&chapter=26' },
    status: 'ready',
    notes: [
      { title: 'Verbs joined by וַ', body: 'A chain of past events is carried by verbs that each begin with וַ and a doubled letter. Each one moves the story forward one step: he sowed, he found, he blessed. Read them in order and the sequence is clear.' },
    ],
    steps: [
      {
        title: 'Three steps in a row',
        body: 'Each verb opens with the same prefix and tells what happened next.',
        lines: [
          { form: 'וַיִּזְרַע', sound: 'va-yiz-ra', gloss: 'and he sowed', href: '/lexicon/H2232' },
          { form: 'וַיִּמְצָא', sound: 'va-yim-tsa', gloss: 'and he found', href: '/lexicon/H4672' },
          { form: 'וַיְבָרֲכֵהוּ', sound: 'vay-va-ra-khe-hoo', gloss: 'and he blessed him', href: '/lexicon/H1288' },
        ],
      },
      {
        title: 'A number and its noun',
        body: 'The number comes before the noun it counts.',
        lines: [
          { form: 'מֵאָה', sound: 'may-a', gloss: 'a hundred', href: '/lexicon/H3967' },
          { form: 'שְׁעָרִים', sound: 'she-a-reem', gloss: 'measures', href: '/lexicon/H8180' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the verbs beginning with וַיִּ and וַיְ have in common?', answer: 'Each carries the story forward to the next past event.' },
      { prompt: 'Which word comes first, the number or the noun?', answer: 'The number מֵאָה comes before the noun שְׁעָרִים.' },
    ],
  },
  {
    slug: 'gen-more4-26-18',
    title: 'Wells dug again',
    aim: 'Notice a relative clause with אֲשֶׁר and a noun with a suffix.',
    practices: ['Read Genesis 26:18 and find the word אֲשֶׁר twice.', 'Point to the suffix on אָבִיו.'],
    passage: { reference: 'Genesis 26:18–22', href: '/word/read?book=Genesis&chapter=26' },
    status: 'ready',
    notes: [
      { title: 'The relative word אֲשֶׁר', body: 'The word אֲשֶׁר links a noun to a clause that describes it. Here it ties the wells to the clause about digging in the days of Abraham. The same word appears again later in the verse, tying the names to what his father had called them.' },
    ],
    steps: [
      {
        title: 'Wells and the clause about them',
        body: 'The noun comes first, then אֲשֶׁר, then the clause that tells about the wells.',
        lines: [
          { form: 'בְּאֵרֹת', sound: 'be-ay-rot', gloss: 'wells', href: '/lexicon/H875' },
          { form: 'הַמַּיִם', sound: 'ha-ma-yim', gloss: 'of water', href: '/lexicon/H4325' },
          { form: 'אֲשֶׁר', sound: 'a-sher', gloss: 'which', href: '/lexicon/H834' },
        ],
      },
      {
        title: 'A noun with his',
        body: 'The ending on the noun means his, so the word means his father.',
        lines: [
          { form: 'אָבִיו', sound: 'a-vee', gloss: 'his father', href: '/lexicon/H1' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֲשֶׁר do in this verse?', answer: 'It joins the wells to the clause that describes them.' },
      { prompt: 'What does the ending on אָבִיו show?', answer: 'It shows the possessor, so the word means his father.' },
    ],
  },
  {
    slug: 'gen-more4-26-23',
    title: 'Going up to Beersheba',
    aim: 'Read a short narrative clause and notice how a place name is built from two words.',
    practices: ['Say the phrase וַיַּעַל מִשָּׁם aloud twice.', 'Point to the two parts of בְּאֵר שָׁבַע and say each part.'],
    passage: { reference: 'Genesis 26:23–25', href: '/word/read?book=Genesis&chapter=26' },
    status: 'ready',
    notes: [
      { title: 'A place name in two parts', body: 'בְּאֵר שָׁבַע is written as two words. The first means a well; the second is the name that follows it. Read the pair as one place name, Beersheba.' },
    ],
    steps: [
      {
        title: 'The opening clause',
        body: 'The verse begins with a wayyiqtol form and a word for there. Read the clause as a unit.',
        lines: [
          { form: 'וַיַּעַל', sound: 'vay-ya-al', gloss: 'and he went up', href: '/lexicon/H5927' },
          { form: 'מִשָּׁם', sound: 'mish-sham', gloss: 'from there', href: '/lexicon/H8033' },
        ],
      },
      {
        title: 'The place name',
        body: 'The place name is two written words. Say them together as one name.',
        lines: [
          { form: 'בְּאֵר', sound: 'be-er', gloss: 'Beersheba', href: '/lexicon/H884' },
          { form: 'שָׁבַע', sound: 'sha-va', gloss: 'Beersheba', href: '/lexicon/H884' },
        ],
      },
    ],
    checks: [
      { prompt: 'How many written words make up the place name in this verse?', answer: 'Two, בְּאֵר and שָׁבַע, read together as Beersheba.' },
      { prompt: 'What does מִשָּׁם mean here?', answer: 'From there.' },
    ],
  },
  {
    slug: 'gen-more4-26-26',
    title: 'Why have you come to me',
    aim: 'Recognize a question word and a plural verb form in direct speech.',
    practices: ['Read the question clause aloud and pause at the question word.', 'Find the plural verb and say who is speaking to whom.'],
    passage: { reference: 'Genesis 26:26–31', href: '/word/read?book=Genesis&chapter=26' },
    status: 'ready',
    notes: [
      { title: 'Asking why', body: 'מַדּוּעַ opens the question. The verb that follows is plural, matching the group addressed. Read the clause as one question.' },
    ],
    steps: [
      {
        title: 'The speaker and the question',
        body: 'Isaac speaks to the visitors. The question word comes first.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
          { form: 'יִצְחָק', sound: 'yits-khak', gloss: 'Isaac', href: '/lexicon/H3327' },
          { form: 'מַדּוּעַ', sound: 'mad-du-a', gloss: 'why?', href: '/lexicon/H4069' },
        ],
      },
      {
        title: 'The plural verb',
        body: 'The verb ends in a plural ending, so it fits more than one addressee.',
        lines: [
          { form: 'בָּאתֶם', sound: 'ba-tem', gloss: 'you came', href: '/lexicon/H935' },
          { form: 'אֵלָי', sound: 'e-lai', gloss: 'to me', href: '/lexicon/H413' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word marks the clause as a question?', answer: 'מַדּוּעַ, meaning why.' },
      { prompt: 'Is בָּאתֶם singular or plural?', answer: 'Plural, addressed to more than one person.' },
    ],
  },
  {
    slug: 'gen-more4-26-32',
    title: 'We have found water',
    aim: 'Notice a first person plural verb ending in a report.',
    practices: ['Say מָצָאנוּ aloud and listen for the ending.', 'Read the report clause as the servants would say it.'],
    passage: { reference: 'Genesis 26:32–35', href: '/word/read?book=Genesis&chapter=26' },
    status: 'ready',
    notes: [
      { title: 'We did it', body: 'The verb מָצָאנוּ ends in a form that marks we as the subject. The servants report what they found. Read the ending as we.' },
    ],
    steps: [
      {
        title: 'The servants come',
        body: 'The subject is named after the verb. Read the two together.',
        lines: [
          { form: 'וַיָּבֹאוּ', sound: 'va-ya-vo-oo', gloss: 'and they came', href: '/lexicon/H935' },
          { form: 'עַבְדֵי', sound: 'av-de', gloss: 'servants of', href: '/lexicon/H5650' },
          { form: 'יִצְחָק', sound: 'yits-khak', gloss: 'Isaac', href: '/lexicon/H3327' },
        ],
      },
      {
        title: 'The report',
        body: 'The verb carries the subject we. The object follows.',
        lines: [
          { form: 'מָצָאנוּ', sound: 'ma-tsa-noo', gloss: 'we have found', href: '/lexicon/H4672' },
          { form: 'מָיִם', sound: 'ma-yim', gloss: 'water', href: '/lexicon/H4325' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is the subject of מָצָאנוּ?', answer: 'We, the servants who dug the well.' },
      { prompt: 'What did they find?', answer: 'Water, מָיִם.' },
    ],
  },
  {
    slug: 'gen-more4-27-1',
    title: 'Isaac calls Esau',
    aim: 'Read a chain of wayyiqtol clauses and notice the word for behold.',
    practices: ['Read the verse aloud and pause at each wayyiqtol.', 'Say הִנֵּנִי as an answer to a call.'],
    passage: { reference: 'Genesis 27:1–4', href: '/word/read?book=Genesis&chapter=27' },
    status: 'ready',
    notes: [
      { title: 'A chain of events', body: 'Several verbs in a row begin with וַי or וַת. Each one carries the story forward one step. Read them in order as a sequence.' },
    ],
    steps: [
      {
        title: 'The setting',
        body: 'The first clauses give the situation before the speech.',
        lines: [
          { form: 'וַיְהִי', sound: 'vay-hee', gloss: 'and it happened', href: '/lexicon/H1961' },
          { form: 'כִּי', sound: 'kee', gloss: 'when', href: '/lexicon/H3588' },
          { form: 'זָקֵן', sound: 'za-ken', gloss: 'he was old', href: '/lexicon/H2204' },
        ],
      },
      {
        title: 'The call and the answer',
        body: 'Isaac calls his son, and the son answers with one word.',
        lines: [
          { form: 'וַיִּקְרָא', sound: 'va-yik-ra', gloss: 'and he called', href: '/lexicon/H7121' },
          { form: 'בְּנִי', sound: 'be-nee', gloss: 'my son', href: '/lexicon/H1121' },
          { form: 'הִנֵּנִי', sound: 'hin-ne-nee', gloss: 'here I am', href: '/lexicon/H2009' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הִנֵּנִי mean when a person answers a call?', answer: 'Here I am, ready to listen.' },
      { prompt: 'How do the verbs beginning with וַי and וַת move the story?', answer: 'Each one adds the next event in order.' },
    ],
  },
  {
    slug: 'gen-more4-27-5',
    title: 'Rebekah was listening as Isaac spoke',
    aim: 'Read a participle that describes what someone was doing at the time.',
    practices: ['Say the first two words aloud and name the person and the action.', 'Find the word for wild game in the verse.'],
    passage: { reference: 'Genesis 27:5–10', href: '/word/read?book=Genesis&chapter=27' },
    status: 'ready',
    notes: [
      { title: 'A word for ongoing action', body: 'The form שֹׁמַעַת means hearing or listening. It names Rebekah together with an action in progress, so the clause reads as Rebekah was listening. Hebrew uses this shape for action that is open or repeated rather than finished. Gesenius–Kautzsch–Cowley treats such forms under the participle.' },
    ],
    steps: [
      {
        title: 'Hear the opening clause',
        body: 'The subject comes first, then the action word. Read the two together as one picture.',
        lines: [
          { form: 'וְרִבְקָה', sound: 've-riv-kah', gloss: 'and Rebekah', href: '/lexicon/H7259' },
          { form: 'שֹׁמַעַת', sound: 'sho-ma-at', gloss: 'was listening', href: '/lexicon/H8085' },
        ],
      },
      {
        title: 'The action that was heard',
        body: 'The next phrase names what she heard: Isaac speaking to Esau.',
        lines: [
          { form: 'בְּדַבֵּר', sound: 'be-da-ber', gloss: 'as he spoke', href: '/lexicon/H1696' },
          { form: 'יִצְחָק', sound: 'yits-khahk', gloss: 'Isaac', href: '/lexicon/H3327' },
          { form: 'אֶל', sound: 'el', gloss: 'to', href: '/lexicon/H413' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the form שֹׁמַעַת tell you about Rebekah?', answer: 'It presents her as hearing or listening while the speaking went on.' },
      { prompt: 'Who was speaking in the clause Rebekah heard?', answer: 'Isaac was speaking to Esau.' },
    ],
  },
  {
    slug: 'gen-more4-27-11',
    title: 'Jacob describes himself to his mother',
    aim: 'Read two noun clauses that describe a person with a noun.',
    practices: ['Say the two descriptions of Esau and Jacob aloud.', 'Point out the word for smooth.'],
    passage: { reference: 'Genesis 27:11–17', href: '/word/read?book=Genesis&chapter=27' },
    status: 'ready',
    notes: [
      { title: 'Describing with a noun', body: 'Hebrew can describe a person by putting a noun and a describing word side by side with no verb between them. אִישׁ שָׂעִר means a hairy man, and אִישׁ חָלָק means a smooth man. The reader supplies the word is. Davidson notes this verbless way of describing.' },
    ],
    steps: [
      {
        title: 'Esau described',
        body: 'Jacob names his brother and then gives two words that describe him.',
        lines: [
          { form: 'עֵשָׂו', sound: 'ay-sahv', gloss: 'Esau', href: '/lexicon/H6215' },
          { form: 'אָחִי', sound: 'a-khee', gloss: 'my brother', href: '/lexicon/H251' },
          { form: 'אִישׁ', sound: 'eesh', gloss: 'a man', href: '/lexicon/H376' },
        ],
      },
      {
        title: 'Jacob described',
        body: 'The same pattern follows for Jacob, with a different describing word.',
        lines: [
          { form: 'וְאָנֹכִי', sound: 've-a-no-khee', gloss: 'but I', href: '/lexicon/H595' },
          { form: 'חָלָק', sound: 'kha-lak', gloss: 'smooth', href: '/lexicon/H2509' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does the verse say what kind of man Esau is?', answer: 'It sets אִישׁ next to שָׂעִר, a man hairy, with no verb between them.' },
      { prompt: 'Which word describes Jacob in the second clause?', answer: 'חָלָק, smooth.' },
    ],
  },
  {
    slug: 'gen-more4-27-18',
    title: 'Isaac asks who is standing before him',
    aim: 'Read a question formed with an interrogative word and a pronoun.',
    practices: ['Say the question aloud twice.', 'Name the two words that open the question.'],
    passage: { reference: 'Genesis 27:18–23', href: '/word/read?book=Genesis&chapter=27' },
    status: 'ready',
    notes: [
      { title: 'Asking who', body: 'The question begins with מִי, who, and then the pronoun אַתָּה, you. Hebrew often puts the question word first and lets the rest of the clause follow. The speaker asks, Who are you, my son? Harper lists מִי among the words used to open a question.' },
    ],
    steps: [
      {
        title: 'The son arrives',
        body: 'Jacob comes to his father and speaks first.',
        lines: [
          { form: 'וַיָּבֹא', sound: 'va-ya-vo', gloss: 'and he came', href: '/lexicon/H935' },
          { form: 'אֶל', sound: 'el', gloss: 'to', href: '/lexicon/H413' },
          { form: 'אָבִיו', sound: 'a-veev', gloss: 'his father', href: '/lexicon/H1' },
        ],
      },
      {
        title: 'The father answers with a question',
        body: 'Isaac responds, then asks who is there.',
        lines: [
          { form: 'הִנֶּנִּי', sound: 'hin-ne-nee', gloss: 'here I am', href: '/lexicon/H2009' },
          { form: 'מִי', sound: 'mee', gloss: 'who?', href: '/lexicon/H4310' },
          { form: 'אַתָּה', sound: 'at-tah', gloss: 'are you', href: '/lexicon/H859' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word opens Isaac\'s question?', answer: 'מִי, the question word who.' },
      { prompt: 'What does Isaac call Jacob at the end of the question?', answer: 'He calls him בְּנִי, my son.' },
    ],
  },
  {
    slug: 'gen-more4-27-24',
    title: 'A short answer with a pronoun',
    aim: 'Read a one-word answer built on a pronoun.',
    practices: ['Say the question and the answer aloud in turn.', 'Name the pronoun that answers the question.'],
    passage: { reference: 'Genesis 27:24–29', href: '/word/read?book=Genesis&chapter=27' },
    status: 'ready',
    notes: [
      { title: 'Answering with a pronoun', body: 'After the question אַתָּה זֶה בְּנִי עֵשָׂו, the answer is a single word, אָנִי, I. Hebrew can answer a question with a pronoun alone, and the reader supplies the rest of the thought. BDB lists אָנִי as the pronoun of the first person.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'Isaac puts the name first and asks whether the man before him is Esau.',
        lines: [
          { form: 'אַתָּה', sound: 'at-tah', gloss: 'are you', href: '/lexicon/H859' },
          { form: 'זֶה', sound: 'zeh', gloss: 'this', href: '/lexicon/H2088' },
          { form: 'בְּנִי', sound: 'be-nee', gloss: 'my son', href: '/lexicon/H1121' },
        ],
      },
      {
        title: 'The answer',
        body: 'One word closes the exchange.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
          { form: 'אָנִי', sound: 'a-nee', gloss: 'I am', href: '/lexicon/H589' },
        ],
      },
    ],
    checks: [
      { prompt: 'How long is Jacob\'s answer to Isaac\'s question?', answer: 'It is one word, אָנִי.' },
      { prompt: 'What does the pronoun אָנִי mean here?', answer: 'It means I, answering that he is the one asked about.' },
    ],
  },
  {
    slug: 'gen-more4-27-30',
    title: 'An infinitive absolute strengthens a verb',
    aim: 'Read a verb doubled by its infinitive absolute and hear the emphasis.',
    practices: ['Say the doubled pair aloud and mark where the stress falls.', 'Find the second verb in the same verse that is not doubled.'],
    passage: { reference: 'Genesis 27:30–33', href: '/word/read?book=Genesis&chapter=27' },
    status: 'ready',
    notes: [
      { title: 'A verb said twice', body: 'Hebrew can place an infinitive absolute right before a finite verb of the same root. The pair reads as one strong statement. Here the coming out of Jacob is stated twice, so the leaving is emphatic. Gesenius–Kautzsch–Cowley treats this doubling under the infinitive absolute.' },
    ],
    steps: [
      {
        title: 'Hear the pair',
        body: 'The two forms share one root and one meaning. Read them as a single emphatic action.',
        lines: [
          { form: 'יָצֹא', sound: 'ya-tso', gloss: 'to come out: come', note: 'infinitive absolute', href: '/lexicon/H3318' },
          { form: 'יָצָא', sound: 'ya-tsa', gloss: 'to come out: come', note: 'finite verb, same root', href: '/lexicon/H3318' },
        ],
      },
      {
        title: 'The clause around it',
        body: 'The emphasis sits inside a narrative clause that names who went out and from whom.',
        lines: [
          { form: 'יַעֲקֹב', sound: 'ya-a-kov', gloss: 'Jacob', href: '/lexicon/H3290' },
          { form: 'מֵאֵת פְּנֵי', sound: 'pe-nay', gloss: 'from the presence of' },
          { form: 'אָבִיו', sound: 'a-veev', gloss: 'his father', href: '/lexicon/H1' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the verb of going out written twice?', answer: 'The infinitive absolute before the finite verb makes the action emphatic.' },
      { prompt: 'Do the two forms have different roots?', answer: 'No, both come from the same root and carry the same gloss.' },
    ],
  },
  {
    slug: 'gen-more4-27-34',
    title: 'A clause opened with a prefixed preposition',
    aim: 'Read a temporal clause that begins with a prefixed preposition plus an infinitive.',
    practices: ['Point to the prefixed letter and name what it adds.', 'Read the main clause that follows the opening clause.'],
    passage: { reference: 'Genesis 27:34–40', href: '/word/read?book=Genesis&chapter=27' },
    status: 'ready',
    notes: [
      { title: 'When he heard', body: 'A prefixed preposition can stand before an infinitive construct to open a time clause. The prefixed kaf here gives the sense of when. The main action follows in the next clause. Davidson describes this use of the preposition with the infinitive.' },
    ],
    steps: [
      {
        title: 'The opening clause',
        body: 'The prefixed letter joins to the infinitive, and the object of the hearing comes after it.',
        lines: [
          { form: 'כִּשְׁמֹעַ', sound: 'kish-mo-a', gloss: 'when he heard', note: 'prefixed kaf plus infinitive construct', href: '/lexicon/H8085' },
          { form: 'עֵשָׂו', sound: 'e-sav', gloss: 'Esau', href: '/lexicon/H6215' },
          { form: 'דִּבְרֵי', sound: 'div-ray', gloss: 'the words of', href: '/lexicon/H1697' },
        ],
      },
      {
        title: 'The main clause',
        body: 'After the time clause, the narrative reports the cry and its size.',
        lines: [
          { form: 'וַיִּצְעַק', sound: 'vai-yits-ak', gloss: 'and he cried out', href: '/lexicon/H6817' },
          { form: 'צְעָקָה', sound: 'tse-a-ka', gloss: 'a cry', href: '/lexicon/H6818' },
          { form: 'גְּדֹלָה', sound: 'ge-do-la', gloss: 'great', href: '/lexicon/H1419' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefixed kaf add to the infinitive?', answer: 'It gives the clause a time sense, when he heard.' },
      { prompt: 'Where does the main action of the sentence appear?', answer: 'In the clause after the opening time clause, with the verb for crying out.' },
    ],
  },
  {
    slug: 'gen-more4-27-41',
    title: 'A wish expressed with a verb form',
    aim: 'Recognise a first person verb form that states what the speaker intends to do.',
    practices: ['Read the form and note the ending that marks the speaker.', 'Compare it with the ordinary narrative verb nearby.'],
    passage: { reference: 'Genesis 27:41–46', href: '/word/read?book=Genesis&chapter=27' },
    status: 'ready',
    notes: [
      { title: 'Let me kill', body: 'A verb with the cohortative ending expresses the speaker\'s own resolve or wish. Here Esau speaks in his heart about what he will do. The form is first person, so the speaker is the one who acts. Harper lists the cohortative among the volitional forms.' },
    ],
    steps: [
      {
        title: 'The resolve',
        body: 'The speaker names himself in the verb and states his intention.',
        lines: [
          { form: 'וְאַהַרְגָה', sound: 've-a-har-ga', gloss: 'and let me kill', note: 'first person with cohortative ending', href: '/lexicon/H2026' },
          { form: 'אֶת יַעֲקֹב', sound: 'et ya-a-kov', gloss: 'Jacob' },
        ],
      },
      {
        title: 'The setting',
        body: 'The words are spoken inwardly, and the reason is given just before.',
        lines: [
          { form: 'בְּלִבּוֹ', sound: 'be-li-bo', gloss: 'in his heart', href: '/lexicon/H3820' },
          { form: 'עַל הַבְּרָכָה', sound: 'al ha-bre-kha', gloss: 'because of the blessing' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is the subject of the form with the cohortative ending?', answer: 'The speaker himself, Esau, who resolves to act.' },
      { prompt: 'Is the statement spoken aloud to another person?', answer: 'No, it is said in his heart.' },
    ],
  },
  {
    slug: 'gen-more4-28-1',
    title: 'A command in the second person',
    aim: 'Read a negative command and identify the verb form that carries it.',
    practices: ['Find the negative word and the verb it governs.', 'Say the command aloud and note who is addressed.'],
    passage: { reference: 'Genesis 28:1–5', href: '/word/read?book=Genesis&chapter=28' },
    status: 'ready',
    notes: [
      { title: 'Do not take', body: 'A negative word before an imperfect verb gives a prohibition. The verb here is second person masculine singular, so Isaac addresses Jacob directly. The object of the forbidden action follows the verb. BDB is a reliable check on the verb\'s range of meaning.' },
    ],
    steps: [
      {
        title: 'The prohibition',
        body: 'The negative stands first, then the verb, then what must not be taken.',
        lines: [
          { form: 'לֹא', sound: 'lo', gloss: 'not', href: '/lexicon/H3808' },
          { form: 'תִקַּח', sound: 'tik-kakh', gloss: 'you shall take', note: 'second person imperfect under a negative', href: '/lexicon/H3947' },
          { form: 'אִשָּׁה', sound: 'i-sha', gloss: 'a wife', href: '/lexicon/H802' },
        ],
      },
      {
        title: 'The source named',
        body: 'A prefixed preposition marks where such a wife must not come from.',
        lines: [
          { form: 'מִבְּנוֹת', sound: 'mib-note', gloss: 'from the daughters of', href: '/lexicon/H1323' },
          { form: 'כְּנָעַן', sound: 'ke-na-an', gloss: 'Canaan', href: '/lexicon/H3667' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of sentence does the negative plus imperfect verb make?', answer: 'A prohibition, telling the hearer not to do something.' },
      { prompt: 'Who is being addressed by the verb?', answer: 'Jacob, since the verb is second person masculine singular.' },
    ],
  },
  {
    slug: 'gen-more4-28-6',
    title: 'Esau sees the blessing and the sending',
    aim: 'Read a report of what Esau saw, and notice the object marker before a name.',
    practices: ['Find the object marker before a personal name.', 'Read the negative command with לֹא.'],
    passage: { reference: 'Genesis 28:6–9', href: '/word/read?book=Genesis&chapter=28' },
    status: 'ready',
    notes: [
      { title: 'The object marker', body: 'Hebrew marks a definite direct object with אֶת. It is not translated. In וַיַּרְא עֵשָׂו כִּי בֵרַךְ יִצְחָק אֶת יַעֲקֹב the marker stands before the name יַעֲקֹב, so the reader knows Jacob is the one blessed, not the one blessing.' },
    ],
    steps: [
      {
        title: 'See the marker',
        body: 'The verb comes first, then the subject, then the marked object.',
        lines: [
          { form: 'וַיַּרְא', sound: 'vai-yar', gloss: 'and he saw', href: '/lexicon/H7200' },
          { form: 'אֶת יַעֲקֹב', sound: 'et ya-a-kov', gloss: 'Jacob [as object]', note: 'אֶת marks the direct object and is not translated.' },
        ],
      },
      {
        title: 'A command with לֹא',
        body: 'לֹא before an imperfect verb gives a plain prohibition.',
        lines: [
          { form: 'לֹא תִקַּח', sound: 'lo tik-kakh', gloss: 'you shall not take' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֶת do before יַעֲקֹב?', answer: 'It marks Jacob as the definite direct object of the verb.' },
      { prompt: 'How is לֹא with an imperfect verb read here?', answer: 'As a simple prohibition, you shall not take.' },
    ],
  },
  {
    slug: 'gen-more4-28-10',
    title: 'Jacob leaves Beersheba',
    aim: 'Read the opening of Jacob\'s journey and the place where he stops for the night.',
    practices: ['Read the place name Beersheba in two words.', 'Notice the verb of setting and the verb of lying down in sequence.'],
    passage: { reference: 'Genesis 28:10–15', href: '/word/read?book=Genesis&chapter=28' },
    status: 'ready',
    notes: [
      { title: 'Waw with the prefix form', body: 'A short narrative often chains verbs with וַי plus a prefix form. Each such verb carries the story forward: וַיֵּצֵא, וַיֵּלֶךְ, וַיִּפְגַּע, וַיָּלֶן. Read them as a series of past events, one after another.' },
    ],
    steps: [
      {
        title: 'The journey out',
        body: 'The subject follows the first verb.',
        lines: [
          { form: 'וַיֵּצֵא יַעֲקֹב', sound: 'vai-ye-tse ya-a-kov', gloss: 'and Jacob went out' },
          { form: 'מִבְּאֵר שָׁבַע', sound: 'mib-be-er sha-va', gloss: 'from Beersheba' },
        ],
      },
      {
        title: 'At the place',
        body: 'The place is named, then the night\'s actions follow.',
        lines: [
          { form: 'וַיִּפְגַּע בַּמָּקוֹם', sound: 'vai-yif-ga ba-ma-kom', gloss: 'and he came to a certain place' },
          { form: 'וַיָּלֶן שָׁם', sound: 'vai-ya-len sham', gloss: 'and stayed there' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the chain of וַי verbs do in this verse?', answer: 'It carries the narrative forward in a series of past events.' },
      { prompt: 'Where does Jacob stop?', answer: 'He comes to a certain place and stays there for the night.' },
    ],
  },
  {
    slug: 'gen-more4-28-16',
    title: 'Jacob wakes and names the place',
    aim: 'Read Jacob\'s waking words and the name he gives the place.',
    practices: ['Read the clause with יֵשׁ and the place phrase.', 'Notice the name Bethel built from two words.'],
    passage: { reference: 'Genesis 28:16–19', href: '/word/read?book=Genesis&chapter=28' },
    status: 'ready',
    notes: [
      { title: 'Saying where something is', body: 'יֵשׁ states that something is present. With a place phrase it says that the thing is there: יֵשׁ יְהוָה בַּמָּקוֹם הַזֶּה, the LORD is in this place. The demonstrative הַזֶּה agrees with the noun it follows.' },
    ],
    steps: [
      {
        title: 'Waking and speaking',
        body: 'The first verb opens the scene; the speech follows.',
        lines: [
          { form: 'וַיִּיקַץ יַעֲקֹב', sound: 'vai-yee-kats ya-a-kov', gloss: 'and Jacob awoke' },
          { form: 'מִשְּׁנָתוֹ', sound: 'mish-sha-to', gloss: 'from his sleep', href: '/lexicon/H8142' },
        ],
      },
      {
        title: 'The place named',
        body: 'The name is given, then the older name is added.',
        lines: [
          { form: 'בֵּית אֵל', sound: 'bet el', gloss: 'Bethel', note: 'Two words joined as a place name.' },
          { form: 'שֵׁם הָעִיר', sound: 'shem ha-ir', gloss: 'the name of the city' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does יֵשׁ add to the clause?', answer: 'It states that the LORD is present in that place.' },
      { prompt: 'What is the name Jacob gives the place?', answer: 'Bethel, the name built from the words for house and God.' },
    ],
  },
  {
    slug: 'gen-more4-28-20',
    title: 'Jacob makes a vow',
    aim: 'Read the vow Jacob speaks and the condition he sets.',
    practices: ['Read the opening of the vow with נֶדֶר.', 'Notice the condition introduced by אִם.'],
    passage: { reference: 'Genesis 28:20–22', href: '/word/read?book=Genesis&chapter=28' },
    status: 'ready',
    notes: [
      { title: 'A condition with אִם', body: 'אִם introduces the condition of the vow. The condition comes first, and what follows depends on it: אִם יִהְיֶה אֱלֹהִים עִמָּדִי, if God will be with me. The apodosis is stated later in the vow.' },
    ],
    steps: [
      {
        title: 'The vow spoken',
        body: 'The verb of vowing comes first, then the content of the vow.',
        lines: [
          { form: 'וַיִּדַּר יַעֲקֹב', sound: 'vai-yi-dar ya-a-kov', gloss: 'and Jacob made a vow' },
          { form: 'נֶדֶר', sound: 'ne-der', gloss: 'a vow', href: '/lexicon/H5088' },
        ],
      },
      {
        title: 'The condition',
        body: 'The condition is stated before its result.',
        lines: [
          { form: 'אִם יִהְיֶה אֱלֹהִים עִמָּדִי', sound: 'im yih-ye e-lo-him i-ma-di', gloss: 'if God will be with me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אִם introduce in this verse?', answer: 'It introduces the condition on which the rest of the vow depends.' },
      { prompt: 'What does Jacob vow in the opening words?', answer: 'He makes a vow, and its content follows in his speech.' },
    ],
  },
  {
    slug: 'gen-more4-29-1',
    title: 'Waw-consecutive wayyiqtol in narrative',
    aim: 'Recognize the narrative verb form that begins with waw and a doubled consonant, and read it as past action.',
    practices: ['Say the opening verb of the verse aloud, then give its gloss.', 'Find a second verb of the same shape in the verse.'],
    passage: { reference: 'Genesis 29:1–8', href: '/word/read?book=Genesis&chapter=29' },
    status: 'ready',
    notes: [
      { title: 'The narrative verb', body: 'Hebrew narrative often chains verbs that begin with waw plus a pointed prefix form. The waw takes patah and the next consonant carries dagesh, so the form reads as past action in sequence. Gesenius–Kautzsch–Cowley describes this waw as the usual narrative conjunction.' },
    ],
    steps: [
      {
        title: 'Hear the chain',
        body: 'The verse opens with two such verbs in a row. Read each as a completed action, then the next.',
        lines: [
          { form: 'וַיִּשָּׂא', sound: 'vai-yis-sa', gloss: 'and he lifted', note: 'waw with patah, dagesh in the sin', href: '/lexicon/H5375' },
          { form: 'וַיֵּלֶךְ', sound: 'vai-ye-lekh', gloss: 'and he went', href: '/lexicon/H3212' },
        ],
      },
      {
        title: 'Add the destination',
        body: 'The place phrase follows the verb chain and tells where he went.',
        lines: [
          { form: 'אַרְצָה', sound: 'ar-tsa', gloss: 'to the land of', href: '/lexicon/H776' },
          { form: 'בְנֵי קֶדֶם', sound: 've-nei ke-dem', gloss: 'the people of the east' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the waw plus dagesh at the start of וַיִּשָּׂא signal?', answer: 'It marks a narrative past verb continuing the sequence of action.' },
      { prompt: 'In וַיֵּלֶךְ, is the action finished or ongoing?', answer: 'It is finished, a completed past action in the story.' },
    ],
  },
  {
    slug: 'gen-more4-29-9',
    title: 'The particle כִּי giving a reason',
    aim: 'Read כִּי as introducing the reason for what was just said.',
    practices: ['Read the clause after כִּי and state the reason it gives.', 'Point to the statement that כִּי explains.'],
    passage: { reference: 'Genesis 29:9–12', href: '/word/read?book=Genesis&chapter=29' },
    status: 'ready',
    notes: [
      { title: 'Reason with כִּי', body: 'The word כִּי often introduces a clause that gives the reason for the preceding statement. Read it as because or for. BDB lists this causal use among the common senses of the particle.' },
    ],
    steps: [
      {
        title: 'The statement',
        body: 'Rachel comes with the flock. The next word explains why she is the one doing this.',
        lines: [
          { form: 'בָּאָה', sound: 'ba-a', gloss: 'she was coming', href: '/lexicon/H935' },
          { form: 'עִם הַצֹּאן', sound: 'im ha-tson', gloss: 'with the flock' },
        ],
      },
      {
        title: 'The reason',
        body: 'The clause after כִּי names her work, which explains her presence with the sheep.',
        lines: [
          { form: 'כִּי', sound: 'kee', gloss: 'because', href: '/lexicon/H3588' },
          { form: 'רֹעָה', sound: 'ro-a', gloss: 'she was shepherding', href: '/lexicon/H7462' },
          { form: 'הִוא', sound: 'hi', gloss: 'she', href: '/lexicon/H1931' },
        ],
      },
    ],
    checks: [
      { prompt: 'What work does כִּי do in this verse?', answer: 'It introduces the reason she was with the flock.' },
      { prompt: 'How should כִּי be read here?', answer: 'As because or for, giving a cause.' },
    ],
  },
  {
    slug: 'gen-more4-29-13',
    title: 'The infinitive with כְּ after וַיְהִי',
    aim: 'Read a כְּ plus infinitive clause as a time setting for the story.',
    practices: ['Read the time clause, then the main action that follows.', 'Name the verb root inside the infinitive.'],
    passage: { reference: 'Genesis 29:13–20', href: '/word/read?book=Genesis&chapter=29' },
    status: 'ready',
    notes: [
      { title: 'Setting the time', body: 'After וַיְהִי the text can place a כְּ before an infinitive construct. The pair means when or as soon as something happened, and the main clause follows. Davidson treats this as a common way to open a scene.' },
    ],
    steps: [
      {
        title: 'The time frame',
        body: 'The opening words set the moment: the hearing had just happened.',
        lines: [
          { form: 'וַיְהִי', sound: 'vai-hee', gloss: 'and it happened', href: '/lexicon/H1961' },
          { form: 'כִשְׁמֹעַ', sound: 'khish-mo-a', gloss: 'when he heard', note: 'כְּ plus infinitive construct of שׁמע', href: '/lexicon/H8085' },
        ],
      },
      {
        title: 'Who heard',
        body: 'The subject of the hearing is named right after the time clause.',
        lines: [
          { form: 'לָבָן', sound: 'la-van', gloss: 'Laban', href: '/lexicon/H3837' },
          { form: 'אֶת שֵׁמַע', sound: 'et she-ma', gloss: 'the report of' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does כְּ before an infinitive construct do here?', answer: 'It turns the clause into a time setting meaning when or as soon as.' },
      { prompt: 'Which root lies inside כִשְׁמֹעַ?', answer: 'The root שׁמע, to hear.' },
    ],
  },
  {
    slug: 'gen-more4-29-21',
    title: 'A cohortative wish with אָבוֹאָה',
    aim: 'Recognize a first-person verb ending in ה as expressing a wish or intention.',
    practices: ['Read the wish aloud and give its gloss.', 'Compare it with the plain past verb earlier in the verse.'],
    passage: { reference: 'Genesis 29:21–25', href: '/word/read?book=Genesis&chapter=29' },
    status: 'ready',
    notes: [
      { title: 'The wish form', body: 'A first-person imperfect can take a final ה to express desire or resolve, often read with let me or I will. Gesenius–Kautzsch–Cowley calls this the cohortative and notes its use for a purpose or wish.' },
    ],
    steps: [
      {
        title: 'The request',
        body: 'Jacob asks for his wife, then states his intention with a wish form.',
        lines: [
          { form: 'הָבָה', sound: 'ha-va', gloss: 'give', href: '/lexicon/H3051' },
          { form: 'אֶת אִשְׁתִּי', sound: 'et ish-tee', gloss: 'my wife' },
        ],
      },
      {
        title: 'The wish',
        body: 'The final ה marks the speaker\'s resolve, not a simple past report.',
        lines: [
          { form: 'וְאָבוֹאָה', sound: 've-a-vo-a', gloss: 'that I may go in', note: 'first person with final ה', href: '/lexicon/H935' },
          { form: 'אֵלֶיהָ', sound: 'e-lei-ha', gloss: 'to her', href: '/lexicon/H413' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final ה on וְאָבוֹאָה add?', answer: 'It marks a first-person wish or intention, read as let me or that I may.' },
      { prompt: 'Is וְאָבוֹאָה a report of something already done?', answer: 'No, it expresses the speaker\'s resolve about what he will do.' },
    ],
  },
  {
    slug: 'gen-more4-29-26',
    title: 'Laban\'s word to Jacob',
    aim: 'Read Laban\'s objection and the two daughters named by age.',
    practices: ['Say the clause לֹא יֵעָשֶׂה כֵן aloud.', 'Point to the two words with the definite article.'],
    passage: { reference: 'Genesis 29:26–30', href: '/word/read?book=Genesis&chapter=29' },
    status: 'ready',
    notes: [
      { title: 'The article on an adjective', body: 'Hebrew can put the article on an adjective used as a noun. הַצְּעִירָה and הַבְּכִירָה both carry the article and name the younger and the older daughter. Gesenius–Kautzsch–Cowley treats this use of the article.' },
    ],
    steps: [
      {
        title: 'The refusal',
        body: 'Laban states what is not done in his place.',
        lines: [
          { form: 'לֹא יֵעָשֶׂה כֵן', sound: 'lo ye-e-a-se khen', gloss: 'It is not done so' },
          { form: 'בִּמְקוֹמֵנוּ', sound: 'bim-qo-me-noo', gloss: 'in our place', href: '/lexicon/H4725' },
        ],
      },
      {
        title: 'The two daughters',
        body: 'The article marks each adjective as a definite person.',
        lines: [
          { form: 'הַצְּעִירָה', sound: 'ha-tse-ee-ra', gloss: 'the younger', note: 'The article sits on an adjective here.', href: '/lexicon/H6810' },
          { form: 'הַבְּכִירָה', sound: 'ha-be-khee-ra', gloss: 'the older', href: '/lexicon/H1067' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the article do to הַצְּעִירָה?', answer: 'It makes the adjective definite, so it names the younger daughter.' },
      { prompt: 'What is the sense of לֹא יֵעָשֶׂה כֵן?', answer: 'It means such a thing is not done here.' },
    ],
  },
  {
    slug: 'gen-more4-29-31',
    title: 'Leah names her first son',
    aim: 'See how a name is explained with כִּי and a verb.',
    practices: ['Read וַתִּקְרָא שְׁמוֹ רְאוּבֵן aloud.', 'Find the word כִּי twice in the verse.'],
    passage: { reference: 'Genesis 29:31–35', href: '/word/read?book=Genesis&chapter=29' },
    status: 'ready',
    notes: [
      { title: 'כִּי giving a reason', body: 'The particle כִּי introduces the reason for a statement. Here Leah calls her son Reuben and then gives the reason with כִּי. Davidson lists this causal use of כִּי.' },
    ],
    steps: [
      {
        title: 'The birth',
        body: 'Two verbs in sequence carry the story forward.',
        lines: [
          { form: 'וַתַּהַר לֵאָה', sound: 'vat-ta-har le-a', gloss: 'and Leah conceived' },
          { form: 'וַתֵּלֶד בֵּן', sound: 'vat-te-led ben', gloss: 'and she bore a son' },
        ],
      },
      {
        title: 'The name and the reason',
        body: 'The name is given, then כִּי explains it.',
        lines: [
          { form: 'וַתִּקְרָא שְׁמוֹ רְאוּבֵן', sound: 'vat-tiq-ra she-mo re-oo-ven', gloss: 'and she called his name Reuben' },
          { form: 'כִּי רָאָה יְהוָה בְּעָנְיִי', sound: 'kee ra-a a-do-nai be-on-yee', gloss: 'for the LORD has seen my affliction', note: 'יְהוָה is read a-do-nai.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What work does כִּי do in this verse?', answer: 'It gives the reason Leah names her son Reuben.' },
      { prompt: 'How is יְהוָה read aloud?', answer: 'It is read a-do-nai.' },
    ],
  },
  {
    slug: 'gen-more4-30-1',
    title: 'Rachel\'s demand to Jacob',
    aim: 'Read Rachel\'s words and Jacob\'s angry reply.',
    practices: ['Say הָבָה בָנִים aloud.', 'Note the question word at the start of Jacob\'s reply.'],
    passage: { reference: 'Genesis 30:1–8', href: '/word/read?book=Genesis&chapter=30' },
    status: 'ready',
    notes: [
      { title: 'A command with הָבָה', body: 'הָבָה is an imperative of giving, used here as a sharp demand: give me sons. Harper notes this imperative form among the irregular verbs of giving.' },
    ],
    steps: [
      {
        title: 'Rachel\'s demand',
        body: 'She speaks to Jacob with an imperative and a threat.',
        lines: [
          { form: 'הָבָה לִּי בָנִים', sound: 'ha-va li va-neem', gloss: 'Give me children' },
          { form: 'מֵתָה אָנֹכִי', sound: 'me-ta a-no-khee', gloss: 'I am dead' },
        ],
      },
      {
        title: 'Jacob\'s reply',
        body: 'A question opens his answer.',
        lines: [
          { form: 'וַיִּחַר אַף יַעֲקֹב', sound: 'va-yee-khar af ya-a-qov', gloss: 'and Jacob\'s anger burned' },
          { form: 'הֲתַחַת אֱלֹהִים אָנֹכִי', sound: 'ha-ta-khat e-lo-heem a-no-khee', gloss: 'Am I in the place of God', note: 'The prefixed ה marks a question.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of form is הָבָה?', answer: 'It is an imperative of giving, used as a demand.' },
      { prompt: 'How does Jacob\'s reply begin?', answer: 'It begins with a question marked by the prefixed ה.' },
    ],
  },
  {
    slug: 'gen-more4-30-9',
    title: 'Leah gives Zilpah to Jacob',
    aim: 'Read the account of Zilpah and the name Gad.',
    practices: ['Say וַתִּתֵּן אֹתָהּ לְיַעֲקֹב aloud.', 'Find the object marker before the name.'],
    passage: { reference: 'Genesis 30:9–13', href: '/word/read?book=Genesis&chapter=30' },
    status: 'ready',
    notes: [
      { title: 'The object marker with a suffix', body: 'The marker אֶת takes a pronoun suffix to mean him, her, or them. Here אֹתָהּ points back to Zilpah as the object given. BDB lists this suffixed form under the object marker.' },
    ],
    steps: [
      {
        title: 'Leah acts',
        body: 'She sees, takes, and gives.',
        lines: [
          { form: 'וַתֵּרֶא לֵאָה', sound: 'vat-te-re le-a', gloss: 'and Leah saw' },
          { form: 'וַתִּקַּח אֶת זִלְפָּה', sound: 'vat-ti-qakh et zil-pa', gloss: 'and she took Zilpah' },
        ],
      },
      {
        title: 'The giving',
        body: 'The suffixed marker names the one given.',
        lines: [
          { form: 'וַתִּתֵּן אֹתָהּ לְיַעֲקֹב', sound: 'vat-ti-ten o-ta le-ya-a-qov', gloss: 'and she gave her to Jacob', note: 'אֹתָהּ means her.' },
          { form: 'לְאִשָּׁה', sound: 'le-i-sha', gloss: 'as a wife', href: '/lexicon/H802' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֹתָהּ mean here?', answer: 'It means her, pointing to Zilpah as the object given.' },
      { prompt: 'Which word marks Zilpah as the object taken?', answer: 'The word אֶת before זִלְפָּה.' },
    ],
  },
  {
    slug: 'gen-more4-30-14',
    title: 'Rachel asks Leah for mandrakes',
    aim: 'Read a short narrative line and notice how a request is made with נָא.',
    practices: ['Say תְּנִי נָא aloud and give its gloss.', 'Find the phrase that names the field.'],
    passage: { reference: 'Genesis 30:14–16', href: '/word/read?book=Genesis&chapter=30' },
    status: 'ready',
    notes: [
      { title: 'A polite request', body: 'נָא softens a command into a request. With תְּנִי, a feminine singular imperative of give, the phrase means please give. Gesenius–Kautzsch–Cowley notes that נָא adds urgency or entreaty.' },
    ],
    steps: [
      {
        title: 'The request',
        body: 'Rachel speaks to Leah. The imperative comes first, then the particle of entreaty.',
        lines: [
          { form: 'תְּנִי', sound: 'te-nee', gloss: 'give', note: 'feminine singular imperative', href: '/lexicon/H5414' },
          { form: 'נָא', sound: 'na', gloss: 'please', href: '/lexicon/H4994' },
        ],
      },
      {
        title: 'What is asked for',
        body: 'The requested item is introduced with מִן, here written מִדּוּדָאֵי.',
        lines: [
          { form: 'מִדּוּדָאֵי', sound: 'mi-doo-da-ay', gloss: 'from the mandrakes', href: '/lexicon/H1736' },
          { form: 'בְּנֵךְ', sound: 'be-nekh', gloss: 'your son', href: '/lexicon/H1121' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does נָא add to תְּנִי?', answer: 'It turns the command into a polite request, please give.' },
      { prompt: 'Whose mandrakes does Rachel ask for?', answer: 'The mandrakes of Leah\'s son.' },
    ],
  },
  {
    slug: 'gen-more4-30-17',
    title: 'Leah names her sons',
    aim: 'Read naming reports and see how a name is given with קָרָא.',
    practices: ['Say וַתִּקְרָא אֶת שְׁמוֹ and give its gloss.', 'Point out the object marker before the name.'],
    passage: { reference: 'Genesis 30:17–24', href: '/word/read?book=Genesis&chapter=30' },
    status: 'ready',
    notes: [
      { title: 'Calling a name', body: 'The verb קָרָא with שֵׁם means to name someone. The object marker אֶת comes before the name, and the name itself follows at the end of the line. Davidson treats this as a common naming formula.' },
    ],
    steps: [
      {
        title: 'The naming formula',
        body: 'A waw-consecutive verb introduces the act of naming, then the object marker and name.',
        lines: [
          { form: 'וַתִּקְרָא', sound: 'va-tik-ra', gloss: 'and she called', href: '/lexicon/H7121' },
          { form: 'אֶת', sound: 'et', gloss: '[object marker]', href: '/lexicon/H853' },
          { form: 'שְׁמוֹ', sound: 'she-mo', gloss: 'his name', href: '/lexicon/H8034' },
        ],
      },
      {
        title: 'The name given',
        body: 'The name stands at the end of the sentence.',
        lines: [
          { form: 'יִשָּׂשכָר', sound: 'yi-sa-skhar', gloss: 'Issachar', href: '/lexicon/H3485' },
          { form: 'זְבֻלוּן', sound: 'ze-voo-loon', gloss: 'Zebulun', href: '/lexicon/H2074' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which two words together mean to name someone?', answer: 'The verb קָרָא with the noun שֵׁם.' },
      { prompt: 'What stands between the verb and the name in this formula?', answer: 'The object marker אֶת.' },
    ],
  },
  {
    slug: 'gen-more4-30-25',
    title: 'Jacob asks to leave',
    aim: 'Read a request to depart and notice the imperative with a suffix.',
    practices: ['Say שַׁלְּחֵנִי and give its gloss.', 'Find the cohortative form that follows it.'],
    passage: { reference: 'Genesis 30:25–30', href: '/word/read?book=Genesis&chapter=30' },
    status: 'ready',
    notes: [
      { title: 'Imperative with a suffix', body: 'A pronoun suffix can be attached to an imperative. Here the suffix נִי means me, so the form means send me away. Harper lists this pattern among common suffix forms.' },
    ],
    steps: [
      {
        title: 'The request',
        body: 'Jacob addresses Laban with an imperative plus a suffix, then a wish to go.',
        lines: [
          { form: 'שַׁלְּחֵנִי', sound: 'sha-le-khe-nee', gloss: 'send me away', note: 'imperative with first person suffix', href: '/lexicon/H7971' },
          { form: 'וְאֵלְכָה', sound: 've-el-kha', gloss: 'that I may go', href: '/lexicon/H3212' },
        ],
      },
      {
        title: 'Where he will go',
        body: 'Two phrases name the destination.',
        lines: [
          { form: 'אֶל', sound: 'el', gloss: 'to', href: '/lexicon/H413' },
          { form: 'מְקוֹמִי', sound: 'me-ko-mee', gloss: 'my place', href: '/lexicon/H4725' },
          { form: 'וּלְאַרְצִי', sound: 'oo-le-ar-tsee', gloss: 'and to my land', href: '/lexicon/H776' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the suffix נִי add to שַׁלְּחֵנִי?', answer: 'It adds me, so the form means send me away.' },
      { prompt: 'Which word means my place?', answer: 'מְקוֹמִי.' },
    ],
  },
  {
    slug: 'gen-more4-30-31',
    title: 'Jacob sets his wages',
    aim: 'Read a conditional offer and notice the particle אִם.',
    practices: ['Say אִם תַּעֲשֶׂה and give its gloss.', 'Find the word that means anything.'],
    passage: { reference: 'Genesis 30:31–36', href: '/word/read?book=Genesis&chapter=30' },
    status: 'ready',
    notes: [
      { title: 'A condition with אִם', body: 'אִם introduces a condition, here if you will do. The following clause states what Jacob will do in return. BDB lists אִם as the usual conditional particle.' },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'The particle comes first, then the verb in the imperfect.',
        lines: [
          { form: 'אִם', sound: 'im', gloss: 'if', href: '/lexicon/H518' },
          { form: 'תַּעֲשֶׂה', sound: 'ta-a-se', gloss: 'you will do', href: '/lexicon/H6213' },
          { form: 'הַדָּבָר', sound: 'ha-da-var', gloss: 'the thing', href: '/lexicon/H1697' },
        ],
      },
      {
        title: 'The refusal and the promise',
        body: 'Jacob first refuses any gift, then states what he will do.',
        lines: [
          { form: 'לֹא', sound: 'lo', gloss: 'not', href: '/lexicon/H3808' },
          { form: 'תִתֶּן', sound: 'ti-ten', gloss: 'you will give', href: '/lexicon/H5414' },
          { form: 'מְאוּמָה', sound: 'me-oo-ma', gloss: 'anything', href: '/lexicon/H3972' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אִם introduce in this line?', answer: 'It introduces a condition, if you will do this thing.' },
      { prompt: 'Which word means anything?', answer: 'מְאוּמָה.' },
    ],
  },
  {
    slug: 'gen-more4-30-37',
    title: 'Peeling rods and white stripes',
    aim: 'Read the opening of Jacob\'s flock account and notice how a waw-prefixed verb carries the story forward.',
    practices: ['Say the first two words aloud, keeping the shewa silent in the second.', 'Point to the word for rod each time it appears in the verse.'],
    passage: { reference: 'Genesis 30:37–43', href: '/word/read?book=Genesis&chapter=30' },
    status: 'ready',
    notes: [
      { title: 'Waw with a short prefix', body: 'Several verbs here begin with וַי, a waw joined to a short prefix. This form keeps the narrative moving: it reports the next action in sequence. Read the waw with a, then the prefix vowel, then the stem.' },
    ],
    steps: [
      {
        title: 'Hear the sequence',
        body: 'The verse opens with two such verbs, one after the other. Each one reports a completed action in the story.',
        lines: [
          { form: 'וַיִּקַּח', sound: 'va-yi-kakh', gloss: 'and he took', note: 'waw plus short prefix, then the stem', href: '/lexicon/H3947' },
          { form: 'וַיְפַצֵּל', sound: 'vay-fa-tsel', gloss: 'and he peeled', note: 'the shewa under the yod is silent', href: '/lexicon/H6478' },
        ],
      },
      {
        title: 'The object he took',
        body: 'The word for rod is repeated in this verse. Read it once with its prefixed preposition and once with the article.',
        lines: [
          { form: 'מַקַּל', sound: 'ma-kal', gloss: 'a rod', href: '/lexicon/H4731' },
          { form: 'הַמַּקְלוֹת', sound: 'ha-mak-lot', gloss: 'the rods', note: 'the article is joined to the noun', href: '/lexicon/H4731' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the waw with a short prefix do at the start of a verb?', answer: 'It reports the next completed action in sequence.' },
      { prompt: 'How is the shewa under the yod in וַיְפַצֵּל read?', answer: 'It is silent, so the word begins vay-.' },
    ],
  },
]
