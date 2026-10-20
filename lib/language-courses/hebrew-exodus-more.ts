import type { CourseLesson } from './types'

export const hebrewExodusMoreLessons: CourseLesson[] = [
  {
    slug: 'exod-11-1',
    title: 'The infinitive absolute with a finite verb',
    aim: 'Recognize the infinitive absolute paired with a finite verb to intensify an action.',
    practices: ['Find the two forms of גרשׁ in Exodus 11:1.', 'Say what the doubling adds to the sense.'],
    passage: { reference: 'Exodus 11:1–3', href: '/word/read?book=Exodus&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'Infinitive absolute plus finite verb', body: 'Hebrew can place an infinitive absolute before a finite verb of the same root to strengthen the statement. The infinitive absolute has no person or number; the finite verb carries the grammar. In גָּרֵשׁ יְגָרֵשׁ the first form is the infinitive absolute and the second is the imperfect, so the phrase means \'he will surely drive out.\'' },
    ],
    steps: [
      {
        title: 'Hear the pair',
        body: 'The two forms share the root גרשׁ. The first is the infinitive absolute, the second the imperfect.',
        lines: [
          { form: 'גָּרֵשׁ', sound: 'ga-resh', gloss: 'to drive out', note: 'infinitive absolute', href: '/lexicon/H1644' },
          { form: 'יְגָרֵשׁ', sound: 'ye-gresh', gloss: 'he will drive out', note: 'imperfect', href: '/lexicon/H1644' },
        ],
      },
      {
        title: 'Read the clause',
        body: 'The pair stands at the end of the sentence about sending the people away.',
        lines: [
          { form: 'כְּשַׁלְּחוֹ', sound: 'ke-shal-le-o', gloss: 'when he sends', note: 'preposition כ with infinitive construct and suffix', href: '/lexicon/H7971' },
          { form: 'כָּלָה', sound: 'ka-la', gloss: 'completely', note: 'infinitive absolute of כלה used adverbially', href: '/lexicon/H3617' },
        ],
      },
    ],
    checks: [
      { prompt: 'In גָּרֵשׁ יְגָרֵשׁ, which form is the finite verb?', answer: 'יְגָרֵשׁ is the imperfect, the finite verb.' },
      { prompt: 'What does the infinitive absolute add in this pair?', answer: 'It intensifies the verb, giving the sense \'he will surely drive out.\'' },
    ],
  },
  {
    slug: 'exod-11-4',
    title: 'The participle as a predicate',
    aim: 'See a participle used as the predicate of a clause.',
    practices: ['Locate יוֹצֵא in Exodus 11:4.', 'Note the pronoun that stands before it.'],
    passage: { reference: 'Exodus 11:4–10', href: '/word/read?book=Exodus&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'Participle with a pronoun', body: 'A participle can serve as the predicate of a clause, with the subject pronoun expressed separately. In אֲנִי יוֹצֵא the pronoun אֲנִי is the subject and the participle יוֹצֵא carries the verbal idea, \'I am going out.\' The participle is not a finite verb form, but here it functions as the main statement.' },
    ],
    steps: [
      {
        title: 'The pronoun and participle',
        body: 'The pronoun comes first, then the participle of יצא.',
        lines: [
          { form: 'אֲנִי', sound: 'a-nee', gloss: 'I', note: 'independent subject pronoun', href: '/lexicon/H589' },
          { form: 'יוֹצֵא', sound: 'yo-tse', gloss: 'going out', note: 'qal active participle', href: '/lexicon/H3318' },
        ],
      },
      {
        title: 'The time phrase',
        body: 'The clause is set at midnight.',
        lines: [
          { form: 'כַּחֲצֹת', sound: 'ka-kha-tsot', gloss: 'about midnight', note: 'preposition כ with a noun', href: '/lexicon/H2676' },
          { form: 'הַלַּיְלָה', sound: 'hal-lay-la', gloss: 'the night', href: '/lexicon/H3915' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of the clause אֲנִי יוֹצֵא?', answer: 'The pronoun אֲנִי is the subject.' },
      { prompt: 'What kind of form is יוֹצֵא?', answer: 'It is a qal active participle.' },
    ],
  },
  {
    slug: 'exod-12-1',
    title: 'The imperative with a plural ending',
    aim: 'Recognize a plural imperative and its addressees.',
    practices: ['Find the imperative in Exodus 12:3.', 'Note the preposition that follows it.'],
    passage: { reference: 'Exodus 12:1–13', href: '/word/read?book=Exodus&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'Plural imperative', body: 'The imperative gives a direct command. Its ending shows the number of those addressed. דַּבְּרוּ ends in וּ, the plural ending, so Moses and Aaron are told to speak to the whole congregation. The imperative is followed by אֶל with its object.' },
    ],
    steps: [
      {
        title: 'The command',
        body: 'The imperative stands first in the sentence.',
        lines: [
          { form: 'דַּבְּרוּ', sound: 'dab-be-roo', gloss: 'speak', note: 'piel imperative, plural', href: '/lexicon/H1696' },
          { form: 'אֶל', sound: 'el', gloss: 'to', href: '/lexicon/H413' },
        ],
      },
      {
        title: 'The addressees',
        body: 'The command is directed to the whole congregation of Israel.',
        lines: [
          { form: 'כָּל', sound: 'kol', gloss: 'all', href: '/lexicon/H3605' },
          { form: 'עֲדַת', sound: 'a-dat', gloss: 'congregation of', note: 'construct form', href: '/lexicon/H5712' },
          { form: 'יִשְׂרָאֵל', sound: 'yis-ra-el', gloss: 'Israel', href: '/lexicon/H3478' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending of דַּבְּרוּ show?', answer: 'It shows that the imperative is plural, addressed to more than one person.' },
      { prompt: 'To whom is the command דַּבְּרוּ אֶל כָּל עֲדַת יִשְׂרָאֵל given?', answer: 'It is given to Moses and Aaron, who are to speak to the whole congregation.' },
    ],
  },
  {
    slug: 'exod-12-14',
    title: 'The participle as a noun',
    aim: 'See a participle used as a substantive.',
    practices: ['Find אֹכֵל in Exodus 12:15.', 'Note the word that follows it.'],
    passage: { reference: 'Exodus 12:14–20', href: '/word/read?book=Exodus&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'Substantive participle', body: 'A participle can function as a noun. In כָּל אֹכֵל חָמֵץ the participle אֹכֵל, \'eating,\' stands for \'everyone who eats.\' The following noun חָמֵץ is its object. The participle is not a finite verb here but the head of the phrase.' },
    ],
    steps: [
      {
        title: 'The participle and its object',
        body: 'The participle comes after כָּל and takes חָמֵץ as its object.',
        lines: [
          { form: 'כָּל', sound: 'kol', gloss: 'every', href: '/lexicon/H3605' },
          { form: 'אֹכֵל', sound: 'o-khel', gloss: 'one eating', note: 'qal active participle used as a noun', href: '/lexicon/H398' },
          { form: 'חָמֵץ', sound: 'kha-mets', gloss: 'leaven', href: '/lexicon/H2557' },
        ],
      },
      {
        title: 'The consequence clause',
        body: 'The phrase is the subject of the following verb.',
        lines: [
          { form: 'וְנִכְרְתָה', sound: 've-nikh-re-ta', gloss: 'and shall be cut off', note: 'niphal perfect with waw', href: '/lexicon/H3772' },
          { form: 'הַנֶּפֶשׁ', sound: 'han-ne-fesh', gloss: 'the person', href: '/lexicon/H5315' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle אֹכֵל mean in the phrase כָּל אֹכֵל חָמֵץ?', answer: 'It means \'one eating,\' so the phrase is \'everyone who eats leaven.\'' },
      { prompt: 'What is the object of the participle אֹכֵל?', answer: 'The noun חָמֵץ, \'leaven,\' is its object.' },
    ],
  },
  {
    slug: 'exod-12-21',
    title: 'Two imperatives joined by waw',
    aim: 'Read two plural imperatives joined by waw and see how the second completes the first.',
    practices: ['Find the two imperatives joined by waw.', 'Read the command with its object phrase.'],
    passage: { reference: 'Exodus 12:21–28', href: '/word/read?book=Exodus&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'Waw between imperatives', body: 'A waw can join two imperatives, and the second one advances or specifies the first: מִשְׁכוּ וּקְחוּ, \'draw out and take\'. The waw is a simple conjunction; the plural endings of both verbs address the elders. Davidson notes that the imperative is the plain command form of the verb.' },
    ],
    steps: [
      {
        title: 'Hear the command',
        body: 'Moses gives two commands in a row to the elders, joined by waw.',
        lines: [
          { form: 'מִשְׁכוּ', sound: 'mish-khu', gloss: 'draw', note: 'Plural imperative of משׁך.', href: '/lexicon/H4900' },
          { form: 'וּקְחוּ', sound: 'oo-ke-khu', gloss: 'and take', note: 'Plural imperative with prefixed vav.', href: '/lexicon/H3947' },
        ],
      },
      {
        title: 'The object of the command',
        body: 'The command is followed by the thing to be taken.',
        lines: [
          { form: 'צֹאן', sound: 'tson', gloss: 'flock', href: '/lexicon/H6629' },
          { form: 'לְמִשְׁפְּחֹתֵיכֶם', sound: 'le-mish-pe-kho-te-khem', gloss: 'according to your families', href: '/lexicon/H4940' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the waw add in מִשְׁכוּ וּקְחוּ?', answer: 'It joins the second imperative to the first, so the taking follows the drawing out.' },
      { prompt: 'What does קְחוּ command the elders to do?', answer: 'It commands them to take a flock.' },
    ],
  },
  {
    slug: 'exod-12-29',
    title: 'The waw-consecutive narrative form',
    aim: 'Read a past narrative verb introduced by waw with a prefixed form.',
    practices: ['Find the narrative verb at the start of verse 29.', 'Read the verb with its subject.'],
    passage: { reference: 'Exodus 12:29–36', href: '/word/read?book=Exodus&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'Waw with a prefixed verb', body: 'A waw prefixed to a verb in the prefixed conjugation often carries the story forward in past time, as in וַיְהִי and וַיָּקָם. Gesenius–Kautzsch–Cowley describes this waw as the common narrative sequence marker.' },
    ],
    steps: [
      {
        title: 'The opening verb',
        body: 'The verse opens with a waw plus a prefixed form of היה.',
        lines: [
          { form: 'וַיְהִי', sound: 'vai-hee', gloss: 'and it happened', note: 'Waw with a prefixed form of היה.', href: '/lexicon/H1961' },
          { form: 'בַּחֲצִי', sound: 'ba-kha-tsee', gloss: 'at the middle of', href: '/lexicon/H2677' },
          { form: 'הַלַּיְלָה', sound: 'hal-lai-la', gloss: 'the night', href: '/lexicon/H3915' },
        ],
      },
      {
        title: 'The next narrative verb',
        body: 'The subject follows the verb.',
        lines: [
          { form: 'וַיָּקָם', sound: 'vai-ya-kom', gloss: 'and he rose', note: 'Waw with a prefixed form of קום.', href: '/lexicon/H6965' },
          { form: 'פַּרְעֹה', sound: 'par-o', gloss: 'Pharaoh', href: '/lexicon/H6547' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the waw add to וַיְהִי?', answer: 'It carries the narrative forward in past time.' },
      { prompt: 'Who is the subject of וַיָּקָם?', answer: 'Pharaoh is the subject.' },
    ],
  },
  {
    slug: 'exod-12-37',
    title: 'Numbers with a counted noun',
    aim: 'Read a number phrase and its counted noun.',
    practices: ['Find the number phrase in verse 37.', 'Read the counted noun after the number.'],
    passage: { reference: 'Exodus 12:37–42', href: '/word/read?book=Exodus&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'Number and noun', body: 'A number can stand before its counted noun, as in כְּשֵׁשׁ מֵאוֹת אֶלֶף. The preposition כ prefixes the first number here and gives the sense about or approximately. BDB lists these forms under number and hundred.' },
    ],
    steps: [
      {
        title: 'The number phrase',
        body: 'The count is built from a prefixed number, a hundred, and a thousand.',
        lines: [
          { form: 'כְּשֵׁשׁ', sound: 'ke-shesh', gloss: 'about six', note: 'The preposition כ with the number six.', href: '/lexicon/H8337' },
          { form: 'מֵאוֹת', sound: 'me-ot', gloss: 'hundred', href: '/lexicon/H3967' },
          { form: 'אֶלֶף', sound: 'e-lef', gloss: 'thousand', href: '/lexicon/H505' },
        ],
      },
      {
        title: 'The counted people',
        body: 'The phrase ends with a description of those counted.',
        lines: [
          { form: 'רַגְלִי', sound: 'rag-lee', gloss: 'on foot', href: '/lexicon/H7273' },
          { form: 'הַגְּבָרִים', sound: 'hag-ge-va-reem', gloss: 'the men', href: '/lexicon/H1397' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefix כ on כְּשֵׁשׁ add?', answer: 'It gives the sense about or approximately six.' },
      { prompt: 'Which word is the counted noun after אֶלֶף?', answer: 'The counted people are described by רַגְלִי הַגְּבָרִים.' },
    ],
  },
  {
    slug: 'exod-12-43',
    title: 'Prohibition with לֹא and a prefixed verb',
    aim: 'Read a prohibition formed with לֹא and a prefixed verb.',
    practices: ['Find the prohibition in verse 43.', 'Read the verb that follows לֹא.'],
    passage: { reference: 'Exodus 12:43–51', href: '/word/read?book=Exodus&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'לֹא with the prefixed conjugation', body: 'A prohibition can be expressed with לֹא followed by a verb in the prefixed conjugation, as in לֹא יֹאכַל. The negative particle stands before the verb and the verb carries the person and number. Harper lists לֹא as the common negative particle.' },
    ],
    steps: [
      {
        title: 'The negative and its verb',
        body: 'The rule opens with a negative particle and a prefixed verb.',
        lines: [
          { form: 'לֹא', sound: 'lo', gloss: 'not', href: '/lexicon/H3808' },
          { form: 'יֹאכַל', sound: 'yo-khal', gloss: 'he shall eat', note: 'Prefixed form of אכל after לֹא.', href: '/lexicon/H398' },
        ],
      },
      {
        title: 'The subject of the rule',
        body: 'The one barred from eating is named before the negative.',
        lines: [
          { form: 'בֶּן', sound: 'ben', gloss: 'son', href: '/lexicon/H1121' },
          { form: 'נֵכָר', sound: 'ne-khar', gloss: 'foreigner', href: '/lexicon/H5236' },
        ],
      },
    ],
    checks: [
      { prompt: 'What verb form follows לֹא in verse 43?', answer: 'A prefixed form of אכל follows לֹא.' },
      { prompt: 'Who is barred by לֹא יֹאכַל?', answer: 'The foreigner, בֶּן נֵכָר, is barred.' },
    ],
  },
  {
    slug: 'exod-13-1',
    title: 'Remembering the day of departure',
    aim: 'Recognize the infinitive absolute used as a command and the niphal imperfect for what is not done.',
    practices: ['Find זָכוֹר and say what it tells the people to do.', 'Find יֵאָכֵל and say whether anyone eats leaven.'],
    passage: { reference: 'Exodus 13:1–10', href: '/word/read?book=Exodus&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'Two forms in one verse', body: 'זָכוֹר is an infinitive absolute standing alone as a command: remember. יֵאָכֵל is a niphal imperfect, here expressing what will not be eaten. Gesenius–Kautzsch–Cowley treats the infinitive absolute in place of an imperative.' },
    ],
    steps: [
      {
        title: 'The command to remember',
        body: 'The infinitive absolute זָכוֹר opens the speech as a direct command.',
        lines: [
          { form: 'זָכוֹר', sound: 'za-khor', gloss: 'remember', note: 'infinitive absolute used as a command', href: '/lexicon/H2142' },
        ],
      },
      {
        title: 'What is not eaten',
        body: 'The niphal imperfect יֵאָכֵל follows לֹא and states what is not eaten.',
        lines: [
          { form: 'וְלֹא יֵאָכֵל חָמֵץ', sound: 've-lo ye-a-khel kha-mets', gloss: 'and no leaven shall be eaten', note: 'niphal imperfect with לֹא' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is זָכוֹר in this verse?', answer: 'It is an infinitive absolute used as a command.' },
      { prompt: 'What does the niphal imperfect יֵאָכֵל express here?', answer: 'It states that leaven will not be eaten.' },
    ],
  },
  {
    slug: 'exod-13-11',
    title: 'Redeeming the firstborn',
    aim: 'Notice the imperfect with a pronominal suffix and the cohortative form אֶפְדֶּה.',
    practices: ['Find יִשְׁאָלְךָ and name the suffix.', 'Find אֶפְדֶּה and say what the speaker will do.'],
    passage: { reference: 'Exodus 13:11–16', href: '/word/read?book=Exodus&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'Suffixes and self-expression', body: 'יִשְׁאָלְךָ is an imperfect with the second-person suffix ךָ: your son will ask you. אֶפְדֶּה is a first-person imperfect with cohortative ending, expressing what the speaker will do. Davidson notes the cohortative form in such contexts.' },
    ],
    steps: [
      {
        title: 'The son asks you',
        body: 'The imperfect יִשְׁאָלְךָ carries a suffix for the person addressed.',
        lines: [
          { form: 'יִשְׁאָלְךָ', sound: 'yish-a-le-kha', gloss: 'he will ask you', note: 'imperfect with second-person suffix', href: '/lexicon/H7592' },
        ],
      },
      {
        title: 'I will redeem',
        body: 'The cohortative אֶפְדֶּה closes the speech with the speaker\'s resolve.',
        lines: [
          { form: 'אֶפְדֶּה', sound: 'ef-de', gloss: 'I will redeem', note: 'first-person cohortative', href: '/lexicon/H6299' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the suffix on יִשְׁאָלְךָ indicate?', answer: 'It indicates the person asked, \'you\'.' },
      { prompt: 'What form is אֶפְדֶּה?', answer: 'It is a first-person cohortative imperfect.' },
    ],
  },
  {
    slug: 'exod-13-17',
    title: 'The way through the wilderness',
    aim: 'Recognize the infinitive construct with a preposition and the participle הֹלֵךְ.',
    practices: ['Find בְּשַׁלַּח and name the preposition.', 'Find הֹלֵךְ and say who goes before the people.'],
    passage: { reference: 'Exodus 13:17–22', href: '/word/read?book=Exodus&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'Construct and participle', body: 'בְּשַׁלַּח is a preposition with an infinitive construct: when Pharaoh sent. הֹלֵךְ is a qal participle describing the LORD going before them. Harper lists such participial forms among the verbal adjectives.' },
    ],
    steps: [
      {
        title: 'When Pharaoh sent',
        body: 'The preposition בְּ with the infinitive construct שַׁלַּח marks the time.',
        lines: [
          { form: 'בְּשַׁלַּח', sound: 'be-shal-lakh', gloss: 'when sent', note: 'preposition with infinitive construct', href: '/lexicon/H7971' },
        ],
      },
      {
        title: 'Going before them',
        body: 'The participle הֹלֵךְ describes the LORD\'s continual going.',
        lines: [
          { form: 'הֹלֵךְ', sound: 'ho-lekh', gloss: 'going', note: 'qal participle', href: '/lexicon/H1980' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the form בְּשַׁלַּח?', answer: 'It is a preposition with an infinitive construct.' },
      { prompt: 'What does the participle הֹלֵךְ describe?', answer: 'It describes the LORD going before the people.' },
    ],
  },
  {
    slug: 'exod-14-1',
    title: 'Turning back by the sea',
    aim: 'Recognize the imperative דַּבֵּר and the waw with a prefixed verb וְיָשֻׁבוּ.',
    practices: ['Find דַּבֵּר and say to whom it is addressed.', 'Find וְיָשֻׁבוּ and say what the people are to do.'],
    passage: { reference: 'Exodus 14:1–4', href: '/word/read?book=Exodus&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Command and consequence', body: 'דַּבֵּר is a piel imperative: speak. וְיָשֻׁבוּ is waw with a prefixed imperfect, continuing the command: and let them turn back. Gesenius–Kautzsch–Cowley describes waw with the imperfect in such sequences.' },
    ],
    steps: [
      {
        title: 'Speak to the people',
        body: 'The piel imperative דַּבֵּר opens the instruction.',
        lines: [
          { form: 'דַּבֵּר', sound: 'da-ber', gloss: 'speak', note: 'piel imperative', href: '/lexicon/H1696' },
        ],
      },
      {
        title: 'Let them turn back',
        body: 'The waw with the prefixed verb וְיָשֻׁבוּ continues the command.',
        lines: [
          { form: 'וְיָשֻׁבוּ', sound: 've-ya-shu-vu', gloss: 'and let them turn back', note: 'waw with prefixed imperfect', href: '/lexicon/H7725' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is דַּבֵּר?', answer: 'It is a piel imperative.' },
      { prompt: 'What does the waw with the prefixed verb וְיָשֻׁבוּ express?', answer: 'It continues the command, \'and let them turn back\'.' },
    ],
  },
  {
    slug: 'exod-14-5',
    title: 'The narrative waw and a suffix on a preposition',
    aim: 'Recognize the prefixed conjugation with a prefixed waw and a pronominal suffix on a preposition.',
    practices: ['Find the waw-prefixed verb in 14:5.', 'Identify the suffix on מֵעָבְדֵנוּ.'],
    passage: { reference: 'Exodus 14:5–14', href: '/word/read?book=Exodus&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Waw with the prefixed conjugation', body: 'A waw attached to a prefixed verb often marks a past narrative sequence. The form וַיֵּהָפֵךְ begins with waw plus the prefixed conjugation. The same pattern appears in וַיֹּאמרוּ. Gesenius–Kautzsch–Cowley describes this narrative waw.' },
    ],
    steps: [
      {
        title: 'The narrative waw',
        body: 'The waw prefixed to a verb can carry the story forward in past time.',
        lines: [
          { form: 'וַיֵּהָפֵךְ', sound: 'vai-ye-fe-kh', gloss: 'and it turned', note: 'waw plus prefixed conjugation', href: '/lexicon/H2015' },
          { form: 'וַיֹּאמרוּ', sound: 'vai-yo-m-ru', gloss: 'and they said', href: '/lexicon/H559' },
        ],
      },
      {
        title: 'Suffix on a preposition',
        body: 'The preposition מִן takes a suffix that means “us” in this phrase.',
        lines: [
          { form: 'מֵעָבְדֵנוּ', sound: 'me-a-ve-de-nu', gloss: 'from serving us', note: 'the suffix נוּ means “us”', href: '/lexicon/H5647' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the waw before the verb in וַיֵּהָפֵךְ signal?', answer: 'It marks a past narrative sequence with the prefixed conjugation.' },
      { prompt: 'What does the suffix on מֵעָבְדֵנוּ mean?', answer: 'It means “us,” so the phrase is “from serving us.”' },
    ],
  },
  {
    slug: 'exod-14-15',
    title: 'A command to speak and to set out',
    aim: 'Recognize the imperative form and its use in direct speech.',
    practices: ['Find the imperative in 14:15.', 'Note the verb with waw in 14:15.'],
    passage: { reference: 'Exodus 14:15–25', href: '/word/read?book=Exodus&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'The imperative', body: 'The imperative gives a direct command. In 14:15 the form דַּבֵּר is an imperative addressed to Moses. Davidson lists this form among the imperative patterns.' },
    ],
    steps: [
      {
        title: 'The imperative form',
        body: 'The imperative is a direct command form, often without a prefixed subject.',
        lines: [
          { form: 'דַּבֵּר', sound: 'dab-ber', gloss: 'speak', note: 'imperative', href: '/lexicon/H1696' },
        ],
      },
      {
        title: 'A prefixed verb after waw',
        body: 'The waw with a prefixed verb continues the sequence of commands and events.',
        lines: [
          { form: 'וְיִסָּעוּ', sound: 've-yis-sa-u', gloss: 'and let them set out', note: 'waw plus prefixed conjugation', href: '/lexicon/H5265' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of form is דַּבֵּר in 14:15?', answer: 'It is an imperative, a direct command to speak.' },
      { prompt: 'What does the waw add to וְיִסָּעוּ?', answer: 'It joins the verb to the sequence, giving “and let them set out.”' },
    ],
  },
  {
    slug: 'exod-14-26',
    title: 'Stretch out your hand',
    aim: 'Recognize an imperative and a waw-prefixed verb that continues the sequence.',
    practices: ['Find the imperative in 14:26.', 'Note the verb with waw in 14:26.'],
    passage: { reference: 'Exodus 14:26–31', href: '/word/read?book=Exodus&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Imperative and prefixed verb', body: 'The imperative נְטֵה gives a command. The form וְיָשֻׁבוּ adds waw to a prefixed verb and continues the sequence. Harper notes that the imperative often stands at the head of a command.' },
    ],
    steps: [
      {
        title: 'The imperative',
        body: 'The imperative is a direct command form.',
        lines: [
          { form: 'נְטֵה', sound: 'ne-te', gloss: 'stretch out', note: 'imperative', href: '/lexicon/H5186' },
        ],
      },
      {
        title: 'Waw with the prefixed conjugation',
        body: 'The waw prefixed to a verb continues the sequence of commands and events.',
        lines: [
          { form: 'וְיָשֻׁבוּ', sound: 've-ya-shu-vu', gloss: 'and let them return', note: 'waw plus prefixed conjugation', href: '/lexicon/H7725' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of form is נְטֵה in 14:26?', answer: 'It is an imperative, a command to stretch out.' },
      { prompt: 'What does the waw add to וְיָשֻׁבוּ?', answer: 'It joins the verb to the sequence, giving “and let them return.”' },
    ],
  },
  {
    slug: 'exod-15-1',
    title: 'A song sung to the Lord',
    aim: 'Recognize the cohortative form and the prefixed conjugation in a song.',
    practices: ['Find the cohortative in 15:1.', 'Note the prefixed verb in 15:1.'],
    passage: { reference: 'Exodus 15:1–11', href: '/word/read?book=Exodus&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'The cohortative', body: 'The form אָשִׁירָה ends in a final ה that marks the cohortative, a first-person volitional form. Gesenius–Kautzsch–Cowley describes this ending. The same verse also has a prefixed verb, יָשִׁיר.' },
    ],
    steps: [
      {
        title: 'The cohortative ending',
        body: 'A final ה on a first-person prefixed verb can mark the cohortative.',
        lines: [
          { form: 'אָשִׁירָה', sound: 'a-shee-ra', gloss: 'I will sing', note: 'cohortative with final ה', href: '/lexicon/H7891' },
        ],
      },
      {
        title: 'The prefixed conjugation',
        body: 'The prefixed conjugation appears here in a past narrative setting.',
        lines: [
          { form: 'יָשִׁיר', sound: 'ya-sheer', gloss: 'sang', note: 'prefixed conjugation', href: '/lexicon/H7891' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final ה on אָשִׁירָה mark?', answer: 'It marks the cohortative, a first-person volitional form.' },
      { prompt: 'What conjugation is יָשִׁיר in 15:1?', answer: 'It is the prefixed conjugation, here rendered as past time.' },
    ],
  },
  {
    slug: 'exod-15-12',
    title: 'Three perfect verbs and an object suffix',
    aim: 'Read three perfect verbs that report the LORD\'s past action, and notice the object suffix on one of them.',
    practices: ['Say each perfect verb aloud and give its gloss.', 'Point out the object ending on the verb for swallow up.'],
    passage: { reference: 'Exodus 15:12–21', href: '/word/read?book=Exodus&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Perfect verbs reporting past action', body: 'These verbs are perfect forms: they present the action as a whole. Each carries a subject ending, and one carries an object ending as well. Gesenius–Kautzsch–Cowley treats these endings under the perfect.' },
    ],
    steps: [
      {
        title: 'Three perfects in a row',
        body: 'The first two verbs end in the same way and name the LORD as subject.',
        lines: [
          { form: 'נָטִיתָ', sound: 'na-tee-ta', gloss: 'you stretched out', href: '/lexicon/H5186' },
          { form: 'נָחִיתָ', sound: 'na-khee-ta', gloss: 'you have led', href: '/lexicon/H5148' },
          { form: 'גָּאָלְתָּ', sound: 'ga-al-ta', gloss: 'you have redeemed', href: '/lexicon/H1350' },
        ],
      },
      {
        title: 'A verb with an object ending',
        body: 'The verb for swallow up ends with a suffix that points to the enemy, not to the LORD.',
        lines: [
          { form: 'תִּבְלָעֵמוֹ', sound: 'tiv-la-e-mo', gloss: 'it swallowed them up', note: 'The final syllable is an object ending.', href: '/lexicon/H1104' },
          { form: 'אָרֶץ', sound: 'a-rets', gloss: 'the earth', href: '/lexicon/H776' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending does נָטִיתָ carry, and what does it show?', answer: 'It is a perfect second-person masculine singular ending, so the verb means you stretched out.' },
      { prompt: 'On תִּבְלָעֵמוֹ, what does the ending after the verb root point to?', answer: 'It is an object ending pointing to the enemies, so the verb means it swallowed them up.' },
    ],
  },
  {
    slug: 'exod-15-22',
    title: 'Not finding water',
    aim: 'Read a negated perfect and a negated prefixed verb side by side, and tell the two apart by their form.',
    practices: ['Find the two negated verbs and say which is perfect and which is prefixed.', 'Read the clause about the bitter water aloud.'],
    passage: { reference: 'Exodus 15:22–27', href: '/word/read?book=Exodus&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Two negated verbs', body: 'The negative word לֹא stands before both verbs here. One verb is a perfect, the other a prefixed form. The form, not the negative, tells you which is which.' },
    ],
    steps: [
      {
        title: 'A negated perfect',
        body: 'The negative comes first, then a perfect verb with its subject ending.',
        lines: [
          { form: 'וְלֹא', sound: 've-lo', gloss: 'and not', href: '/lexicon/H3808' },
          { form: 'מָצְאוּ', sound: 'ma-tsu', gloss: 'they found', href: '/lexicon/H4672' },
          { form: 'מָיִם', sound: 'ma-yim', gloss: 'water', href: '/lexicon/H4325' },
        ],
      },
      {
        title: 'A negated prefixed verb',
        body: 'Here the negative stands before a verb that begins with a prefixed letter.',
        lines: [
          { form: 'יָכְלוּ', sound: 'ya-khe-lu', gloss: 'they could', href: '/lexicon/H3201' },
          { form: 'לִשְׁתֹּת', sound: 'lish-tot', gloss: 'to drink', href: '/lexicon/H8354' },
        ],
      },
    ],
    checks: [
      { prompt: 'In מָצְאוּ, what tells you the subject is plural?', answer: 'The final ending of the perfect verb marks a plural subject, so it means they found.' },
      { prompt: 'What comes right before יָכְלוּ in the verse?', answer: 'The negative וְלֹא comes before it, so the clause reads and they could not.' },
    ],
  },
  {
    slug: 'exod-16-1',
    title: 'A date and a departure',
    aim: 'Read a date phrase built with a cardinal number and an ordinal, and see the infinitive with a suffix that follows it.',
    practices: ['Read the date phrase and name the number and the ordinal.', 'Find the form with the suffix that means their going out.'],
    passage: { reference: 'Exodus 16:1–8', href: '/word/read?book=Exodus&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'Numbers in a date', body: 'A day of the month can be given with a cardinal number plus עָשָׂר, and the month named with an ordinal. Davidson lists these forms among the numerals.' },
    ],
    steps: [
      {
        title: 'The day of the month',
        body: 'The number comes first, then the word for day, then the ordinal for the month.',
        lines: [
          { form: 'בַּחֲמִשָּׁה', sound: 'ba-kha-mish-sha', gloss: 'on the five', note: 'The preposition is prefixed to the number.', href: '/lexicon/H2568' },
          { form: 'עָשָׂר', sound: 'a-sar', gloss: 'ten', href: '/lexicon/H6240' },
          { form: 'יוֹם', sound: 'yom', gloss: 'day', href: '/lexicon/H3117' },
          { form: 'הַשֵּׁנִי', sound: 'ha-she-nee', gloss: 'the second', note: 'ordinal, naming the month' },
        ],
      },
      {
        title: 'Going out with a suffix',
        body: 'The last phrase uses an infinitive with a prefixed preposition and a suffix.',
        lines: [
          { form: 'לְצֵאתָם', sound: 'le-tse-tam', gloss: 'when they went out', note: 'The ending points back to the people.', href: '/lexicon/H3318' },
          { form: 'מֵאֶרֶץ', sound: 'me-e-rets', gloss: 'from the land', href: '/lexicon/H776' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of number is הַשֵּׁנִי in this date phrase?', answer: 'It is an ordinal, meaning the second, used here to name the month.' },
      { prompt: 'What does the ending on לְצֵאתָם show?', answer: 'It is a suffix pointing to the people, so the form means when they went out.' },
    ],
  },
  {
    slug: 'exod-16-9',
    title: 'Coming near and speaking',
    aim: 'Read two imperative forms addressed to a group, and note how the second one differs in spelling from the first.',
    practices: ['Say both imperatives and give their glosses.', 'Compare the endings of the two imperative forms.'],
    passage: { reference: 'Exodus 16:9–21', href: '/word/read?book=Exodus&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'Imperatives to a group', body: 'Both verbs here are imperatives addressed to more than one person. One keeps a final letter that the other does not; the form itself shows the command. Harper sets out these imperative endings.' },
    ],
    steps: [
      {
        title: 'Speak to the congregation',
        body: 'The first imperative is singular in form but is followed by a plural addressee phrase.',
        lines: [
          { form: 'אֱמֹר', sound: 'e-mor', gloss: 'say', href: '/lexicon/H559' },
          { form: 'אֶל', sound: 'el', gloss: 'to', href: '/lexicon/H413' },
          { form: 'כָּל', sound: 'kol', gloss: 'all', href: '/lexicon/H3605' },
        ],
      },
      {
        title: 'Come near',
        body: 'The second imperative ends in a plural ending.',
        lines: [
          { form: 'קִרְבוּ', sound: 'kir-vu', gloss: 'come near', note: 'The final syllable marks a plural addressee.', href: '/lexicon/H7126' },
          { form: 'לִפְנֵי', sound: 'lif-ne', gloss: 'before', href: '/lexicon/H6440' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending of קִרְבוּ tell you about the addressees?', answer: 'The plural ending shows the command is given to more than one person, so it means come near, all of you.' },
      { prompt: 'What is the gloss of אֱמֹר in this verse?', answer: 'It is an imperative meaning say.' },
    ],
  },
  {
    slug: 'exod-16-22',
    title: 'The infinitive absolute after the finite verb',
    aim: 'Read an infinitive absolute that follows a finite verb of the same root for emphasis.',
    practices: ['Find the two baking words in the verse and say which one is the command.', 'Point out the two boiling words and read them aloud.'],
    passage: { reference: 'Exodus 16:22–30', href: '/word/read?book=Exodus&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'Infinitive absolute after the verb', body: 'Hebrew can place an infinitive absolute next to a finite verb of the same root to strengthen the statement. In this verse the finite verb comes first and the infinitive absolute follows: תֹּאפוּ אֵפוּ, \'you shall surely bake\', and תְּבַשְּׁלוּ בַּשֵּׁלוּ, \'you shall surely boil\'. The infinitive has no person or number; the finite verb carries the grammar. Gesenius–Kautzsch–Cowley describes the infinitive absolute used for emphasis.' },
    ],
    steps: [
      {
        title: 'Bake',
        body: 'The finite verb stands first, then the infinitive absolute. Both come from the same root.',
        lines: [
          { form: 'תֹּאפוּ', sound: 'to-foo', gloss: 'you shall bake', note: 'prefixed form, second person plural', href: '/lexicon/H644' },
          { form: 'אֵפוּ', sound: 'e-foo', gloss: 'bake', note: 'infinitive absolute before the command', href: '/lexicon/H644' },
        ],
      },
      {
        title: 'Boil',
        body: 'The same pattern appears a second time in the verse with another root.',
        lines: [
          { form: 'תְּבַשְּׁלוּ', sound: 'te-vash-she-loo', gloss: 'you shall boil', href: '/lexicon/H1310' },
          { form: 'בַּשֵּׁלוּ', sound: 'bash-she-loo', gloss: 'boil', note: 'infinitive absolute before the command', href: '/lexicon/H1310' },
        ],
      },
    ],
    checks: [
      { prompt: 'In אֵפוּ and תֹּאפוּ, which form carries person and number?', answer: 'תֹּאפוּ is the finite verb; אֵפוּ is the infinitive absolute, which has no person or number.' },
      { prompt: 'What does the pair בַּשֵּׁלוּ after תְּבַשְּׁלוּ add to the sentence?', answer: 'The infinitive absolute adds emphasis to the finite verb.' },
    ],
  },
  {
    slug: 'exod-16-31',
    title: 'A noun with a pronoun ending',
    aim: 'See how a noun takes a pronoun ending to say whose or what it is.',
    practices: ['Find the word for name with its ending and say what the ending adds.', 'Compare the word for taste with its ending.'],
    passage: { reference: 'Exodus 16:31–36', href: '/word/read?book=Exodus&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'Noun plus pronoun ending', body: 'A noun can carry a pronoun ending instead of a separate pronoun word. שְׁמוֹ is the noun for name with a third person singular ending, so it means his name. וְטַעְמוֹ is the noun for taste with the same ending, his taste. The ending is written on the noun and no separate word for his appears.' },
    ],
    steps: [
      {
        title: 'His name',
        body: 'The noun for name stands with a third person singular ending.',
        lines: [
          { form: 'שְׁמוֹ', sound: 'she-mo', gloss: 'his name', note: 'noun with a pronoun ending', href: '/lexicon/H8034' },
        ],
      },
      {
        title: 'Its taste',
        body: 'The noun for taste carries the same kind of ending.',
        lines: [
          { form: 'וְטַעְמוֹ', sound: 've-ta-mo', gloss: 'and its taste', href: '/lexicon/H2940' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending on שְׁמוֹ tell you?', answer: 'It marks a third person singular possessor, so the word means his name.' },
      { prompt: 'Does וְטַעְמוֹ need a separate word for its?', answer: 'No, the pronoun ending on the noun already carries that meaning.' },
    ],
  },
  {
    slug: 'exod-17-1',
    title: 'A purpose clause with ל',
    aim: 'Recognize a prefixed ל with an infinitive that states a purpose.',
    practices: ['Find the word for drinking and say what purpose it names.', 'Read the phrase for setting out with its journey word.'],
    passage: { reference: 'Exodus 17:1–7', href: '/word/read?book=Exodus&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'Purpose with prefixed ל and infinitive', body: 'A prefixed ל before an infinitive construct often names the purpose of what came before. In this verse the people camp and there is no water לִשְׁתֹּת הָעָם, that is, water for the people to drink. The ל plus infinitive tells what the water was for. Davidson notes this use of the prefixed ל.' },
    ],
    steps: [
      {
        title: 'Water for drinking',
        body: 'The prefixed ל joins the infinitive to state the purpose.',
        lines: [
          { form: 'מַיִם', sound: 'ma-yim', gloss: 'water', href: '/lexicon/H4325' },
          { form: 'לִשְׁתֹּת', sound: 'lish-tot', gloss: 'to drink', note: 'prefixed ל with an infinitive', href: '/lexicon/H8354' },
        ],
      },
      {
        title: 'Setting out',
        body: 'The journey word carries a pronoun ending that matches the people.',
        lines: [
          { form: 'לְמַסְעֵיהֶם', sound: 'le-mas-e-hem', gloss: 'by stages', note: 'prefixed ל with a plural pronoun ending', href: '/lexicon/H4550' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefixed ל on לִשְׁתֹּת express?', answer: 'It marks the purpose, water for the people to drink.' },
      { prompt: 'What does the ending on לְמַסְעֵיהֶם show?', answer: 'It is a third person plural ending, their stages.' },
    ],
  },
  {
    slug: 'exod-17-8',
    title: 'A command to one person',
    aim: 'Read a singular imperative and a following imperative with prefixed waw.',
    practices: ['Find the word for choosing and say who is addressed.', 'Read the word for going out and the word for fighting.'],
    passage: { reference: 'Exodus 17:8–16', href: '/word/read?book=Exodus&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'Singular imperative', body: 'An imperative addressed to one person has no prefixed ת and no plural ending. בְּחַר is such a command, choose, spoken to Joshua alone. A second command follows it joined by waw, וְצֵא, go out. The short forms show a single addressee.' },
    ],
    steps: [
      {
        title: 'Choose',
        body: 'The command is short and has no plural ending.',
        lines: [
          { form: 'בְּחַר', sound: 'be-khar', gloss: 'choose', note: 'singular imperative', href: '/lexicon/H977' },
        ],
      },
      {
        title: 'Go out and fight',
        body: 'A waw joins a second command, and a further command follows.',
        lines: [
          { form: 'וְצֵא', sound: 've-tse', gloss: 'and go out', note: 'singular imperative with waw', href: '/lexicon/H3318' },
          { form: 'הִלָּחֵם', sound: 'hil-la-khem', gloss: 'fight', href: '/lexicon/H3898' },
        ],
      },
    ],
    checks: [
      { prompt: 'How do you know בְּחַר is addressed to one person?', answer: 'It is a short imperative with no plural ending, so a single addressee is meant.' },
      { prompt: 'What does the waw on וְצֵא do?', answer: 'It joins a second command to the first.' },
    ],
  },
  {
    slug: 'exod-18-1',
    title: 'The infinitive construct with prefixed ל',
    aim: 'Recognize a prefixed ל with an infinitive construct and read it as purpose or result.',
    practices: ['Say לֶאֱכָל aloud and name the prefixed preposition.', 'Find the prefixed ל plus infinitive in verse 12.'],
    passage: { reference: 'Exodus 18:1–12', href: '/word/read?book=Exodus&chapter=18' },
    status: 'ready',
    notes: [
      { title: 'Purpose with a prefixed ל', body: 'A ל prefixed to an infinitive construct often marks purpose: the action named is what someone sets out to do. In לֶאֱכָל לֶחֶם the elders come in order to eat bread. Read the prefixed ל as \'to\' or \'in order to\' and let the context decide. Gesenius–Kautzsch–Cowley treats this use under the infinitive construct.' },
    ],
    steps: [
      {
        title: 'Hear the purpose clause',
        body: 'The people come to Moses with a stated aim.',
        lines: [
          { form: 'אֱלֹהִים', sound: 'e-lo-heem', gloss: 'God', href: '/lexicon/H430' },
        ],
      },
      {
        title: 'A second purpose phrase',
        body: 'The elders come together for a meal before God.',
        lines: [
          { form: 'לֶאֱכָל', sound: 'le-e-khal', gloss: 'to eat', note: 'infinitive construct with prefixed ל', href: '/lexicon/H398' },
          { form: 'לֶחֶם', sound: 'le-khem', gloss: 'bread', href: '/lexicon/H3899' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefixed ל on לֶאֱכָל signal?', answer: 'It marks purpose, so the elders come in order to eat bread.' },
      { prompt: 'In לֶאֱכָל, what is the form after the prefixed ל?', answer: 'It is an infinitive construct, giving the sense \'to eat\'.' },
    ],
  },
  {
    slug: 'exod-18-13',
    title: 'The infinitive absolute before a finite verb',
    aim: 'Notice an infinitive absolute placed before a finite verb of the same root to strengthen the statement.',
    practices: ['Say נָבֹל תִּבֹּל and point to the two forms of the same root.', 'Read the infinitive absolute in verse 13 and give its gloss.'],
    passage: { reference: 'Exodus 18:13–27', href: '/word/read?book=Exodus&chapter=18' },
    status: 'ready',
    notes: [
      { title: 'Two forms of one root', body: 'When an infinitive absolute stands before a finite verb of the same root, the pair reads as an emphatic statement. In נָבֹל תִּבֹּל the first form is the infinitive absolute and the second is the finite verb; together they mean \'you will surely wear away.\' The infinitive absolute keeps its own shape and does not take the person of the verb. Davidson describes this pairing as a common way to intensify.' },
    ],
    steps: [
      {
        title: 'The emphatic pair',
        body: 'Jethro warns Moses with a doubled root.',
        lines: [
          { form: 'נָבֹל', sound: 'na-vol', gloss: 'to wear away', note: 'infinitive absolute', href: '/lexicon/H5034' },
          { form: 'תִּבֹּל', sound: 'tib-bol', gloss: 'you will wear away', note: 'finite verb, same root', href: '/lexicon/H5034' },
        ],
      },
      {
        title: 'The infinitive construct',
        body: 'The same chapter uses an infinitive construct in a command setting.',
        lines: [
          { form: 'לִשְׁפֹּט', sound: 'lish-pot', gloss: 'to judge', note: 'infinitive construct with prefixed ל', href: '/lexicon/H8199' },
        ],
      },
    ],
    checks: [
      { prompt: 'In נָבֹל תִּבֹּל, which form is the infinitive absolute?', answer: 'נָבֹל is the infinitive absolute, and תִּבֹּל is the finite verb of the same root.' },
      { prompt: 'What does the doubled root add to the sentence?', answer: 'It strengthens the statement, giving the sense \'you will surely wear away.\'' },
    ],
  },
  {
    slug: 'exod-19-1',
    title: 'The infinitive construct with prefixed ל after a time phrase',
    aim: 'Read a prefixed ל plus infinitive construct that dates an event.',
    practices: ['Say לְצֵאת and name the prefixed preposition.', 'Find the time phrase that opens verse 1.'],
    passage: { reference: 'Exodus 19:1–8', href: '/word/read?book=Exodus&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'Dating with a prefixed ל', body: 'A ל prefixed to an infinitive construct can attach a time clause to a date. In לְצֵאת בְּנֵי יִשְׂרָאֵל מֵאֶרֶץ מִצְרָיִם the phrase means \'from the going out of the Israelites from the land of Egypt.\' The infinitive names the event, and the prefixed ל links it to the month just named. BDB lists this prepositional use with the infinitive.' },
    ],
    steps: [
      {
        title: 'The opening date',
        body: 'The month is named, then the event that fixes it.',
        lines: [
          { form: 'בַּחֹדֶשׁ', sound: 'ba-kho-desh', gloss: 'in the month', href: '/lexicon/H2320' },
          { form: 'לְצֵאת', sound: 'le-tset', gloss: 'from the going out of', note: 'infinitive construct with prefixed ל', href: '/lexicon/H3318' },
        ],
      },
      {
        title: 'The people named',
        body: 'The infinitive phrase carries its own subject.',
        lines: [
          { form: 'בְּנֵי', sound: 'be-nee', gloss: 'sons of', href: '/lexicon/H1121' },
          { form: 'יִשְׂרָאֵל', sound: 'yis-ra-el', gloss: 'Israel', href: '/lexicon/H3478' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefixed ל on לְצֵאת do in verse 1?', answer: 'It attaches the infinitive to the date, giving the sense \'from the going out of.\'' },
      { prompt: 'Which word is the infinitive construct in לְצֵאת?', answer: 'צֵאת is the infinitive construct, and ל is the prefixed preposition.' },
    ],
  },
  {
    slug: 'exod-19-9',
    title: 'The infinitive construct with a pronoun suffix',
    aim: 'Recognize an infinitive construct that carries a pronoun ending and read the ending as the subject of the action.',
    practices: ['Say בְּדַבְּרִי and name the ending.', 'Read the clause that follows the infinitive.'],
    passage: { reference: 'Exodus 19:9–15', href: '/word/read?book=Exodus&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'An infinitive with a pronoun ending', body: 'An infinitive construct can take a pronoun ending, and that ending names who performs the action. In בְּדַבְּרִי the prefixed ב plus the infinitive דַבֵּר carries a first-person ending, so the phrase means \'when I speak.\' The ending is not a separate word; it is written onto the infinitive. Harper notes this suffixed infinitive as a regular feature of the prose.' },
    ],
    steps: [
      {
        title: 'The suffixed infinitive',
        body: 'The LORD names the moment the people will hear.',
        lines: [
          { form: 'בְּדַבְּרִי', sound: 'be-dab-ree', gloss: 'when I speak', note: 'infinitive construct with prefixed ב and first-person ending', href: '/lexicon/H1696' },
          { form: 'עִמָּךְ', sound: 'im-makh', gloss: 'with you', href: '/lexicon/H5973' },
        ],
      },
      {
        title: 'The purpose clause',
        body: 'The prefixed בַּעֲבוּר introduces the reason.',
        lines: [
          { form: 'בַּעֲבוּר', sound: 'ba-a-voor', gloss: 'so that', href: '/lexicon/H5668' },
          { form: 'יִשְׁמַע', sound: 'yish-ma', gloss: 'he will hear', href: '/lexicon/H8085' },
        ],
      },
    ],
    checks: [
      { prompt: 'In בְּדַבְּרִי, who is the speaker?', answer: 'The first-person ending shows that the LORD himself is the one speaking.' },
      { prompt: 'What does the prefixed ב on בְּדַבְּרִי add?', answer: 'It gives the sense \'when\' or \'in my speaking,\' linking the infinitive to the clause.' },
    ],
  },
  {
    slug: 'exod-19-16',
    title: 'The participle as a continuing sound',
    aim: 'Recognize a participle that describes an ongoing action.',
    practices: ['Find the participle in the verse and say what is continuing.', 'Read the phrase aloud with its noun.'],
    passage: { reference: 'Exodus 19:16–25', href: '/word/read?book=Exodus&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'A form for ongoing action', body: 'The form הוֹלֵךְ describes action in progress, not a finished act. It sits beside the noun קוֹל and tells what the sound keeps doing. Gesenius–Kautzsch–Cowley treats this use of the participle as durative.' },
    ],
    steps: [
      {
        title: 'Hear the phrase',
        body: 'The noun comes first, then the participle, then a second descriptor.',
        lines: [
          { form: 'קוֹל הַשּׁוֹפָר', sound: 'kol hash-sho-far', gloss: 'the sound of the trumpet', note: 'Two nouns joined; the second narrows the first.' },
          { form: 'הוֹלֵךְ', sound: 'ho-lekh', gloss: 'going', note: 'A participle: action in progress.', href: '/lexicon/H1980' },
          { form: 'וְחָזֵק', sound: 've-kha-zek', gloss: 'and stronger', note: 'Joined by waw to the participle.', href: '/lexicon/H2390' },
        ],
      },
      {
        title: 'Read the whole line',
        body: 'Put the pieces together and note how the participle keeps the sound moving.',
        lines: [
          { form: 'מְאֹד', sound: 'me-od', gloss: 'very', href: '/lexicon/H3966' },
          { form: 'מֹשֶׁה יְדַבֵּר', sound: 'mo-sheh ye-dab-ber', gloss: 'Moses was speaking' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the form הוֹלֵךְ describe in this verse?', answer: 'It describes the sound of the trumpet as continuing to grow.' },
      { prompt: 'Which word in the phrase קוֹל הַשּׁוֹפָר tells which sound is meant?', answer: 'The noun הַשּׁוֹפָר narrows קוֹל to the sound of the horn.' },
    ],
  },
  {
    slug: 'exod-20-1',
    title: 'לֹא with the imperfect for a prohibition',
    aim: 'Recognize a prohibition built from לֹא and an imperfect verb.',
    practices: ['Find two prohibitions in the chapter and name the verb after לֹא.', 'Say the prohibition aloud as a short phrase.'],
    passage: { reference: 'Exodus 20:1–11', href: '/word/read?book=Exodus&chapter=20' },
    status: 'ready',
    notes: [
      { title: 'Negating an imperfect', body: 'When לֹא stands before an imperfect verb, the pair states a prohibition. The verb keeps its imperfect shape and the negative particle comes first. Davidson lists this combination among the standard negative constructions.' },
    ],
    steps: [
      {
        title: 'See the pattern',
        body: 'The negative particle comes first, then the imperfect verb.',
        lines: [
          { form: 'לֹא תַעֲשֶׂה', sound: 'lo ta-a-seh', gloss: 'you shall not make', note: 'לֹא plus an imperfect verb.' },
          { form: 'לֹא תִשָּׂא', sound: 'lo tis-sa', gloss: 'you shall not take' },
        ],
      },
      {
        title: 'The same shape again',
        body: 'The pattern repeats with a different verb.',
        lines: [
          { form: 'לֹא יִהְיֶה', sound: 'lo yih-yeh', gloss: 'you shall not have' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two elements make the prohibition לֹא תַעֲשֶׂה?', answer: 'The negative particle לֹא followed by the imperfect verb תַעֲשֶׂה.' },
      { prompt: 'In לֹא תִשָּׂא, which word carries the negative force?', answer: 'The particle לֹא, which stands before the verb.' },
    ],
  },
  {
    slug: 'exod-20-12',
    title: 'The imperative כַּבֵּד',
    aim: 'Recognize an imperative verb that opens a command.',
    practices: ['Point to the imperative and say what action it names.', 'Compare it with the prohibitions nearby.'],
    passage: { reference: 'Exodus 20:12–17', href: '/word/read?book=Exodus&chapter=20' },
    status: 'ready',
    notes: [
      { title: 'A direct command form', body: 'The form כַּבֵּד opens the line as a direct command. It is an imperative, a form used for telling someone to act. Harper presents the imperative as the plain command form of the verb.' },
    ],
    steps: [
      {
        title: 'The command verb',
        body: 'The imperative stands first, then its object.',
        lines: [
          { form: 'כַּבֵּד', sound: 'kab-bed', gloss: 'honor', note: 'An imperative.', href: '/lexicon/H3513' },
          { form: 'אֶת אָבִיךָ', sound: 'et a-vee-kha', gloss: 'your father', note: 'The object marker with a noun bearing a pronoun ending.' },
        ],
      },
      {
        title: 'Purpose that follows',
        body: 'A purpose clause follows the command.',
        lines: [
          { form: 'לְמַעַן', sound: 'le-ma-an', gloss: 'that', href: '/lexicon/H4616' },
          { form: 'יַאֲרִכוּן', sound: 'ya-a-ri-khun', gloss: 'they may be long', href: '/lexicon/H748' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of verb is כַּבֵּד?', answer: 'It is an imperative, a direct command form.' },
      { prompt: 'Which word introduces the purpose clause after the command?', answer: 'The particle לְמַעַן introduces it.' },
    ],
  },
  {
    slug: 'exod-20-18',
    title: 'The participle describing what the people saw',
    aim: 'Recognize a participle used to describe an ongoing state.',
    practices: ['Find the participle and say who it describes.', 'Read the line and note the verbs that follow.'],
    passage: { reference: 'Exodus 20:18–26', href: '/word/read?book=Exodus&chapter=20' },
    status: 'ready',
    notes: [
      { title: 'A participle in a descriptive clause', body: 'The form רֹאִים describes the people as seeing, an action in progress rather than a completed act. It agrees with the plural subject הָעָם. BDB lists this root among verbs of seeing.' },
    ],
    steps: [
      {
        title: 'The describing word',
        body: 'The subject comes first, then the participle.',
        lines: [
          { form: 'הָעָם רֹאִים', sound: 'ha-am ro-eem', gloss: 'the people were seeing', note: 'A plural participle agreeing with its subject.' },
          { form: 'אֶת הַקּוֹלֹת', sound: 'et hak-ko-lot', gloss: 'the thunderings', note: 'The object marker before a definite noun.' },
        ],
      },
      {
        title: 'What followed',
        body: 'Completed actions follow the description.',
        lines: [
          { form: 'וַיָּנֻעוּ', sound: 'vai-ya-nu-u', gloss: 'and they trembled', href: '/lexicon/H5128' },
          { form: 'וַיַּעַמְדוּ', sound: 'vai-ya-am-du', gloss: 'and they stood', href: '/lexicon/H5975' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle רֹאִים describe?', answer: 'It describes the people as seeing, an action in progress.' },
      { prompt: 'Which noun does רֹאִים agree with?', answer: 'It agrees with the plural subject הָעָם.' },
    ],
  },
]
