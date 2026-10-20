import type { CourseLesson } from './types'

export const aramaicCorpusMore2Lessons: CourseLesson[] = [
  {
    slug: 'cor-more2-daniel-2-16',
    title: 'An undetermined loan word as subject',
    aim: 'See how a borrowed noun stands without the determined ending when it is the subject of a passive verb.',
    practices: ['Read the clause aloud and mark where the noun ends.', 'Compare the two forms of the noun for king in the verse.'],
    passage: { reference: 'Daniel 2:16', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'The borrowed noun without the article', body: 'זְמָן is a borrowed word for time. Here it has no final alef, so it is not determined. It serves as the subject of יִנְתֵּן, the Peal imperfect of נתן, \'he shall give\'. With an indefinite subject the clause means that time be given. The same verse shows מַלְכָּא with the final alef, so the two states sit side by side.' },
    ],
    steps: [
      {
        title: 'Find the undetermined noun',
        body: 'The noun for time ends in a plain nun with no alef after it. That ending marks it as undetermined.',
        lines: [
          { form: 'זְמָן', sound: 'ze-man', gloss: 'time', note: 'undetermined, subject of the passive verb', href: '/lexicon/H2166?language=aramaic' },
        ],
      },
      {
        title: 'The verb of the clause',
        body: 'יִנְתֵּן is the Peal imperfect of נתן, \'he shall give\'. The giver is not named, so the clause reads that time be given.',
        lines: [
          { form: 'יִנְתֵּן', sound: 'yin-ten', gloss: 'be given', href: '/lexicon/H5415?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is זְמָן undetermined here?', answer: 'It lacks the final alef and stands as the subject of a passive verb.' },
      { prompt: 'What does the passive verb tell you about זְמָן?', answer: 'The time is what is given, not what gives.' },
    ],
  },
  {
    slug: 'cor-more2-daniel-2-30',
    title: 'A determined loan word pointed out by this',
    aim: 'Notice how a borrowed noun with the determined ending is followed by a pointing-out word.',
    practices: ['Read the phrase and note the ending of the noun.', 'Say which word points back to the noun.'],
    passage: { reference: 'Daniel 2:30', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined noun plus this', body: 'רָזָא is a borrowed word for a mystery. It carries the final alef and so is determined. The next word, דְנָה, means this and points back to it. Together they read this mystery. The determined ending and the pointing word work as a pair. Kautzsch notes such agreement in Aramaic noun phrases.' },
    ],
    steps: [
      {
        title: 'The noun with the determined ending',
        body: 'The noun for mystery ends in alef, which marks it as determined.',
        lines: [
          { form: 'רָזָא', sound: 'ra-za', gloss: 'the mystery', note: 'borrowed noun with the determined ending', href: '/lexicon/H7328?language=aramaic' },
        ],
      },
      {
        title: 'The word that points to it',
        body: 'The short word after it means this and agrees with the determined noun.',
        lines: [
          { form: 'דְנָה', sound: 'dna', gloss: 'this', href: '/lexicon/H1836?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What marks רָזָא as determined?', answer: 'Its final alef.' },
      { prompt: 'What does דְנָה do after the noun?', answer: 'It points back to the determined noun, giving this mystery.' },
    ],
  },
  {
    slug: 'cor-more2-daniel-2-49',
    title: 'A determined noun and a construct noun',
    aim: 'Tell apart a noun with the determined ending and a noun bound to the word after it.',
    practices: ['Read both nouns and compare their endings.', 'Note which noun is followed closely by another noun.'],
    passage: { reference: 'Daniel 2:49', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Two endings, two jobs', body: 'עֲבִידְתָּא ends in alef and is determined, the service. מְדִינַת has no alef; it is bound to what follows in a construct phrase. A noun in this bound form leans on what follows. The determined noun stands on its own.' },
    ],
    steps: [
      {
        title: 'The noun that stands alone',
        body: 'This noun carries the determined ending and needs nothing after it.',
        lines: [
          { form: 'עֲבִידְתָּא', sound: 'a-veed-ta', gloss: 'the service', note: 'determined with final alef', href: '/lexicon/H5673?language=aramaic' },
        ],
      },
      {
        title: 'The noun that leans forward',
        body: 'This noun lacks the alef and is joined to the noun that follows.',
        lines: [
          { form: 'מְדִינַת', sound: 'me-dee-nat', gloss: 'province of', note: 'bound form before the next noun', href: '/lexicon/H4083?language=aramaic' },
          { form: 'בִּתְרַע', sound: 'bit-ra', gloss: 'the gate', href: '/lexicon/H8651?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is determined, and how do you know?', answer: 'עֲבִידְתָּא, because it ends in alef.' },
      { prompt: 'Why does מְדִינַת lack the alef?', answer: 'It is bound to the following noun in a construct phrase.' },
    ],
  },
  {
    slug: 'cor-more2-daniel-3-2',
    title: 'Borrowed titles in the determined plural',
    aim: 'Recognise the determined plural ending on a list of borrowed official titles.',
    practices: ['Read the list and listen for the repeated ending.', 'Compare the plural titles with the singular noun for image.'],
    passage: { reference: 'Daniel 3:2', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'The plural ending on loan words', body: 'Several titles here are borrowed words for officials. Each takes the ending -ַיָּא, which marks a determined plural. So אֲחַשְׁדַּרְפְּנַיָּא are the satraps and סִגְנַיָּא are the prefects. פַחֲוָתָא is a determined plural of another shape. The singular צַלְמָא, by contrast, is determined but not plural. Marti treats these endings as the regular marking of state and number.' },
    ],
    steps: [
      {
        title: 'The repeated plural ending',
        body: 'These borrowed titles all close with the same sounds, marking them as determined plurals.',
        lines: [
          { form: 'אֲחַשְׁדַּרְפְּנַיָּא', sound: 'a-khash-dar-pe-nai-ya', gloss: 'the satraps', note: 'borrowed title, determined plural' },
          { form: 'סִגְנַיָּא', sound: 'sig-nai-ya', gloss: 'the prefects', note: 'borrowed title, determined plural', href: '/lexicon/H5460?language=aramaic' },
        ],
      },
      {
        title: 'A determined plural of another shape',
        body: 'This title for governors is also a determined plural, though its ending looks different.',
        lines: [
          { form: 'פַחֲוָתָא', sound: 'pa-kha-va-ta', gloss: 'the governors', note: 'borrowed title, determined plural' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending -ַיָּא mark on these titles?', answer: 'A determined plural.' },
      { prompt: 'How does צַלְמָא differ from the titles?', answer: 'It is determined but singular, not plural.' },
    ],
  },
  {
    slug: 'cor-more2-daniel-3-7',
    title: 'The alef on instruments in a list',
    aim: 'Notice which instrument names carry a final alef and which stay bare.',
    practices: ['Read the instrument list aloud and mark each noun that ends in alef.', 'Compare קַרְנָא with פְּסַנְטֵרִין and say what differs at the end.'],
    passage: { reference: 'Daniel 3:7', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'The alef is not automatic', body: 'In this list some nouns end in alef and one does not. קַרְנָא and מַשְׁרוֹקִיתָא carry the final alef; פְּסַנְטֵרִין ends in nun with no alef. The alef marks the noun\'s state, and it is not added to every noun in a list. Read each form as it stands.' },
    ],
    steps: [
      {
        title: 'Nouns with the alef',
        body: 'These two instrument names end in alef.',
        lines: [
          { form: 'קַרְנָא', sound: 'kar-na', gloss: 'horn', href: '/lexicon/H7162?language=aramaic' },
          { form: 'מַשְׁרוֹקִיתָא', sound: 'mash-roh-kee-ta', gloss: 'flute', href: '/lexicon/H4953?language=aramaic' },
        ],
      },
      {
        title: 'A noun without the alef',
        body: 'This instrument name ends in nun and has no final alef.',
        lines: [
          { form: 'פְּסַנְטֵרִין', sound: 'pe-san-te-reen', gloss: 'psaltery', href: '/lexicon/H6460?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which instrument name in the list has no final alef?', answer: 'פְּסַנְטֵרִין ends in nun without a final alef.' },
      { prompt: 'Do all the instrument names in this list end in alef?', answer: 'No; קַרְנָא and מַשְׁרוֹקִיתָא do, but פְּסַנְטֵרִין does not.' },
    ],
  },
  {
    slug: 'cor-more2-daniel-4-6',
    title: 'A bare noun after a native verb',
    aim: 'See a noun standing without the alef as the object of a verb.',
    practices: ['Find the verb שִׂים and the noun that follows it.', 'Say whether טְעֵם ends in alef.'],
    passage: { reference: 'Daniel 4:6', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Object without the alef', body: 'Here טְעֵם follows the verb שִׂים and stands without a final alef. The noun is the object of the native verb, and it keeps its bare ending. Compare the determined nouns elsewhere in the verse, which do carry the alef.' },
    ],
    steps: [
      {
        title: 'The verb and its object',
        body: 'The verb comes first, then the noun it governs.',
        lines: [
          { form: 'שִׂים', sound: 'seem', gloss: 'to set, make', href: '/lexicon/H7761?language=aramaic' },
          { form: 'טְעֵם', sound: 'te-em', gloss: 'command, decree', href: '/lexicon/H2942?language=aramaic' },
        ],
      },
      {
        title: 'A determined noun for contrast',
        body: 'This noun in the same verse ends in alef.',
        lines: [
          { form: 'חֶלְמָא', sound: 'khel-ma', gloss: 'the dream', href: '/lexicon/H2493?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Does טְעֵם end in alef here?', answer: 'No; it stands bare as the object of שִׂים.' },
      { prompt: 'What is the verb that governs טְעֵם?', answer: 'שִׂים, meaning to set or make.' },
    ],
  },
  {
    slug: 'cor-more2-daniel-4-9',
    title: 'A construct noun before a determined plural',
    aim: 'See a singular noun joined to a determined plural in a construct chain.',
    practices: ['Find רַב and the noun that follows it.', 'Note the alef at the end of the second noun.'],
    passage: { reference: 'Daniel 4:9', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Construct before a determined noun', body: 'רַב stands first in a chain and is joined to חַרְטֻמַיָּא, which ends in alef. The first noun is construct and the second is determined. Kautzsch notes that the construct state links nouns in this way.' },
    ],
    steps: [
      {
        title: 'The bound noun',
        body: 'רַב is construct: it is bound to the noun that follows, so it names a chief of something rather than a chief on its own.',
        lines: [
          { form: 'רַב', sound: 'rav', gloss: 'chief of', href: '/lexicon/H7229?language=aramaic' },
        ],
      },
      {
        title: 'The determined plural',
        body: 'חַרְטֻמַיָּא carries the determined plural ending, so the chain names the chief of the magicians.',
        lines: [
          { form: 'חַרְטֻמַיָּא', sound: 'khar-too-mai-ya', gloss: 'the magicians', href: '/lexicon/H2749?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun in the chain is construct?', answer: 'רַב is construct and is joined to חַרְטֻמַיָּא.' },
      { prompt: 'Which noun carries the final alef?', answer: 'חַרְטֻמַיָּא ends in alef and is the determined noun.' },
    ],
  },
  {
    slug: 'cor-more2-daniel-4-17',
    title: 'A determined loan beside a bare parallel',
    aim: 'Compare a determined noun with its bare parallel in the same clause.',
    practices: ['Find פִּתְגָמָא and מֵאמַר and compare their endings.', 'Say which of the two carries the alef.'],
    passage: { reference: 'Daniel 4:17', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'One determined, one bare', body: 'פִּתְגָמָא, a Persian loan for an edict, ends in alef and is determined. Its parallel מֵאמַר stands without the alef. The two nouns sit side by side, and only the first carries the determined ending. Marti treats such pairs as parallel expressions.' },
    ],
    steps: [
      {
        title: 'The determined loan',
        body: 'This noun ends in alef.',
        lines: [
          { form: 'פִּתְגָמָא', sound: 'pit-ga-ma', gloss: 'the edict', href: '/lexicon/H6600?language=aramaic' },
        ],
      },
      {
        title: 'The bare parallel',
        body: 'This noun has no final alef.',
        lines: [
          { form: 'וּמֵאמַר', sound: 'oo-me-mar', gloss: 'and a command', href: '/lexicon/H3983?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which of the pair carries the final alef?', answer: 'פִּתְגָמָא ends in alef, while מֵאמַר does not.' },
      { prompt: 'Is מֵאמַר determined in this verse?', answer: 'No; it stands bare without the alef.' },
    ],
  },
  {
    slug: 'cor-more2-daniel-5-2',
    title: 'A borrowed noun after a preposition',
    aim: 'See how a borrowed noun is governed by a native preposition and placed before a native genitive.',
    practices: ['Find the preposition attached to the borrowed noun.', 'Notice the native genitive that follows.'],
    passage: { reference: 'Daniel 5:2', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Preposition and genitive', body: 'The word בִּטְעֵם is the noun טְעֵם, \'taste\' or \'command\', with the preposition בְּ attached. It is not determined, and it is followed by the genitive חַמְרָא, \'of wine\'. The preposition governs the noun, and the genitive chain continues with another word.' },
    ],
    steps: [
      {
        title: 'The preposition on the noun',
        body: 'The prefixed בְּ is a native preposition. It is attached directly to the noun טְעֵם.',
        lines: [
          { form: 'בִּטְעֵם', sound: 'bi-te-em', gloss: 'in taste/command', note: 'בְּ + טְעֵם, a borrowed noun.', href: '/lexicon/H2939?language=aramaic' },
        ],
      },
      {
        title: 'The native genitive after it',
        body: 'The genitive חַמְרָא is determined by its ending and depends on the noun before it.',
        lines: [
          { form: 'חַמְרָא', sound: 'kham-ra-a', gloss: 'of wine', note: 'Determined native noun in the genitive.', href: '/lexicon/H2562?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What preposition is attached to the borrowed noun בִּטְעֵם?', answer: 'The preposition is בְּ, meaning \'in\'.' },
      { prompt: 'Which word is the native genitive that follows the borrowed noun?', answer: 'The native genitive is חַמְרָא, \'of wine\'.' },
    ],
  },
  {
    slug: 'cor-more2-daniel-5-29',
    title: 'A determined borrowed noun as object',
    aim: 'Observe a determined borrowed noun serving as the object of a native verb.',
    practices: ['Identify the determined ending on the borrowed noun.', 'See how the verb governs the noun.'],
    passage: { reference: 'Daniel 5:29', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined object', body: 'The borrowed noun אַרְגְּוָנָא, \'purple\', carries the determined ending -ָא. The native verb וְהַלְבִּישׁוּ, \'and they clothed\', governs it as its object. The noun is borrowed, but its state and its role in the sentence are shown by the Aramaic ending and by the verb.' },
    ],
    steps: [
      {
        title: 'The determined ending',
        body: 'The final -ָא marks the borrowed noun as determined.',
        lines: [
          { form: 'אַרְגְּוָנָא', sound: 'ar-ge-va-na-a', gloss: 'the purple', note: 'Borrowed noun with determined ending.', href: '/lexicon/H711?language=aramaic' },
        ],
      },
      {
        title: 'The verb that governs it',
        body: 'The verb וְהַלְבִּישׁוּ is a native Aramaic verb meaning \'and they clothed\'. It takes the determined borrowed noun as its object.',
        lines: [
          { form: 'וְהַלְבִּישׁוּ', sound: 've-hal-bee-shoo', gloss: 'and they clothed', note: 'Native verb governing the borrowed noun.', href: '/lexicon/H3848?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending shows that the borrowed noun אַרְגְּוָנָא is determined?', answer: 'The ending -ָא shows that the noun is determined.' },
      { prompt: 'Which verb governs the borrowed noun אַרְגְּוָנָא as its object?', answer: 'The verb וְהַלְבִּישׁוּ, \'and they clothed\', governs it.' },
    ],
  },
  {
    slug: 'cor-more2-daniel-6-8',
    title: 'A preposition on a Persian loan',
    aim: 'See a Persian loan noun kept undetermined after the preposition כְּ.',
    practices: ['Find the preposition attached to the loan noun.', 'Check that the noun has no determined ending.'],
    passage: { reference: 'Daniel 6:8', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Undetermined after a preposition', body: 'The word כְּדָת is the preposition כְּ, \'according to\', attached to the Persian loan דָּת, \'law\'. The loan noun has no determined ending, so it stays undetermined. The preposition governs it, and the phrase means \'according to the law\' without a definite article.' },
    ],
    steps: [
      {
        title: 'The preposition and the loan',
        body: 'The prefixed כְּ is a native preposition. It is attached to the Persian loan דָּת, which remains undetermined.',
        lines: [
          { form: 'כְּדָת', sound: 'ke-dat', gloss: 'according to the law', note: 'כְּ + דָּת, a Persian loan without determined ending.', href: '/lexicon/H1882?language=aramaic' },
        ],
      },
      {
        title: 'The native verb beside it',
        body: 'The verb תְּקִים is a native Aramaic verb meaning \'you will establish\'. It shows the loan noun sitting inside a native clause.',
        lines: [
          { form: 'תְּקִים', sound: 'te-keem', gloss: 'you will establish', note: 'Native verb in the same clause.', href: '/lexicon/H6966?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What preposition is attached to the Persian loan דָּת?', answer: 'The preposition is כְּ, meaning \'according to\'.' },
      { prompt: 'Is the loan noun דָּת determined or undetermined in this phrase?', answer: 'It is undetermined, since it has no determined ending.' },
    ],
  },
  {
    slug: 'cor-more2-ezra-4-9',
    title: 'A construct chain with a determined noun',
    aim: 'See a construct chain that begins with a bare noun and ends with a determined noun.',
    practices: ['Identify the first noun of the chain.', 'Notice the determined ending on the last noun.'],
    passage: { reference: 'Ezra 4:9', href: '/word/read?book=Ezra&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Construct chain', body: 'The phrase בְּעֵל טְעֵם is a title in construct: \'lord of command\'. The first noun בְּעֵל is bare, and the second noun טְעֵם is also without the determined ending. Then סָפְרָא, \'the scribe\', is determined by its ending. The chain runs from a bare lord to a known scribe, showing how determination can rest on the last word.' },
    ],
    steps: [
      {
        title: 'The bare first noun',
        body: 'The noun בְּעֵל is the first element of the construct chain. It has no determined ending.',
        lines: [
          { form: 'בְּעֵל', sound: 'be-el', gloss: 'lord of', note: 'First noun of the construct chain, undetermined.', href: '/lexicon/H1169?language=aramaic' },
        ],
      },
      {
        title: 'The determined noun at the end',
        body: 'The noun סָפְרָא carries the determined ending -ָא. It is the known scribe to which the chain leads.',
        lines: [
          { form: 'סָפְרָא', sound: 'saf-ra', gloss: 'the scribe', note: 'Determined noun, last in the chain.', href: '/lexicon/H5613?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun in the phrase בְּעֵל טְעֵם is in construct?', answer: 'The noun בְּעֵל is in construct, followed by טְעֵם.' },
      { prompt: 'How is the noun סָפְרָא determined?', answer: 'It is determined by its ending -ָא.' },
    ],
  },
  {
    slug: 'cor-more2-ezra-5-6',
    title: 'A borrowed letter and a governor in construct',
    aim: 'See how a borrowed noun carries the determined ending while a following noun stands in construct before a region name.',
    practices: ['Read אִגַּרְתָּא aloud and note its final syllable.', 'Compare פַּחַת with the phrase that follows it.'],
    passage: { reference: 'Ezra 5:6', href: '/word/read?book=Ezra&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Borrowed nouns take Aramaic endings', body: 'אִגַּרְתָּא is a borrowed word for a letter. It carries the final alef that marks a noun as determined, so the borrowing is fitted into Aramaic noun grammar rather than left bare. By contrast פַּחַת, governor, has no such ending here; it stands before עֲבַר נַהֲרָה, beyond the River, and the two form a tight chain, so the governor is identified by the region that follows.' },
    ],
    steps: [
      {
        title: 'The determined borrowed noun',
        body: 'The letter is the topic of the sentence, and its determined ending shows that.',
        lines: [
          { form: 'אִגַּרְתָּא', sound: 'ig-gar-ta', gloss: 'the letter', note: 'Borrowed noun with the determined ending.', href: '/lexicon/H104?language=aramaic' },
        ],
      },
      {
        title: 'A noun bound to what follows',
        body: 'The governor is not marked determined; it leans on the phrase after it.',
        lines: [
          { form: 'פַּחַת עֲבַר נַהֲרָה', sound: 'pa-khat a-var na-ha-ra', gloss: 'governor of beyond the River', note: 'The first noun is bound to the region name that follows.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending shows that אִגַּרְתָּא is determined?', answer: 'The final alef marks the borrowed noun as determined.' },
      { prompt: 'Why does פַּחַת lack the determined ending here?', answer: 'It stands in construct before עֲבַר נַהֲרָה, so the chain identifies it.' },
    ],
  },
  {
    slug: 'cor-more2-ezra-5-7',
    title: 'A borrowed edict and a closing predicate',
    aim: 'Notice a borrowed noun opening a sentence determined, and a predicate phrase closing it without a verb.',
    practices: ['Read פִּתְגָמָא and mark where its determined ending falls.', 'Say the closing phrase שְׁלָמָא כֹּלָּא as one unit.'],
    passage: { reference: 'Ezra 5:7', href: '/word/read?book=Ezra&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined subject, verbless predicate', body: 'פִּתְגָמָא is a borrowed word for an edict, and it opens the sentence with the determined ending, so it names a specific edict. The sentence then runs to its close with שְׁלָמָא כֹּלָּא, peace to all, a predicate with no verb; the greeting simply states the wish. The borrowed noun is thus fitted into ordinary Aramaic word order, determined at the head and answered by a verbless close.' },
    ],
    steps: [
      {
        title: 'The determined borrowed noun at the head',
        body: 'The edict is the subject, and its ending shows it is a particular one.',
        lines: [
          { form: 'פִּתְגָמָא', sound: 'pit-ga-ma', gloss: 'the edict', note: 'Borrowed noun with the determined ending.', href: '/lexicon/H6600?language=aramaic' },
        ],
      },
      {
        title: 'A verbless close',
        body: 'The greeting has no verb; two words carry the whole predicate.',
        lines: [
          { form: 'שְׁלָמָא', sound: 'she-la-ma', gloss: 'peace', note: 'First word of the verbless predicate.', href: '/lexicon/H8001?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending of פִּתְגָמָא show?', answer: 'It marks the borrowed noun as determined, a specific edict.' },
      { prompt: 'Where is the verb in שְׁלָמָא כֹּלָּא?', answer: 'There is none; the greeting is a verbless predicate.' },
    ],
  },
  {
    slug: 'cor-more2-ezra-6-4',
    title: 'A borrowed course, plural and singular',
    aim: 'Compare the absolute plural of a borrowed noun with its singular in construct.',
    practices: ['Read נִדְבָּכִין and then וְנִדְבָּךְ.', 'Note which form is followed by דִּי and which by a noun.'],
    passage: { reference: 'Ezra 6:4', href: '/word/read?book=Ezra&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Plural absolute, singular construct', body: 'נִדְבָּכִין is a borrowed word for a course of stone, and here it stands in the absolute plural, the plain form used when nothing follows to bind it. Later in the verse וְנִדְבָּךְ appears in the singular and is bound to what follows, a single course of wood. The same borrowed noun is thus fitted into two different states of Aramaic noun grammar.' },
    ],
    steps: [
      {
        title: 'The plural absolute',
        body: 'The courses are named plainly, with no noun bound to them.',
        lines: [
          { form: 'נִדְבָּכִין', sound: 'nid-ba-kheen', gloss: 'courses', note: 'Borrowed noun, absolute plural.', href: '/lexicon/H5073?language=aramaic' },
        ],
      },
      {
        title: 'The singular construct',
        body: 'One course is bound to the material that follows.',
        lines: [
          { form: 'וְנִדְבָּךְ', sound: 've-nid-bakh', gloss: 'and a course of', note: 'Singular, bound to the noun after it.', href: '/lexicon/H5073?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form is the absolute plural?', answer: 'נִדְבָּכִין, the courses named without a following bound noun.' },
      { prompt: 'What state is וְנִדְבָּךְ in?', answer: 'Singular construct, bound to the material that follows.' },
    ],
  },
]
