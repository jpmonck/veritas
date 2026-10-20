import type { CourseLesson } from './types'

export const aramaicCorpusMore3Lessons: CourseLesson[] = [
  {
    slug: 'cor-more3-daniel-2-7',
    title: 'The noun תִּנְיָנוּת used adverbially',
    aim: 'Ask what תִּנְיָנוּת adds to עֲנוֹ and how it is used.',
    practices: ['Read the clause עֲנוֹ תִנְיָנוּת aloud and note that the verb comes first.', 'Say what the second verb וְאָמְרִין adds to the sentence.'],
    passage: { reference: 'Daniel 2:7', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'A noun used to say \'again\'', body: 'תִּנְיָנוּת is the noun for \'a second time\'. Here it follows the verb עֲנוֹ, \'they answered\', and tells when or how often the answering happened. It is not the thing answered; the words that follow, וְאָמְרִין, carry the content. A noun placed like this, without a preposition, works as an adverb of number.' },
    ],
    steps: [
      {
        title: 'The verb and its adverb',
        body: 'The clause opens with the verb, then the noun of time. The noun does not receive the action of the verb.',
        lines: [
          { form: 'עֲנוֹ', sound: 'a-no', gloss: 'they answered', href: '/lexicon/H6032?language=aramaic' },
          { form: 'תִנְיָנוּת', sound: 'tin-ya-nu-ut', gloss: 'a second time', note: 'noun of number used adverbially', href: '/lexicon/H8579?language=aramaic' },
        ],
      },
      {
        title: 'What they said',
        body: 'The next verb introduces the speech, and the rest of the verse gives the request.',
        lines: [
          { form: 'וְאָמְרִין', sound: 've-a-me-reen', gloss: 'and they said', href: '/lexicon/H560?language=aramaic' },
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'O king', href: '/lexicon/H4430?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does תִּנְיָנוּת add to עֲנוֹ, and how is it used?', answer: 'It adds \'a second time\' and is used adverbially after the verb, not as its object.' },
      { prompt: 'In this verse, is תִּנְיָנוּת the thing the king is asked to give?', answer: 'No; it tells how often they answered, and the request itself comes in the words after וְאָמְרִין.' },
    ],
  },
  {
    slug: 'cor-more3-daniel-2-12',
    title: 'The Haphel infinitive לְהוֹבָדָה',
    aim: 'Ask what לְהוֹבָדָה expresses after וַאֲמַר, and which stem it is.',
    practices: ['Read the clause וַאֲמַר לְהוֹבָדָה and mark the main verb.', 'Name the two emotions the verse reports before the order.'],
    passage: { reference: 'Daniel 2:12', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'An infinitive naming purpose', body: 'After וַאֲמַר, \'and he said\', the form לְהוֹבָדָה with prefixed לְ names what the king ordered: the purpose of his word. The form belongs to the Haphel, the causative stem, from the root אבד, \'to perish, be lost\'; the Haphel makes it \'to destroy\'. The main verb stays וַאֲמַר, and the infinitive depends on it.' },
    ],
    steps: [
      {
        title: 'The main verb and the purpose',
        body: 'The king speaks, and the infinitive tells the goal of his speaking.',
        lines: [
          { form: 'וַאֲמַר', sound: 'va-a-mar', gloss: 'and he said', href: '/lexicon/H560?language=aramaic' },
          { form: 'לְהוֹבָדָה', sound: 'le-ho-va-da', gloss: 'to destroy', note: 'Haphel infinitive with prefixed lamed', href: '/lexicon/H7?language=aramaic' },
        ],
      },
      {
        title: 'Who was to be destroyed',
        body: 'The infinitive is followed by the group it concerns.',
        lines: [
          { form: 'לְכֹל', sound: 'le-khol', gloss: 'to all', href: '/lexicon/H3606?language=aramaic' },
          { form: 'חַכִּימֵי', sound: 'khak-kee-may', gloss: 'the wise men', href: '/lexicon/H2445?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does לְהוֹבָדָה express after וַאֲמַר, and which stem is it?', answer: 'It names the purpose of the king\'s order, \'to destroy\', and it is a Haphel infinitive of אבד.' },
      { prompt: 'Which word is the main verb that the infinitive לְהוֹבָדָה depends on?', answer: 'The main verb is וַאֲמַר, \'and he said\', and the infinitive gives the purpose of that speaking.' },
    ],
  },
  {
    slug: 'cor-more3-daniel-2-14',
    title: 'The idiom הֲתִיב עֵטָא וּטְעֵם',
    aim: 'Ask what הֲתִיב עֵטָא וּטְעֵם says literally, and what two nouns the verb takes.',
    practices: ['Read the clause הֲתִיב עֵטָא וּטְעֵם and find the verb.', 'Say which two nouns follow the verb and what each means.'],
    passage: { reference: 'Daniel 2:14', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Two objects after one verb', body: 'הֲתִיב is the Haphel of תוב, \'to return\'. With the two nouns עֵטָא, \'counsel\', and וּטְעֵם, \'decree\', the phrase says literally \'he returned counsel and decree\', that is, he gave an answer and a plan. Both nouns are objects of the one verb, joined by waw.' },
    ],
    steps: [
      {
        title: 'The verb and its first object',
        body: 'The verb comes first, then the noun of counsel.',
        lines: [
          { form: 'הֲתִיב', sound: 'ha-teev', gloss: 'he returned, gave back', note: 'Haphel of תוב', href: '/lexicon/H8421?language=aramaic' },
          { form: 'עֵטָא', sound: 'ay-ta', gloss: 'counsel', href: '/lexicon/H5843?language=aramaic' },
        ],
      },
      {
        title: 'The second object',
        body: 'A waw joins the second noun to the first, and both depend on the same verb.',
        lines: [
          { form: 'וּטְעֵם', sound: 'oo-te-am', gloss: 'and decree', href: '/lexicon/H2942?language=aramaic' },
          { form: 'רַב', sound: 'rav', gloss: 'chief', href: '/lexicon/H7229?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הֲתִיב עֵטָא וּטְעֵם say literally, and what two nouns does the verb take?', answer: 'Literally \'he returned counsel and decree\', that is, he gave an answer and a plan; the two objects are עֵטָא and טְעֵם.' },
      { prompt: 'Is עֵטָא a person in this clause?', answer: 'No; עֵטָא means \'counsel\' and is one of the two objects of הֲתִיב.' },
    ],
  },
  {
    slug: 'cor-more3-daniel-2-21',
    title: 'The participle chain מְהַשְׁנֵא מְהַעְדֵּה וּמְהָקֵים',
    aim: 'Ask whether מְהַשְׁנֵא, מְהַעְדֵּה and וּמְהָקֵים are finite verbs, and what kind of action they name.',
    practices: ['Read the three forms in a row and note the shared מ prefix.', 'Say what the subject וְהוּא does with each form.'],
    passage: { reference: 'Daniel 2:21', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Participles as the predicate', body: 'The three forms מְהַשְׁנֵא, מְהַעְדֵּה and וּמְהָקֵים all begin with מ and belong to the Haphel. They are active participles, not finite verbs. With the subject וְהוּא they form a verbless clause whose predicate is the participle: he is one who changes, removes, and sets up. The action is stated as ongoing character rather than as a single past event.' },
    ],
    steps: [
      {
        title: 'Subject and first participle',
        body: 'The pronoun stands first, and the participle follows as the predicate.',
        lines: [
          { form: 'וְהוּא', sound: 've-hoo', gloss: 'and he', href: '/lexicon/H1932?language=aramaic' },
          { form: 'מְהַשְׁנֵא', sound: 'me-hash-ne-a', gloss: 'changes', note: 'Haphel active participle', href: '/lexicon/H8133?language=aramaic' },
        ],
      },
      {
        title: 'Two more participles',
        body: 'The chain continues with a second participle and a third joined by waw.',
        lines: [
          { form: 'מְהַעְדֵּה', sound: 'me-ha-de', gloss: 'removes', href: '/lexicon/H5709?language=aramaic' },
          { form: 'וּמְהָקֵים', sound: 'oo-me-ha-kaym', gloss: 'and sets up', href: '/lexicon/H6966?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Are מְהַשְׁנֵא, מְהַעְדֵּה and וּמְהָקֵים finite verbs, and what kind of action do they name?', answer: 'They are Haphel active participles forming the predicate of a verbless clause: he changes, removes, and sets up.' },
      { prompt: 'What does the pronoun וְהוּא do in the clause with these participles?', answer: 'It is the subject, and the participles are the predicate that describes what he does.' },
    ],
  },
  {
    slug: 'cor-more3-daniel-2-34',
    title: 'Temporal עַד דִּי',
    aim: 'To understand what עַד דִּי introduces and where the looking ends.',
    practices: ['Identify the clause that עַד דִּי introduces.', 'Note how the verb הִתְגְּזֶרֶת is formed.'],
    passage: { reference: 'Daniel 2:34', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Temporal clause with עַד דִּי', body: 'The combination עַד דִּי introduces a temporal clause meaning \'until\'. It marks the point at which the action of the main clause stops. Here the seeing ends when the stone was cut out.' },
    ],
    steps: [
      {
        title: 'The main clause',
        body: 'The clause חָזֵה הֲוַיְתָ עַד דִּי הִתְגְּזֶרֶת אֶבֶן describes the looking and its limit.',
        lines: [
          { form: 'חָזֵה הֲוַיְתָ', sound: 'kha-zeh ha-vai-ta', gloss: 'you were seeing' },
          { form: 'עַד דִּי', sound: 'ad dee', gloss: 'until' },
        ],
      },
      {
        title: 'The verb in the clause',
        body: 'The verb הִתְגְּזֶרֶת is an Ithpeel perfect, \'was cut out\'. It is the event that ends the seeing.',
        lines: [
          { form: 'הִתְגְּזֶרֶת', sound: 'hit-ge-ze-ret', gloss: 'was cut out', href: '/lexicon/H1505?language=aramaic' },
          { form: 'אֶבֶן', sound: 'e-ven', gloss: 'a stone', href: '/lexicon/H69?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does עַד דִּי introduce, and where does the looking end?', answer: 'It introduces a temporal clause \'until\', and the looking ends when the stone was cut out.' },
      { prompt: 'What is the force of עַד דִּי in this verse?', answer: 'It marks the point at which the seeing ends: \'until a stone was cut out\'.' },
    ],
  },
  {
    slug: 'cor-more3-daniel-3-13',
    title: 'The preposition בִּ of manner',
    aim: 'To understand what the prepositions in בִּרְגַז וַחֲמָה mark and how the order is given.',
    practices: ['Identify the preposition בִּ and its function.', 'Note the order of the command and the infinitive.'],
    passage: { reference: 'Daniel 3:13', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Preposition of manner', body: 'The preposition בִּ can mark manner or accompanying circumstance. In בִּרְגַז וַחֲמָה it marks the emotion with which the command is given: \'in rage and wrath\'.' },
    ],
    steps: [
      {
        title: 'The prepositional phrase',
        body: 'The phrase בִּרְגַז וַחֲמָה consists of a preposition with a noun, joined by waw to another noun.',
        lines: [
          { form: 'בִּרְגַז', sound: 'bir-gaz', gloss: 'in rage', href: '/lexicon/H7266?language=aramaic' },
          { form: 'וַחֲמָה', sound: 'va-kha-mah', gloss: 'and wrath', href: '/lexicon/H2528?language=aramaic' },
        ],
      },
      {
        title: 'The order given',
        body: 'The command is introduced by אֲמַר and followed by the Haphel infinitive לְהַיְתָיָה, \'to bring\'.',
        lines: [
          { form: 'אֲמַר', sound: 'a-mar', gloss: 'he said', href: '/lexicon/H560?language=aramaic' },
          { form: 'לְהַיְתָיָה', sound: 'le-hai-ta-yah', gloss: 'to bring', href: '/lexicon/H858?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the prepositions in בִּרְגַז וַחֲמָה mark, and how is the order given?', answer: 'They mark the manner and accompanying emotion: \'in rage and wrath\', and the order is given with the verb אֲמַר followed by the infinitive לְהַיְתָיָה.' },
      { prompt: 'What is the function of בִּ in בִּרְגַז?', answer: 'It marks the manner or accompanying emotion: \'in rage\'.' },
    ],
  },
  {
    slug: 'cor-more3-daniel-3-16',
    title: 'Independent pronoun with a participle אֲנַחְנָה',
    aim: 'To understand which word is the subject of לָא חַשְׁחִין and why אֲנַחְנָה is added.',
    practices: ['Identify the participle and its number.', 'Note the role of the independent pronoun.'],
    passage: { reference: 'Daniel 3:16', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Pronoun with a participle', body: 'The participle חַשְׁחִין is plural. The independent pronoun אֲנַחְנָה is added to make the subject explicit: \'we have no need\'. The clause has no finite verb.' },
    ],
    steps: [
      {
        title: 'The participle',
        body: 'The form חַשְׁחִין is a plural participle meaning \'needing\'. It is negated by לָא.',
        lines: [
          { form: 'לָא חַשְׁחִין', sound: 'la khash-khin', gloss: 'we have no need' },
        ],
      },
      {
        title: 'The pronoun',
        body: 'The pronoun אֲנַחְנָה, \'we\', stands before the participle and makes the subject explicit.',
        lines: [
          { form: 'אֲנַחְנָה', sound: 'a-nakh-nah', gloss: 'we', href: '/lexicon/H586?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the subject of לָא חַשְׁחִין, and why is אֲנַחְנָה added?', answer: 'The participle is plural, and the pronoun makes the subject explicit: \'we have no need\'.' },
      { prompt: 'What does the clause לָא חַשְׁחִין אֲנַחְנָה lack?', answer: 'It has no finite verb; the participle and pronoun together express the predicate.' },
    ],
  },
  {
    slug: 'cor-more3-daniel-3-22',
    title: 'Causal מִן דִּי',
    aim: 'To understand what מִן דִּי introduces and what its force is.',
    practices: ['Identify the clause introduced by מִן דִּי.', 'Note the main clause that follows.'],
    passage: { reference: 'Daniel 3:22', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Causal clause with מִן דִּי', body: 'The combination מִן דִּי introduces a causal clause meaning \'because\'. It gives the reason for the main clause that follows.' },
    ],
    steps: [
      {
        title: 'The causal clause',
        body: 'The clause מִן דִּי מִלַּת מַלְכָּא מַחְצְפָה gives the cause: \'because the king\'s word was urgent\'.',
        lines: [
          { form: 'מִן דִּי', sound: 'min dee', gloss: 'because' },
          { form: 'מִלַּת מַלְכָּא', sound: 'mil-lat mal-kah', gloss: 'the king\'s word' },
        ],
      },
      {
        title: 'The main clause',
        body: 'The main clause follows with גֻּבְרַיָּא אִלֵּךְ and the verb קַטִּל הִמּוֹן.',
        lines: [
          { form: 'גֻּבְרַיָּא אִלֵּךְ', sound: 'guv-rai-yah il-lekh', gloss: 'these men' },
          { form: 'קַטִּל הִמּוֹן', sound: 'kat-til him-mon', gloss: 'slew them' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does מִן דִּי introduce, and what is its force?', answer: 'It introduces the cause: \'because the king\'s word was urgent\'.' },
      { prompt: 'How is מִן דִּי used in this verse?', answer: 'It is a causal conjunction meaning \'because\'.' },
    ],
  },
  {
    slug: 'cor-more3-daniel-4-15',
    title: 'The Peil imperative שְׁבֻקוּ',
    aim: 'To understand the form שְׁבֻקוּ and what is left in Daniel 4:15.',
    practices: ['Say the form שְׁבֻקוּ aloud and note its passive shape.', 'Identify what is left in the verse.'],
    passage: { reference: 'Daniel 4:15', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'The Peil imperative', body: 'שְׁבֻקוּ is a Peil imperative plural. It is passive in form but active in sense: \'leave it\'. The one who leaves is not named. The stump is left in the earth.' },
    ],
    steps: [
      {
        title: 'The form',
        body: 'The form שְׁבֻקוּ is an imperative plural. Its passive form does not make it passive in meaning here.',
        lines: [
          { form: 'שְׁבֻקוּ', sound: 'she-voo-koo', gloss: 'leave it', note: 'Peil imperative plural, passive in form but active in sense.', href: '/lexicon/H7662?language=aramaic' },
        ],
      },
      {
        title: 'What is left',
        body: 'The imperative is said of the stump of the roots. The stump is left in the earth.',
        lines: [
          { form: 'עִקַּר שָׁרְשׁוֹהִי', sound: 'ik-kar shar-sho-hee', gloss: 'the stump of its roots', note: 'The object of the imperative.' },
          { form: 'בְּאַרְעָא', sound: 'be-ar-a', gloss: 'in the earth', note: 'The place where it is left.', href: '/lexicon/H772?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the form שְׁבֻקוּ, and what is left?', answer: 'It is a Peil imperative plural, passive in form and active in sense, meaning \'leave it\', said of the stump.' },
      { prompt: 'In the phrase עִקַּר שָׁרְשׁוֹהִי בְּאַרְעָא שְׁבֻקוּ, what is left?', answer: 'The stump of the roots is left in the earth.' },
    ],
  },
  {
    slug: 'cor-more3-daniel-6-17',
    title: 'The object suffix in וְחַתְמַהּ',
    aim: 'To understand what the suffix in וְחַתְמַהּ refers to and who seals.',
    practices: ['Say the form וְחַתְמַהּ aloud and note the suffix.', 'Identify the object of the sealing.'],
    passage: { reference: 'Daniel 6:17', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Object suffix on a perfect verb', body: 'וְחַתְמַהּ is a Peal perfect with an object suffix. The suffix -הּ refers to the stone on the mouth of the den. The king seals it.' },
    ],
    steps: [
      {
        title: 'The verb and its suffix',
        body: 'The verb וְחַתְמַהּ has a suffix that points to the object. The subject is the king.',
        lines: [
          { form: 'וְחַתְמַהּ', sound: 've-khat-mah', gloss: 'and he sealed it', note: 'Peal perfect with object suffix -הּ.', href: '/lexicon/H2857?language=aramaic' },
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', note: 'The subject of the verb.', href: '/lexicon/H4430?language=aramaic' },
        ],
      },
      {
        title: 'What is sealed',
        body: 'The stone is set on the mouth of the den, and the king seals it.',
        lines: [
          { form: 'אֶבֶן חֲדָה', sound: 'e-ven kha-da', gloss: 'one stone', note: 'The object that is sealed.' },
          { form: 'עַל פֻּם גֻּבָּא', sound: 'al pum gu-ba', gloss: 'on the mouth of the den', note: 'The place of the stone.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the suffix in וְחַתְמַהּ refer to, and who seals?', answer: 'The suffix -הּ refers to the stone on the mouth of the den, and the king seals it.' },
      { prompt: 'In the clause וְחַתְמַהּ מַלְכָּא, what is the verb form and what is its object?', answer: 'The verb is a Peal perfect with an object suffix, and its object is the stone.' },
    ],
  },
  {
    slug: 'cor-more3-ezra-4-13',
    title: 'Conditional הֵן with the imperfect',
    aim: 'To understand what הֵן introduces and what follows it in Ezra 4:13.',
    practices: ['Say the clause with הֵן aloud.', 'Identify the condition and the apodosis.'],
    passage: { reference: 'Ezra 4:13', href: '/word/read?book=Ezra&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'The conditional particle הֵן', body: 'הֵן introduces the condition \'if this city is built\'. The apodosis says the tribute will not be given. תִּתְבְּנֵא is Ithpeel imperfect, passive \'shall be built\'.' },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'הֵן marks the condition. The verb after it is imperfect.',
        lines: [
          { form: 'הֵן', sound: 'hen', gloss: 'if', note: 'Conditional particle.', href: '/lexicon/H2006?language=aramaic' },
          { form: 'קִרְיְתָא דָךְ תִּתְבְּנֵא', sound: 'tit-be-ne', gloss: 'this city is built', note: 'The condition: the city is built.' },
        ],
      },
      {
        title: 'The apodosis',
        body: 'The apodosis states the consequence: the tribute will not be given.',
        lines: [
          { form: 'מִנְדָּה בְלוֹ וַהֲלָךְ לָא יִנְתְּנוּן', sound: 'min-da be-lo va-ha-lakh la yin-te-noon', gloss: 'they will not give tribute, custom, or toll', note: 'The apodosis.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הֵן introduce, and what follows it?', answer: 'It introduces the condition \'if this city is built\'; the apodosis says the tribute will not be given.' },
      { prompt: 'In the clause הֵן קִרְיְתָא דָךְ תִּתְבְּנֵא, what is the form of תִּתְבְּנֵא?', answer: 'It is an Ithpeel imperfect, passive, meaning \'shall be built\'.' },
    ],
  },
  {
    slug: 'cor-more3-ezra-4-22',
    title: 'The imperative הֱווֹ with זְהִירִין',
    aim: 'To understand the force of הֱווֹ with זְהִירִין in Ezra 4:22.',
    practices: ['Say the phrase הֱווֹ זְהִירִין aloud.', 'Identify the predicate of the imperative.'],
    passage: { reference: 'Ezra 4:22', href: '/word/read?book=Ezra&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Imperative of הוה with an adjective', body: 'הֱווֹ is the imperative of \'to be\'. With the adjective זְהִירִין it means \'be careful\'. The adjective is the predicate of the imperative. The infinitive לְמֶעְבַּד names what is to be done.' },
    ],
    steps: [
      {
        title: 'The imperative and its predicate',
        body: 'הֱווֹ is the imperative \'be\'. זְהִירִין is the adjective that completes it.',
        lines: [
          { form: 'הֱווֹ', sound: 'he-vo', gloss: 'be', note: 'Imperative of הוה.', href: '/lexicon/H1934?language=aramaic' },
          { form: 'זְהִירִין', sound: 'ze-hee-reen', gloss: 'careful', note: 'Adjective, predicate of the imperative.' },
        ],
      },
      {
        title: 'What is to be done',
        body: 'The infinitive לְמֶעְבַּד names the action that is to be done.',
        lines: [
          { form: 'לְמֶעְבַּד', sound: 'le-mev-ad', gloss: 'to do', note: 'Infinitive.', href: '/lexicon/H5648?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the force of הֱווֹ with זְהִירִין?', answer: 'The adjective is the predicate of the imperative: \'be careful\'.' },
      { prompt: 'In the phrase הֱווֹ זְהִירִין, what is the function of זְהִירִין?', answer: 'It is the predicate adjective completing the imperative \'be\'.' },
    ],
  },
  {
    slug: 'cor-more3-ezra-5-10',
    title: 'The Haphel infinitive לְהוֹדָעוּתָךְ',
    aim: 'To see what the suffix on לְהוֹדָעוּתָךְ marks and who is to be told.',
    practices: ['Read the phrase שְׁאֵלְנָא לְהוֹדָעוּתָךְ aloud.', 'Point out the suffix on the infinitive.'],
    passage: { reference: 'Ezra 5:10', href: '/word/read?book=Ezra&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Suffix on an infinitive', body: 'The form לְהוֹדָעוּתָךְ is an infinitive with a pronominal suffix. The suffix marks the person addressed. Here it is second masculine singular, the king. The verb is Haphel of ידע, so the infinitive means \'to make known\'. Kautzsch notes that infinitive forms may take such suffixes.' },
    ],
    steps: [
      {
        title: 'The infinitive',
        body: 'The form לְהוֹדָעוּת is an infinitive of the Haphel stem. Its meaning is \'to make known\'.',
        lines: [
          { form: 'לְהוֹדָעוּתָךְ', sound: 'le-ho-da-oo-takh', gloss: 'to make known to you', note: 'The suffix -ָךְ is second masculine singular.', href: '/lexicon/H3046?language=aramaic' },
        ],
      },
      {
        title: 'The addressee',
        body: 'The suffix -ָךְ on the infinitive points to the one being addressed. In this verse that is the king, so the phrase means \'to make known to you\'.',
        lines: [
          { form: 'שְׁאֵלְנָא', sound: 'she-el-na', gloss: 'we asked', note: 'The verb of the clause.', href: '/lexicon/H7593?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the suffix -ָךְ on לְהוֹדָעוּתָךְ mark?', answer: 'It marks the addressee, the king, second masculine singular.' },
      { prompt: 'Who is to be told, according to the suffix on לְהוֹדָעוּתָךְ?', answer: 'The king, since the suffix is second masculine singular.' },
    ],
  },
  {
    slug: 'cor-more3-ezra-6-2',
    title: 'The Peil perfect כְּתִיב',
    aim: 'To understand what כְּתִיב is and what its subject is.',
    practices: ['Read the clause וְכֵן כְּתִיב בְּגַוַּהּ aloud.', 'Identify the subject of כְּתִיב.'],
    passage: { reference: 'Ezra 6:2', href: '/word/read?book=Ezra&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Peil perfect', body: 'The form כְּתִיב is a Peil perfect third masculine singular. It means \'it was written\'. The subject is the content that follows, not a person. It is not a participle. Marti describes the Peil as the passive of the Peal.' },
    ],
    steps: [
      {
        title: 'The form',
        body: 'כְּתִיב is a perfect verb in the Peil stem. It is third masculine singular and passive in meaning.',
        lines: [
          { form: 'כְּתִיב', sound: 'ke-teev', gloss: 'it was written', note: 'Peil perfect third masculine singular.', href: '/lexicon/H3790?language=aramaic' },
        ],
      },
      {
        title: 'The subject',
        body: 'The verb is followed by the content written in the scroll. The subject is therefore the record itself, not a person.',
        lines: [
          { form: 'וְכֵן כְּתִיב בְּגַוַּהּ', sound: 've-khen ke-teev be-ga-vah', gloss: 'and thus it was written in it', note: 'The prepositional phrase tells where.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is כְּתִיב?', answer: 'It is a Peil perfect third masculine singular, \'it was written\'.' },
      { prompt: 'What is the subject of כְּתִיב?', answer: 'The content that follows in the scroll, not a person.' },
    ],
  },
  {
    slug: 'cor-more3-ezra-7-20',
    title: 'Infinitive and finite verb: לְמִנְתַּן תִּנְתֵּן',
    aim: 'To see how לְמִנְתַּן and תִּנְתֵּן stand to each other and what the pair expresses.',
    practices: ['Read the phrase לְמִנְתַּן תִּנְתֵּן aloud.', 'Note that both forms come from the same root.'],
    passage: { reference: 'Ezra 7:20', href: '/word/read?book=Ezra&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Infinitive before finite verb', body: 'The infinitive לְמִנְתַּן means \'to give\'. It is followed by the Peal imperfect תִּנְתֵּן, \'you shall give\'. Both are from the root נתן. The infinitive states what is to be given, and the finite verb gives the command to give it: \'whatever is to be given, you shall give\'. Kautzsch notes that an infinitive may precede a finite verb of the same root.' },
    ],
    steps: [
      {
        title: 'The infinitive',
        body: 'לְמִנְתַּן is the Peal infinitive of נתן, meaning \'to give\'.',
        lines: [
          { form: 'לְמִנְתַּן', sound: 'le-min-tan', gloss: 'to give', note: 'Peal infinitive of נתן.', href: '/lexicon/H5415?language=aramaic' },
        ],
      },
      {
        title: 'The finite verb',
        body: 'It means \'you shall give\'. Together the two forms read \'whatever is to be given, you shall give\'.',
        lines: [
          { form: 'תִּנְתֵּן', sound: 'tin-ten', gloss: 'it shall be given', note: 'Peal imperfect third feminine singular.', href: '/lexicon/H5415?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'How do לְמִנְתַּן and תִּנְתֵּן stand to each other?', answer: 'The infinitive \'to give\' is followed by the Peal imperfect \'you shall give\'.' },
      { prompt: 'What does the pair לְמִנְתַּן תִּנְתֵּן express?', answer: 'It expresses \'whatever is to be given, you shall give\'.' },
    ],
  },
  {
    slug: 'cor-more3-ezra-7-23',
    title: 'Interrogative לְמָה with לֶהֱוֵא',
    aim: 'To see what לְמָה introduces and what the force of לֶהֱוֵא is.',
    practices: ['Read the clause לְמָה לֶהֱוֵא קְצַף aloud.', 'Identify the question word and the verb.'],
    passage: { reference: 'Ezra 7:23', href: '/word/read?book=Ezra&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'A question of purpose', body: 'The word לְמָה is an interrogative meaning \'why?\'. It introduces a question of purpose. The verb לֶהֱוֵא is the Peal imperfect of הוה, \'to be\'. The clause asks \'why should there be wrath?\' Marti notes that such questions express purpose or concern.' },
    ],
    steps: [
      {
        title: 'The question word',
        body: 'לְמָה introduces the question. It means \'why?\' and asks about purpose.',
        lines: [
          { form: 'לְמָה', sound: 'le-mah', gloss: 'why?', note: 'Interrogative particle.', href: '/lexicon/H4101?language=aramaic' },
        ],
      },
      {
        title: 'The verb',
        body: 'לֶהֱוֵא is the Peal imperfect of הוה, \'to be\'. In this question it carries the sense \'should there be\'.',
        lines: [
          { form: 'לֶהֱוֵא', sound: 'le-he-ve', gloss: 'should there be', note: 'Peal imperfect of הוה.', href: '/lexicon/H1934?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does לְמָה introduce?', answer: 'It introduces a question of purpose: \'why?\'.' },
      { prompt: 'What is the force of לֶהֱוֵא in this clause?', answer: 'It is the Peal imperfect of הוה, \'to be\', in the question \'why should there be wrath?\'.' },
    ],
  },
]
