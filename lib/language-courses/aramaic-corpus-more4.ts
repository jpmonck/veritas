import type { CourseLesson } from './types'

export const aramaicCorpusMore4Lessons: CourseLesson[] = [
  {
    slug: 'cor-more4-daniel-2-42',
    title: 'The Determined Kingdom and Its Predicates',
    aim: 'You will be able to identify the determined noun מַלְכוּתָא and the feminine predicate adjectives that describe it.',
    practices: ['Find the emphatic ending on the noun that names the kingdom.', 'Match each predicate adjective to the feminine noun it describes.'],
    passage: { reference: 'Daniel 2:42', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined noun with feminine predicates', body: 'The noun מַלְכוּתָא carries the emphatic ending, so it is determined: the kingdom in view is a specific one. The two predicate adjectives תַקִּיפָה and תְבִירָה are feminine singular, agreeing with the feminine noun. Aramaic has no definite article; the determined state is marked by the final aleph alone. The phrase מִן קְצָת introduces the partitive idea, and the two halves of the sentence balance strength against brittleness.' },
    ],
    steps: [
      {
        title: 'The determined noun',
        body: 'The subject of both clauses is the kingdom. Its final aleph marks it as determined, the Aramaic way of saying the kingdom already known to the reader.',
        lines: [
          { form: 'מַלְכוּתָא', sound: 'mal-khu-ta', gloss: 'the kingdom', note: 'noun determined by the emphatic ending' },
          { form: 'מִן קְצָת', sound: 'min qe-tsat', gloss: 'from part of', note: 'partitive phrase' },
        ],
      },
      {
        title: 'The feminine predicates',
        body: 'Both predicate adjectives are feminine singular, matching the gender and number of the determined noun. One says the kingdom will be strong; the other says part of it will be broken.',
        lines: [
          { form: 'תֶּהֱוֵה תַקִּיפָה', sound: 'te-he-ve ta-qi-fa', gloss: 'will be strong', note: 'feminine singular predicate adjective' },
          { form: 'תֶּהֱוֵה תְבִירָה', sound: 'te-he-ve te-vee-ra', gloss: 'will be broken', note: 'feminine singular predicate adjective' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is the noun מַלְכוּתָא marked as determined?', answer: 'By its final aleph, the emphatic ending; Aramaic has no definite article.' },
      { prompt: 'Why are תַקִּיפָה and תְבִירָה feminine singular?', answer: 'They are predicate adjectives agreeing with the feminine singular noun מַלְכוּתָא.' },
    ],
  },
  {
    slug: 'cor-more4-daniel-3-31',
    title: 'Determined Peoples in the Royal Address',
    aim: 'You will be able to recognise the determined plural gentilics in the opening of the royal letter.',
    practices: ['Locate the emphatic ending on each plural noun of people.', 'Read the greeting clause with its plural subject.'],
    passage: { reference: 'Daniel 3:31 (MT; English 4:1)', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined plurals in address', body: 'The address names three groups: עַמְמַיָּא, אֻמַיָּא and וְלִשָּׁנַיָּא. Each is plural and each carries the emphatic ending, so all three are determined. The noun מַלְכָּא is likewise determined and stands after the king’s name as the sender. The relative דִּי introduces the clause describing where these peoples live, and the blessing שְׁלָמְכוֹן closes the greeting.' },
    ],
    steps: [
      {
        title: 'The three determined plurals',
        body: 'The letter is addressed to peoples, nations and languages. All three nouns are plural and all three end in the emphatic aleph, marking them as determined groups.',
        lines: [
          { form: 'עַמְמַיָּא', sound: 'am-mai-ya', gloss: 'the peoples', note: 'plural determined' },
          { form: 'אֻמַיָּא', sound: 'u-mai-ya', gloss: 'the nations', note: 'plural determined' },
          { form: 'וְלִשָּׁנַיָּא', sound: 've-li-sha-nai-ya', gloss: 'and the languages', note: 'plural determined with conjunction' },
        ],
      },
      {
        title: 'The sender and the blessing',
        body: 'The determined noun מַלְכָּא names the sender. The relative דִּי links the peoples to the clause about where they dwell, and the final word gives the greeting.',
        lines: [
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', note: 'singular determined' },
          { form: 'שְׁלָמְכוֹן יִשְׂגֵּא', sound: 'she-la-me-khon yis-ge', gloss: 'your peace increase', note: 'greeting clause' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which three nouns in this verse are determined plurals naming groups of people?', answer: 'עַמְמַיָּא, אֻמַּיָּא and וְלִשָּׁנַיָּא, each with the emphatic ending.' },
      { prompt: 'What does דִּי do in this verse?', answer: 'It introduces the relative clause describing where the peoples dwell, בְּכָל אַרְעָא.' },
    ],
  },
  {
    slug: 'cor-more4-daniel-3-32',
    title: 'Signs and Wonders Declared',
    aim: 'You will be able to identify the determined plurals אָתַיָּא and תִמְהַיָּא and the Haphel infinitive that follows.',
    practices: ['Find the emphatic ending on both plural nouns.', 'Read the infinitive clause that states the purpose.'],
    passage: { reference: 'Daniel 3:32 (MT; English 4:2)', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined plurals with an infinitive', body: 'The two nouns אָתַיָּא and תִמְהַיָּא are plural and both carry the emphatic ending, so they are determined. The relative דִּי attaches the clause about who performed them. The Haphel infinitive construct לְהַחֲוָיָה expresses purpose, telling why the signs are being made known. The verb עֲבַד is Peal perfect, active, with the preposition עִמִּי following it.' },
    ],
    steps: [
      {
        title: 'The determined pair',
        body: 'Signs and wonders stand together as the subject. Both are plural and both end in the emphatic aleph, so both are determined.',
        lines: [
          { form: 'אָתַיָּא', sound: 'a-tai-ya', gloss: 'the signs', note: 'plural determined' },
          { form: 'וְתִמְהַיָּא', sound: 've-tim-hai-ya', gloss: 'and the wonders', note: 'plural determined with conjunction' },
        ],
      },
      {
        title: 'The purpose clause',
        body: 'The Haphel infinitive construct with prefixed ל marks the purpose of the declaration. The Peal perfect עֲבַד states the act, and עִמִּי names its recipient.',
        lines: [
          { form: 'עֲבַד עִמִּי', sound: 'a-vad i-mi', gloss: 'he did with me', note: 'Peal perfect with preposition' },
          { form: 'לְהַחֲוָיָה', sound: 'le-hakh-va-ya', gloss: 'to make known', note: 'Haphel infinitive construct' },
        ],
      },
    ],
    checks: [
      { prompt: 'How do you know that אָתַיָּא and תִמְהַיָּא are determined?', answer: 'Both are plural nouns ending in the emphatic aleph, which marks the determined state.' },
      { prompt: 'What is the form and function of לְהַחֲוָיָה?', answer: 'It is a Haphel infinitive construct with prefixed ל, expressing purpose: to make known.' },
    ],
  },
  {
    slug: 'cor-more4-ezra-7-16',
    title: 'Silver and Gold in the Province',
    aim: 'You will be able to read the absolute nouns of Ezra 7:16 and the relative clause that follows them.',
    practices: ['Identify the two absolute nouns in the verse', 'Read the relative clause that begins with דִּי'],
    passage: { reference: 'Ezra 7:16', href: '/word/read?book=Ezra&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Absolute nouns and the relative clause', body: 'The verse opens with a construct noun, וְכֹל, bound to the pair כְּסַף וּדְהַב. Both כְּסַף and דְּהַב are absolute, so they carry no emphatic ending and no suffix. The relative particle דִּי introduces the clause that describes this silver and gold. The clause ends with the determined noun עַמָּא, which is the people who give freely. The last word, מִתְנַדְּבִין, is a participle describing those who give.' },
    ],
    steps: [
      {
        title: 'The silver and the gold',
        body: 'The first line names what is found. The construct noun וְכֹל is bound to the pair that follows. The two nouns of the pair are absolute, so they are indefinite in form.',
        lines: [
          { form: 'וְכֹל', sound: 've-khol', gloss: 'and all', note: 'noun construct' },
          { form: 'כְּסַף וּדְהַב', sound: 'ke-saf u-de-hav', gloss: 'silver and gold', note: 'both absolute' },
        ],
      },
      {
        title: 'The relative clause',
        body: 'The particle דִּי links the silver and gold to the clause that follows. The clause names where the gift is found and who gives it. The determined noun עַמָּא closes the line.',
        lines: [
          { form: 'דִּי תְהַשְׁכַּח', sound: 'dee te-hash-kakh', gloss: 'that is found' },
          { form: 'בְּכֹל מְדִינַת', sound: 'be-khol me-dee-nat', gloss: 'in all the province of', note: 'construct before the next noun' },
          { form: 'עַמָּא וְכָהֲנַיָּא', sound: 'am-ma ve-kha-ha-nai-ya', gloss: 'the people and the priests', note: 'determined' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state are כְּסַף and דְּהַב in?', answer: 'They are absolute, with no emphatic ending and no suffix.' },
      { prompt: 'What does the particle דִּי do in this verse?', answer: 'It introduces the relative clause that describes the silver and gold.' },
    ],
  },
  {
    slug: 'cor-more4-daniel-4-7',
    title: 'A Tree in the Earth',
    aim: 'You will be able to read the absolute noun אִילָן and the determined noun אַרְעָא in Daniel 4:7.',
    practices: ['Distinguish the absolute noun from the determined noun', 'Read the construct phrase that names the height of the tree'],
    passage: { reference: 'Daniel 4:7', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Absolute and determined nouns', body: 'Daniel 4:7 is ESV Daniel 4:10. The verse reports a vision seen on the bed. The noun אִילָן is absolute, so it is indefinite in form, a tree rather than the tree. The noun אַרְעָא is determined by its final aleph, the emphatic ending. The last word, שַגִּיא, describes the height of the tree.' },
    ],
    steps: [
      {
        title: 'The vision on the bed',
        body: 'The line begins with a construct noun bound to the noun that follows. The vision is located on the bed. Then the vision itself is introduced.',
        lines: [
          { form: 'וְחֶזְוֵי רֵאשִׁי', sound: 've-khez-vai ree-shee', gloss: 'and the visions of my head', note: 'construct bound to a noun with suffix' },
          { form: 'עַל מִשְׁכְּבִי', sound: 'al mish-ke-vee', gloss: 'upon my bed' },
        ],
      },
      {
        title: 'The tree and the earth',
        body: 'The vision is introduced and the tree appears. The tree is absolute, so it is indefinite in form. The earth beneath it is determined.',
        lines: [
          { form: 'וַאֲלוּ אִילָן', sound: 'va-a-lu ee-lan', gloss: 'and behold, a tree', note: 'absolute' },
          { form: 'בְּגוֹא אַרְעָא', sound: 'be-go ar-a', gloss: 'in the midst of the earth', note: 'construct before a determined noun' },
          { form: 'וְרוּמֵהּ שַׂגִּיא', sound: 've-ru-meh sha-gee', gloss: 'and its height was great', note: 'construct with suffix' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is אַרְעָא marked as determined?', answer: 'By its final aleph, the emphatic ending.' },
      { prompt: 'Is אִילָן determined in this verse?', answer: 'No. It is absolute, with no emphatic ending.' },
    ],
  },
  {
    slug: 'cor-more4-daniel-2-32',
    title: 'The Determined Noun and the Metals',
    aim: 'Read the determined noun and the metals named after the linker דִּי.',
    practices: ['Identify the emphatic ending on the noun', 'Name the metals linked by דִּי'],
    passage: { reference: 'Daniel 2:32', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Emphatic ending and genitive phrases', body: 'The noun צַלְמָא carries the final aleph, the emphatic ending that marks the determined state. Aramaic has no definite article; this ending does the work. Each metal is introduced by the linker דִּי, so these are genitive phrases rather than construct chains. The metals named are דְהַב, כְסַף, and נְחָש.' },
    ],
    steps: [
      {
        title: 'The determined noun',
        body: 'The final aleph on צַלְמָא marks the determined state. The pronoun הוּא stands before it and points back to the image already named. The determined noun is the subject of the description.',
        lines: [
          { form: 'הוּא צַלְמָא', sound: 'hu tsal-ma', gloss: 'that image', note: 'pronoun with determined noun' },
          { form: 'רֵאשֵׁהּ', sound: 're-sheh', gloss: 'its head', note: 'singular construct with third person suffix' },
        ],
      },
      {
        title: 'Metals after the linker',
        body: 'The linker דִּי introduces each metal in turn. The first is gold, called טָב, good. The second is silver, and the third is bronze.',
        lines: [
          { form: 'דִּי דְהַב טָב', sound: 'dee de-hav tav', gloss: 'of good gold', note: 'genitive phrase' },
          { form: 'דִּי כְסַף', sound: 'dee khe-saf', gloss: 'of silver', note: 'genitive phrase' },
          { form: 'דִּי נְחָשׁ', sound: 'dee ne-khash', gloss: 'of bronze', note: 'genitive phrase' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is the determined state of צַלְמָא marked?', answer: 'By the final aleph, the emphatic ending. There is no definite article in Aramaic.' },
      { prompt: 'Which metals does the verse name after דִּי?', answer: 'דְהַב, כְסַף, and נְחָש.' },
    ],
  },
  {
    slug: 'cor-more4-daniel-2-41',
    title: 'Absolute Nouns and the Partitive',
    aim: 'Distinguish absolute nouns from the partitive phrase with מִן.',
    practices: ['Find the absolute nouns for clay and iron', 'Read the partitive phrase with מִנְּהוֹן'],
    passage: { reference: 'Daniel 2:41', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Absolute state beside the partitive', body: 'The nouns חֲסַף and פַּרְזֶל stand in the absolute state, without the emphatic ending. The phrase מִן נִצְבְּתָא uses the preposition מִן with a determined noun to mark a part. The form מְעָרַב is a Peal passive participle describing the iron as mixed. The verse ends with the determined noun טִינָא, the clay.' },
    ],
    steps: [
      {
        title: 'The absolute nouns',
        body: 'The feet and toes are described with two materials. The nouns חֲסַף and פַּרְזֶל are absolute, so they name the material without the emphatic ending. The partitive phrase מִנְּהוֹן distributes the materials among the toes.',
        lines: [
          { form: 'חֲסַף', sound: 'kha-saf', gloss: 'clay', note: 'noun absolute' },
          { form: 'פַּרְזֶל', sound: 'par-zel', gloss: 'iron', note: 'noun absolute' },
        ],
      },
      {
        title: 'The mixed material',
        body: 'The participle מְעָרַב is Peal passive, describing the iron as mixed. Its complement is the determined noun בַּחֲסַף. The final word טִינָא is a determined noun naming the clay.',
        lines: [
          { form: 'מְעָרַב בַּחֲסַף', sound: 'me-a-rav ba-kha-saf', gloss: 'mixed with clay', note: 'Peal passive participle with preposition and determined noun' },
          { form: 'טִינָא', sound: 'tee-na', gloss: 'clay', note: 'noun determined' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state are חֲסַף and פַּרְזֶל in?', answer: 'The absolute state. They carry no emphatic ending.' },
      { prompt: 'What does the phrase מִנְּהוֹן mark?', answer: 'A part, some of the toes made of clay and some of iron.' },
    ],
  },
  {
    slug: 'cor-more4-daniel-3-33',
    title: 'Construct Nouns with His Suffix',
    aim: 'Recognize construct-state nouns carrying the third-person masculine singular suffix in the doxology of Daniel 3.',
    practices: ['Find the nouns that end in the third-person suffix', 'Distinguish construct nouns from absolute nouns in the verse'],
    passage: { reference: 'Daniel 3:33 (MT; English 4:3)', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Construct plus suffix', body: 'A noun in the construct state can take a possessive suffix. The suffix is attached directly to the construct form, so the noun is bound to its owner. In this verse אָתוֹהִי and וְשָׁלְטָנֵהּ and מַלְכוּתֵהּ each carry the third-person masculine singular suffix. These nouns are construct, not determined, and no emphatic ending appears before the suffix. The absolute forms מַלְכוּת and דָּר stand without a suffix. Daniel 3:33 is ESV Daniel 4:3.' },
    ],
    steps: [
      {
        title: 'Nouns with his suffix',
        body: 'The suffix marks the owner. Each of these nouns is in the construct state because it is bound to the suffix.',
        lines: [
          { form: 'אָתוֹהִי', sound: 'a-to-hee', gloss: 'his signs', note: 'construct noun with 3ms suffix' },
          { form: 'וְשָׁלְטָנֵהּ', sound: 've-shol-ta-neh', gloss: 'and his dominion', note: 'construct noun with 3ms suffix' },
          { form: 'מַלְכוּתֵהּ', sound: 'mal-khu-teh', gloss: 'his kingdom', note: 'construct noun with 3ms suffix' },
        ],
      },
      {
        title: 'Absolute nouns beside them',
        body: 'Not every noun here is bound. The absolute forms stand free and are not determined.',
        lines: [
          { form: 'מַלְכוּת', sound: 'mal-khut', gloss: 'kingdom', note: 'noun absolute' },
          { form: 'דָּר', sound: 'dar', gloss: 'generation', note: 'noun absolute' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which nouns in this verse carry the third-person masculine singular suffix?', answer: 'אָתוֹהִי, וְשָׁלְטָנֵהּ, and מַלְכוּתֵהּ.' },
      { prompt: 'Is מַלְכוּתֵהּ determined?', answer: 'No. It is construct with a suffix, and no emphatic ending is visible before the suffix.' },
    ],
  },
  {
    slug: 'cor-more4-daniel-4-2',
    title: 'Absolute and Construct in the Dream',
    aim: 'Tell the absolute noun חֵלֶם from the construct phrase חֶזְוֵי רֵאשִׁי in Daniel 4.',
    practices: ['Identify the absolute noun at the start of the verse', 'Read the construct chain of the visions of his head'],
    passage: { reference: 'Daniel 4:2', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Absolute and construct', body: 'Daniel 4:2 is ESV Daniel 4:5. The verse opens with the absolute noun חֵלֶם, a dream, standing free as the object of the verb. Later comes the construct chain חֶזְוֵי רֵאשִׁי, the visions of my head, where the first noun is construct and the second carries the first-person suffix. The noun הַרְהֹרִין is absolute. The two verbs וִידַחֲלִנַּנִי and יְבַהֲלֻנַּנִי are Pael imperfects and are active, not passive.' },
    ],
    steps: [
      {
        title: 'The free noun',
        body: 'The first word is a noun absolute. It is not bound to a following noun and has no suffix.',
        lines: [
          { form: 'חֵלֶם', sound: 'khe-lem', gloss: 'a dream', note: 'noun absolute' },
          { form: 'וְהַרְהֹרִין', sound: 've-har-ho-reen', gloss: 'and thoughts', note: 'noun absolute' },
        ],
      },
      {
        title: 'The construct chain',
        body: 'Two nouns stand together without דִּי. The first is construct and the second is its owner.',
        lines: [
          { form: 'וְחֶזְוֵי', sound: 've-khez-vai', gloss: 'and the visions of', note: 'noun construct' },
          { form: 'רֵאשִׁי', sound: 're-shee', gloss: 'my head', note: 'noun with 1cs suffix' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word in this verse is a noun absolute?', answer: 'חֵלֶם, and also הַרְהֹרִין.' },
      { prompt: 'What kind of phrase is חֶזְוֵי רֵאשִׁי?', answer: 'A construct chain: the construct noun חֶזְוֵי bound to רֵאשִׁי with its suffix.' },
    ],
  },
  {
    slug: 'cor-more4-daniel-4-8',
    title: 'The Tree Grew Great',
    aim: 'Read the Peal perfect רְבָה with its subject and the construct nouns that follow in Daniel 4.',
    practices: ['Identify the Peal perfect and its subject', 'Trace the construct nouns and the determined noun in the verse'],
    passage: { reference: 'Daniel 4:8', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Perfect and construct', body: 'Daniel 4:8 is ESV Daniel 4:11. The verb רְבָה is a Peal perfect third masculine singular, and its subject is the determined noun אִילָנָא, the tree. The form וּתְקִף is also a Peal perfect. The nouns וְרוּמֵהּ and וַחֲזוֹתֵהּ are construct with the third-person masculine singular suffix. The noun לִשְמַיָּא is determined by its final aleph, and לְסוֹף is construct before כָּל.' },
    ],
    steps: [
      {
        title: 'The verb and its subject',
        body: 'The perfect states a completed fact. Its subject is the determined noun that follows.',
        lines: [
          { form: 'רְבָה', sound: 're-va', gloss: 'it grew great', note: 'Peal perfect 3ms' },
          { form: 'אִילָנָא', sound: 'ee-la-na', gloss: 'the tree', note: 'noun determined' },
        ],
      },
      {
        title: 'Construct nouns and a determined noun',
        body: 'Two nouns carry the third-person suffix and are construct. The noun for heaven is determined by its emphatic ending.',
        lines: [
          { form: 'וְרוּמֵהּ', sound: 've-ru-meh', gloss: 'and its height', note: 'construct noun with 3ms suffix' },
          { form: 'וַחֲזוֹתֵהּ', sound: 'va-kha-zo-teh', gloss: 'and its sight', note: 'construct noun with 3ms suffix' },
          { form: 'לִשְׁמַיָּא', sound: 'lish-mai-ya', gloss: 'to the heavens', note: 'noun determined' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of the Peal perfect רְבָה?', answer: 'The determined noun אִילָנָא.' },
      { prompt: 'How is לִשְמַיָּא marked as determined?', answer: 'By its final aleph, the emphatic ending. Aramaic has no definite article.' },
    ],
  },
  {
    slug: 'cor-more4-daniel-5-3',
    title: 'Gold Vessels and the Haphel of אתי',
    aim: 'You will be able to read the construct chain מָאנֵי דַהֲבָא and the Haphel perfect הַיְתִיו in Daniel 5:3.',
    practices: ['Identify the two nouns of the construct chain מָאנֵי דַהֲבָא and say which is determined.', 'Parse הַיְתִיו as to stem, conjugation, and person.'],
    passage: { reference: 'Daniel 5:3', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Construct chain and Haphel perfect', body: 'The phrase מָאנֵי דַהֲבָא is a construct chain: a construct plural noun followed by a noun in the determined state. The final aleph of דַהֲבָא marks the determined state; Aramaic has no definite article. The verb הַיְתִיו is a Haphel perfect, third person masculine plural, from the root אתי, and it means they brought. The Haphel is the causative stem, so the form reports that the king had the vessels brought in. The word וְאִשְׁתִּיו is a Peal perfect third person masculine plural meaning and they drank.' },
    ],
    steps: [
      {
        title: 'The vessels of gold',
        body: 'The verse begins with a time marker and then the Haphel verb. The subject follows the verb. The construct noun מָאנֵי is bound to the determined noun דַהֲבָא, so the whole phrase means the vessels of the gold.',
        lines: [
          { form: 'בֵּאדַיִן', sound: 'be-e-dai-yin', gloss: 'then', note: 'time adverb' },
          { form: 'הַיְתִיו', sound: 'hai-ti-vu', gloss: 'they brought', note: 'Haphel perfect 3mp' },
          { form: 'מָאנֵי', sound: 'ma-nei', gloss: 'vessels of', note: 'noun construct plural' },
          { form: 'דַהֲבָא', sound: 'da-ha-va', gloss: 'the gold', note: 'noun determined' },
        ],
      },
      {
        title: 'The king and his nobles drink',
        body: 'The last clause names the drinkers. The king is the subject, and the nobles are joined to him by the conjunction. The noun רַבְרְבָנוֹהִי carries a possessive suffix, so it is in the construct state.',
        lines: [
          { form: 'וְאִשְׁתִּיו', sound: 've-ish-ti-vu', gloss: 'and they drank', note: 'Peal perfect 3mp' },
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', note: 'noun determined' },
          { form: 'וְרַבְרְבָנוֹהִי', sound: 've-rav-re-va-no-hee', gloss: 'and his nobles', note: 'noun construct with suffix' },
        ],
      },
    ],
    checks: [
      { prompt: 'In the phrase מָאנֵי דַהֲבָא, which noun is in the construct state and which is determined?', answer: 'מָאנֵי is the construct plural, and דַהֲבָא is determined by its final aleph.' },
      { prompt: 'What stem, conjugation, and person is הַיְתִיו?', answer: 'It is a Haphel perfect, third person masculine plural, meaning they brought.' },
    ],
  },
  {
    slug: 'cor-more4-daniel-5-7',
    title: 'The King Calls the Wise Men',
    aim: 'You will be able to recognise determined nouns and the loanword אַרְגְּוָנָא in Daniel 5:7.',
    practices: ['Point out the determined nouns in the verse and name the ending that marks them.', 'Read the Haphel infinitive לְהֶעָלָה and say what it depends on.'],
    passage: { reference: 'Daniel 5:7', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined state and a loanword', body: 'Several nouns in this verse end in aleph, which marks the determined state: אָשְפַיָּא, גָזְרַיָּא, כְּתָבָה, and מַלְכוּתָא. Aramaic has no definite article, so this ending alone makes a noun determined. The word אַרְגְּוָנָא is a loanword for purple, and it too carries the determined ending. The form לְהֶעָלָה is a Haphel infinitive construct with the preposition ל, meaning to bring in. The participle עָנֵה introduces the king\'s speech.' },
    ],
    steps: [
      {
        title: 'The king calls loudly',
        body: 'The verse opens with a participle and its subject. The prepositional phrase בְּחַיִל tells how the call was made. The infinitive לְהֶעָלָה depends on the verb and names the purpose.',
        lines: [
          { form: 'קָרֵא', sound: 'qa-re', gloss: 'calling', note: 'Peal participle' },
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', note: 'noun determined' },
          { form: 'לְהֶעָלָה', sound: 'le-he-a-la', gloss: 'to bring in', note: 'Haphel infinitive construct' },
        ],
      },
      {
        title: 'The reward for reading',
        body: 'The king addresses the wise men and names the reward. The nouns for the wise men and for the writing are determined. The noun פִּשְׁרֵהּ carries a possessive suffix and so is in the construct state.',
        lines: [
          { form: 'לְחַכִּימֵי', sound: 'le-kha-kee-mei', gloss: 'to the wise men of', note: 'noun construct' },
          { form: 'כְּתָבָה', sound: 'khe-ta-va', gloss: 'the writing', note: 'noun determined' },
          { form: 'וּפִשְׁרֵהּ', sound: 'u-fish-reh', gloss: 'and its interpretation', note: 'noun construct with suffix' },
          { form: 'אַרְגְּוָנָא', sound: 'ar-ge-va-na', gloss: 'the purple', note: 'loanword, determined' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which ending marks a noun as determined in this verse, and name two nouns that carry it.', answer: 'The final aleph marks the determined state; אָשְפַיָּא and מַלְכוּתָא both carry it.' },
      { prompt: 'What kind of form is לְהֶעָלָה?', answer: 'It is a Haphel infinitive construct with the preposition ל, meaning to bring in.' },
    ],
  },
  {
    slug: 'cor-more4-daniel-5-10',
    title: 'The Queen Enters the Hall',
    aim: 'You will be able to read the determined noun מַלְכְּתָא and the suffixed nouns in the queen\'s speech in Daniel 5:10.',
    practices: ['Identify the determined noun that names the queen and the ending that marks it.', 'Find the nouns with possessive suffixes in the queen\'s words.'],
    passage: { reference: 'Daniel 5:10', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Determined noun and suffixed nouns', body: 'The noun מַלְכְּתָא ends in aleph, which marks the determined state; Aramaic has no definite article. The same ending appears on מִשְׁתְּיָא, the banquet hall. The nouns רַעְיוֹנָךְ and זִיוָיךְ carry possessive suffixes, so they are in the construct state, and no emphatic ending is visible before the suffix. The verb עֲנָת is a Peal perfect third person feminine singular, and וַאֲמֶרֶת continues the same subject. The queen tells the king that his thoughts should not alarm him.' },
    ],
    steps: [
      {
        title: 'The queen comes to the banquet',
        body: 'The verse names the queen with a determined noun. A prepositional phrase places her opposite the words of the king and his nobles. The verb עֲנָת introduces her reply.',
        lines: [
          { form: 'מַלְכְּתָא', sound: 'mal-ke-ta', gloss: 'the queen', note: 'noun determined' },
          { form: 'מִשְׁתְּיָא', sound: 'mish-te-ya', gloss: 'the banquet hall', note: 'noun determined' },
          { form: 'עֲנָת', sound: 'a-nat', gloss: 'she answered', note: 'Peal perfect 3fs' },
        ],
      },
      {
        title: 'Do not let your thoughts alarm you',
        body: 'The queen addresses the king and names his thoughts and his face. Both nouns carry possessive suffixes, so both are in the construct state. The negative particle אַל stands before the verb in each clause.',
        lines: [
          { form: 'רַעְיוֹנָךְ', sound: 'ra-yo-nakh', gloss: 'your thoughts', note: 'noun construct with suffix' },
          { form: 'וְזִיוָיךְ', sound: 've-zee-vaiikh', gloss: 'and your face', note: 'noun construct with suffix' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is the noun מַלְכְּתָא marked as determined?', answer: 'By its final aleph, the emphatic ending; Aramaic has no definite article.' },
      { prompt: 'Why are רַעְיוֹנָךְ and זִיוָיךְ in the construct state?', answer: 'Because each carries a possessive suffix, and a noun with a suffix is in the construct state.' },
    ],
  },
  {
    slug: 'cor-more4-daniel-6-12',
    title: 'Two Haphel Verbs in Daniel 6',
    aim: 'You will be able to identify the Haphel perfect forms הַרְגִּשׁוּ and הַשְׁכַּחוּ and explain what the Haphel stem does to their meaning.',
    practices: ['Find the two Haphel perfect verbs in the verse and read them aloud.', 'Explain why the Haphel prefix is ה and not א.'],
    passage: { reference: 'Daniel 6:12', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'The Haphel stem', body: 'The Haphel is the causative stem of Biblical Aramaic. It adds a prefixed ה to the root and makes the subject cause the action. Both verbs here are Haphel perfect 3mp, so they end in the plural וּ. הַרְגִּשׁוּ comes from a root meaning to be in tumult, and in the Haphel it means they stirred up or assembled in a crowd. הַשְׁכַּחוּ comes from the root שׁכח, to find, and in the Haphel it means they found or came upon. The two verbs are joined by וְ and describe one action of the group.' },
    ],
    steps: [
      {
        title: 'The crowd stirs',
        body: 'The first Haphel verb has the prefixed ה that marks the stem. The final וּ marks the third person plural. The subject is the group named just before it.',
        lines: [
          { form: 'אֱדַיִן', sound: 'e-dai-yin', gloss: 'then', note: 'time adverb' },
          { form: 'גֻּבְרַיָּא', sound: 'guv-rai-ya', gloss: 'the men', note: 'determined plural' },
          { form: 'אִלֵּךְ', sound: 'il-lekh', gloss: 'those', note: 'demonstrative plural' },
          { form: 'הַרְגִּשׁוּ', sound: 'har-gi-shu', gloss: 'they stirred up', note: 'Haphel perfect 3mp' },
        ],
      },
      {
        title: 'They find him praying',
        body: 'The second Haphel verb shares the same prefix and ending. The two participles that follow describe what the men found Daniel doing.',
        lines: [
          { form: 'וְהַשְׁכַּחוּ', sound: 've-hash-ka-khu', gloss: 'and they found', note: 'Haphel perfect 3mp' },
          { form: 'בָּעֵא', sound: 'ba-e', gloss: 'seeking', note: 'Peal participle' },
          { form: 'וּמִתְחַנַּן', sound: 'u-mit-kha-nan', gloss: 'and making supplication', note: 'Hithpaal participle' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem and conjugation are הַרְגִּשוּ and וְהַשְכַּחוּ?', answer: 'Both are Haphel perfect 3mp, marked by the prefixed ה and the final וּ.' },
      { prompt: 'Which word in the verse names the subject of these verbs?', answer: 'גֻּבְרַיָּא, the determined plural for the men.' },
    ],
  },
  {
    slug: 'cor-more4-daniel-7-16',
    title: 'The Determined Participle in Daniel 7',
    aim: 'You will be able to recognise the determined participle קָאֲמַיָּא and explain how the emphatic ending works on a participle.',
    practices: ['Read קָאֲמַיָּא and name its stem and state.', 'Point out the two perfect verbs in the verse.'],
    passage: { reference: 'Daniel 7:16', href: '/word/read?book=Daniel&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Emphatic ending on a participle', body: 'Aramaic has no definite article. A noun or participle becomes determined by adding the emphatic ending א at the end. Here the Peal active participle קָאֵם, one who stands, takes the ending and appears as קָאֲמַיָּא, the one standing. The ending is visible as the final א after the plural-looking י. The verse also has a Peal imperfect, אֶבְעֵא, and a Peal perfect, וַאֲמַר, which carry the narrative forward.' },
    ],
    steps: [
      {
        title: 'Approaching one of the standing ones',
        body: 'The preposition עַל is followed by חַד, one. The determined participle then names the figure the speaker approached.',
        lines: [
          { form: 'קִרְבֵת', sound: 'qir-vet', gloss: 'I approached', note: 'Peal perfect 1cs' },
          { form: 'עַל', sound: 'al', gloss: 'to', note: 'preposition' },
          { form: 'חַד', sound: 'khad', gloss: 'one', note: 'numeral' },
          { form: 'מִן', sound: 'min', gloss: 'from', note: 'preposition' },
          { form: 'קָאֲמַיָּא', sound: 'qa-ma-ya', gloss: 'the standing ones', note: 'Peal participle determined' },
        ],
      },
      {
        title: 'Asking for the interpretation',
        body: 'The speaker asks for the meaning and is told it. The noun פְשַר is in the construct state and is linked to the following noun.',
        lines: [
          { form: 'אֶבְעֵא', sound: 'ev-e', gloss: 'I sought', note: 'Peal imperfect 1cs' },
          { form: 'וַאֲמַר', sound: 'va-a-mar', gloss: 'and he said', note: 'Peal perfect 3ms' },
          { form: 'וּפְשַׁר', sound: 'u-fshar', gloss: 'and the interpretation of', note: 'noun construct' },
          { form: 'מִלַּיָּא', sound: 'mil-lai-ya', gloss: 'the words', note: 'determined plural' },
          { form: 'יְהוֹדְעִנַּנִי', sound: 'ye-ho-de-i-nan-i', gloss: 'he made known to me', note: 'Haphel imperfect with suffix' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is קָאֲמַיָּא marked as determined?', answer: 'By the emphatic ending א at the end, since Aramaic has no definite article.' },
      { prompt: 'What state is פְשַר and how do you know?', answer: 'It is construct, because it is bound to the following noun מִלַּיָּא in a construct chain.' },
    ],
  },
  {
    slug: 'cor-more4-ezra-6-9',
    title: 'Offerings and the Peal Imperfect',
    aim: 'You will be able to read the absolute plural offering nouns ending in ין and the Peal imperfect לֶהֱוֵא.',
    practices: ['List the absolute plural nouns that end in ין.', 'Explain what לֶהֱוֵא means and how it is formed.'],
    passage: { reference: 'Ezra 6:9', href: '/word/read?book=Ezra&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Absolute plurals and the verb to be', body: 'Several nouns in this verse are absolute plurals ending in ין. The absolute state is the plain, undetermined form, in contrast to the determined state with its final א. תוֹרִין, וְדִכְרִין, וְאִמְּרִין and לַעֲלָוָן all name sacrificial animals and offerings. The verb לֶהֱוֵא is a Peal imperfect 3ms of the root הוי, to be, and here it means shall be. The noun כְּמֵאמַר is construct and is linked to כָּהֲנַיָּא by the particle דִי, so it is a genitive phrase, not a construct chain.' },
    ],
    steps: [
      {
        title: 'What is needed for the offerings',
        body: 'The opening asks what is required. The list that follows gives the animals and the produce by their absolute plural forms.',
        lines: [
          { form: 'וּמָה', sound: 'u-ma', gloss: 'and what', note: 'interrogative' },
          { form: 'חַשְׁחָן', sound: 'khash-khan', gloss: 'is needed', note: 'Peal participle' },
          { form: 'וּבְנֵי', sound: 'uv-ne', gloss: 'and the young of', note: 'noun construct' },
          { form: 'תוֹרִין', sound: 'to-rin', gloss: 'bulls', note: 'noun absolute plural' },
          { form: 'וְדִכְרִין', sound: 've-dikh-rin', gloss: 'and rams', note: 'noun absolute plural' },
          { form: 'וְאִמְּרִין', sound: 've-im-me-rin', gloss: 'and lambs', note: 'noun absolute plural' },
        ],
      },
      {
        title: 'Given day by day',
        body: 'The verb לֶהֱוֵא introduces what is to be given. The phrase יוֹם בְּיוֹם states that it happens daily.',
        lines: [
          { form: 'לַעֲלָוָן', sound: 'la-a-la-van', gloss: 'for burnt offerings', note: 'noun absolute plural' },
          { form: 'כְּמֵאמַר', sound: 'ke-me-mar', gloss: 'according to the command of', note: 'noun construct' },
          { form: 'כָּהֲנַיָּא', sound: 'ka-ha-nai-ya', gloss: 'the priests', note: 'determined plural' },
          { form: 'לֶהֱוֵא', sound: 'le-he-ve', gloss: 'it shall be', note: 'Peal imperfect 3ms' },
          { form: 'מִתְיְהֵב', sound: 'mit-ye-hev', gloss: 'given', note: 'Ithpeel participle' },
          { form: 'יוֹם', sound: 'yom', gloss: 'day', note: 'noun' },
          { form: 'בְּיוֹם', sound: 'be-yom', gloss: 'by day', note: 'noun with preposition' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which nouns in the verse are absolute plurals ending in ין?', answer: 'תוֹרִין, וְדִכְרִין, וְאִמְּרִין and לַעֲלָוָן.' },
      { prompt: 'What stem and conjugation is לֶהֱוֵא, and what does it mean here?', answer: 'It is a Peal imperfect 3ms of the root הוי, meaning it shall be.' },
    ],
  },
]
