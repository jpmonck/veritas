import type { CourseLesson } from './types'

export const hebrewExodusLessons: CourseLesson[] = [
  {
    slug: 'exod-1-1',
    title: 'Exodus begins with a family list',
    aim: 'Read the opening of Exodus and see how a list of names opens the book.',
    practices: ['Say the opening phrase aloud and note the plural noun.', 'Find the phrase that names the move to Egypt.'],
    passage: { reference: 'Exodus 1:1–7', href: '/word/read?book=Exodus&chapter=1' },
    status: 'ready',
    notes: [
      { title: 'A new book', body: 'Genesis is complete through 50:26. Exodus begins here as a new book, and this opening verse starts a fresh scene with a list of names.' },
    ],
    steps: [
      {
        title: 'The opening phrase',
        body: 'The book opens with a word for these and a plural noun, then the names of the family.',
        lines: [
          { form: 'וְאֵלֶּה', sound: 've-e-leh', gloss: 'and these', href: '/lexicon/H428' },
          { form: 'שְׁמוֹת', sound: 'she-mot', gloss: 'names', href: '/lexicon/H8034' },
          { form: 'בְּנֵי', sound: 'be-nee', gloss: 'sons of', href: '/lexicon/H1121' },
        ],
      },
      {
        title: 'Coming to Egypt',
        body: 'The ones coming are described with a participle, and the place is marked with a direction ending.',
        lines: [
          { form: 'הַבָּאִים', sound: 'ha-ba-eem', gloss: 'who came', href: '/lexicon/H935' },
          { form: 'מִצְרָיְמָה', sound: 'mits-ra-ye-ma', gloss: 'to Egypt', href: '/lexicon/H4714' },
        ],
      },
    ],
    checks: [
      { prompt: 'What noun is plural in the opening phrase?', answer: 'שְׁמוֹת, \'names\', is the plural noun in the opening phrase.' },
      { prompt: 'Which word means to Egypt?', answer: 'מִצְרָיְמָה means to Egypt.' },
    ],
  },
  {
    slug: 'exod-1-8',
    title: 'A king who did not know Joseph',
    aim: 'Notice how a new king is introduced and how the people are described as many.',
    practices: ['Read the clause about the new king aloud.', 'Point to the words for many and mighty.'],
    passage: { reference: 'Exodus 1:8–14', href: '/word/read?book=Exodus&chapter=1' },
    status: 'ready',
    notes: [
      { title: 'A new subject', body: 'The story turns with a wayyiqtol verb, then names the new king. The verb comes first, and the subject follows it.' },
    ],
    steps: [
      {
        title: 'The new king',
        body: 'A verb of rising opens the sentence, then the subject is named.',
        lines: [
          { form: 'וַיָּקָם', sound: 'va-ya-kom', gloss: 'arose', href: '/lexicon/H6965' },
          { form: 'מֶלֶךְ', sound: 'me-lekh', gloss: 'a king', href: '/lexicon/H4428' },
          { form: 'חָדָשׁ', sound: 'kha-dash', gloss: 'new', href: '/lexicon/H2319' },
        ],
      },
      {
        title: 'Many and mighty',
        body: 'The king describes the people with two adjectives joined by a conjunction.',
        lines: [
          { form: 'רַב', sound: 'rav', gloss: 'many', href: '/lexicon/H7227' },
          { form: 'וְעָצוּם', sound: 've-a-tsum', gloss: 'and mighty', href: '/lexicon/H6099' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb opens the sentence about the new king?', answer: 'The verb וַיָּקָם opens the sentence.' },
      { prompt: 'Which two adjectives describe the people?', answer: 'רַב and וְעָצוּם describe the people.' },
    ],
  },
  {
    slug: 'exod-1-15',
    title: 'The king speaks to the midwives',
    aim: 'See how the king addresses the midwives and how their fear of God is stated.',
    practices: ['Read the sentence naming the two midwives.', 'Find the clause about fearing God.'],
    passage: { reference: 'Exodus 1:15–22', href: '/word/read?book=Exodus&chapter=1' },
    status: 'ready',
    notes: [
      { title: 'A feminine plural verb', body: 'The verb for fearing here has a feminine plural ending, matching the midwives as subject. Gesenius–Kautzsch–Cowley notes such endings on wayyiqtol forms.' },
    ],
    steps: [
      {
        title: 'The two midwives',
        body: 'The sentence names the midwives and gives each one a name.',
        lines: [
          { form: 'לַמְיַלְּדֹת', sound: 'lam-yal-le-dot', gloss: 'to the midwives', href: '/lexicon/H3205' },
          { form: 'שִׁפְרָה', sound: 'shif-ra', gloss: 'Shiphrah', href: '/lexicon/H8236' },
          { form: 'פּוּעָה', sound: 'pu-a', gloss: 'Puah', href: '/lexicon/H6326' },
        ],
      },
      {
        title: 'They feared God',
        body: 'The verb carries a feminine plural ending and the object is God.',
        lines: [
          { form: 'וַתִּירֶאןָ', sound: 'va-te-re-na', gloss: 'and they feared', href: '/lexicon/H3372' },
          { form: 'הָאֱלֹהִים', sound: 'ha-e-lo-heem', gloss: 'God', href: '/lexicon/H430' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending shows the midwives as subject of the verb?', answer: 'The ending ןָ marks a feminine plural subject.' },
      { prompt: 'Whom did the midwives fear?', answer: 'They feared God.' },
    ],
  },
  {
    slug: 'exod-2-1',
    title: 'A man from the house of Levi',
    aim: 'Read the opening of the story of Moses and note the verb that begins it.',
    practices: ['Read the first sentence aloud.', 'Find the words for the woman and the son.'],
    passage: { reference: 'Exodus 2:1–10', href: '/word/read?book=Exodus&chapter=2' },
    status: 'ready',
    notes: [
      { title: 'A journey verb', body: 'The sentence begins with a wayyiqtol of a verb of going, then names the man and where he came from.' },
    ],
    steps: [
      {
        title: 'He went and took',
        body: 'Two wayyiqtol verbs carry the action in sequence.',
        lines: [
          { form: 'וַיֵּלֶךְ', sound: 'va-ye-lekh', gloss: 'went', href: '/lexicon/H3212' },
          { form: 'וַיִּקַּח', sound: 'va-yi-kakh', gloss: 'and took', href: '/lexicon/H3947' },
        ],
      },
      {
        title: 'The woman and the son',
        body: 'The woman conceives and bears a son, and the verb for seeing follows.',
        lines: [
          { form: 'וַתַּהַר', sound: 'va-ta-har', gloss: 'and conceived', href: '/lexicon/H2029' },
          { form: 'וַתֵּלֶד', sound: 'va-te-led', gloss: 'and bore', href: '/lexicon/H3205' },
          { form: 'בֵּן', sound: 'ben', gloss: 'a son', href: '/lexicon/H1121' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which two verbs open the story in verse 1?', answer: 'The verbs וַיֵּלֶךְ and וַיִּקַּח open the story.' },
      { prompt: 'What did the woman bear?', answer: 'She bore a son.' },
    ],
  },
  {
    slug: 'exod-2-11',
    title: 'Moses sees the burden of his brothers',
    aim: 'Learn to read the waw-consecutive narrative form and see how it moves a story forward.',
    practices: ['Read the opening phrase aloud and notice the waw with shewa before the imperfect.', 'Find two more verbs in the passage with the same waw + imperfect pattern.'],
    passage: { reference: 'Exodus 2:11–15', href: '/word/read?book=Exodus&chapter=2' },
    status: 'ready',
    notes: [
      { title: 'The waw-consecutive', body: 'In Hebrew narrative, a waw prefixed to an imperfect verb often carries the story forward. The waw takes a vocal shewa, and the verb that follows is usually stressed on the next syllable. Gesenius–Kautzsch–Cowley describes this as the narrative waw. You do not need to master it now; just recognize the shape וַיְ־ at the start of a verb.' },
    ],
    steps: [
      {
        title: 'Hear the narrative waw',
        body: 'The form וַיְהִי begins with waw and vocal shewa. The same shape appears in וַיַּרְא and וַיֵּצֵא.',
        lines: [
          { form: 'וַיְהִי', sound: 'vai-hee', gloss: 'and it happened', note: 'waw + shewa + imperfect', href: '/lexicon/H1961' },
          { form: 'וַיֵּצֵא', sound: 'vai-ye-tse', gloss: 'and he went out', href: '/lexicon/H3318' },
          { form: 'וַיַּרְא', sound: 'vai-yar', gloss: 'and he saw', href: '/lexicon/H7200' },
        ],
      },
      {
        title: 'Read a short clause',
        body: 'Put the verb with its subject and object. The waw keeps the action moving.',
        lines: [
          { form: 'וַיַּרְא אִישׁ מִצְרִי', sound: 'vai-yar eesh mits-ree', gloss: 'and he saw an Egyptian man', note: 'subject follows the verb' },
          { form: 'מַכֶּה אִישׁ עִבְרִי', sound: 'ma-ke eesh iv-ree', gloss: 'striking a Hebrew man', note: 'participle describes the action' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two elements make up the narrative form וַיְהִי?', answer: 'A waw with vocal shewa prefixed to an imperfect verb.' },
      { prompt: 'In וַיַּרְא אִישׁ מִצְרִי, which word is the subject?', answer: 'אִישׁ מִצְרִי, the Egyptian man.' },
    ],
  },
  {
    slug: 'exod-2-16',
    title: 'The daughters of the priest of Midian',
    aim: 'Notice how a feminine plural verb ends and who performs the action.',
    practices: ['Read the three feminine plural verbs in verse 16 aloud.', 'Compare the ending of וַתָּבֹאנָה with the singular וַתֵּלֶד in verse 22.'],
    passage: { reference: 'Exodus 2:16–25', href: '/word/read?book=Exodus&chapter=2' },
    status: 'ready',
    notes: [
      { title: 'Feminine plural verbs', body: 'Several verbs in this passage end in נָה. That ending marks a feminine plural subject, here the daughters. The waw before the verb is the narrative waw you met earlier. BDB lists these forms under their roots; for now, let the ending tell you who acts.' },
    ],
    steps: [
      {
        title: 'Hear the feminine plural ending',
        body: 'The ending נָה is the key. Read each form and listen for it.',
        lines: [
          { form: 'וַתָּבֹאנָה', sound: 'va-ta-vo-na', gloss: 'and they came', note: 'feminine plural', href: '/lexicon/H935' },
          { form: 'וַתִּדְלֶנָה', sound: 'va-tid-le-na', gloss: 'and they drew water', href: '/lexicon/H1802' },
          { form: 'וַתְּמַלֶּאנָה', sound: 'va-te-mal-e-na', gloss: 'and they filled', href: '/lexicon/H4390' },
        ],
      },
      {
        title: 'Connect verb and subject',
        body: 'The subject is שֶׁבַע בָּנוֹת, seven daughters. The verbs agree with that feminine plural subject.',
        lines: [
          { form: 'שֶׁבַע בָּנוֹת', sound: 'she-va ba-not', gloss: 'seven daughters' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending marks the feminine plural verbs in verse 16?', answer: 'The ending נָה.' },
      { prompt: 'Who is the subject of וַתָּבֹאנָה?', answer: 'The seven daughters of the priest of Midian.' },
    ],
  },
  {
    slug: 'exod-3-1',
    title: 'Moses at the mountain of God',
    aim: 'Recognize the definite direct object marker אֶת and what follows it.',
    practices: ['Find each אֶת in verse 1 and name the noun that follows it.', 'Read the phrase with and without אֶת and notice the difference.'],
    passage: { reference: 'Exodus 3:1–6', href: '/word/read?book=Exodus&chapter=3' },
    status: 'ready',
    notes: [
      { title: 'The object marker', body: 'The word אֶת often stands before a definite direct object. It is not translated. In verse 1 it appears before צֹאן and before הַצֹּאן. Davidson calls this the sign of the definite object. Watch for it when a verb takes a definite object.' },
    ],
    steps: [
      {
        title: 'See the marker before a noun',
        body: 'The marker comes right before the object. The object here is definite.',
        lines: [
          { form: 'אֶת צֹאן', sound: 'et tson', gloss: 'the flock', note: 'אֶת marks the object' },
          { form: 'אֶת הַצֹּאן', sound: 'et ha-tson', gloss: 'the flock', note: 'with the article' },
        ],
      },
      {
        title: 'Read the clause',
        body: 'The verb וַיִּנְהַג takes the marked object.',
        lines: [
          { form: 'וַיִּנְהַג אֶת הַצֹּאן', sound: 'vai-yin-hag et ha-tson', gloss: 'and he led the flock' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֶת signal before a noun?', answer: 'It marks the noun as a definite direct object.' },
      { prompt: 'In וַיִּנְהַג אֶת הַצֹּאן, what is the object?', answer: 'הַצֹּאן, the flock.' },
    ],
  },
  {
    slug: 'exod-3-7',
    title: 'I have seen the affliction of my people',
    aim: 'Notice the infinitive absolute placed before a finite verb for emphasis.',
    practices: ['Read the pair רָאֹה רָאִיתִי aloud and hear the repetition.', 'Find another repeated root in the passage and describe its effect.'],
    passage: { reference: 'Exodus 3:7–12', href: '/word/read?book=Exodus&chapter=3' },
    status: 'ready',
    notes: [
      { title: 'Infinitive absolute before a verb', body: 'Hebrew can place an infinitive absolute before a finite verb of the same root. The pair רָאֹה רָאִיתִי literally reads seeing I have seen. English smooths this as I have surely seen. Harper notes that this construction adds emphasis. Do not translate the infinitive as a separate verb.' },
    ],
    steps: [
      {
        title: 'Hear the emphatic pair',
        body: 'The first form is the infinitive absolute; the second is the finite verb.',
        lines: [
          { form: 'רָאֹה', sound: 'ra-o', gloss: 'seeing', note: 'infinitive absolute', href: '/lexicon/H7200' },
          { form: 'רָאִיתִי', sound: 'ra-ee-tee', gloss: 'I have seen', note: 'finite verb, first person', href: '/lexicon/H7200' },
        ],
      },
      {
        title: 'Read the whole clause',
        body: 'The emphasis falls on the seeing. The object follows with אֶת.',
        lines: [
          { form: 'רָאֹה רָאִיתִי אֶת עֳנִי עַמִּי', sound: 'ra-o ra-ee-tee et o-nee a-mee', gloss: 'I have surely seen the affliction of my people' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the effect of רָאֹה before רָאִיתִי?', answer: 'It adds emphasis, giving the sense I have surely seen.' },
      { prompt: 'Which form is the finite verb in the pair?', answer: 'רָאִיתִי, the first person form.' },
    ],
  },
  {
    slug: 'exod-3-13',
    title: 'The divine name and the God of your fathers',
    aim: 'Learn to read the phrase אֱלֹהֵי אֲבוֹתֵיכֶם and the divine name יְהוָה, and to hear the question מַה שְּׁמוֹ.',
    practices: ['Read the phrase אֱלֹהֵי אֲבוֹתֵיכֶם aloud, noting the plural construct and the suffix.', 'Say the divine name יְהוָה as a-do-nai and trace the phrase שְׁלָחַנִי אֲלֵיכֶם.'],
    passage: { reference: 'Exodus 3:13–22', href: '/word/read?book=Exodus&chapter=3' },
    status: 'ready',
    notes: [
      { title: 'A construct phrase', body: 'The phrase אֱלֹהֵי אֲבוֹתֵיכֶם means \'the God of your fathers\'. The word אֱלֹהֵי is the construct form of אֱלֹהִים, the form a noun takes when another noun depends on it, and אֲבוֹתֵיכֶם carries a second-person masculine plural suffix: \'your fathers\'. The name יְהוָה in the same scene is read aloud as a-do-nai. Gesenius–Kautzsch–Cowley describes the construct state as the form used before a genitive.' },
    ],
    steps: [
      {
        title: 'The God of your fathers',
        body: 'The phrase אֱלֹהֵי אֲבוֹתֵיכֶם means \'the God of your fathers\'. The word אֱלֹהֵי is the construct form of אֱלֹהִים, and אֲבוֹתֵיכֶם carries a second-person plural suffix.',
        lines: [
          { form: 'אֱלֹהֵי', sound: 'e-lo-hay', gloss: 'God of', note: 'construct plural', href: '/lexicon/H430' },
          { form: 'אֲבוֹתֵיכֶם', sound: 'a-vo-tay-khem', gloss: 'your fathers', note: 'plural with 2mp suffix', href: '/lexicon/H1' },
        ],
      },
      {
        title: 'The question and the name',
        body: 'The people will ask מַה שְּׁמוֹ, \'what is his name?\' The answer given to Moses includes the name יְהוָה, which is read aloud as a-do-nai.',
        lines: [
          { form: 'מַה', sound: 'ma', gloss: 'what?', href: '/lexicon/H4100' },
          { form: 'שְּׁמוֹ', sound: 'she-mo', gloss: 'his name', note: 'with 3ms suffix', href: '/lexicon/H8034' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', note: 'read as a-do-nai', href: '/lexicon/H3068' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֱלֹהֵי אֲבוֹתֵיכֶם mean?', answer: 'It means \'the God of your fathers\'.' },
      { prompt: 'How is יְהוָה read aloud in this course?', answer: 'It is read as a-do-nai.' },
    ],
  },
  {
    slug: 'exod-4-1',
    title: 'Signs and belief',
    aim: 'Learn the verb יַאֲמִינוּ and the phrase לְקֹל הָאֹת, and see how the signs are given so that the people may believe.',
    practices: ['Read the clause לְמַעַן יַאֲמִינוּ כִּי נִרְאָה אֵלֶיךָ יְהוָה.', 'Say the phrase לְקֹל הָאֹת הָרִאשׁוֹן and note the construct chain.'],
    passage: { reference: 'Exodus 4:1–9', href: '/word/read?book=Exodus&chapter=4' },
    status: 'ready',
    notes: [
      { title: 'Believing the sign', body: 'The verb יַאֲמִינוּ is a plural imperfect of אמן, \'to be faithful, believe\'. It is negated with לֹא and followed by the reason introduced by כִּי. The signs are given לְמַעַן יַאֲמִינוּ, \'so that they may believe\'.' },
    ],
    steps: [
      {
        title: 'The verb of believing',
        body: 'The form יַאֲמִינוּ is third-person masculine plural imperfect. The same root appears in the form וְהֶאֱמִינוּ in verse 8.',
        lines: [
          { form: 'יַאֲמִינוּ', sound: 'ya-a-mi-noo', gloss: 'they will believe', note: '3mp imperfect', href: '/lexicon/H539' },
          { form: 'וְהֶאֱמִינוּ', sound: 've-he-e-mi-noo', gloss: 'and they will believe', href: '/lexicon/H539' },
        ],
      },
      {
        title: 'The voice of the sign',
        body: 'The phrase לְקֹל הָאֹת means \'to the voice of the sign\'. לְקֹל is the construct of קוֹל with a preposition, and הָאֹת is the noun for a miraculous sign.',
        lines: [
          { form: 'לְקֹל', sound: 'le-kol', gloss: 'to the voice of', note: 'construct with preposition', href: '/lexicon/H6963' },
          { form: 'הָאֹת', sound: 'ha-ot', gloss: 'the sign', href: '/lexicon/H226' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does יַאֲמִינוּ mean?', answer: 'It means \'they will believe\'.' },
      { prompt: 'What is the construct phrase לְקֹל הָאֹת?', answer: 'It means \'to the voice of the sign\'.' },
    ],
  },
  {
    slug: 'exod-4-10',
    title: 'Slow of speech and the promise of help',
    aim: 'Learn the phrase כְבַד פֶּה and the promise אֶהְיֶה עִם פִּיךָ, and see how God answers Moses\' objection.',
    practices: ['Read the clause כִּי כְבַד פֶּה וּכְבַד לָשׁוֹן אָנֹכִי.', 'Say the promise וְאָנֹכִי אֶהְיֶה עִם פִּיךָ.'],
    passage: { reference: 'Exodus 4:10–17', href: '/word/read?book=Exodus&chapter=4' },
    status: 'ready',
    notes: [
      { title: 'Heavy of mouth', body: 'Moses describes himself with the phrase כְבַד פֶּה, \'heavy of mouth\', and וּכְבַד לָשׁוֹן, \'and heavy of tongue\'. The adjective כְבַד is in the construct state before the noun it modifies. God\'s answer is the promise of his presence with Moses\' mouth.' },
    ],
    steps: [
      {
        title: 'The description of Moses',
        body: 'The words כְבַד פֶּה and לָשׁוֹן are nouns of the body used figuratively for speech. The pronoun אָנֹכִי closes the clause.',
        lines: [
          { form: 'כְבַד', sound: 'khe-vad', gloss: 'heavy of', note: 'construct adjective', href: '/lexicon/H3515' },
          { form: 'פֶּה', sound: 'pe', gloss: 'mouth', href: '/lexicon/H6310' },
          { form: 'לָשׁוֹן', sound: 'la-shon', gloss: 'tongue', href: '/lexicon/H3956' },
        ],
      },
      {
        title: 'The promise of presence',
        body: 'God answers with אֶהְיֶה עִם פִּיךָ, \'I will be with your mouth\'. The form אֶהְיֶה is first-person singular imperfect of היה, and עִם is the preposition \'with\'.',
        lines: [
          { form: 'אֶהְיֶה', sound: 'eh-yeh', gloss: 'I will be', note: '1cs imperfect', href: '/lexicon/H1961' },
          { form: 'עִם', sound: 'im', gloss: 'with', href: '/lexicon/H5973' },
          { form: 'פִּיךָ', sound: 'pi-kha', gloss: 'your mouth', note: 'with 2ms suffix', href: '/lexicon/H6310' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does כְבַד פֶּה mean?', answer: 'It means \'heavy of mouth\', that is, slow of speech.' },
      { prompt: 'What is the promise in אֶהְיֶה עִם פִּיךָ?', answer: 'It means \'I will be with your mouth\'.' },
    ],
  },
  {
    slug: 'exod-4-18',
    title: 'Return to Egypt and the firstborn son',
    aim: 'Learn the cohortative forms אֵלֲכָה and וְאָשׁוּבָה, and the phrase בְּנִי בְכֹרִי יִשְׂרָאֵל.',
    practices: ['Read the request אֵלֲכָה נָּא וְאָשׁוּבָה אֶל אַחַי.', 'Say the declaration בְּנִי בְכֹרִי יִשְׂרָאֵל and note the word בְכֹרִי.'],
    passage: { reference: 'Exodus 4:18–23', href: '/word/read?book=Exodus&chapter=4' },
    status: 'ready',
    notes: [
      { title: 'Let me go and return', body: 'The forms אֵלֲכָה and וְאָשׁוּבָה are first-person cohortative forms, expressing a wish or intention: \'let me go\' and \'let me return\'. They are followed by נָּא, \'please\'. The same chapter gives the title for Israel, בְּנִי בְכֹרִי, \'my firstborn son\'.' },
    ],
    steps: [
      {
        title: 'The cohortative request',
        body: 'The cohortative adds a final ה to the imperfect. Here Moses asks leave of Jethro with two such forms joined by וְ.',
        lines: [
          { form: 'אֵלֲכָה', sound: 'e-le-kha', gloss: 'let me go', note: '1cs cohortative', href: '/lexicon/H3212' },
          { form: 'וְאָשׁוּבָה', sound: 've-a-shoo-va', gloss: 'and let me return', note: '1cs cohortative', href: '/lexicon/H7725' },
          { form: 'נָּא', sound: 'na', gloss: 'please', href: '/lexicon/H4994' },
        ],
      },
      {
        title: 'My firstborn son',
        body: 'The phrase בְּנִי בְכֹרִי יִשְׂרָאֵל means \'Israel is my firstborn son\'. בְּנִי is \'my son\' with the first-person suffix, and בְכֹרִי is \'my firstborn\'.',
        lines: [
          { form: 'בְּנִי', sound: 'be-ni', gloss: 'my son', note: 'with 1cs suffix', href: '/lexicon/H1121' },
          { form: 'בְכֹרִי', sound: 've-kho-ri', gloss: 'my firstborn', note: 'with 1cs suffix', href: '/lexicon/H1060' },
          { form: 'יִשְׂרָאֵל', sound: 'yis-ra-el', gloss: 'Israel', href: '/lexicon/H3478' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of form is אֵלֲכָה?', answer: 'It is a first-person cohortative meaning \'let me go\'.' },
      { prompt: 'What does בְּנִי בְכֹרִי יִשְׂרָאֵל mean?', answer: 'It means \'Israel is my firstborn son\'.' },
    ],
  },
  {
    slug: 'exod-4-24',
    title: 'A night on the road',
    aim: 'Meet the waw-consecutive wayyiqtol, the usual Hebrew narrative verb, in the night scene at the lodging place.',
    practices: ['Say וַיְהִי aloud and name its two syllables.', 'Find three verbs in 4:24 that begin with וַי.'],
    passage: { reference: 'Exodus 4:24–31', href: '/word/read?book=Exodus&chapter=4' },
    status: 'ready',
    notes: [
      { title: 'The narrative verb', body: 'The scene moves by short wayyiqtol verbs, each built on וַי plus a prefix form. Each names a past event, and the sequence carries the action forward. The waw takes a vocal shewa, and the verb is stressed on the syllable after it.' },
    ],
    steps: [
      {
        title: 'The narrative verb',
        body: 'Most story verbs here open with וַי and a prefix form. This is the wayyiqtol, the backbone of Hebrew narrative. Read each as a simple past event.',
        lines: [
          { form: 'וַיְהִי', sound: 'vai-hee', gloss: 'and it happened', note: 'from to be', href: '/lexicon/H1961' },
          { form: 'וַיִּפְגְּשֵׁהוּ', sound: 'vay-yif-she-hoo', gloss: 'and he met him', href: '/lexicon/H6298' },
          { form: 'וַיְבַקֵּשׁ', sound: 'vay-va-kesh', gloss: 'and he sought', href: '/lexicon/H1245' },
        ],
      },
      {
        title: 'The scene',
        body: 'The road and the lodging place set the scene. The LORD meets Moses there and seeks to put him to death.',
        lines: [
          { form: 'בַדֶּרֶךְ', sound: 'va-de-rekh', gloss: 'on the way', href: '/lexicon/H1870' },
          { form: 'בַּמָּלוֹן', sound: 'ba-ma-lon', gloss: 'at the lodging place', href: '/lexicon/H4411' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', note: 'read a-do-nai', href: '/lexicon/H3068' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the opening וַי on a verb usually signal in this narrative?', answer: 'It marks a past narrative event, the wayyiqtol.' },
      { prompt: 'How is יְהוָה read aloud here?', answer: 'It is read a-do-nai, the LORD.' },
    ],
  },
  {
    slug: 'exod-5-1',
    title: 'Pharaoh asks who the LORD is',
    aim: 'Notice the imperative and the jussive wish in the request Moses and Aaron bring to Pharaoh.',
    practices: ['Read שַׁלַּח and note its short a vowels.', 'Say the phrase עַמִּי twice.'],
    passage: { reference: 'Exodus 5:1–9', href: '/word/read?book=Exodus&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'Command and wish', body: 'A bare imperative gives a direct command, as in שַׁלַּח, send. A prefixed וְ with a short form can express a wish or purpose, as in וְיָחֹגּוּ, that they may celebrate. Gesenius–Kautzsch–Cowley treats these under the imperative and jussive.' },
    ],
    steps: [
      {
        title: 'The command',
        body: 'The LORD\'s message opens with a direct command, then a wished result.',
        lines: [
          { form: 'שַׁלַּח', sound: 'shal-lakh', gloss: 'send', note: 'imperative', href: '/lexicon/H7971' },
          { form: 'עַמִּי', sound: 'a-mee', gloss: 'my people', href: '/lexicon/H5971' },
          { form: 'וְיָחֹגּוּ', sound: 've-ya-kho-goo', gloss: 'that they may celebrate', href: '/lexicon/H2287' },
        ],
      },
      {
        title: 'Pharaoh\'s answer',
        body: 'Pharaoh answers with a question and a flat refusal.',
        lines: [
          { form: 'מִי', sound: 'mee', gloss: 'who?', href: '/lexicon/H4310' },
          { form: 'לֹא יָדַעְתִּי', sound: 'lo ya-da-tee', gloss: 'I do not know' },
          { form: 'לֹא אֲשַׁלֵּחַ', sound: 'lo a-sha-le-akh', gloss: 'I will not let go' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of verb is שַׁלַּח?', answer: 'It is an imperative, a direct command to send.' },
      { prompt: 'What does the prefixed וְ on וְיָחֹגּוּ add?', answer: 'It adds a wished result, that they may celebrate.' },
    ],
  },
  {
    slug: 'exod-5-10',
    title: 'Straw without a reduction',
    aim: 'See how a participle describes ongoing action and how אֵין expresses there is not.',
    practices: ['Read נֹתֵן and note the holem.', 'Say אֵינֶנִּי slowly.'],
    passage: { reference: 'Exodus 5:10–18', href: '/word/read?book=Exodus&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'Ongoing action', body: 'A participle names the one doing the action and often carries a present sense. With אֵין, there is not, it states what is not being done. Davidson describes the participle this way in its simple stem.' },
    ],
    steps: [
      {
        title: 'What Pharaoh is not doing',
        body: 'The participle נֹתֵן follows אֵינֶנִּי to say Pharaoh is not giving straw.',
        lines: [
          { form: 'אֵינֶנִּי', sound: 'e-ne-nee', gloss: 'I am not', href: '/lexicon/H369' },
          { form: 'נֹתֵן', sound: 'no-ten', gloss: 'giving', note: 'participle', href: '/lexicon/H5414' },
          { form: 'תֶּבֶן', sound: 'te-ven', gloss: 'straw', href: '/lexicon/H8401' },
        ],
      },
      {
        title: 'The people scatter',
        body: 'The people go out through all the land to gather stubble.',
        lines: [
          { form: 'וַיָּפֶץ', sound: 'vay-ya-fets', gloss: 'and he scattered', href: '/lexicon/H6327' },
          { form: 'הָעָם', sound: 'ha-am', gloss: 'the people', href: '/lexicon/H5971' },
          { form: 'לְקֹשֵׁשׁ', sound: 'le-ko-shesh', gloss: 'to gather', href: '/lexicon/H7197' },
        ],
      },
    ],
    checks: [
      { prompt: 'What sense does the participle נֹתֵן carry after אֵינֶנִּי?', answer: 'It states an ongoing action, that Pharaoh is not giving straw.' },
      { prompt: 'What does אֵין mean on its own?', answer: 'It means there is not or is not.' },
    ],
  },
  {
    slug: 'exod-5-19',
    title: 'The foremen turn back to Moses',
    aim: 'Recognize the infinitive construct with a preposition and the suffix that marks its subject.',
    practices: ['Read בְּצֵאתָם and separate the prefix and suffix.', 'Say לְדַבֵּר twice.'],
    passage: { reference: 'Exodus 5:19–23', href: '/word/read?book=Exodus&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'Infinitive with a suffix', body: 'An infinitive construct can take a preposition before it and a pronoun suffix after it. The suffix marks the subject of the action. So בְּצֵאתָם means when they came out, and לְהָרְגֵנוּ means to kill us. Harper presents these forms with their suffixes.' },
    ],
    steps: [
      {
        title: 'When they came out',
        body: 'The preposition ב plus the infinitive plus the suffix builds a time clause.',
        lines: [
          { form: 'בְּצֵאתָם', sound: 'be-tse-tam', gloss: 'when they came out', note: 'infinitive with suffix', href: '/lexicon/H3318' },
          { form: 'מֵאֵת', sound: 'me-ayt', gloss: 'from', href: '/lexicon/H854' },
          { form: 'פַּרְעֹה', sound: 'par-o', gloss: 'Pharaoh', href: '/lexicon/H6547' },
        ],
      },
      {
        title: 'Moses complains',
        body: 'Moses returns to the LORD and asks why he was sent.',
        lines: [
          { form: 'וַיָּשָׁב', sound: 'vay-ya-shav', gloss: 'and he returned', href: '/lexicon/H7725' },
          { form: 'לָמָּה', sound: 'lam-ma', gloss: 'why?', href: '/lexicon/H4100' },
          { form: 'שְׁלַחְתָּנִי', sound: 'she-lakh-ta-nee', gloss: 'you sent me', href: '/lexicon/H7971' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the suffix in בְּצֵאתָם tell you?', answer: 'It marks the subject, so the clause means when they came out.' },
      { prompt: 'What does the preposition before an infinitive construct do?', answer: 'It sets the infinitive in a phrase such as when or to.' },
    ],
  },
  {
    slug: 'exod-6-1',
    title: 'The LORD speaks to Moses',
    aim: 'Learn the independent pronoun אֲנִי and how it identifies the speaker.',
    practices: ['Read אֲנִי יְהוָה aloud and note the pronoun before the divine name.', 'Find the pronoun in וַאֲנִי עֲרַל שְׂפָתָיִם.'],
    passage: { reference: 'Exodus 6:1–13', href: '/word/read?book=Exodus&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'The pronoun אֲנִי', body: 'אֲנִי means I. It often stands before a name or title to say who is speaking: אֲנִי יְהוָה, I am the LORD. The pronoun is not always required, but it adds emphasis.' },
    ],
    steps: [
      {
        title: 'Hear the speaker',
        body: 'In Exodus 6:2 the LORD answers Moses and names himself.',
        lines: [
          { form: 'אֲנִי', sound: 'a-nee', gloss: 'I', note: 'First person singular pronoun.', href: '/lexicon/H589' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'LORD', note: 'The covenant name, read a-do-nai.', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'The same pronoun in Moses\' mouth',
        body: 'In Exodus 6:12 Moses speaks of himself with the same pronoun, joined by waw.',
        lines: [
          { form: 'וַאֲנִי', sound: 'wa-a-nee', gloss: 'and I', note: 'וְ plus אֲנִי.', href: '/lexicon/H589' },
          { form: 'עֲרַל', sound: 'a-ral', gloss: 'uncircumcised', href: '/lexicon/H6189' },
          { form: 'שְׂפָתָיִם', sound: 'se-fa-ta-yim', gloss: 'lips', href: '/lexicon/H8193' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֲנִי mean?', answer: 'It means I.' },
      { prompt: 'In אֲנִי יְהוָה, which word is the pronoun?', answer: 'אֲנִי is the pronoun, and יְהוָה is the name.' },
    ],
  },
  {
    slug: 'exod-6-14',
    title: 'These are the heads of families',
    aim: 'Learn the demonstrative אֵלֶּה and how it introduces a list.',
    practices: ['Read אֵלֶּה רָאשֵׁי בֵית אֲבֹתָם and point to the list that follows.', 'Compare אֵלֶּה מִשְׁפְּחֹת רְאוּבֵן with אֵלֶּה מִשְׁפְּחֹת שִׁמְעוֹן.'],
    passage: { reference: 'Exodus 6:14–27', href: '/word/read?book=Exodus&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'The demonstrative אֵלֶּה', body: 'אֵלֶּה means these. It stands before a noun to point to what follows, often a list of names or families. The noun after it is usually definite or construct.' },
    ],
    steps: [
      {
        title: 'A heading for the list',
        body: 'Exodus 6:14 opens the genealogy with a demonstrative and a construct phrase.',
        lines: [
          { form: 'אֵלֶּה', sound: 'el-le', gloss: 'these', note: 'Plural demonstrative.', href: '/lexicon/H428' },
          { form: 'רָאשֵׁי', sound: 'ra-shey', gloss: 'heads of', note: 'Construct plural of רֹאשׁ.', href: '/lexicon/H7218' },
          { form: 'בֵית', sound: 'vet', gloss: 'house of', note: 'Construct of בַּיִת.', href: '/lexicon/H1004' },
        ],
      },
      {
        title: 'The same word closes a list',
        body: 'At the end of the Reuben list, אֵלֶּה points back to the families just named.',
        lines: [
          { form: 'מִשְׁפְּחֹת', sound: 'mish-pe-khot', gloss: 'families of', note: 'Construct plural.', href: '/lexicon/H4940' },
          { form: 'רְאוּבֵן', sound: 're-u-ven', gloss: 'Reuben', href: '/lexicon/H7205' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֵלֶּה mean?', answer: 'It means these.' },
      { prompt: 'Does אֵלֶּה come before or after the list it points to?', answer: 'It can come before the list, as in אֵלֶּה רָאשֵׁי, or after it, as in אֵלֶּה מִשְׁפְּחֹת.' },
    ],
  },
  {
    slug: 'exod-6-28',
    title: 'On the day the LORD spoke',
    aim: 'Learn the temporal phrase בְּיוֹם with a following verb.',
    practices: ['Read בְּיוֹם דִּבֶּר יְהוָה and note the order of preposition, noun, and verb.', 'Find the same preposition בְּ on בְּאֶרֶץ in the same verse.'],
    passage: { reference: 'Exodus 6:28–30', href: '/word/read?book=Exodus&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'The phrase בְּיוֹם', body: 'בְּיוֹם means on the day of. It is followed by a clause that tells what happened on that day: בְּיוֹם דִּבֶּר יְהוָה, on the day the LORD spoke. The preposition בְּ is prefixed to יוֹם.' },
    ],
    steps: [
      {
        title: 'A time phrase opens the verse',
        body: 'Exodus 6:28 begins with a prefixed preposition and a noun, then a verb clause.',
        lines: [
          { form: 'בְּיוֹם', sound: 'be-yom', gloss: 'on the day of', note: 'בְּ plus יוֹם.', href: '/lexicon/H3117' },
          { form: 'דִּבֶּר', sound: 'di-ber', gloss: 'spoke', href: '/lexicon/H1696' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'The same preposition on a place',
        body: 'The verse ends with another prefixed בְּ, this time on a place.',
        lines: [
          { form: 'בְּאֶרֶץ', sound: 'be-e-rets', gloss: 'in the land of', note: 'בְּ plus אֶרֶץ.', href: '/lexicon/H776' },
          { form: 'מִצְרָיִם', sound: 'mits-ra-yim', gloss: 'Egypt', href: '/lexicon/H4714' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does בְּיוֹם mean?', answer: 'It means on the day of.' },
      { prompt: 'Which word carries the preposition in בְּיוֹם?', answer: 'The preposition בְּ is prefixed to the noun יוֹם.' },
    ],
  },
  {
    slug: 'exod-7-1',
    title: 'I have made you God to Pharaoh',
    aim: 'Learn the perfect with a pronominal object suffix on נְתַתִּיךָ.',
    practices: ['Read נְתַתִּיךָ and separate the verb from the suffix.', 'Find the same suffix on אָחִיךָ and נְבִיאֶךָ.'],
    passage: { reference: 'Exodus 7:1–7', href: '/word/read?book=Exodus&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Object suffix on a perfect', body: 'A perfect verb can carry a pronominal object suffix. In נְתַתִּיךָ, I have given you, the ending ־ךָ adds you to the verb. The same suffix appears on nouns: אָחִיךָ, your brother.' },
    ],
    steps: [
      {
        title: 'The verb and its suffix',
        body: 'The LORD speaks to Moses in Exodus 7:1.',
        lines: [
          { form: 'נְתַתִּיךָ', sound: 'ne-ta-tee-kha', gloss: 'I have given you', note: 'Perfect first singular with second masculine singular suffix.', href: '/lexicon/H5414' },
          { form: 'אֱלֹהִים', sound: 'e-lo-him', gloss: 'God', href: '/lexicon/H430' },
          { form: 'לְפַרְעֹה', sound: 'le-far-o', gloss: 'to Pharaoh', href: '/lexicon/H6547' },
        ],
      },
      {
        title: 'The same suffix on nouns',
        body: 'Two nouns in the same verse carry the same second masculine singular suffix.',
        lines: [
          { form: 'אָחִיךָ', sound: 'a-khee-kha', gloss: 'your brother', note: 'אָח with suffix ־ךָ.', href: '/lexicon/H251' },
          { form: 'נְבִיאֶךָ', sound: 'ne-vee-e-kha', gloss: 'your prophet', note: 'נָבִיא with suffix ־ךָ.', href: '/lexicon/H5030' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending ־ךָ add in נְתַתִּיךָ?', answer: 'It adds the object you, so the form means I have given you.' },
      { prompt: 'Which two nouns in Exodus 7:1 carry the same suffix?', answer: 'אָחִיךָ and נְבִיאֶךָ both carry the second masculine singular suffix.' },
    ],
  },
  {
    slug: 'exod-7-8',
    title: 'The LORD commands Moses and Aaron',
    aim: 'Recognize the waw-consecutive imperfect and its narrative force.',
    practices: ['Reading the waw-consecutive imperfect aloud', 'Tracing the narrative sequence in Exodus 7:8–13'],
    passage: { reference: 'Exodus 7:8–13', href: '/word/read?book=Exodus&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Waw-consecutive imperfect', body: 'The form וַיֹּאמֶר begins with waw plus a doubled prefix and a short vowel. This is the waw-consecutive imperfect, which advances narrative action. Gesenius–Kautzsch–Cowley describes it as the usual narrative tense.' },
    ],
    steps: [
      {
        title: 'Hear the narrative form',
        body: 'The waw-consecutive imperfect carries the story forward. Read these forms aloud and notice the waw with dagesh in the prefix.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
          { form: 'וַיָּבֹא', sound: 'va-ya-vo', gloss: 'and he came', href: '/lexicon/H935' },
          { form: 'וַיַּעַשׂוּ', sound: 'va-ya-a-su', gloss: 'and they did', href: '/lexicon/H6213' },
        ],
      },
      {
        title: 'The LORD speaks to Moses and Aaron',
        body: 'The verse opens with the narrative form. The LORD speaks to Moses and Aaron.',
        lines: [
          { form: 'וַיֹּאמֶר יְהוָה', sound: 'va-yo-mer a-do-nai', gloss: 'and the lord said' },
          { form: 'אֶל מֹשֶׁה', sound: 'el mo-she', gloss: 'to moses' },
          { form: 'וְאֶל אַהֲרֹן', sound: 've-el a-ha-ron', gloss: 'and to Aaron' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the waw-consecutive imperfect typically do in narrative?', answer: 'It advances the narrative action.' },
      { prompt: 'In וַיֹּאמֶר, what does the waw with dagesh signal?', answer: 'It marks the waw-consecutive imperfect form.' },
    ],
  },
  {
    slug: 'exod-7-14',
    title: 'The heart of Pharaoh is heavy',
    aim: 'Recognize the qal perfect and its use in a stative clause.',
    practices: ['Reading the qal perfect aloud', 'Identifying the subject and predicate in a verbless clause'],
    passage: { reference: 'Exodus 7:14–25', href: '/word/read?book=Exodus&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Qal perfect', body: 'The form כָּבֵד is a qal perfect, third masculine singular, from a stative root. It describes a state: the heart of Pharaoh is heavy. BDB lists this root with the sense \'be heavy, be weighty.\'' },
    ],
    steps: [
      {
        title: 'A stative perfect',
        body: 'The qal perfect can describe a state rather than an action. Read these forms and notice the subject that follows.',
        lines: [
          { form: 'כָּבֵד', sound: 'ka-ved', gloss: 'is heavy', href: '/lexicon/H3515' },
          { form: 'לֵב פַּרְעֹה', sound: 'lev par-o', gloss: 'the heart of Pharaoh' },
          { form: 'מֵאֵן', sound: 'me-en', gloss: 'he refuses', href: '/lexicon/H3985' },
        ],
      },
      {
        title: 'The LORD explains the sign',
        body: 'The LORD tells Moses that Pharaoh\'s heart is heavy and that he refuses to send the people.',
        lines: [
          { form: 'וַיֹּאמֶר יְהוָה', sound: 'va-yo-mer a-do-nai', gloss: 'and the lord said' },
          { form: 'אֶל מֹשֶׁה', sound: 'el mo-she', gloss: 'to moses' },
          { form: 'לְשַׁלַּח הָעָם', sound: 'le-sha-lakh ha-am', gloss: 'to send the people' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the qal perfect כָּבֵד describe here?', answer: 'It describes a state: the heart of Pharaoh is heavy.' },
      { prompt: 'Who is the subject of the clause כָּבֵד לֵב פַּרְעֹה?', answer: 'The subject is לֵב פַּרְעֹה, the heart of Pharaoh.' },
    ],
  },
  {
    slug: 'exod-8-1',
    title: 'The LORD sends Moses to Pharaoh',
    aim: 'Recognize the imperative and its use in a command.',
    practices: ['Reading imperative forms aloud', 'Finding the command in a speech'],
    passage: { reference: 'Exodus 8:1–15', href: '/word/read?book=Exodus&chapter=8' },
    status: 'ready',
    notes: [
      { title: 'Imperative', body: 'The form בֹּא is a qal imperative, second masculine singular. It gives a direct command: go in. Davidson notes that the imperative is used for positive commands.' },
    ],
    steps: [
      {
        title: 'A direct command',
        body: 'The imperative gives a command. Read these forms and notice the short, clipped sound of the imperative.',
        lines: [
          { form: 'בֹּא', sound: 'bo', gloss: 'go in', href: '/lexicon/H935' },
          { form: 'שַׁלַּח', sound: 'sha-l-lakh', gloss: 'send', href: '/lexicon/H7971' },
          { form: 'וְאָמַרְתָּ', sound: 've-a-mar-ta', gloss: 'and you shall say', href: '/lexicon/H559' },
        ],
      },
      {
        title: 'The message to Pharaoh',
        body: 'The LORD commands Moses to go to Pharaoh and to speak in his name.',
        lines: [
          { form: 'אֶל פַּרְעֹה', sound: 'el par-o', gloss: 'to pharaoh' },
          { form: 'כֹּה אָמַר יְהוָה', sound: 'ko a-mar a-do-nai', gloss: 'thus says the lord' },
          { form: 'עַמִּי', sound: 'a-mi', gloss: 'my people', href: '/lexicon/H5971' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the imperative form בֹּא express?', answer: 'It expresses a direct command: go in.' },
      { prompt: 'To whom is the command בֹּא addressed?', answer: 'It is addressed to Moses.' },
    ],
  },
  {
    slug: 'exod-8-16',
    title: 'The magicians cannot produce gnats',
    aim: 'Recognize the negative particle לֹא with a perfect verb.',
    practices: ['Reading a negated clause aloud', 'Identifying the verb after לֹא'],
    passage: { reference: 'Exodus 8:16–24', href: '/word/read?book=Exodus&chapter=8' },
    status: 'ready',
    notes: [
      { title: 'Negation with לֹא', body: 'The particle לֹא negates a clause. With a perfect verb it denies a completed action. Harper notes that לֹא is the usual negative for facts and statements.' },
    ],
    steps: [
      {
        title: 'A negated action',
        body: 'The negative particle stands before the verb. Read these forms and notice the order.',
        lines: [
          { form: 'וְלֹא', sound: 've-lo', gloss: 'and not', href: '/lexicon/H3808' },
          { form: 'יָכֹלוּ', sound: 'ya-kho-lu', gloss: 'they were able', href: '/lexicon/H3201' },
          { form: 'לְהוֹצִיא', sound: 'le-ho-tsi', gloss: 'to bring out', href: '/lexicon/H3318' },
        ],
      },
      {
        title: 'The magicians fail',
        body: 'The magicians try to bring out the gnats, but they are not able.',
        lines: [
          { form: 'הַחַרְטֻמִּים', sound: 'ha-khar-tum-mim', gloss: 'the magicians', href: '/lexicon/H2748' },
          { form: 'בְּלָטֵיהֶם', sound: 'be-la-te-hem', gloss: 'by their secret arts', href: '/lexicon/H3909' },
          { form: 'אֶת הַכִּנִּים', sound: 'et ha-kin-nim', gloss: 'the gnats' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does לֹא do in the clause וְלֹא יָכֹלוּ?', answer: 'It negates the verb, so the clause means \'and they were not able.\'' },
      { prompt: 'What were the magicians unable to do?', answer: 'They were unable to bring out the gnats.' },
    ],
  },
  {
    slug: 'exod-8-25',
    title: 'Pharaoh calls Moses and Aaron',
    aim: 'Meet the plural imperative and the plural suffix on לֵאלֹהֵיכֶם in Pharaoh\'s limited permission.',
    practices: ['Say the plural command לְכוּ and then זִבְחוּ aloud.', 'Point out the phrase בָּאָרֶץ and give its gloss.'],
    passage: { reference: 'Exodus 8:25–32', href: '/word/read?book=Exodus&chapter=8' },
    status: 'ready',
    notes: [
      { title: 'A limited permission', body: 'Pharaoh summons Moses and Aaron and gives a limited permission: go, sacrifice to your God, but stay in the land. The imperative לְכוּ is plural, addressed to both men, and the noun לֵאלֹהֵיכֶם carries a second-person masculine plural suffix, \'your God\'. Both forms speak to the two brothers together.' },
    ],
    steps: [
      {
        title: 'The summons',
        body: 'The narrative opens with a waw-consecutive verb, then names the king and the two brothers.',
        lines: [
          { form: 'וַיִּקְרָא', sound: 'va-yiq-ra', gloss: 'and he called', href: '/lexicon/H7121' },
          { form: 'פַּרְעֹה', sound: 'par-o', gloss: 'Pharaoh', href: '/lexicon/H6547' },
          { form: 'אֶל', sound: 'el', gloss: 'to', href: '/lexicon/H413' },
        ],
      },
      {
        title: 'The command',
        body: 'The imperative is plural, addressed to both men. The last phrase locates the sacrifice.',
        lines: [
          { form: 'לְכוּ', sound: 'le-khoo', gloss: 'go', href: '/lexicon/H3212' },
          { form: 'זִבְחוּ', sound: 'ziv-khoo', gloss: 'sacrifice', href: '/lexicon/H2076' },
          { form: 'לֵאלֹהֵיכֶם', sound: 'le-lo-hei-khem', gloss: 'to your God', href: '/lexicon/H430' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Pharaoh tell Moses and Aaron to do?', answer: 'He tells them to go and sacrifice to their God in the land.' },
      { prompt: 'Is לְכוּ singular or plural?', answer: 'It is plural, since it is spoken to Moses and Aaron together.' },
    ],
  },
  {
    slug: 'exod-9-1',
    title: 'A message for Pharaoh about the livestock',
    aim: 'Notice the purpose clause with וְיַעַבְדֻנִי and the announced plague on livestock.',
    practices: ['Read the command שַׁלַּח אֶת עַמִּי and the purpose clause after it.', 'List the animals named with the preposition בַּ.'],
    passage: { reference: 'Exodus 9:1–7', href: '/word/read?book=Exodus&chapter=9' },
    status: 'ready',
    notes: [
      { title: 'A command with a purpose', body: 'The LORD sends Moses to Pharaoh with a fixed formula: thus says the LORD, the God of the Hebrews. The command to release the people is followed by a verb with the conjunction and a suffix, וְיַעַבְדֻנִי, so that they may serve me. The suffix refers to the LORD. Gesenius–Kautzsch–Cowley treats such clauses as expressing purpose.' },
    ],
    steps: [
      {
        title: 'The messenger formula',
        body: 'The speech begins with the command to go, then the words to say.',
        lines: [
          { form: 'בֹּא', sound: 'bo', gloss: 'go in', href: '/lexicon/H935' },
          { form: 'אֶל', sound: 'el', gloss: 'to', href: '/lexicon/H413' },
          { form: 'פַּרְעֹה', sound: 'par-o', gloss: 'Pharaoh', href: '/lexicon/H6547' },
        ],
      },
      {
        title: 'Release and serve',
        body: 'The command is followed by a purpose clause with a prefixed conjunction and a suffix on the verb.',
        lines: [
          { form: 'שַׁלַּח', sound: 'sha-lakh', gloss: 'release', href: '/lexicon/H7971' },
          { form: 'אֶת', sound: 'et', gloss: '[object marker]', href: '/lexicon/H853' },
          { form: 'עַמִּי', sound: 'a-mi', gloss: 'my people', href: '/lexicon/H5971' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the LORD want Pharaoh to do with the people?', answer: 'He wants Pharaoh to release them so that they may serve him.' },
      { prompt: 'Whom does the suffix on וְיַעַבְדֻנִי refer to?', answer: 'It refers to the LORD, who is speaking.' },
    ],
  },
  {
    slug: 'exod-9-8',
    title: 'Soot thrown toward the sky',
    aim: 'Read the command to take handfuls of soot and see the boils spread.',
    practices: ['Say the plural command קְחוּ and the phrase מְלֹא חָפְנֵיכֶם.', 'Find the two places where the boils are said to break out.'],
    passage: { reference: 'Exodus 9:8–12', href: '/word/read?book=Exodus&chapter=9' },
    status: 'ready',
    notes: [
      { title: 'A plural command and its object', body: 'The LORD speaks to Moses and Aaron together, so the verb קְחוּ is plural. The object is a construct phrase, מְלֹא חָפְנֵיכֶם, the fullness of your handfuls. The word חָפְנֵיכֶם has a plural ending with the suffix your. The soot becomes dust that causes boils on man and beast.' },
    ],
    steps: [
      {
        title: 'Take and throw',
        body: 'Two plural commands open the scene, and the action is done before Pharaoh.',
        lines: [
          { form: 'קְחוּ', sound: 'qe-khoo', gloss: 'take', href: '/lexicon/H3947' },
          { form: 'מְלֹא', sound: 'me-lo', gloss: 'fullness of', href: '/lexicon/H4393' },
          { form: 'חָפְנֵיכֶם', sound: 'khof-nei-khem', gloss: 'your handfuls', href: '/lexicon/H2651' },
        ],
      },
      {
        title: 'The plague spreads',
        body: 'The dust becomes boils on people and animals throughout Egypt.',
        lines: [
          { form: 'לִשְׁחִין', sound: 'lish-khin', gloss: 'into boils', href: '/lexicon/H7822' },
          { form: 'פֹּרֵחַ', sound: 'po-re-akh', gloss: 'breaking out', href: '/lexicon/H6524' },
          { form: 'בָּאָדָם', sound: 'ba-a-dam', gloss: 'on man', href: '/lexicon/H120' },
        ],
      },
    ],
    checks: [
      { prompt: 'To whom is the command קְחוּ addressed?', answer: 'It is plural, addressed to Moses and Aaron together.' },
      { prompt: 'What happens to the soot?', answer: 'It becomes fine dust that causes boils on man and beast.' },
    ],
  },
  {
    slug: 'exod-9-13',
    title: 'The one who feared the word of the LORD',
    aim: 'Recognise the participle הַיָּרֵא with the article, used as a noun.',
    practices: ['Read the warning about the field.', 'Compare הַיָּרֵא with the clause וַאֲשֶׁר לֹא שָׂם לִבּוֹ.'],
    passage: { reference: 'Exodus 9:13–21', href: '/word/read?book=Exodus&chapter=9' },
    status: 'ready',
    notes: [
      { title: 'An articular participle as a noun', body: 'The form הַיָּרֵא is a qal participle with the definite article. With the article the participle can stand as a noun: \'the one who feared\' the word of the LORD. The next verse sets against him the one who did not set his heart on that word. Gesenius–Kautzsch–Cowley notes that a participle with the article may be used as a substantive.' },
    ],
    steps: [
      {
        title: 'The one who feared',
        body: 'The participle carries the article and names a person by what he did. Read it with the object it governs.',
        lines: [
          { form: 'הַיָּרֵא', sound: 'hai-ya-re', gloss: 'the one who feared', href: '/lexicon/H3372' },
          { form: 'דְּבַר', sound: 'de-var', gloss: 'word of', href: '/lexicon/H1697' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', note: 'read a-do-nai', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'The one who did not',
        body: 'The next verse names the opposite man with a relative clause. The contrast is between the one who feared the word and the one who did not.',
        lines: [
          { form: 'וַאֲשֶׁר', sound: 'va-a-sher', gloss: 'and whoever', href: '/lexicon/H834' },
          { form: 'לֹא שָׂם לִבּוֹ', sound: 'lo sam li-bo', gloss: 'did not set his heart' },
          { form: 'וַיַּעֲזֹב', sound: 'vai-ya-a-zov', gloss: 'and he left', href: '/lexicon/H5800' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is הַיָּרֵא used in this verse?', answer: 'It is a participle with the article used as a noun: the one who feared the word of the LORD.' },
      { prompt: 'Which clause in the next verse names the man who did not heed the word?', answer: 'וַאֲשֶׁר לֹא שָׂם לִבּוֹ אֶל דְּבַר יְהוָה, \'and whoever did not set his heart on the word of the LORD\'.' },
    ],
  },
  {
    slug: 'exod-9-22',
    title: 'The LORD rains hail on Egypt',
    aim: 'Recognise the Hiphil stem, which makes a verb causative, in וַיַּמְטֵר.',
    practices: ['Identify the waw-consecutive imperfect in a verse.', 'Read a short narrative clause aloud.'],
    passage: { reference: 'Exodus 9:22–35', href: '/word/read?book=Exodus&chapter=9' },
    status: 'ready',
    notes: [
      { title: 'The causative Hiphil', body: 'The form וַיַּמְטֵר is a Hiphil wayyiqtol of the verb \'to rain\'. The Hiphil presents the subject as the cause of the action: the LORD does not merely rain but causes the hail to fall. Davidson describes the Hiphil as the causative stem. The qal form וַיֵּט in the same verse is not causative.' },
    ],
    steps: [
      {
        title: 'The causative verb',
        body: 'Read the Hiphil form with its subject and its object, then the qal verb just before it.',
        lines: [
          { form: 'וַיַּמְטֵר', sound: 'va-yam-ter', gloss: 'and he caused to rain', href: '/lexicon/H4305' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', note: 'read a-do-nai', href: '/lexicon/H3068' },
          { form: 'בָּרָד', sound: 'ba-rad', gloss: 'hail', href: '/lexicon/H1259' },
        ],
      },
      {
        title: 'The qal verb beside it',
        body: 'The same verse has a qal wayyiqtol, which simply names the action. Read the two verbs together and note which one is causative.',
        lines: [
          { form: 'וַיֵּט', sound: 'va-yet', gloss: 'and he stretched out', href: '/lexicon/H5186' },
          { form: 'מַטֵּהוּ', sound: 'ma-te-hu', gloss: 'his staff', href: '/lexicon/H4294' },
          { form: 'נְטֵה', sound: 'ne-te', gloss: 'stretch out', href: '/lexicon/H5186' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is וַיַּמְטֵר, and what does that stem add to the meaning?', answer: 'It is Hiphil, the causative stem: the LORD caused the hail to fall.' },
      { prompt: 'Which verb in the same verse is qal rather than Hiphil?', answer: 'וַיֵּט, \'and he stretched out\', is qal.' },
    ],
  },
  {
    slug: 'exod-10-1',
    title: 'Pharaoh\'s servants question him',
    aim: 'Learn the interrogative particle הֲ and how it marks a question.',
    practices: ['Spot the interrogative הֲ before a word.', 'Read a question aloud with the correct tone.'],
    passage: { reference: 'Exodus 10:1–11', href: '/word/read?book=Exodus&chapter=10' },
    status: 'ready',
    notes: [
      { title: 'The interrogative הֲ', body: 'A prefixed הֲ can turn a statement into a question. In הֲטֶרֶם the הֲ comes before טֶרֶם, giving the sense \'not yet?\' Davidson notes this simple mark of interrogation.' },
    ],
    steps: [
      {
        title: 'See the question marker',
        body: 'The particle הֲ is attached to the following word. Here it precedes טֶרֶם.',
        lines: [
          { form: 'הֲטֶרֶם', sound: 'ha-te-rem', gloss: 'not yet?', href: '/lexicon/H2962' },
        ],
      },
      {
        title: 'Read the question in context',
        body: 'The servants ask Pharaoh a pointed question.',
        lines: [
          { form: 'הֲטֶרֶם תֵּדַע', sound: 'ha-te-rem te-da', gloss: 'do you not yet know?', note: 'הֲ marks the question; תֵּדַע is the verb \'you know\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefixed הֲ do to a clause?', answer: 'It marks the clause as a question.' },
      { prompt: 'In הֲטֶרֶם, what is the base word after הֲ?', answer: 'The base word is טֶרֶם, meaning \'not yet\'.' },
    ],
  },
  {
    slug: 'exod-10-12',
    title: 'The locusts cover the land',
    aim: 'Learn the wayyiqtol form of the verb \'to be\' and its use in narrative.',
    practices: ['Recognize וַיְהִי as a narrative form.', 'Read a short narrative sequence.'],
    passage: { reference: 'Exodus 10:12–20', href: '/word/read?book=Exodus&chapter=10' },
    status: 'ready',
    notes: [
      { title: 'The narrative form וַיְהִי', body: 'The form וַיְהִי is a waw-consecutive imperfect of the verb \'to be\'. It often introduces a new scene or event in narrative. Harper\'s grammar lists this common narrative form.' },
    ],
    steps: [
      {
        title: 'Meet the form',
        body: 'The verb \'to be\' appears here in a narrative sequence.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
        ],
      },
      {
        title: 'Read the sequence',
        body: 'The locusts arrive and cover the land.',
        lines: [
          { form: 'וַיַּעַל הָאַרְבֶּה', sound: 'vai-ya-al', gloss: 'and the locusts went up' },
          { form: 'וַיְכַס אֶת עֵין כָּל הָאָרֶץ', sound: 'vai-khas', gloss: 'and it covered the eye of all the land', note: 'וַיְכַס is another waw-consecutive imperfect.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the verb root of וַיְהִי?', answer: 'The root is היה, meaning \'to be\'.' },
      { prompt: 'What does וַיְהִי often do in narrative?', answer: 'It often introduces a new event or scene.' },
    ],
  },
  {
    slug: 'exod-10-21',
    title: 'Darkness over Egypt',
    aim: 'Learn the jussive form וְיָמֵשׁ and how it expresses a desired result.',
    practices: ['Identify a jussive after waw.', 'Read a short clause with a jussive.'],
    passage: { reference: 'Exodus 10:21–29', href: '/word/read?book=Exodus&chapter=10' },
    status: 'ready',
    notes: [
      { title: 'The jussive with waw', body: 'The form וְיָמֵשׁ is a jussive of the verb \'to feel\'. After waw, a jussive can express a desired or intended result. Gesenius–Kautzsch–Cowley treats this use of the jussive.' },
    ],
    steps: [
      {
        title: 'See the jussive form',
        body: 'The verb is short and follows waw. It expresses what should happen.',
        lines: [
          { form: 'וְיָמֵשׁ', sound: 've-ya-mesh', gloss: 'and let him feel', href: '/lexicon/H4959' },
        ],
      },
      {
        title: 'Read the clause',
        body: 'The darkness is so thick that it can be felt.',
        lines: [
          { form: 'וִיהִי חֹשֶׁךְ', sound: 'vee-hee', gloss: 'and let there be darkness' },
          { form: 'וְיָמֵשׁ חֹשֶׁךְ', sound: 've-ya-mesh kho-shekh', gloss: 'and let him feel darkness', note: 'The jussive וְיָמֵשׁ follows the waw.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of verb form is וְיָמֵשׁ?', answer: 'It is a jussive.' },
      { prompt: 'What does the jussive after waw often express?', answer: 'It often expresses a desired or intended result.' },
    ],
  },
]
