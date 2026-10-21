import type { CourseLesson } from './types'

export const aramaicWorkbenchMoreLessons: CourseLesson[] = [
  {
    slug: 'wb-more-2-5',
    title: 'The condition with הֵן',
    aim: 'What condition does הֵן set, and what follows if the dream is not made known?',
    practices: ['Read the line aloud, pausing after הֵן.', 'Identify the two parts: condition and consequence.'],
    passage: { reference: 'Daniel 2:5', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'הֵן introduces a condition', body: 'הֵן means \'if\'. It sets a condition: לָא תְהוֹדְעוּנַּנִּי חֶלְמָא וּפִשְׁרֵהּ, \'if you do not make known to me the dream and its interpretation\'. The consequence follows: הַדָּמִין תִּתְעַבְדוּן וּבָתֵּיכוֹן נְוָלִי יִתְּשָׂמוּן, \'you shall be made pieces, and your houses made a dunghill\'. The condition is real; the consequence is stated as what will happen.' },
    ],
    steps: [
      {
        title: 'Find the condition',
        body: 'The condition begins with הֵן and ends with וּפִשְׁרֵהּ. It names what the king demands: the dream and its interpretation.',
        lines: [
          { form: 'הֵן', sound: 'hen', gloss: 'if', href: '/lexicon/H2006?language=aramaic' },
          { form: 'לָא תְהוֹדְעוּנַּנִי חֶלְמָא וּפִשְׁרֵהּ', sound: 'la te-ho-de-u-nan-ni khel-ma u-fish-reh', gloss: 'you do not make known to me the dream and its interpretation' },
        ],
      },
      {
        title: 'Find the consequence',
        body: 'The consequence is introduced by the verb תִּתְעַבְדוּן and continues with יִתְּשָׂמוּן. It describes what will be done to the offenders.',
        lines: [
          { form: 'הַדָּמִין תִּתְעַבְדוּן', sound: 'had-da-min tit-av-dun', gloss: 'you shall be made pieces' },
          { form: 'וּבָתֵּיכוֹן נְוָלִי יִתְּשָׂמוּן', sound: 'u-vat-tei-khon ne-va-li yit-te-sa-mun', gloss: 'and your houses shall be made a dunghill' },
        ],
      },
    ],
    checks: [
      { prompt: 'What condition does הֵן set in this line?', answer: 'The condition is that the dream and its interpretation are not made known to the king.' },
      { prompt: 'What follows if the condition is not met?', answer: 'The offenders will be made pieces and their houses made a dunghill.' },
    ],
  },
  {
    slug: 'wb-more-2-20',
    title: 'The wish with לֶהֱוֵא',
    aim: 'Does לֶהֱוֵא state a fact or ask that something be?',
    practices: ['Read the line aloud, stressing לֶהֱוֵא.', 'Note the predicate מְבָרַךְ after the verb.'],
    passage: { reference: 'Daniel 2:20', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'לֶהֱוֵא expresses a wish', body: 'לֶהֱוֵא is a form of the verb \'to be\'. Here it does not state a fact but expresses a wish: \'let the name of God be blessed\'. The predicate is מְבָרַךְ, \'blessed\'. The whole clause is a blessing, not a prediction.' },
    ],
    steps: [
      {
        title: 'The verb and its predicate',
        body: 'The verb לֶהֱוֵא comes first, then the subject שְׁמֵהּ, then the predicate מְבָרַךְ. The order helps show that the verb is volitive.',
        lines: [
          { form: 'לֶהֱוֵא', sound: 'le-he-ve', gloss: 'let it be', href: '/lexicon/H1934?language=aramaic' },
          { form: 'שְׁמֵהּ', sound: 'she-meh', gloss: 'his name', href: '/lexicon/H8036?language=aramaic' },
          { form: 'מְבָרַךְ', sound: 'me-va-rakh', gloss: 'blessed', href: '/lexicon/H1289?language=aramaic' },
        ],
      },
      {
        title: 'The full clause',
        body: 'The clause לֶהֱוֵא שְׁמֵהּ דִּי אֱלָהָא מְבָרַךְ means \'let the name of God be blessed\'. The particle דִּי introduces the genitive \'of God\'.',
        lines: [
          { form: 'לֶהֱוֵא שְׁמֵהּ דִּי אֱלָהָא מְבָרַךְ', sound: 'le-he-ve she-meh di e-la-ha me-va-rakh', gloss: 'let the name of God be blessed' },
        ],
      },
    ],
    checks: [
      { prompt: 'Does לֶהֱוֵא state a fact or express a wish?', answer: 'It expresses a wish: \'let the name of God be blessed\'.' },
      { prompt: 'What is the predicate of לֶהֱוֵא?', answer: 'The predicate is מְבָרַךְ, \'blessed\'.' },
    ],
  },
  {
    slug: 'wb-more-2-23',
    title: 'The object suffix on a verb',
    aim: 'Whom does the suffix -נִי on הוֹדַעְתַּנִי name, and what is the thing made known?',
    practices: ['Read the line aloud, noting the suffix on the verb.', 'Identify the speaker and the thing made known.'],
    passage: { reference: 'Daniel 2:23', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The suffix -נִי marks the object', body: 'On a verb, the suffix -נִי marks the first-person singular object: \'me\'. In הוֹדַעְתַּנִי the verb means \'you made known\' and the suffix adds \'to me\'. Daniel is the speaker, so the suffix names him. The next clause says what was made known: what they asked of him.' },
    ],
    steps: [
      {
        title: 'The verb with its suffix',
        body: 'הוֹדַעְתַּנִי is the Aphel of ידע with the object suffix -נִי. It means \'you made known to me\'.',
        lines: [
          { form: 'הוֹדַעְתַּנִי', sound: 'ho-da-ti-ni', gloss: 'you made known to me', href: '/lexicon/H3046?language=aramaic' },
        ],
      },
      {
        title: 'What was made known',
        body: 'The next clause, דִּי מִלַּת מַלְכָּא הוֹדַעְתֶּנָא, states what was made known: the king\'s matter. So the suffix names Daniel, and the thing made known is the king\'s matter.',
        lines: [
          { form: 'מִלַּת מַלְכָּא', sound: 'mil-lat mal-ka', gloss: 'the king\'s matter' },
          { form: 'הוֹדַעְתֶּנָא', sound: 'ho-da-te-na', gloss: 'we made known', href: '/lexicon/H3046?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Whom does the suffix -נִי on הוֹדַעְתַּנִי name?', answer: 'It names Daniel, the speaker: \'me\'.' },
      { prompt: 'What is the thing made known?', answer: 'What they asked of him, as the next clause says.' },
    ],
  },
  {
    slug: 'wb-more-2-30',
    title: 'The possessive suffix on a noun',
    aim: 'Whose heart does לִבְבָךְ name, and what does the suffix -ָךְ mark?',
    practices: ['Read the line aloud, noting the suffix on the noun.', 'Identify the possessor and the thing possessed.'],
    passage: { reference: 'Daniel 2:30', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The suffix -ָךְ marks the possessor', body: 'On a noun, the suffix -ָךְ marks the second-person masculine singular possessor: \'your\'. In לִבְבָךְ the noun is \'heart\' and the suffix makes it \'your heart\'. The context shows that the heart belongs to the king, so the suffix names the king as possessor.' },
    ],
    steps: [
      {
        title: 'The noun with its suffix',
        body: 'לִבְבָךְ is the noun לבב with the suffix -ָךְ. It means \'your heart\'.',
        lines: [
          { form: 'לִבְבָךְ', sound: 'lib-vakh', gloss: 'your heart', href: '/lexicon/H3825?language=aramaic' },
        ],
      },
      {
        title: 'The possessor in context',
        body: 'The line addresses the king, so the suffix -ָךְ refers to him. The heart is the king\'s, and the suffix marks him as possessor.',
        lines: [
          { form: 'וְרַעְיוֹנֵי לִבְבָךְ', sound: 've-ra-yo-nei lib-vakh', gloss: 'and the thoughts of your heart' },
        ],
      },
    ],
    checks: [
      { prompt: 'Whose heart does לִבְבָךְ name?', answer: 'It names the king\'s heart, since the line addresses him.' },
      { prompt: 'What does the suffix -ָךְ mark on לִבְבָךְ?', answer: 'It marks the possessor, second masculine singular: \'your\'.' },
    ],
  },
  {
    slug: 'wb-more-2-11',
    title: 'The relative clause after the word',
    aim: 'Which noun does the דִּי clause describe, and what does it say about it?',
    practices: ['Find the noun before דִּי.', 'Read the clause as a description of that noun.'],
    passage: { reference: 'Daniel 2:11', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Relative clause', body: 'The particle דִּי can introduce a clause that describes a noun. The noun it describes comes just before it. Here the noun is מִלְּתָא, and the clause דִּי מַלְכָּה שָׁאֵל tells what kind of word it is: the word that the king asks. The predicate of the clause is יַקִּירָה, weighty.' },
    ],
    steps: [
      {
        title: 'Find the antecedent',
        body: 'The word before דִּי is מִלְּתָא, word. The clause that follows describes it.',
        lines: [
          { form: 'מִלְּתָא', sound: 'mil-te-ta', gloss: 'word' },
          { form: 'דִּי', sound: 'dee', gloss: 'that, which', href: '/lexicon/H1768?language=aramaic' },
        ],
      },
      {
        title: 'Read the predicate',
        body: 'Inside the clause, מַלְכָּה is the subject of שָׁאֵל, and יַקִּירָה says the word is weighty.',
        lines: [
          { form: 'מַלְכָּה שָׁאֵל', sound: 'mal-ka sha-el', gloss: 'the king asks' },
          { form: 'יַקִּירָה', sound: 'yaq-qee-ra', gloss: 'weighty, honorable', href: '/lexicon/H3358?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun does the דִּי clause describe in this line?', answer: 'It describes מִלְּתָא, the word.' },
      { prompt: 'What does the clause say about that word?', answer: 'It says the word is weighty, the one the king asks.' },
    ],
  },
  {
    slug: 'wb-more-2-8',
    title: 'The reason introduced by כָּל קֳבֵל דִּי',
    aim: 'What does כָּל קֳבֵל דִּי introduce, and what reason does it give?',
    practices: ['Locate the compound conjunction.', 'Identify the reason it gives.'],
    passage: { reference: 'Daniel 2:8', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Causal clause', body: 'The phrase כָּל קֳבֵל דִּי introduces a reason. It gives the king\'s reason for being sure: because they have seen that the matter is gone from him. It is not a purpose clause.' },
    ],
    steps: [
      {
        title: 'Find the conjunction',
        body: 'The words כָּל קֳבֵל דִּי come before the reason clause.',
        lines: [
          { form: 'כָּל קֳבֵל דִּי', sound: 'kol qo-vel dee', gloss: 'because, forasmuch as' },
        ],
      },
      {
        title: 'Read the reason',
        body: 'The clause after the conjunction states what they have seen: that the matter is gone from him.',
        lines: [
          { form: 'חֲזֵיתוֹן', sound: 'kha-zay-ton', gloss: 'you have seen', href: '/lexicon/H2370?language=aramaic' },
          { form: 'אַזְדָּא מִנִּי מִלְּתָא', sound: 'az-da min-nee mil-te-ta', gloss: 'the matter is gone from me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does כָּל קֳבֵל דִּי introduce in this line?', answer: 'It introduces a causal clause giving the king\'s reason.' },
      { prompt: 'What reason does the clause give?', answer: 'Because they have seen that the matter is gone from him.' },
    ],
  },
  {
    slug: 'wb-more-2-28',
    title: 'The contrast with nevertheless',
    aim: 'What does בְּרַם set against the line before it?',
    practices: ['Identify the particle.', 'State the contrast it marks.'],
    passage: { reference: 'Daniel 2:28', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Adversative particle', body: 'The particle בְּרַם marks a contrast with what precedes. Here it sets the failure of the wise men against the truth that there is a God in heaven who reveals mysteries. It introduces the contrast, not the whole verse.' },
    ],
    steps: [
      {
        title: 'Find the particle',
        body: 'The line opens with בְּרַם, which signals a turn.',
        lines: [
          { form: 'בְּרַם', sound: 'be-ram', gloss: 'nevertheless, but', href: '/lexicon/H1297?language=aramaic' },
        ],
      },
      {
        title: 'Name the contrast',
        body: 'What follows is the positive side: there is a God in heaven who reveals mysteries.',
        lines: [
          { form: 'אִיתַי אֱלָהּ בִּשְׁמַיָּא גָּלֵא רָזִין', sound: 'ee-tay e-lah bish-may-ya ga-le ra-zeen', gloss: 'there is a God in heaven, a revealer of mysteries' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does בְּרַם set against the line before it?', answer: 'It contrasts the wise men\'s inability with the fact that there is a God in heaven who reveals mysteries.' },
      { prompt: 'Does בְּרַם introduce a contrast or a purpose?', answer: 'It introduces a contrast.' },
    ],
  },
  {
    slug: 'wb-more-2-31',
    title: 'The pointing word behold',
    aim: 'What does וַאֲלוּ put before the king, and does it report a new event or point to something in the vision?',
    practices: ['Locate the presentative particle.', 'See what it points to.'],
    passage: { reference: 'Daniel 2:31', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Presentative particle', body: 'The particle וַאֲלוּ points to something and presents it to view. It does not report a new event; it directs attention. Here it points to the great image in the vision. The seeing is already framed by חָזֵה הֲוַיְתָ.' },
    ],
    steps: [
      {
        title: 'Find the particle',
        body: 'The word וַאֲלוּ comes after the seeing is introduced.',
        lines: [
          { form: 'וַאֲלוּ', sound: 'wa-a-loo', gloss: 'and behold', href: '/lexicon/H431?language=aramaic' },
        ],
      },
      {
        title: 'See what it points to',
        body: 'What follows is the object presented: a great image.',
        lines: [
          { form: 'צְלֵם חַד שַׂגִּיא', sound: 'tse-lem khad sag-gee', gloss: 'one great image' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַאֲלוּ put before the king?', answer: 'It points to the great image in the vision.' },
      { prompt: 'Does וַאֲלוּ report a new event or point to something in the vision?', answer: 'It points to something in the vision.' },
    ],
  },
  {
    slug: 'wb-more-3-14',
    title: 'A question with two negated verbs',
    aim: 'Is the line a question, and what does הַצְדָּא ask the hearers to admit?',
    practices: ['Read the line aloud, pausing at הַצְדָּא.', 'Find the two negated verbs after לָא.'],
    passage: { reference: 'Daniel 3:14', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The particle הַצְדָּא', body: 'הַצְדָּא introduces a question that expects the answer yes. It asks the hearers to admit that they do not serve the king\'s gods and do not worship the golden image. The two negated verbs are פָּלְחִין and סָגְדִין, each preceded by לָא.' },
    ],
    steps: [
      {
        title: 'The question particle',
        body: 'הַצְדָּא stands first in the line. It signals a question, not a statement.',
        lines: [
          { form: 'הַצְדָּא', sound: 'hats-da', gloss: 'is it true that?', note: 'Introduces a question expecting yes.', href: '/lexicon/H6656?language=aramaic' },
        ],
      },
      {
        title: 'The two negated verbs',
        body: 'After the particle, לָא negates פָּלְחִין and again negates סָגְדִין. The question asks whether both denials are true.',
        lines: [
          { form: 'לָא אִיתֵיכוֹן פָּלְחִין', sound: 'la ee-tay-khon pal-kheen', gloss: 'you do not serve', note: 'First negated verb.' },
          { form: 'לָא סָגְדִין', sound: 'sag-deen', gloss: 'you do not worship', note: 'Second negated verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is the line a question, and what does הַצְדָּא ask the hearers to admit?', answer: 'Yes, it is a question expecting yes: it asks them to admit that they do not serve the gods and do not worship the golden image.' },
      { prompt: 'Which two verbs does לָא negate in this line?', answer: 'It negates פָּלְחִין and סָגְדִין.' },
    ],
  },
  {
    slug: 'wb-more-3-18',
    title: 'The second לָא with an imperfect',
    aim: 'What does the second לָא deny, and what form follows it?',
    practices: ['Read the line and mark the two occurrences of לָא.', 'Compare the verb after each לָא.'],
    passage: { reference: 'Daniel 3:18', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Negating a willed act', body: 'The second לָא in the line denies the act of worship with an imperfect verb, נִסְגֻּד, meaning \'we will not worship\'. The first לָא negates the participle פָּלְחִין, a different construction.' },
    ],
    steps: [
      {
        title: 'The first לָא',
        body: 'The first לָא stands before the participle פָּלְחִין and denies the service.',
        lines: [
          { form: 'פָלְחִין', sound: 'fal-kheen', gloss: 'serving', note: 'Participle negated by the first לָא.', href: '/lexicon/H6399?language=aramaic' },
        ],
      },
      {
        title: 'The second לָא',
        body: 'The second לָא precedes the imperfect נִסְגֻּד and denies the act of worship.',
        lines: [
          { form: 'לָא נִסְגֻּד', sound: 'la nis-gud', gloss: 'we will not worship', note: 'Negated imperfect.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the second לָא deny, and what form follows it?', answer: 'It denies the act of worship, and an imperfect verb, נִסְגֻּד, follows it.' },
      { prompt: 'How does the first לָא differ from the second?', answer: 'The first לָא negates a participle, while the second negates an imperfect.' },
    ],
  },
  {
    slug: 'wb-more-ezra-4-17',
    title: 'A Persian loanword in the line',
    aim: 'Which word in the line is a Persian loanword, and what does the line call it?',
    practices: ['Read the line and locate פִּתְגָמָא.', 'Note the verb that follows it.'],
    passage: { reference: 'Ezra 4:17', href: '/word/read?book=Ezra&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Loanwords in Aramaic', body: 'פִּתְגָמָא is a Persian loanword meaning \'word\' or \'decree\'. The line calls it the king\'s edict and sends it to his officials. Do not derive it from a Semitic root.' },
    ],
    steps: [
      {
        title: 'The loanword',
        body: 'פִּתְגָמָא stands first in the line and is the object of the verb שְׁלַח.',
        lines: [
          { form: 'פִּתְגָמָא', sound: 'pit-ga-ma', gloss: 'edict', note: 'Persian loanword.', href: '/lexicon/H6600?language=aramaic' },
        ],
      },
      {
        title: 'The verb of sending',
        body: 'The king sends the edict, as the verb שְׁלַח shows.',
        lines: [
          { form: 'שְׁלַח מַלְכָּא', sound: 'she-lakh mal-ka', gloss: 'the king sent', note: 'The king is the subject.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word in the line is a Persian loanword, and what does the line call it?', answer: 'פִּתְגָמָא is the loanword, and the line calls it an edict sent by the king.' },
      { prompt: 'What verb governs פִּתְגָמָא in this line?', answer: 'The verb שְׁלַח, \'to send\', governs it.' },
    ],
  },
  {
    slug: 'wb-more-ezra-5-8',
    title: 'A passive predicate with לֶהֱוֵא',
    aim: 'Is יְדִיעַ active or passive, and who is to know?',
    practices: ['Read the opening words of the line.', 'Identify the person introduced by לְ.'],
    passage: { reference: 'Ezra 5:8', href: '/word/read?book=Ezra&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The passive participle יְדִיעַ', body: 'יְדִיעַ is a passive participle meaning \'known\'. With לֶהֱוֵא it forms the predicate \'let it be known\'. The person told is the king, marked by לְמַלְכָּא.' },
    ],
    steps: [
      {
        title: 'The predicate',
        body: 'יְדִיעַ is passive, and לֶהֱוֵא supplies the sense \'let it be\'.',
        lines: [
          { form: 'יְדִיעַ לֶהֱוֵא', sound: 'ye-dee-a le-he-ve', gloss: 'let it be known', note: 'Passive participle with the verb \'to be\'.' },
        ],
      },
      {
        title: 'The person told',
        body: 'The king is the one to whom the knowledge is directed, marked by the preposition לְ.',
        lines: [
          { form: 'לְמַלְכָּא', sound: 'le-mal-ka', gloss: 'to the king', note: 'Indicates the recipient.', href: '/lexicon/H4430?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is יְדִיעַ active or passive, and who is to know?', answer: 'It is passive, \'known\', and the king is the one who is to know.' },
      { prompt: 'What does לֶהֱוֵא add to יְדִיעַ?', answer: 'It adds the sense \'let it be\', making the phrase \'let it be known\'.' },
    ],
  },
  {
    slug: 'wb-more-ezra-5-17',
    title: 'Two uses of הֵן in one line',
    aim: 'Decide what each הֵן introduces here: a polite condition or an indirect question.',
    practices: ['Read the line aloud and pause at each הֵן.', 'Say which הֵן opens a condition and which opens a question.'],
    passage: { reference: 'Ezra 5:17', href: '/word/read?book=Ezra&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Condition and question', body: 'The first הֵן stands before עַל מַלְכָּא טָב and opens a polite condition: if it seems good to the king. The second הֵן follows דִּי and introduces an indirect question: whether there is. The same form does two jobs in one line, so read each in its own clause.' },
    ],
    steps: [
      {
        title: 'The polite condition',
        body: 'Here הֵן with עַל and טָב states a condition the speaker leaves to the king.',
        lines: [
          { form: 'הֵן עַל מַלְכָּא טָב', sound: 'hen al mal-ka tav', gloss: 'if it seems good to the king', note: 'A condition, not a question.' },
        ],
      },
      {
        title: 'The indirect question',
        body: 'After דִּי the second הֵן introduces a question embedded in the sentence.',
        lines: [
          { form: 'דִּי … הֵן אִיתַי', sound: 'dee … hen ee-tai', gloss: 'whether there is', note: 'A question, not a condition. The words between דִּי and הֵן are omitted here.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the first הֵן in the line introduce?', answer: 'A polite condition, if it seems good to the king.' },
      { prompt: 'What does the second הֵן, after דִּי, introduce?', answer: 'An indirect question, whether there is.' },
    ],
  },
  {
    slug: 'wb-more-ezra-6-11',
    title: 'Everyone who alters the edict',
    aim: 'Identify who falls under the decree: the indefinite free relative כָל אֱנָשׁ דִּי יְהַשְׁנֵא.',
    practices: ['Find the relative particle דִּי in the line.', 'Say what the relative clause describes.'],
    passage: { reference: 'Ezra 6:11', href: '/word/read?book=Ezra&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'An indefinite free relative', body: 'כָל אֱנָשׁ דִּי יְהַשְׁנֵא joins an indefinite head, any man, to a relative clause with דִּי and its verb. The phrase names no one in particular; it covers anyone who alters the edict. Kautzsch notes that such a clause can stand as a single indefinite expression.' },
    ],
    steps: [
      {
        title: 'Head and relative',
        body: 'The head is indefinite, and דִּי with its verb narrows it to whoever does the action.',
        lines: [
          { form: 'כָל אֱנָשׁ דִּי יְהַשְׁנֵא', sound: 'khol e-nash dee ye-hash-ne', gloss: 'everyone who alters', note: 'Indefinite head plus relative clause.' },
        ],
      },
      {
        title: 'The decree at stake',
        body: 'The relative clause hangs on the edict named just before it, so the whole phrase points to anyone who alters that edict.',
        lines: [
          { form: 'פִּתְגָמָא דְנָה', sound: 'pit-ga-ma de-na', gloss: 'this edict', note: 'The object the relative clause concerns.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who falls under the decree in this line?', answer: 'Anyone, named only by the relative clause: everyone who alters the edict.' },
      { prompt: 'What does דִּי יְהַשְׁנֵא add to כָל אֱנָשׁ?', answer: 'A relative clause that identifies the person as one who alters.' },
    ],
  },
  {
    slug: 'wb-more-ezra-7-26',
    title: 'Repeated הֵן setting out alternatives',
    aim: 'Decide whether the repeated הֵן...הֵן means if or either...or.',
    practices: ['Count the occurrences of הֵן in the line.', 'Read the list as a set of alternatives.'],
    passage: { reference: 'Ezra 7:26', href: '/word/read?book=Ezra&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Alternatives, not a condition', body: 'The line repeats הֵן before each penalty: לְמוֹת, לשרשו, לַעֲנָשׁ, וְלֶאֱסוּרִין. Here the repetition sets out alternatives, either...or, and does not state a condition. Read the first הֵן as opening the list, not as if.' },
    ],
    steps: [
      {
        title: 'The list of penalties',
        body: 'Each הֵן introduces one option in a series of possible sentences.',
        lines: [
          { form: 'הֵן לְמוֹת', sound: 'hen le-mot', gloss: 'whether to death', note: 'First item in the series.' },
          { form: 'הֵן לַעֲנָשׁ', sound: 'hen la-a-nash', gloss: 'or to confiscation', note: 'Another item, same particle.' },
        ],
      },
      {
        title: 'The closing item',
        body: 'The last הֵן carries the same force, adding one more alternative to the series.',
        lines: [
          { form: 'וְלֶאֱסוּרִין', sound: 've-le-e-soo-reen', gloss: 'and to imprisonment', note: 'Final alternative in the list.', href: '/lexicon/H613?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Does the repeated הֵן mean if, or either...or?', answer: 'Either...or: it sets out a series of alternative penalties.' },
      { prompt: 'Should the first הֵן be read as a condition?', answer: 'No, it opens the list of alternatives.' },
    ],
  },
  {
    slug: 'wb-more-ezra-6-8',
    title: 'Whose decree is set',
    aim: 'Say whose decree is set and what the suffix on מִן names.',
    practices: ['Find the preposition with its suffix at the start of the line.', 'Say who is speaking and who is named by the suffix.'],
    passage: { reference: 'Ezra 6:8', href: '/word/read?book=Ezra&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'A suffix on a preposition', body: 'מִנִּי is the preposition מִן with a suffix of the first person. It names the speaker, the king, so the phrase reads: from me a decree is set. The suffix sits on a preposition, not on a noun, and marks the source of the decree.' },
    ],
    steps: [
      {
        title: 'From me',
        body: 'The suffixed preposition names the person from whom the decree comes.',
        lines: [
          { form: 'וּמִנִּי שִׂים טְעֵם', sound: 'oo-mi-nee seem te-em', gloss: 'and from me a decree is set', note: 'The suffix on the preposition names the speaker.' },
        ],
      },
      {
        title: 'What is set',
        body: 'The noun that follows the suffixed preposition is the thing decreed.',
        lines: [
          { form: 'שִׂים טְעֵם', sound: 'seem te-em', gloss: 'a decree is set', note: 'The decree that comes from the speaker.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Whose decree is set in this line?', answer: 'The king\'s: the suffix on מִנִּי names the speaker, from me.' },
      { prompt: 'What does the suffix on מִנִּי attach to?', answer: 'A preposition, not a noun, marking the source of the decree.' },
    ],
  },
]
