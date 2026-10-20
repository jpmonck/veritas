import type { CourseLesson } from './types'

export const hebrewGenesisMore6Lessons: CourseLesson[] = [
  {
    slug: 'gen-more6-37-1',
    title: 'A father\'s love and a tunic',
    aim: 'Recognize the definite direct object marker אֶת and the way a verb introduces a named subject.',
    practices: ['Find the word אֶת before a personal name.', 'Read the phrase וַיֵּשֶׁב יַעֲקֹב aloud.'],
    passage: { reference: 'Genesis 37:1–4', href: '/word/read?book=Genesis&chapter=37' },
    status: 'ready',
    notes: [
      { title: 'The object marker', body: 'Hebrew often puts אֶת before a definite direct object. In verse 3, אָהַב אֶת יוֹסֵף means \'loved Joseph.\' The marker itself is not translated. Gesenius–Kautzsch–Cowley treats it under the accusative sign.' },
    ],
    steps: [
      {
        title: 'Hear the opening',
        body: 'The story begins with a settled verb and its subject.',
        lines: [
          { form: 'וַיֵּשֶׁב', sound: 'vai-ye-shev', gloss: 'and he dwelt', href: '/lexicon/H3427' },
          { form: 'יַעֲקֹב', sound: 'ya-a-kov', gloss: 'Jacob', href: '/lexicon/H3290' },
        ],
      },
      {
        title: 'Mark the object',
        body: 'The verb \'love\' takes a marked object here.',
        lines: [
          { form: 'אָהַב', sound: 'a-hav', gloss: 'he loved', href: '/lexicon/H157' },
          { form: 'אֶת', sound: 'et', gloss: '(object marker)', href: '/lexicon/H854' },
          { form: 'יוֹסֵף', sound: 'yo-sef', gloss: 'Joseph', href: '/lexicon/H3130' },
        ],
      },
    ],
    checks: [
      { prompt: 'What word stands before the name Joseph as a direct object marker?', answer: 'The word is אֶת.' },
      { prompt: 'In verse 3, who is the subject of the verb אָהַב?', answer: 'The subject is יִשְׂרָאֵל, that is, Jacob.' },
    ],
  },
  {
    slug: 'gen-more6-37-5',
    title: 'A dream told to brothers',
    aim: 'Notice the narrative wayyiqtol form that carries the story forward.',
    practices: ['Spot the opening word וַיַּחֲלֹם.', 'Read the short speech of verse 6.'],
    passage: { reference: 'Genesis 37:5–8', href: '/word/read?book=Genesis&chapter=37' },
    status: 'ready',
    notes: [
      { title: 'The story verb', body: 'Many Hebrew narrative verbs begin with וַיִּקְטֹל. This form links events in sequence. In verse 5, וַיַּחֲלֹם means \'and he dreamed,\' and וַיַּגֵּד means \'and he told.\' Davidson describes this as the usual narrative tense.' },
    ],
    steps: [
      {
        title: 'The dream begins',
        body: 'The first verb sets the scene.',
        lines: [
          { form: 'וַיַּחֲלֹם', sound: 'vai-ya-kha-lom', gloss: 'and he dreamed', href: '/lexicon/H2492' },
          { form: 'יוֹסֵף', sound: 'yo-sef', gloss: 'Joseph', href: '/lexicon/H3130' },
          { form: 'חֲלוֹם', sound: 'kha-lom', gloss: 'a dream', href: '/lexicon/H2472' },
        ],
      },
      {
        title: 'He tells it',
        body: 'The next verb moves the action on.',
        lines: [
          { form: 'וַיַּגֵּד', sound: 'vai-ya-ged', gloss: 'and he told', href: '/lexicon/H5046' },
          { form: 'לְאֶחָיו', sound: 'le-e-khav', gloss: 'to his brothers', href: '/lexicon/H251' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the opening verb וַיַּחֲלֹם mean?', answer: 'It means \'and he dreamed.\'' },
      { prompt: 'Which word in verse 5 means \'and he told\'?', answer: 'The word is וַיַּגֵּד.' },
    ],
  },
  {
    slug: 'gen-more6-37-9',
    title: 'Sun, moon, and stars bowing',
    aim: 'See how a participle describes an ongoing action.',
    practices: ['Find the participle מִשְׁתַּחֲוִים.', 'Read the list of heavenly bodies.'],
    passage: { reference: 'Genesis 37:9–11', href: '/word/read?book=Genesis&chapter=37' },
    status: 'ready',
    notes: [
      { title: 'The participle', body: 'A participle names an action in progress. In verse 9, מִשְׁתַּחֲוִים means \'bowing down.\' It follows the list of sun, moon, and stars and tells what they are doing. Harper notes that the participle often carries this ongoing sense.' },
    ],
    steps: [
      {
        title: 'The heavenly bodies',
        body: 'The dream lists three created things.',
        lines: [
          { form: 'הַשֶּׁמֶשׁ', sound: 'hash-she-mesh', gloss: 'the sun', href: '/lexicon/H8121' },
          { form: 'וְהַיָּרֵחַ', sound: 've-hai-ya-re-akh', gloss: 'and the moon', href: '/lexicon/H3394' },
          { form: 'כּוֹכָבִים', sound: 'ko-kha-vim', gloss: 'stars', href: '/lexicon/H3556' },
        ],
      },
      {
        title: 'What they are doing',
        body: 'The participle closes the verse.',
        lines: [
          { form: 'מִשְׁתַּחֲוִים', sound: 'mish-ta-kha-vim', gloss: 'bowing down', href: '/lexicon/H7812' },
        ],
      },
    ],
    checks: [
      { prompt: 'What action does the participle מִשְׁתַּחֲוִים describe?', answer: 'It describes bowing down.' },
      { prompt: 'Which three things are said to bow in verse 9?', answer: 'The sun, the moon, and eleven stars.' },
    ],
  },
  {
    slug: 'gen-more6-37-12',
    title: 'Sent to find his brothers',
    aim: 'Recognize the imperative לְכָה and the imperfect with a suffix in the sending of Joseph.',
    practices: ['Find the form וְאֶשְׁלָחֲךָ.', 'Read the father\'s command in verse 14.'],
    passage: { reference: 'Genesis 37:12–17', href: '/word/read?book=Genesis&chapter=37' },
    status: 'ready',
    notes: [
      { title: 'The cohortative', body: 'לְכָה is an imperative, \'go\'. וְאֶשְׁלָחֲךָ is an imperfect with the second masculine singular suffix: \'and I will send you\'. The suffix is the object of the verb, not a cohortative ending. Gesenius–Kautzsch–Cowley treats the imperative and the imperfect with a suffix here.' },
    ],
    steps: [
      {
        title: 'The father speaks',
        body: 'Israel addresses Joseph.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'vai-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
          { form: 'יִשְׂרָאֵל', sound: 'yis-ra-el', gloss: 'Israel', href: '/lexicon/H3478' },
          { form: 'אֶל', sound: 'el', gloss: 'to', href: '/lexicon/H413' },
        ],
      },
      {
        title: 'Go and be sent',
        body: 'The call and the purpose stand together.',
        lines: [
          { form: 'לְכָה', sound: 'le-kha', gloss: 'go', href: '/lexicon/H3212' },
          { form: 'וְאֶשְׁלָחֲךָ', sound: 've-esh-la-kha-kha', gloss: 'that I may send you', href: '/lexicon/H7971' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the form וְאֶשְׁלָחֲךָ express?', answer: 'It expresses purpose or resolve, \'that I may send you.\'' },
      { prompt: 'Who is speaking in verse 13?', answer: 'Israel, that is, Jacob, is speaking.' },
    ],
  },
  {
    slug: 'gen-more6-37-18',
    title: 'Plotting against Joseph',
    aim: 'Learn to recognize the waw-consecutive imperfect and read the opening scene of Joseph\'s sale.',
    practices: ['Read וַיִּרְאוּ and וַיִּתְנַכְּלוּ aloud, noting the waw with patah and dagesh in the next letter.', 'Find the two waw-consecutive forms in Genesis 37:18 and say what each means.'],
    passage: { reference: 'Genesis 37:18–22', href: '/word/read?book=Genesis&chapter=37' },
    status: 'ready',
    notes: [
      { title: 'The waw-consecutive imperfect', body: 'A verb with וַיִּ־ or וַיַּ־ at the front is a waw-consecutive imperfect. It usually continues a narrative and is translated with past tense. The waw takes patah and the following letter takes dagesh when the form allows it. Gesenius–Kautzsch–Cowley describes this as the usual narrative tense.' },
    ],
    steps: [
      {
        title: 'See the pattern',
        body: 'In Genesis 37:18 the brothers see Joseph from a distance and plot against him. Both main verbs begin with וַיִּ־.',
        lines: [
          { form: 'וַיִּרְאוּ', sound: 'vai-yir-u', gloss: 'and they saw', note: 'waw-consecutive imperfect, third person masculine plural', href: '/lexicon/H7200' },
          { form: 'וַיִּתְנַכְּלוּ', sound: 'vai-yit-nakh-lu', gloss: 'and they plotted', note: 'waw-consecutive imperfect, third person masculine plural', href: '/lexicon/H5230' },
        ],
      },
      {
        title: 'Read the scene',
        body: 'The brothers see Joseph far off and plot to kill him before he comes near.',
        lines: [
          { form: 'מֵרָחֹק', sound: 'me-ra-khok', gloss: 'from a distance', href: '/lexicon/H7350' },
          { form: 'לַהֲמִיתוֹ', sound: 'la-ha-mee-to', gloss: 'to kill him', href: '/lexicon/H4191' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the waw at the start of וַיִּרְאוּ signal?', answer: 'It marks a waw-consecutive imperfect, which continues the narrative in past time.' },
      { prompt: 'How is וַיִּתְנַכְּלוּ translated in this verse?', answer: 'It is translated \'and they plotted\' against Joseph.' },
    ],
  },
  {
    slug: 'gen-more6-37-23',
    title: 'Joseph stripped and sold',
    aim: 'Notice the direct-object marker אֶת and read the account of Joseph being thrown into the pit and sold.',
    practices: ['Read Genesis 37:23 and point out each אֶת before a definite object.', 'Say the phrase וַיַּשְׁלִכוּ אֹתוֹ and explain what אֹתוֹ adds.'],
    passage: { reference: 'Genesis 37:23–28', href: '/word/read?book=Genesis&chapter=37' },
    status: 'ready',
    notes: [
      { title: 'The direct-object marker', body: 'The word אֶת (or its suffixed forms like אֹתוֹ) marks a definite direct object. It is not translated but shows which noun receives the action. BDB lists it as the sign of the definite direct object.' },
    ],
    steps: [
      {
        title: 'Find the marker',
        body: 'In Genesis 37:23 the brothers strip Joseph of his tunic. The marker appears before Joseph and before the tunic.',
        lines: [
          { form: 'וַיַּפְשִׁיטוּ', sound: 'vai-yaf-shee-tu', gloss: 'and they stripped', href: '/lexicon/H6584' },
          { form: 'אֶת יוֹסֵף', sound: 'et yo-sef', gloss: 'Joseph (direct object)', note: 'אֶת marks the definite direct object' },
        ],
      },
      {
        title: 'The pit and the sale',
        body: 'Joseph is thrown into an empty pit, then sold to Ishmaelite traders for twenty pieces of silver.',
        lines: [
          { form: 'וַיַּשְׁלִכוּ אֹתוֹ', sound: 'vai-yash-li-khu o-to', gloss: 'and they threw him', note: 'אֹתוֹ is the object marker with a third person masculine singular suffix' },
          { form: 'בְּעֶשְׂרִים כָּסֶף', sound: 'be-es-rim ka-sef', gloss: 'for twenty pieces of silver' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the function of אֶת in Genesis 37:23?', answer: 'It marks the definite direct object, here Joseph and his tunic.' },
      { prompt: 'What does אֹתוֹ add to וַיַּשְׁלִכוּ?', answer: 'It supplies the definite direct object \'him\' to the verb \'they threw\'.' },
    ],
  },
  {
    slug: 'gen-more6-37-29',
    title: 'Reuben\'s grief and Jacob\'s mourning',
    aim: 'Learn the infinitive absolute paired with a finite verb and read the aftermath of Joseph\'s disappearance.',
    practices: ['Read Genesis 37:33 and find the two forms of the root טרף.', 'Say the phrase טָרֹף טֹרַף and explain its force.'],
    passage: { reference: 'Genesis 37:29–36', href: '/word/read?book=Genesis&chapter=37' },
    status: 'ready',
    notes: [
      { title: 'Infinitive absolute with a finite verb', body: 'An infinitive absolute placed before a finite verb of the same root strengthens the statement. In Genesis 37:33 טָרֹף טֹרַף means \'he is surely torn in pieces.\' Davidson notes this emphatic use of the infinitive absolute.' },
    ],
    steps: [
      {
        title: 'The doubled root',
        body: 'Jacob recognizes the tunic and cries out that Joseph has been torn to pieces. The root טרף appears twice in a row.',
        lines: [
          { form: 'טָרֹף', sound: 'ta-rof', gloss: 'torn (infinitive absolute)', note: 'infinitive absolute of טרף', href: '/lexicon/H2963' },
          { form: 'טֹרַף', sound: 'to-raf', gloss: 'he has been torn', note: 'finite verb, here passive', href: '/lexicon/H2963' },
        ],
      },
      {
        title: 'Mourning for Joseph',
        body: 'Jacob tears his garments, puts sackcloth on his waist, and mourns for many days.',
        lines: [
          { form: 'וַיִּקְרַע', sound: 'vai-yik-ra', gloss: 'and he tore', href: '/lexicon/H7167' },
          { form: 'יָמִים רַבִּים', sound: 'ya-mim ra-bim', gloss: 'many days' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the pair טָרֹף טֹרַף express?', answer: 'The infinitive absolute strengthens the verb, giving the sense \'he is surely torn in pieces\'.' },
      { prompt: 'How does Jacob respond to the news of Joseph?', answer: 'He tears his garments, wears sackcloth, and mourns for many days.' },
    ],
  },
  {
    slug: 'gen-more6-38-1',
    title: 'Judah\'s sons born',
    aim: 'Notice the waw-consecutive with a feminine subject and read the birth notices of Judah\'s sons.',
    practices: ['Read Genesis 38:3–5 and point out each form beginning with וַתִּ־.', 'Say וַתַּהַר and וַתֵּלֶד and give their subjects.'],
    passage: { reference: 'Genesis 38:1–5', href: '/word/read?book=Genesis&chapter=38' },
    status: 'ready',
    notes: [
      { title: 'Waw-consecutive with a feminine verb', body: 'When the subject is feminine, the waw-consecutive imperfect begins with וַתִּ־ or וַתַּ־. The waw takes patah and the prefixed ת marks the feminine. Harper\'s grammar describes this feminine narrative form.' },
    ],
    steps: [
      {
        title: 'Birth notices',
        body: 'In Genesis 38:3–5 the subject is Judah\'s wife. Each birth is told with a feminine waw-consecutive verb.',
        lines: [
          { form: 'וַתַּהַר', sound: 'vat-ta-har', gloss: 'and she conceived', note: 'waw-consecutive imperfect, third person feminine singular', href: '/lexicon/H2029' },
          { form: 'וַתֵּלֶד', sound: 'vat-te-led', gloss: 'and she bore', note: 'waw-consecutive imperfect, third person feminine singular', href: '/lexicon/H3205' },
        ],
      },
      {
        title: 'Naming the sons',
        body: 'The sons are named Er, Onan, and Shelah. The naming is also told with a feminine verb.',
        lines: [
          { form: 'וַתִּקְרָא', sound: 'vat-tik-ra', gloss: 'and she called', href: '/lexicon/H7121' },
          { form: 'שְׁמוֹ', sound: 'she-mo', gloss: 'his name', href: '/lexicon/H8034' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefixed ת in וַתַּהַר show?', answer: 'It marks the verb as third person feminine singular, agreeing with Judah\'s wife as subject.' },
      { prompt: 'Which three sons are named in Genesis 38:3–5?', answer: 'Er, Onan, and Shelah.' },
    ],
  },
  {
    slug: 'gen-more6-38-6',
    title: 'Judah takes a wife for Er',
    aim: 'Read a short narrative clause and see how a name and a relationship word sit in a sentence.',
    practices: ['Say the clause וַיִּקַּח יְהוּדָה אִשָּׁה aloud.', 'Point to the word that names the woman.'],
    passage: { reference: 'Genesis 38:6–11', href: '/word/read?book=Genesis&chapter=38' },
    status: 'ready',
    notes: [
      { title: 'A verb first, then who and for whom', body: 'Hebrew narrative often opens with a verb, then the subject, then the object. Here the verb comes first, Judah follows as the one acting, and the woman is what he took. The prefixed ל on the name marks the person for whom she was taken. Gesenius–Kautzsch–Cowley describes this verb-first order in narrative.' },
    ],
    steps: [
      {
        title: 'The opening verb',
        body: 'The first word carries the action and the story moves from there.',
        lines: [
          { form: 'וַיִּקַּח', sound: 'vai-yi-kakh', gloss: 'and he took', href: '/lexicon/H3947' },
        ],
      },
      {
        title: 'Subject and object',
        body: 'After the verb comes the man acting, then the woman taken.',
        lines: [
          { form: 'יְהוּדָה', sound: 'ye-hoo-dah', gloss: 'Judah', href: '/lexicon/H3063' },
          { form: 'אִשָּׁה', sound: 'ish-shah', gloss: 'a woman', href: '/lexicon/H802' },
        ],
      },
      {
        title: 'For whom',
        body: 'The prefixed ל points to the person on whose behalf she was taken.',
        lines: [
          { form: 'לְעֵר', sound: 'le-er', gloss: 'for Er', href: '/lexicon/H6147' },
        ],
      },
    ],
    checks: [
      { prompt: 'In וַיִּקַּח יְהוּדָה אִשָּׁה, which word names the one acting?', answer: 'יְהוּדָה, placed right after the opening verb.' },
      { prompt: 'What does the ל on לְעֵר tell you?', answer: 'It marks Er as the one for whom the woman was taken.' },
    ],
  },
  {
    slug: 'gen-more6-38-12',
    title: 'Tamar removes her widow\'s garments',
    aim: 'Notice how a prefixed preposition and a following noun work together in a short phrase.',
    practices: ['Read וַתָּסַר בִּגְדֵי אַלְמְנוּתָהּ slowly.', 'Find the word that means her widowhood.'],
    passage: { reference: 'Genesis 38:12–19', href: '/word/read?book=Genesis&chapter=38' },
    status: 'ready',
    notes: [
      { title: 'A noun joined to a noun', body: 'Two nouns can stand side by side, the second narrowing the first. Here the garments are identified by the word that follows: garments of her widowhood. The final suffix on that second noun means her. BDB lists this pairing under the noun for garments.' },
    ],
    steps: [
      {
        title: 'The action',
        body: 'The opening word tells what she did with the garments.',
        lines: [
          { form: 'וַתָּסַר', sound: 'vat-tah-sar', gloss: 'and she removed', href: '/lexicon/H5493' },
        ],
      },
      {
        title: 'Garments and whose',
        body: 'The noun for garments is followed by the noun that specifies them, with a suffix meaning her.',
        lines: [
          { form: 'בִּגְדֵי', sound: 'big-day', gloss: 'garments of', href: '/lexicon/H899' },
          { form: 'אַלְמְנוּתָהּ', sound: 'al-me-noo-tah', gloss: 'her widowhood', href: '/lexicon/H491' },
        ],
      },
      {
        title: 'Putting it back on',
        body: 'Later in the scene the same pairing returns as she dresses again.',
        lines: [
          { form: 'וַתִּלְבַּשׁ', sound: 'vat-til-bash', gloss: 'and she put on', href: '/lexicon/H3847' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the suffix on אַלְמְנוּתָהּ add?', answer: 'It means her, so the phrase is her widowhood.' },
      { prompt: 'Which word in the phrase tells you what kind of garments they are?', answer: 'אַלְמְנוּתָהּ, the noun that follows בִּגְדֵי and narrows it.' },
    ],
  },
  {
    slug: 'gen-more6-38-20',
    title: 'The pledge is not found',
    aim: 'See how a purpose clause is built with ל plus an infinitive.',
    practices: ['Say לָקַחַת הָעֵרָבוֹן together.', 'Name the word that means the pledge.'],
    passage: { reference: 'Genesis 38:20–23', href: '/word/read?book=Genesis&chapter=38' },
    status: 'ready',
    notes: [
      { title: 'To take: purpose with ל', body: 'A prefixed ל on an infinitive states the purpose of an action. Judah sent the kid in order to take back the pledge. The definite article on the following noun marks the pledge as the known one from the earlier scene. Davidson notes this use of ל with the infinitive.' },
    ],
    steps: [
      {
        title: 'The sending',
        body: 'The opening verb sets up the errand.',
        lines: [
          { form: 'וַיִּשְׁלַח', sound: 'vai-yish-lakh', gloss: 'and he sent', href: '/lexicon/H7971' },
        ],
      },
      {
        title: 'Purpose',
        body: 'The ל with the infinitive gives the reason for the sending.',
        lines: [
          { form: 'לָקַחַת', sound: 'lah-ka-khat', gloss: 'to take', href: '/lexicon/H3947' },
          { form: 'הָעֵרָבוֹן', sound: 'hah-e-rah-von', gloss: 'the pledge', href: '/lexicon/H6162' },
        ],
      },
      {
        title: 'The outcome',
        body: 'The sentence ends by reporting that the errand failed.',
        lines: [
          { form: 'וְלֹא', sound: 've-lo', gloss: 'and not', href: '/lexicon/H3808' },
          { form: 'מְצָאָהּ', sound: 'me-tsa-ah', gloss: 'he found her', href: '/lexicon/H4672' },
        ],
      },
    ],
    checks: [
      { prompt: 'What job does the ל on לָקַחַת do?', answer: 'It marks the purpose: he sent the kid in order to take the pledge.' },
      { prompt: 'Why does הָעֵרָבוֹן carry the definite article?', answer: 'It is the known pledge from the earlier agreement.' },
    ],
  },
  {
    slug: 'gen-more6-38-24',
    title: 'Tamar is brought out',
    aim: 'Read a report clause and notice a plural noun with a prefixed preposition.',
    practices: ['Say כְּמִשְׁלֹשׁ חֳדָשִׁים aloud.', 'Find the word that means months.'],
    passage: { reference: 'Genesis 38:24–26', href: '/word/read?book=Genesis&chapter=38' },
    status: 'ready',
    notes: [
      { title: 'About three months', body: 'The preposition כ on the number gives the sense of about. The noun that follows is plural, months, and its ending shows the plural. Harper describes this kind of approximate time phrase.' },
    ],
    steps: [
      {
        title: 'The time phrase',
        body: 'A prefixed כ on the number makes it approximate, and the plural noun follows.',
        lines: [
          { form: 'כְּמִשְׁלֹשׁ', sound: 'ke-mish-losh', gloss: 'about three', href: '/lexicon/H7969' },
          { form: 'חֳדָשִׁים', sound: 'kho-dah-sheem', gloss: 'months', href: '/lexicon/H2320' },
        ],
      },
      {
        title: 'The report',
        body: 'The news is brought to Judah with a verb of telling.',
        lines: [
          { form: 'וַיֻּגַּד', sound: 'vah-yoo-gad', gloss: 'and it was told', href: '/lexicon/H5046' },
          { form: 'לִיהוּדָה', sound: 'lee-hoo-dah', gloss: 'to Judah', href: '/lexicon/H3063' },
        ],
      },
      {
        title: 'The command',
        body: 'Judah\'s response is a short command with a plural object suffix.',
        lines: [
          { form: 'הוֹצִיאוּהָ', sound: 'ho-tsee-oo-hah', gloss: 'bring her out', href: '/lexicon/H3318' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the כ on כְּמִשְׁלֹשׁ add?', answer: 'It makes the number approximate: about three.' },
      { prompt: 'How do you know חֳדָשִׁים is plural?', answer: 'Its ending is the plural ending for this noun.' },
    ],
  },
  {
    slug: 'gen-more6-38-27',
    title: 'Twins in the womb',
    aim: 'Read the birth scene of Perez and Zerah and notice how the narrative reports what happens.',
    practices: ['Say the opening clause aloud until the rhythm feels natural.', 'Point to each form in the verse as you read its gloss.'],
    passage: { reference: 'Genesis 38:27–30', href: '/word/read?book=Genesis&chapter=38' },
    status: 'ready',
    notes: [
      { title: 'A clause that sets the scene', body: 'The story opens with a time clause: וַיְהִי בְּעֵת לִדְתָּהּ, and it happened at the time of her giving birth. The form לִדְתָּהּ carries a prefixed ל and a suffix for her. Read it as one unit and let the following וְהִנֵּה mark the surprise: behold, twins were in her belly.' },
    ],
    steps: [
      {
        title: 'Hear the opening',
        body: 'The narrator first sets the time, then shows what was seen.',
        lines: [
          { form: 'וַיְהִי', sound: 'va-ye-hee', gloss: 'and it happened', href: '/lexicon/H1961' },
          { form: 'בְּעֵת', sound: 'be-ayt', gloss: 'at the time', href: '/lexicon/H6256' },
          { form: 'לִדְתָּהּ', sound: 'lid-tah', gloss: 'of her giving birth', href: '/lexicon/H3205' },
        ],
      },
      {
        title: 'See the sign',
        body: 'The word וְהִנֵּה turns the reader\'s eye to the womb.',
        lines: [
          { form: 'וְהִנֵּה', sound: 've-hin-nay', gloss: 'and behold', href: '/lexicon/H2009' },
          { form: 'תְאוֹמִים', sound: 'te-o-meem', gloss: 'twins', href: '/lexicon/H8380' },
          { form: 'בְּבִטְנָהּ', sound: 'be-vit-nah', gloss: 'in her belly', href: '/lexicon/H990' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וְהִנֵּה do in this verse?', answer: 'It draws attention to what is suddenly seen, here the twins in the womb.' },
      { prompt: 'What does the phrase בְּעֵת לִדְתָּהּ tell you?', answer: 'It gives the time of the event, at the moment of her giving birth.' },
    ],
  },
  {
    slug: 'gen-more6-39-1',
    title: 'The LORD is with Joseph',
    aim: 'See how the narrator repeats a key statement about the LORD\'s presence with Joseph.',
    practices: ['Read the repeated clause twice, once slowly and once at speed.', 'Match each form to its gloss before reading the next verse.'],
    passage: { reference: 'Genesis 39:1–6', href: '/word/read?book=Genesis&chapter=39' },
    status: 'ready',
    notes: [
      { title: 'A repeated opening', body: 'The narrator states the theme plainly: וַיְהִי יְהוָה אֶת יוֹסֵף, and the LORD was with Joseph. The word אֶת here means with, not the object marker. The same idea returns in verse 3 as אִתּוֹ, with him. Watch for this short phrase as the scene unfolds.' },
    ],
    steps: [
      {
        title: 'Name the LORD',
        body: 'The divine name is read aloud as a substitute, not spelled out.',
        lines: [
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', note: 'read as a-do-nai', href: '/lexicon/H3068' },
          { form: 'אֶת', sound: 'et', gloss: 'with', href: '/lexicon/H854' },
          { form: 'יוֹסֵף', sound: 'yo-sef', gloss: 'Joseph', href: '/lexicon/H3130' },
        ],
      },
      {
        title: 'The same idea again',
        body: 'In verse 3 the preposition takes a suffix pronoun.',
        lines: [
          { form: 'אִתּוֹ', sound: 'it-to', gloss: 'with him', href: '/lexicon/H854' },
          { form: 'מַצְלִיחַ', sound: 'mats-lee-akh', gloss: 'making prosper', href: '/lexicon/H6743' },
          { form: 'בְּיָדוֹ', sound: 'be-ya-do', gloss: 'in his hand', href: '/lexicon/H3027' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֶת mean in the clause וַיְהִי יְהוָה אֶת יוֹסֵף?', answer: 'It means with, so the clause says the LORD was with Joseph.' },
      { prompt: 'How does אִתּוֹ in verse 3 relate to אֶת in verse 2?', answer: 'It is the same preposition with a pronoun suffix, meaning with him.' },
    ],
  },
  {
    slug: 'gen-more6-39-7',
    title: 'She looks at Joseph',
    aim: 'Notice how the narrative reports a request and a refusal in sequence.',
    practices: ['Read the two speeches aloud and mark where each begins.', 'Trace the verb forms that carry the action from verse to verse.'],
    passage: { reference: 'Genesis 39:7–10', href: '/word/read?book=Genesis&chapter=39' },
    status: 'ready',
    notes: [
      { title: 'A chain of events', body: 'The scene moves by way of prefixed verb forms: וַתִּשָּׂא, וַתֹּאמֶר, וַיְמָאֵן. Each one carries the story forward one step. The request itself is short: שִׁכְבָה עִמִּי, lie with me. The refusal comes at once with וַיְמָאֵן.' },
    ],
    steps: [
      {
        title: 'The request',
        body: 'The woman speaks directly to Joseph.',
        lines: [
          { form: 'וַתֹּאמֶר', sound: 'vat-to-mer', gloss: 'and she said', href: '/lexicon/H559' },
          { form: 'שִׁכְבָה', sound: 'shikh-vah', gloss: 'lie down', href: '/lexicon/H7901' },
          { form: 'עִמִּי', sound: 'ee-mee', gloss: 'with me', href: '/lexicon/H5973' },
        ],
      },
      {
        title: 'The refusal',
        body: 'Joseph answers at once, and the narrator names his action.',
        lines: [
          { form: 'וַיְמָאֵן', sound: 'va-ye-ma-ayn', gloss: 'and he refused', href: '/lexicon/H3985' },
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
          { form: 'אֶל', sound: 'el', gloss: 'to', href: '/lexicon/H413' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does שִׁכְבָה עִמִּי mean?', answer: 'It is a direct request meaning lie with me.' },
      { prompt: 'Which form reports Joseph\'s response to the request?', answer: 'The form וַיְמָאֵן, and he refused, opens his response.' },
    ],
  },
  {
    slug: 'gen-more6-39-11',
    title: 'Joseph flees the house',
    aim: 'Follow the action as the garment is left behind and Joseph runs out.',
    practices: ['Read the sequence of verbs and act out the movement.', 'Say the phrase הַחוּצָה aloud and note where it lands.'],
    passage: { reference: 'Genesis 39:11–15', href: '/word/read?book=Genesis&chapter=39' },
    status: 'ready',
    notes: [
      { title: 'Direction with a final he', body: 'The word הַחוּצָה means to the outside, outward. The final he marks direction toward. The same ending appears in הַבַּיְתָה, into the house, in verse 11. These forms answer the question where to, not where.' },
    ],
    steps: [
      {
        title: 'Into the house',
        body: 'The narrator first places Joseph indoors.',
        lines: [
          { form: 'וַיָּבֹא', sound: 'va-ya-vo', gloss: 'and he came', href: '/lexicon/H935' },
          { form: 'הַבַּיְתָה', sound: 'hab-bay-tah', gloss: 'into the house', note: 'final he marks direction', href: '/lexicon/H1004' },
          { form: 'לַעֲשׂוֹת', sound: 'la-a-sot', gloss: 'to do', href: '/lexicon/H6213' },
        ],
      },
      {
        title: 'Out to the street',
        body: 'Then the movement reverses and he runs out.',
        lines: [
          { form: 'וַיָּנָס', sound: 'va-ya-nos', gloss: 'and he fled', href: '/lexicon/H5127' },
          { form: 'וַיֵּצֵא', sound: 'va-yay-tsay', gloss: 'and he went out', href: '/lexicon/H3318' },
          { form: 'הַחוּצָה', sound: 'ha-khoo-tsah', gloss: 'outside', note: 'final he marks direction', href: '/lexicon/H2351' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final he on הַחוּצָה and הַבַּיְתָה show?', answer: 'It marks direction toward, so the words mean to the outside and into the house.' },
      { prompt: 'Which two verbs describe Joseph leaving?', answer: 'וַיָּנָס, and he fled, and וַיֵּצֵא, and he went out.' },
    ],
  },
  {
    slug: 'gen-more6-39-16',
    title: 'The waw-consecutive with a pronominal suffix',
    aim: 'Recognize the waw-consecutive form of a verb and read a pronominal suffix on a noun.',
    practices: ['Read וַיְהִי and וַיִּקַּח aloud, noting the waw with shewa before the prefix.', 'Find the suffix on בִּגְדוֹ and say what it refers to.'],
    passage: { reference: 'Genesis 39:16–23', href: '/word/read?book=Genesis&chapter=39' },
    status: 'ready',
    notes: [
      { title: 'Waw-consecutive and suffixes', body: 'The form וַיְהִי begins with waw plus vocal shewa and then a prefixed verb; it carries the narrative forward. A noun like בִּגְדוֹ ends in a suffix that points back to a person already named. Gesenius–Kautzsch–Cowley describes both patterns.' },
    ],
    steps: [
      {
        title: 'Hear the narrative waw',
        body: 'The waw with shewa before a prefixed verb marks sequence in this scene.',
        lines: [
          { form: 'וַיְהִי', sound: 'vai-hee', gloss: 'and it happened', href: '/lexicon/H1961' },
          { form: 'וַיִּקַּח', sound: 'vai-yi-kakh', gloss: 'and he took', href: '/lexicon/H3947' },
        ],
      },
      {
        title: 'Read the suffix',
        body: 'The ending ו on בִּגְדוֹ refers to the man just mentioned.',
        lines: [
          { form: 'בִּגְדוֹ', sound: 'big-do', gloss: 'his garment', href: '/lexicon/H899' },
          { form: 'אֲדֹנָיו', sound: 'a-do-nav', gloss: 'his master', href: '/lexicon/H113' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the waw with shewa before וַיְהִי signal?', answer: 'It marks a narrative sequence, often rendered and it happened.' },
      { prompt: 'Whom does the suffix on בִּגְדוֹ point to?', answer: 'It points to the man just mentioned, so the phrase means his garment.' },
    ],
  },
  {
    slug: 'gen-more6-40-1',
    title: 'The preposition ל with a plural noun',
    aim: 'Read the preposition ל before a plural noun and its suffix.',
    practices: ['Say לַאֲדֹנֵיהֶם and identify the preposition and the suffix.', 'Compare לְמֶלֶךְ with לַאֲדֹנֵיהֶם.'],
    passage: { reference: 'Genesis 40:1–4', href: '/word/read?book=Genesis&chapter=40' },
    status: 'ready',
    notes: [
      { title: 'Preposition plus suffix', body: 'The preposition ל takes a short vowel before a noun. When a suffix is added, the noun carries the ending and the preposition stays in front. BDB lists these forms under the preposition.' },
    ],
    steps: [
      {
        title: 'The plain preposition',
        body: 'Before a singular noun the preposition appears as לְ.',
        lines: [
          { form: 'לְמֶלֶךְ', sound: 'le-melekh', gloss: 'to the king', href: '/lexicon/H4428' },
        ],
      },
      {
        title: 'With a plural and suffix',
        body: 'The noun אֲדֹנֵי carries the plural ending and the suffix הֶם.',
        lines: [
          { form: 'לַאֲדֹנֵיהֶם', sound: 'la-a-do-nei-hem', gloss: 'to their master', href: '/lexicon/H113' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending הֶם on לַאֲדֹנֵיהֶם mean?', answer: 'It means their, so the phrase is to their master.' },
      { prompt: 'How does the preposition appear before a singular noun in this verse?', answer: 'It appears as לְ, as in לְמֶלֶךְ.' },
    ],
  },
  {
    slug: 'gen-more6-40-5',
    title: 'The noun חֲלוֹם and its plural',
    aim: 'Recognize the noun for dream in singular and plural forms.',
    practices: ['Read חֲלוֹם and חֲלֹמוֹ and note the difference.', 'Find the plural form in the verse.'],
    passage: { reference: 'Genesis 40:5–8', href: '/word/read?book=Genesis&chapter=40' },
    status: 'ready',
    notes: [
      { title: 'Singular and plural of חֲלוֹם', body: 'The noun חֲלוֹם means dream. With a suffix it becomes חֲלֹמוֹ, his dream. The verb וַיַּחַלְמוּ, \'and they dreamed,\' comes from the same root and shows the noun\'s consonants in a verbal form. Davidson notes such noun patterns.' },
    ],
    steps: [
      {
        title: 'The simple noun',
        body: 'The noun stands alone in the phrase חֲלוֹם.',
        lines: [
          { form: 'חֲלוֹם', sound: 'kha-lom', gloss: 'a dream', href: '/lexicon/H2472' },
        ],
      },
      {
        title: 'With a suffix',
        body: 'The ending ו marks the possessor.',
        lines: [
          { form: 'חֲלֹמוֹ', sound: 'kha-lo-mo', gloss: 'his dream', href: '/lexicon/H2472' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does חֲלֹמוֹ mean?', answer: 'It means his dream.' },
      { prompt: 'Which word in the verse is the verb for dreaming?', answer: 'The verb is וַיַּחַלְמוּ, they dreamed.' },
    ],
  },
  {
    slug: 'gen-more6-40-9',
    title: 'The word הִנֵּה in a dream report',
    aim: 'Read the particle הִנֵּה and the noun that follows it.',
    practices: ['Say וְהִנֵּה and the noun after it.', 'Note the preposition לְפָנָי.'],
    passage: { reference: 'Genesis 40:9–13', href: '/word/read?book=Genesis&chapter=40' },
    status: 'ready',
    notes: [
      { title: 'הִנֵּה pointing to what is seen', body: 'The particle הִנֵּה draws attention to what follows, often rendered behold. In this dream report it introduces the vine. Harper lists it among common particles.' },
    ],
    steps: [
      {
        title: 'The particle and its noun',
        body: 'הִנֵּה comes first, then the thing seen.',
        lines: [
          { form: 'וְהִנֵּה', sound: 've-hi-ne', gloss: 'and behold', href: '/lexicon/H2009' },
          { form: 'גֶפֶן', sound: 'ge-fen', gloss: 'a vine', href: '/lexicon/H1612' },
        ],
      },
      {
        title: 'The phrase before him',
        body: 'The preposition לְ with פָנָי means before me.',
        lines: [
          { form: 'לְפָנָי', sound: 'le-fa-nai', gloss: 'before me', href: '/lexicon/H6440' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הִנֵּה do in this sentence?', answer: 'It draws attention to what follows, rendered behold.' },
      { prompt: 'What does לְפָנָי mean?', answer: 'It means before me.' },
    ],
  },
  {
    slug: 'gen-more6-40-14',
    title: 'Asking for kindness',
    aim: 'Learn to recognize the perfect with a suffix and the imperative with נָא.',
    practices: ['Read the phrase זְכַרְתַּנִי אִתְּךָ aloud.', 'Find the word נָא and note its force.'],
    passage: { reference: 'Genesis 40:14–19', href: '/word/read?book=Genesis&chapter=40' },
    status: 'ready',
    notes: [
      { title: 'The particle נָא', body: 'נָא adds urgency or politeness to a request. It often follows an imperative, as in עֲשֵׂה־נָּא (please do). Here it follows וְעָשִׂיתָ, a perfect form used in a request.' },
    ],
    steps: [
      {
        title: 'A perfect with a suffix',
        body: 'זְכַרְתַּנִי is a perfect verb with a first-person singular object suffix: \'you remembered me.\' The suffix נִי means \'me.\'',
        lines: [
          { form: 'זְכַרְתַּנִי', sound: 'ze-khar-ta-nee', gloss: 'you remembered me', note: 'Perfect 2ms with 1cs object suffix.', href: '/lexicon/H2142' },
        ],
      },
      {
        title: 'A polite request',
        body: 'The word נָא softens a command into a request. It follows the verb וְעָשִׂיתָ here.',
        lines: [
          { form: 'וְעָשִׂיתָ', sound: 've-a-see-ta', gloss: 'and you shall do', note: 'Perfect with waw consecutive.', href: '/lexicon/H6213' },
          { form: 'נָּא', sound: 'na', gloss: 'please', note: 'Particle of entreaty.', href: '/lexicon/H4994' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the suffix נִי on זְכַרְתַּנִי mean?', answer: 'It means \'me,\' so the form means \'you remembered me.\'' },
      { prompt: 'What is the force of נָא after a verb?', answer: 'It adds politeness or urgency, like \'please.\'' },
    ],
  },
  {
    slug: 'gen-more6-40-20',
    title: 'Pharaoh\'s birthday',
    aim: 'Notice the waw-consecutive narrative form and the object marker אֶת.',
    practices: ['Read the clause וַיִּשָּׂא אֶת־רֹאשׁ שַׂר הַמַּשְׁקִים aloud.', 'Identify the direct objects marked by אֶת.'],
    passage: { reference: 'Genesis 40:20–23', href: '/word/read?book=Genesis&chapter=40' },
    status: 'ready',
    notes: [
      { title: 'The object marker', body: 'The particle אֶת marks a definite direct object. It appears before a noun with the article or a proper name, as in אֶת־רֹאשׁ שַׂר הַמַּשְׁקִים.' },
    ],
    steps: [
      {
        title: 'Waw-consecutive narrative',
        body: 'The form וַיִּשָּׂא is a waw-consecutive imperfect. It advances the narrative: \'and he lifted up.\'',
        lines: [
          { form: 'וַיִּשָּׂא', sound: 'vai-yis-sa', gloss: 'and he lifted up', note: 'Waw-consecutive imperfect 3ms.', href: '/lexicon/H5375' },
        ],
      },
      {
        title: 'Marking the object',
        body: 'אֶת comes before the definite object. Here it marks the head of the cupbearer.',
        lines: [
          { form: 'אֶת', sound: 'et', gloss: '[object marker]', note: 'Marks a definite direct object.', href: '/lexicon/H853' },
          { form: 'רֹאשׁ', sound: 'rosh', gloss: 'head', note: 'Direct object of וַיִּשָּׂא.', href: '/lexicon/H7218' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the waw-consecutive form וַיִּשָּׂא express?', answer: 'It expresses a past narrative action: \'and he lifted up.\'' },
      { prompt: 'Why does אֶת appear before רֹאשׁ?', answer: 'Because רֹאשׁ is a definite direct object.' },
    ],
  },
  {
    slug: 'gen-more6-41-1',
    title: 'Pharaoh\'s dream by the Nile',
    aim: 'Recognize the plural participle and the particle הִנֵּה.',
    practices: ['Read the phrase וְהִנֵּה עֹמֵד עַל הַיְאֹר aloud.', 'Find the plural participle עֹלֹת and note its ending.'],
    passage: { reference: 'Genesis 41:1–7', href: '/word/read?book=Genesis&chapter=41' },
    status: 'ready',
    notes: [
      { title: 'The particle הִנֵּה', body: 'הִנֵּה draws attention to what follows, often translated \'behold.\' It introduces a scene or a new element in the dream.' },
    ],
    steps: [
      {
        title: 'Plural participle',
        body: 'עֹלֹת is a feminine plural participle from עלה, \'to go up.\' The ending ־וֹת marks the feminine plural.',
        lines: [
          { form: 'עֹלֹת', sound: 'o-lot', gloss: 'coming up', note: 'Feminine plural participle.', href: '/lexicon/H5927' },
        ],
      },
      {
        title: 'Pointing to the scene',
        body: 'הִנֵּה often precedes a participle to picture an action in progress.',
        lines: [
          { form: 'וְהִנֵּה', sound: 've-hin-ne', gloss: 'and behold', note: 'Particle of attention.', href: '/lexicon/H2009' },
          { form: 'עֹמֵד', sound: 'o-med', gloss: 'standing', note: 'Qal participle ms.', href: '/lexicon/H5975' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending ־וֹת on עֹלֹת indicate?', answer: 'It indicates a feminine plural participle.' },
      { prompt: 'What is the function of הִנֵּה?', answer: 'It draws attention to what follows, like \'behold.\'' },
    ],
  },
  {
    slug: 'gen-more6-41-8',
    title: 'Pharaoh seeks an interpreter',
    aim: 'Learn the active participle as a noun and the negative particle אֵין.',
    practices: ['Read the clause וְאֵין פּוֹתֵר אוֹתָם לְפַרְעֹה aloud.', 'Find the participle פּוֹתֵר and note its form.'],
    passage: { reference: 'Genesis 41:8–13', href: '/word/read?book=Genesis&chapter=41' },
    status: 'ready',
    notes: [
      { title: 'The negative אֵין', body: 'אֵין means \'there is no\' or \'there is not.\' It is used for non-existence, as in אֵין פּוֹתֵר, \'there is no interpreter.\'' },
    ],
    steps: [
      {
        title: 'Participle as a noun',
        body: 'פּוֹתֵר is a Qal active participle from פתר, \'to interpret.\' It functions here as a noun: \'interpreter.\'',
        lines: [
          { form: 'פּוֹתֵר', sound: 'po-tayr', gloss: 'interpreter', note: 'Qal active participle ms.', href: '/lexicon/H6622' },
        ],
      },
      {
        title: 'There is no',
        body: 'אֵין negates the existence of something. It is often followed by a noun or participle.',
        lines: [
          { form: 'וְאֵין', sound: 've-en', gloss: 'and there is no', note: 'Negative particle of existence.', href: '/lexicon/H369' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֵין express?', answer: 'It expresses non-existence: \'there is no.\'' },
      { prompt: 'How is פּוֹתֵר used in this verse?', answer: 'It is an active participle used as a noun, \'interpreter.\'' },
    ],
  },
  {
    slug: 'gen-more6-41-14',
    title: 'Joseph is brought before Pharaoh',
    aim: 'Learn to recognize the waw-consecutive imperfect and its narrative sequence.',
    practices: ['Read the waw-consecutive forms aloud and note the stress.', 'Identify the subject of each waw-consecutive verb.'],
    passage: { reference: 'Genesis 41:14–16', href: '/word/read?book=Genesis&chapter=41' },
    status: 'ready',
    notes: [
      { title: 'Waw-consecutive imperfect', body: 'The waw-consecutive imperfect is a narrative form that continues a sequence of events. It is often translated with the simple past. The form begins with waw and a doubling of the next consonant, or with a change in vocalization. Gesenius–Kautzsch–Cowley describes this as the narrative tense.' },
    ],
    steps: [
      {
        title: 'Spot the waw-consecutive',
        body: 'Look at the verbs that begin with וַיְ or וַ. These are waw-consecutive imperfects.',
        lines: [
          { form: 'וַיִּשְׁלַח', sound: 'vai-yish-lakh', gloss: 'and he sent', href: '/lexicon/H7971' },
          { form: 'וַיִּקְרָא', sound: 'vai-yik-ra', gloss: 'and he called', href: '/lexicon/H7121' },
          { form: 'וַיְרִיצֻהוּ', sound: 'vai-ye-ri-tsoo-hoo', gloss: 'and he made him run', href: '/lexicon/H7323' },
        ],
      },
      {
        title: 'Sequence of actions',
        body: 'The waw-consecutive forms here describe a series of actions: Pharaoh sent, called, brought Joseph, shaved him, changed his clothes, and he came to Pharaoh.',
        lines: [
          { form: 'וַיְגַלַּח', sound: 'vai-ye-gal-lakh', gloss: 'and he shaved', href: '/lexicon/H1548' },
          { form: 'וַיְחַלֵּף', sound: 'vai-ye-khal-lef', gloss: 'and he changed', href: '/lexicon/H2498' },
          { form: 'וַיָּבֹא', sound: 'vai-ya-vo', gloss: 'and he came', href: '/lexicon/H935' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the function of the waw-consecutive imperfect in this verse?', answer: 'It continues a narrative sequence of past events.' },
      { prompt: 'Which verb in Genesis 41:14 is a waw-consecutive imperfect?', answer: 'וַיִּשְׁלַח is a waw-consecutive imperfect.' },
    ],
  },
  {
    slug: 'gen-more6-41-17',
    title: 'Pharaoh recounts his dream',
    aim: 'Recognize a noun with a prefixed preposition and a pronominal suffix.',
    practices: ['Read the infinitive construct forms aloud.', 'Note how the preposition בְּ is prefixed to the infinitive.'],
    passage: { reference: 'Genesis 41:17–24', href: '/word/read?book=Genesis&chapter=41' },
    status: 'ready',
    notes: [
      { title: 'Infinitive construct with preposition', body: 'בַּחֲלֹמִי is the noun חֲלוֹם with the preposition בְּ and the first-person suffix י: \'in my dream\'. לָרֹעַ is the noun רֹעַ with the preposition לְ, \'for ugliness\'; it is not an infinitive. Davidson notes that the infinitive construct also takes prepositions, but these two forms are nouns.' },
    ],
    steps: [
      {
        title: 'A noun with a preposition',
        body: 'לָרֹעַ is a noun, not an infinitive: the ל marks the phrase \'for ugliness\'.',
        lines: [
          { form: 'לָרֹעַ', sound: 'la-ro-a', gloss: 'for ugliness', href: '/lexicon/H7455' },
        ],
      },
      {
        title: 'Preposition on a noun',
        body: 'The form בַּחֲלֹמִי is a noun with the preposition בְּ and a pronominal suffix. It means \'in my dream\'.',
        lines: [
          { form: 'בַּחֲלֹמִי', sound: 'ba-kha-lo-mee', gloss: 'in my dream', href: '/lexicon/H2472' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the form לָרֹעַ express?', answer: 'It is an infinitive construct with לְ, expressing purpose or result.' },
      { prompt: 'What is the function of the prefix בְּ in בַּחֲלֹמִי?', answer: 'It is a preposition meaning \'in\' attached to the noun for \'dream\' with a suffix.' },
    ],
  },
  {
    slug: 'gen-more6-41-25',
    title: 'Joseph interprets the dream',
    aim: 'Learn to recognize the active participle as a predicate.',
    practices: ['Read the participle forms aloud.', 'Note how the participle agrees with its subject.'],
    passage: { reference: 'Genesis 41:25–32', href: '/word/read?book=Genesis&chapter=41' },
    status: 'ready',
    notes: [
      { title: 'Active participle as predicate', body: 'The active participle can function as a predicate, often expressing continuous or imminent action. Here עֹשֶׂה is a Qal active participle meaning \'is doing\' or \'is about to do\'. Harper\'s grammar describes this use.' },
    ],
    steps: [
      {
        title: 'Participle as predicate',
        body: 'The form עֹשֶׂה is a masculine singular Qal active participle. It agrees with הָאֱלֹהִים and functions as the predicate.',
        lines: [
          { form: 'עֹשֶׂה', sound: 'o-seh', gloss: 'is doing', href: '/lexicon/H6213' },
        ],
      },
      {
        title: 'Participle with a subject',
        body: 'The participle מְמַהֵר is a Piel active participle meaning \'is hastening\'. It also functions as a predicate.',
        lines: [
          { form: 'מְמַהֵר', sound: 'me-ma-her', gloss: 'is hastening' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the function of the participle עֹשֶׂה in this verse?', answer: 'It is a predicate participle meaning \'is doing\'.' },
      { prompt: 'Which word is the subject of the participle עֹשֶׂה?', answer: 'הָאֱלֹהִים is the subject.' },
    ],
  },
  {
    slug: 'gen-more6-41-33',
    title: 'Joseph advises Pharaoh',
    aim: 'Learn to recognize the jussive and a modal imperfect.',
    practices: ['Read the jussive and cohortative forms aloud.', 'Note how the jussive expresses a wish or command.'],
    passage: { reference: 'Genesis 41:33–36', href: '/word/read?book=Genesis&chapter=41' },
    status: 'ready',
    notes: [
      { title: 'Jussive and cohortative', body: 'The jussive is a shortened imperfect form used for commands or wishes in the third person. Here יֵרֶא is a jussive meaning \'let him see\' or \'may he see\'. The imperfect can also carry a modal sense, as יַעֲשֶׂה and וְיַפְקֵד do here: what Pharaoh should do. Gesenius–Kautzsch–Cowley treats these forms.' },
    ],
    steps: [
      {
        title: 'Jussive form',
        body: 'The form יֵרֶא is a Qal jussive of ראה, meaning \'let him see\' or \'may he see\'.',
        lines: [
          { form: 'יֵרֶא', sound: 'ye-reh', gloss: 'let him see', href: '/lexicon/H7200' },
        ],
      },
      {
        title: 'Modal imperfects',
        body: 'The forms יַעֲשֶׂה and וְיַפְקֵד are imperfects used in a modal sense, expressing what Pharaoh should do.',
        lines: [
          { form: 'יַעֲשֶׂה', sound: 'ya-a-seh', gloss: 'let him do', href: '/lexicon/H6213' },
          { form: 'וְיַפְקֵד', sound: 've-yaf-ked', gloss: 'and let him appoint', href: '/lexicon/H6485' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the jussive form יֵרֶא express?', answer: 'It expresses a wish or command: \'let him see\'.' },
      { prompt: 'Which form is a jussive in Genesis 41:33?', answer: 'יֵרֶא is a jussive.' },
    ],
  },
  {
    slug: 'gen-more6-41-37',
    title: 'The matter was good in Pharaoh\'s eyes',
    aim: 'Read a wayyiqtol verb and the phrase that names who approved the plan.',
    practices: ['Say the opening verb aloud and give its gloss.', 'Point to the word that means eyes and say whose eyes they are.'],
    passage: { reference: 'Genesis 41:37–40', href: '/word/read?book=Genesis&chapter=41' },
    status: 'ready',
    notes: [
      { title: 'A verb that tells what happened next', body: 'The form וַיִּיטַב begins with וַי and carries the story forward: the matter was good. Hebrew narrative often chains these forms to move a scene along. Gesenius–Kautzsch–Cowley treats this narrative form in its section on the waw consecutive.' },
    ],
    steps: [
      {
        title: 'Hear the opening verb',
        body: 'The first word reports the outcome of Joseph\'s speech.',
        lines: [
          { form: 'וַיִּיטַב', sound: 'vai-yi-tav', gloss: 'be good', href: '/lexicon/H3190' },
          { form: 'הַדָּבָר', sound: 'ha-da-var', gloss: 'the matter', href: '/lexicon/H1697' },
        ],
      },
      {
        title: 'Name the ones who approved',
        body: 'The phrase with עֵינֵי marks the people in whose view the matter was good.',
        lines: [
          { form: 'בְּעֵינֵי פַרְעֹה', sound: 'be-ei-nei far-o', gloss: 'in the eyes of Pharaoh' },
          { form: 'עֲבָדָיו', sound: 'a-va-dav', gloss: 'his servants', href: '/lexicon/H5650' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the opening verb וַיִּיטַב tell you about the matter?', answer: 'It says the matter was good, that is, it pleased those who heard it.' },
      { prompt: 'Whose eyes approve the plan in this verse?', answer: 'The eyes of Pharaoh and of all his servants.' },
    ],
  },
  {
    slug: 'gen-more6-41-41',
    title: 'I have set you over all the land',
    aim: 'Notice a completed action stated with a perfect verb and the phrase that follows it.',
    practices: ['Read the command to look and the verb that follows it.', 'Say the phrase that names what Joseph is set over.'],
    passage: { reference: 'Genesis 41:41–45', href: '/word/read?book=Genesis&chapter=41' },
    status: 'ready',
    notes: [
      { title: 'A finished act', body: 'The form נָתַתִּי reports an act already done: I have given. Hebrew can use this form for a completed deed, and here Pharaoh speaks of a decision now in force. BDB lists this verb under the root for giving.' },
    ],
    steps: [
      {
        title: 'Look, then hear the gift',
        body: 'Pharaoh first calls Joseph to look, then states what he has done.',
        lines: [
          { form: 'רְאֵה', sound: 're-eh', gloss: 'see', href: '/lexicon/H7200' },
          { form: 'נָתַתִּי', sound: 'na-tat-ti', gloss: 'I have given', href: '/lexicon/H5414' },
        ],
      },
      {
        title: 'Name the extent of the gift',
        body: 'The phrase with עַל tells what Joseph is placed over.',
        lines: [
          { form: 'עַל כָּל אֶרֶץ מִצְרָיִם', sound: 'al kol e-rets mits-ra-yim', gloss: 'over all the land of Egypt' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the verb נָתַתִּי say Pharaoh has done?', answer: 'It says he has given Joseph a place over the land.' },
      { prompt: 'Over what is Joseph set in this verse?', answer: 'Over all the land of Egypt.' },
    ],
  },
  {
    slug: 'gen-more6-41-46',
    title: 'Joseph was thirty years old',
    aim: 'Read a clause that gives someone\'s age with a number and the word for year.',
    practices: ['Say the number and the word for year together.', 'Find the phrase that tells where Joseph stood.'],
    passage: { reference: 'Genesis 41:46–49', href: '/word/read?book=Genesis&chapter=41' },
    status: 'ready',
    notes: [
      { title: 'Telling an age', body: 'Hebrew can give an age by naming the person, then the number, then the word שָׁנָה, year. The clause וְיוֹסֵף בֶּן שְׁלֹשִׁים שָׁנָה opens the verse with Joseph as its subject. Davidson notes that this kind of verbless clause simply states a fact.' },
    ],
    steps: [
      {
        title: 'Hear the number and the year',
        body: 'The age is stated without a verb of being.',
        lines: [
          { form: 'בֶּן שְׁלֹשִׁים שָׁנָה', sound: 'ben she-lo-sheem sha-na', gloss: 'thirty years old' },
          { form: 'שָׁנָה', sound: 'sha-na', gloss: 'year', href: '/lexicon/H8141' },
        ],
      },
      {
        title: 'Name where he stood',
        body: 'The phrase with לִפְנֵי marks the one in whose presence Joseph stood.',
        lines: [
          { form: 'בְּעָמְדוֹ לִפְנֵי פַּרְעֹה', sound: 'be-om-do lif-nei far-o', gloss: 'when he stood before Pharaoh' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does the verse give Joseph\'s age?', answer: 'It names Joseph, then the number thirty, then the word for year.' },
      { prompt: 'Before whom did Joseph stand?', answer: 'Before Pharaoh, king of Egypt.' },
    ],
  },
  {
    slug: 'gen-more6-41-50',
    title: 'Two sons were born to Joseph',
    aim: 'Read a passive verb and the phrase that names the parent.',
    practices: ['Say the passive verb and give its gloss.', 'Point to the phrase that names the father.'],
    passage: { reference: 'Genesis 41:50–57', href: '/word/read?book=Genesis&chapter=41' },
    status: 'ready',
    notes: [
      { title: 'A verb with no actor named', body: 'The form יֻלַּד reports that children were born without naming who did the bearing. The phrase וּלְיוֹסֵף with the preposition ל marks Joseph as the one to whom they were born. Harper describes this passive use as common in narrative.' },
    ],
    steps: [
      {
        title: 'Hear the birth announced',
        body: 'The verb comes before the phrase that names the parent.',
        lines: [
          { form: 'יֻלַּד', sound: 'yul-lad', gloss: 'were born', href: '/lexicon/H3205' },
          { form: 'שְׁנֵי בָנִים', sound: 'she-ney va-neem', gloss: 'two sons' },
        ],
      },
      {
        title: 'Name the parent and the time',
        body: 'The preposition ל marks Joseph, and בְּטֶרֶם marks what had not yet come.',
        lines: [
          { form: 'וּלְיוֹסֵף', sound: 'oo-le-yo-sef', gloss: 'and to Joseph', href: '/lexicon/H3130' },
          { form: 'בְּטֶרֶם תָּבוֹא שְׁנַת הָרָעָב', sound: 'be-te-rem ta-vo she-nat ha-ra-av', gloss: 'before the year of famine came' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is named as the one to whom the sons were born?', answer: 'Joseph, marked by the preposition ל.' },
      { prompt: 'What had not yet come when the sons were born?', answer: 'The year of famine had not yet come.' },
    ],
  },
]
