import type { CourseLesson } from './types'

export const hebrewSyntaxMoreLessons: CourseLesson[] = [
  {
    slug: 'syn2-deut4-verbless',
    title: 'A verbless confession: he is God',
    aim: 'Read the confession of Deuteronomy 4:35 and 4:39 as a verbless clause, and see how the surrounding perfect and sequential perfect verbs lead Israel to it.',
    practices: ['Read 4:35 aloud and mark where the finite verbs stop and the verbless clause begins.', 'Underline every form in 4:39 that carries a pronoun suffix, and say in one word whom each one names.'],
    passage: { reference: 'Deuteronomy 4:35–39', href: '/word/read?book=Deuteronomy&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'A clause without a verb', body: 'Biblical Hebrew often reports a state or an identity without any verb form. In 4:35 the order is subject, pronoun, predicate: יְהוָה, then הוּא, then הָאֱלֹהִים. Nothing in the clause is a verb, and the English translator must add "is" to make sense of it. The same shape returns in 4:39, where the confession is repeated after the two sequential perfects וְיָדַעְתָּ and וַהֲשֵׁבֹתָ. Notice that the second confession adds a phrase of place, בַּשָּׁמַיִם מִמַּעַל and וְעַל הָאָרֶץ מִתָּחַת, and closes with אֵין עוֹד, the same words that end verse 35. The frame of the whole unit is this verbless claim.' },
    ],
    steps: [
      {
        title: 'The confession itself',
        body: 'The heart of the passage is a clause with no verb at all. The subject is named, then the predicate follows, and the reader supplies the verb "is" from the shape of the sentence.',
        lines: [
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD, the subject of the clause', href: '/lexicon/H3068' },
          { form: 'הוּא', sound: 'hu', gloss: 'he, the pronoun that stands in the predicate and points back to the LORD', note: 'Hebrew can place a pronoun between subject and predicate to make the identification firm. The clause has no verb form, yet it says something definite: the LORD, he is God.', href: '/lexicon/H1931' },
          { form: 'הָאֱלֹהִים', sound: 'ha-e-lo-heem', gloss: 'God, the predicate noun, made definite by its article', href: '/lexicon/H430' },
        ],
      },
      {
        title: 'What Israel was shown',
        body: 'Verse 35 begins with the pronoun of address and a passive verb. The seeing was done to Israel, and its purpose was knowledge.',
        lines: [
          { form: 'אַתָּה', sound: 'a-ta', gloss: 'you, singular, the whole people addressed as one' },
          { form: 'הָרְאֵתָ', sound: 'ha-re-e-ta', gloss: 'you were made to see', href: '/lexicon/H7200' },
          { form: 'לָדַעַת', sound: 'la-da-at', gloss: 'to know, the purpose of what was shown', href: '/lexicon/H3045' },
        ],
      },
      {
        title: 'The verbs that lead to the confession',
        body: 'In verse 39 two sequential perfect forms stand side by side, both second person singular. They are commands addressed to the same "you" of verse 35, and they bring the reader to the verbless clause that follows.',
        lines: [
          { form: 'וְיָדַעְתָּ', sound: 've-ya-da-e-ta', gloss: 'and you shall know' },
          { form: 'וַהֲשֵׁבֹתָ', sound: 'va-ha-she-vo-ta', gloss: 'and you shall bring back, here with the heart as its object' },
          { form: 'אֶל לְבָבֶךָ', sound: 'el le-va-ve-kha', gloss: 'to your heart, the inner place where the knowing is to settle' },
        ],
      },
    ],
    checks: [
      { prompt: 'In the clause יְהוָה הוּא הָאֱלֹהִים, which word is the subject and which is the predicate?', answer: 'יְהוָה is the subject; הָאֱלֹהִים is the predicate noun, with הוּא standing between them to make the identification definite.' },
      { prompt: 'What kind of verb forms are וְיָדַעְתָּ and וַהֲשֵׁבֹתָ, and whom do they address?', answer: 'Both are sequential perfect forms, second person masculine singular, addressing the same "you" that opens verse 35 with אַתָּה.' },
      { prompt: 'Which words close both verse 35 and verse 39?', answer: 'אֵין עוֹד, "there is no other," the negative particle followed by the adverb.' },
    ],
  },
  {
    slug: 'syn2-ps1-blessed',
    title: 'The blessed man as a construct phrase',
    aim: 'Read Psalm 1:1–2 as a chain of clauses, and see how a construct phrase and a verbless opening carry the psalm\'s first claim.',
    practices: ['Read verse 1 aloud and mark each negative particle. Notice that each one stands just before the verb it denies.', 'Find the three construct nouns in verse 1 and name the plural word that follows each one.'],
    passage: { reference: 'Psalms 1:1–2', href: '/word/read?book=Psalms&chapter=1&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'The positive counterpart', body: 'After three denials, verse 2 turns with the paired conjunctions כִּי אִם and gives the positive. The construct phrase בְּתוֹרַת יְהוָה mirrors the three construct phrases of verse 1, but its second member is the LORD rather than a group of people. The man\'s company is now named by whose instruction he keeps. The suffix on חֶפְצוֹ ties the delight back to him, and the imperfect יֶהְגֶּה presents his reciting as an ongoing habit. The adverb יוֹמָם וָלָיְלָה marks that habit as unbroken. The contrast is carried by the repeated construct shape, not by new vocabulary.' },
    ],
    steps: [
      {
        title: 'The opening is verbless',
        body: 'The psalm begins without a verb. A construct noun and a definite noun stand side by side, and the reader supplies the verb \'is\'. The word order puts the blessing first.',
        lines: [
          { form: 'אַשְׁרֵי', sound: 'ash-rey', gloss: 'blessed, happy', note: 'This plural form opens the psalm as the predicate of a verbless clause. The subject follows it, so the blessing is the first thing the ear hears.' },
          { form: 'הָאִישׁ', sound: 'ha-ish', gloss: 'the man', href: '/lexicon/H376' },
        ],
      },
      {
        title: 'Three denied actions',
        body: 'Each of the three verbs is a qal perfect, and each is preceded by the same negative particle. The perfect here describes a settled pattern of life, not a single past moment.',
        lines: [
          { form: 'לֹא הָלַךְ', sound: 'lo ha-lakh', gloss: 'he has not walked' },
          { form: 'לֹא עָמָד', sound: 'lo a-mad', gloss: 'he has not stood' },
          { form: 'לֹא יָשָׁב', sound: 'lo ya-shav', gloss: 'he has not sat' },
        ],
      },
      {
        title: 'Construct nouns and their plurals',
        body: 'Each denied action is followed by a preposition and a construct noun. The construct noun is bound to a plural adjective that names the company.',
        lines: [
          { form: 'בַּעֲצַת', sound: 'ba-a-tsat', gloss: 'in the counsel of' },
          { form: 'רְשָׁעִים', sound: 're-sha-im', gloss: 'wicked men' },
          { form: 'בְּתוֹרַת', sound: 'be-to-rat', gloss: 'in the instruction of' },
        ],
      },
    ],
    checks: [
      { prompt: 'In the opening clause, which word is the predicate and which is the subject?', answer: 'אַשְׁרֵי is the predicate and הָאִישׁ is the subject; the verb \'is\' is left unspoken.' },
      { prompt: 'What kind of noun follows each of the three prepositions in verse 1?', answer: 'A construct noun: בַּעֲצַת, וּבְדֶרֶךְ, וּבְמוֹשַׁב, each bound to a following plural word.' },
      { prompt: 'How does verse 2 answer the three denials of verse 1?', answer: 'It gives a positive with כִּי אִם and a construct phrase, בְּתוֹרַת יְהוָה, matching the shape of the denials.' },
    ],
  },
  {
    slug: 'syn2-ps23-nominal',
    title: 'The verbless clause of the shepherd',
    aim: 'Read Psalm 23:1–2 as a chain of clauses: a verbless opening, a negated verb, and two suffixed verbs that carry the shepherd\'s care.',
    practices: ['Underline every clause in v1 and v2 and mark whether it has a finite verb.', 'Say aloud what each pronominal suffix on a verb points back to.'],
    passage: { reference: 'Psalms 23:1–2', href: '/word/read?book=Psalms&chapter=23&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Construct chains in verse 2', body: 'Two phrases in verse 2 are construct chains, and the second word of each is the absolute noun that completes it. בִּנְאוֹת is a feminine plural construct, and דֶּשֶׁא completes it: pastures of grass. מֵי is a masculine plural construct, and מְנֻחוֹת completes it: waters of rest. In both, the construct noun is bound to what follows, so the two words are read as one unit. The preposition עַל stands before the second chain and governs it.' },
    ],
    steps: [
      {
        title: 'A clause with no verb',
        body: 'Verse 1 opens without a finite verb. The LORD is named, then the participle רֹעִי, and the two stand in a verbless clause: subject, then predicate. Hebrew often uses this shape for a statement of identity or relationship.',
        lines: [
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD — the subject of the verbless clause', href: '/lexicon/H3068' },
          { form: 'רֹעִי', sound: 'ro-i', gloss: 'my shepherd — the predicate, a qal active participle with a first-person suffix', note: 'The participle is not a finite verb here. It names the LORD\'s role, so the clause says who he is to the speaker, not what he is doing at this moment.', href: '/lexicon/H7462' },
        ],
      },
      {
        title: 'The answer in a negated verb',
        body: 'The next clause has a finite verb, and it is negated. לֹא stands before the qal imperfect אֶחְסָר, first person. The speaker is the subject, and the verb says what will not happen to him.',
        lines: [
          { form: 'לֹא', sound: 'lo', gloss: 'not — the negative particle before the verb', href: '/lexicon/H3808' },
          { form: 'אֶחְסָר', sound: 'e-khe-sar', gloss: 'I shall lack — qal imperfect, first person singular', href: '/lexicon/H2637' },
        ],
      },
      {
        title: 'Two verbs that carry the care',
        body: 'Verse 2 moves to third person. The subject is no longer named, but the suffixes on the verbs point back to the speaker. Each verb is an imperfect with a first-person suffix, so the shepherd is the one acting and the speaker is the one acted upon.',
        lines: [
          { form: 'יַרְבִּיצֵנִי', sound: 'yar-bi-tse-ni', gloss: 'he causes me to lie down — hiphil imperfect with a first-person suffix' },
          { form: 'יְנַהֲלֵנִי', sound: 'ye-na-ha-le-ni', gloss: 'he leads me — piel imperfect, third person masculine singular, with a first-person suffix', href: '/lexicon/H5095' },
        ],
      },
    ],
    checks: [
      { prompt: 'In v1, which word is the predicate of the verbless clause, and what part of speech is it?', answer: 'רֹעִי. It is a qal active participle with a first-person suffix, and it names the LORD\'s role.' },
      { prompt: 'Who is the subject of יַרְבִּיצֵנִי, and how do you know?', answer: 'The shepherd, the LORD named in v1. The verb is third person masculine singular, and its first-person suffix marks the speaker as the one who is made to lie down.' },
      { prompt: 'What does לֹא negate in v1?', answer: 'The qal imperfect אֶחְסָר, first person singular: the speaker will not lack.' },
    ],
  },
  {
    slug: 'syn2-isa6-throne',
    title: 'A throne scene built from participles',
    aim: 'Read Isaiah 6:1–2 as a scene held together by participles, and learn to name the subject, the predicate, and the verbless clause that carries the description.',
    practices: ['Find every participle in verses 1–2 and say whether it describes the Lord, the throne, the hem, or the seraphs.', 'Read verse 2 aloud and mark where a verbless clause begins and where a finite verb takes over.'],
    passage: { reference: 'Isaiah 6:1–2', href: '/word/read?book=Isaiah&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Why the scene hangs on participles', body: 'Verses 1–2 give you four predicative participles: יֹשֵׁב and רָם for the Lord and the throne, מְלֵאִים for the hem, and עֹמְדִים for the seraphs. None of them needs a form of the verb “to be”; the participle alone serves as the predicate of a verbless clause. This is how Hebrew paints a scene rather than narrating an event. The one wayyiqtol, וָאֶרְאֶה, is the prophet\'s own action and frames everything else as what he saw. When you read the seraphs\' wings in verse 2, the finite verbs יְכַסֶּה and יְעוֹפֵף take over, and the description becomes movement.' },
    ],
    steps: [
      {
        title: 'The setting clause and the verb that opens the vision',
        body: 'The verse begins with a date phrase, then a wayyiqtol carries the narrative forward. Notice how the time phrase is built before the main verb arrives.',
        lines: [
          { form: 'בִּשְׁנַת', sound: 'bish-nat', gloss: 'in the year of' },
          { form: 'מוֹת', sound: 'mot', gloss: 'the death of', href: '/lexicon/H4194' },
          { form: 'הַמֶּלֶךְ', sound: 'ham-me-lekh', gloss: 'the king' },
          { form: 'וָאֶרְאֶה', sound: 'va-er-e', gloss: 'and I saw', note: 'The prefixed conjunction with a wayyiqtol 1cs makes this the main narrative event. Everything before it is a time setting, not a sentence of its own.', href: '/lexicon/H7200' },
        ],
      },
      {
        title: 'The Lord seated: a verbless clause with participles',
        body: 'After the object marker, the prophet names the Lord and then describes him with a participle. The description has no finite verb; the participle itself carries the predicate.',
        lines: [
          { form: 'אֲדֹנָי', sound: 'a-do-nay', gloss: 'the Lord', href: '/lexicon/H136' },
          { form: 'יֹשֵׁב', sound: 'yo-shev', gloss: 'seated' },
          { form: 'עַל', sound: 'al', gloss: 'on', href: '/lexicon/H5921' },
          { form: 'כִּסֵּא', sound: 'kis-se', gloss: 'a throne' },
        ],
      },
      {
        title: 'The hem and the seraphs',
        body: 'The second half of verse 1 gives the Lord a subject of his own: his hem. Verse 2 then introduces the seraphs with another participle and a verbless count of wings.',
        lines: [
          { form: 'וְשׁוּלָיו', sound: 've-shu-layv', gloss: 'and his hem', href: '/lexicon/H7757' },
          { form: 'מְלֵאִים', sound: 'me-le-im', gloss: 'filling', href: '/lexicon/H4390' },
          { form: 'שְׂרָפִים', sound: 'se-ra-fim', gloss: 'seraphs' },
          { form: 'עֹמְדִים', sound: 'o-me-dim', gloss: 'standing', href: '/lexicon/H5975' },
        ],
      },
    ],
    checks: [
      { prompt: 'In the phrase אֲדֹנָי יֹשֵׁב עַל כִּסֵּא, which word is the predicate and why is there no finite verb?', answer: 'יֹשֵׁב is the predicate. It is a qal active participle, and a participle can stand as the predicate of a verbless clause without any form of “to be.”' },
      { prompt: 'What is the subject of מְלֵאִים, and how do you know?', answer: 'The subject is וְשׁוּלָיו, “and his hem.” The participle is masculine plural, matching the plural noun with its suffix.' },
      { prompt: 'Which form in verse 2 is a finite verb rather than a participle, and what does it describe?', answer: 'יְעוֹפֵף, a polel imperfect 3ms, describes the seraphs flying with the third pair of wings.' },
    ],
  },
  {
    slug: 'syn2-isa6-oy',
    title: 'Woe and the qatal of the prophet',
    aim: 'Read Isaiah 6:5 as a chain of clauses: a wayyiqtol that opens the speech, two causal clauses, and a verbless confession whose parts you can name.',
    practices: ['Read the verse aloud and mark each causal conjunction. Say whether it introduces a reason or a statement.', 'Find the two places where אָנֹכִי stands. Say what each one predicates before you look at the gloss.'],
    passage: { reference: 'Isaiah 6:5', href: '/word/read?book=Isaiah&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Why the confession is verbless', body: 'Twice in this verse the prophet says who he is without a verb: אִישׁ טְמֵא שְׂפָתַיִם אָנֹכִי and, in the second clause, the same predicate with the participle יוֹשֵׁב. Hebrew uses a verbless clause for a present state, and the pronoun אָנֹכִי serves as subject while the noun phrase serves as predicate. The effect is a confession that simply stands, with no action to soften it. Notice that the same adjective and noun pair, טְמֵא שְׂפָתַיִם, is used of the prophet and of the people around him, so the confession joins him to them before the final clause turns to the King.' },
    ],
    steps: [
      {
        title: 'The speech opens with a wayyiqtol',
        body: 'The prophet reports his own words with a narrative verb. The form carries the story forward, and everything after it is the content of what he said.',
        lines: [
          { form: 'וָאֹמַר', sound: 'va-o-mar', gloss: 'and I said', note: 'A wayyiqtol continues a narrative sequence. Here it turns the vision into reported speech, so the woe that follows is spoken by the prophet himself.', href: '/lexicon/H559' },
          { form: 'אוֹי', sound: 'oy', gloss: 'woe', href: '/lexicon/H188' },
        ],
      },
      {
        title: 'Two reasons, each with a conjunction',
        body: 'The first conjunction gives the ground of the woe: the prophet\'s own state. The second gives a further ground: his place among a people of the same state.',
        lines: [
          { form: 'נִדְמֵיתִי', sound: 'nid-mey-ti', gloss: 'I have been silenced', note: 'The verb is a first person perfect. The prophet describes a condition already true of him, not an action in progress.', href: '/lexicon/H1820' },
          { form: 'אִישׁ טְמֵא שְׂפָתַיִם אָנֹכִי', sound: 'eesh te-me se-fa-ta-yim a-no-khee', gloss: 'I am a man unclean of lips' },
        ],
      },
      {
        title: 'A verbless confession and its witness',
        body: 'The second confession repeats the same shape and adds a participle for dwelling. The final clause names what the eyes have seen, with the object marker marking the definite object.',
        lines: [
          { form: 'יוֹשֵׁב', sound: 'yo-shev', gloss: 'dwelling' },
          { form: 'אֶת הַמֶּלֶךְ יְהוָה צְבָאוֹת רָאוּ עֵינָי', sound: 'et ham-me-lekh a-do-nai tse-va-ot ra-u ey-nay', gloss: 'my eyes have seen the King, the LORD of hosts' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of verb is וָאֹמַר, and what does it do to the rest of the verse?', answer: 'It is a qal wayyiqtol, first person singular, meaning \'and I said\'. It introduces reported speech, so the woe and the two causal clauses are the content of the prophet\'s words.' },
      { prompt: 'In אִישׁ טְמֵא שְׂפָתַיִם אָנֹכִי, which part is the predicate and which is the subject?', answer: 'The noun phrase \'a man unclean of lips\' is the predicate, and the pronoun אָנֹכִי is the subject. The clause has no verb.' },
      { prompt: 'What marks the object in the last clause, and what is the subject of רָאוּ?', answer: 'The object marker אֶת stands before \'the King, the LORD of hosts\'. The subject of רָאוּ is עֵינָי, \'my eyes\'.' },
    ],
  },
  {
    slug: 'syn2-isa40-speak',
    title: 'Comfort, speak, call: imperatives and the ki clause',
    aim: 'Read Isaiah 40:1–2 as a chain of plural imperatives followed by three ki clauses that give the reason for comfort, and name the clause parts that carry the argument.',
    practices: ['Read the verse aloud and mark each imperative with your finger before you look at any gloss.', 'Underline every occurrence of כִּי and say what reason it introduces.'],
    passage: { reference: 'Isaiah 40:1–2', href: '/word/read?book=Isaiah&chapter=40&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'The construct chain and the suffix', body: 'Several forms in these verses are construct nouns carrying a pronominal suffix: עַמִּי, אֱלֹהֵיכֶם, צְבָאָהּ, עֲוֺנָהּ, and חַטֹּאתֶיהָ. A construct form is bound to what follows, but a suffix can stand in place of the following noun, so the bound relationship is expressed by the pronoun. Watch the gender of the suffix: the 1cs on עַמִּי makes the people the speaker\'s own, while the 3fs suffixes on צְבָאָהּ, עֲוֺנָהּ, and חַטֹּאתֶיהָ all point back to Jerusalem, the feminine city named in the previous clause. The suffixes are what hold the paragraph together.' },
    ],
    steps: [
      {
        title: 'A doubled command to a plural people',
        body: 'The opening is not a statement but a command, and it is given twice. The verb is piel imperative 2mp, so the speakers are told, as a group, to comfort. The one comforted is named by a construct form with a suffix.',
        lines: [
          { form: 'נַחֲמוּ', sound: 'na-kha-mu', gloss: 'comfort (plural addressees)', href: '/lexicon/H5162' },
          { form: 'נַחֲמוּ עַמִּי', sound: 'na-kha-mu a-mee', gloss: 'comfort my people', note: 'The repetition is the point: the command is issued twice before any reason is given. The suffix on עַמִּי binds the people to the speaker, so the comfort is owed to those who belong to him.' },
        ],
      },
      {
        title: 'Who says it, and to whom',
        body: 'The next two words identify the speaker and the addressees. The noun with the plural suffix names God as the one whose word this is, and the imperfect verb follows its subject.',
        lines: [
          { form: 'יֹאמַר', sound: 'yo-mar', gloss: 'he says', href: '/lexicon/H559' },
          { form: 'אֱלֹהֵיכֶם', sound: 'e-lo-hey-khem', gloss: 'your God (plural addressees)', href: '/lexicon/H430' },
        ],
      },
      {
        title: 'Three ki clauses give the reason',
        body: 'In verse 2 the commands continue, and then three clauses each begin with כִּי. Each one states a completed fact, and each fact is the ground for the comfort commanded. The perfect forms present the matter as settled.',
        lines: [
          { form: 'כִּי מָלְאָה צְבָאָהּ', sound: 'ki ma-le-a tse-va-a', gloss: 'for her service is complete', note: 'The verb is qal perfect 3fs and agrees with the feminine noun that follows it. The clause is verb first, subject second, which puts the completed action in view before the one who completed it.' },
          { form: 'כִּי נִרְצָה עֲוֺנָהּ', sound: 'ki nir-tsa a-vo-na', gloss: 'for her guilt has been accepted' },
          { form: 'כִּי לָקְחָה מִיַּד יְהוָה', sound: 'ki la-ke-kha mi-yad a-do-nai', gloss: 'for she has taken from the hand of the LORD' },
        ],
      },
    ],
    checks: [
      { prompt: 'What person and number are the commands in verse 1, and who is addressed?', answer: 'They are 2mp imperatives, so a group is addressed, and the comfort is directed to עַמִּי, my people.' },
      { prompt: 'How many ki clauses are in verse 2, and what does each one do?', answer: 'Three. Each gives a completed reason, stated with a perfect verb, that grounds the comfort commanded.' },
      { prompt: 'Which verb in verse 2 is niphal, and what does that binyan signal here?', answer: 'נִרְצָה is niphal perfect 3ms, so the subject is the one who receives acceptance rather than the one who grants it.' },
    ],
  },
  {
    slug: 'syn2-isa40-wings',
    title: 'The participle as predicate and the yiqtol promise',
    aim: 'Learn to read a participle as the predicate of a clause and a yiqtol chain as the promise that answers it.',
    practices: ['Underline every participle in verses 28–29 and 31, then say what each one predicates of its subject.', 'Read verse 31 aloud and mark each yiqtol verb; note how the negatives divide the line into pairs.'],
    passage: { reference: 'Isaiah 40:28–31', href: '/word/read?book=Isaiah&chapter=40&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Why the participles and yiqtol verbs belong together', body: 'Verses 28–29 describe the LORD with participles: בּוֹרֵא creating, נֹתֵן giving. A participle presents an ongoing characteristic, so the LORD is shown as one who creates and gives without pause. Verse 31 then names the people with a participle, וְקוֹיֵ those who wait, and follows it with yiqtol verbs: יַחֲלִיפוּ they will renew, יָרוּצוּ they will run. The participles fix identity; the yiqtol verbs carry the promise forward. Read the two forms together and the passage moves from who the LORD is to what he will do for those who wait.' },
    ],
    steps: [
      {
        title: 'The participle stands in the predicate',
        body: 'Verse 28 opens with two questions, then names the LORD and puts a participle right after him. The participle is the predicate: it tells you what the LORD is and does, not a finished act.',
        lines: [
          { form: 'בּוֹרֵא', sound: 'bo-re', gloss: 'creating', note: 'A qal active participle, masculine singular, agreeing with the subject יְהוָה. It presents the LORD as the one who creates, an ongoing description rather than a single past event.', href: '/lexicon/H1254' },
          { form: 'בּוֹרֵא קְצוֹת', sound: 'bo-re ke-tsot', gloss: 'creator of the ends' },
          { form: 'הָאָרֶץ', sound: 'ha-a-rets', gloss: 'of the earth', href: '/lexicon/H776' },
        ],
      },
      {
        title: 'A construct chain names the ones who receive',
        body: 'In verse 29 the participle again carries the predicate, and a prepositional phrase marks the beneficiary. The second half adds a parallel line with the same shape.',
        lines: [
          { form: 'נֹתֵן', sound: 'no-ten', gloss: 'giving', href: '/lexicon/H5414' },
          { form: 'לַיָּעֵף', sound: 'lay-ya-ef', gloss: 'to the weary one' },
          { form: 'יַרְבֶּה', sound: 'yar-be', gloss: 'he multiplies' },
        ],
      },
      {
        title: 'The yiqtol chain answers the weariness',
        body: 'Verse 30 states the problem with two yiqtol verbs, and verse 31 answers with a run of yiqtol verbs. The subject shifts from youths to those who wait for the LORD, and the verbs shift from stumbling to running.',
        lines: [
          { form: 'וְקוֹיֵ', sound: 've-ko-ye', gloss: 'and those who wait for', note: 'A qal active participle masculine plural in construct with the divine name that follows. The participle works as a noun here: it names the group, and the yiqtol verbs that follow tell what they will do.', href: '/lexicon/H6960' },
          { form: 'יַחֲלִיפוּ', sound: 'ya-kha-li-fu', gloss: 'they will renew', href: '/lexicon/H2498' },
          { form: 'יָרוּצוּ', sound: 'ya-ru-tsu', gloss: 'they will run', href: '/lexicon/H7323' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 28, what does בּוֹרֵא predicate of יְהוָה, and what form is it?', answer: 'It predicates creating: the LORD is the one who creates the ends of the earth. It is a qal active participle masculine singular.' },
      { prompt: 'In verse 31, which form names the group that receives the promise, and which verbs tell what they will do?', answer: 'וְקוֹיֵ names them, those who wait for the LORD. The yiqtol verbs יַחֲלִיפוּ, יַעֲלוּ, יָרוּצוּ, יֵלְכוּ tell what they will do.' },
      { prompt: 'How does verse 30 set up the promise of verse 31?', answer: 'Verse 30 says youths grow weary and stumble, using the yiqtol verbs וְיִעֲפוּ and יִכָּשֵׁלוּ. Verse 31 answers with those who wait for the LORD, who run and walk without growing weary.' },
    ],
  },
  {
    slug: 'syn2-1sam17-contrast',
    title: 'You and I: the independent pronouns',
    aim: 'Read the two halves of David\'s speech in 1 Samuel 17:45 and see how the pronouns you and I carry the contrast, and how each half is built around its pronoun.',
    practices: ['Underline every independent pronoun in the verse and say who it points to.', 'Read the verse aloud twice: once for the Philistine\'s half, once for David\'s half.'],
    passage: { reference: '1 Samuel 17:45', href: '/word/read?book=1%20Samuel&chapter=17&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Two pronouns, two clauses', body: 'The verse is built as a pair. In the first half the pronoun you is the subject and the participle coming agrees with it; in the second half the pronoun I takes that place, and the same participle agrees with it instead. The prepositions then point in opposite directions: to me in the first half, to you in the second. The contrast is not carried by the verbs, which are identical, but by the pronouns and the suffixes attached to the prepositions. Read the two halves side by side and the argument of the verse stands out before a single weapon or name is mentioned.' },
    ],
    steps: [
      {
        title: 'The Philistine stands under his pronoun',
        body: 'The speech opens with a report of David speaking, then turns to address the Philistine directly. The pronoun comes first, before the participle, so the hearer is named before anything is said about him.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said' },
          { form: 'אַתָּה', sound: 'a-ta', gloss: 'you, the Philistine, standing here', note: 'The pronoun is singular masculine, so it addresses one man, not an army. It is the subject, and the participle that follows agrees with it.' },
          { form: 'בָּא', sound: 'ba', gloss: 'coming' },
          { form: 'אֵלַי', sound: 'e-lay', gloss: 'against me', href: '/lexicon/H413' },
        ],
      },
      {
        title: 'Weapons name the means',
        body: 'Three prepositional phrases follow, each naming what the Philistine brings. The prepositions hang on the participle, so the clause reads: you are coming to me with sword and with spear and with javelin.',
        lines: [
          { form: 'בְּחֶרֶב', sound: 'be-khe-rev', gloss: 'with a sword' },
          { form: 'וּבַחֲנִית', sound: 'u-va-kha-nit', gloss: 'and with a spear', href: '/lexicon/H2595' },
          { form: 'וּבְכִידוֹן', sound: 'u-vkhi-don', gloss: 'and with a javelin', href: '/lexicon/H3591' },
        ],
      },
      {
        title: 'David answers with his own pronoun',
        body: 'The second half opens with the same shape turned around. The conjunction joins David\'s pronoun to the sentence, and the same participle follows, so the two halves stand side by side and answer each other.',
        lines: [
          { form: 'וְאָנֹכִי', sound: 've-a-no-khi', gloss: 'but I', note: 'This is the first person singular pronoun, joined to the sentence by the conjunction. It matches the you of the first half and sets David over against the Philistine.', href: '/lexicon/H595' },
          { form: 'בָא', sound: 'va', gloss: 'coming', href: '/lexicon/H935' },
          { form: 'אֵלֶיךָ', sound: 'e-ley-kha', gloss: 'against you', href: '/lexicon/H413' },
        ],
      },
      {
        title: 'The name that fills the last phrase',
        body: 'What David comes with is not a weapon but a name. The preposition governs a construct chain, and the chain is then expanded by further words in construct, each depending on the one before it.',
        lines: [
          { form: 'בְּשֵׁם', sound: 'be-shem', gloss: 'in the name of' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
          { form: 'צְבָאוֹת', sound: 'tse-va-ot', gloss: 'of hosts', href: '/lexicon/H6635' },
          { form: 'אֱלֹהֵי', sound: 'e-lo-hay', gloss: 'God of', href: '/lexicon/H430' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the subject of the clause that begins with the Philistine\'s pronoun?', answer: 'The pronoun you, singular masculine; the participle coming agrees with it.' },
      { prompt: 'What does David say he comes with, and how is that phrase built?', answer: 'In the name of the LORD of hosts, the God of the ranks of Israel: a preposition with a noun in construct, expanded by further words in construct.' },
      { prompt: 'What is the last verb in the verse, and who does it address?', answer: 'You have taunted, a second person singular masculine form, addressed to the Philistine.' },
    ],
  },
  {
    slug: 'syn2-prov1-fear',
    title: 'The construct phrase as subject',
    aim: 'Read the opening clause of Proverbs 1:7 by finding its subject, recognising the construct chain that builds it, and seeing how the rest of the verse hangs on that subject.',
    practices: ['Copy the first three words of the verse and mark which word is the construct and which is the absolute that governs it.', 'Say aloud what the whole first clause claims before you look at the second half of the verse.'],
    passage: { reference: 'Proverbs 1:7', href: '/word/read?book=Proverbs&chapter=1&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Why the first word is construct', body: 'The opening word cannot be read as a free-standing noun. Its form is the construct state, and the divine name that follows is the absolute that completes it. Together the pair means \'the fear of the LORD\', and that whole phrase, not the first word alone, is the subject of the clause. The same pattern appears again immediately: רֵאשִׁית is construct and דָּעַת is the absolute that completes it. Two chains stand side by side, and the verbless clause joins them: subject first, predicate second. When you meet a construct noun, look for the word it leans on before you assign any role in the clause.' },
    ],
    steps: [
      {
        title: 'The subject is a chain, not a single word',
        body: 'The verse opens with a subject built from two nouns bound together. The first noun is in the construct state, so it leans on the next word to complete its meaning.',
        lines: [
          { form: 'יִרְאַת', sound: 'yir-at', gloss: 'fear of', note: 'The construct form cannot stand alone here; it waits for the word that names what is feared.', href: '/lexicon/H3374' },
          { form: 'יִרְאַת יְהוָה', sound: 'yir-at a-do-nai', gloss: 'the fear of the LORD' },
        ],
      },
      {
        title: 'The predicate names the whole',
        body: 'After the bound pair comes a second construct noun, and it reaches forward to its own absolute. This second chain forms the predicate of a verbless clause.',
        lines: [
          { form: 'רֵאשִׁית', sound: 're-shit', gloss: 'the beginning of' },
          { form: 'דָּעַת', sound: 'da-at', gloss: 'knowledge', note: 'This absolute noun closes the predicate chain: the beginning belongs to knowledge.' },
        ],
      },
      {
        title: 'The second half turns the clause',
        body: 'The final words name those who reject the whole claim. The verb comes last, after its subject, and the subject is a plural adjective used as a noun.',
        lines: [
          { form: 'אֱוִילִים', sound: 'e-vi-lim', gloss: 'fools', href: '/lexicon/H191' },
          { form: 'בָּזוּ', sound: 'ba-zu', gloss: 'they have despised' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word completes the construct noun יִרְאַת?', answer: 'יְהוָה, the divine name that follows it; together they form the subject of the clause.' },
      { prompt: 'What is the predicate of the opening verbless clause?', answer: 'The chain רֵאשִׁית דָּעַת, \'the beginning of knowledge\'.' },
      { prompt: 'Where does the verb stand in the second half of the verse, and what is its subject?', answer: 'The verb בָּזוּ stands last, after its subject אֱוִילִים.' },
    ],
  },
  {
    slug: 'syn2-mic6-infinitives',
    title: 'What the LORD requires',
    aim: 'Read Micah 6:8 as a clause built around three verbal nouns, and see how each one names something the LORD asks of you.',
    practices: ['Read the verse aloud twice and mark where the question ends and the answer begins.', 'Underline the three forms that name what is required, then say what each one asks of a person.'],
    passage: { reference: 'Micah 6:8', href: '/word/read?book=Micah&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Two nouns joined as one', body: 'The phrase וְאַהֲבַת חֶסֶד joins a construct noun to the noun that follows it. The first noun is bound to the second, so the pair reads as one idea: love of steadfast kindness. The same shape appears in עֲשׂוֹת מִשְׁפָּט, where the infinitive governs the noun after it. Hebrew often stacks these bound pairs to name a single requirement rather than two separate ones. Read each pair as one phrase before you read the list as three.' },
    ],
    steps: [
      {
        title: 'The question and its answer',
        body: 'The verse opens with a report and a question, then answers it. The answer is introduced by a pair of particles that together mean \'but rather\'.',
        lines: [
          { form: 'הִגִּיד', sound: 'hi-geed', gloss: 'he has told' },
          { form: 'מַה', sound: 'ma', gloss: 'what?', href: '/lexicon/H4100' },
          { form: 'כִּי אִם', sound: 'ki im', gloss: 'but rather' },
        ],
      },
      {
        title: 'The LORD as subject',
        body: 'The second question has the LORD as its subject and a participle as its predicate. The participle names the LORD\'s standing stance, not a single act.',
        lines: [
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
          { form: 'דּוֹרֵשׁ', sound: 'do-resh', gloss: 'is seeking', href: '/lexicon/H1875' },
          { form: 'מִמְּךָ', sound: 'mim-kha', gloss: 'from you' },
        ],
      },
      {
        title: 'Three things required',
        body: 'The answer is not a clause with a verb but a list of three verbal nouns. Each one names an action to be lived out.',
        lines: [
          { form: 'עֲשׂוֹת', sound: 'a-sot', gloss: 'to do', href: '/lexicon/H6213' },
          { form: 'מִשְׁפָּט', sound: 'mish-pat', gloss: 'justice' },
          { form: 'וְאַהֲבַת', sound: 've-a-ha-vat', gloss: 'and love of', href: '/lexicon/H160' },
          { form: 'לֶכֶת', sound: 'le-khet', gloss: 'to walk', href: '/lexicon/H3212' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are the three things the verse says the LORD requires?', answer: 'To do justice, to love steadfast kindness, and to walk humbly with your God.' },
      { prompt: 'Which form names the LORD\'s stance toward what he asks?', answer: 'דּוֹרֵשׁ, a participle meaning \'is seeking\'.' },
      { prompt: 'How is the answer to the question introduced?', answer: 'By כִּי אִם, meaning \'but rather\'.' },
    ],
  },
  {
    slug: 'syn2-hab3-ki',
    title: 'The ki clause and the yiqtol that answers it',
    aim: 'Read Habakkuk 3:17–18 as one sentence: a long ki clause that lists what is missing, and a first-person cohortative clause that answers it.',
    practices: ['Read verse 17 aloud and mark each place where a subject is named and a verb follows it.', 'Find the two cohortative verbs in verse 18 and say what each one adds to the other.'],
    passage: { reference: 'Habakkuk 3:17–18', href: '/word/read?book=Habakkuk&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Two cohortatives, one resolve', body: 'The two verbs of verse 18 are both first-person cohortative, and Hebrew often pairs them to express a settled resolve rather than two separate acts. The first, אֶעְלוֹזָה, names exultation; the second, אָגִילָה, names rejoicing. Each is followed by its own prepositional phrase, first בַּיהוָה and then בֵּאלֹהֵי יִשְׁעִי, so the pair is balanced: the same speaker, the same resolve, twice grounded. Read them as one movement of the will, not as a sequence of events.' },
    ],
    steps: [
      {
        title: 'The ki clause opens with its subject',
        body: 'The conjunction כִּי introduces the whole list of losses, and the first clause shows the ordinary Hebrew order: subject, then negative, then verb.',
        lines: [
          { form: 'כִּי', sound: 'ki', gloss: 'for, introducing the grounds for what follows' },
          { form: 'תְאֵנָה', sound: 'te-e-na', gloss: 'the fig tree, subject of the clause', href: '/lexicon/H8384' },
          { form: 'לֹא תִפְרָח', sound: 'lo tif-rakh', gloss: 'it will not sprout' },
        ],
      },
      {
        title: 'Verbless clauses carry the emptiness',
        body: 'Twice the text uses the negative particle with no verb at all. The predicate is simply the absence itself, and the noun that follows names what is gone.',
        lines: [
          { form: 'וְאֵין יְבוּל', sound: 've-eyn ye-vul', gloss: 'and there is no produce' },
          { form: 'וְאֵין בָּקָר', sound: 've-eyn ba-kar', gloss: 'and there is no cattle', note: 'A verbless clause has no form of \'to be\'; the negative particle plus a noun is the whole predicate. The same shape appears in both halves of the verse, framing the list of failures.' },
        ],
      },
      {
        title: 'The answer turns on a pronoun',
        body: 'Verse 18 begins with the pronoun for \'I\' joined to a conjunction. That single word sets the prophet over against everything just described, and the prepositional phrase follows him.',
        lines: [
          { form: 'וַאֲנִי', sound: 'wa-a-nee', gloss: 'but I, emphatic subject', href: '/lexicon/H589' },
          { form: 'בַּיהוָה', sound: 'bay-hva', gloss: 'in the LORD' },
          { form: 'אֶעְלוֹזָה', sound: 'e-e-lo-za', gloss: 'I will exult', href: '/lexicon/H5937' },
        ],
      },
    ],
    checks: [
      { prompt: 'In the clause כִּי תְאֵנָה לֹא תִפְרָח, which word is the subject and which is the verb?', answer: 'תְאֵנָה is the subject, and תִפְרָח is the verb, negated by לֹא.' },
      { prompt: 'What kind of clause is וְאֵין בָּקָר בָּרְפָתִים?', answer: 'A verbless clause: the negative particle with a noun forms the predicate, and there is no verb.' },
      { prompt: 'What does the opening וַאֲנִי do to the flow of the sentence?', answer: 'It sets the speaker emphatically against the losses just listed, as the subject of the cohortative verbs that follow.' },
    ],
  },
  {
    slug: 'syn2-lam3-portion',
    title: 'My portion: a verbless clause',
    aim: 'Read Lamentations 3:24 as a short poem of two clauses, and learn to name the parts of a verbless clause and a construct form with a suffix.',
    practices: ['Say the verse aloud twice, then mark where the first clause ends and the second begins.', 'Find the two forms that carry a first-person singular suffix and say whose portion and whose soul they name.'],
    passage: { reference: 'Lamentations 3:24', href: '/word/read?book=Lamentations&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Naming the parts of a verbless clause', body: 'In a verbless clause you name a subject and a predicate, not a verb. In the opening of this verse the predicate is the divine name and the subject is the suffixed noun, which is why the line reads as a confession rather than a statement about a portion in general. The order matters: the predicate is placed first, and Hebrew uses that position to give it weight. When you meet a clause like this, ask which member is the thing being identified and which is the thing identified as it. Here the LORD is identified as the speaker\'s portion, and the whole verse grows out of that identification. The second clause then supplies the speaker, and the final verb supplies the response.' },
    ],
    steps: [
      {
        title: 'The first clause has no verb',
        body: 'The opening words are a clause with no verb at all. Hebrew can join a subject and a predicate by simply setting them side by side, and the reader supplies the verb "is." Here the predicate stands first for emphasis.',
        lines: [
          { form: 'חֶלְקִי', sound: 'khel-ki', gloss: 'my portion', note: 'The noun is in the construct state and carries a first-person singular suffix, so it means "the portion belonging to me."', href: '/lexicon/H2506' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
          { form: 'חֶלְקִי יְהוָה', sound: 'khel-ki a-do-nai', gloss: 'the LORD is my portion' },
        ],
      },
      {
        title: 'The speaker is named',
        body: 'The second clause reports who says this. The verb comes first, then its subject, which is the ordinary order in Hebrew narrative and poetry alike.',
        lines: [
          { form: 'אָמְרָה', sound: 'a-me-ra', gloss: 'she has said', note: 'The form is qal perfect, third person feminine singular, so its subject must be feminine.', href: '/lexicon/H559' },
          { form: 'נַפְשִׁי', sound: 'naf-shi', gloss: 'my soul' },
        ],
      },
      {
        title: 'The conclusion drawn',
        body: 'A preposition with its particle introduces the result, and a single verb closes the verse. The speaker\'s whole self rests on the confession just made.',
        lines: [
          { form: 'עַל כֵּן', sound: 'al ken', gloss: 'therefore' },
          { form: 'אוֹחִיל', sound: 'o-khil', gloss: 'I will wait', href: '/lexicon/H3176' },
        ],
      },
    ],
    checks: [
      { prompt: 'What carries the predicate in the first clause of the verse?', answer: 'The divine name, placed first, with the suffixed noun as subject; no verb is present.' },
      { prompt: 'Which form tells you the speaker of the confession is feminine?', answer: 'The qal perfect third person feminine singular verb, whose subject is the feminine noun for soul.' },
      { prompt: 'What does the final verb say the speaker will do?', answer: 'The speaker will wait, and the verse closes on that resolve.' },
    ],
  },
  {
    slug: 'syn2-jer31-hen',
    title: 'The covenant I will cut: promise and outcome',
    aim: 'Read the covenant promise of Jeremiah 31:33 as a sequence of clauses, and see how a perfect and an imperfect carry the LORD\'s resolve.',
    practices: ['Underline every verb in the verse and mark whether it is perfect or imperfect.', 'Circle the two occurrences of אֶת and decide which one is a preposition and which is the object marker.', 'Draw a line from each pronominal suffix to the noun it belongs to.'],
    passage: { reference: 'Jeremiah 31:33', href: '/word/read?book=Jeremiah&chapter=31&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Perfect and imperfect in one promise', body: 'The verse holds נָתַתִּי, a qal perfect, beside אֶכְתֲּבֶנָּה, a qal imperfect. The perfect presents the giving as a completed act, while the imperfect presents the writing as what the LORD will do. The two are not in tension; together they describe one settled purpose. The same pattern returns at the end, where וְהָיִיתִי is a qal perfect and יִהְיוּ is a qal imperfect. Read the pair as one promise: what the LORD has given, he will also write.' },
    ],
    steps: [
      {
        title: 'The covenant defined by a relative clause',
        body: 'The verse opens with a verbless clause: זֹאת is the subject and הַבְּרִית is the predicate, so the sentence says \'this is the covenant.\' The relative particle אֲשֶׁר then attaches the clause that defines it, and its verb is אֶכְרֹת, a qal imperfect first person singular.',
        lines: [
          { form: 'זֹאת הַבְּרִית', sound: 'zot hab-rit', gloss: 'this is the covenant' },
          { form: 'אֲשֶׁר אֶכְרֹת', sound: 'a-sher ekh-rot', gloss: 'which I will cut' },
          { form: 'אֶת בֵּית יִשְׂרָאֵל', sound: 'et beyt yis-ra-el', gloss: 'with the house of Israel', note: 'Here אֶת is the preposition \'with,\' not the object marker. The covenant is cut with a partner, and the partner is named by the construct chain בֵּית יִשְׂרָאֵל.' },
        ],
      },
      {
        title: 'The time frame and the speaker',
        body: 'The phrase אַחֲרֵי הַיָּמִים הָהֵם sets the covenant in days still to come. The noun הַיָּמִים is plural and definite, and the pronoun הָהֵם agrees with it in gender and number. The clause closes with נְאֻם יְהוָה, a construct chain that names the speaker of the whole promise.',
        lines: [
          { form: 'אַחֲרֵי הַיָּמִים הָהֵם', sound: 'a-kha-ray hay-ya-mim ha-hem', gloss: 'after those days' },
          { form: 'נְאֻם יְהוָה', sound: 'ne-um a-do-nai', gloss: 'the utterance of the LORD' },
        ],
      },
      {
        title: 'What the LORD does and what he becomes',
        body: 'The main clause arrives with two first person singular verbs: נָתַתִּי is a qal perfect, \'I have given,\' and אֶכְתֲּבֶנָּה is a qal imperfect with a feminine singular suffix, \'I will write it.\' The suffix points back to תּוֹרָתִי.',
        lines: [
          { form: 'נָתַתִּי אֶת תּוֹרָתִי', sound: 'na-ta-ti et to-ra-ti', gloss: 'I have given my instruction', note: 'This אֶת is the object marker, and it marks תּוֹרָתִי as the direct object of נָתַתִּי. The noun carries a first person singular suffix, so the instruction belongs to the speaker.' },
          { form: 'בְּקִרְבָּם', sound: 'be-kir-bam', gloss: 'within them' },
          { form: 'וְעַל לִבָּם אֶכְתֲּבֶנָּה', sound: 've-al li-bam ekh-ta-ven-na', gloss: 'and on their heart I will write it' },
          { form: 'וְהָיִיתִי', sound: 've-ha-yi-ti', gloss: 'and I will be', href: '/lexicon/H1961' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb in the verse is a qal perfect first person singular that speaks of giving?', answer: 'נָתַתִּי, \'I have given.\'' },
      { prompt: 'What does the suffix on אֶכְתֲּבֶנָּה point back to?', answer: 'It points back to תּוֹרָתִי, the instruction the LORD has given.' },
      { prompt: 'Which word in the verse is a demonstrative pronoun feminine singular?', answer: 'זֹאת, \'this,\' the subject of the opening verbless clause.' },
    ],
  },
  {
    slug: 'syn2-ps121-verbless',
    title: 'The participle and the verbless help clause',
    aim: 'Read Psalm 121:1–4 as a sequence of clauses: a verbless help clause, a participle that names the LORD, and jussives that ask him to keep watch.',
    practices: ['Say each verse aloud, then name the subject and the predicate of the clause before you translate it.', 'Mark every participle in verses 2–4 and ask what it does in its clause: names the LORD, or names the keeper.'],
    passage: { reference: 'Psalms 121:1–4', href: '/word/read?book=Psalms&chapter=121&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Who is the subject of the keeping', body: 'In verse 3 the participle שֹׁמְרֶךָ stands at the end of its clause, and the jussives before it ask that the foot not be moved and that the keeper not slumber. In verse 4 the same participle appears again, now with יִשְׂרָאֵל after it, and the negatives are לֹא with the imperfect rather than אַל with the jussive. The psalm moves from a request to a statement: the one asked to keep watch is announced as the keeper of Israel, and the verbs say plainly that he does not slumber and does not sleep.' },
    ],
    steps: [
      {
        title: 'A verbless clause names the help',
        body: 'Verse 2 has no verb. The help is simply identified with the LORD, and the participle then describes him.',
        lines: [
          { form: 'עֶזְרִי', sound: 'ez-ri', gloss: 'my help', note: 'The noun is construct and carries a suffix, so the clause begins with what belongs to the speaker.', href: '/lexicon/H5828' },
          { form: 'מֵעִם יְהוָה', sound: 'me-im a-do-nai', gloss: 'from with the LORD' },
          { form: 'עֹשֵׂה', sound: 'o-se', gloss: 'maker of' },
        ],
      },
      {
        title: 'The participle as a title',
        body: 'The participle is construct, so it takes the next words as its object. It does not report an action; it names who the LORD is.',
        lines: [
          { form: 'עֹשֵׂה שָׁמַיִם', sound: 'o-se sha-ma-yim', gloss: 'maker of heaven' },
          { form: 'וָאָרֶץ', sound: 'va-a-rets', gloss: 'and earth', href: '/lexicon/H776' },
        ],
      },
      {
        title: 'Jussives ask for keeping',
        body: 'In verse 3 the negative with the jussive asks that something not happen. The participle then names the one who does the keeping.',
        lines: [
          { form: 'אַל יִתֵּן', sound: 'al yi-ten', gloss: 'let him not give' },
          { form: 'שֹׁמְרֶךָ', sound: 'sho-me-re-kha', gloss: 'your keeper', note: 'The participle is construct with a suffix, so the one who keeps is named together with the person kept.' },
          { form: 'לֹא יָנוּם', sound: 'lo ya-num', gloss: 'he will not slumber' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 2, which word carries the predicate of the verbless clause?', answer: 'עֶזְרִי is the subject, and מֵעִם יְהוָה with the participle עֹשֵׂה gives the predicate: my help is from with the LORD, maker of heaven and earth.' },
      { prompt: 'Why does verse 3 use אַל with יִתֵּן but verse 4 uses לֹא with יָנוּם?', answer: 'Verse 3 asks that something not happen, so the negative particle stands with the jussive. Verse 4 states that it does not happen, so לֹא stands with the imperfect.' },
      { prompt: 'What does the participle שׁוֹמֵר govern in verse 4?', answer: 'It is construct, so it takes יִשְׂרָאֵל as the one kept: the keeper of Israel.' },
    ],
  },
]
