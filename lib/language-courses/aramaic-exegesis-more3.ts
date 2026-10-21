import type { CourseLesson } from './types'

export const aramaicExegesisMore3Lessons: CourseLesson[] = [
  {
    slug: 'exe-more3-daniel-2-27',
    title: 'The negated participle with an infinitive',
    aim: 'See how the Aramaic says the wise men are not able to show the mystery.',
    practices: ['Find the negated participle and the infinitive that follows it.', 'Explain what the negation does to the whole phrase.'],
    passage: { reference: 'Daniel 2:27', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Negation of ability', body: 'The word לָא comes before the participle יָכְלִין, \'are able\', and the infinitive לְהַחֲוָיָה, \'to show\', completes it. The whole phrase means \'are not able to show\'. The negation applies to the ability, not to the showing alone.' },
    ],
    steps: [
      {
        title: 'The negated participle',
        body: 'לָא יָכְלִין is a negated participle, \'they are not able\'. The participle carries the sense of a present state.',
        lines: [
          { form: 'לָא', sound: 'la', gloss: 'not', href: '/lexicon/H3809?language=aramaic' },
          { form: 'יָכְלִין', sound: 'ya-khleen', gloss: 'are able', href: '/lexicon/H3202?language=aramaic' },
        ],
      },
      {
        title: 'The infinitive that completes it',
        body: 'The infinitive לְהַחֲוָיָה, \'to show\', depends on יָכְלִין. Together they mean \'are not able to show\'.',
        lines: [
          { form: 'לְהַחֲוָיָה', sound: 'le-ha-kha-va-yah', gloss: 'to show', href: '/lexicon/H2324?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the negation לָא negate in this clause?', answer: 'It negates the participle יָכְלִין, so the whole phrase means \'are not able\'.' },
      { prompt: 'Which word completes the sense of יָכְלִין?', answer: 'The infinitive לְהַחֲוָיָה, \'to show\', completes it.' },
    ],
  },
  {
    slug: 'exe-more3-daniel-2-35',
    title: 'The comparison with כְּ',
    aim: 'Notice how the prefixed כְּ makes a comparison with the summer threshing floors.',
    practices: ['Identify the prefixed כְּ on the noun.', 'State what is being compared.'],
    passage: { reference: 'Daniel 2:35', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'The prefixed כְּ', body: 'The word כְּעוּר begins with the preposition כְּ, \'like\', written on the noun. The phrase כְּעוּר מִן אִדְּרֵי קַיִט means \'like chaff from the summer threshing floors\'. The כְּ marks the comparison; the min phrase tells the source.' },
    ],
    steps: [
      {
        title: 'The prefixed preposition',
        body: 'כְּעוּר is one word: the preposition כְּ plus the noun עוּר, \'chaff\'. The prefix is not a separate word.',
        lines: [
          { form: 'כְּעוּר', sound: 'ke-oor', gloss: 'like chaff', note: 'כְּ \'like\' prefixed to עוּר \'chaff\'.', href: '/lexicon/H5784?language=aramaic' },
        ],
      },
      {
        title: 'The phrase compared',
        body: 'The min phrase מִן אִדְּרֵי קַיִט, \'from the summer threshing floors\', names what the chaff is compared to.',
        lines: [
          { form: 'מִן', sound: 'min', gloss: 'from', href: '/lexicon/H4481?language=aramaic' },
          { form: 'אִדְּרֵי', sound: 'id-rey', gloss: 'threshing floors', href: '/lexicon/H147?language=aramaic' },
          { form: 'קַיִט', sound: 'ka-yit', gloss: 'summer', href: '/lexicon/H7007?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the כְּ on כְּעוּר do?', answer: 'It marks a comparison: \'like chaff\'.' },
      { prompt: 'What does the min phrase add to the comparison?', answer: 'It names the source, \'from the summer threshing floors\'.' },
    ],
  },
  {
    slug: 'exe-more3-daniel-2-46',
    title: 'Posture and action in sequence',
    aim: 'See how the prepositional phrase of posture is followed by a second verb.',
    practices: ['Find the prepositional phrase that describes the posture.', 'Note the verb that continues the action.'],
    passage: { reference: 'Daniel 2:46', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Posture then action', body: 'The clause נְפַל עַל אַנְפּוֹהִי סְגִד has a verb of falling, a prepositional phrase of posture, and then a second verb סְגִד. The phrase עַל אַנְפּוֹהִי, \'on his face\', tells the position; סְגִד continues the action, \'did homage\'.' },
    ],
    steps: [
      {
        title: 'The posture phrase',
        body: 'עַל אַנְפּוֹהִי is a prepositional phrase: \'on his face\'. It follows the verb נְפַל, \'he fell\'.',
        lines: [
          { form: 'נְפַל', sound: 'ne-fal', gloss: 'he fell', href: '/lexicon/H5308?language=aramaic' },
          { form: 'עַל', sound: 'al', gloss: 'on', href: '/lexicon/H5922?language=aramaic' },
          { form: 'אַנְפּוֹהִי', sound: 'an-po-hee', gloss: 'his face', href: '/lexicon/H600?language=aramaic' },
        ],
      },
      {
        title: 'The second verb',
        body: 'סְגִד follows the posture phrase and adds the act of homage.',
        lines: [
          { form: 'סְגִד', sound: 'se-gid', gloss: 'he did homage', href: '/lexicon/H5457?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which phrase tells the posture of the king?', answer: 'עַל אַנְפּוֹהִי, \'on his face\'.' },
      { prompt: 'What does the verb סְגִד add after the posture phrase?', answer: 'It adds the act of homage that follows the falling.' },
    ],
  },
  {
    slug: 'exe-more3-daniel-2-48',
    title: 'The Haphel and the object suffix',
    aim: 'See how the Haphel verb with an object suffix states what the king gave Daniel.',
    practices: ['Identify the Haphel verb and its object suffix.', 'Explain the sense of the Haphel in this clause.'],
    passage: { reference: 'Daniel 2:48', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Haphel with suffix', body: 'The verb וְהַשְׁלְטֵהּ is Haphel of שלט, \'to rule\', with the object suffix הּ, \'him\'. The Haphel makes it causative: \'he gave him rule\'. The suffix marks Daniel as the one who receives the rule.' },
    ],
    steps: [
      {
        title: 'The causative verb',
        body: 'The Haphel prefix הַשְׁלְט makes the verb causative, \'to give rule\'. The form וְהַשְׁלְטֵהּ means \'and he gave him rule\'.',
        lines: [
          { form: 'וְהַשְׁלְטֵהּ', sound: 've-hash-le-teh', gloss: 'and he gave him rule', note: 'Haphel of שלט with the object suffix הּ.', href: '/lexicon/H7981?language=aramaic' },
        ],
      },
      {
        title: 'The object of the rule',
        body: 'The phrase עַל כָּל מְדִינַת, \'over all the province\', tells the scope of the rule given.',
        lines: [
          { form: 'עַל', sound: 'al', gloss: 'over', href: '/lexicon/H5922?language=aramaic' },
          { form: 'כָּל', sound: 'kol', gloss: 'all', href: '/lexicon/H3606?language=aramaic' },
          { form: 'מְדִינַת', sound: 'me-dee-nat', gloss: 'province', href: '/lexicon/H4083?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the Haphel of שלט mean here?', answer: 'It is causative: \'he gave him rule\'.' },
      { prompt: 'What does the suffix on וְהַשְׁלְטֵהּ mark?', answer: 'It marks the person who receives the rule, \'him\'.' },
    ],
  },
  {
    slug: 'exe-more3-daniel-3-5',
    title: 'The plural ending on the verbs of the decree',
    aim: 'See how the Aramaic verbs in the decree carry a plural ending that fixes who must fall and bow.',
    practices: ['Read תִּפְּלוּן and וְתִסְגְּדוּן aloud and note the final syllable.', 'Compare the two verbs and say what they share.'],
    passage: { reference: 'Daniel 3:5', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'The -וּן ending', body: 'Both תִּפְּלוּן and וְתִסְגְּדוּן end in -וּן. That ending marks the second person plural, so the command addresses a group, not one man. The English \'you shall fall down\' hides this; the Aramaic makes the crowd the subject of the order.' },
    ],
    steps: [
      {
        title: 'Hear the ending',
        body: 'The final syllable is -oon, spelled with shureq and final nun. It is the same ending on both verbs.',
        lines: [
          { form: 'תִּפְּלוּן', sound: 'ti-pel-lun', gloss: 'you (plural) shall fall', note: 'pe nun imperfect, second masculine plural', href: '/lexicon/H5308?language=aramaic' },
          { form: 'וְתִסְגְּדוּן', sound: 've-tis-ge-dun', gloss: 'and you (plural) shall do homage', note: 'same ending, prefixed by waw', href: '/lexicon/H5457?language=aramaic' },
        ],
      },
      {
        title: 'Who is addressed',
        body: 'The decree names the sound of the instruments, then turns to the hearers with these two verbs. The plural ending shows the whole assembly is meant.',
        lines: [
          { form: 'קָל קַרְנָא', sound: 'kal kar-na', gloss: 'the sound of the horn', note: 'the signal that triggers the command' },
          { form: 'תִּפְּלוּן וְתִסְגְּדוּן', sound: 'tif-le-oon ve-tis-ge-dun', gloss: 'you shall fall and do homage', note: 'two plural verbs joined by waw' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending -וּן on תִּפְּלוּן show?', answer: 'It marks the verb as second person plural, so a group is addressed.' },
      { prompt: 'How do the two verbs תִּפְּלוּן and וְתִסְגְּדוּן relate in form?', answer: 'Both are second masculine plural imperfects with the same -וּן ending.' },
    ],
  },
  {
    slug: 'exe-more3-daniel-3-12',
    title: 'Setting the mind and paying no heed',
    aim: 'Grasp the Aramaic idiom that says the accused paid no heed to the king.',
    practices: ['Say the phrase לָא שָׂמוּ עליך טְעֵם and give its literal sense.', 'Find the two negated participles that follow it.'],
    passage: { reference: 'Daniel 3:12', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'An idiom of attention', body: 'The phrase לָא שָׂמוּ עליך טְעֵם literally reads \'they did not set mind upon you.\' The verb שָׂמוּ means \'to set\' and טְעֵם means \'command\' or \'mind.\' Together they express disregard: the men paid the king no heed. English \'they pay no attention\' carries the same idea in different words.' },
    ],
    steps: [
      {
        title: 'The pieces of the phrase',
        body: 'The negation comes first, then the verb of setting, then the preposition with its suffix, then the noun.',
        lines: [
          { form: 'לָא', sound: 'la', gloss: 'not', note: 'negates what follows', href: '/lexicon/H3809?language=aramaic' },
          { form: 'שָׂמוּ', sound: 'sa-moo', gloss: 'they set', note: 'plural verb of setting', href: '/lexicon/H7761?language=aramaic' },
          { form: 'טְעֵם', sound: 'te-em', gloss: 'command, mind', note: 'the noun that completes the idiom', href: '/lexicon/H2942?language=aramaic' },
        ],
      },
      {
        title: 'What follows the idiom',
        body: 'The charge continues with two negated participles, spelling out the disregard in action.',
        lines: [
          { form: 'לָא פָלְחִין', sound: 'la fal-kheen', gloss: 'they do not serve', note: 'negated participle' },
          { form: 'לָא סָגְדִין', sound: 'la sag-deen', gloss: 'they do not do homage', note: 'negated participle, closing the charge' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does לָא שָׂמוּ עליך טְעֵם mean literally?', answer: 'They did not set mind upon you, that is, they paid you no heed.' },
      { prompt: 'Which two negated participles spell out the men\'s refusal?', answer: 'לָא פָלְחִין and לָא סָגְדִין, \'they do not serve\' and \'they do not do homage.\'' },
    ],
  },
  {
    slug: 'exe-more3-daniel-3-19',
    title: 'Rage filled and the furnace heated',
    aim: 'Notice how the Aramaic places the subject before the verb to report the king\'s rage.',
    practices: ['Read הִתְמְלִי חֱמָא and name the subject.', 'Find the infinitive that states the purpose of the order.'],
    passage: { reference: 'Daniel 3:19', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Subject before verb', body: 'In הִתְמְלִי חֱמָא the noun חֱמָא, \'rage,\' stands before the verb. The verb is singular and agrees with it. English would say \'his rage was filled\' or \'he was filled with rage\'; the Aramaic lets the emotion be the subject that acts first in the sentence.' },
    ],
    steps: [
      {
        title: 'The clause of rage',
        body: 'The subject comes first, then the verb that reports what happened to it.',
        lines: [
          { form: 'חֱמָא', sound: 'khe-ma', gloss: 'rage', note: 'the subject, placed first', href: '/lexicon/H2528?language=aramaic' },
          { form: 'הִתְמְלִי', sound: 'hit-me-lee', gloss: 'was filled', note: 'singular verb agreeing with rage', href: '/lexicon/H4391?language=aramaic' },
        ],
      },
      {
        title: 'The order that follows',
        body: 'The king speaks, and the infinitive states what is to be done to the furnace.',
        lines: [
          { form: 'עָנֵה וְאָמַר', sound: 'a-ne ve-a-mar', gloss: 'he answered and said', note: 'the speech introduction' },
          { form: 'לְמֵזֵא', sound: 'le-me-ze', gloss: 'to heat', note: 'infinitive expressing the command\'s purpose', href: '/lexicon/H228?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of הִתְמְלִי?', answer: 'חֱמָא, \'rage,\' which stands before the verb and agrees with it.' },
      { prompt: 'What does the infinitive לְמֵזֵא express?', answer: 'It states the purpose of the king\'s order, namely to heat the furnace.' },
    ],
  },
  {
    slug: 'exe-more3-daniel-3-25',
    title: 'Loosed and walking in the fire',
    aim: 'Distinguish the passive participle from the active participle in the king\'s report.',
    practices: ['Read שְׁרַיִן and מַהְלְכִין and say which describes the men and which their action.', 'Point to the word that shows no harm came to them.'],
    passage: { reference: 'Daniel 3:25', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Two participles side by side', body: 'שְׁרַיִן means \'loosed\' and describes the men\'s state; מַהְלְכִין means \'walking\' and describes what they do. The first is passive in sense, the second active. The Aramaic sets the state before the action, so the reader sees freed men who are walking about.' },
    ],
    steps: [
      {
        title: 'State and action',
        body: 'The two participles agree with גֻּבְרִין, \'men,\' and together picture them inside the fire.',
        lines: [
          { form: 'שְׁרַיִן', sound: 'she-ra-yin', gloss: 'loosed', note: 'describes the men\'s state', href: '/lexicon/H8271?language=aramaic' },
          { form: 'מַהְלְכִין', sound: 'mah-le-kheen', gloss: 'walking', note: 'describes what the men are doing', href: '/lexicon/H1981?language=aramaic' },
        ],
      },
      {
        title: 'No harm',
        body: 'The king adds that no hurt has come to them, and then names the fourth figure.',
        lines: [
          { form: 'וַחֲבָל לָא אִיתַי', sound: 'va-kha-val la ee-tai', gloss: 'and there is no harm', note: 'the negative statement of safety' },
          { form: 'דָּמֵה לְבַר', sound: 'da-me le-var', gloss: 'like a son', note: 'the comparison that ends the report' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which participle describes the men\'s state and which their action?', answer: 'שְׁרַיִן, \'loosed,\' gives their state, and מַהְלְכִין, \'walking,\' gives their action.' },
      { prompt: 'What does the king say about harm in the fire?', answer: 'He says וַחֲבָל לָא אִיתַי, that there is no harm.' },
    ],
  },
  {
    slug: 'exe-more3-daniel-3-27',
    title: 'What the fire did not do',
    aim: 'See how a chain of negated perfects reports what the fire failed to do to the three men.',
    practices: ['Read the four negated verbs aloud and note that each is a perfect.', 'Match each negated verb with the thing it says was unaffected.'],
    passage: { reference: 'Daniel 3:27', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Negated perfects in a report', body: 'The verse strings four clauses with לָא and a perfect verb: לָא שְׁלֵט, לָא הִתְחָרַךְ, לָא שְׁנוֹ, לָא עֲדָת. Each states a fact about what the fire did not do. The perfect here presents the outcome as settled, not as a general possibility.' },
    ],
    steps: [
      {
        title: 'The fire had no power',
        body: 'The first negated perfect pairs לָא with שְׁלֵט, a verb for ruling or having power. The clause says the fire did not rule over their bodies.',
        lines: [
          { form: 'לָא שְׁלֵט', sound: 'she-let', gloss: 'it did not rule', note: 'Perfect of שלט with לָא.' },
          { form: 'נוּרָא', sound: 'noo-ra', gloss: 'the fire', href: '/lexicon/H5135?language=aramaic' },
        ],
      },
      {
        title: 'Hair and clothing unaffected',
        body: 'The next negated perfects name the hair and the mantles. הִתְחָרַךְ is a passive-looking form of a verb for singeing; שְׁנוֹ is a perfect of a verb for changing. Both are negated, so the report is that neither happened.',
        lines: [
          { form: 'לָא הִתְחָרַךְ', sound: 'la hit-kha-rakh', gloss: 'it was not singed', note: 'Negated perfect of חרך in a passive-looking form.' },
          { form: 'לָא שְׁנוֹ', sound: 'sh-no', gloss: 'they did not change', note: 'Negated perfect of שנא.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense or aspect do the four negated verbs share?', answer: 'They are all perfects, presenting the outcome as settled.' },
      { prompt: 'What does לָא שְׁלֵט say about the fire?', answer: 'It says the fire did not rule or have power over their bodies.' },
    ],
  },
  {
    slug: 'exe-more3-daniel-4-14',
    title: 'A cry and a command',
    aim: 'Notice how a participle with בְחַיִל introduces the imperatives that follow.',
    practices: ['Read the participle and the two imperatives in sequence.', 'Identify which verbs are commands and which is the cry that introduces them.'],
    passage: { reference: 'Daniel 4:14', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Participle before imperatives', body: 'The verse opens with קָרֵא בְחַיִל, a participle with a phrase meaning \'with strength\'. It describes the one crying out. Then come the commands גֹּדּוּ and קַצִּצוּ. The participle sets the scene; the imperatives give the orders.' },
    ],
    steps: [
      {
        title: 'The one crying out',
        body: 'קָרֵא is a participle, not a finite verb. With בְחַיִל it tells how the cry is made: with strength. Kautzsch notes that such a participle can introduce direct speech.',
        lines: [
          { form: 'קָרֵא בְחַיִל', sound: 'qa-re', gloss: 'crying with strength', note: 'Participle plus prepositional phrase.' },
          { form: 'וְכֵן אָמַר', sound: 've-khen a-mar', gloss: 'and thus he said', note: 'Perfect of אמר introducing the speech.' },
        ],
      },
      {
        title: 'The commands that follow',
        body: 'גֹּדּוּ and קַצִּצוּ are plural imperatives. They command the cutting down of the tree and the cutting off of its branches. The participle has set the scene; these verbs give the orders.',
        lines: [
          { form: 'גֹּדּוּ', sound: 'god-doo', gloss: 'cut down', note: 'Plural imperative of גדד.', href: '/lexicon/H1414?language=aramaic' },
          { form: 'וְקַצִּצוּ', sound: 've-qa-tsi-tsoo', gloss: 'and cut off', note: 'Plural imperative of קצץ.', href: '/lexicon/H7113?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is קָרֵא a finite verb or a participle?', answer: 'It is a participle, describing the one who cries out.' },
      { prompt: 'What mood are גֹּדּוּ and קַצִּצוּ?', answer: 'They are plural imperatives, giving commands.' },
    ],
  },
  {
    slug: 'exe-more3-daniel-5-19',
    title: 'Whom he wished, he killed',
    aim: 'See how the repeated relative clause with הֲוָה and a participle expresses the king\'s arbitrary will.',
    practices: ['Read the four repeated clauses and note the verb forms.', 'Identify the participle in each clause and the auxiliary הֲוָה.'],
    passage: { reference: 'Daniel 5:19', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Relative clause with participle', body: 'The verse repeats דִּי הֲוָה צָבֵא four times. הֲוָה is a form of \'to be\'; צָבֵא is a participle meaning \'willing\' or \'wishing\'. Together they describe whom the king wished to act upon. The main verb that follows each clause is also a participle: קָטֵל, מַחֵא, מָרִים, מַשְׁפִּיל. The construction presents the king\'s will as the sole condition.' },
    ],
    steps: [
      {
        title: 'The repeated relative clause',
        body: 'דִּי הֲוָה צָבֵא introduces each case. The participle צָבֵא is the verb of wishing; הֲוָה supports it. The clause is relative, defining the person by the king\'s will.',
        lines: [
          { form: 'דִּי הֲוָה צָבֵא', sound: 'di ha-va tsa-ve', gloss: 'whom he was wishing', note: 'Relative particle with הֲוָה and participle.' },
          { form: 'הֲוָא קָטֵל', sound: 'ha-va', gloss: 'he was killing', note: 'הֲוָא with participle of קטל.' },
        ],
      },
      {
        title: 'The four outcomes',
        body: 'The four main participles are קָטֵל, מַחֵא, מָרִים, מַשְׁפִּיל. Each is negated or affirmed by the preceding clause. The repetition drives home that the king\'s mere wish determined life and death.',
        lines: [
          { form: 'מָרִים', sound: 'ma-reem', gloss: 'raising up', note: 'Haphel participle of רום.', href: '/lexicon/H7313?language=aramaic' },
          { form: 'מַשְׁפִּיל', sound: 'mash-peel', gloss: 'bringing low', note: 'Haphel participle of שפל.', href: '/lexicon/H8214?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the clause דִּי הֲוָה צָבֵא mean?', answer: 'It means \'whom he wished\' or \'whom he was willing\'.' },
      { prompt: 'What form is צָבֵא?', answer: 'It is a participle, expressing the king\'s willing.' },
    ],
  },
  {
    slug: 'exe-more3-daniel-5-22',
    title: 'You have not humbled your heart',
    aim: 'See how a negated Haphel perfect states what Belshazzar failed to do.',
    practices: ['Read the negated verb and its object.', 'Identify the stem of הַשְׁפֵּלְתְּ and its meaning.'],
    passage: { reference: 'Daniel 5:22', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Negated Haphel perfect', body: 'The clause לָא הַשְׁפֵּלְתְּ לִבְבָךְ uses a negated perfect in the Haphel stem. The Haphel of שפל means \'to bring low\' or \'to humble\'. With לָא it states that Belshazzar did not humble his heart. The perfect presents the failure as a settled fact.' },
    ],
    steps: [
      {
        title: 'The verb and its object',
        body: 'הַשְׁפֵּלְתְּ is a second-person singular perfect in the Haphel. Its object is לִבְבָךְ, \'your heart\'. The negation לָא stands before the verb.',
        lines: [
          { form: 'לָא הַשְׁפֵּלְתְּ', sound: 'hash-pel-t', gloss: 'you did not humble', note: 'Negated Haphel perfect, second person.' },
          { form: 'לִבְבָךְ', sound: 'lib-vakh', gloss: 'your heart', note: 'Noun with second-person suffix.', href: '/lexicon/H3825?language=aramaic' },
        ],
      },
      {
        title: 'The ground for the charge',
        body: 'The clause כָּל קֳבֵל דִּי כָל דְּנָה יְדַעְתָּ gives the reason: \'because you knew all this\'. The perfect יְדַעְתָּ states that the knowledge was his. The failure to humble his heart is set against what he knew.',
        lines: [
          { form: 'כָּל קֳבֵל דִּי', sound: 'kol qo-vel di', gloss: 'because that', note: 'Compound conjunction.' },
          { form: 'יְדַעְתָּ', sound: 'ye-da-ta', gloss: 'you knew', note: 'Perfect of ידע, second person.', href: '/lexicon/H3046?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is הַשְׁפֵּלְתְּ in?', answer: 'It is Haphel, the causative stem of שפל.' },
      { prompt: 'What does the clause לָא הַשְׁפֵּלְתְּ לִבְבָךְ say?', answer: 'It says \'you have not humbled your heart\'.' },
    ],
  },
  {
    slug: 'exe-more3-daniel-6-5',
    title: 'The participle with a negative purpose clause',
    aim: 'See how the Aramaic participle and a following clause sharpen the officials\' report.',
    practices: ['Read the phrase אָמְרִין דִּי לָא נְהַשְׁכַּח aloud.', 'Say what the participle adds beside a simple past tense.'],
    passage: { reference: 'Daniel 6:5', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'A participle carrying the report', body: 'The officials do not simply say they failed; the participle אָמְרִין presents them as saying, and the clause after דִּי gives the content. The negative לָא with נְהַשְׁכַּח states what they hoped not to find. The English smooths this into a single past report, but the Aramaic keeps the ongoing saying and the sought-for pretext side by side.' },
    ],
    steps: [
      {
        title: 'The participle of saying',
        body: 'אָמְרִין is a masculine plural participle, so the action is pictured as in progress rather than as a single event.',
        lines: [
          { form: 'אָמְרִין', sound: 'a-me-reen', gloss: 'saying', note: 'masculine plural participle', href: '/lexicon/H560?language=aramaic' },
        ],
      },
      {
        title: 'The clause of content',
        body: 'דִּי introduces what they were saying, and לָא negates the verb that follows.',
        lines: [
          { form: 'דִּי לָא נְהַשְׁכַּח', sound: 'dee la ne-hash-kakh', gloss: 'that we may not find', note: 'דִּי plus negative verb' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle אָמְרִין add beside a plain past tense?', answer: 'It presents the saying as ongoing rather than as a single completed act.' },
      { prompt: 'What does דִּי introduce after אָמְרִין?', answer: 'It introduces the content of what the officials were saying.' },
    ],
  },
  {
    slug: 'exe-more3-daniel-6-7',
    title: 'Purpose infinitives after taking counsel',
    aim: 'Notice how the Aramaic marks the purpose of the officials\' agreement.',
    practices: ['Read אִתְיָעַטוּ and the two infinitives aloud.', 'Explain what the prefixed ל marks on each infinitive.'],
    passage: { reference: 'Daniel 6:7', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Infinitives of purpose', body: 'The verb אִתְיָעַטוּ opens the verse, and the two forms לְקַיָּמָה and וּלְתַקָּפָה state the goal of that counsel. The prefixed ל marks purpose: they agreed in order to establish and in order to make strong. English often renders this with a finite verb and \'to\', but the Aramaic keeps the infinitives, so the aim of the agreement stands out.' },
    ],
    steps: [
      {
        title: 'The opening verb',
        body: 'אִתְיָעַטוּ is a plural form describing the officials acting together.',
        lines: [
          { form: 'אִתְיָעַטוּ', sound: 'it-ya-a-tu', gloss: 'they took counsel together', note: 'plural verb of counsel', href: '/lexicon/H3272?language=aramaic' },
        ],
      },
      {
        title: 'Two infinitives of purpose',
        body: 'Each infinitive carries the prefixed ל, marking the purpose of the counsel.',
        lines: [
          { form: 'לְקַיָּמָה', sound: 'le-ka-ya-ma', gloss: 'to establish', note: 'infinitive with prefixed lamed', href: '/lexicon/H6966?language=aramaic' },
          { form: 'וּלְתַקָּפָה', sound: 'oo-le-tak-ka-fa', gloss: 'and to make strong', note: 'infinitive with waw and lamed', href: '/lexicon/H8631?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the prefixed ל forms express here?', answer: 'They express the purpose of the officials\' counsel.' },
      { prompt: 'Which verb names the action the infinitives depend on?', answer: 'אִתְיָעַטוּ, the plural verb for taking counsel.' },
    ],
  },
  {
    slug: 'exe-more3-daniel-6-14',
    title: 'An idiom of burning displeasure',
    aim: 'Recognize the Aramaic idiom that describes the king\'s distress.',
    practices: ['Read שַׂגִּיא בְּאֵשׁ עֲלוֹהִי aloud.', 'Put the idiom into plain English.'],
    passage: { reference: 'Daniel 6:14', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Burning upon him', body: 'The phrase שַׂגִּיא בְּאֵשׁ עֲלוֹהִי does not describe literal fire. With עֲלוֹהִי, \'upon him\', the wording pictures the matter burning greatly on the king, that is, he was deeply displeased. The English \'was much distressed\' captures the sense, but the Aramaic image of heat pressing on a person is lost.' },
    ],
    steps: [
      {
        title: 'The burning phrase',
        body: 'בְּאֵשׁ is the word for fire, and שַׂגִּיא intensifies it.',
        lines: [
          { form: 'שַׂגִּיא בְּאֵשׁ', sound: 'sag-gee be-esh', gloss: 'it burned greatly', note: 'literally \'greatly in fire\'' },
        ],
      },
      {
        title: 'Upon him',
        body: 'עֲלוֹהִי adds the person on whom the heat presses.',
        lines: [
          { form: 'עֲלוֹהִי', sound: 'a-lo-hee', gloss: 'upon him', note: 'preposition with pronominal suffix', href: '/lexicon/H5922?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the idiom שַׂגִּיא בְּאֵשׁ עֲלוֹהִי mean?', answer: 'It means the king was greatly displeased, as though the matter burned on him.' },
      { prompt: 'Which word shows the displeasure was directed at the king himself?', answer: 'עֲלוֹהִי, \'upon him\'.' },
    ],
  },
  {
    slug: 'exe-more3-ezra-5-5',
    title: 'The eye upon the elders',
    aim: 'See how a noun phrase with הֲוָת carries the sense of watchful care.',
    practices: ['Read וְעֵין הֲוָת עַל aloud.', 'Say what the phrase means for the elders.'],
    passage: { reference: 'Ezra 5:5', href: '/word/read?book=Ezra&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'The eye was upon', body: 'The clause וְעֵין הֲוָת עַל שָׂבֵי uses a noun, עֵין, \'eye\', with the verb הֲוָת, \'was\', rather than a verb of watching. The idiom says that God\'s eye was on the elders, so the officials could not stop them. The English \'the eye of their God was on them\' keeps the image, but the Aramaic builds it from a noun phrase plus \'was\'.' },
    ],
    steps: [
      {
        title: 'The noun and the verb',
        body: 'עֵין is the subject and הֲוָת supplies \'was\'.',
        lines: [
          { form: 'וְעֵין אֱלָהֲהֹם הֲוָת', sound: 've-en e-la-ha-hom ha-vat', gloss: 'and the eye of their God was', note: 'noun with the verb \'to be\'' },
        ],
      },
      {
        title: 'Upon the elders',
        body: 'עַל with שָׂבֵי names those watched over.',
        lines: [
          { form: 'עַל שָׂבֵי', sound: 'al sa-vei', gloss: 'upon the elders', note: 'preposition with the noun for elders' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the clause וְעֵין הֲוָת עַל שָׂבֵי express?', answer: 'It expresses that God\'s eye was watchfully on the elders.' },
      { prompt: 'Which two elements form the core of the idiom?', answer: 'The noun עֵין, \'eye\', and the verb הֲוָת, \'was\'.' },
    ],
  },
  {
    slug: 'exe-more3-ezra-5-15',
    title: 'Three imperatives in a row',
    aim: 'See how a chain of imperatives gives a rapid, unconnected sequence of commands.',
    practices: ['Read the three imperatives aloud as one string.', 'Notice that no conjunction links them.'],
    passage: { reference: 'Ezra 5:15', href: '/word/read?book=Ezra&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Asyndetic imperative chain', body: 'The Aramaic puts three imperatives side by side without waw: שֵׂא אֵזֶל אֲחֵת. English usually adds \'and\' or \'then\'. The bare sequence gives a brisk, almost breathless order: lift, go, set down.' },
    ],
    steps: [
      {
        title: 'The three commands',
        body: 'Each form is an imperative. Read them in order and note the lack of waw.',
        lines: [
          { form: 'שֵׂא', sound: 'she', gloss: 'lift', note: 'imperative', href: '/lexicon/H5376?language=aramaic' },
          { form: 'אֵזֶל', sound: 'e-zel', gloss: 'go', note: 'imperative', href: '/lexicon/H236?language=aramaic' },
          { form: 'אֲחֵת', sound: 'a-khet', gloss: 'set down', note: 'imperative', href: '/lexicon/H5182?language=aramaic' },
        ],
      },
      {
        title: 'The object and goal',
        body: 'The first imperative takes the object; the last two supply motion and destination.',
        lines: [
          { form: 'מָאנַיָּא', sound: 'ma-na-ya', gloss: 'the vessels', href: '/lexicon/H3984?language=aramaic' },
          { form: 'בְּהֵיכְלָא', sound: 'be-he-kha-la', gloss: 'in the temple', href: '/lexicon/H1965?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the effect of the three imperatives without waw?', answer: 'They give a rapid, unconnected sequence of commands.' },
      { prompt: 'Which imperative carries the object \'the vessels\'?', answer: 'The first, שֵׂא.' },
    ],
  },
  {
    slug: 'exe-more3-ezra-6-7',
    title: 'An imperative and a following imperfect',
    aim: 'Notice how an imperative is followed by an imperfect that states the intended result.',
    practices: ['Read the imperative and imperfect together.', 'Identify which form gives the command and which gives the outcome.'],
    passage: { reference: 'Ezra 6:7', href: '/word/read?book=Ezra&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Imperative plus imperfect', body: 'שְׁבֻקוּ is an imperative, \'leave\'. The next verb, יִבְנוֹן, is imperfect and here expresses what is to happen as a result: \'let them build\'. The two forms together frame a command and its intended outcome.' },
    ],
    steps: [
      {
        title: 'The command',
        body: 'The imperative addresses the officials directly.',
        lines: [
          { form: 'שְׁבֻקוּ', sound: 'she-vu-ku', gloss: 'leave', note: 'imperative', href: '/lexicon/H7662?language=aramaic' },
          { form: 'לַעֲבִידַת', sound: 'la-a-vee-dat', gloss: 'for the work of', href: '/lexicon/H5673?language=aramaic' },
        ],
      },
      {
        title: 'The intended result',
        body: 'The imperfect states what the addressees are to allow.',
        lines: [
          { form: 'יִבְנוֹן', sound: 'yiv-non', gloss: 'let them build', note: 'imperfect', href: '/lexicon/H1124?language=aramaic' },
          { form: 'עַל אַתְרֵהּ', sound: 'al at-reh', gloss: 'on its site' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb gives the command and which the outcome?', answer: 'שְׁבֻקוּ gives the command; יִבְנוֹן gives the intended outcome.' },
      { prompt: 'What does the imperfect יִבְנוֹן express after the imperative?', answer: 'It expresses what is to happen as a result: \'let them build\'.' },
    ],
  },
  {
    slug: 'exe-more3-ezra-6-11',
    title: 'A free relative with a Haphel verb',
    aim: 'See how a free relative clause with a Haphel imperfect identifies anyone who might alter the edict.',
    practices: ['Read the relative clause as a unit.', 'Note the Haphel imperfect inside it.'],
    passage: { reference: 'Ezra 6:11', href: '/word/read?book=Ezra&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Free relative and Haphel', body: 'כָל אֱנָשׁ דִּי introduces a free relative: \'any man who\'. The verb יְהַשְׁנֵא is Haphel imperfect of a root meaning \'change\', so the clause names anyone who might alter the edict. The Haphel stem here is causative in form, though English simply says \'alter\'.' },
    ],
    steps: [
      {
        title: 'The relative frame',
        body: 'The relative particle follows the noun and opens the clause.',
        lines: [
          { form: 'כָל אֱנָשׁ', sound: 'khal e-nash', gloss: 'any man' },
          { form: 'דִּי', sound: 'dee', gloss: 'who', note: 'relative particle', href: '/lexicon/H1768?language=aramaic' },
        ],
      },
      {
        title: 'The Haphel verb',
        body: 'The imperfect is Haphel, the causative stem of Aramaic.',
        lines: [
          { form: 'יְהַשְׁנֵא', sound: 'ye-hash-ne', gloss: 'alters', note: 'Haphel imperfect', href: '/lexicon/H8133?language=aramaic' },
          { form: 'פִּתְגָמָא', sound: 'pit-ga-ma', gloss: 'the edict', href: '/lexicon/H6600?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the free relative כָל אֱנָשׁ דִּי introduce?', answer: 'It introduces the clause \'any man who\', naming anyone who might alter the edict.' },
      { prompt: 'What stem is יְהַשְׁנֵא?', answer: 'It is Haphel, the causative stem.' },
    ],
  },
  {
    slug: 'exe-more3-ezra-7-24',
    title: 'An impersonal prohibition with an infinitive',
    aim: 'See how לָא שַׁלִּיט with an infinitive expresses what is not permitted.',
    practices: ['Read the prohibition as a single phrase.', 'Note the infinitive after the adjective.'],
    passage: { reference: 'Ezra 7:24', href: '/word/read?book=Ezra&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Impersonal \'it is not permitted\'', body: 'לָא שַׁלִּיט לְמִרְמֵא is impersonal: \'it is not permitted to impose\'. The adjective שַׁלִּיט, \'having power\', with לָא and an infinitive states that no one has authority to do the action. English supplies \'it\' as the subject.' },
    ],
    steps: [
      {
        title: 'The prohibition',
        body: 'The negative and the adjective together deny authority.',
        lines: [
          { form: 'לָא', sound: 'la', gloss: 'not', href: '/lexicon/H3809?language=aramaic' },
          { form: 'שַׁלִּיט', sound: 'shal-leet', gloss: 'having power', note: 'adjective', href: '/lexicon/H7990?language=aramaic' },
        ],
      },
      {
        title: 'The infinitive and object',
        body: 'The infinitive names the action that is not permitted.',
        lines: [
          { form: 'לְמִרְמֵא', sound: 'le-mir-me', gloss: 'to impose', note: 'infinitive', href: '/lexicon/H7412?language=aramaic' },
          { form: 'עֲלֵיהֹם', sound: 'a-le-hom', gloss: 'on them', href: '/lexicon/H5922?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does לָא שַׁלִּיט לְמִרְמֵא mean?', answer: 'It means \'it is not permitted to impose\'.' },
      { prompt: 'What form follows שַׁלִּיט to complete the prohibition?', answer: 'An infinitive, לְמִרְמֵא.' },
    ],
  },
]
