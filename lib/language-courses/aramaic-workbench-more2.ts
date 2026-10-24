import type { CourseLesson } from './types'

export const aramaicWorkbenchMore2Lessons: CourseLesson[] = [
  {
    slug: 'wb-more2-daniel-3-9',
    title: 'O King, Live Forever',
    aim: 'You will be able to read the opening address of Daniel 3:9 and say what the speakers ask for.',
    practices: ['Read the participle that introduces the speech', 'Identify the absolute noun in the address'],
    passage: { reference: 'Daniel 3:9', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The address to the king', body: 'The verse opens with a Peal participle, וְאָמְרִין, which introduces the speech. The address names the king twice, and the second מַלְכָּא is followed by the phrase לְעָלְמִין. The noun עָלְמִין is absolute, so it is indefinite in form. The final word, חֱיִי, is the request itself. The speakers ask that the king live forever.' },
    ],
    steps: [
      {
        title: 'They answered and said',
        body: 'The line introduces the speakers and their speech. The participle וְאָמְרִין is active and carries the saying forward. Then the king is addressed.',
        lines: [
          { form: 'עֲנוֹ וְאָמְרִין', sound: 'a-no ve-am-reen', gloss: 'they answered and said', note: 'Peal perfect plus participle' },
          { form: 'מַלְכָּא מַלְכָּא', sound: 'mal-ka mal-ka', gloss: 'O king, king', note: 'determined, repeated in address' },
        ],
      },
      {
        title: 'Live forever',
        body: 'The address continues with the phrase of time. The noun עָלְמִין is absolute. The request follows in the final word.',
        lines: [
          { form: 'לְעָלְמִין', sound: 'le-al-meen', gloss: 'forever', note: 'absolute' },
          { form: 'חֱיִי', sound: 'khe-yee', gloss: 'live', note: 'the request' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is the noun עָלְמִין in?', answer: 'It is absolute, with no emphatic ending.' },
      { prompt: 'What do the speakers ask for in this verse?', answer: 'They ask that the king live forever, with the word חֱיִי.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-3-31',
    title: 'A Royal Greeting to All Peoples',
    aim: 'Read the royal greeting of Daniel 3:31 and identify the three groups addressed and the wish spoken over them.',
    practices: ['Name the three groups the greeting addresses.', 'Find the wish that closes the verse.'],
    passage: { reference: 'Daniel 3:31 (MT; English 4:1)', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Construct and determined nouns in a greeting', body: 'The verse opens with the determined noun מַלְכָּא, the subject of the greeting. It is followed by the construct noun לְכָל, which governs the three groups named next. Two of those groups carry the emphatic ending: עַמְמַיָּא and אֻמַיָּא are determined, and וְלִשָּנַיָּא is determined as well. The relative particle דִּי introduces a clause describing the peoples, and the verse ends with the wish שְלָמְכוֹן יִשְגֵּא.' },
    ],
    steps: [
      {
        title: 'The king and the peoples addressed',
        body: 'The greeting begins with the determined noun for king. The construct לְכָל then takes the three groups as its genitive. Each group name is plural, and each carries the emphatic ending.',
        lines: [
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', note: 'determined state, subject of the greeting' },
          { form: 'לְכָל', sound: 'le-khol', gloss: 'to all', note: 'construct noun governing the groups that follow' },
          { form: 'עַמְמַיָּא', sound: 'am-mai-ya', gloss: 'the peoples', note: 'determined plural' },
          { form: 'אֻמַיָּא וְלִשָּׁנַיָּא', sound: 'u-mai-ya ve-li-sha-nai-ya', gloss: 'the nations and the languages', note: 'both determined plurals' },
        ],
      },
      {
        title: 'The relative clause and the wish',
        body: 'The particle דִּי links the addressed groups to the extent of the greeting. The construct phrase בְּכָל אַרְעָא names that extent, and the verse then speaks the wish over the addressees.',
        lines: [
          { form: 'דִּי', sound: 'dee', gloss: 'who, which', note: 'relative particle' },
          { form: 'בְּכָל אַרְעָא', sound: 'be-khol ar-a', gloss: 'in all the earth', note: 'construct בְּכָל with determined אַרְעָא' },
          { form: 'שְׁלָמְכוֹן יִשְׂגֵּא', sound: 'she-la-me-khon yish-ge', gloss: 'your peace be multiplied', note: 'the closing wish of the greeting' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which three groups does the greeting address?', answer: 'עַמְמַיָּא, אֻמַיָּא, and וְלִשָּנַיָּא.' },
      { prompt: 'What is the wish spoken at the end of the verse?', answer: 'שְלָמְכוֹן יִשְגֵּא, your peace be multiplied.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-3-32',
    title: 'Signs and Wonders Worked With Me',
    aim: 'Read the report of signs and wonders in Daniel 3:32 and say who worked them and why the report is given.',
    practices: ['Identify the two things reported.', 'Say who performed them.'],
    passage: { reference: 'Daniel 3:32 (MT; English 4:2)', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'A determined pair and a Haphel infinitive', body: 'The verse names two things, אָתַיָּא and וְתִמְהַיָּא, and the second carries the emphatic ending. The particle דִּי introduces a relative clause whose verb is עֲבַד, a Peal perfect. The speaker says the work was done עִמִּי, with me. The verse closes with the Haphel infinitive construct לְהַחֲוָיָה, which states the purpose of the report.' },
    ],
    steps: [
      {
        title: 'The signs and wonders',
        body: 'The report opens with two nouns for the mighty acts. The second is determined. The relative clause that follows tells who did the work.',
        lines: [
          { form: 'אָתַיָּא וְתִמְהַיָּא', sound: 'a-tai-ya ve-tim-hai-ya', gloss: 'the signs and the wonders', note: 'וְתִמְהַיָּא is determined' },
          { form: 'דִּי עֲבַד עִמִּי', sound: 'dee a-vad i-mi', gloss: 'which he worked with me', note: 'relative clause; עֲבַד is Peal perfect' },
        ],
      },
      {
        title: 'The purpose of the report',
        body: 'The speaker says the matter seemed good before him. The last word is a Haphel infinitive construct and names the purpose: to make the matter known.',
        lines: [
          { form: 'שְׁפַר קָדָמַי', sound: 'she-far qa-da-mai', gloss: 'it seemed good before me' },
          { form: 'לְהַחֲוָיָה', sound: 'le-ha-kha-vai-ya', gloss: 'to make known', note: 'Haphel infinitive construct' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who worked the signs and wonders, according to the relative clause?', answer: 'The clause דִּי עֲבַד עִמִּי says he worked them with me.' },
      { prompt: 'What is the Haphel infinitive construct לְהַחֲוָיָה doing in the verse?', answer: 'It states the purpose of the report: to make the matter known.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-3-33',
    title: 'How Great Are His Signs',
    aim: 'Read the doxology of Daniel 3:33 and say what it claims about the king\'s kingdom and dominion.',
    practices: ['Find the two exclamations introduced by כְּמָה.', 'State what the verse says about the kingdom.'],
    passage: { reference: 'Daniel 3:33 (MT; English 4:3)', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Exclamations and an everlasting kingdom', body: 'The verse is a doxology built on two exclamations, each introduced by כְּמָה. The first pairs אָתוֹהִי with רַבְרְבִין, and the second pairs וְתִמְהוֹהִי with תַקִּיפִין. Both nouns carry the third person masculine singular suffix and are construct. The second half says מַלְכוּתֵהּ מַלְכוּת עָלַם, his kingdom is an everlasting kingdom, and וְשָׁלְטָנֵהּ עִם דָּר וְדָר, his dominion is with generation and generation.' },
    ],
    steps: [
      {
        title: 'The first exclamation',
        body: 'The doxology opens with the signs and asks how great they are. The wonders carry the same suffix and are construct; the adjective תַקִּיפִין agrees with them.',
        lines: [
          { form: 'אָתוֹהִי כְּמָה רַבְרְבִין', sound: 'a-to-hee ke-ma rav-re-vin', gloss: 'how great are his signs' },
          { form: 'וְתִמְהוֹהִי כְּמָה תַקִּיפִין', sound: 've-tim-ho-hee ke-ma ta-qi-fin', gloss: 'and how mighty are his wonders', note: 'construct with the third person masculine singular suffix' },
        ],
      },
      {
        title: 'The kingdom and the dominion',
        body: 'The second exclamation turns to the kingdom. The verse calls it an everlasting kingdom. The dominion carries the suffix, and עִם introduces the phrase for generation after generation.',
        lines: [
          { form: 'מַלְכוּתֵהּ מַלְכוּת עָלַם', sound: 'mal-khu-teh mal-khut a-lam', gloss: 'his kingdom is an everlasting kingdom', note: 'the second מַלְכוּת is construct before עָלַם' },
          { form: 'וְשָׁלְטָנֵהּ עִם דָּר וְדָר', sound: 've-shol-ta-neh im dar ve-dar', gloss: 'and his dominion is with generation and generation', note: 'וְשָׁלְטָנֵהּ is construct with the suffix; דָּר is absolute' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two exclamations does the verse make with כְּמָה?', answer: 'It asks how great the signs are and how mighty the wonders are.' },
      { prompt: 'What does the verse say about the kingdom?', answer: 'מַלְכוּתֵהּ מַלְכוּת עָלַם, his kingdom is an everlasting kingdom.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-4-2',
    title: 'The Dream That Troubled the King',
    aim: 'Read the dream report in Daniel 4:2 and say what the dream did to the king.',
    practices: ['Identify the two verbs that end in the 3ms suffix and say who is their object.', 'Distinguish the construct noun from the absolute noun in this verse.'],
    passage: { reference: 'Daniel 4:2', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Two Verbs With a Suffix', body: 'The verse opens with the object of the report, the dream, and then gives two verbs that describe its effect on the king. Both verbs are Pael imperfect forms with the 3ms object suffix, so the king is the one acted upon. The noun עַל מִשְכְּבִי is a prepositional phrase, and the noun after it carries a 1ms suffix. The last phrase is a construct chain, a construct noun followed by a noun with a suffix. Daniel 4:2 is ESV Daniel 4:5.' },
    ],
    steps: [
      {
        title: 'The Dream and Its Effect',
        body: 'The first word names what the king received. The second word is a Peal perfect 1cs, so the king speaks in the first person. The Pael imperfect that follows takes the 3ms object suffix, and the king is its object.',
        lines: [
          { form: 'חֵלֶם', sound: 'khe-lem', gloss: 'a dream', note: 'noun, absolute state' },
          { form: 'חֲזֵית', sound: 'kha-zeet', gloss: 'I saw', note: 'Peal perfect 1cs' },
          { form: 'וִידַחֲלִנַּנִי', sound: 'vee-da-kha-lin-na-nee', gloss: 'and it terrified me', note: 'Pael imperfect 3ms with 1cs suffix' },
        ],
      },
      {
        title: 'Thoughts on the Bed',
        body: 'The next noun is absolute, and the preposition עַל introduces the place where the thoughts came. The final phrase is a construct chain: the visions belong to the head. The last verb repeats the pattern of the first, a Pael imperfect with the 1cs suffix.',
        lines: [
          { form: 'וְהַרְהֹרִין', sound: 've-har-ho-reen', gloss: 'and thoughts', note: 'noun, absolute state' },
          { form: 'עַל מִשְׁכְּבִי', sound: 'al mish-ke-vee', gloss: 'on my bed', note: 'noun with 1cs suffix after a preposition' },
          { form: 'וְחֶזְוֵי רֵאשִׁי', sound: 've-khez-vay ree-shee', gloss: 'and the visions of my head', note: 'construct chain' },
          { form: 'יְבַהֲלֻנַּנִי', sound: 'ye-va-ha-lun-na-nee', gloss: 'they alarmed me', note: 'Pael imperfect 3mp with 1cs suffix' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the two Pael imperfect forms with the suffix say about the king?', answer: 'The dream and the visions are the subject, and the king is the object: they terrified and alarmed him.' },
      { prompt: 'Which phrase in this verse is a construct chain?', answer: 'וְחֶזְוֵי רֵאשִי, the visions of my head, a construct noun followed by a noun with a suffix.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-4-7',
    title: 'A Tree in the Middle of the Earth',
    aim: 'Read the opening of the vision in Daniel 4:7 and say what the king saw.',
    practices: ['Find the verb that introduces the object of the vision.', 'Identify the construct nouns in the verse.'],
    passage: { reference: 'Daniel 4:7', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The Vision Formula', body: 'The verse begins with the same construct phrase that appeared in the previous report, the visions of my head. The verb חָזֵה הֲוֵית is a Peal active participle with the Peal perfect of the verb to be, a periphrastic construction meaning I was seeing. The particle וַאֲלוּ points to what appeared. The last two words describe the tree: it stood in the middle of the earth, and its height was great. Daniel 4:7 is ESV Daniel 4:10.' },
    ],
    steps: [
      {
        title: 'I Was Seeing',
        body: 'The construct phrase names the visions, and the prepositional phrase gives the place. The participle and the verb of being together carry the ongoing sense. The particle that follows draws attention to the object.',
        lines: [
          { form: 'וְחֶזְוֵי רֵאשִׁי', sound: 've-khez-vay ree-shee', gloss: 'and the visions of my head', note: 'construct chain' },
          { form: 'עַל מִשְׁכְּבִי', sound: 'al mish-ke-vee', gloss: 'on my bed', note: 'noun with 1cs suffix' },
          { form: 'חָזֵה הֲוֵית', sound: 'kha-ze ha-veet', gloss: 'I was seeing', note: 'Peal active participle with Peal perfect of the verb to be' },
        ],
      },
      {
        title: 'The Tree',
        body: 'The particle introduces the tree, and the prepositional phrase places it in the middle of the earth. The last phrase is a construct noun with a 3ms suffix followed by an adjective. The suffix on the noun refers to the tree.',
        lines: [
          { form: 'וַאֲלוּ', sound: 'va-a-lu', gloss: 'and behold', note: 'presentative particle' },
          { form: 'אִילָן', sound: 'ee-lan', gloss: 'a tree', note: 'noun, absolute state' },
          { form: 'בְּגוֹא אַרְעָא', sound: 'be-go ar-a', gloss: 'in the middle of the earth', note: 'construct noun with determined noun' },
          { form: 'וְרוּמֵהּ שַׂגִּיא', sound: 've-ru-meh sha-gee', gloss: 'and its height was great', note: 'construct noun with 3ms suffix and adjective' },
        ],
      },
    ],
    checks: [
      { prompt: 'What construction is חָזֵה הֲוֵית, and what does it mean?', answer: 'It is a Peal active participle with the Peal perfect of the verb to be, meaning I was seeing.' },
      { prompt: 'Where did the tree stand, and what is said of its height?', answer: 'It stood in the middle of the earth, and its height was great.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-4-8',
    title: 'The Tree Grew and Reached Heaven',
    aim: 'Read the growth of the tree in Daniel 4:8 and say how far it reached.',
    practices: ['Identify the two verbs that describe the tree.', 'Find the determined noun and the construct nouns in the verse.'],
    passage: { reference: 'Daniel 4:8', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Growth and Reach', body: 'The verse describes the tree with two verbs. The first is a Peal perfect 3ms, and the second is a Peal perfect 3ms as well, so both report completed action. The noun that follows carries a 3ms suffix and is joined to an adjective. The next clause has a determined noun, the heavens, marked by the final aleph. The next phrase is a construct noun with a suffix, and לְסוֹף כָּל אַרְעָא is a construct chain giving the extent. Daniel 4:8 is ESV Daniel 4:11.' },
    ],
    steps: [
      {
        title: 'The Tree Grew',
        body: 'The subject is named first, then two Peal perfect verbs report what happened to it. The second verb is joined by waw to the first. The noun with the suffix refers back to the tree.',
        lines: [
          { form: 'רְבָה', sound: 're-va', gloss: 'it grew', note: 'Peal perfect 3ms' },
          { form: 'אִילָנָא', sound: 'ee-la-na', gloss: 'the tree', note: 'noun, determined state' },
          { form: 'וּתְקִף', sound: 'u-te-qif', gloss: 'and it became strong', note: 'Peal perfect 3ms' },
          { form: 'וְרוּמֵהּ', sound: 've-ru-meh', gloss: 'and its height', note: 'construct noun with 3ms suffix' },
        ],
      },
      {
        title: 'To the End of the Earth',
        body: 'The verb יִמְטֵא reports how far the height reached. Its goal is the determined noun for the heavens. The phrase לְסוֹף כָּל אַרְעָא is a construct chain with a second construct noun inside it, and it gives the extent of the sight.',
        lines: [
          { form: 'יִמְטֵא לִשְׁמַיָּא', sound: 'yim-te le-she-mai-ya', gloss: 'it reached to the heavens', note: 'Peal imperfect 3ms with determined noun' },
          { form: 'וַחֲזוֹתֵהּ', sound: 'va-kha-zo-teh', gloss: 'and its sight', note: 'construct noun with 3ms suffix' },
          { form: 'לְסוֹף כָּל אַרְעָא', sound: 'le-sof kal ar-a', gloss: 'to the end of all the earth', note: 'construct chain' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the two Peal perfect verbs say about the tree?', answer: 'The tree grew and became strong.' },
      { prompt: 'How far did the tree reach, and which noun is determined?', answer: 'Its height reached to the heavens, and its sight to the end of all the earth; the determined noun is לִשְמַיָּא, the heavens.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-4-12',
    title: 'The Stump Left in the Earth',
    aim: 'Read the clause about the stump and the bonds and say what was left and what it was bound with.',
    practices: ['Identify the noun in the determined state that names the ground', 'Name the two metals in the bonds'],
    passage: { reference: 'Daniel 4:12', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Determined nouns and the construct', body: 'The determined state is marked by the final aleph, as in בְּאַרְעָא and בְּדִתְאָא. Aramaic has no definite article, so this ending does the work of the Hebrew article. The word בַּעֲשַב is in the construct state and is joined to the following noun, so the two form a construct chain. The infinitive-like noun עִקַּר is the subject of the clause, and שָרְשוֹהִי carries a possessive suffix, so it is construct. Daniel 4:12 is ESV Daniel 4:15.' },
    ],
    steps: [
      {
        title: 'What was left',
        body: 'The verse opens with a contrast. The tree was cut down, but a stump was left in the ground. The noun for the ground carries the emphatic ending.',
        lines: [
          { form: 'בְּרַם', sound: 'be-ram', gloss: 'but', note: 'conjunction' },
          { form: 'עִקַּר', sound: 'ik-kar', gloss: 'stump', note: 'noun' },
          { form: 'שָׁרְשׁוֹהִי', sound: 'shor-sho-hee', gloss: 'its roots', note: 'noun construct with possessive suffix' },
          { form: 'בְּאַרְעָא', sound: 'be-ar-a', gloss: 'in the earth', note: 'noun determined' },
        ],
      },
      {
        title: 'The bonds and the grass',
        body: 'The stump is left bound with iron and bronze. The bond is described with a genitive phrase using דִּי. The last words name the grass of the earth, a construct chain.',
        lines: [
          { form: 'שְׁבֻקוּ', sound: 'she-vu-qu', gloss: 'leave it', note: 'Peal imperative' },
          { form: 'וּבֶאֱסוּר דִּי פַרְזֶל וּנְחָשׁ', sound: 'u-ve-e-sur dee far-zel u-ne-khash', gloss: 'and in a bond of iron and bronze', note: 'genitive phrase with דִּי' },
          { form: 'בְּדִתְאָא', sound: 'be-dit-a', gloss: 'in the grass', note: 'noun determined' },
          { form: 'בַּעֲשַׂב אַרְעָא', sound: 'ba-a-shav ar-a', gloss: 'with the grass of the earth', note: 'construct chain' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word names the ground in the determined state?', answer: 'בְּאַרְעָא, with the emphatic ending.' },
      { prompt: 'What two metals make up the bond?', answer: 'פַּרְזֶל and נְחָשׁ, iron and bronze.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-4-21',
    title: 'The Decree of the Most High',
    aim: 'Read the interpretation clause and say whose decree has come upon the king.',
    practices: ['Find the noun in the construct state joined to the next word', 'Identify the relative particle that links the decree to its source'],
    passage: { reference: 'Daniel 4:21', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Construct noun with a following subject', body: 'The word וּגְזֵרַת is a noun in the construct state. It is joined directly to the next word, so the two form a construct chain meaning the decree of the Most High. The particle דִּי then introduces a relative clause that describes the decree. The verb מְטָת is a Peal perfect, third person feminine singular, agreeing with the feminine noun גְזֵרַת. Daniel 4:21 is ESV Daniel 4:24.' },
    ],
    steps: [
      {
        title: 'The interpretation and the decree',
        body: 'The verse names the interpretation and then the decree. The decree is in construct, bound to the title that follows it.',
        lines: [
          { form: 'דְּנָה', sound: 'de-na', gloss: 'this', note: 'demonstrative' },
          { form: 'פִשְׁרָא', sound: 'fish-ra', gloss: 'the interpretation', note: 'noun determined' },
          { form: 'וּגְזֵרַת עִלָּיָא', sound: 'u-ge-ze-rat il-la-ya', gloss: 'and the decree of the Most High', note: 'construct chain' },
        ],
      },
      {
        title: 'The decree that came',
        body: 'The relative particle דִּי links the decree to the clause about it. The verb is a Peal perfect and agrees with the feminine noun.',
        lines: [
          { form: 'הִיא', sound: 'hee', gloss: 'it', note: 'independent pronoun' },
          { form: 'דִּי מְטָת', sound: 'dee me-tat', gloss: 'that has come', note: 'relative particle with Peal perfect' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is in the construct state in this verse?', answer: 'וּגְזֵרַת, joined directly to עִלָּיָא.' },
      { prompt: 'Whose decree is it, and upon whom has it come?', answer: 'The decree of the Most High, and it has come upon the king.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-4-23',
    title: 'The Stump and the Kingdom',
    aim: 'Read the sentence about leaving the stump and say what the king must come to know.',
    practices: ['Identify the Peal infinitive construct after the preposition', 'Find the noun in the construct state that names the tree'],
    passage: { reference: 'Daniel 4:23', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Infinitive construct and the relative clause', body: 'The form לְמִשְבַּק is a Peal infinitive construct with the preposition ל, meaning to leave. It is active, not passive. The noun עִקַּר is followed by שָרְשוֹהִי, which carries a possessive suffix and is therefore construct. The particle דִּי introduces the relative clause about the tree, and again later after מִן and after תִנְדַּע. Daniel 4:23 is ESV Daniel 4:26.' },
    ],
    steps: [
      {
        title: 'What was said about the stump',
        body: 'The verse reports what was commanded. The infinitive construct follows the preposition and names the action of leaving. The stump is then identified as belonging to the tree.',
        lines: [
          { form: 'וְדִי אֲמַרוּ', sound: 've-dee a-ma-ru', gloss: 'and that they said', note: 'relative particle with Peal perfect' },
          { form: 'לְמִשְׁבַּק', sound: 'le-mish-baq', gloss: 'to leave', note: 'Peal infinitive construct' },
          { form: 'עִקַּר שָׁרְשׁוֹהִי דִּי אִילָנָא', sound: 'ik-kar shor-sho-hee dee ee-la-na', gloss: 'the stump of its roots of the tree', note: 'construct with suffix, then genitive phrase with דִּי' },
        ],
      },
      {
        title: 'What the king must know',
        body: 'The verse turns to the king\'s kingdom and to what he must learn. The verb after דִּי is a Peal imperfect, and the last words name the ruler.',
        lines: [
          { form: 'מַלְכוּתָךְ לָךְ קַיָּמָה', sound: 'mal-khu-takh lakh qai-ya-ma', gloss: 'your kingdom is enduring for you', note: 'noun with suffix, then לָךְ, then the adjective' },
          { form: 'מִן דִּי תִנְדַּע', sound: 'min dee tin-da', gloss: 'until you know', note: 'preposition with relative particle and Peal imperfect' },
          { form: 'דִּי שַׁלִּטִן שְׁמַיָּא', sound: 'dee shal-li-tin she-mai-ya', gloss: 'that the heavens rule', note: 'relative particle with adjective absolute plural' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of form is לְמִשְבַּק?', answer: 'A Peal infinitive construct with the preposition ל, meaning to leave.' },
      { prompt: 'What must the king come to know?', answer: 'דִּי שַלִּטִן שְמַיָּא, that the heavens rule.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-5-3',
    title: 'The Vessels Brought to the Feast',
    aim: 'Read Daniel 5:3 and identify who drank from the gold vessels taken from the temple.',
    practices: ['Find the Peal perfect that reports the drinking', 'Identify the two nouns with possessive suffixes'],
    passage: { reference: 'Daniel 5:3', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'A Perfect Verb and Suffixed Nouns', body: 'The verb וְאִשְתִּיו is a Peal perfect 3mp, so it reports a completed act: they drank. Its subject is the list that follows, the king with his nobles, his wives, and his concubines. The nouns שֵגְלָתֵהּ and וּלְחֵנָתֵהּ are in the construct state because each carries a possessive suffix. A noun with a suffix is construct, not determined, and no emphatic ending appears before the suffix. The relative דִּי links the vessels to the temple from which they came; that is a genitive phrase, not a construct chain.' },
    ],
    steps: [
      {
        title: 'The vessels and their source',
        body: 'The sentence opens with a time marker and a passive-looking report of bringing. The vessels are identified by the gold they are made of and by the temple they came from.',
        lines: [
          { form: 'בֵּאדַיִן', sound: 'be-da-yin', gloss: 'then', note: 'time adverb' },
          { form: 'הַיְתִיו', sound: 'hai-ti-vu', gloss: 'they brought', note: 'Haphel perfect 3mp' },
          { form: 'מָאנֵי', sound: 'ma-nei', gloss: 'vessels of', note: 'noun construct' },
          { form: 'דַהֲבָא', sound: 'da-ha-va', gloss: 'the gold', note: 'noun determined' },
        ],
      },
      {
        title: 'Who drank',
        body: 'The verb of drinking is a Peal perfect. Its subjects are the king and the groups named with him, each noun carrying a possessive suffix.',
        lines: [
          { form: 'וְאִשְׁתִּיו', sound: 've-ish-teev', gloss: 'and they drank', note: 'Peal perfect 3mp' },
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', note: 'noun determined' },
          { form: 'וְרַבְרְבָנוֹהִי', sound: 've-rav-re-va-no-hee', gloss: 'and his nobles', note: 'noun construct with suffix' },
          { form: 'שֵׁגְלָתֵהּ', sound: 'sheg-la-teh', gloss: 'his wives', note: 'noun construct with suffix' },
          { form: 'וּלְחֵנָתֵהּ', sound: 'ul-khe-na-teh', gloss: 'and his concubines', note: 'noun construct with suffix' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and stem is וְאִשְתִּיו, and who performs it?', answer: 'It is a Peal perfect 3mp, and the subjects are מַלְכָּא with וְרַבְרְבָנוֹהִי, שֵגְלָתֵהּ, and וּלְחֵנָתֵהּ.' },
      { prompt: 'Why are שֵגְלָתֵהּ and וּלְחֵנָתֵהּ in the construct state?', answer: 'Because each carries a possessive suffix; a noun with a suffix is construct, not determined.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-5-7',
    title: 'The King\'s Offer of Reward',
    aim: 'Read Daniel 5:7 and state the three rewards promised to the man who reads the writing.',
    practices: ['Find the Haphel infinitive of bringing up', 'List the three rewards in the verse'],
    passage: { reference: 'Daniel 5:7', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'An Infinitive and a Threefold Reward', body: 'The king calls out and gives an order. The purpose is expressed with the Haphel infinitive construct לְהֶעָלָה, the causative stem meaning to bring up. The wise men are named with a construct noun followed by a דִּי clause, which is a genitive phrase rather than a construct chain. The reward is stated with a determined noun for the purple garment, a determined noun for the gold chain, and an absolute adjective תַלְתִּי for the third rank. The verb יִשְׁלַט closes the verse and governs the kingdom.' },
    ],
    steps: [
      {
        title: 'The summons and the task',
        body: 'The king calls the experts in. The infinitive states the purpose of the summons, and the relative clause defines which men are meant.',
        lines: [
          { form: 'קָרֵא', sound: 'qa-re', gloss: 'calling out', note: 'Peal participle' },
          { form: 'לְהֶעָלָה', sound: 'le-he-a-la', gloss: 'to bring up', note: 'Haphel infinitive construct' },
          { form: 'לְחַכִּימֵי', sound: 'le-kha-khee-mei', gloss: 'to the wise men of', note: 'noun construct' },
        ],
      },
      {
        title: 'The rewards promised',
        body: 'Three rewards are named. Two are determined nouns, and the rank is an absolute adjective. The last verb says what the rewarded man will do.',
        lines: [
          { form: 'אַרְגְּוָנָא', sound: 'ar-ge-va-na', gloss: 'the purple garment', note: 'noun determined' },
          { form: 'וְהַמּוֹנְכָא', sound: 've-ho-mne-kha', gloss: 'and the gold chain', note: 'noun determined' },
          { form: 'וְתַלְתִּי', sound: 've-tal-tee', gloss: 'and third', note: 'adjective absolute' },
          { form: 'בְמַלְכוּתָא', sound: 've-mal-khu-ta', gloss: 'in the kingdom', note: 'noun determined' },
          { form: 'יִשְׁלַט', sound: 'yish-lat', gloss: 'he will rule', note: 'Peal imperfect 3ms' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem and form is לְהֶעָלָה, and what does it express here?', answer: 'It is a Haphel infinitive construct meaning to bring up, and it states the purpose of the king\'s summons.' },
      { prompt: 'What three rewards does the king promise?', answer: 'אַרְגְּוָנָא, וְהַמּוֹנְכָא, and the rank of וְתַלְתִּי in בְמַלְכוּתָא.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-5-10',
    title: 'The Queen Enters the Hall',
    aim: 'Read Daniel 5:10 and state what the queen tells the king not to do.',
    practices: ['Find the two prohibitions with אַל', 'Identify the perfect verb that introduces her speech'],
    passage: { reference: 'Daniel 5:10', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Two Prohibitions with אַל', body: 'The queen enters the banquet hall in response to the king\'s words. Her speech is introduced by the Peal perfect וַאֲמֶרֶת, a completed act of speaking. She addresses the king with a wish for long life, then gives two prohibitions, each with אַל and an imperfect verb. The first prohibition concerns his thoughts, a noun in the construct state because it carries a possessive suffix. The second prohibition concerns his appearance, also a suffixed construct noun.' },
    ],
    steps: [
      {
        title: 'The queen speaks',
        body: 'The queen comes into the hall and answers. The verb of speaking is a Peal perfect, and she begins with a wish for the king\'s life.',
        lines: [
          { form: 'מַלְכְּתָא', sound: 'mal-ke-ta', gloss: 'the queen', note: 'noun determined' },
          { form: 'עֲנָת', sound: 'a-nat', gloss: 'she answered', note: 'Peal perfect 3fs' },
          { form: 'וַאֲמֶרֶת', sound: 'va-a-me-ret', gloss: 'and she said', note: 'Peal perfect 3fs' },
          { form: 'לְעָלְמִין', sound: 'le-al-meen', gloss: 'forever', note: 'noun absolute' },
        ],
      },
      {
        title: 'What she forbids',
        body: 'Two prohibitions follow, each with אַל and an imperfect. The nouns that name what must not be disturbed are construct nouns with possessive suffixes.',
        lines: [
          { form: 'אַל', sound: 'al', gloss: 'do not', note: 'negative particle with imperfect' },
          { form: 'יְבַהֲלוּךְ', sound: 'ye-va-ha-lukh', gloss: 'let them terrify you', note: 'Peal imperfect with suffix' },
          { form: 'רַעְיוֹנָךְ', sound: 'ra-yo-nakh', gloss: 'your thoughts', note: 'noun construct with suffix' },
          { form: 'וְזִיוָיךְ', sound: 've-zee-va-yikh', gloss: 'and your appearance', note: 'noun construct with suffix' },
          { form: 'יִשְׁתַּנּוֹ', sound: 'yish-ta-no', gloss: 'let it change', note: 'Ithpeel imperfect 3ms' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two things does the queen tell the king not to let happen?', answer: 'She says אַל יְבַהֲלוּךְ רַעְיוֹנָךְ and אַל יִשְתַּנּוֹ וְזִיוָיךְ.' },
      { prompt: 'What form is וַאֲמֶרֶת, and why is רַעְיוֹנָךְ construct?', answer: 'וַאֲמֶרֶת is a Peal perfect 3fs; רַעְיוֹנָךְ is construct because it carries a possessive suffix.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-5-15',
    title: 'The Wise Men Cannot Read',
    aim: 'Read the report of the failed wise men and say what they could not do.',
    practices: ['Identify the two Haphel infinitives and their function', 'Explain why the wise men fail'],
    passage: { reference: 'Daniel 5:15', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Two Haphel Infinitives', body: 'The verse reports that the wise men were brought in to read the writing and to make its meaning known. The first Haphel infinitive construct, לְהוֹדָעֻתַנִי, states the purpose and carries a pronominal suffix, so the king is the object of the making-known. The second, לְהַחֲוָיָה, stands without a suffix and names what the wise men could not do. The final clause states the failure: the wise men are not able to declare the meaning of the matter.' },
    ],
    steps: [
      {
        title: 'The purpose clauses',
        body: 'The king brought the wise men in with two purposes in view. Each purpose is expressed by a Haphel infinitive construct with prefixed lamed. The first infinitive carries a suffix that names the person who is to receive the explanation.',
        lines: [
          { form: 'לְהוֹדָעֻתַנִי', sound: 'le-ho-da-u-ta-nee', gloss: 'to make known to me', note: 'Haphel infinitive construct with first person suffix' },
          { form: 'וּפִשְׁרֵהּ', sound: 'u-fish-reh', gloss: 'and its meaning', note: 'noun construct with third person suffix' },
          { form: 'לְהַחֲוָיָה', sound: 'le-ha-kha-va-ya', gloss: 'to declare', note: 'Haphel infinitive construct' },
        ],
      },
      {
        title: 'The failure',
        body: 'The last clause gives the result. The wise men are not able to declare the meaning. The negative particle stands before the active participle.',
        lines: [
          { form: 'וְלָא כָהֲלִין', sound: 've-la kha-ha-leen', gloss: 'and they are not able', note: 'negative with Peal active participle' },
          { form: 'פְּשַׁר מִלְּתָא', sound: 'pe-shar mil-ta', gloss: 'the meaning of the matter', note: 'construct chain' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two things were the wise men brought in to do?', answer: 'To read the writing and to make its meaning known, expressed by לְהוֹדָעֻתַנִי and לְהַחֲוָיָה.' },
      { prompt: 'What does the verse say the wise men could not do?', answer: 'They were not able to declare the meaning of the matter: וְלָא כָהֲלִין פְּשַר מִלְּתָא לְהַחֲוָיָה.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-5-16',
    title: 'The King\'s Promise to Daniel',
    aim: 'Read the king\'s address to Daniel and say what he promises.',
    practices: ['Identify the Peal infinitives in the king\'s speech', 'List the rewards the king promises'],
    passage: { reference: 'Daniel 5:16', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Infinitives and Promises', body: 'The king first repeats what he has heard about Daniel: that he can interpret meanings and solve knots. Three Peal infinitive construct forms state these abilities: לְמִפְשַר, לְמִשְרֵא, and לְמִקְרֵא. The king then makes a conditional offer introduced by הֵן. If Daniel can read the writing and make its meaning known, three rewards follow. The rewards are named with a determined noun, a genitive phrase with דִּי, and a determined noun in a prepositional phrase.' },
    ],
    steps: [
      {
        title: 'What the king has heard',
        body: 'The king addresses Daniel directly. He says he has heard that Daniel can interpret and solve. The abilities are listed with Peal infinitive construct forms after the verb תּוּכַל.',
        lines: [
          { form: 'פִּשְׁרִין לְמִפְשַׁר', sound: 'pish-reen le-mif-shar', gloss: 'to interpret meanings', note: 'Peal infinitive construct' },
          { form: 'וְקִטְרִין לְמִשְׁרֵא', sound: 've-qit-reen le-mish-re', gloss: 'and to solve knots', note: 'Peal infinitive construct' },
          { form: 'כְּתָבָא לְמִקְרֵא', sound: 'ke-ta-va le-miq-re', gloss: 'to read the writing', note: 'Peal infinitive construct' },
        ],
      },
      {
        title: 'The rewards',
        body: 'The offer is conditional. If Daniel reads the writing and makes its meaning known, the king promises three things. The clothing and the chain are named, and the third reward is rule in the kingdom.',
        lines: [
          { form: 'אַרְגְּוָנָא תִלְבַּשׁ', sound: 'ar-ge-va-na til-bash', gloss: 'you will wear purple', note: 'determined noun with Peal imperfect' },
          { form: 'וְהַמּוֹנְכָא דִי דַהֲבָא', sound: 've-ho-mon-kha dee da-ha-va', gloss: 'and the chain of gold', note: 'determined noun linked by דִּי' },
          { form: 'בְמַלְכוּתָא תִּשְׁלַט', sound: 've-mal-khu-ta tish-lat', gloss: 'you will rule in the kingdom', note: 'determined noun with Peal imperfect' },
        ],
      },
    ],
    checks: [
      { prompt: 'What three abilities does the king say he has heard about Daniel?', answer: 'To interpret meanings, to solve knots, and to read the writing, expressed by לְמִפְשַר, לְמִשְרֵא, and לְמִקְרֵא.' },
      { prompt: 'What three rewards does the king promise?', answer: 'Purple clothing, a chain of gold, and rule in the kingdom: אַרְגְּוָנָא תִלְבַּש, וְהַמּוֹנְכָא דִי דַהֲבָא, בְמַלְכוּתָא תִּשְלַט.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-6-6',
    title: 'The Men Seek a Charge',
    aim: 'Read the plot and say what the men hope to find against Daniel.',
    practices: ['Identify the negative clause with לָא', 'Explain the exception introduced by לָהֵן'],
    passage: { reference: 'Daniel 6:6', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'A Charge and an Exception', body: 'The men speak among themselves and state their plan. The first clause is negative: they will not find any ground for a charge. The verb נְהַשְׁכַּח is a Haphel imperfect after the negative particle לָא. The exception is introduced by לָהֵן, which marks what they do expect to find. What they hope to find is stated with a noun construct, בְּדָת, attached to the following word.' },
    ],
    steps: [
      {
        title: 'The negative statement',
        body: 'The men are the subject of the saying. They state that they will not find any ground for a charge. The negative particle stands before the Peal imperfect.',
        lines: [
          { form: 'אָמְרִין דִּי לָא נְהַשְׁכַּח', sound: 'am-reen dee la ne-hash-kakh', gloss: 'saying that we will not find', note: 'Peal active participle with Haphel imperfect after לָא' },
          { form: 'כָּל עִלָּא', sound: 'kol il-la', gloss: 'any ground', note: 'object of the verb' },
        ],
      },
      {
        title: 'The exception',
        body: 'The exception is marked by לָהֵן. What they expect to find is stated with a noun in the construct state. The construct noun is bound to the word that follows it.',
        lines: [
          { form: 'לָהֵן הַשְׁכַּחְנָה', sound: 'la-hen hash-kakh-na', gloss: 'except we have found', note: 'Haphel perfect, first person plural' },
          { form: 'עֲלוֹהִי בְּדָת', sound: 'a-lo-hee be-dat', gloss: 'against him in the law', note: 'noun construct' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the men say they will not find?', answer: 'Any ground for a charge: כָּל עִלָּא, stated with the negative clause אָמְרִין דִּי לָא נְהַשְכַּח.' },
      { prompt: 'What do the men expect to find instead, and how is it introduced?', answer: 'They expect to find something against him in the law, עֲלוֹהִי בְּדָת, introduced by the exception word לָהֵן.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-3-10',
    title: 'The King\'s Decree to Fall Down',
    aim: 'You will be able to read the king\'s decree in Daniel 3:10 and list the actions it commands the hearers to perform.',
    practices: ['Identify the two verbs of the decree and their subjects', 'List the musical instruments named before the command'],
    passage: { reference: 'Daniel 3:10', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The command clause', body: 'The verse reports a royal decree introduced by the noun טְּעֵם, the word for a decree or order. The relative particle דִּי links the decree to its content: every person who hears the sound of the instruments. The two verbs of the command are יִפֵּל and וְיִסְגֻּד, both Peal imperfect 3ms. The imperfect here carries the force of an obligation, what the hearer must do. The object of the falling is לְצֶלֶם דַּהֲבָא, the golden image.' },
    ],
    steps: [
      {
        title: 'The decree and its audience',
        body: 'The king is the subject of the opening clause. The noun טְּעֵם names what he sets, and the relative particle דִּי introduces the content of the decree. The audience is described with כָל אֱנָש followed by a second דִּי and the verb of hearing.',
        lines: [
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', note: 'determined state with the emphatic aleph' },
          { form: 'שָׂמְתָּ טְּעֵם', sound: 'sham-ta tem', gloss: 'you set a decree', note: 'verb plus its object' },
          { form: 'דִּי כָל אֱנָשׁ דִּי יִשְׁמַע', sound: 'dee khol e-nash dee yish-ma', gloss: 'that every person who hears', note: 'genitive phrases linked by דִּי' },
        ],
      },
      {
        title: 'The two verbs of the command',
        body: 'The decree names the sound of the instruments, then states what the hearer must do. Both verbs are Peal imperfect 3ms and stand in sequence. The second is joined to the first by the conjunction.',
        lines: [
          { form: 'יִפֵּל וְיִסְגֻּד', sound: 'yee-pel ve-yis-gud', gloss: 'he shall fall and worship', note: 'two Peal imperfect 3ms forms' },
          { form: 'לְצֶלֶם דַּהֲבָא', sound: 'lets-tse-lem da-ha-va', gloss: 'to the image of gold', note: 'noun construct followed by its genitive' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which two verbs state what the hearer must do?', answer: 'יִפֵּל and וְיִסְגֻּד, both Peal imperfect 3ms.' },
      { prompt: 'What is the object toward which the hearer falls?', answer: 'לְצֶלֶם דַּהֲבָא, the image of gold.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-3-11',
    title: 'The Penalty for Not Bowing',
    aim: 'You will be able to read the penalty clause in Daniel 3:11 and say who it applies to.',
    practices: ['Identify the relative clause that names the person liable', 'Name the verb that states the penalty'],
    passage: { reference: 'Daniel 3:11', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The relative clause and its penalty', body: 'The verse opens with וּמַן, the interrogative pronoun used here as an indefinite relative, anyone who. The particle דִּי follows and introduces the condition. The condition is stated with the negated Peal imperfects יִפֵּל and וְיִסְגֻּד, the same pair of verbs as the decree. The penalty is יִתְרְמֵא, an Ithpeel imperfect 3ms, a passive form meaning he shall be thrown. The place is לְגוֹא אַתּוּן נוּרָא יָקִדְתָּא, into the midst of the burning fiery furnace.' },
    ],
    steps: [
      {
        title: 'Who the clause applies to',
        body: 'The clause begins with the indefinite וּמַן and the particle דִּי. The negated verb pair repeats the actions of the decree. Anyone who does not do them falls under the penalty.',
        lines: [
          { form: 'וּמַן דִּי לָא יִפֵּל וְיִסְגֻּד', sound: 'u-man dee la yee-pel ve-yis-gud', gloss: 'and whoever does not fall and worship', note: 'negated Peal imperfect 3ms forms' },
        ],
      },
      {
        title: 'The penalty and its place',
        body: 'The penalty verb is Ithpeel, the passive stem, so the offender is the one thrown. The place is given with the construct noun לְגוֹא followed by its genitive. The furnace is described by the noun נוּרָא with the participle יָקִדְתָּא.',
        lines: [
          { form: 'יִתְרְמֵא', sound: 'yit-re-me', gloss: 'he shall be thrown', note: 'Ithpeel imperfect 3ms, passive' },
          { form: 'לְגוֹא אַתּוּן נוּרָא יָקִדְתָּא', sound: 'le-go at-tun nu-ra ya-qid-ta', gloss: 'into the midst of the burning fiery furnace', note: 'construct noun with its genitive' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who does the penalty clause apply to?', answer: 'Anyone who does not fall and worship, וּמַן דִּי לָא יִפֵּל וְיִסְגֻּד.' },
      { prompt: 'What stem is the penalty verb יִתְרְמֵא, and what does that tell you?', answer: 'It is Ithpeel imperfect 3ms, a passive form, so the offender is the one thrown.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-3-20',
    title: 'The Order to Bind the Men',
    aim: 'You will be able to read the order in Daniel 3:20 to bind the men and say who carries it out.',
    practices: ['Identify the two infinitive constructs and their stems', 'Name the men who receive the order'],
    passage: { reference: 'Daniel 3:20', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Two infinitive constructs', body: 'The verse names the men who receive the order with וּלְגֻבְרִין גִּבָּרֵי חַיִל, mighty men of strength. The relative particle דִּי with בְחַיְלֵהּ marks them as belonging to his army. The verb אֲמַר introduces the command, and the command itself is carried by two infinitive constructs. The first is לְכַפָּתָה, a Pael infinitive construct, to bind. The second is לְמִרְמֵא, a Peal infinitive construct, to throw. The place is לְאַתּוּן נוּרָא יָקִדְתָּא, the burning fiery furnace.' },
    ],
    steps: [
      {
        title: 'The men and their army',
        body: 'The order is addressed to a named group. The noun גִּבָּרֵי is in the construct state and is followed by חַיִל. The relative particle דִּי with the noun bearing a possessive suffix states whose army they belong to.',
        lines: [
          { form: 'וּלְגֻבְרִין גִּבָּרֵי חַיִל', sound: 'ul-guv-reen gib-ba-re khayil', gloss: 'and to the mighty men of strength', note: 'construct noun גִּבָּרֵי with its genitive' },
          { form: 'דִּי בְחַיְלֵהּ', sound: 'dee ve-khay-leh', gloss: 'who are in his army', note: 'noun with a possessive suffix, in construct state' },
        ],
      },
      {
        title: 'The two infinitives',
        body: 'The verb אֲמַר introduces the command, and the purpose is expressed by two infinitive constructs. The first infinitive is Pael, the second Peal. Both are governed by the preposition ל.',
        lines: [
          { form: 'אֲמַר לְכַפָּתָה', sound: 'a-mar le-khap-pa-ta', gloss: 'he said to bind', note: 'Pael infinitive construct' },
          { form: 'לְמִרְמֵא לְאַתּוּן נוּרָא יָקִדְתָּא', sound: 'le-mir-me le-at-tun nu-ra ya-qid-ta', gloss: 'to throw into the burning fiery furnace', note: 'Peal infinitive construct with its object' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which two infinitive constructs carry the command?', answer: 'לְכַפָּתָה, a Pael infinitive construct, and לְמִרְמֵא, a Peal infinitive construct.' },
      { prompt: 'Who receives the order to carry it out?', answer: 'The mighty men of strength who are in his army, וּלְגֻבְרִין גִּבָּרֵי חַיִל דִּי בְחַיְלֵהּ.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-6-12',
    title: 'The Men Find Daniel Praying',
    aim: 'Read the clause in which the men find Daniel petitioning before his God.',
    practices: ['Identify the Haphel perfect and its subject', 'Recognise the Hithpaal participle of prayer'],
    passage: { reference: 'Daniel 6:12', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Two verbs of discovery', body: 'The verse opens with the time word אֱדַיִן and a determined plural subject, גֻּבְרַיָּא אִלֵּךְ. The verb הַרְגִּשוּ is a Haphel perfect, third person masculine plural, from a root meaning to be in tumult; here it carries the sense of rushing together. The second verb וְהַשְכַּחוּ is also Haphel perfect third masculine plural, meaning they found. The participle וּמִתְחַנַּן is Hithpaal, active in form, and describes Daniel seeking favour. The preposition קֳדָם marks the one before whom the petition is made.' },
    ],
    steps: [
      {
        title: 'The subject and the first verb',
        body: 'The sentence begins with a time marker and a determined plural noun. The demonstrative follows the noun and agrees with it. The Haphel perfect then reports what the men did.',
        lines: [
          { form: 'אֱדַיִן', sound: 'e-dai-yin', gloss: 'then', note: 'time adverb' },
          { form: 'גֻּבְרַיָּא אִלֵּךְ', sound: 'guv-rai-ya il-lekh', gloss: 'those men', note: 'determined plural with demonstrative' },
          { form: 'הַרְגִּשׁוּ', sound: 'har-gi-shu', gloss: 'they rushed together', note: 'Haphel perfect 3mp' },
        ],
      },
      {
        title: 'Finding him at prayer',
        body: 'The second Haphel perfect reports the discovery. The participle that follows describes what Daniel was doing when they found him. The participle is Hithpaal, so the form is active, not passive.',
        lines: [
          { form: 'וְהַשְׁכַּחוּ', sound: 've-hash-kha-khu', gloss: 'and they found', note: 'Haphel perfect 3mp' },
          { form: 'בָּעֵא וּמִתְחַנַּן', sound: 'ba-e u-mit-kha-nan', gloss: 'seeking and imploring favour', note: 'Hithpaal participle' },
          { form: 'קֳדָם', sound: 'ko-dam', gloss: 'before', note: 'preposition' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the form and subject of הַרְגִּשוּ?', answer: 'It is a Haphel perfect third person masculine plural, and its subject is גֻּבְרַיָּא אִלֵּךְ.' },
      { prompt: 'Is וּמִתְחַנַּן passive?', answer: 'No. It is a Hithpaal participle, an active form describing Daniel imploring favour.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-6-20',
    title: 'The King Rises at Dawn',
    aim: 'Read the opening of the verse and say when and where the king goes.',
    practices: ['Read three determined nouns in a row', 'Trace the prepositional phrases to the verb'],
    passage: { reference: 'Daniel 6:20', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Determined nouns and the verb at the end', body: 'The verse opens with בֵּאדַיִן, then names the subject מַלְכָּא. Three nouns carry the emphatic ending: בִּשְפַּרְפָּרָא, בְּנָגְהָא, and לְגֻבָּא. Aramaic has no definite article; the final aleph marks the determined state. The noun גֻּבָּא is linked to אַרְיָוָתָא by דִי, so this is a genitive phrase, not a construct chain. The verb אֲזַל stands at the end of the clause and reports that he went.' },
    ],
    steps: [
      {
        title: 'The time and the determined nouns',
        body: 'The first phrase gives the time of day. The noun בִּשְפַּרְפָּרָא is determined by its final aleph and is prefixed with the preposition ב. The next phrase names the light at which the king rises.',
        lines: [
          { form: 'בֵּאדַיִן', sound: 'be-da-yin', gloss: 'then', note: 'time adverb' },
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', note: 'determined singular' },
          { form: 'בִּשְׁפַּרְפָּרָא', sound: 'bish-par-pa-ra', gloss: 'at dawn', note: 'determined noun with preposition' },
          { form: 'בְּנָגְהָא', sound: 'be-nag-ha', gloss: 'in the brightness', note: 'determined noun with preposition' },
        ],
      },
      {
        title: 'Where he goes',
        body: 'The next phrase adds a further determined noun with a preposition. The noun is then linked by דִי to the word for lions. The verb closes the clause.',
        lines: [
          { form: 'לְגֻבָּא', sound: 'le-gu-ba', gloss: 'to the pit', note: 'determined noun with preposition' },
          { form: 'דִי אַרְיָוָתָא', sound: 'dee ar-ya-va-ta', gloss: 'of the lions', note: 'genitive phrase with דִי' },
          { form: 'אֲזַל', sound: 'a-zal', gloss: 'he went', note: 'Peal perfect 3ms' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is בִּשְפַּרְפָּרָא marked as determined?', answer: 'By its final aleph, the emphatic ending. Aramaic has no definite article.' },
      { prompt: 'Is דִי אַרְיָוָתָא a construct chain?', answer: 'No. The noun is linked to אַרְיָוָתָא by דִי, so it is a genitive phrase.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-6-21',
    title: 'The King Calls to Daniel',
    aim: 'Read the king\'s cry at the pit and the title he gives Daniel.',
    practices: ['Read a Peal participle of speech', 'Identify the infinitive construct with its suffix'],
    passage: { reference: 'Daniel 6:21', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'A cry, a title, and a wish', body: 'The verse begins with a temporal clause built on the preposition כ with an infinitive construct that carries a possessive suffix. The noun בְּקָל is absolute, not determined, and the adjective עֲצִיב describes the voice as grieved. The participle עָנֵה is Peal, an active form of answering, and it is followed by the finite verb וְאָמַר. The title is עֲבֵד אֱלָהָא, a construct chain (the servant of God), with חַיָּא as an attributive adjective: the servant of the living God. The noun בִּתְדִירָא is determined, and the Peal perfect הַיְכִל introduces the wish, completed by the e infinitive construct לְשֵיזָבוּתָךְ with its suffix.' },
    ],
    steps: [
      {
        title: 'The approach and the cry',
        body: 'The opening clause gives the moment of approach. The noun for the pit is determined. The cry is described with an absolute noun and an adjective, and the verb of answering is a Peal participle.',
        lines: [
          { form: 'וּכְמִקְרְבֵהּ לְגֻבָּא', sound: 'u-khe-miq-re-veh le-gu-ba', gloss: 'and when he came near the pit', note: 'infinitive construct with suffix; determined noun' },
          { form: 'בְּקָל עֲצִיב זְעִק', sound: 'be-qal a-tsiv ze-iq', gloss: 'he cried with a grieved voice', note: 'absolute noun with adjective' },
          { form: 'עָנֵה מַלְכָּא וְאָמַר', sound: 'a-ne mal-ka ve-a-mar', gloss: 'the king answered and said', note: 'Peal participle with finite verb' },
        ],
      },
      {
        title: 'The title and the wish',
        body: 'The king addresses Daniel as servant of the living God. The Peal perfect פָּלַח with לֵהּ names his continual service of him, and the following clause asks whether that service could save him.',
        lines: [
          { form: 'עֲבֵד אֱלָהָא חַיָּא', sound: 'a-ved e-la-ha khai-ya', gloss: 'servant of the living God', note: 'construct chain with the adjective חַיָּא' },
          { form: 'פָּלַח לֵהּ בִּתְדִירָא', sound: 'pa-lakh leh bit-di-ra', gloss: 'you serve him continually', note: 'Peal perfect with לֵהּ and determined noun' },
          { form: 'הַיְכִל לְשֵׁיזָבוּתָךְ מִן אַרְיָוָתָא', sound: 'hay-khil le-she-za-vu-takh min ar-ya-va-ta', gloss: 'was he able to save you from the lions', note: 'Peal perfect 3ms with infinitive construct and 2ms suffix' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the form of עָנֵה, and is it passive?', answer: 'It is a Peal participle, an active form meaning answering.' },
      { prompt: 'What kind of phrase is עֲבֵד חַיָּא?', answer: 'A construct chain עֲבֵד אֱלָהָא (servant of God) with the adjective חַיָּא, and no דִּי between the nouns.' },
    ],
  },
  {
    slug: 'wb-more2-daniel-6-29',
    title: 'Prospering in the Kingdom',
    aim: 'Read the closing line of Daniel 6 and say what prospered and where.',
    practices: ['Identify the demonstrative that opens the line', 'Name the two nouns in construct state'],
    passage: { reference: 'Daniel 6:29', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'A demonstrative and two construct nouns', body: 'The line names Daniel, then the demonstrative דְּנָה, which points back to what was just said. The verb הַצְלַח is a Peal perfect, third person masculine singular, and it reports that something prospered. The two nouns בְּמַלְכוּת and וּבְמַלְכוּת are both construct state, each bound to what follows in the sentence. The prefixed ב on each noun marks the sphere in which the prospering took place.' },
    ],
    steps: [
      {
        title: 'The opening words',
        body: 'The demonstrative follows the name and points to the matter just described. The verb follows it and carries the report of success.',
        lines: [
          { form: 'דְּנָה', sound: 'de-na', gloss: 'this', note: 'demonstrative pointing back' },
          { form: 'הַצְלַח', sound: 'hats-lakh', gloss: 'prospered', note: 'Peal perfect, third masculine singular' },
        ],
      },
      {
        title: 'The sphere of success',
        body: 'Two nouns follow, each in the construct state and each prefixed with ב. The second is joined by the conjunction ו.',
        lines: [
          { form: 'בְּמַלְכוּת', sound: 'be-mal-khut', gloss: 'in the kingdom of', note: 'noun construct with prefixed ב' },
          { form: 'וּבְמַלְכוּת', sound: 'u-ve-mal-khut', gloss: 'and in the kingdom of', note: 'noun construct with ו and ב' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the state of the noun בְּמַלְכוּת, and how do you know?', answer: 'It is construct state, because it is bound to what follows and carries no emphatic ending.' },
      { prompt: 'What does the verb הַצְלַח report?', answer: 'It reports that something prospered, in the Peal perfect third masculine singular.' },
    ],
  },
]
