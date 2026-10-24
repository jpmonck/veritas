import type { CourseLesson } from './types'

export const aramaicResearchMoreLessons: CourseLesson[] = [
  {
    slug: 'res-more-daniel-2-7',
    title: 'A finite verb carries the event, a participle the words',
    aim: 'See how a finite perfect reports the action and a following participle carries the speech.',
    practices: ['Find the finite verb that reports what the speakers did.', 'Find the participle that introduces what they said.'],
    passage: { reference: 'Daniel 2:7', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Event and speech', body: 'In this line the perfect עֲנוֹ reports the event: they answered. The participle וְאָמְרִין then carries their words, saying. The finite verb moves the story; the participle hangs the speech on it. Kautzsch notes that such a participle often follows a finite verb of speaking.' },
    ],
    steps: [
      {
        title: 'The finite verb',
        body: 'עֲנוֹ is a perfect, third person plural, \'they answered\'. It is the verb that carries the event of the clause.',
        lines: [
          { form: 'עֲנוֹ', sound: 'a-no', gloss: 'they answered', href: '/lexicon/H6032?language=aramaic' },
        ],
      },
      {
        title: 'The participle after it',
        body: 'וְאָמְרִין is a Peal participle, plural, \'saying\'. It does not report a new event; it carries the content of the answer.',
        lines: [
          { form: 'וְאָמְרִין', sound: 've-a-me-reen', gloss: 'and saying', href: '/lexicon/H560?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form reports the event of answering?', answer: 'The perfect עֲנוֹ, \'they answered\', reports the event.' },
      { prompt: 'What does the participle וְאָמְרִין carry?', answer: 'It carries the words they spoke, \'saying\'.' },
    ],
  },
  {
    slug: 'res-more-daniel-3-3',
    title: 'A participle alone carries the scene',
    aim: 'See a clause where a participle is the only verb and the nouns only list who acts.',
    practices: ['Locate the only verb form in the opening clause.', 'Notice that the long list of officials has no verb of its own.'],
    passage: { reference: 'Daniel 3:3', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Verbless clause with a participle', body: 'The Hithpaal participle מִתְכַּנְּשִׁין, \'assembling\', is the only verb in the clause. The many titles that follow are its subject, named one after another. No finite verb is present, so the participle alone carries the scene. Marti treats such a participle as the predicate of a verbless clause.' },
    ],
    steps: [
      {
        title: 'The participle as predicate',
        body: 'מִתְכַּנְּשִׁין is a participle, plural, \'assembling\'. With no finite verb beside it, it serves as the predicate of the clause.',
        lines: [
          { form: 'מִתְכַּנְּשִׁין', sound: 'mit-kan-ne-sheen', gloss: 'assembling', href: '/lexicon/H3673?language=aramaic' },
        ],
      },
      {
        title: 'The named subject',
        body: 'The titles after the participle name who assembles. They add no verb; the participle already carries the clause.',
        lines: [
          { form: 'אֲחַשְׁדַּרְפְּנַיָּא', sound: 'a-khash-dar-pe-nai-ya', gloss: 'the satraps', href: '/lexicon/H324?language=aramaic' },
          { form: 'סִגְנַיָּא', sound: 'sig-nai-ya', gloss: 'the prefects', href: '/lexicon/H5460?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form is the only verb in the opening clause?', answer: 'The participle מִתְכַּנְּשִׁין, \'assembling\', is the only verb.' },
      { prompt: 'What role do the titles play in the clause?', answer: 'They are the subject named after the participle, with no verb of their own.' },
    ],
  },
  {
    slug: 'res-more-daniel-3-4',
    title: 'Two participles carry a proclamation',
    aim: 'See a clause where participles alone carry the herald\'s cry and its content.',
    practices: ['Find the participle that describes the herald.', 'Find the participle that introduces the proclamation.'],
    passage: { reference: 'Daniel 3:4', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Participles without a finite verb', body: 'The herald is קָרֵא, a participle, \'crying\'. The proclamation then continues with אָמְרִין, also a participle, \'saying\'. No finite verb appears, so the two participles carry the whole clause. Kautzsch notes that participles may thus stand where a finite verb might be expected.' },
    ],
    steps: [
      {
        title: 'The herald\'s participle',
        body: 'קָרֵא is a participle, singular, \'crying\'. It describes the herald and carries the action of the clause.',
        lines: [
          { form: 'קָרֵא', sound: 'ka-re', gloss: 'crying', href: '/lexicon/H7123?language=aramaic' },
        ],
      },
      {
        title: 'The proclamation\'s participle',
        body: 'אָמְרִין is a Peal participle, plural, \'saying\'. It carries the words that follow, again with no finite verb.',
        lines: [
          { form: 'אָמְרִין', sound: 'a-me-reen', gloss: 'saying', href: '/lexicon/H560?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which participle describes the herald?', answer: 'קָרֵא, \'crying\', describes the herald.' },
      { prompt: 'Is there a finite verb carrying this proclamation?', answer: 'No; the two participles קָרֵא and אָמְרִין carry the clause.' },
    ],
  },
  {
    slug: 'res-more-daniel-3-14',
    title: 'Finite verbs introduce, participles describe',
    aim: 'See finite perfects open the question while participles describe the practice being denied.',
    practices: ['Find the two finite verbs that introduce the king\'s question.', 'Find the two participles that the negation governs.'],
    passage: { reference: 'Daniel 3:14', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'What each verb carries', body: 'The perfects עָנֵה וְאָמַר introduce the king\'s question: he answered and said. The participles פָּלְחִין and סָגְדִין then describe the ongoing practice being denied. The finite verbs carry the event of speaking; the participles carry the described action. Marti notes that a negation before a participle denies the described practice.' },
    ],
    steps: [
      {
        title: 'The finite verbs',
        body: 'עָנֵה and וְאָמַר are perfects, \'he answered\' and \'he said\'. They carry the event that opens the question.',
        lines: [
          { form: 'עָנֵה', sound: 'a-ne', gloss: 'he answered', href: '/lexicon/H6032?language=aramaic' },
          { form: 'וְאָמַר', sound: 've-a-mar', gloss: 'and he said', href: '/lexicon/H560?language=aramaic' },
        ],
      },
      {
        title: 'The participles under negation',
        body: 'פָּלְחִין and סָגְדִין are participles, plural, \'serving\' and \'doing homage\'. The negation לָא stands before them, denying the described practice.',
        lines: [
          { form: 'פָּלְחִין', sound: 'pal-kheen', gloss: 'serving', href: '/lexicon/H6399?language=aramaic' },
          { form: 'סָגְדִין', sound: 'sag-deen', gloss: 'doing homage', href: '/lexicon/H5457?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which forms carry the event of the king speaking?', answer: 'The perfects עָנֵה and וְאָמַר carry the event of speaking.' },
      { prompt: 'What do the participles פָּלְחִין and סָגְדִין carry?', answer: 'They describe the practice being denied, \'serving\' and \'doing homage\'.' },
    ],
  },
  {
    slug: 'res-more-daniel-4-29',
    title: 'A participle with hăwāh carries the action',
    aim: 'See how a participle plus the finite hăwāh forms the predicate of the clause.',
    practices: ['Read the phrase מְהַלֵּךְ הֲוָה aloud and name which word supplies the action.', 'Find the finite verb in the line and say what it adds.'],
    passage: { reference: 'Daniel 4:29', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Participle with hăwāh', body: 'In this line the participle מְהַלֵּךְ, \'walking\', stands with the finite הֲוָה, \'he was\'. The participle supplies the action and הֲוָה supplies the tense, so together they read \'was walking\'. This is a periphrastic construction: neither word alone is the whole predicate. Kautzsch notes that such a participle with a form of \'to be\' expresses continued action.' },
    ],
    steps: [
      {
        title: 'The participle',
        body: 'מְהַלֵּךְ is a Peal active participle. Its form ends in the participial pattern and its gloss is \'walking\'.',
        lines: [
          { form: 'מְהַלֵּךְ', sound: 'me-ha-lekh', gloss: 'walking', note: 'Peal active participle.', href: '/lexicon/H1981?language=aramaic' },
        ],
      },
      {
        title: 'The finite verb beside it',
        body: 'הֲוָה is the finite verb \'he was\'. It does not add a new action; it fixes the time of the participle\'s action.',
        lines: [
          { form: 'הֲוָה', sound: 'ha-wah', gloss: 'he was', note: 'Finite verb of \'to be\'.', href: '/lexicon/H1934?language=aramaic' },
        ],
      },
      {
        title: 'The whole phrase',
        body: 'Read the two words together. The participle carries the action and הֲוָה carries the tense.',
        lines: [
          { form: 'מְהַלֵּךְ הֲוָה', sound: 'me-ha-lekh ha-wah', gloss: 'was walking' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word in מְהַלֵּךְ הֲוָה supplies the action?', answer: 'The participle מְהַלֵּךְ supplies the action, and הֲוָה supplies the tense.' },
      { prompt: 'Is הֲוָה here a second action beside the participle?', answer: 'No, הֲוָה fixes the time of the participle\'s action rather than adding a new one.' },
    ],
  },
  {
    slug: 'res-more-daniel-4-32',
    title: 'Participles describe, a finite verb moves on',
    aim: 'Distinguish participles that describe an ongoing state from a finite verb that carries the next event.',
    practices: ['Read טָרְדִין and מְדֹרָךְ and say what each describes.', 'Point to the finite verb that carries the next event.'],
    passage: { reference: 'Daniel 4:32', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Description and event', body: 'The participles טָרְדִין, \'driving away\', and מְדֹרָךְ, \'dwelling\', describe an ongoing state. The finite imperfect יְטַעֲמוּן then carries the next event, \'they will feed\'. A participle may describe while a finite verb moves the account forward; not every participle is the main verb. Marti treats such participles as descriptive of circumstance.' },
    ],
    steps: [
      {
        title: 'The describing participle',
        body: 'טָרְדִין is a Peal active participle with the plural ending. It pictures the ongoing driving away.',
        lines: [
          { form: 'טָרְדִין', sound: 'tar-deen', gloss: 'driving away', note: 'Peal active participle, plural.', href: '/lexicon/H2957?language=aramaic' },
        ],
      },
      {
        title: 'The finite verb',
        body: 'יְטַעֲמוּן is a finite imperfect, \'they will feed\'. It carries the next event rather than describing a state.',
        lines: [
          { form: 'יְטַעֲמוּן', sound: 'ye-ta-a-moon', gloss: 'they will feed', note: 'Finite imperfect.', href: '/lexicon/H2939?language=aramaic' },
        ],
      },
      {
        title: 'Another describing participle',
        body: 'מְדֹרָךְ, \'dwelling\', also describes a state and does not carry the sequence of events.',
        lines: [
          { form: 'מְדֹרָךְ', sound: 'me-do-rakh', gloss: 'dwelling', note: 'Participle describing a state.', href: '/lexicon/H4070?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word carries the next event in this line?', answer: 'The finite imperfect יְטַעֲמוּן carries the next event.' },
      { prompt: 'What do טָרְדִין and מְדֹרָךְ do in the line?', answer: 'They describe an ongoing state rather than carrying the sequence of events.' },
    ],
  },
  {
    slug: 'res-more-daniel-4-35',
    title: 'A participle as the whole predicate',
    aim: 'See a participle serving as the predicate of a clause with no finite verb beside it.',
    practices: ['Read עָבֵד and say what it predicates of its subject.', 'Check whether any finite verb stands with it in the clause.'],
    passage: { reference: 'Daniel 4:35', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Verbless clause with a participle', body: 'Here עָבֵד, \'he does\', is the predicate of its clause. No finite verb stands beside it; the participle alone carries the statement. This differs from the periphrastic pattern, where a form of \'to be\' fixes the tense. Kautzsch describes such a participle as a full predicate in a verbless clause.' },
    ],
    steps: [
      {
        title: 'The predicate participle',
        body: 'עָבֵד is a Peal active participle, \'doing\' or \'he does\'. It serves as the predicate of the clause.',
        lines: [
          { form: 'עָבֵד', sound: 'a-ved', gloss: 'he does', note: 'Peal active participle used as predicate.', href: '/lexicon/H5648?language=aramaic' },
        ],
      },
      {
        title: 'The participle with its object',
        body: 'The participle עָבֵד is followed by בְּחֵיל שְׁמַיָּא, \'the host of heaven\'. The participle governs this phrase and still needs no finite verb.',
        lines: [
          { form: 'בְּחֵיל', sound: 'be-kheel', gloss: 'host of', note: 'Object phrase after the participle.', href: '/lexicon/H2429?language=aramaic' },
          { form: 'שְׁמַיָּא', sound: 'she-ma-ya', gloss: 'heaven', note: 'Completes the object phrase.', href: '/lexicon/H8065?language=aramaic' },
        ],
      },
      {
        title: 'The finite verb elsewhere in the line',
        body: 'The finite verb יֵאמַר, \'he will say\', stands later in the line and carries its own statement. It does not make עָבֵד a main verb; the participle remains the predicate of its own clause.',
        lines: [
          { form: 'וְיֵאמַר', sound: 've-ye-mar', gloss: 'and he will say', note: 'Finite verb in a later clause.', href: '/lexicon/H560?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What role does עָבֵד play in its clause?', answer: 'It is the predicate of the clause, with no finite verb beside it.' },
      { prompt: 'How does this differ from a participle with הֲוָה?', answer: 'Here no form of \'to be\' fixes the tense; the participle alone carries the statement.' },
    ],
  },
  {
    slug: 'res-more-daniel-5-8',
    title: 'Participles carry a scene without a finite verb',
    aim: 'See participles carrying both the action and the failed ability in a clause with no finite verb.',
    practices: ['Read כָהֲלִין and say what it predicates.', 'Say whether any finite verb stands in the clause.'],
    passage: { reference: 'Daniel 5:8', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Participles in a verbless clause', body: 'The participle כָהֲלִין, \'being able\', is the predicate of its clause, and no finite verb stands with it. The scene and the failed ability are both carried by participles. This is the verbless-clause use, not the periphrastic pattern with a form of \'to be\'. Marti notes that such participles state a condition directly.' },
    ],
    steps: [
      {
        title: 'The predicate participle',
        body: 'כָהֲלִין is a participle, \'being able\'. It states the condition of the subject directly.',
        lines: [
          { form: 'כָהֲלִין', sound: 'kha-ha-leen', gloss: 'being able', note: 'Participle used as predicate.', href: '/lexicon/H3546?language=aramaic' },
        ],
      },
      {
        title: 'The negated predicate',
        body: 'The negative וְלָא stands before the participle, so the clause states that the subject is not able. No finite verb appears.',
        lines: [
          { form: 'וְלָא', sound: 've-la', gloss: 'and not', note: 'Negative before the participle.', href: '/lexicon/H3809?language=aramaic' },
        ],
      },
      {
        title: 'What the participle governs',
        body: 'The participle כָהֲלִין is followed by the infinitive לְמִקְרֵא, \'to read\', which names what the subject cannot do.',
        lines: [
          { form: 'לְמִקְרֵא', sound: 'le-mik-re', gloss: 'to read', note: 'Infinitive after the participle.', href: '/lexicon/H7123?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does כָהֲלִין predicate in this clause?', answer: 'It predicates the subject\'s ability, \'being able\', with no finite verb beside it.' },
      { prompt: 'Is this the periphrastic pattern with a form of \'to be\'?', answer: 'No, no form of \'to be\' stands here; the participle alone is the predicate.' },
    ],
  },
  {
    slug: 'res-more-daniel-5-9',
    title: 'Participles carry the king\'s state',
    aim: 'See how two participles alone carry a verbless clause describing the king.',
    practices: ['Point to the two participles in the line and say what each describes.', 'Say whether any finite verb appears in this verse.'],
    passage: { reference: 'Daniel 5:9', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Verbless clause with participles', body: 'The verse has no finite verb. The subject is the king, and the predicate is carried by the participles מִתְבָּהַל, \'dismayed\', and שָׁנַיִן, \'changing\'. A participle can be the whole predicate of a verbless clause, as Kautzsch notes for Aramaic. The clause simply states the king\'s condition.' },
    ],
    steps: [
      {
        title: 'The subject',
        body: 'The clause opens with the time word and the king\'s name. Everything after them describes him.',
        lines: [
          { form: 'אֱדַיִן', sound: 'e-da-yin', gloss: 'then', href: '/lexicon/H116?language=aramaic' },
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', href: '/lexicon/H4430?language=aramaic' },
        ],
      },
      {
        title: 'The predicate participles',
        body: 'These two forms are participles, not finite verbs. They state what the king is like at that moment.',
        lines: [
          { form: 'מִתְבָּהַל', sound: 'mit-ba-hal', gloss: 'dismayed', href: '/lexicon/H927?language=aramaic' },
          { form: 'שַׂגִּיא', sound: 'sag-gi', gloss: 'greatly', href: '/lexicon/H7690?language=aramaic' },
          { form: 'שָׁנַיִן', sound: 'sha-na-yin', gloss: 'changing', href: '/lexicon/H8133?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What carries the predicate in this verse?', answer: 'Two participles, \'dismayed\' and \'changing\', carry the predicate in a verbless clause.' },
      { prompt: 'Is there a finite verb in Daniel 5:9?', answer: 'No, the clause is verbless and the participles do the work.' },
    ],
  },
  {
    slug: 'res-more-daniel-5-12',
    title: 'Skill described, finding stated',
    aim: 'Distinguish participles that describe Daniel\'s skill from the finite verb that reports the finding.',
    practices: ['Name the finite verb and say what it reports.', 'Say what the participles describe inside the relative clause.'],
    passage: { reference: 'Daniel 5:12', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Participle inside a relative clause', body: 'The participles מְפַשַּׁר, \'interpreting\', and מְשָׁרֵא, \'loosing\', sit inside the relative clause introduced by דִּי and describe Daniel\'s known skill. They do not report an event. The finite הִשְׁתְּכַחַת, passive of find, carries the main statement: he was found to have this spirit and skill. The participle describes; the finite verb reports.' },
    ],
    steps: [
      {
        title: 'The describing participles',
        body: 'Both forms are participles within the relative clause. They tell what Daniel was known for.',
        lines: [
          { form: 'מְפַשַּׁר', sound: 'me-fash-shar', gloss: 'interpreting', href: '/lexicon/H6590?language=aramaic' },
          { form: 'חֶלְמִין', sound: 'khel-min', gloss: 'dreams', href: '/lexicon/H2493?language=aramaic' },
          { form: 'וּמְשָׁרֵא', sound: 'oo-me-sha-re', gloss: 'and loosing', href: '/lexicon/H8271?language=aramaic' },
        ],
      },
      {
        title: 'The finite verb',
        body: 'This passive form is finite. It carries the main report about Daniel.',
        lines: [
          { form: 'הִשְׁתְּכַחַת', sound: 'hish-te-kha-khat', gloss: 'was found', href: '/lexicon/H7912?language=aramaic' },
          { form: 'רוּחַ', sound: 'roo-akh', gloss: 'spirit', href: '/lexicon/H7308?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form carries the main statement of the verse?', answer: 'The finite הִשְׁתְּכַחַת, \'was found\', carries the main statement.' },
      { prompt: 'What do the participles do here?', answer: 'They describe Daniel\'s skill inside the relative clause rather than reporting an event.' },
    ],
  },
  {
    slug: 'res-more-daniel-6-2',
    title: 'Duty in a participle, arrangement in a finite verb',
    aim: 'See a participle carrying a duty while a finite verb states the arrangement.',
    practices: ['Find the participle and say what duty it names.', 'Find the finite verb and say what it arranges.'],
    passage: { reference: 'Daniel 6:2', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Participle and finite verb side by side', body: 'The participle יָהֲבִין, \'giving\', stands in the relative clause and names the satraps\' duty. The finite לֶהֱוֺן, \'they shall be\', states the arrangement that the king set up. The participle describes ongoing duty; the finite verb carries the decree. Marti treats such participles as predicative within their clause.' },
    ],
    steps: [
      {
        title: 'The participle of duty',
        body: 'This participle names what the satraps are to do.',
        lines: [
          { form: 'אֲחַשְׁדַּרְפְּנַיָּא', sound: 'a-khash-dar-pe-na-ya', gloss: 'the satraps', href: '/lexicon/H324?language=aramaic' },
          { form: 'יָהֲבִין', sound: 'ya-ha-vin', gloss: 'giving', href: '/lexicon/H3052?language=aramaic' },
          { form: 'טַעְמָא', sound: 'ta-me', gloss: 'account', href: '/lexicon/H2941?language=aramaic' },
        ],
      },
      {
        title: 'The finite verb of arrangement',
        body: 'This finite form states what is to be, the arrangement behind the duty.',
        lines: [
          { form: 'לֶהֱוֺן', sound: 'le-he-von', gloss: 'they shall be', href: '/lexicon/H1934?language=aramaic' },
          { form: 'לֶהֱוֵא', sound: 'le-he-ve', gloss: 'he shall be', href: '/lexicon/H1934?language=aramaic' },
          { form: 'נָזִק', sound: 'na-zik', gloss: 'suffering injury', href: '/lexicon/H5142?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle יָהֲבִין name?', answer: 'It names the satraps\' duty of giving account.' },
      { prompt: 'What does the finite לֶהֱוֺן carry?', answer: 'It carries the arrangement, that the satraps shall be and the king suffer no loss.' },
    ],
  },
  {
    slug: 'res-more-daniel-7-3',
    title: 'A vision clause carried by a participle',
    aim: 'See a participle carry the action of a vision scene while nouns describe the beasts.',
    practices: ['Say what the participle reports and what the nouns name.', 'Say whether a finite verb appears in this verse.'],
    passage: { reference: 'Daniel 7:3', href: '/word/read?book=Daniel&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Participle as the clause\'s action', body: 'The verse has no finite verb. The participle סָלְקָן, \'coming up\', carries the action of the vision. The nouns and the adjective describe the four beasts, and the closing phrase says they differ one from another. Here the participle is the predicate of a verbless clause, not a continuation of a finite verb.' },
    ],
    steps: [
      {
        title: 'The beasts described',
        body: 'The nouns and adjective set the scene before the participle gives the action.',
        lines: [
          { form: 'וְאַרְבַּע', sound: 've-ar-ba', gloss: 'and four', href: '/lexicon/H703?language=aramaic' },
          { form: 'חֵיוָן', sound: 'khay-van', gloss: 'beasts', href: '/lexicon/H2423?language=aramaic' },
          { form: 'רַבְרְבָן', sound: 'rav-re-van', gloss: 'great', href: '/lexicon/H7260?language=aramaic' },
        ],
      },
      {
        title: 'The participle of action',
        body: 'This participle carries the action of the clause. The phrase after it gives the source.',
        lines: [
          { form: 'סָלְקָן', sound: 'sal-kan', gloss: 'coming up', href: '/lexicon/H5559?language=aramaic' },
          { form: 'מִן', sound: 'min', gloss: 'from', href: '/lexicon/H4481?language=aramaic' },
          { form: 'יַמָּא', sound: 'yam-ma', gloss: 'the sea', href: '/lexicon/H3221?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What carries the action in Daniel 7:3?', answer: 'The participle סָלְקָן, \'coming up\', carries the action in a verbless clause.' },
      { prompt: 'Is there a finite verb in this verse?', answer: 'No, the participle alone supplies the predicate.' },
    ],
  },
  {
    slug: 'res-more-daniel-7-4',
    title: 'A seeing frame and the events it holds',
    aim: 'Distinguish the periphrastic חָזֵה הֲוֵית from the finite perfects that carry the action.',
    practices: ['Say the frame aloud, then the two perfects that follow it.', 'Point out which form is the participle and which is the finite verb.'],
    passage: { reference: 'Daniel 7:4', href: '/word/read?book=Daniel&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Frame and event', body: 'In this verse the participle חָזֵה stands with הֲוֵית, and together they mean \'I was seeing\'. That is a periphrastic, a participle held by a form of \'to be\'. The events themselves come in finite perfects: מְּרִיטוּ, \'they plucked\', and וּנְטִילַת, \'it was lifted\'. The participle keeps the seeing open; the perfects report what happened within it. Kautzsch notes that such a participle with \'to be\' describes continuing state.' },
    ],
    steps: [
      {
        title: 'The participle with הֲוֵית',
        body: 'חָזֵה is a participle, and הֲוֵית is a finite form of \'to be\'. Together they are not two verbs but one frame: \'I was seeing\'. The participle alone would not carry past time here.',
        lines: [
          { form: 'חָזֵה', sound: 'kha-zeh', gloss: 'seeing', note: 'participle', href: '/lexicon/H2370?language=aramaic' },
          { form: 'הֲוֵית', sound: 'ha-veet', gloss: 'I was', note: 'finite form of \'to be\'', href: '/lexicon/H1934?language=aramaic' },
        ],
      },
      {
        title: 'The perfects that carry the events',
        body: 'Within that frame, the plucking and the lifting are told by finite perfects. They move the account forward; the participle does not.',
        lines: [
          { form: 'מְּרִיטוּ', sound: 'me-ree-too', gloss: 'they plucked', note: 'finite perfect', href: '/lexicon/H4804?language=aramaic' },
          { form: 'וּנְטִילַת', sound: 'oo-net-eel-at', gloss: 'and it was lifted', note: 'finite perfect', href: '/lexicon/H5191?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the pair חָזֵה הֲוֵית express?', answer: 'It is a periphrastic, \'I was seeing\', a participle held by a form of \'to be\'.' },
      { prompt: 'Which forms carry the plucking and the lifting?', answer: 'The finite perfects מְּרִיטוּ and וּנְטִילַת carry those events.' },
    ],
  },
  {
    slug: 'res-more-daniel-7-21',
    title: 'The same frame, a different outcome',
    aim: 'See the periphrastic frame again and identify the finite verbs that report the horn\'s action.',
    practices: ['Read the frame, then the two perfects that close the verse.', 'Decide which form reports the fighting and which reports the winning.'],
    passage: { reference: 'Daniel 7:21', href: '/word/read?book=Daniel&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'What the perfects add', body: 'The verse opens with the same periphrastic, חָזֵה הֲוֵית, \'I was seeing\'. The participle does not report an event; it holds the vision open. The events come in the finite perfects עָבְדָה, \'it made\', and וְיָכְלָה, \'and it prevailed\'. So the participle frames the sight, and the perfects tell what the horn did. Marti treats such a participle with \'to be\' as describing ongoing action.' },
    ],
    steps: [
      {
        title: 'The frame repeated',
        body: 'חָזֵה with הֲוֵית again gives \'I was seeing\'. The participle is predicate in a clause built on \'to be\', not a main verb on its own.',
        lines: [
          { form: 'חָזֵה', sound: 'kha-zeh', gloss: 'seeing', note: 'participle', href: '/lexicon/H2370?language=aramaic' },
          { form: 'הֲוֵית', sound: 'ha-veet', gloss: 'I was', note: 'finite form of \'to be\'', href: '/lexicon/H1934?language=aramaic' },
        ],
      },
      {
        title: 'The finite verbs of the horn',
        body: 'The horn\'s making war and prevailing are finite perfects. They carry the action that the participle only watches.',
        lines: [
          { form: 'עָבְדָה', sound: 'av-dah', gloss: 'it made', note: 'finite perfect', href: '/lexicon/H5648?language=aramaic' },
          { form: 'וְיָכְלָה', sound: 've-yakh-lah', gloss: 'and it prevailed', note: 'finite perfect', href: '/lexicon/H3202?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is חָזֵה in this verse the main verb of the sentence?', answer: 'No, it is a participle held by הֲוֵית in a periphrastic frame.' },
      { prompt: 'Which forms report what the horn did?', answer: 'The finite perfects עָבְדָה and וְיָכְלָה report its making war and prevailing.' },
    ],
  },
]
