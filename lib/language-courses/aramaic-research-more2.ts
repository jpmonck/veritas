import type { CourseLesson } from './types'

export const aramaicResearchMore2Lessons: CourseLesson[] = [
  {
    slug: 'res-more4-daniel-4-20',
    title: 'The Watcher Descends',
    aim: 'You will be able to read the clause וְדִי חֲזָה מַלְכָּא and identify the compound subject עִיר וְקַדִּישׁ with its verb נָחִת.',
    practices: ['Find the subject of נָחִת in the verse', 'Distinguish the Peal participle וְאָמַר from the Pael imperatives'],
    passage: { reference: 'Daniel 4:20', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Relative clause and compound subject', body: 'The verse opens with וְדִי חֲזָה מַלְכָּא, a relative clause: the king is the one who saw. The relative particle דִּי introduces the clause and the Peal perfect חֲזָה carries the action. The subject of the following verb נָחִת is the pair עִיר וְקַדִּישׁ, a holy watcher, joined by waw. The verb נָחִת is a Peal perfect, singular, agreeing with the compound subject as a single figure. Daniel 4:20 is ESV Daniel 4:23.' },
    ],
    steps: [
      {
        title: 'The relative clause',
        body: 'The particle דִּי marks a relative clause. The Peal perfect חֲזָה follows it, and מַלְכָּא names the subject, the king. The clause sets up what the king saw.',
        lines: [
          { form: 'וְדִי', sound: 've-dee', gloss: 'and which', note: 'relative particle with waw' },
          { form: 'חֲזָה', sound: 'kha-za', gloss: 'he saw', note: 'Peal perfect' },
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', note: 'determined state' },
        ],
      },
      {
        title: 'The watcher comes down',
        body: 'The subject is עִיר וְקַדִּישׁ, a watcher and holy one. The verb נָחִת is a Peal perfect meaning he came down, and מִן שְמַיָּא gives the source. The participle וְאָמַר then introduces his speech.',
        lines: [
          { form: 'עִיר וְקַדִּישׁ', sound: 'eer ve-ka-deesh', gloss: 'a watcher and holy one', note: 'compound subject' },
          { form: 'נָחִת', sound: 'na-khit', gloss: 'he came down', note: 'Peal perfect' },
          { form: 'מִן שְׁמַיָּא', sound: 'min she-mai-ya', gloss: 'from heaven' },
          { form: 'וְאָמַר', sound: 've-a-mar', gloss: 'and he said', note: 'Peal participle' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of the verb נָחִת?', answer: 'The compound subject עִיר וְקַדִּישׁ.' },
      { prompt: 'What kind of form is וְאָמַר?', answer: 'A Peal participle, active.' },
    ],
  },
  {
    slug: 'res-more4-daniel-4-21',
    title: 'The Decree of the Most High',
    aim: 'You will be able to read the construct phrase וּגְזֵרַת עִלָּיָא and the verbless clause הִיא דִּי מְטָת.',
    practices: ['Identify the construct noun in וּגְזֵרַת עִלָּיָא', 'Explain the verbless clause הִיא דִּי מְטָת'],
    passage: { reference: 'Daniel 4:21', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Construct phrase and verbless clause', body: 'The verse begins with דְּנָה פִשְׁרָא, this is the interpretation. The phrase וּגְזֵרַת עִלָּיָא is a construct chain: the construct noun וּגְזֵרַת is bound to עִלָּיָא, the decree of the Most High. The clause הִיא דִּי מְטָת has no expressed verb of being; הִיא is the predicate pronoun, it is, and the relative clause דִּי מְטָת is its subject. The Peal perfect מְטָת means it has reached. Daniel 4:21 is ESV Daniel 4:24.' },
    ],
    steps: [
      {
        title: 'The construct chain',
        body: 'The noun וּגְזֵרַת is in the construct state, so it cannot stand alone. It is bound to עִלָּיָא, which names the one whose decree it is. Together they form a construct chain, not a phrase with דִּי.',
        lines: [
          { form: 'דְּנָה פִשְׁרָא', sound: 'de-na fish-ra', gloss: 'this is the interpretation' },
          { form: 'וּגְזֵרַת', sound: 'u-ge-ze-rat', gloss: 'and the decree of', note: 'noun construct' },
          { form: 'עִלָּיָא', sound: 'il-la-ya', gloss: 'the Most High', note: 'adjective determined, title of God' },
        ],
      },
      {
        title: 'The verbless clause',
        body: 'The pronoun הִיא serves as the predicate, it is, with no verb of being. The relative particle דִּי introduces the clause that is its subject. The Peal perfect מְטָת reports that the decree has reached the king.',
        lines: [
          { form: 'הִיא', sound: 'hee', gloss: 'it is', note: 'pronoun, no verb of being' },
          { form: 'הִיא דִּי מְטָת', sound: 'hee dee me-tat', gloss: 'it is which has reached', note: 'verbless clause with relative דִּי' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the construct noun in וּגְזֵרַת עִלָּיָא?', answer: 'וּגְזֵרַת, bound to עִלָּיָא in a construct chain.' },
      { prompt: 'What verb of being appears in the clause הִיא דִּי מְטָת?', answer: 'None; the clause is verbless, with הִיא as the pronoun subject.' },
    ],
  },
  {
    slug: 'res-more4-daniel-5-20',
    title: 'When His Heart Grew Proud',
    aim: 'You will be able to read the temporal clause וּכְדִי רִם לִבְבֵהּ and the Hophal verb הָנְחַת.',
    practices: ['Identify the temporal particle וּכְדִי and its clause', 'Recognise the Hophal form הָנְחַת'],
    passage: { reference: 'Daniel 5:20', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Temporal clause and passive verb', body: 'The verse opens with the temporal particle וּכְדִי, when. Its clause is רִם לִבְבֵהּ, his heart grew proud, where לִבְבֵהּ is a noun in the construct state with a possessive suffix. The next clause has the Haphel infinitive construct לַהֲזָדָה, to act presumptuously. The main verb הָנְחַת is Hophal, passive: he was brought down. The noun וִיקָרָה is determined, and מִנֵּהּ adds from him.' },
    ],
    steps: [
      {
        title: 'The temporal clause',
        body: 'The particle וּכְדִי means when and introduces the setting. The verb רִם is a Peal perfect, and its subject is לִבְבֵהּ, his heart, a noun in the construct state with a suffix. The second noun וְרוּחֵהּ is joined to it.',
        lines: [
          { form: 'וּכְדִי', sound: 'u-khe-dee', gloss: 'and when', note: 'temporal particle' },
          { form: 'רִם', sound: 'rim', gloss: 'it grew proud', note: 'Peal perfect' },
          { form: 'לִבְבֵהּ', sound: 'lib-veh', gloss: 'his heart', note: 'noun construct with suffix' },
        ],
      },
      {
        title: 'Brought down from the throne',
        body: 'The infinitive construct לַהֲזָדָה is Haphel and names the purpose, to act presumptuously. The main verb הָנְחַת is Hophal, passive, so the subject is acted upon. The determined noun וִיקָרָה names the glory that was removed.',
        lines: [
          { form: 'לַהֲזָדָה', sound: 'la-ha-za-da', gloss: 'to act presumptuously', note: 'Haphel infinitive construct' },
          { form: 'הָנְחַת', sound: 'hon-khat', gloss: 'he was brought down', note: 'Hophal, passive' },
          { form: 'וִיקָרָה', sound: 'vi-ya-ra', gloss: 'and the glory', note: 'noun determined' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the temporal particle וּכְדִי introduce?', answer: 'The clause וּכְדִי רִם לִבְבֵהּ, when his heart grew proud.' },
      { prompt: 'Is הָנְחַת active or passive, and why?', answer: 'Passive; it is Hophal, so the subject was brought down.' },
    ],
  },
  {
    slug: 'res-more4-daniel-3-31',
    title: 'A Wish for Peace',
    aim: 'Read the greeting of Daniel 3:31 and identify the wish clause and the three determined plural peoples.',
    practices: ['Find the three plural nouns that end in the emphatic aleph', 'Identify the verb that carries the wish'],
    passage: { reference: 'Daniel 3:31 (MT; English 4:1)', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'The wish clause', body: 'The verse opens with the king’s name, then the determined singular מַלְכָּא, the sender of the greeting. Three plural nouns follow: עַמְמַיָּא, אֻמַיָּא and וְלִשָּׁנַיָּא. Each ends in the emphatic aleph, so each is determined, and each is plural. The clause דִּי דָּיְרִין בְּכָל אַרְעָא is a relative clause linked by דִּי, not a construct chain. The closing clause שְׁלָמְכוֹן יִשְׂגֵּא is a wish: the noun carries the second person plural suffix and the Peal imperfect states the wish that peace become great.' },
    ],
    steps: [
      {
        title: 'The peoples addressed',
        body: 'The greeting names three groups. All three are plural and all three are determined by the emphatic aleph. The relative clause with דִּי describes where they live.',
        lines: [
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', note: 'determined singular' },
          { form: 'עַמְמַיָּא', sound: 'am-mai-ya', gloss: 'the peoples', note: 'determined plural' },
          { form: 'אֻמַיָּא', sound: 'u-mai-ya', gloss: 'the nations', note: 'determined plural' },
          { form: 'וְלִשָּׁנַיָּא', sound: 've-lish-sha-nai-ya', gloss: 'and the languages', note: 'determined plural with conjunction' },
        ],
      },
      {
        title: 'The wish',
        body: 'The last two words form the wish. The noun has the second person plural suffix, so the king addresses his readers directly. The Peal imperfect יִשְׂגֵּא expresses the wish that their peace grow great.',
        lines: [
          { form: 'שְׁלָמְכוֹן', sound: 'she-la-mekhon', gloss: 'your peace', note: 'singular noun with second person plural suffix' },
          { form: 'יִשְׂגֵּא', sound: 'yis-ge', gloss: 'may it grow great', note: 'Peal imperfect, wish' },
        ],
      },
    ],
    checks: [
      { prompt: 'How are the three plural nouns in this verse marked as determined?', answer: 'Each ends in the emphatic aleph: עַמְמַיָּא, אֻמַיָּא and וְלִשָּׁנַיָּא.' },
      { prompt: 'What does the clause שְׁלָמְכוֹן יִשְׂגֵּא express?', answer: 'A wish that the peace of those addressed become great, carried by the Peal imperfect יִשְׂגֵּא.' },
    ],
  },
  {
    slug: 'res-more4-daniel-3-33',
    title: 'How Great Are His Signs',
    aim: 'Read the doxology of Daniel 3:33 and identify the two exclamations with כְּמָה and the paired nouns.',
    practices: ['Locate the two occurrences of כְּמָה', 'Match each noun with its suffix or construct partner'],
    passage: { reference: 'Daniel 3:33 (MT; English 4:3)', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'The doxology', body: 'The verse is a doxology built on two exclamations. Each begins with כְּמָה, how, and each is followed by an adjective in the plural. The first exclamation pairs אָתוֹהִי with רַבְרְבִין, and the second pairs וְתִמְהוֹהִי with תַקִּיפִין. The noun וְתִמְהוֹהִי is construct with the third person masculine singular suffix. The second half names the kingdom and the dominion: מַלְכוּתֵהּ and וְשָׁלְטָנֵהּ both carry the third person masculine singular suffix, and מַלְכוּת is repeated in the construct before עָלַם. Daniel 3:33 is ESV Daniel 4:3.' },
    ],
    steps: [
      {
        title: 'The two exclamations',
        body: 'כְּמָה introduces an exclamation, not a question. The adjectives that follow are plural and agree with the nouns they describe. The first noun carries the third person singular suffix.',
        lines: [
          { form: 'אָתוֹהִי', sound: 'a-to-hee', gloss: 'his signs', note: 'plural with third person masculine singular suffix' },
          { form: 'כְּמָה', sound: 'ke-ma', gloss: 'how', note: 'exclamation' },
          { form: 'רַבְרְבִין', sound: 'rav-re-veen', gloss: 'great', note: 'plural adjective' },
          { form: 'וְתִמְהוֹהִי', sound: 've-tim-ho-hee', gloss: 'and his wonders', note: 'construct state with suffix' },
        ],
      },
      {
        title: 'Kingdom and dominion',
        body: 'The second half names what belongs to God. Both nouns carry the third person masculine singular suffix. The word מַלְכוּת appears twice, once with the suffix and once in the construct before עָלַם.',
        lines: [
          { form: 'מַלְכוּתֵהּ', sound: 'mal-khu-teh', gloss: 'his kingdom', note: 'with third person masculine singular suffix' },
          { form: 'מַלְכוּת עָלַם', sound: 'mal-khut a-lam', gloss: 'kingdom of eternity', note: 'construct chain' },
          { form: 'וְשָׁלְטָנֵהּ', sound: 've-shal-ta-neh', gloss: 'and his dominion', note: 'with third person masculine singular suffix' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which two words introduce the exclamations in this verse?', answer: 'כְּמָה appears twice, before רַבְרְבִין and before תַקִּיפִין.' },
      { prompt: 'How is מַלְכוּת used twice in this verse?', answer: 'First as מַלְכוּתֵהּ with the third person masculine singular suffix, then as מַלְכוּת עָלַם in a construct chain.' },
    ],
  },
  {
    slug: 'res-more4-daniel-6-6',
    title: 'No Ground Except the Law',
    aim: 'Read Daniel 6:6 and identify the clause introduced by לָהֵן and the verb that states the officials\' resolve.',
    practices: ['Find the word that introduces the exception', 'Identify the Peal perfect that states their finding'],
    passage: { reference: 'Daniel 6:6', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'The exception clause', body: 'The verse reports what the officials say. The Peal active participle אָמְרִין introduces their words, and the particle דִּי follows it. The clause לָא נְהַשְׁכַּח דְּנָה כָּל עִלָּא states that they will find no ground at all. The word לָהֵן then marks the exception: except that. The Haphel perfect הַשְׁכַּחְנָה states what they did find, and the phrase בְּדָת is a construct noun that names where they found it.' },
    ],
    steps: [
      {
        title: 'The officials speak',
        body: 'The subject is גֻּבְרַיָּא אִלֵּךְ, the determined plural noun with the demonstrative. The Peal active participle אָמְרִין is the verb of speaking, and דִּי introduces the content of their words.',
        lines: [
          { form: 'אֱדַיִן', sound: 'e-dai-yin', gloss: 'then', note: 'adverb' },
          { form: 'גֻּבְרַיָּא אִלֵּךְ', sound: 'guv-rai-ya il-lekh', gloss: 'these men', note: 'determined plural with demonstrative' },
          { form: 'אָמְרִין', sound: 'am-reen', gloss: 'saying', note: 'Peal active participle plural' },
        ],
      },
      {
        title: 'No ground except the law',
        body: 'The negative clause denies that any ground can be found. לָהֵן turns the sentence and names the one exception. The Peal perfect הַשְׁכַּחְנָה reports what they have found, and בְּדָת is a construct noun.',
        lines: [
          { form: 'לָהֵן', sound: 'la-hen', gloss: 'except that', note: 'particle marking the exception' },
          { form: 'הַשְׁכַּחְנָה', sound: 'hash-kakh-na', gloss: 'we have found', note: 'Haphel perfect, first person plural' },
          { form: 'בְּדָת', sound: 'be-dat', gloss: 'in the law of', note: 'construct noun' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does לָהֵן do in this verse?', answer: 'It marks the exception after the denial לָא נְהַשְׁכַּח דְּנָה כָּל עִלָּא, meaning except that.' },
      { prompt: 'What form is הַשְׁכַּחְנָה and what does it state?', answer: 'It is a Haphel perfect, first person plural, stating that they have found ground in the law.' },
    ],
  },
  {
    slug: 'res-more4-daniel-6-13',
    title: 'The King\'s Decree Quoted Back',
    aim: 'Recognise the rhetorical question הֲלָא and read the two relative clauses with דִּי inside the decree.',
    practices: ['Find the two clauses that begin with דִּי', 'Read the participle וְאָמְרִין as a continuing action'],
    passage: { reference: 'Daniel 6:13', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'הֲלָא and the clauses with דִּי', body: 'The men come near and speak before the king. Their speech opens with הֲלָא, a rhetorical question that expects the answer yes. Two relative clauses follow, each introduced by דִּי. The first, דִּי כָל אֱנָש, marks the subject of the petition. The second, דִּי לָא תֶעְדֵּא, describes the decree itself. The participle וְאָמְרִין carries the speaking forward as an ongoing act.' },
    ],
    steps: [
      {
        title: 'Coming near and speaking',
        body: 'The scene opens with a time word and two verbs. The first verb is perfect, the second is a Peal participle. The participle presents the speech as something in progress.',
        lines: [
          { form: 'בֵּאדַיִן', sound: 'be-e-dai-yin', gloss: 'then', note: 'time marker' },
          { form: 'קְרִיבוּ', sound: 'qe-ree-vu', gloss: 'they came near', note: 'Peal perfect, third person plural' },
          { form: 'וְאָמְרִין', sound: 've-a-me-reen', gloss: 'and saying', note: 'Peal participle, plural' },
        ],
      },
      {
        title: 'The question and the decree',
        body: 'The question is introduced by הֲלָא, which expects agreement. The decree is then described with a clause beginning with דִּי. The closing clause with דִּי states what the decree forbids.',
        lines: [
          { form: 'הֲלָא', sound: 'ha-la', gloss: 'is it not', note: 'rhetorical question expecting yes' },
          { form: 'דִּי כָל אֱנָשׁ', sound: 'dee khol e-nash', gloss: 'that every man', note: 'relative clause with דִּי' },
          { form: 'דִּי לָא תֶעְדֵּא', sound: 'dee la te-de', gloss: 'that does not pass away', note: 'relative clause with דִּי' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הֲלָא add to the men\'s question?', answer: 'It makes the question rhetorical, expecting the answer yes.' },
      { prompt: 'Which two clauses in the verse are introduced by דִּי?', answer: 'דִּי כָל אֱנָש and דִּי לָא תֶעְדֵּא.' },
    ],
  },
  {
    slug: 'res-more4-daniel-5-16',
    title: 'If You Can Read and Interpret',
    aim: 'Read the conditional clause with הֵן and the two infinitive constructs that name the tasks.',
    practices: ['Identify the two Peal infinitive constructs', 'Read the Haphel infinitive construct with its suffix'],
    passage: { reference: 'Daniel 5:16', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'הֵן with a finite verb and the infinitives', body: 'The king states a condition with הֵן followed by the imperfect תּוּכַל. The condition names two tasks, each with a Peal infinitive construct: לְמִפְשַׁר and לְמִשְׁרֵא. A third infinitive, the Haphel לְהוֹדָעֻתַנִי, states the result and carries a first person suffix. The promises that follow use imperfect verbs. The noun פִּשְׁרֵהּ carries a suffix and is therefore construct.' },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'The king addresses Daniel directly. The conditional particle is followed by the imperfect of the verb for ability. The two tasks are then named with infinitive constructs.',
        lines: [
          { form: 'הֵן תּוּכַל', sound: 'hen tu-khal', gloss: 'if you are able', note: 'הֵן with imperfect' },
          { form: 'לְמִפְשַׁר', sound: 'le-mif-shar', gloss: 'to interpret', note: 'Peal infinitive construct' },
          { form: 'לְמִשְׁרֵא', sound: 'le-mish-re', gloss: 'to loose', note: 'Peal infinitive construct' },
        ],
      },
      {
        title: 'The result and the promises',
        body: 'The Haphel infinitive states what the king wants done. The promises that follow use imperfect verbs and name the rewards.',
        lines: [
          { form: 'לְהוֹדָעֻתַנִי', sound: 'le-ho-da-u-ta-nee', gloss: 'to make known to me', note: 'Haphel infinitive construct with first person suffix' },
          { form: 'תִּשְׁלַט', sound: 'tish-lat', gloss: 'you shall rule', note: 'imperfect, second person masculine singular' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which two forms are Peal infinitive constructs in this verse?', answer: 'לְמִפְשַׁר and לְמִשְׁרֵא.' },
      { prompt: 'What stem is לְהוֹדָעֻתַנִי, and what suffix does it carry?', answer: 'It is a Haphel infinitive construct with a first person singular suffix.' },
    ],
  },
  {
    slug: 'res-more4-daniel-5-15',
    title: 'The Wise Men Brought In',
    aim: 'Recognise the passive Hophal הֻעַלּוּ and the negated participle כָהֲלִין.',
    practices: ['Identify the Hophal verb and its subject', 'Read the negated participle at the end of the verse'],
    passage: { reference: 'Daniel 5:15', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Hophal passive and negated participle', body: 'The verse reports that the wise men were brought before the king. The verb הֻעַלּוּ is Hophal, so the subject receives the action. A relative clause with דִּי states what they were expected to do. The Haphel infinitive לְהוֹדָעֻתַנִי gives the purpose. The second half is negated with the participle וְלָא כָהֲלִין, which reports their inability.' },
    ],
    steps: [
      {
        title: 'They were brought in',
        body: 'The time word is followed by a Hophal perfect. The passive verb takes the wise men as its subject. The relative clause with דִּי then states the task.',
        lines: [
          { form: 'הֻעַלּוּ', sound: 'hu-al-lu', gloss: 'they were brought in', note: 'Hophal perfect, third person plural' },
          { form: 'דִּי כְתָבָה דְנָה יִקְרוֹן', sound: 'dee khe-ta-va de-na yiq-ron', gloss: 'that they should read this writing', note: 'relative clause with דִּי' },
        ],
      },
      {
        title: 'They were not able',
        body: 'The purpose is given with a Haphel infinitive. The final clause negates a participle, so the inability is presented as a continuing state.',
        lines: [
          { form: 'לְהוֹדָעֻתַנִי', sound: 'le-ho-da-u-ta-nee', gloss: 'to make known to me', note: 'Haphel infinitive construct with first person suffix' },
          { form: 'וְלָא כָהֲלִין', sound: 've-la kha-ha-leen', gloss: 'and they were not able', note: 'negated participle' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is הֻעַלּוּ, and who receives the action?', answer: 'It is Hophal, passive; the wise men are the ones brought in.' },
      { prompt: 'How is the wise men\'s failure expressed at the end of the verse?', answer: 'With the negated participle וְלָא כָהֲלִין.' },
    ],
  },
  {
    slug: 'res-more4-daniel-2-41',
    title: 'Clay and Iron in the Feet',
    aim: 'You will be able to read the mixed materials of the feet and explain the correlative מִנְּהוֹן ... וּמִנְּהוֹן.',
    practices: ['Identify the two absolute nouns for materials', 'Trace the correlative pair across the verse'],
    passage: { reference: 'Daniel 2:41', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Some of this, some of that', body: 'The verse describes the feet and toes as part clay and part iron. The correlative pair מִנְּהוֹן ... וּמִנְּהוֹן means some of them ... and some of them. The two material nouns חֲסַף and פַּרְזֶל stand in the absolute state, without the emphatic ending. The word מַלְכוּ is a feminine noun in the absolute state, and the verb תֶּהֱוֵה agrees with it.' },
    ],
    steps: [
      {
        title: 'The feet and toes',
        body: 'The verse opens with a relative clause introduced by דִּי. The subject is a pair of determined plural nouns joined by the conjunction.',
        lines: [
          { form: 'וְדִי', sound: 've-dee', gloss: 'and which', note: 'relative particle with conjunction' },
          { form: 'חֲזַיְתָה', sound: 'kha-zai-ta', gloss: 'you saw', note: 'Peal perfect, second masculine singular' },
          { form: 'רַגְלַיָּא', sound: 'rag-lai-ya', gloss: 'the feet', note: 'determined plural' },
          { form: 'וְאֶצְבְּעָתָא', sound: 've-ets-be-a-ta', gloss: 'and the toes', note: 'determined plural' },
        ],
      },
      {
        title: 'Mixed material',
        body: 'The correlative pair divides the feet into two parts. Each material noun is absolute, and the last clause states that the iron is mixed with the clay.',
        lines: [
          { form: 'מִנְּהוֹן', sound: 'min-hon', gloss: 'some of them', note: 'preposition with third masculine plural suffix' },
          { form: 'חֲסַף', sound: 'kha-saf', gloss: 'clay', note: 'absolute noun' },
          { form: 'פַּרְזֶל', sound: 'par-zel', gloss: 'iron', note: 'absolute noun' },
          { form: 'מַלְכוּ פְלִיגָה', sound: 'mal-khu fe-lee-ga', gloss: 'a divided kingdom', note: 'noun absolute with attributive participle' },
          { form: 'מְעָרַב', sound: 'me-a-rav', gloss: 'mixed', note: 'Peal passive participle' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the pair מִנְּהוֹן ... וּמִנְּהוֹן mean here?', answer: 'Some of them ... and some of them, dividing the feet between clay and iron.' },
      { prompt: 'Are חֲסַף and פַּרְזֶל determined?', answer: 'No. Both are absolute nouns without the emphatic ending.' },
    ],
  },
  {
    slug: 'res-more4-daniel-2-42',
    title: 'Partly Strong, Partly Broken',
    aim: 'You will be able to read the partitive מִן קְצָת and the two feminine predicates that describe the kingdom.',
    practices: ['Recognise the partitive use of מִן', 'Match the predicates to the feminine subject'],
    passage: { reference: 'Daniel 2:42', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Part of the kingdom', body: 'The verse continues the description of the toes, part iron and part clay. The phrase מִן קְצָת means part of, a partitive use of the preposition מִן. The subject מַלְכוּתָא is feminine, and both predicates תֶּהֱוֵה תַקִּיפָה and תֶּהֱוֵה תְבִירָה are feminine singular. The second predicate contrasts with the first: the kingdom is strong, yet part of it is broken.' },
    ],
    steps: [
      {
        title: 'The toes again',
        body: 'The construct noun אֶצְבְּעָת is followed by the determined noun רַגְלַיָּא. The correlative pair repeats from the previous verse.',
        lines: [
          { form: 'וְאֶצְבְּעָת', sound: 've-ets-be-at', gloss: 'and the toes of', note: 'construct plural' },
          { form: 'רַגְלַיָּא', sound: 'rag-lai-ya', gloss: 'the feet', note: 'determined plural' },
          { form: 'מִנְּהוֹן', sound: 'min-hon', gloss: 'some of them', note: 'preposition with suffix' },
          { form: 'פַּרְזֶל', sound: 'par-zel', gloss: 'iron', note: 'absolute noun' },
        ],
      },
      {
        title: 'Strong and broken',
        body: 'The partitive phrase qualifies the kingdom, and the two predicates follow. Both predicates are feminine singular, agreeing with מַלְכוּתָא.',
        lines: [
          { form: 'מִן קְצָת', sound: 'min qe-tsat', gloss: 'part of', note: 'partitive preposition with construct noun' },
          { form: 'מַלְכוּתָא', sound: 'mal-khu-ta', gloss: 'the kingdom', note: 'determined feminine singular' },
          { form: 'תֶּהֱוֵה תַקִּיפָה', sound: 'te-he-ve ta-qee-fa', gloss: 'will be strong', note: 'Peal imperfect with feminine adjective' },
          { form: 'תֶּהֱוֵה תְבִירָה', sound: 'te-he-ve te-vee-ra', gloss: 'will be broken', note: 'Peal imperfect with feminine adjective' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does מִן קְצָת mean?', answer: 'Part of, a partitive use of the preposition מִן with the construct noun קְצָת.' },
      { prompt: 'Why are תַקִּיפָה and תְבִירָה feminine?', answer: 'They agree with the feminine subject מַלְכוּתָא.' },
    ],
  },
  {
    slug: 'res-more4-daniel-7-17',
    title: 'Four Beasts, Four Kings',
    aim: 'You will be able to read the demonstrative אִלֵּין and the attributive adjective on a determined plural noun.',
    practices: ['Identify the demonstrative pronoun', 'Match the attributive adjective to its noun'],
    passage: { reference: 'Daniel 7:17', href: '/word/read?book=Daniel&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'These great beasts', body: 'The verse begins with the demonstrative אִלֵּין, which points to the beasts just seen. The determined plural חֵיוָתָא carries the attributive adjective רַבְרְבָתָא, which agrees with it in gender, number, and determination. The relative clause with דִּי introduces the number four. The predicate יְקוּמוּן is a Peal imperfect with the final nun.' },
    ],
    steps: [
      {
        title: 'These great beasts',
        body: 'The demonstrative stands first, followed by the determined noun and its adjective. The relative clause then gives the number.',
        lines: [
          { form: 'אִלֵּין', sound: 'il-leen', gloss: 'these', note: 'demonstrative plural' },
          { form: 'חֵיוָתָא', sound: 'khe-va-ta', gloss: 'the beasts', note: 'determined plural' },
          { form: 'רַבְרְבָתָא', sound: 'rav-re-va-ta', gloss: 'the great', note: 'attributive adjective, determined plural' },
          { form: 'דִּי אִנִּין אַרְבַּע', sound: 'dee in-neen ar-ba', gloss: 'which are four', note: 'relative particle with pronoun and numeral' },
        ],
      },
      {
        title: 'Four kings',
        body: 'The subject switches to kings, and the predicate is a Peal imperfect. The phrase מִן אַרְעָא marks the source.',
        lines: [
          { form: 'אַרְבְּעָה מַלְכִין', sound: 'ar-be-a mal-kheen', gloss: 'four kings', note: 'numeral with absolute plural noun' },
          { form: 'יְקוּמוּן', sound: 'ye-qu-mun', gloss: 'will arise', note: 'Peal imperfect, third masculine plural with nun' },
          { form: 'מִן אַרְעָא', sound: 'min ar-a', gloss: 'from the earth', note: 'preposition with determined noun' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the demonstrative אִלֵּין point to?', answer: 'The beasts just described, the determined plural חֵיוָתָא.' },
      { prompt: 'How does רַבְרְבָתָא agree with חֵיוָתָא?', answer: 'It is a determined plural adjective agreeing with the determined plural noun it follows.' },
    ],
  },
  {
    slug: 'res-more4-daniel-7-20',
    title: 'The Horn and the Relative Clause',
    aim: 'You will be able to read the relative clause with דִּי and the participle מְמַלִּל in Daniel 7:20.',
    practices: ['Identify the relative particle דִּי and what it introduces', 'Find the participle that describes the horn\'s speech'],
    passage: { reference: 'Daniel 7:20', href: '/word/read?book=Daniel&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Relative clauses and participles', body: 'The particle דִּי links a clause to a preceding noun. In this verse it appears twice: once after קַרְנַיָּא and once after וְאָחֳרִי. The verb סִלְקַת is a Peal perfect, third feminine singular, agreeing with the feminine noun קַרְנָא, the horn. The form מְמַלִּל is a Peal participle, active, describing the mouth as speaking. The noun חֶזְוַהּ carries a possessive suffix, so it is in the construct state.' },
    ],
    steps: [
      {
        title: 'The horns and the one that rose',
        body: 'The verse names the horns and then singles out one of them with a relative clause. The particle דִּי introduces the clause, and the verb inside it is a Peal perfect.',
        lines: [
          { form: 'קַרְנַיָּא', sound: 'qar-nai-ya', gloss: 'the horns', note: 'determined plural' },
          { form: 'דִּי', sound: 'dee', gloss: 'which', note: 'relative particle' },
          { form: 'סִלְקַת', sound: 'sil-qat', gloss: 'it came up', note: 'Peal perfect 3fs' },
        ],
      },
      {
        title: 'The mouth that speaks',
        body: 'The second half describes the horn with a participle. The participle מְמַלִּל is active and governs the object רַבְרְבָן.',
        lines: [
          { form: 'מְמַלִּל', sound: 'me-mal-lil', gloss: 'speaking', note: 'Peal participle active' },
          { form: 'רַבְרְבָן', sound: 'rav-re-van', gloss: 'great things' },
          { form: 'וְחֶזְוַהּ', sound: 've-khez-va', gloss: 'and its appearance', note: 'noun with possessive suffix, construct state' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the particle דִּי do in this verse?', answer: 'It introduces a relative clause, linking the clause to the preceding noun.' },
      { prompt: 'What kind of verb form is מְמַלִּל?', answer: 'It is a Peal participle, active, describing the mouth as speaking.' },
    ],
  },
  {
    slug: 'res-more4-daniel-3-10',
    title: 'All Peoples and the Imperfect',
    aim: 'You will be able to read the universal clause with כָל אֱנָשׁ דִּי and the imperfect verbs that follow it in Daniel 3:10.',
    practices: ['Recognise the universal formula כָל אֱנָשׁ דִּי', 'Identify the imperfect verbs יִפֵּל and יִסְגֻּד'],
    passage: { reference: 'Daniel 3:10', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'The universal relative clause', body: 'The decree is stated with a general formula: כָל אֱנָשׁ דִּי, every person who. The particle דִּי introduces the relative clause, and the verb יִשְׁמַע is an imperfect. The main clause then gives the consequence with the imperfects יִפֵּל and יִסְגֻּד. The noun לְצֶלֶם is in the construct state and is followed by דַּהֲבָא.' },
    ],
    steps: [
      {
        title: 'Every person who hears',
        body: 'The formula begins with the universal noun and continues with a relative clause. The imperfect יִשְׁמַע states what the person does when the music sounds.',
        lines: [
          { form: 'כָל אֱנָשׁ', sound: 'khal e-nash', gloss: 'every person' },
          { form: 'דִּי', sound: 'dee', gloss: 'who', note: 'relative particle' },
          { form: 'יִשְׁמַע', sound: 'yish-ma', gloss: 'he hears', note: 'Peal imperfect 3ms' },
        ],
      },
      {
        title: 'He falls and worships',
        body: 'The consequence is expressed with two imperfect verbs joined by waw. The object of worship is a construct phrase.',
        lines: [
          { form: 'יִפֵּל', sound: 'yip-pel', gloss: 'he falls', note: 'Peal imperfect 3ms' },
          { form: 'וְיִסְגֻּד', sound: 've-yis-gud', gloss: 'and he worships', note: 'Peal imperfect 3ms' },
          { form: 'לְצֶלֶם', sound: 'lets-se-lem', gloss: 'to the image', note: 'noun construct' },
          { form: 'דַּהֲבָא', sound: 'da-ha-va', gloss: 'of gold', note: 'determined' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the formula כָל אֱנָשׁ דִּי express?', answer: 'It expresses a universal condition: every person who.' },
      { prompt: 'What kind of verb forms are יִפֵּל and יִסְגֻּד?', answer: 'Both are Peal imperfect, third masculine singular.' },
    ],
  },
  {
    slug: 'res-more4-daniel-3-11',
    title: 'Whoever Does Not Fall',
    aim: 'You will be able to read the indefinite clause וּמַן דִּי לָא and the penalty clause with יִתְרְמֵא in Daniel 3:11.',
    practices: ['Recognise the indefinite formula וּמַן דִּי לָא', 'Identify the penalty verb יִתְרְמֵא and its object'],
    passage: { reference: 'Daniel 3:11', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Indefinite relative and penalty', body: 'The verse opens with an indefinite formula: וּמַן דִּי לָא, and whoever does not. The particle דִּי introduces the relative clause, and the negative לָא precedes the imperfect verbs יִפֵּל and יִסְגֻּד. The penalty is stated with the verb יִתְרְמֵא, an Ithpeel imperfect, which is passive in form. The place of the penalty is a construct phrase, לְגוֹא אַתּוּן נוּרָא יָקִדְתָּא.' },
    ],
    steps: [
      {
        title: 'Whoever does not fall',
        body: 'The indefinite formula names any person who fails the condition. The negative לָא stands before the two imperfect verbs.',
        lines: [
          { form: 'וּמַן', sound: 'u-man', gloss: 'and whoever' },
          { form: 'דִּי לָא', sound: 'dee la', gloss: 'who not', note: 'relative particle with negative' },
          { form: 'יִפֵּל', sound: 'yip-pel', gloss: 'he falls', note: 'Peal imperfect 3ms' },
        ],
      },
      {
        title: 'He is thrown into the furnace',
        body: 'The penalty clause uses an Ithpeel imperfect, which is passive. The destination is a construct phrase ending in a determined adjective.',
        lines: [
          { form: 'יִתְרְמֵא', sound: 'yit-re-me', gloss: 'he is thrown', note: 'Ithpeel imperfect 3ms, passive' },
          { form: 'לְגוֹא', sound: 'le-go', gloss: 'into the midst of', note: 'noun construct' },
          { form: 'אַתּוּן נוּרָא יָקִדְתָּא', sound: 'at-tun nu-ra ya-qid-ta', gloss: 'the burning fiery furnace' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the formula וּמַן דִּי לָא introduce?', answer: 'It introduces an indefinite relative clause: and whoever does not.' },
      { prompt: 'What kind of verb form is יִתְרְמֵא?', answer: 'It is an Ithpeel imperfect, third masculine singular, passive in form.' },
    ],
  },
  {
    slug: 'res-more4-daniel-2-32',
    title: 'The Head of Gold',
    aim: 'You will be able to read the description of the statue in Daniel 2:32 and explain how the suffixed noun and the linker דִּי work.',
    practices: ['Identify the determined state of צַלְמָא', 'Explain the suffix on רֵאשֵׁהּ'],
    passage: { reference: 'Daniel 2:32', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Determined noun and suffixed noun', body: 'The verse opens with the determined noun צַלְמָא, marked by the final aleph. The next word, רֵאשֵׁהּ, carries a third person masculine singular suffix, so it is in the construct state and means \'its head\'. The linker דִּי joins each part of the statue to its metal. A noun linked by דִּי is a genitive phrase, not a construct chain.' },
    ],
    steps: [
      {
        title: 'The statue and its head',
        body: 'The first two words name the whole and its part. The determined form stands first, then the noun with the possessive suffix.',
        lines: [
          { form: 'הוּא', sound: 'hu', gloss: 'it', note: 'independent pronoun' },
          { form: 'צַלְמָא', sound: 'tsal-ma', gloss: 'the statue', note: 'determined by the final aleph' },
          { form: 'רֵאשֵׁהּ', sound: 're-sheh', gloss: 'its head', note: 'construct with third person suffix' },
        ],
      },
      {
        title: 'The metals joined by דִּי',
        body: 'Each metal is introduced by the linker דִּי. The body parts that follow also carry suffixes.',
        lines: [
          { form: 'דִּי דְהַב טָב', sound: 'dee de-hav tav', gloss: 'of good gold', note: 'genitive phrase with דִּי' },
          { form: 'חֲדוֹהִי', sound: 'kha-do-hee', gloss: 'its breast', note: 'plural with suffix' },
          { form: 'וּדְרָעוֹהִי', sound: 'ud-ra-o-hee', gloss: 'and its arms', note: 'plural with suffix' },
          { form: 'דִּי כְסַף', sound: 'dee khe-saf', gloss: 'of silver', note: 'genitive phrase with דִּי' },
        ],
      },
    ],
    checks: [
      { prompt: 'What marks צַלְמָא as determined?', answer: 'The final aleph, the emphatic ending.' },
      { prompt: 'Why is רֵאשֵׁהּ in the construct state?', answer: 'It carries the third person masculine singular suffix, so it is construct, not determined.' },
    ],
  },
  {
    slug: 'res-more4-daniel-3-20',
    title: 'Two Infinitive Constructs',
    aim: 'You will be able to read the command in Daniel 3:20 and explain the two infinitive constructs that follow the verb.',
    practices: ['Find the Pael infinitive construct', 'Find the Peal infinitive construct'],
    passage: { reference: 'Daniel 3:20', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Purpose after the verb', body: 'The verb אֲמַר introduces a command. Two infinitive constructs follow with the preposition ל, and both express purpose. The first, לְכַפָּתָה, is Pael and means \'to bind\'. The second, לְמִרְמֵא, is Peal and means \'to throw\'. The infinitive construct does not change for person or number.' },
    ],
    steps: [
      {
        title: 'The men and the command',
        body: 'The subject is described before the verb comes. The noun בְחַיְלֵהּ carries a suffix and is construct.',
        lines: [
          { form: 'וּלְגֻבְרִין', sound: 'ul-guv-reen', gloss: 'and to the men', note: 'plural with preposition' },
          { form: 'גִּבָּרֵי חַיִל', sound: 'gib-ba-re kha-yil', gloss: 'mighty men', note: 'construct chain' },
          { form: 'דִּי בְחַיְלֵהּ', sound: 'dee ve-khay-leh', gloss: 'of his army', note: 'construct with suffix after דִּי' },
          { form: 'אֲמַר', sound: 'a-mar', gloss: 'he said', note: 'Peal perfect' },
        ],
      },
      {
        title: 'The two purposes',
        body: 'Both infinitives are prefixed with ל. The first is Pael, the second Peal. The furnace is named at the end.',
        lines: [
          { form: 'לְכַפָּתָה', sound: 'le-khap-pa-ta', gloss: 'to bind', note: 'Pael infinitive construct' },
          { form: 'לְמִרְמֵא', sound: 'le-mir-me', gloss: 'to throw', note: 'Peal infinitive construct' },
          { form: 'לְאַתּוּן נוּרָא יָקִדְתָּא', sound: 'le-at-tun nu-ra ya-qid-ta', gloss: 'into the burning furnace', note: 'determined nouns' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form is the Pael infinitive construct?', answer: 'לְכַפָּתָה, meaning \'to bind\'.' },
      { prompt: 'Which form is the Peal infinitive construct?', answer: 'לְמִרְמֵא, meaning \'to throw\'.' },
    ],
  },
  {
    slug: 'res-more4-daniel-4-12',
    title: 'The Stump Left in the Earth',
    aim: 'You will be able to read the command about the stump in Daniel 4:12 and explain the plural imperative and the nouns left absolute.',
    practices: ['Identify the plural imperative שְׁבֻקוּ', 'Explain why פַרְזֶל and נְחָשׁ stay absolute'],
    passage: { reference: 'Daniel 4:12', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Imperative and absolute nouns', body: 'Daniel 4:12 is ESV Daniel 4:15. The plural imperative שְׁבֻקוּ is Peal and means \'leave\'. Its vowel looks passive but the form is active. The nouns פַרְזֶל and נְחָשׁ stand absolute after דִּי, without the emphatic ending. The determined nouns בְּאַרְעָא and בְּדִתְאָא carry the final aleph.' },
    ],
    steps: [
      {
        title: 'The stump and the command',
        body: 'The verse begins with the stump and its roots. The command to leave it comes in the earth.',
        lines: [
          { form: 'בְּרַם', sound: 'be-ram', gloss: 'but', note: 'conjunction' },
          { form: 'עִקַּר שָׁרְשׁוֹהִי', sound: 'ik-kar shar-sho-hee', gloss: 'the stump of its roots', note: 'construct with suffix' },
          { form: 'בְּאַרְעָא', sound: 'be-ar-a', gloss: 'in the earth', note: 'determined noun' },
          { form: 'שְׁבֻקוּ', sound: 'she-vu-qu', gloss: 'leave', note: 'Peal imperative plural' },
        ],
      },
      {
        title: 'Iron, bronze, and the grass',
        body: 'The bonds are named with absolute nouns after דִּי. The grass is determined and joined by a construct.',
        lines: [
          { form: 'וּבֶאֱסוּר דִּי פַרְזֶל וּנְחָשׁ', sound: 'u-ve-e-sur dee far-zel u-ne-khash', gloss: 'and in a bond of iron and bronze', note: 'absolute nouns after דִּי' },
          { form: 'בְּדִתְאָא', sound: 'be-dit-a', gloss: 'in the grass', note: 'determined noun' },
          { form: 'בַּעֲשַׂב אַרְעָא', sound: 'ba-a-shav ar-a', gloss: 'with the herb of the earth', note: 'construct chain' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the form and meaning of שְׁבֻקוּ?', answer: 'It is a Peal plural imperative meaning \'leave\'.' },
      { prompt: 'Why are פַרְזֶל and נְחָשׁ absolute?', answer: 'They follow דִּי and have no emphatic ending, so they stay absolute.' },
    ],
  },
  {
    slug: 'res-more4-daniel-6-20',
    title: 'The king rises at dawn',
    aim: 'You will be able to read the temporal phrase and the loanword for dawn in this verse.',
    practices: ['Identify the determined state of the two nouns', 'Read the time phrase aloud'],
    passage: { reference: 'Daniel 6:20', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Time phrase and a loanword', body: 'The verse opens with the adverb בֵּאדַיִן, then names the king. The time of day is given by the phrase בִּשְׁפַּרְפָּרָא, a noun in the determined state with the prefixed preposition bet. The word נָגְהָא means brightness or dawn-light, and it too is determined by its final aleph. Aramaic has no definite article; the determined state is marked by that final aleph alone.' },
    ],
    steps: [
      {
        title: 'The time phrase',
        body: 'The preposition bet is prefixed to the determined noun שְׁפַרְפָּרָא. The phrase marks the hour when the king gets up.',
        lines: [
          { form: 'בֵּאדַיִן', sound: 'be-a-dai-yin', gloss: 'then', note: 'adverb of time' },
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', note: 'determined by final aleph' },
          { form: 'בִּשְׁפַּרְפָּרָא', sound: 'bish-par-pa-ra', gloss: 'at dawn', note: 'preposition bet plus determined noun' },
        ],
      },
      {
        title: 'Brightness and the pit',
        body: 'The noun נָגְהָא names the light of early morning. The verse then gives the place the king goes, the pit of the lions.',
        lines: [
          { form: 'בְּנָגְהָא', sound: 'be-nag-ha', gloss: 'at the brightness', note: 'loanword, determined' },
          { form: 'לְגֻבָּא', sound: 'le-gub-ba', gloss: 'to the pit', note: 'preposition lamed plus determined noun' },
          { form: 'דִי אַרְיָוָתָא', sound: 'dee ar-ya-va-ta', gloss: 'of the lions', note: 'genitive phrase with di' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is the determined state of בִּשְׁפַּרְפָּרָא marked?', answer: 'By the final aleph, since Aramaic has no definite article.' },
      { prompt: 'What does the phrase בְּנָגְהָא tell you about the time?', answer: 'It names the brightness of dawn, the hour when the king rises.' },
    ],
  },
  {
    slug: 'res-more4-daniel-6-21',
    title: 'The king cries to Daniel',
    aim: 'You will be able to read the infinitive construct with its suffix and the speech frame in this verse.',
    practices: ['Parse the infinitive construct with suffix', 'Find the speech frame verbs'],
    passage: { reference: 'Daniel 6:21', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Infinitive construct with a suffix', body: 'The verse begins with the preposition kaf prefixed to an infinitive construct, וּכְמִקְרְבֵהּ, meaning and when he came near. The infinitive construct takes a pronominal suffix that marks its subject. The speech frame follows with the Peal participle עָנֵה and the verb אָמַר. The king addresses Daniel as a servant of the Living One, the title the king gives Daniel.' },
    ],
    steps: [
      {
        title: 'Coming near the pit',
        body: 'The prefixed kaf plus the infinitive construct forms a temporal clause. The suffix on the infinitive points back to the king.',
        lines: [
          { form: 'וּכְמִקְרְבֵהּ', sound: 'u-khe-miq-re-veh', gloss: 'and when he came near', note: 'kaf plus infinitive construct with 3ms suffix' },
          { form: 'לְגֻבָּא', sound: 'le-gub-ba', gloss: 'to the pit', note: 'determined noun' },
          { form: 'בְּקָל', sound: 'be-qal', gloss: 'with a voice', note: 'absolute state' },
        ],
      },
      {
        title: 'The king speaks',
        body: 'The participle עָנֵה introduces the speech, and אָמַר carries it forward. The king calls Daniel servant of the living God.',
        lines: [
          { form: 'עָנֵה מַלְכָּא וְאָמַר', sound: 'a-ne mal-ka ve-a-mar', gloss: 'the king answered and said', note: 'Peal participle with finite verb' },
          { form: 'עֲבֵד אֱלָהָא חַיָּא', sound: 'a-ved e-la-ha khai-ya', gloss: 'servant of the living God', note: 'construct chain with the adjective חַיָּא' },
          { form: 'לְשֵׁיזָבוּתָךְ', sound: 'le-shee-za-vu-takh', gloss: 'to deliver you', note: 'infinitive construct with 2ms suffix' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the suffix on וּכְמִקְרְבֵהּ mark?', answer: 'The subject of the infinitive, the king who came near.' },
      { prompt: 'Which form is the Peal participle in this verse?', answer: 'עָנֵה, the participle that introduces the king\'s speech.' },
    ],
  },
  {
    slug: 'res-more4-ezra-6-13',
    title: 'The officials carry out the decree',
    aim: 'You will be able to read the adverb of exactness and the closing verb of this verse.',
    practices: ['Locate the adverb of manner', 'Read the final clause in order'],
    passage: { reference: 'Ezra 6:13', href: '/word/read?book=Ezra&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Adverb and clause order', body: 'The verse names the governor and his companions as the subject. The phrase לָקֳבֵל דִּי introduces the ground for their action, the letter Darius the king had sent. The adverb אָסְפַּרְנָא states that they acted exactly and promptly. The verse closes with the verb עֲבַדוּ, a Peal perfect third person masculine plural, and the adverb stands just before it.' },
    ],
    steps: [
      {
        title: 'The subject and the ground',
        body: 'The subject is the governor and his companions. The clause with לָקֳבֵל דִּי gives the reason they act.',
        lines: [
          { form: 'אֱדַיִן', sound: 'e-dai-yin', gloss: 'then', note: 'adverb of time' },
          { form: 'פַּחַת עֲבַר נַהֲרָה', sound: 'pa-khat a-var na-ha-ra', gloss: 'the governor of Beyond the River', note: 'construct chain' },
          { form: 'לָקֳבֵל דִּי שְׁלַח דָּרְיָוֶשׁ מַלכָּא', sound: 'la-qo-vel dee she-lakh da-re-ya-vesh mal-ka', gloss: 'according to what Darius the king had sent', note: 'conjunction with di' },
        ],
      },
      {
        title: 'Acting exactly',
        body: 'The adverb אָסְפַּרְנָא describes the manner of the action. The verb עֲבַדוּ closes the verse and agrees with the plural subject.',
        lines: [
          { form: 'כְּנֵמָא', sound: 'ke-ne-ma', gloss: 'accordingly', note: 'adverb of manner' },
          { form: 'אָסְפַּרְנָא', sound: 'as-par-na', gloss: 'exactly, promptly', note: 'adverb' },
          { form: 'עֲבַדוּ', sound: 'a-va-du', gloss: 'they did', note: 'Peal perfect 3mp' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the adverb אָסְפַּרְנָא add to the clause?', answer: 'It states that the officials acted exactly and promptly.' },
      { prompt: 'What is the person and number of עֲבַדוּ?', answer: 'Third person masculine plural, a Peal perfect agreeing with the plural subject.' },
    ],
  },
  {
    slug: 'res-more4-ezra-6-9',
    title: 'The Relative Clause with לָא',
    aim: 'Recognize the relative clause דִּי לָא שָׁלוּ and the Ithpeel participle מִתְיְהֵב in Ezra 6:9.',
    practices: ['Find the relative clause introduced by דִּי.', 'Identify the participle מִתְיְהֵב and its stem.'],
    passage: { reference: 'Ezra 6:9', href: '/word/read?book=Ezra&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Relative clause and Ithpeel participle', body: 'The word דִּי introduces a relative clause. Here דִּי לָא שָׁלוּ means \'that they did not neglect\'. The form שָׁלוּ is a Peal perfect, third person masculine plural, and the negative לָא stands before it. The form מִתְיְהֵב is an Ithpeel participle, masculine singular, meaning \'is given\'. It follows the relative particle דִּי and describes what is to be supplied day by day.' },
    ],
    steps: [
      {
        title: 'The negative relative clause',
        body: 'The particle דִּי links the clause to what comes before it. The negative לָא precedes the verb. The verb שָׁלוּ is a Peal perfect, third person masculine plural.',
        lines: [
          { form: 'דִי', sound: 'dee', gloss: 'that', note: 'relative particle' },
          { form: 'לָא', sound: 'la', gloss: 'not', note: 'negative particle' },
          { form: 'שָׁלוּ', sound: 'sha-lu', gloss: 'they neglected', note: 'Peal perfect, third masculine plural' },
        ],
      },
      {
        title: 'The Ithpeel participle',
        body: 'The form מִתְיְהֵב is an Ithpeel participle. The Ithpeel stem carries a reflexive or passive sense. Here it means \'is given\' and stands after the relative particle דִּי.',
        lines: [
          { form: 'מִתְיְהֵב', sound: 'mit-ye-hev', gloss: 'is given', note: 'Ithpeel participle, masculine singular' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem and conjugation is the form מִתְיְהֵב?', answer: 'It is an Ithpeel participle, masculine singular, meaning \'is given\'.' },
      { prompt: 'What does the clause דִּי לָא שָׁלוּ mean, and what is the verb form?', answer: 'It means \'that they did not neglect\'. The verb שָׁלוּ is a Peal perfect, third masculine plural, negated by לָא.' },
    ],
  },
  {
    slug: 'res-more4-ezra-7-16',
    title: 'Relative Clause and Freewill Offering',
    aim: 'Recognize the relative clause דִּי תְהַשְׁכַּח and the participle מִתְנַדְּבִין in Ezra 7:16.',
    practices: ['Locate the relative clause introduced by דִּי.', 'Identify the participle מִתְנַדְּבִין and its stem.'],
    passage: { reference: 'Ezra 7:16', href: '/word/read?book=Ezra&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Relative clause and participle', body: 'The particle דִּי introduces a relative clause here: דִּי תְהַשְׁכַּח, \'that you find\'. The verb תְהַשְׁכַּח is a Haphel imperfect, second person masculine singular. The form מִתְנַדְּבִין is an Ithpaal participle, masculine plural, meaning \'offering freely\'. It describes the people and the priests who give willingly.' },
    ],
    steps: [
      {
        title: 'The relative clause',
        body: 'The particle דִּי links the clause to the silver and gold mentioned before it. The verb תְהַשְׁכַּח is a Haphel imperfect, second person masculine singular, meaning \'you find\'.',
        lines: [
          { form: 'דִּי', sound: 'dee', gloss: 'that', note: 'relative particle' },
          { form: 'תְהַשְׁכַּח', sound: 'te-hash-kakh', gloss: 'you find', note: 'Haphel imperfect, second masculine singular' },
        ],
      },
      {
        title: 'The Ithpaal participle',
        body: 'The form מִתְנַדְּבִין is an Ithpaal participle, masculine plural. It means \'offering freely\' and describes the people and the priests. The noun עַמָּא is determined by its final aleph.',
        lines: [
          { form: 'עַמָּא', sound: 'am-ma', gloss: 'the people', note: 'noun determined' },
          { form: 'מִתְנַדְּבִין', sound: 'mit-nad-veen', gloss: 'offering freely', note: 'Ithpaal participle, masculine plural' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem and conjugation is the form תְהַשְׁכַּח?', answer: 'It is a Haphel imperfect, second person masculine singular, meaning \'you find\'.' },
      { prompt: 'What does the participle מִתְנַדְּבִין mean, and what stem is it?', answer: 'It is an Ithpaal participle, masculine plural, meaning \'offering freely\'.' },
    ],
  },
  {
    slug: 'res-more4-ezra-7-19',
    title: 'The Vessels That Are Given',
    aim: 'Recognize the Ithpeel participle מִתְיַהֲבִין and the relative clause מָאנַיָּא דִּי in Ezra 7:19.',
    practices: ['Identify the determined noun מָאנַיָּא.', 'Identify the participle מִתְיַהֲבִין and its stem.'],
    passage: { reference: 'Ezra 7:19', href: '/word/read?book=Ezra&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Determined noun and Ithpeel participle', body: 'The noun מָאנַיָּא is determined by its final aleph, the emphatic ending. Aramaic has no definite article. The particle דִּי follows and introduces a relative clause. The form מִתְיַהֲבִין is an Ithpeel participle, masculine plural, meaning \'are given\'. It agrees with the plural noun מָאנַיָּא.' },
    ],
    steps: [
      {
        title: 'The determined noun',
        body: 'The noun מָאנַיָּא means \'the vessels\'. Its determined state is marked by the final aleph. The particle דִּי follows it and introduces the relative clause.',
        lines: [
          { form: 'וּמָאנַיָּא', sound: 'u-ma-na-ya', gloss: 'and the vessels', note: 'noun determined, masculine plural' },
          { form: 'דִּי', sound: 'dee', gloss: 'that', note: 'relative particle' },
        ],
      },
      {
        title: 'The Ithpeel participle',
        body: 'The form מִתְיַהֲבִין is an Ithpeel participle, masculine plural. It means \'are given\' and agrees with the plural noun מָאנַיָּא. The phrase לְפָלְחָן בֵּית means \'for the service of the house\'.',
        lines: [
          { form: 'מִתְיַהֲבִין', sound: 'mit-ya-ha-veen', gloss: 'are given', note: 'Ithpeel participle, masculine plural' },
          { form: 'לְפָלְחָן', sound: 'le-fal-khan', gloss: 'for the service of', note: 'noun construct' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is the noun מָאנַיָּא marked as determined?', answer: 'By its final aleph, the emphatic ending. Aramaic has no definite article.' },
      { prompt: 'What stem and conjugation is the form מִתְיַהֲבִין?', answer: 'It is an Ithpeel participle, masculine plural, meaning \'are given\'.' },
    ],
  },
  {
    slug: 'res-more4-daniel-4-23',
    title: 'The Infinitive with Its Object',
    aim: 'Recognize the Peal infinitive construct and the object that follows it.',
    practices: ['Find the infinitive construct in the verse', 'Identify the object of the infinitive'],
    passage: { reference: 'Daniel 4:23', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Infinitive construct with a noun object', body: 'The form לְמִשְבַּק is a Peal infinitive construct with the preposition ל prefixed. It is active, not passive. Its object is the noun עִקַּר, which stands in the construct state before the suffix on שָרְשוֹהִי. The infinitive names the action that the decree commands. Daniel 4:23 is ESV Daniel 4:26.' },
    ],
    steps: [
      {
        title: 'The infinitive and its preposition',
        body: 'The preposition ל attaches to the infinitive construct to express purpose or result. The infinitive keeps the Peal pattern and is active. It governs the noun that follows as its object.',
        lines: [
          { form: 'לְמִשְׁבַּק', sound: 'lemish-baq', gloss: 'to leave', note: 'Peal infinitive construct with prefixed lamed' },
          { form: 'עִקַּר', sound: 'ik-kar', gloss: 'root', note: 'noun construct, object of the infinitive' },
        ],
      },
      {
        title: 'The noun linked by דִּי',
        body: 'The word דִּי links the root to the tree. This is a genitive phrase, not a construct chain, because the linker stands between the nouns. The determined noun אִילָנָא closes the phrase.',
        lines: [
          { form: 'שָׁרְשׁוֹהִי', sound: 'shor-sho-hee', gloss: 'its roots', note: 'noun with possessive suffix, construct state' },
          { form: 'דִּי אִילָנָא', sound: 'dee ee-la-na', gloss: 'of the tree', note: 'genitive phrase with the determined noun' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the object of the infinitive לְמִשְבַּק?', answer: 'The noun עִקַּר, followed by the suffixed form שָרְשוֹהִי.' },
      { prompt: 'Is דִּי אִילָנָא a construct chain?', answer: 'No. The linker דִּי stands between the words, so it is a genitive phrase.' },
    ],
  },
]
