import type { CourseLesson } from './types'

export const aramaicSyntaxMore3Lessons: CourseLesson[] = [
  {
    slug: 'syn-more3-daniel-2-13',
    title: 'The infinitive as the content of a request',
    aim: 'See how an infinitive construct can name what was sought, with its own subject understood from the main clause.',
    practices: ['Find the infinitive after וּבְעוֹ and say what action it names.', 'Identify who is to be killed, using the object of the main verb.'],
    passage: { reference: 'Daniel 2:13', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Content after a verb of asking', body: 'The infinitive לְהִתְקְטָלָה is passive, \'to be killed\'. It does not state a purpose but the content of the request: what was sought was that the named men be killed. Its subject is not expressed with the infinitive; it is the persons already named as the object of וּבְעוֹ.' },
    ],
    steps: [
      {
        title: 'The infinitive and its passive sense',
        body: 'The form לְהִתְקְטָלָה is an infinitive construct of the Ithpeel stem, which is passive here. It names the action that was asked for.',
        lines: [
          { form: 'לְהִתְקְטָלָה', sound: 'le-hit-qe-ta-la', gloss: 'to be killed', note: 'Ithpeel infinitive construct, passive.', href: '/lexicon/H6992?language=aramaic' },
        ],
      },
      {
        title: 'Who is the subject?',
        body: 'The subject of the infinitive is not given by a separate word. It is the same group named as the object of the main verb וּבְעוֹ, \'they sought\'.',
        lines: [
          { form: 'וּבְעוֹ', sound: 'oo-ve-oh', gloss: 'they sought', note: 'The main verb; its object supplies the subject of the infinitive.', href: '/lexicon/H1156?language=aramaic' },
          { form: 'וְחַבְרוֹהִי', sound: 've-khav-ro-hi', gloss: 'and his companions', note: 'Part of the group sought.', href: '/lexicon/H2269?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the infinitive לְהִתְקְטָלָה express after וּבְעוֹ?', answer: 'It expresses the content of the request: that the men be killed.' },
      { prompt: 'Where does the infinitive get its subject?', answer: 'From the persons named as the object of the main verb וּבְעוֹ.' },
    ],
  },
  {
    slug: 'syn-more3-daniel-2-16',
    title: 'Purpose and indirect object with an infinitive',
    aim: 'Notice how a purpose infinitive can take its own ל-marked indirect object.',
    practices: ['Find the infinitive that states Daniel\'s purpose in asking.', 'Identify the indirect object that follows the infinitive.'],
    passage: { reference: 'Daniel 2:16', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Purpose infinitive with its own object', body: 'The infinitive לְהַחֲוָיָה follows וּבְעָה, \'he asked\', and states the purpose of the request: to show the interpretation. It takes its own indirect object, לְמַלְכָּא, \'to the king\'. The subject of the infinitive is Daniel, the subject of the main verb.' },
    ],
    steps: [
      {
        title: 'The purpose infinitive',
        body: 'The form לְהַחֲוָיָה is an infinitive construct with the prefixed ל. Here it expresses purpose: Daniel asked in order to show.',
        lines: [
          { form: 'לְהַחֲוָיָה', sound: 'le-ha-kha-va-ya', gloss: 'to show', note: 'Infinitive construct expressing purpose.', href: '/lexicon/H2324?language=aramaic' },
        ],
      },
      {
        title: 'The indirect object of the infinitive',
        body: 'The infinitive is followed by לְמַלְכָּא, \'to the king\'. This is the indirect object of the showing, not of the main verb.',
        lines: [
          { form: 'לְמַלְכָּא', sound: 'le-mal-ka', gloss: 'to the king', note: 'Indirect object of the infinitive.', href: '/lexicon/H4430?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the function of the infinitive לְהַחֲוָיָה in this line?', answer: 'It states the purpose of Daniel\'s request: to show the interpretation.' },
      { prompt: 'What is the indirect object that follows the infinitive?', answer: 'לְמַלְכָּא, \'to the king\'.' },
    ],
  },
  {
    slug: 'syn-more3-daniel-2-18',
    title: 'A fronted object before an infinitive',
    aim: 'See how the object of an infinitive can stand before it, with a prepositional complement after.',
    practices: ['Locate the object that precedes the infinitive.', 'Identify the prepositional phrase that completes the infinitive.'],
    passage: { reference: 'Daniel 2:18', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Object before the infinitive', body: 'The noun רַחֲמִין, \'compassion\', is the object of the infinitive לְמִבְעֵא, \'to ask\'. It stands before the infinitive for emphasis. After the infinitive comes a prepositional complement, מִן קֳדָם אֱלָהּ שְׁמַיָּא, \'from before the God of heaven\'.' },
    ],
    steps: [
      {
        title: 'The fronted object',
        body: 'The word רַחֲמִין comes before the infinitive that governs it. This order gives the object prominence.',
        lines: [
          { form: 'וְרַחֲמִין', sound: 've-ra-kha-meen', gloss: 'and compassion', note: 'Object of the following infinitive, placed before it.', href: '/lexicon/H7359?language=aramaic' },
          { form: 'לְמִבְעֵא', sound: 'le-miv-e', gloss: 'to ask', note: 'Infinitive construct; its object is the preceding noun.', href: '/lexicon/H1156?language=aramaic' },
        ],
      },
      {
        title: 'The prepositional complement',
        body: 'The infinitive is completed by a prepositional phrase that names the source from which compassion is sought.',
        lines: [
          { form: 'מִן קֳדָם אֱלָהּ שְׁמַיָּא', sound: 'min ko-dam e-la-ha she-ma-ya', gloss: 'from before the God of heaven', note: 'Prepositional complement of the infinitive.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the object of the infinitive לְמִבְעֵא, and where does it stand?', answer: 'The object is רַחֲמִין, and it stands before the infinitive.' },
      { prompt: 'What phrase completes the infinitive after its object?', answer: 'The prepositional phrase מִן קֳדָם אֱלָהּ שְׁמַיָּא, \'from before the God of heaven\'.' },
    ],
  },
  {
    slug: 'syn-more3-daniel-2-26',
    title: 'Two objects with an infinitive',
    aim: 'Observe how an infinitive can take a pronominal suffix as first object and a noun as second object.',
    practices: ['Identify the suffix on the infinitive and its function.', 'Find the second object that follows the infinitive.'],
    passage: { reference: 'Daniel 2:26', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Suffix and noun as objects', body: 'The infinitive לְהוֹדָעֻתַנִי has the suffix -נִי, \'me\', as its first object. The noun חֶלְמָא, \'the dream\', is its second object. Both objects depend on the infinitive, not on the main verb.' },
    ],
    steps: [
      {
        title: 'The suffix as first object',
        body: 'The ending -נִי on the infinitive is a pronominal suffix meaning \'me\'. It marks the person to whom the knowledge is given.',
        lines: [
          { form: 'לְהוֹדָעֻתַנִי', sound: 'le-ho-da-oo-ta-nee', gloss: 'to make me know', note: 'Infinitive construct with the suffix -נִי, \'me\'.', href: '/lexicon/H3046?language=aramaic' },
        ],
      },
      {
        title: 'The second object',
        body: 'After the infinitive with its suffix comes the noun חֶלְמָא, \'the dream\'. This is the second object of the infinitive: what is to be made known.',
        lines: [
          { form: 'חֶלְמָא', sound: 'khel-mah', gloss: 'the dream', note: 'Second object of the infinitive.', href: '/lexicon/H2493?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the suffix -נִי on לְהוֹדָעֻתַנִי indicate?', answer: 'It is the first object of the infinitive, meaning \'me\'.' },
      { prompt: 'What is the second object of the infinitive?', answer: 'חֶלְמָא, \'the dream\'.' },
    ],
  },
  {
    slug: 'syn-more3-daniel-3-2',
    title: 'The infinitive with a ל-marked object',
    aim: 'Learn how the Haphel infinitive construct לְמִכְנַשׁ governs a direct object marked with ל.',
    practices: ['Find the infinitive and its object phrase.', 'Note the ל on the object.'],
    passage: { reference: 'Daniel 3:2', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Object with ל', body: 'The infinitive construct לְמִכְנַשׁ, \'to gather\', takes a direct object. Here the object is a list of officials, and the first noun carries the preposition ל: לַאֲחַשְׁדַּרְפְּנַיָּא. The ל marks the object of the infinitive, not a purpose.' },
    ],
    steps: [
      {
        title: 'Locate the infinitive',
        body: 'The form לְמִכְנַשׁ is an infinitive construct with prefixed ל. It is the complement of the finite verb שְׁלַח.',
        lines: [
          { form: 'שְׁלַח', sound: 'she-lakh', gloss: 'he sent', href: '/lexicon/H7972?language=aramaic' },
          { form: 'לְמִכְנַשׁ', sound: 'le-mikh-nash', gloss: 'to gather', href: '/lexicon/H3673?language=aramaic' },
        ],
      },
      {
        title: 'Identify the object',
        body: 'The infinitive governs the following noun phrase. The preposition ל on the first noun signals that the phrase is the object of the infinitive.',
        lines: [
          { form: 'לַאֲחַשְׁדַּרְפְּנַיָּא', sound: 'la-a-khash-dar-pe-nai-ya', gloss: 'the satraps', note: 'The ל is the object marker.', href: '/lexicon/H324?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the infinitive לְמִכְנַשׁ govern?', answer: 'It governs the direct object phrase beginning with לַאֲחַשְׁדַּרְפְּנַיָּא.' },
      { prompt: 'How is the object of the infinitive marked?', answer: 'The first noun of the object phrase has the preposition ל.' },
    ],
  },
  {
    slug: 'syn-more3-daniel-3-13',
    title: 'The infinitive expressing purpose',
    aim: 'See how the infinitive construct לְהַיְתָיָה expresses the purpose of the command.',
    practices: ['Find the infinitive after the verb of command.', 'Note that the purpose clause has no expressed object.'],
    passage: { reference: 'Daniel 3:13', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Purpose infinitive', body: 'After אֲמַר, \'he said\', the infinitive construct לְהַיְתָיָה expresses purpose: \'to bring\'. No object is stated with the infinitive; the men who are brought are named later as the subject of the finite verb הֵיתָיוּ.' },
    ],
    steps: [
      {
        title: 'The command and its purpose',
        body: 'The finite verb אֲמַר introduces a command. The infinitive with ל expresses the intended result.',
        lines: [
          { form: 'אֲמַר', sound: 'a-mar', gloss: 'he said', href: '/lexicon/H560?language=aramaic' },
          { form: 'לְהַיְתָיָה', sound: 'le-hai-ta-ya', gloss: 'to bring', href: '/lexicon/H858?language=aramaic' },
        ],
      },
      {
        title: 'No object with the infinitive',
        body: 'The infinitive itself has no object. The ones brought appear next as the subject of the finite verb הֵיתָיוּ.',
        lines: [
          { form: 'גֻּבְרַיָּא', sound: 'guv-rai-ya', gloss: 'the men', href: '/lexicon/H1400?language=aramaic' },
          { form: 'הֵיתָיוּ', sound: 'hei-ta-yoo', gloss: 'they were brought', href: '/lexicon/H858?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the infinitive לְהַיְתָיָה express?', answer: 'It expresses the purpose of the command: \'to bring\'.' },
      { prompt: 'Does the infinitive have an expressed object?', answer: 'No, the object is not stated with the infinitive; the men are the subject of the following finite verb.' },
    ],
  },
  {
    slug: 'syn-more3-ezra-4-14',
    title: 'The infinitive as subject of an impersonal predicate',
    aim: 'See how an infinitive with ל can serve as the subject of an impersonal predicate.',
    practices: ['Identify the predicate and its subject.', 'See that the infinitive names the action.'],
    passage: { reference: 'Ezra 4:14', href: '/word/read?book=Ezra&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'The act the predicate judges', body: 'לָא אֲרִיךְ is an impersonal predicate, \'it is not proper\'. Its subject is the infinitive לְמֶחֱזֵא, \'to see\': it is not proper to see the king\'s dishonor. The infinitive names the act that the predicate judges. It is not a purpose clause here.' },
    ],
    steps: [
      {
        title: 'The impersonal predicate',
        body: 'אֲרִיךְ is an adjective used impersonally, and לָא negates it.',
        lines: [
          { form: 'לָא אֲרִיךְ', sound: 'la a-reekh', gloss: 'it is not proper' },
          { form: 'עַרְוַת מַלְכָּא', sound: 'ar-vat mal-ka', gloss: 'the king\'s dishonor' },
        ],
      },
      {
        title: 'The infinitive supplies the subject',
        body: 'The infinitive with ל names what the predicate judges, then the main verbs close the sentence.',
        lines: [
          { form: 'לְמֶחֱזֵא', sound: 'le-mekh-ze', gloss: 'to see', href: '/lexicon/H2370?language=aramaic' },
          { form: 'שְׁלַחְנָא וְהוֹדַעְנָא', sound: 'she-lakh-na ve-ho-da-na', gloss: 'we have sent and made known' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of the predicate לָא אֲרִיךְ?', answer: 'The infinitive לְמֶחֱזֵא, \'to see\'.' },
      { prompt: 'Does the infinitive state a purpose in this line?', answer: 'No, it names the act that the impersonal predicate judges.' },
    ],
  },
  {
    slug: 'syn-more3-daniel-4-26',
    title: 'The infinitive with a construct object',
    aim: 'Learn how the infinitive construct לְמִשְׁבַּק governs a construct phrase as its object.',
    practices: ['Find the infinitive after the verb of command.', 'Identify the construct phrase as its object.'],
    passage: { reference: 'Daniel 4:26', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Construct phrase as object', body: 'The infinitive construct לְמִשְׁבַּק, \'to leave\', is the content of the command אֲמַרוּ, \'they said\'. Its object is the construct phrase עִקַּר שָׁרְשׁוֹהִי, \'the stump of its roots\'. The infinitive governs the whole phrase.' },
    ],
    steps: [
      {
        title: 'The command and its content',
        body: 'The finite verb אֲמַרוּ introduces a command. The infinitive with ל gives the content of the command.',
        lines: [
          { form: 'אֲמַרוּ', sound: 'a-ma-roo', gloss: 'they said', href: '/lexicon/H560?language=aramaic' },
          { form: 'לְמִשְׁבַּק', sound: 'le-mish-bak', gloss: 'to leave', href: '/lexicon/H7662?language=aramaic' },
        ],
      },
      {
        title: 'The construct object',
        body: 'The infinitive governs a construct chain. The first noun is in the construct state and the second noun is its genitive.',
        lines: [
          { form: 'עִקַּר', sound: 'ik-kar', gloss: 'stump of', href: '/lexicon/H6136?language=aramaic' },
          { form: 'שָׁרְשׁוֹהִי', sound: 'shar-sho-hi', gloss: 'its roots', href: '/lexicon/H8330?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the object of the infinitive לְמִשְׁבַּק?', answer: 'The construct phrase עִקַּר שָׁרְשׁוֹהִי is its object.' },
      { prompt: 'How is the object expressed?', answer: 'It is a construct chain: a construct noun followed by a genitive.' },
    ],
  },
  {
    slug: 'syn-more3-daniel-6-3',
    title: 'The infinitive with a suffix object',
    aim: 'See how the infinitive construct can carry its own object as a pronoun suffix.',
    practices: ['Find the infinitive in the line and name the suffix attached to it.', 'Say in English what the suffix adds to the infinitive\'s meaning.'],
    passage: { reference: 'Daniel 6:3', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'A suffix on the infinitive', body: 'The infinitive construct can take a pronoun suffix, and that suffix is the infinitive\'s object. In לַהֲקָמוּתֵהּ the final הּ is the third masculine singular suffix, so the form means \'to appoint him\'. The infinitive depends on the king\'s planning, and the suffix tells us who is appointed.' },
    ],
    steps: [
      {
        title: 'Locate the infinitive',
        body: 'The form לַהֲקָמוּתֵהּ is an infinitive construct with a suffix. Read the whole phrase around it before deciding what the suffix marks.',
        lines: [
          { form: 'לַהֲקָמוּתֵהּ', sound: 'la-ha-ka-moo-teh', gloss: 'to appoint him', note: 'the final suffix is the object of the infinitive', href: '/lexicon/H6966?language=aramaic' },
        ],
      },
      {
        title: 'Read the suffix as object',
        body: 'The suffix does not mark the subject of the clause. It is what the infinitive\'s action is done to.',
        lines: [
          { form: 'עֲשִׁית לַהֲקָמוּתֵהּ', sound: 'a-sheet la-ha-ka-moo-teh', gloss: 'he planned to appoint him', note: 'the infinitive completes the planning' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the suffix on לַהֲקָמוּתֵהּ mark?', answer: 'It marks the object, so the infinitive means \'to appoint him\'.' },
      { prompt: 'On what verb does the infinitive לַהֲקָמוּתֵהּ depend?', answer: 'It depends on עֲשִׁית, the king\'s planning.' },
    ],
  },
  {
    slug: 'syn-more3-daniel-6-8',
    title: 'A negated infinitive',
    aim: 'Learn how לָא before an infinitive denies the action the infinitive names.',
    practices: ['Point to the word that negates the infinitive.', 'State what the writing is said not to do.'],
    passage: { reference: 'Daniel 6:8', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Negation before the infinitive', body: 'When לָא stands immediately before an infinitive construct, the negation belongs to the infinitive. Here לָא לְהַשְׁנָיָה means \'not to change\'. The negative does not deny the main verb; it denies that the written decree may be altered.' },
    ],
    steps: [
      {
        title: 'Find the negated infinitive',
        body: 'Look for the negative particle directly in front of an infinitive form. The two words belong together.',
        lines: [
          { form: 'לָא לְהַשְׁנָיָה', sound: 'la le-hash-na-ya', gloss: 'not to change', note: 'the negative governs the infinitive' },
        ],
      },
      {
        title: 'See what is denied',
        body: 'The decree is written so that it cannot be altered. The negated infinitive states that limit.',
        lines: [
          { form: 'כְּתָבָא דִּי לָא לְהַשְׁנָיָה', sound: 'ke-ta-va dee la le-hash-na-ya', gloss: 'a writing that is not to change', note: 'the infinitive is the content of the relative clause' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does לָא negate in this line?', answer: 'It negates the infinitive לְהַשְׁנָיָה, giving \'not to change\'.' },
      { prompt: 'Does the negation fall on the main verb?', answer: 'No, it stands before the infinitive and denies that action.' },
    ],
  },
  {
    slug: 'syn-more3-daniel-7-19',
    title: 'An infinitive with a prepositional complement',
    aim: 'Notice how an infinitive can be completed by a prepositional phrase.',
    practices: ['Identify the preposition that follows the infinitive.', 'Say what the prepositional phrase adds to the infinitive.'],
    passage: { reference: 'Daniel 7:19', href: '/word/read?book=Daniel&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'The infinitive and its preposition', body: 'The infinitive construct may be completed by a prepositional phrase rather than a direct object. In לְיַצָּבָא עַל חֵיוְתָא the preposition עַל introduces what the action concerns. The phrase tells us the matter the speaker wanted to be sure about.' },
    ],
    steps: [
      {
        title: 'Find the complement',
        body: 'After the infinitive, look for a preposition. The phrase it introduces completes the infinitive\'s meaning.',
        lines: [
          { form: 'לְיַצָּבָא עַל חֵיוְתָא', sound: 'le-yats-tsa-va al khay-ve-ta', gloss: 'to be sure about the beast', note: 'עַל introduces the matter in view' },
        ],
      },
      {
        title: 'Connect it to the main verb',
        body: 'The infinitive follows the verb of desiring and supplies its content. The prepositional phrase belongs inside that content.',
        lines: [
          { form: 'צְבִית לְיַצָּבָא', sound: 'tse-veet le-yats-tsa-va', gloss: 'I desired to be sure', note: 'the infinitive states what was desired' },
        ],
      },
    ],
    checks: [
      { prompt: 'What completes the infinitive לְיַצָּבָא here?', answer: 'A prepositional phrase with עַל, naming the beast as the matter in view.' },
      { prompt: 'Is the phrase after the infinitive a direct object?', answer: 'No, it is introduced by the preposition עַל.' },
    ],
  },
  {
    slug: 'syn-more3-daniel-7-25',
    title: 'An infinitive with two objects',
    aim: 'See how one infinitive can govern two coordinated objects.',
    practices: ['Find the two nouns joined by the conjunction.', 'Say what the infinitive intends to do to them.'],
    passage: { reference: 'Daniel 7:25', href: '/word/read?book=Daniel&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Two objects after the infinitive', body: 'An infinitive construct can govern more than one object when the objects are coordinated. In לְהַשְׁנָיָה זִמְנִין וְדָת the infinitive is followed by two nouns joined by וְ. Both nouns are what the infinitive\'s action would affect.' },
    ],
    steps: [
      {
        title: 'Find the coordinated pair',
        body: 'Look for two nouns after the infinitive linked by the conjunction וְ. Together they form the infinitive\'s objects.',
        lines: [
          { form: 'לְהַשְׁנָיָה זִמְנִין וְדָת', sound: 'le-hash-na-ya zim-neen ve-dat', gloss: 'to change times and law', note: 'two coordinated objects follow the infinitive' },
        ],
      },
      {
        title: 'Tie them to the main verb',
        body: 'The infinitive depends on the verb of intending. The two objects show the scope of that intention.',
        lines: [
          { form: 'וְיִסְבַּר לְהַשְׁנָיָה', sound: 've-yis-bar le-hash-na-ya', gloss: 'and he shall intend to change', note: 'the infinitive gives the content of the intention' },
        ],
      },
    ],
    checks: [
      { prompt: 'How many objects does the infinitive לְהַשְׁנָיָה govern here?', answer: 'Two, זִמְנִין and וְדָת, joined by the conjunction.' },
      { prompt: 'What verb does the infinitive depend on?', answer: 'It depends on וְיִסְבַּר, \'and he shall intend\'.' },
    ],
  },
  {
    slug: 'syn-more3-ezra-4-21',
    title: 'The infinitive with a following object',
    aim: 'See how the purpose infinitive לְבַטָּלָא carries its own object after it.',
    practices: ['Find the infinitive and the words that belong to it.', 'Note where the object stands relative to the infinitive.'],
    passage: { reference: 'Ezra 4:21', href: '/word/read?book=Ezra&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Object after the infinitive', body: 'The command is given with שִׂימוּ טְעֵם, and the purpose is stated with the infinitive לְבַטָּלָא, \'to cease\'. The people it concerns, גֻּבְרַיָּא אִלֵּךְ, come after the infinitive and belong to it as its object. The infinitive governs that object directly, without a preposition.' },
    ],
    steps: [
      {
        title: 'Locate the infinitive',
        body: 'The infinitive לְבַטָּלָא states the purpose of the command.',
        lines: [
          { form: 'לְבַטָּלָא', sound: 'le-vat-ta-la', gloss: 'to cease', note: 'The ל marks purpose.', href: '/lexicon/H989?language=aramaic' },
        ],
      },
      {
        title: 'Attach the object',
        body: 'The phrase that follows the infinitive is its object.',
        lines: [
          { form: 'גֻּבְרַיָּא אִלֵּךְ', sound: 'guv-ra-ya il-lekh', gloss: 'these men', note: 'The object stands after the infinitive.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the infinitive לְבַטָּלָא govern in this line?', answer: 'It governs the object גֻּבְרַיָּא אִלֵּךְ, which follows it.' },
      { prompt: 'Is a preposition used between the infinitive and its object?', answer: 'No, the object follows the infinitive directly.' },
    ],
  },
  {
    slug: 'syn-more3-ezra-7-13',
    title: 'The infinitive with a prepositional complement',
    aim: 'See how the purpose infinitive לִמְהָךְ takes a prepositional phrase rather than an object.',
    practices: ['Find the infinitive and the phrase that completes it.', 'Compare the infinitive with the finite verb of the same root.'],
    passage: { reference: 'Ezra 7:13', href: '/word/read?book=Ezra&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'A prepositional complement', body: 'The decree permits anyone willing לִמְהָךְ, \'to go\'. The infinitive does not take a direct object here; it is completed by the prepositional phrase עִמָּךְ, \'with you\'. The finite verb יְהָךְ follows and shares the same root, but the infinitive\'s complement is the phrase with עִם.' },
    ],
    steps: [
      {
        title: 'The infinitive and its phrase',
        body: 'The infinitive is completed by a phrase introduced by a preposition.',
        lines: [
          { form: 'לִמְהָךְ', sound: 'lim-hakh', gloss: 'to go', note: 'The ל marks purpose.', href: '/lexicon/H1946?language=aramaic' },
          { form: 'עִמָּךְ', sound: 'im-makh', gloss: 'with you', note: 'A prepositional complement, not an object.', href: '/lexicon/H5974?language=aramaic' },
        ],
      },
      {
        title: 'Same root, different role',
        body: 'The finite verb repeats the root of the infinitive.',
        lines: [
          { form: 'יְהָךְ', sound: 'ye-hakh', gloss: 'let him go', note: 'The main verb of the clause.', href: '/lexicon/H1946?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What completes the infinitive לִמְהָךְ in this line?', answer: 'The prepositional phrase עִמָּךְ, \'with you\'.' },
      { prompt: 'Does the infinitive take a direct object here?', answer: 'No, it is completed by a phrase with the preposition עִם.' },
    ],
  },
  {
    slug: 'syn-more3-ezra-7-14',
    title: 'The infinitive with a prepositional complement after a participle',
    aim: 'See how the purpose infinitive לְבַקָּרָא is completed by a phrase with עַל.',
    practices: ['Find the participle that the infinitive follows.', 'Identify the phrase that completes the infinitive.'],
    passage: { reference: 'Ezra 7:14', href: '/word/read?book=Ezra&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Purpose after a participle', body: 'The one sent is described with the passive participle שְׁלִיחַ, \'sent\'. The purpose of the sending is given with the infinitive לְבַקָּרָא, \'to enquire\'. That infinitive is completed not by a direct object but by the prepositional phrase עַל יְהוּד וְלִירוּשְׁלֶם, \'concerning Judah and Jerusalem\'. The preposition עַל carries the complement.' },
    ],
    steps: [
      {
        title: 'The infinitive and its phrase',
        body: 'The infinitive is followed by a phrase introduced by עַל.',
        lines: [
          { form: 'לְבַקָּרָא', sound: 'le-vak-ka-ra', gloss: 'to enquire', note: 'The ל marks purpose.', href: '/lexicon/H1240?language=aramaic' },
          { form: 'עַל יְהוּד וְלִירוּשְׁלֶם', sound: 'al ye-hud ve-li-ru-sha-lem', gloss: 'concerning Judah and Jerusalem', note: 'A prepositional complement.' },
        ],
      },
      {
        title: 'What the infinitive follows',
        body: 'The infinitive depends on the participle before it.',
        lines: [
          { form: 'שְׁלִיחַ', sound: 'she-lee-akh', gloss: 'sent', note: 'The participle describes the one sent.', href: '/lexicon/H7972?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What completes the infinitive לְבַקָּרָא in this line?', answer: 'The prepositional phrase עַל יְהוּד וְלִירוּשְׁלֶם, \'concerning Judah and Jerusalem\'.' },
      { prompt: 'Which word does the infinitive depend on?', answer: 'It depends on the participle שְׁלִיחַ, \'sent\'.' },
    ],
  },
]
