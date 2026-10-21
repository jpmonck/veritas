import type { CourseLesson } from './types'

export const aramaicExegesisMore2Lessons: CourseLesson[] = [
  {
    slug: 'exe-more2-daniel-2-4',
    title: 'Live forever: a court greeting',
    aim: 'Learn to recognize the greeting חֱיִי לְעָלְמִין and the verbless opening of a royal address.',
    practices: ['Find the verb in the greeting.', 'Note the preposition ל with the plural noun.'],
    passage: { reference: 'Daniel 2:4', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'The greeting', body: 'The words מַלְכָּא לְעָלְמִין חֱיִי open the speech. The verb חֱיִי comes last, and the phrase לְעָלְמִין means \'forever\'. This is a fixed court formula, not a full sentence with a subject and predicate.' },
    ],
    steps: [
      {
        title: 'The verb of the greeting',
        body: 'חֱיִי is the verb \'live\'. It is the only verb in the greeting, and it stands at the end.',
        lines: [
          { form: 'חֱיִי', sound: 'khe-yee', gloss: 'live!', note: 'The form is used in a greeting.', href: '/lexicon/H2418?language=aramaic' },
        ],
      },
      {
        title: 'The phrase for forever',
        body: 'לְעָלְמִין is a preposition with a plural noun. Together with the verb it means \'live forever\'.',
        lines: [
          { form: 'לְעָלְמִין', sound: 'le-al-meen', gloss: 'forever', note: 'The preposition ל is prefixed.', href: '/lexicon/H5957?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the phrase לְעָלְמִין add to the greeting?', answer: 'It means \'forever\' and completes the wish for the king\'s life.' },
      { prompt: 'Where does the verb חֱיִי stand in the greeting?', answer: 'It stands at the end of the phrase.' },
    ],
  },
  {
    slug: 'exe-more2-daniel-2-11',
    title: 'There is no one: the existential clause',
    aim: 'Learn how Aramaic says \'there is\' and \'there is not\' with אִיתַי and לָא.',
    practices: ['Locate the two existential clauses.', 'See how the adjective describes the word.'],
    passage: { reference: 'Daniel 2:11', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Existential clauses', body: 'Aramaic uses אִיתַי for \'there is\' and לָא אִיתַי for \'there is not\'. The thing that exists follows the particle. In this verse the word is described by the adjective יַקִּירָה, \'difficult\' or \'weighty\'.' },
    ],
    steps: [
      {
        title: 'There is not',
        body: 'The clause לָא אִיתַי introduces the negative statement: \'there is not\'.',
        lines: [
          { form: 'לָא אִיתַי', sound: 'la ee-tai', gloss: 'there is not', note: 'The negative particle precedes the existential.' },
        ],
      },
      {
        title: 'The adjective of the matter',
        body: 'The word יַקִּירָה describes the matter as weighty or difficult. It agrees with the noun it modifies.',
        lines: [
          { form: 'יַקִּירָה', sound: 'ya-kee-ra', gloss: 'difficult, weighty', note: 'The adjective follows the noun it describes.', href: '/lexicon/H3358?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does Aramaic express \'there is not\' in this verse?', answer: 'With the negative particle לָא followed by the existential אִיתַי.' },
      { prompt: 'What does the adjective יַקִּירָה describe?', answer: 'It describes the matter as weighty or difficult.' },
    ],
  },
  {
    slug: 'exe-more2-daniel-2-13',
    title: 'Being killed: the passive participle',
    aim: 'Recognize the passive participle מִתְקַטְּלִין and the preposition ל with an infinitive.',
    practices: ['Find the participle that describes the wise men.', 'Note the prefixed preposition on the infinitive.'],
    passage: { reference: 'Daniel 2:13', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'The passive participle', body: 'The form מִתְקַטְּלִין is a participle describing the wise men as \'being killed\'. The same root appears again with the preposition ל in לְהִתְקְטָלָה, \'to be killed\'. The prefix מִתְ־ marks the Hithpaal participle here.' },
    ],
    steps: [
      {
        title: 'The participle of being killed',
        body: 'מִתְקַטְּלִין agrees with the plural subject and expresses an ongoing action.',
        lines: [
          { form: 'מִתְקַטְּלִין', sound: 'mit-kat-leen', gloss: 'being killed', note: 'The ending ־ִין marks the plural.', href: '/lexicon/H6992?language=aramaic' },
        ],
      },
      {
        title: 'The infinitive with ל',
        body: 'The preposition ל is prefixed to the infinitive לְהִתְקְטָלָה, meaning \'to be killed\'.',
        lines: [
          { form: 'לְהִתְקְטָלָה', sound: 'le-hit-ke-ta-la', gloss: 'to be killed', note: 'The ל is prefixed to the infinitive.', href: '/lexicon/H6992?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle מִתְקַטְּלִין tell us about the wise men?', answer: 'It says they were being killed.' },
      { prompt: 'What is the function of the ל on לְהִתְקְטָלָה?', answer: 'It is a preposition prefixed to the infinitive, meaning \'to be killed\'.' },
    ],
  },
  {
    slug: 'exe-more2-daniel-2-22',
    title: 'He reveals: the active participle',
    aim: 'Learn the active participle גָּלֵא and how it describes God\'s action.',
    practices: ['Identify the participle that opens the verse.', 'See the pair of determined abstract plurals.'],
    passage: { reference: 'Daniel 2:22', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'The active participle', body: 'The form גָּלֵא is an active participle meaning \'revealing\' or \'who reveals\'. It stands first in the verse and describes God\'s characteristic action. The two words that follow, עַמִּיקָתָא and וּמְסַתְּרָתָא, are determined abstract plurals: \'the deep things\' and \'the hidden things\'.' },
    ],
    steps: [
      {
        title: 'The participle of revealing',
        body: 'גָּלֵא is the active participle of the root גלה. It is predicate to הוּא and tells what God does.',
        lines: [
          { form: 'גָּלֵא', sound: 'ga-le', gloss: 'revealing', note: 'The participle is singular and masculine.', href: '/lexicon/H1541?language=aramaic' },
        ],
      },
      {
        title: 'The determined abstracts',
        body: 'The words עַמִּיקָתָא and מְסַתְּרָתָא are feminine plural with the determined ending ־ָתָא. They name what is deep and what is hidden.',
        lines: [
          { form: 'עַמִּיקָתָא', sound: 'a-mee-ka-ta', gloss: 'the deep things', note: 'The ending ־ָתָא marks the determined plural.', href: '/lexicon/H5994?language=aramaic' },
          { form: 'וּמְסַתְּרָתָא', sound: 'oo-mes-at-ra-ta', gloss: 'and the hidden things', note: 'The ו is prefixed.', href: '/lexicon/H5642?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle גָּלֵא say about God?', answer: 'It says he is the one who reveals.' },
      { prompt: 'What kind of words are עַמִּיקָתָא and מְסַתְּרָתָא?', answer: 'They are determined abstract plurals meaning \'the deep things\' and \'the hidden things\'.' },
    ],
  },
  {
    slug: 'exe-more2-daniel-2-24',
    title: 'The causative infinitive in Daniel 2:24',
    aim: 'Recognize the Haphel infinitive construct and how it expresses purpose.',
    practices: ['Find the infinitive construct in the verse.', 'Note the prefix that marks the causative stem.'],
    passage: { reference: 'Daniel 2:24', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'The Haphel infinitive', body: 'The form לְהוֹבָדָה is an infinitive construct in the Haphel stem. The prefix לְ marks the infinitive, and the הוֹ prefix signals the causative stem. Here it expresses purpose: the king gave the order to destroy the wise men.' },
    ],
    steps: [
      {
        title: 'Locate the infinitive',
        body: 'The word לְהוֹבָדָה follows the phrase עַל דִּי מַנִּי מַלְכָּא, which introduces the king\'s command. The infinitive completes the sense of the command.',
        lines: [
          { form: 'לְהוֹבָדָה', sound: 'le-ho-va-dah', gloss: 'to destroy', note: 'Infinitive construct Haphel of אבד.', href: '/lexicon/H7?language=aramaic' },
        ],
      },
      {
        title: 'The purpose clause',
        body: 'The infinitive is negated later by אַל תְּהוֹבֵד, showing the same root in a prohibitive form. The infinitive states the intended action.',
        lines: [
          { form: 'אַל תְּהוֹבֵד', sound: 'al te-ho-ved', gloss: 'do not destroy', note: 'Prohibitive Haphel imperfect of אבד.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is the infinitive לְהוֹבָדָה?', answer: 'It is Haphel, the causative stem.' },
      { prompt: 'What does the infinitive express in this verse?', answer: 'It expresses the purpose of the king\'s command: to destroy the wise men.' },
    ],
  },
  {
    slug: 'exe-more2-daniel-2-36',
    title: 'A verbless clause and a first-person verb',
    aim: 'See how Aramaic can make a statement without a verb and then add a finite verb.',
    practices: ['Identify the two parts of the verbless clause.', 'Note the imperfect form that follows.'],
    passage: { reference: 'Daniel 2:36', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Verbless clause', body: 'The clause דְּנָה חֶלְמָא has no verb. The demonstrative דְּנָה stands first, and the noun חֶלְמָא follows. Together they mean \'this is the dream.\' Aramaic often uses such verbless clauses for identification.' },
    ],
    steps: [
      {
        title: 'The demonstrative and noun',
        body: 'The demonstrative דְּנָה points to the dream, and חֶלְמָא names it. No form of \'to be\' appears.',
        lines: [
          { form: 'דְּנָה חֶלְמָא', sound: 'de-nah khel-mah', gloss: 'this is the dream', note: 'Verbless clause: demonstrative plus noun.' },
        ],
      },
      {
        title: 'The following verb',
        body: 'After the verbless clause, the imperfect נֵאמַר introduces the next action. The prefix נֵ marks the first-person plural.',
        lines: [
          { form: 'נֵאמַר', sound: 'ne-mar', gloss: 'we will say', note: 'Imperfect Peal of אמר, first-person plural.', href: '/lexicon/H560?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is דְּנָה חֶלְמָא called a verbless clause?', answer: 'Because it has no verb; the demonstrative and noun together mean \'this is the dream.\'' },
      { prompt: 'What person is the verb נֵאמַר?', answer: 'It is first-person plural, \'we will say.\'' },
    ],
  },
  {
    slug: 'exe-more2-daniel-2-43',
    title: 'The Hithpaal and a negated future',
    aim: 'Recognize the Hithpaal participle and the periphrastic future with לֶהֱוֺן.',
    practices: ['Find the Hithpaal participle and note its prefix.', 'See how לֶהֱוֺן with a participle forms a future.'],
    passage: { reference: 'Daniel 2:43', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Hithpaal and periphrastic future', body: 'The form מִתְעָרְבִין is a Hithpaal participle meaning \'mixing themselves.\' The prefix מִתְ marks the Hithpaal stem. With the verb לֶהֱוֺן (\'they will be\'), it forms a periphrastic future: \'they will be mixing.\' The negation וְלָא precedes the whole phrase.' },
    ],
    steps: [
      {
        title: 'The Hithpaal participle',
        body: 'The participle מִתְעָרְבִין describes the action of mixing. The same root appears later as מִתְעָרַב.',
        lines: [
          { form: 'מִתְעָרְבִין', sound: 'mit-e-a-re-veen', gloss: 'mixing themselves', note: 'Hithpaal participle of ערב.', href: '/lexicon/H6151?language=aramaic' },
        ],
      },
      {
        title: 'The negated periphrastic future',
        body: 'The phrase וְלָא לֶהֱוֺן דָּבְקִין means \'and they will not be clinging.\' The verb לֶהֱוֺן carries the future sense, and the participle דָּבְקִין completes it.',
        lines: [
          { form: 'וְלָא לֶהֱוֺן דָּבְקִין', sound: 've-la le-he-von dav-keen', gloss: 'and they will not be clinging', note: 'Negated periphrastic future with participle.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is the participle מִתְעָרְבִין?', answer: 'It is Hithpaal, with the prefix מִתְ.' },
      { prompt: 'How is the future expressed in וְלָא לֶהֱוֺן דָּבְקִין?', answer: 'By the verb לֶהֱוֺן (\'they will be\') plus the participle דָּבְקִין.' },
    ],
  },
  {
    slug: 'exe-more2-daniel-2-45',
    title: 'The Ithpeel perfect in Daniel 2:45',
    aim: 'Identify the Ithpeel perfect and its passive sense.',
    practices: ['Find the Ithpeel perfect form.', 'Note the prefix that marks the stem.'],
    passage: { reference: 'Daniel 2:45', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Ithpeel perfect', body: 'The form אִתְגְּזֶרֶת is an Ithpeel perfect, third-person feminine singular, from the root גזר. The prefix אִתְ marks the stem, and the form is passive: \'was cut out.\' The subject is אֶבֶן, a feminine noun.' },
    ],
    steps: [
      {
        title: 'The form and its subject',
        body: 'The word אֶבֶן (\'stone\') is the subject of אִתְגְּזֶרֶת. The verb agrees with it in gender and number.',
        lines: [
          { form: 'אִתְגְּזֶרֶת', sound: 'it-ge-ze-ret', gloss: 'was cut out', note: 'Ithpeel perfect, third-person feminine singular.', href: '/lexicon/H1505?language=aramaic' },
          { form: 'אֶבֶן', sound: 'e-ven', gloss: 'stone', note: 'Feminine noun, subject of the verb.', href: '/lexicon/H69?language=aramaic' },
        ],
      },
      {
        title: 'The passive sense',
        body: 'The Ithpeel stem often carries a passive or reflexive sense. Here the stone did not cut itself; it was cut out from the mountain.',
        lines: [
          { form: 'מִטּוּרָא אִתְגְּזֶרֶת', sound: 'mi-too-ra it-ge-ze-ret', gloss: 'from the mountain it was cut out', note: 'The preposition מִן with the noun טוּר.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is the verb אִתְגְּזֶרֶת?', answer: 'It is Ithpeel, marked by the prefix אִתְ.' },
      { prompt: 'What is the sense of the verb in this verse?', answer: 'It is passive: the stone \'was cut out\' from the mountain.' },
    ],
  },
  {
    slug: 'exe-more2-daniel-3-8',
    title: 'The idiom of accusation',
    aim: 'Recognize the idiom אֲכַלוּ קַרְצֵיהוֹן and read it as a charge brought, not a meal eaten.',
    practices: ['Say the phrase aloud and give its literal sense.', 'Explain why the literal sense does not fit the context.'],
    passage: { reference: 'Daniel 3:8', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'An idiom, not a menu', body: 'The verb אֲכַלוּ means they ate, and קַרְצֵיהוֹן means their pieces. Together the phrase means they brought charges. The words are common, but the sense is figurative, so translate the whole phrase rather than each part.' },
    ],
    steps: [
      {
        title: 'Hear the phrase',
        body: 'The two words stand side by side and belong together.',
        lines: [
          { form: 'וַאֲכַלוּ', sound: 'wa-a-kha-loo', gloss: 'and they ate', href: '/lexicon/H399?language=aramaic' },
          { form: 'קַרְצֵיהוֹן', sound: 'kar-tze-hon', gloss: 'their accusations', note: 'The idiom \'eat the pieces of\' means to accuse.', href: '/lexicon/H7170?language=aramaic' },
        ],
      },
      {
        title: 'Who acts',
        body: 'The subject is the men named just before the verb.',
        lines: [
          { form: 'גֻּבְרִין', sound: 'goov-reen', gloss: 'men', href: '/lexicon/H1400?language=aramaic' },
          { form: 'קְרִבוּ', sound: 'kre-voo', gloss: 'they came near', href: '/lexicon/H7127?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֲכַלוּ קַרְצֵיהוֹן mean as a whole?', answer: 'It means they brought charges, literally they ate their pieces.' },
      { prompt: 'Should you translate קַרְצֵיהוֹן as pieces here?', answer: 'No, the phrase is idiomatic and means an accusation.' },
    ],
  },
  {
    slug: 'exe-more2-daniel-3-21',
    title: 'Passive forms in the story',
    aim: 'Notice the passive verb כְּפִתוּ and read it as they were bound.',
    practices: ['Find the verb that carries the action on the men.', 'Compare it with the active verb וּרְמִיו that follows.'],
    passage: { reference: 'Daniel 3:21', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Action done to the subject', body: 'כְּפִתוּ is a passive perfect: the men did not bind, they were bound. The next verb וּרְמִיו is active, they cast them. Reading the two together shows who acts and who receives the action. Kautzsch describes such passive patterns briefly.' },
    ],
    steps: [
      {
        title: 'The passive',
        body: 'The men are the ones acted upon.',
        lines: [
          { form: 'כְּפִתוּ', sound: 'ke-fi-too', gloss: 'they were bound', href: '/lexicon/H3729?language=aramaic' },
          { form: 'גֻּבְרַיָּא', sound: 'goov-rai-ya', gloss: 'the men', href: '/lexicon/H1400?language=aramaic' },
        ],
      },
      {
        title: 'The active that follows',
        body: 'Here the subject does the action.',
        lines: [
          { form: 'וּרְמִיו', sound: 'oo-re-miv', gloss: 'and they cast', href: '/lexicon/H7412?language=aramaic' },
          { form: 'לְגוֹא', sound: 'le-go', gloss: 'into the midst of', href: '/lexicon/H1459?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is כְּפִתוּ active or passive?', answer: 'It is passive, meaning they were bound.' },
      { prompt: 'Who performs the casting in וּרְמִיו?', answer: 'The subject of the verb, the ones who bound the men.' },
    ],
  },
  {
    slug: 'exe-more2-daniel-4-10',
    title: 'Was seeing',
    aim: 'Read the periphrastic חָזֵה הֲוֵית as a continuing past action, I was seeing.',
    practices: ['Point out the two words that make the phrase.', 'Say what the combination adds to a simple past.'],
    passage: { reference: 'Daniel 4:10', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Participle with a past verb', body: 'חָזֵה is a participle, seeing, and הֲוֵית is the past of to be, I was. Together they describe an action in progress in the past. English shows this with was seeing or kept seeing.' },
    ],
    steps: [
      {
        title: 'The two parts',
        body: 'A participle plus a form of to be.',
        lines: [
          { form: 'חָזֵה', sound: 'kha-ze', gloss: 'seeing', href: '/lexicon/H2370?language=aramaic' },
          { form: 'הֲוֵית', sound: 'ha-veyt', gloss: 'I was', href: '/lexicon/H1934?language=aramaic' },
        ],
      },
      {
        title: 'What it frames',
        body: 'The phrase introduces what the speaker saw.',
        lines: [
          { form: 'וַאֲלוּ', sound: 'va-a-loo', gloss: 'behold', href: '/lexicon/H431?language=aramaic' },
          { form: 'אִילָן', sound: 'ee-lan', gloss: 'a tree', href: '/lexicon/H363?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'How do you render חָזֵה הֲוֵית?', answer: 'As I was seeing, a past action in progress.' },
      { prompt: 'Which word supplies the past tense?', answer: 'הֲוֵית, the past of to be.' },
    ],
  },
  {
    slug: 'exe-more2-daniel-4-19',
    title: 'Astonishment and dismay',
    aim: 'Read the verb אֶשְׁתּוֹמַם and the repeated יְבַהֲלֻנֵּהּ in the king\'s dream scene.',
    practices: ['Identify who is astonished and who is dismayed.', 'Trace the repeated verb across the sentence.'],
    passage: { reference: 'Daniel 4:19', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Two reactions', body: 'אֶשְׁתּוֹמַם describes the one who is astonished; the form is not a simple active verb but one that presents the subject as struck with wonder. The verb יְבַהֲלֻנֵּהּ then names what dismayed him, and it returns later with a different object. Marti treats such forms by their shape and sense rather than by a single English tense.' },
    ],
    steps: [
      {
        title: 'The astonishment',
        body: 'The subject is the one left stunned.',
        lines: [
          { form: 'אֶשְׁתּוֹמַם', sound: 'esh-to-mam', gloss: 'I was astonished', href: '/lexicon/H8075?language=aramaic' },
          { form: 'כְּשָׁעָה', sound: 'ke-sha-a', gloss: 'for a moment', href: '/lexicon/H8160?language=aramaic' },
        ],
      },
      {
        title: 'What dismayed him',
        body: 'The verb takes an object suffix.',
        lines: [
          { form: 'יְבַהֲלֻנֵּהּ', sound: 'ye-va-ha-lu-neh', gloss: 'they dismayed him', href: '/lexicon/H927?language=aramaic' },
          { form: 'וְרַעְיֹנֹהִי', sound: 've-ra-yo-no-hee', gloss: 'and his thoughts', href: '/lexicon/H7476?language=aramaic' },
        ],
      },
      {
        title: 'The same verb again',
        body: 'Now it addresses the king directly.',
        lines: [
          { form: 'יְבַהֲלָךְ', sound: 'ye-va-ha-lakh', gloss: 'let it dismay you', href: '/lexicon/H927?language=aramaic' },
          { form: 'אַל', sound: 'al', gloss: 'do not', href: '/lexicon/H409?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֶשְׁתּוֹמַם express?', answer: 'That the speaker was astonished.' },
      { prompt: 'How do יְבַהֲלֻנֵּהּ and יְבַהֲלָךְ differ?', answer: 'The first has a suffix meaning him, the second a suffix meaning you.' },
    ],
  },
  {
    slug: 'exe-more2-daniel-6-11',
    title: 'Two participles side by side',
    aim: 'Read a pair of participles joined by waw as one ongoing action.',
    practices: ['Say the pair aloud as one phrase.', 'Point to the waw that joins them.'],
    passage: { reference: 'Daniel 6:11', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Joined participles', body: 'The form בָּעֵא means asking, and וּמִתְחַנַּן means and supplicating. The waw joins two participles so the two describe one scene. Kautzsch notes that such a waw simply links parallel forms.' },
    ],
    steps: [
      {
        title: 'Hear the pair',
        body: 'Both words are participles, so both name an activity in progress.',
        lines: [
          { form: 'בָּעֵא', sound: 'ba-e', gloss: 'asking', href: '/lexicon/H1156?language=aramaic' },
          { form: 'וּמִתְחַנַּן', sound: 'oo-mit-kha-nan', gloss: 'and supplicating', href: '/lexicon/H2604?language=aramaic' },
        ],
      },
      {
        title: 'See the link',
        body: 'The prefixed waw carries the sense of and without changing the form that follows.',
        lines: [
          { form: 'בָּעֵא וּמִתְחַנַּן', sound: 'ba-e oo-mit-kha-nan', gloss: 'asking and supplicating' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the waw before מִתְחַנַּן do?', answer: 'It joins the second participle to the first as and.' },
      { prompt: 'Are בָּעֵא and מִתְחַנַּן finite verbs here?', answer: 'No, both are participles describing ongoing action.' },
    ],
  },
  {
    slug: 'exe-more2-daniel-6-27',
    title: 'Rescuing in two stems',
    aim: 'Notice two different stems used for the same idea of rescue.',
    practices: ['Compare the two rescue words letter by letter.', 'Say each form once slowly.'],
    passage: { reference: 'Daniel 6:27', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Same sense, different shape', body: 'מְשֵׁיזִב and מַצִּל both mean rescuing, but their shapes differ. The first begins with מְשׁ and the second with מַצ, so they belong to different stems. Marti treats the שׁ prefix as a mark of the shaphel stem.' },
    ],
    steps: [
      {
        title: 'The shaphel form',
        body: 'The word begins with מְשׁ and keeps a long ee after the shin.',
        lines: [
          { form: 'מְשֵׁיזִב', sound: 'me-she-ziv', gloss: 'rescuing', href: '/lexicon/H7804?language=aramaic' },
        ],
      },
      {
        title: 'The other form',
        body: 'This word begins with מַ and has a doubled tsade.',
        lines: [
          { form: 'מַצִּל', sound: 'ma-tsil', gloss: 'rescuing' },
          { form: 'שֵׁיזִיב', sound: 'she-ziv', gloss: 'he rescued', href: '/lexicon/H7804?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Do מְשֵׁיזִב and מַצִּל come from the same stem?', answer: 'No, their prefixes and vowels show two different stems.' },
      { prompt: 'What do both words mean in this verse?', answer: 'Both mean rescuing.' },
    ],
  },
  {
    slug: 'exe-more2-ezra-4-8',
    title: 'A plural verb and its object',
    aim: 'Read a plural perfect verb with the noun it governs.',
    practices: ['Find the verb and then its object.', 'Say the verb with its ending.'],
    passage: { reference: 'Ezra 4:8', href: '/word/read?book=Ezra&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Perfect with a plural ending', body: 'כְּתַבוּ means they wrote. The final ו marks a plural subject, and the noun אִגְּרָה, letter, is what they wrote. Kautzsch lists this ending among the plural perfect forms.' },
    ],
    steps: [
      {
        title: 'The verb',
        body: 'The base letters are kaf, taw, bet, and the ending shows a plural subject.',
        lines: [
          { form: 'כְּתַבוּ', sound: 'ke-ta-voo', gloss: 'they wrote', href: '/lexicon/H3790?language=aramaic' },
        ],
      },
      {
        title: 'The object',
        body: 'The noun after the verb names what was written.',
        lines: [
          { form: 'אִגְּרָה', sound: 'i-ge-ra', gloss: 'a letter', href: '/lexicon/H104?language=aramaic' },
          { form: 'חֲדָה', sound: 'kha-da', gloss: 'one', href: '/lexicon/H2298?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending ו on כְּתַבוּ show?', answer: 'It marks a plural subject, so the verb means they wrote.' },
      { prompt: 'What did they write?', answer: 'They wrote a letter, אִגְּרָה.' },
    ],
  },
  {
    slug: 'exe-more2-ezra-4-12',
    title: 'Let it be known',
    aim: 'Read a passive participle with the verb to be as a formal announcement.',
    practices: ['Say the two words as one formula.', 'Note which word carries the command.'],
    passage: { reference: 'Ezra 4:12', href: '/word/read?book=Ezra&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Participle plus imperative', body: 'יְדִיעַ means known, and לֶהֱוֵא means let it be. Together they open an official notice. The participle states the fact and the imperative gives the command.' },
    ],
    steps: [
      {
        title: 'The known fact',
        body: 'This participle describes what is already known.',
        lines: [
          { form: 'יְדִיעַ', sound: 'ye-dee-a', gloss: 'known', href: '/lexicon/H3046?language=aramaic' },
        ],
      },
      {
        title: 'The command',
        body: 'The second word is the verb to be in the imperative.',
        lines: [
          { form: 'לֶהֱוֵא', sound: 'le-he-ve', gloss: 'let it be', href: '/lexicon/H1934?language=aramaic' },
          { form: 'לְמַלְכָּא', sound: 'le-mal-ka', gloss: 'to the king', href: '/lexicon/H4430?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word carries the command in this formula?', answer: 'לֶהֱוֵא, let it be, carries the command.' },
      { prompt: 'What does יְדִיעַ mean?', answer: 'It means known.' },
    ],
  },
  {
    slug: 'exe-more2-ezra-4-18',
    title: 'The letter was read plainly',
    aim: 'Learn how a passive participle and a perfect verb work together to describe a completed action.',
    practices: ['Identify the passive participle מְפָרַשׁ and its function.', 'Note how קֱרִי is a perfect verb meaning \'it was read\'.'],
    passage: { reference: 'Ezra 4:18', href: '/word/read?book=Ezra&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Passive participle and perfect', body: 'The form מְפָרַשׁ is a passive participle meaning \'made clear\' or \'specified\'. It agrees with the letter. The verb קֱרִי is a Peal perfect, \'it was read\'. Together they describe a completed action: the letter was read plainly. Kautzsch notes that the passive participle often complements a finite verb to express a state resulting from an action.' },
    ],
    steps: [
      {
        title: 'The passive participle',
        body: 'מְפָרַשׁ is a passive participle from the Pael stem. It describes the letter as \'made clear\' or \'specified\'.',
        lines: [
          { form: 'מְפָרַשׁ', sound: 'me-fa-rash', gloss: 'made clear, specified', note: 'Passive participle, Pael stem.', href: '/lexicon/H6568?language=aramaic' },
        ],
      },
      {
        title: 'The perfect verb',
        body: 'קֱרִי is a Peal perfect, \'it was read\'. It reports the completed action.',
        lines: [
          { form: 'קֱרִי', sound: 'ke-ree', gloss: 'it was read', note: 'Peal perfect, third person masculine singular.', href: '/lexicon/H7123?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the passive participle מְפָרַשׁ add to the sentence?', answer: 'It describes the letter as made clear or specified.' },
      { prompt: 'What is the tense and stem of קֱרִי?', answer: 'It is a Peal perfect, meaning \'it was read\'.' },
    ],
  },
  {
    slug: 'exe-more2-ezra-5-2',
    title: 'They arose and began to build',
    aim: 'See how a perfect verb followed by an infinitive with ל expresses purpose or beginning.',
    practices: ['Identify the infinitive construct לְמִבְנֵא.', 'Note the narrative sequence with קָמוּ and וְשָׁרִיו.'],
    passage: { reference: 'Ezra 5:2', href: '/word/read?book=Ezra&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Infinitive with ל', body: 'The infinitive construct לְמִבְנֵא is prefixed with ל, expressing purpose: \'to build\'. It follows the perfect verbs קָמוּ (\'they arose\') and וְשָׁרִיו (\'and they began\'), giving the goal of their action. Marti observes that the infinitive with ל is common in narrative to indicate purpose.' },
    ],
    steps: [
      {
        title: 'The infinitive construct',
        body: 'לְמִבְנֵא is an infinitive construct with the preposition ל, meaning \'to build\'.',
        lines: [
          { form: 'לְמִבְנֵא', sound: 'le-miv-ne', gloss: 'to build', note: 'Infinitive construct with preposition ל.', href: '/lexicon/H1124?language=aramaic' },
        ],
      },
      {
        title: 'The narrative chain',
        body: 'קָמוּ and וְשָׁרִיו are perfect verbs that set the scene; the infinitive gives the purpose.',
        lines: [
          { form: 'קָמוּ', sound: 'ka-moo', gloss: 'they arose', note: 'Peal perfect, third person masculine plural.', href: '/lexicon/H6966?language=aramaic' },
          { form: 'וְשָׁרִיו', sound: 've-sha-ri-v', gloss: 'and they loosed (began)', note: 'Peal perfect with conjunction.', href: '/lexicon/H8271?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ל on לְמִבְנֵא indicate?', answer: 'It marks the infinitive construct as expressing purpose: \'to build\'.' },
      { prompt: 'Which verbs set the narrative context before the infinitive?', answer: 'The perfect verbs קָמוּ and וְשָׁרִיו.' },
    ],
  },
  {
    slug: 'exe-more2-ezra-5-17',
    title: 'Let search be made',
    aim: 'Recognize the Ithpeel imperfect as a passive or reflexive form.',
    practices: ['Identify the Ithpeel imperfect יִתְבַּקַּר.', 'Note its meaning \'let search be made\'.'],
    passage: { reference: 'Ezra 5:17', href: '/word/read?book=Ezra&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Ithpeel imperfect', body: 'The form יִתְבַּקַּר is an Ithpeel imperfect of בקר, meaning \'let search be made\' or \'let it be sought\'. The Ithpeel stem often carries a passive or reflexive sense. Kautzsch describes the Ithpeel as the reflexive-passive of the Pael.' },
    ],
    steps: [
      {
        title: 'The Ithpeel form',
        body: 'יִתְבַּקַּר begins with the prefix יִתְ, characteristic of the Ithpeel stem.',
        lines: [
          { form: 'יִתְבַּקַּר', sound: 'yit-ba-kar', gloss: 'let search be made', note: 'Ithpeel imperfect, third person masculine singular.', href: '/lexicon/H1240?language=aramaic' },
        ],
      },
      {
        title: 'The place to search',
        body: 'The search is directed to the royal storehouse. Read the prepositional phrase and the noun that names the owner.',
        lines: [
          { form: 'בְּבֵית גִּנְזַיָּא', sound: 'be-veyt gin-za-ya', gloss: 'in the treasure house' },
          { form: 'דִּי מַלְכָּא', sound: 'dee mal-ka', gloss: 'of the king' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is יִתְבַּקַּר?', answer: 'It is an Ithpeel imperfect.' },
      { prompt: 'What does יִתְבַּקַּר mean in this context?', answer: 'It means \'let search be made\'.' },
    ],
  },
  {
    slug: 'exe-more2-ezra-6-2',
    title: 'And there was found',
    aim: 'Learn the Ithpeel perfect of שכח and its passive meaning.',
    practices: ['Identify the Ithpeel perfect וְהִשְׁתְּכַח.', 'Note its meaning \'and there was found\'.'],
    passage: { reference: 'Ezra 6:2', href: '/word/read?book=Ezra&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Ithpeel perfect of שכח', body: 'The form וְהִשְׁתְּכַח is an Ithpeel perfect of שכח, meaning \'and there was found\'. The Ithpeel stem here has a passive sense. Marti notes that the Ithpeel of שכח is common in the sense \'be found\'.' },
    ],
    steps: [
      {
        title: 'The Ithpeel perfect',
        body: 'וְהִשְׁתְּכַח is an Ithpeel perfect, third person masculine singular, of the root שכח.',
        lines: [
          { form: 'וְהִשְׁתְּכַח', sound: 've-hish-te-khakh', gloss: 'and there was found', note: 'Ithpeel perfect with conjunction.', href: '/lexicon/H7912?language=aramaic' },
        ],
      },
      {
        title: 'What was found',
        body: 'The verse names the document and the fact that it was written. Read the noun phrase and the passive participle.',
        lines: [
          { form: 'בְּבִירְתָא', sound: 'be-veer-ta', gloss: 'in the fortress' },
          { form: 'מְגִלָּה חֲדָה', sound: 'me-gi-la kha-da', gloss: 'one scroll' },
          { form: 'כְּתִיב', sound: 'ke-teev', gloss: 'written' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the stem and tense of וְהִשְׁתְּכַח?', answer: 'It is an Ithpeel perfect.' },
      { prompt: 'What does וְהִשְׁתְּכַח mean?', answer: 'It means \'and there was found\'.' },
    ],
  },
  {
    slug: 'exe-more2-ezra-6-15',
    title: 'The shaphel says the house was finished',
    aim: 'Read the shaphel verb וְשֵׁיצִיא and see that it reports the completion of the building.',
    practices: ['Say the shaphel verb aloud and give its gloss.', 'Find the word for house and the word for three in the verse.'],
    passage: { reference: 'Ezra 6:15', href: '/word/read?book=Ezra&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'A causative stem with a shin', body: 'The verb וְשֵׁיצִיא carries a shin before its root letters. This is the shaphel, a causative stem of Aramaic, and here it tells that the house was brought to its end, that is, finished. It is not a hithpaal, which would begin with a different prefix and carry a different sense. Kautzsch treats the shaphel as a stem of its own.' },
    ],
    steps: [
      {
        title: 'The verb of completion',
        body: 'The form וְשֵׁיצִיא opens the verse and governs the whole clause about the house.',
        lines: [
          { form: 'וְשֵׁיצִיא', sound: 've-she-tsee', gloss: 'and it was finished', note: 'Shaphel of a root meaning to bring out or bring to an end.', href: '/lexicon/H3319?language=aramaic' },
          { form: 'בַּיְתָה דְנָה', sound: 'bay-ta de-na', gloss: 'this house' },
        ],
      },
      {
        title: 'When it was finished',
        body: 'The verse then gives the date of the completion with a day, a month, and a year.',
        lines: [
          { form: 'עַד יוֹם תְּלָתָה', sound: 'ad yom te-la-ta', gloss: 'until the third day' },
          { form: 'שְׁנַת שֵׁת', sound: 'she-nat shet', gloss: 'the sixth year' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the shaphel form וְשֵׁיצִיא report about the house?', answer: 'It reports that the house was brought to completion, that is, finished.' },
      { prompt: 'Is וְשֵׁיצִיא a hithpaal?', answer: 'No, it is a shaphel, as its shin prefix shows.' },
    ],
  },
  {
    slug: 'exe-more2-ezra-7-13',
    title: 'Everyone who is willing may go',
    aim: 'Recognise the hithpaal participle מִתְנַדַּב and read it as a description of willing people.',
    practices: ['Say the participle and give its gloss.', 'Point to the words for priest and Levite in the decree.'],
    passage: { reference: 'Ezra 7:13', href: '/word/read?book=Ezra&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'A participle that describes the willing', body: 'The form מִתְנַדַּב begins with מִתְ, the mark of the hithpaal stem, and it is a participle, not a finite verb. So the decree names a group: all who are willing. The same stem is used for people who volunteer themselves. Marti describes the hithpaal as a reflexive stem.' },
    ],
    steps: [
      {
        title: 'The willing ones',
        body: 'The decree opens with a command and then names who may go up.',
        lines: [
          { form: 'מִנִּי שִׂים טְעֵם', sound: 'mi-ni seem te-em', gloss: 'from me a command is set' },
          { form: 'כָל מִתְנַדַּב', sound: 'khol mit-na-dav', gloss: 'everyone who is willing', note: 'hithpaal participle' },
        ],
      },
      {
        title: 'Who may go',
        body: 'The willing ones are then named by their groups, and the verb of going closes the verse.',
        lines: [
          { form: 'מִן עַמָּה יִשְׂרָאֵל וְכָהֲנוֹהִי וְלֵוָיֵא', sound: 'min a-ma yis-ra-el ve-kha-ha-no-hee ve-le-va-ye', gloss: 'from the people of Israel and its priests and the Levites' },
          { form: 'יְהָךְ', sound: 'ye-hakh', gloss: 'he may go', href: '/lexicon/H1946?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of word is מִתְנַדַּב, and what does it mean here?', answer: 'It is a hithpaal participle meaning everyone who is willing.' },
      { prompt: 'Does the decree name only priests and Levites as able to go?', answer: 'No, it names all who are willing from the people, the priests, and the Levites.' },
    ],
  },
  {
    slug: 'exe-more2-ezra-7-17',
    title: 'Diligently buy with this silver',
    aim: 'See how the adverb אָסְפַּרְנָא strengthens the command to buy.',
    practices: ['Say the adverb and the verb together.', 'List the animals named for purchase.'],
    passage: { reference: 'Ezra 7:17', href: '/word/read?book=Ezra&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'An adverb of care', body: 'The word אָסְפַּרְנָא stands before the verb תִקְנֵא and tells how the buying is to be done: diligently, with care. The verb is an imperfect and carries the force of an instruction. The adverb adds urgency that English often renders with the word diligently.' },
    ],
    steps: [
      {
        title: 'The command to buy',
        body: 'The verse grounds the command in what has gone before and then gives the verb of buying.',
        lines: [
          { form: 'כָּל קֳבֵל דְּנָה', sound: 'kol ko-vayl de-na', gloss: 'therefore, on account of this' },
          { form: 'אָסְפַּרְנָא תִקְנֵא', sound: 'as-par-na tik-ney', gloss: 'you shall diligently buy', note: 'adverb before an imperfect verb' },
        ],
      },
      {
        title: 'What is bought',
        body: 'The silver is spent on animals for offering, and the verse names them in a short list.',
        lines: [
          { form: 'בְּכַסְפָּא דְנָה', sound: 'be-khas-pa de-na', gloss: 'with this silver' },
          { form: 'תּוֹרִין דִּכְרִין אִמְּרִין', sound: 'to-rin dikh-rin im-reen', gloss: 'bulls, rams, lambs' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the adverb אָסְפַּרְנָא add to the command?', answer: 'It tells that the buying is to be done diligently, with care.' },
      { prompt: 'What is to be bought with the silver?', answer: 'Bulls, rams, and lambs, with their grain and drink offerings.' },
    ],
  },
  {
    slug: 'exe-more2-ezra-7-22',
    title: 'Weights and measures in the decree',
    aim: 'Read the measures named in the decree and see how עַד marks each limit.',
    practices: ['Say each measure with its number.', 'Find the word for salt at the end of the list.'],
    passage: { reference: 'Ezra 7:22', href: '/word/read?book=Ezra&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'A list of limits', body: 'The verse sets limits with עַד, up to, and then names a measure with its number. כַּכְּרִין are talents of silver, כֹּרִין are kors of wheat, and בַּתִּין are baths of wine and of oil. The last item, salt, has no number, and the verse adds that it is without written limit.' },
    ],
    steps: [
      {
        title: 'Silver and wheat',
        body: 'The first two limits name a measure and a hundred of each.',
        lines: [
          { form: 'עַד כְּסַף כַּכְּרִין מְאָה', sound: 'ad ke-saf kak-reen me-a', gloss: 'up to a hundred talents of silver' },
          { form: 'וְעַד חִנְטִין כֹּרִין מְאָה', sound: 've-ad khin-teen ko-reen me-a', gloss: 'and up to a hundred kors of wheat' },
        ],
      },
      {
        title: 'Wine, oil, and salt',
        body: 'The list continues with liquids and then closes with salt.',
        lines: [
          { form: 'וְעַד חֲמַר בַּתִּין מְאָה', sound: 've-ad kha-mar ba-teen me-a', gloss: 'and up to a hundred baths of wine' },
          { form: 'וּמְלַח דִּי לָא כְתָב', sound: 'oo-me-lakh dee la khe-tav', gloss: 'and salt without written limit' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does עַד mark in this verse?', answer: 'It marks the limit, up to which each amount may be given.' },
      { prompt: 'Which item in the list has no number?', answer: 'Salt, which is said to be without written limit.' },
    ],
  },
]
