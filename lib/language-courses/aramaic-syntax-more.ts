import type { CourseLesson } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

export const aramaicSyntaxMoreLessons: CourseLesson[] = [
  {
    slug: 'syn-one-is-your-sentence',
    title: 'One is your sentence',
    aim: 'Read a verbless clause: one thing is your sentence.',
    practices: ['חֲדָה הִיא דָתְכוֹן', 'הִיא carries the identification'],
    passage: { reference: 'Daniel 2:9', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'No finite is',
        body: 'חֲדָה הִיא דָתְכוֹן is one is your sentence. חֲדָה is one, feminine. הִיא is she, it. דָתְכוֹן is your sentence, with the suffix your. No finite verb means is. The reader’s English is there is but one sentence for you. A later word in the verse is stored without vowels, so it is not pointed here.',
      },
    ],
    steps: [
      {
        title: 'One, it, your sentence',
        body: 'The pronoun sits between the number and the noun. That is the whole clause.',
        lines: [
          { form: 'חֲדָה הִיא דָתְכוֹן', sound: 'kha-da hi dat-khon', gloss: 'one is your sentence', note: 'Verbless. הִיא identifies the sentence.' },
        ],
      },
      {
        title: 'The if stands outside it',
        body: 'הֵן לָא opens the condition before this clause. The identification itself has no verb.',
        lines: [
          { form: 'הֵן חֶלְמָא לָא', sound: 'hen khel-ma la', gloss: 'if the dream is not', note: 'The condition. The sentence clause follows.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What verb means is in חֲדָה הִיא דָתְכוֹן?', answer: 'None. הִיא identifies your sentence as one.' },
      { prompt: 'What is דָתְכוֹן?', answer: 'Your sentence. The suffix is your.' },
    ],
  },
  {
    slug: 'syn-why-is-the-decree-urgent',
    title: 'Why is the decree urgent',
    aim: 'Hear עַל מָה as why, with a participle as the predicate.',
    practices: ['עַל מָה, why', 'מְהַחְצְפָה is a participle'],
    passage: { reference: 'Daniel 2:15', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Why, then the participle',
        body: 'עַל מָה דָתָא מְהַחְצְפָה is why is the decree urgent. עַל מָה is why. דָתָא, the decree, is the subject. מְהַחְצְפָה is a participle, being urgent. It is not a finite verb. The reader’s English is why the decree is so urgent.',
      },
    ],
    steps: [
      {
        title: 'The question',
        body: 'The question words stand first. The subject follows them.',
        lines: [
          { form: 'עַל מָה דָתָא מְהַחְצְפָה', sound: 'al ma da-ta me-hakh-tse-fa', gloss: 'why is the decree urgent', note: 'מְהַחְצְפָה is a participle.' },
        ],
      },
      {
        title: 'The frame is still participles',
        body: 'עָנֵה וְאָמַר opens the speech. Those are participles. The question is what he said.',
        lines: [
          { form: 'עָנֵה וְאָמַר', sound: 'a-neh ve-a-mar', gloss: 'he answered and said', note: 'Participles. The question follows.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is עַל מָה?', answer: 'Why.' },
      { prompt: 'What is מְהַחְצְפָה?', answer: 'A participle: urgent, being harsh. The decree is the subject.' },
    ],
  },
  {
    slug: 'syn-he-changes-the-times',
    title: 'He changes the times',
    aim: 'Hear haphel participles as the predicate of הוּא.',
    practices: ['וְהוּא is the subject', 'מְהַשְׁנֵא, מְהַעְדֵּה, וּמְהָקֵים are participles'],
    passage: { reference: 'Daniel 2:21', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'He, then the participles',
        body: 'וְהוּא is and he. מְהַשְׁנֵא is changing, מְהַעְדֵּה is removing, and וּמְהָקֵים is raising up. Each is a participle, and each is haphel. They are the predicate. No finite verb sits in this chain. The reader’s English is he changes times and seasons; he removes kings and sets up kings.',
      },
    ],
    steps: [
      {
        title: 'Changing the times',
        body: 'The subject is הוּא. The first participle tells what he is doing.',
        lines: [
          { form: 'וְהוּא מְהַשְׁנֵא עִדָּנַיָּא', sound: 've-hu me-hash-ne id-da-nai-ya', gloss: 'and he changes the times', note: 'מְהַשְׁנֵא is a haphel participle.' },
        ],
      },
      {
        title: 'Removing and raising',
        body: 'The same subject still governs the next two participles. מַלְכִין is kings, absolute plural, both times.',
        lines: [
          { form: 'מְהַעְדֵּה מַלְכִין וּמְהָקֵים מַלְכִין', sound: 'me-ha-deh mal-khin u-me-ha-kem mal-khin', gloss: 'removing kings and raising up kings', note: 'Both verbs are haphel participles.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are מְהַשְׁנֵא, מְהַעְדֵּה, and וּמְהָקֵים?', answer: 'Haphel participles. They are the predicate of הוּא.' },
      { prompt: 'Is there a finite verb in that chain?', answer: 'No. The subject is וְהוּא, and the participles are what he does.' },
    ],
  },
  {
    slug: 'syn-they-became-like-chaff',
    title: 'They became like chaff',
    aim: 'Hear וַהֲווֹ as the verb be, and הִשְׁתֲּכַח as the passive of find.',
    practices: ['וַהֲווֹ כְּעוּר, they were like chaff', 'לָא הִשְׁתֲּכַח, was not found'],
    passage: { reference: 'Daniel 2:35', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Were, and was not found',
        body: 'דָּקוּ is they were crushed, a finite verb. וַהֲווֹ is and they were, the verb be. כְּעוּר is like the chaff of. Later, וְכָל אֲתַר לָא הִשְׁתֲּכַח is and any place was not found. הִשְׁתֲּכַח is the passive of find. The hateph under the taw is the stored vowel. The reader’s English is became like the chaff, and no trace of them could be found.',
      },
    ],
    steps: [
      {
        title: 'They were like chaff',
        body: 'The metals are the subject of were. כְּ is like.',
        lines: [
          { form: 'וַהֲווֹ כְּעוּר', sound: 'va-ha-vo ke-ur', gloss: 'and they were like chaff', note: 'הֲווֹ is the verb be.' },
        ],
      },
      {
        title: 'A place was not found',
        body: 'לָא stands immediately before the passive. The place is the subject.',
        lines: [
          { form: 'וְכָל אֲתַר לָא הִשְׁתֲּכַח', sound: 've-khol a-tar la hish-te-khakh', gloss: 'and any place was not found', note: 'הִשְׁתֲּכַח is the passive of find.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is וַהֲווֹ?', answer: 'And they were. The verb be.' },
      { prompt: 'What is הִשְׁתֲּכַח?', answer: 'The passive of find. A place was not found.' },
    ],
  },
  {
    slug: 'syn-the-king-fell',
    title: 'The king fell',
    aim: 'Read a subject before two finite verbs.',
    practices: ['מַלְכָּא is the subject', 'נְפַל and סְגִד are finite'],
    passage: { reference: 'Daniel 2:46', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Subject, then the verbs',
        body: 'מַלְכָּא נְבוּכַדְנֶצַּר נְפַל עַל אַנְפּוֹהִי וּלְדָנִיֵּאל סְגִד is King Nebuchadnezzar fell on his face and paid homage to Daniel. נְפַל is he fell. סְגִד is he paid homage. Both are finite. The subject stands once, before them. The reader’s English is the king fell upon his face and paid homage.',
      },
    ],
    steps: [
      {
        title: 'Fell, and paid homage',
        body: 'One subject, two finite verbs. עַל אַנְפּוֹהִי is on his face.',
        lines: [
          { form: 'מַלְכָּא נְבוּכַדְנֶצַּר נְפַל עַל אַנְפּוֹהִי וּלְדָנִיֵּאל סְגִד', sound: 'mal-ka ne-vu-khad-ne-tsar ne-fal al an-po-hi u-le-da-ni-yel se-gid', gloss: 'King Nebuchadnezzar fell on his face and paid homage to Daniel', note: 'נְפַל and סְגִד are finite.' },
        ],
      },
      {
        title: 'He commanded an offering',
        body: 'אֲמַר is a further finite verb, he commanded. לְנַסָּכָה is to offer.',
        lines: [
          { form: 'אֲמַר לְנַסָּכָה', sound: 'a-mar le-nas-sa-kha', gloss: 'he commanded to offer', note: 'Finite. A new clause.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does the subject stand?', answer: 'מַלְכָּא stands before נְפַל and סְגִד.' },
      { prompt: 'What are נְפַל and סְגִד?', answer: 'Finite verbs: he fell, and he paid homage.' },
    ],
  },
  {
    slug: 'syn-whoever-does-not-fall',
    title: 'Whoever does not fall',
    aim: 'Hear וּמַן דִּי as whoever, and יִתְרְמֵא as passive.',
    practices: ['וּמַן דִּי, whoever', 'יִתְרְמֵא, he shall be thrown'],
    passage: { reference: 'Daniel 3:6', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Whoever, then the passive',
        body: 'וּמַן דִּי לָא יִפֵּל וְיִסְגֻּד is and whoever does not fall and worship. מַן דִּי is whoever. יִפֵּל and וְיִסְגֻּד are imperfects inside that whoever. יִתְרְמֵא is he shall be thrown, passive. The whoever is the subject of the throwing. The reader’s English is whoever does not fall down and worship shall be cast into a burning fiery furnace.',
      },
    ],
    steps: [
      {
        title: 'The whoever clause',
        body: 'לָא stands before the first imperfect. Both imperfects belong to whoever.',
        lines: [
          { form: 'וּמַן דִּי לָא יִפֵּל וְיִסְגֻּד', sound: 'u-man dee la yip-pel ve-yis-gud', gloss: 'and whoever does not fall and worship', note: 'מַן דִּי is whoever.' },
        ],
      },
      {
        title: 'He shall be thrown',
        body: 'The passive is the main verb. לְגוֹא אַתּוּן נוּרָא is into the furnace of fire.',
        lines: [
          { form: 'יִתְרְמֵא לְגוֹא אַתּוּן נוּרָא', sound: 'yit-re-me le-go a-tun nu-ra', gloss: 'he shall be thrown into the furnace of fire', note: 'יִתְרְמֵא is passive.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is וּמַן דִּי?', answer: 'And whoever.' },
      { prompt: 'What is יִתְרְמֵא?', answer: 'Passive: he shall be thrown. The whoever is the subject.' },
    ],
  },
  {
    slug: 'syn-we-have-no-need',
    title: 'We have no need',
    aim: 'Hear a negative participle with the subject after it.',
    practices: ['לָא חַשְׁחִין, we have no need', 'אֲנַחְנָה is the subject'],
    passage: { reference: 'Daniel 3:16', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The participle is the predicate',
        body: 'לָא חַשְׁחִין אֲנַחְנָה is we have no need. חַשְׁחִין is a plural participle. לָא stands immediately before it. אֲנַחְנָה, we, is the subject, and it follows the participle. There is no finite verb. The reader’s English is we have no need to answer you.',
      },
    ],
    steps: [
      {
        title: 'Not needing, we',
        body: 'Read the negative, the participle, then who.',
        lines: [
          { form: 'לָא חַשְׁחִין אֲנַחְנָה', sound: 'la khash-khin a-nakh-na', gloss: 'we have no need', note: 'חַשְׁחִין is a participle. אֲנַחְנָה is the subject.' },
        ],
      },
      {
        title: 'On this matter',
        body: 'עַל דְּנָה is on this. פִּתְגָם is a matter, a word. They name what they do not need.',
        lines: [
          { form: 'עַל דְּנָה פִּתְגָם', sound: 'al de-na pit-gam', gloss: 'concerning this matter', note: 'What the need is about.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is חַשְׁחִין, and where is the subject?', answer: 'A plural participle, needing. אֲנַחְנָה, we, follows it.' },
      { prompt: 'Is there a finite verb in לָא חַשְׁחִין אֲנַחְנָה?', answer: 'No. The participle is the predicate.' },
    ],
  },
  {
    slug: 'syn-he-was-filled-with-fury',
    title: 'He was filled with fury',
    aim: 'Hear הִתְמְלִי as was filled.',
    practices: ['הִתְמְלִי, was filled', 'חֱמָא, fury'],
    passage: { reference: 'Daniel 3:19', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Filled, then the fury',
        body: 'הִתְמְלִי חֱמָא is he was filled with fury. הִתְמְלִי is was filled. חֱמָא is fury. The verb is not a simple active he filled. The reader’s English is he was filled with fury. A later verb in the verse is stored without vowels, so it is not pointed here.',
      },
    ],
    steps: [
      {
        title: 'Was filled',
        body: 'The verb comes first. The fury is what fills him.',
        lines: [
          { form: 'הִתְמְלִי חֱמָא', sound: 'hit-me-li khe-ma', gloss: 'he was filled with fury', note: 'הִתְמְלִי is was filled.' },
        ],
      },
      {
        title: 'The image of his face',
        body: 'וּצְלֵם אַנְפּוֹהִי is and the image of his face. That phrase is the next stored words. The verb that follows them is unpointed in the store.',
        lines: [
          { form: 'וּצְלֵם אַנְפּוֹהִי', sound: 'u-tse-lem an-po-hi', gloss: 'and the image of his face', note: 'A noun phrase. The next verb is unpointed.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is הִתְמְלִי?', answer: 'Was filled. חֱמָא is the fury.' },
      { prompt: 'Why is the next verb not given vowels here?', answer: 'It is stored without vowels.' },
    ],
  },
  {
    slug: 'syn-did-we-not-throw-three',
    title: 'Did we not throw three',
    aim: 'Hear הֲלָא as a question, and תְּלָתָא as three.',
    practices: ['הֲלָא, did not', 'תְּלָתָא is three'],
    passage: { reference: 'Daniel 3:24', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'A question, and a cardinal',
        body: 'הֲלָא גֻבְרִין תְּלָתָא רְמֵינָא is did we not throw three men. הֲלָא opens the question. גֻבְרִין is men, absolute plural. תְּלָתָא is three. רְמֵינָא is we threw, a finite verb. The reader’s English is did we not cast three men. תְּלָתָה in Daniel 6:10 is the same number, three.',
      },
    ],
    steps: [
      {
        title: 'Three men',
        body: 'The number follows the noun. It is a cardinal.',
        lines: [
          { form: 'הֲלָא גֻבְרִין תְּלָתָא רְמֵינָא', sound: 'ha-la guv-rin te-la-ta re-me-na', gloss: 'did we not throw three men', note: 'תְּלָתָא is three. רְמֵינָא is finite, we threw.' },
        ],
      },
      {
        title: 'Bound',
        body: 'מְכַפְּתִין is bound, a plural participle, describing the men.',
        lines: [
          { form: 'מְכַפְּתִין', sound: 'me-khap-pe-tin', gloss: 'bound', note: 'A participle, after the question.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does תְּלָתָא mean?', answer: 'Three. The same number as תְּלָתָה.' },
      { prompt: 'What is רְמֵינָא?', answer: 'A finite verb: we threw. הֲלָא makes it a question.' },
    ],
  },
  {
    slug: 'syn-chop-down-the-tree',
    title: 'Chop down the tree',
    aim: 'Hear plural imperatives ending in וּ.',
    practices: ['גֹּדּוּ, chop down', 'וְקַצִּצוּ, and cut off'],
    passage: { reference: 'Daniel 4:14', href: read('Daniel', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Commands, plural',
        body: 'גֹּדּוּ אִילָנָא וְקַצִּצוּ עַנְפוֹהִי is chop down the tree and cut off its branches. גֹּדּוּ and וְקַצִּצוּ are plural imperatives. The ending is וּ. The nun of the imperfect is not on these commands. אִילָנָא is the tree, determined, the object. The reader’s verse is Daniel 4:14. The Hebrew text numbers it Daniel 4:11. The reader’s English is chop down the tree and cut off its branches.',
      },
    ],
    steps: [
      {
        title: 'Chop, and cut',
        body: 'Two commands, one object each. The objects are determined.',
        lines: [
          { form: 'גֹּדּוּ אִילָנָא וְקַצִּצוּ עַנְפוֹהִי', sound: 'god-du i-la-na ve-ka-tsi-tsu an-fo-hi', gloss: 'chop down the tree and cut off its branches', note: 'Plural imperatives. The ending is וּ.' },
        ],
      },
      {
        title: 'Strip, and scatter',
        body: 'אַתַּרוּ and וּבַדַּרוּ are the same kind of command. Strip its leaves, and scatter its fruit.',
        lines: [
          { form: 'אַתַּרוּ עָפְיֵהּ וּבַדַּרוּ אִנְבֵּהּ', sound: 'at-ta-ru o-fe-yeh u-vad-da-ru in-beh', gloss: 'strip its leaves and scatter its fruit', note: 'More plural imperatives in וּ.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending do גֹּדּוּ and וְקַצִּצוּ have?', answer: 'וּ. They are plural imperatives.' },
      { prompt: 'Which English verse is this?', answer: 'Daniel 4:14. The Hebrew text numbers it Daniel 4:11.' },
    ],
  },
  {
    slug: 'syn-leave-the-stump',
    title: 'Leave the stump',
    aim: 'Hear בְּרַם turn the command, and שְׁבֻקוּ as leave.',
    practices: ['בְּרַם, but', 'שְׁבֻקוּ, leave'],
    passage: { reference: 'Daniel 4:15', href: read('Daniel', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'But leave',
        body: 'בְּרַם עִקַּר שָׁרְשׁוֹהִי בְּאַרְעָא שְׁבֻקוּ is but leave the stump of its roots in the earth. בְּרַם is but. It turns from the chopping. שְׁבֻקוּ is leave, a plural imperative in וּ. The stump stands before the verb. The reader’s verse is Daniel 4:15. The Hebrew text numbers it Daniel 4:12. The reader’s English is leave the stump of its roots in the earth.',
      },
    ],
    steps: [
      {
        title: 'The object before the command',
        body: 'What is to be left is named first. The imperative comes after it.',
        lines: [
          { form: 'בְּרַם עִקַּר שָׁרְשׁוֹהִי בְּאַרְעָא שְׁבֻקוּ', sound: 'be-ram ik-kar sho-re-sho-hi be-ar-a she-vu-ku', gloss: 'but leave the stump of its roots in the earth', note: 'שְׁבֻקוּ is the imperative.' },
        ],
      },
      {
        title: 'Let him be wet',
        body: 'יִצְטַבַּע is let him be wet, an imperfect. וּבְטַל שְׁמַיָּא is and with the dew of heaven.',
        lines: [
          { form: 'וּבְטַל שְׁמַיָּא יִצְטַבַּע', sound: 'u-ve-tal she-mai-ya yits-tab-ba', gloss: 'and let him be wet with the dew of heaven', note: 'יִצְטַבַּע is imperfect.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does בְּרַם do?', answer: 'It turns the command: but leave the stump.' },
      { prompt: 'What is שְׁבֻקוּ?', answer: 'A plural imperative: leave. The stump stands before it.' },
    ],
  },
  {
    slug: 'syn-let-your-dwelling-be',
    title: 'Let your dwelling be',
    aim: 'Hear לֶהֱוֵה as let it be, with the dwelling as subject.',
    practices: ['לֶהֱוֵה, let it be', 'מְדֹרָךְ, your dwelling'],
    passage: { reference: 'Daniel 4:25', href: read('Daniel', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Let it be',
        body: 'לֶהֱוֵה מְדֹרָךְ is let your dwelling be. לֶהֱוֵה is the verb be, a wish: let it be. The stored ending is he. מְדֹרָךְ is your dwelling, the subject. The reader’s verse is Daniel 4:25. The Hebrew text numbers it Daniel 4:22. The reader’s English is let your dwelling be with the beasts of the field.',
      },
    ],
    steps: [
      {
        title: 'Your dwelling',
        body: 'The verb comes first. The subject, with the suffix your, follows.',
        lines: [
          { form: 'לֶהֱוֵה מְדֹרָךְ', sound: 'le-he-veh me-do-rakh', gloss: 'let your dwelling be', note: 'לֶהֱוֵה is let it be. The ending is he.' },
        ],
      },
      {
        title: 'With the beasts',
        body: 'וְעִם חֵיוַת בָּרָא is and with the beasts of the field. That phrase tells where the dwelling is.',
        lines: [
          { form: 'וְעִם חֵיוַת בָּרָא', sound: 've-im khe-vat ba-ra', gloss: 'and with the beasts of the field', note: 'Where the dwelling is to be.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is לֶהֱוֵה?', answer: 'Let it be. The verb be, as a wish. The stored ending is he.' },
      { prompt: 'What is the subject?', answer: 'מְדֹרָךְ, your dwelling.' },
    ],
  },
  {
    slug: 'syn-i-lifted-my-eyes',
    title: 'I lifted my eyes',
    aim: 'Hear נִטְלֵת and בָּרְכֵת as finite verbs, I.',
    practices: ['נִטְלֵת, I lifted', 'בָּרְכֵת, I blessed'],
    passage: { reference: 'Daniel 4:34', href: read('Daniel', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'I, finite',
        body: 'עַיְנַי לִשְׁמַיָּא נִטְלֵת is my eyes to heaven I lifted. נִטְלֵת is I lifted, finite. בָּרְכֵת is I blessed, finite, with the ending ת. It is not the participle בָּרֵךְ of Daniel 6:10, which has tsere. It is not the finite בָּרִךְ of Daniel 2:19, which has hiriq. The word after בָּרְכֵת is stored without vowels, so it is not pointed here. The reader’s verse is Daniel 4:34. The Hebrew text numbers it Daniel 4:31. The reader’s English is I lifted my eyes to heaven, and I blessed.',
      },
    ],
    steps: [
      {
        title: 'I lifted',
        body: 'The eyes stand before the verb. The verb is first person.',
        lines: [
          { form: 'עַיְנַי לִשְׁמַיָּא נִטְלֵת', sound: 'ai-nai lish-mai-ya nit-let', gloss: 'I lifted my eyes to heaven', note: 'נִטְלֵת is finite, I lifted.' },
        ],
      },
      {
        title: 'I blessed',
        body: 'בָּרְכֵת is another first person finite verb. The reason returned is a different clause: וּמַנְדְּעִי עֲלַי יְתוּב, and my knowledge returned to me.',
        lines: [
          { form: 'בָּרְכֵת', sound: 'ba-re-khet', gloss: 'I blessed', note: 'Finite, ending ת. Daniel 6:10 בָּרֵךְ is the participle, tsere. Daniel 2:19 בָּרִךְ is finite, hiriq.' },
          { form: 'וּמַנְדְּעִי עֲלַי יְתוּב', sound: 'u-man-de-i a-lai ye-tuv', gloss: 'and my knowledge returned to me', note: 'יְתוּב is finite, it returned.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is בָּרְכֵת?', answer: 'Finite: I blessed. The ending is ת. The participle in Daniel 6:10 is בָּרֵךְ, with tsere. Daniel 2:19 is בָּרִךְ, with hiriq.' },
      { prompt: 'What is נִטְלֵת?', answer: 'I lifted, finite. The object עַיְנַי stands before it.' },
    ],
  },
  {
    slug: 'syn-his-knees-knocked',
    title: 'His knees knocked',
    aim: 'Hear participles as the predicate, with no finite verb in the clause.',
    practices: ['מִשְׁתָּרַיִן, were loosened', 'נָקְשָׁן, knocked'],
    passage: { reference: 'Daniel 5:6', href: read('Daniel', 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Participles for what his body did',
        body: 'וְקִטְרֵי חַרְצֵהּ מִשְׁתָּרַיִן is and the joints of his loins were loosened. מִשְׁתָּרַיִן is a plural participle. וְאַרְכֻבָּתֵהּ דָּא לְדָא נָקְשָׁן is and his knees knocked, one against the other. נָקְשָׁן is a plural participle. Neither clause has a finite verb. The reader’s English is his limbs gave way, and his knees knocked together.',
      },
    ],
    steps: [
      {
        title: 'Loosened',
        body: 'The joints are the subject. The participle follows them.',
        lines: [
          { form: 'וְקִטְרֵי חַרְצֵהּ מִשְׁתָּרַיִן', sound: 've-kit-rei khar-tseh mish-ta-ra-yin', gloss: 'and the joints of his loins were loosened', note: 'מִשְׁתָּרַיִן is a participle.' },
        ],
      },
      {
        title: 'Knocked',
        body: 'דָּא לְדָא is one against the other. The participle is the verb of the knees.',
        lines: [
          { form: 'וְאַרְכֻבָּתֵהּ דָּא לְדָא נָקְשָׁן', sound: 've-ar-ku-ba-teh da le-da na-ke-shan', gloss: 'and his knees knocked one against the other', note: 'נָקְשָׁן is a participle.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are מִשְׁתָּרַיִן and נָקְשָׁן?', answer: 'Plural participles. The joints were loosened, and the knees knocked.' },
      { prompt: 'Is there a finite verb in those two clauses?', answer: 'No. The participles are the predicates.' },
    ],
  },
  {
    slug: 'syn-let-your-gifts-be',
    title: 'Let your gifts be',
    aim: 'Hear לֶהֶוְיָן as let them be, and הַב as a command.',
    practices: ['לֶהֶוְיָן, let them be', 'הַב, give'],
    passage: { reference: 'Daniel 5:17', href: read('Daniel', 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'A wish, then a command',
        body: 'מַתְּנָתָךְ לָךְ לֶהֶוְיָן is let your gifts be yours. לֶהֶוְיָן is the verb be, plural: let them be. לָךְ is to you, for yourself. מַתְּנָתָךְ is your gifts, the subject. לְאָחֳרָן הַב is give them to another. הַב is a command, give. The reader’s English is let your gifts be for yourself, and give your rewards to another.',
      },
    ],
    steps: [
      {
        title: 'Let them be',
        body: 'The gifts stand first. The wish follows.',
        lines: [
          { form: 'מַתְּנָתָךְ לָךְ לֶהֶוְיָן', sound: 'mat-te-na-takh lakh le-hev-yan', gloss: 'let your gifts be yours', note: 'לֶהֶוְיָן is let them be.' },
        ],
      },
      {
        title: 'Give',
        body: 'בְּרַם turns to what he will do. The command is הַב.',
        lines: [
          { form: 'לְאָחֳרָן הַב', sound: 'le-a-kho-ran hav', gloss: 'give to another', note: 'הַב is the imperative, give.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is לֶהֶוְיָן?', answer: 'Let them be. The subject is מַתְּנָתָךְ, your gifts.' },
      { prompt: 'What is הַב?', answer: 'A command: give.' },
    ],
  },
  {
    slug: 'syn-you-have-been-found',
    title: 'You have been found wanting',
    aim: 'Hear וְהִשְׁתְּכַחַתְּ as the passive of find, with you as the subject.',
    practices: ['וְהִשְׁתְּכַחַתְּ, you have been found', 'תְּקִילְתָּה, you have been weighed'],
    passage: { reference: 'Daniel 5:27', href: read('Daniel', 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Passive, you',
        body: 'תְּקִילְתָּה is you have been weighed. וְהִשְׁתְּכַחַתְּ חַסִּיר is and you have been found wanting. וְהִשְׁתְּכַחַתְּ is the passive of find. The ending is you. חַסִּיר is wanting, the predicate. The reader’s English is you have been weighed and found wanting.',
      },
    ],
    steps: [
      {
        title: 'Weighed',
        body: 'The inscription word is repeated, then read as a passive with you as subject.',
        lines: [
          { form: 'תְּקֵל תְּקִילְתָּה', sound: 'te-kel te-kil-ta', gloss: 'tekel, you have been weighed', note: 'תְּקִילְתָּה is passive, you.' },
        ],
      },
      {
        title: 'Found wanting',
        body: 'The passive of find takes the same you. חַסִּיר tells how he was found.',
        lines: [
          { form: 'וְהִשְׁתְּכַחַתְּ חַסִּיר', sound: 've-hish-te-kha-khat kha-seer', gloss: 'and you have been found wanting', note: 'וְהִשְׁתְּכַחַתְּ is the passive of find.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is וְהִשְׁתְּכַחַתְּ?', answer: 'The passive of find: you have been found.' },
      { prompt: 'What is תְּקִילְתָּה?', answer: 'You have been weighed. Passive, with you as subject.' },
    ],
  },
  {
    slug: 'syn-he-set-his-mind',
    title: 'He set his mind',
    aim: 'Hear שָׂם בָּל as he set the mind, and הֲוָא with a participle.',
    practices: ['שָׂם בָּל, he set the mind', 'הֲוָא מִשְׁתַּדַּר, he was striving'],
    passage: { reference: 'Daniel 6:14', href: read('Daniel', 6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Distress, then striving',
        body: 'שַׂגִּיא בְּאֵשׁ עֲלוֹהִי is he was greatly distressed over him. בְּאֵשׁ is was distressed. וְעַל דָּנִיֵּאל שָׂם בָּל is and he set his mind upon Daniel. שָׂם is he set, finite. בָּל is the mind, the object, with no suffix stored on it. הֲוָא מִשְׁתַּדַּר is he was striving: הֲוָא is he was, and מִשְׁתַּדַּר is a participle. The reader’s verse is Daniel 6:14. The Hebrew text numbers it Daniel 6:15. The reader’s English is he was much distressed and set his mind to deliver him.',
      },
    ],
    steps: [
      {
        title: 'He set the mind',
        body: 'עַל stands before the verb in the stored line. The object is בָּל.',
        lines: [
          { form: 'וְעַל דָּנִיֵּאל שָׂם בָּל', sound: 've-al da-ni-yel sam bal', gloss: 'and he set his mind upon Daniel', note: 'שָׂם is finite. בָּל is the object.' },
        ],
      },
      {
        title: 'He was striving',
        body: 'The verb be carries the past. The participle names the striving.',
        lines: [
          { form: 'הֲוָא מִשְׁתַּדַּר', sound: 'ha-va mish-ta-dar', gloss: 'he was striving', note: 'הֲוָא is finite. מִשְׁתַּדַּר is a participle.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is שָׂם בָּל?', answer: 'He set the mind. שָׂם is finite. בָּל is the object.' },
      { prompt: 'What are הֲוָא and מִשְׁתַּדַּר?', answer: 'הֲוָא is he was. מִשְׁתַּדַּר is a participle, striving.' },
    ],
  },
  {
    slug: 'syn-bring-and-cast',
    title: 'Bring him and cast him',
    aim: 'Hear two commands after אֲמַר.',
    practices: ['וְהַיְתִיו, and bring', 'וּרְמוֹ, and cast'],
    passage: { reference: 'Daniel 6:16', href: read('Daniel', 6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The king commanded',
        body: 'אֲמַר וְהַיְתִיו לְדָנִיֵּאל וּרְמוֹ is he said, Bring Daniel, and cast him. אֲמַר is finite, he said. וְהַיְתִיו and וּרְמוֹ are the commands that follow. לְגֻבָּא דִּי אַרְיָוָתָא is into the den of lions. A word for you in the same verse is stored without vowels, so it is not pointed here. The reader’s verse is Daniel 6:16. The Hebrew text numbers it Daniel 6:17. The reader’s English is bring him and cast him into the den of lions.',
      },
    ],
    steps: [
      {
        title: 'Two commands',
        body: 'The finite verb introduces the speech. The commands are what he said.',
        lines: [
          { form: 'אֲמַר וְהַיְתִיו לְדָנִיֵּאל וּרְמוֹ', sound: 'a-mar ve-hay-tiv le-da-ni-yel u-re-mo', gloss: 'he said, Bring Daniel, and cast him', note: 'וְהַיְתִיו and וּרְמוֹ are commands.' },
        ],
      },
      {
        title: 'Into the den',
        body: 'The place follows the commands. אַרְיָוָתָא is the lions, determined.',
        lines: [
          { form: 'לְגֻבָּא דִּי אַרְיָוָתָא', sound: 'le-gub-ba dee ar-ya-va-ta', gloss: 'into the den of lions', note: 'Where he is to be cast.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are וְהַיְתִיו and וּרְמוֹ?', answer: 'Commands: bring, and cast. אֲמַר introduces them.' },
      { prompt: 'Which English verse is this?', answer: 'Daniel 6:16. The Hebrew text numbers it Daniel 6:17.' },
    ],
  },
  {
    slug: 'syn-no-harm-was-found',
    title: 'No harm was found',
    aim: 'Hear וְהֻסַּק as was taken up, and הִשְׁתְּכַח as the passive of find.',
    practices: ['וְהֻסַּק, and he was taken up', 'לָא הִשְׁתְּכַח, was not found'],
    passage: { reference: 'Daniel 6:23', href: read('Daniel', 6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Taken up, and not found',
        body: 'וְהֻסַּק דָּנִיֵּאל מִן גֻּבָּא is and Daniel was taken up from the den. וְהֻסַּק is passive. וְכָל חֲבָל לָא הִשְׁתְּכַח is and no harm was found. הִשְׁתְּכַח is the passive of find. לָא stands immediately before it. חֲבָל is harm, the subject. The reader’s verse is Daniel 6:23. The Hebrew text numbers it Daniel 6:24. The reader’s English is he was taken up out of the den, and no kind of harm was found on him.',
      },
    ],
    steps: [
      {
        title: 'Was taken up',
        body: 'The passive comes before the place. He is the subject.',
        lines: [
          { form: 'וְהֻסַּק דָּנִיֵּאל מִן גֻּבָּא', sound: 've-hus-sak da-ni-yel min gub-ba', gloss: 'and Daniel was taken up from the den', note: 'וְהֻסַּק is passive.' },
        ],
      },
      {
        title: 'Harm was not found',
        body: 'The subject stands before the negative and the passive.',
        lines: [
          { form: 'וְכָל חֲבָל לָא הִשְׁתְּכַח', sound: 've-khol kha-val la hish-te-khakh', gloss: 'and no harm was found', note: 'הִשְׁתְּכַח is the passive of find.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is וְהֻסַּק?', answer: 'Passive: he was taken up.' },
      { prompt: 'What is הִשְׁתְּכַח?', answer: 'The passive of find. Harm was not found.' },
    ],
  },
  {
    slug: 'syn-the-winds-were-stirring',
    title: 'The winds were stirring',
    aim: 'Keep מְגִיחָן a participle, with the winds as its subject.',
    practices: ['רוּחֵי שְׁמַיָּא, the winds of heaven', 'מְגִיחָן, stirring'],
    passage: { reference: 'Daniel 7:2', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Stirring the great sea',
        body: 'אַרְבַּע רוּחֵי שְׁמַיָּא מְגִיחָן is four winds of heaven stirring. רוּחֵי is construct, winds of. שְׁמַיָּא is heaven, determined. מְגִיחָן is a plural participle, stirring. The winds are the subject. לְיַמָּא רַבָּא is upon the great sea. The reader’s English is the four winds of heaven were stirring up the great sea.',
      },
    ],
    steps: [
      {
        title: 'The winds, stirring',
        body: 'The subject is a construct phrase. The participle follows it.',
        lines: [
          { form: 'אַרְבַּע רוּחֵי שְׁמַיָּא מְגִיחָן', sound: 'ar-ba ru-khei she-mai-ya me-gi-khan', gloss: 'four winds of heaven stirring', note: 'מְגִיחָן is a participle. The winds are the subject.' },
        ],
      },
      {
        title: 'I was seeing',
        body: 'חָזֵה הֲוֵית is I was seeing. הֲוֵית is finite, I was. חָזֵה is the participle of seeing. That clause is the frame. The winds are a different subject.',
        lines: [
          { form: 'חָזֵה הֲוֵית', sound: 'kha-zeh ha-veyt', gloss: 'I was seeing', note: 'The frame. מְגִיחָן belongs to the winds.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of מְגִיחָן?', answer: 'אַרְבַּע רוּחֵי שְׁמַיָּא, the four winds of heaven.' },
      { prompt: 'What is מְגִיחָן?', answer: 'A plural participle: stirring.' },
    ],
  },
  {
    slug: 'syn-three-ribs',
    title: 'Three ribs in its mouth',
    aim: 'Hear הֳקִמַת as it was raised, and וּתְלָת as three.',
    practices: ['הֳקִמַת, it was raised', 'וּתְלָת is three'],
    passage: { reference: 'Daniel 7:5', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Raised, with three ribs',
        body: 'הֳקִמַת וּתְלָת עִלְעִין בְּפֻמַּהּ is it was raised up, and three ribs were in its mouth. הֳקִמַת is it was raised. וּתְלָת is and three. עִלְעִין is ribs. The reader’s English is it was raised up on one side, and it had three ribs in its mouth. וּתְלָת is three, the same number as תְּלָתָה. A later word in the verse is stored without vowels.',
      },
    ],
    steps: [
      {
        title: 'It was raised',
        body: 'The verb is passive in sense: the beast was made to stand.',
        lines: [
          { form: 'הֳקִמַת', sound: 'ho-ki-mat', gloss: 'it was raised', note: 'The beast is the subject.' },
        ],
      },
      {
        title: 'Three ribs',
        body: 'The number is a cardinal before the plural noun. בְּפֻמַּהּ is in its mouth.',
        lines: [
          { form: 'וּתְלָת עִלְעִין בְּפֻמַּהּ', sound: 'u-te-lat il-in be-pum-mah', gloss: 'and three ribs in its mouth', note: 'וּתְלָת is three.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is וּתְלָת?', answer: 'Three. The same number as תְּלָתָה.' },
      { prompt: 'What is הֳקִמַת?', answer: 'It was raised up.' },
    ],
  },
  {
    slug: 'syn-a-stream-of-fire',
    title: 'A stream of fire',
    aim: 'Hear דִּי as of, and פְּתִיחוּ as a passive participle.',
    practices: ['נְהַר דִּי נוּר, a stream of fire', 'סִפְרִין פְּתִיחוּ, books were opened'],
    passage: { reference: 'Daniel 7:10', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Of fire, and were opened',
        body: 'נְהַר דִּי נוּר is a stream of fire. דִּי is of, between the stream and the fire. דִּינָא יְתִב is the court sat. וְסִפְרִין פְּתִיחוּ is and books were opened. פְּתִיחוּ is a passive participle. סִפְרִין, books, is the subject. Two number words in the verse are stored without vowels, so they are not pointed here. The reader’s English is a stream of fire issued, the court sat, and the books were opened.',
      },
    ],
    steps: [
      {
        title: 'A stream of fire',
        body: 'דִּי makes the genitive. נָגֵד וְנָפֵק is issued and came out, finite verbs of the stream.',
        lines: [
          { form: 'נְהַר דִּי נוּר נָגֵד וְנָפֵק', sound: 'ne-har dee nur na-ged ve-na-fek', gloss: 'a stream of fire issued and came out', note: 'דִּי is of.' },
        ],
      },
      {
        title: 'Books were opened',
        body: 'The books are absolute plural. The participle is passive.',
        lines: [
          { form: 'דִּינָא יְתִב וְסִפְרִין פְּתִיחוּ', sound: 'di-na ye-tiv ve-sif-rin pe-ti-khu', gloss: 'the court sat, and books were opened', note: 'פְּתִיחוּ is a passive participle.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does דִּי do in נְהַר דִּי נוּר?', answer: 'It means of: a stream of fire.' },
      { prompt: 'What is פְּתִיחוּ, and what is its subject?', answer: 'A passive participle, were opened. The subject is סִפְרִין, books.' },
    ],
  },
  {
    slug: 'syn-judgment-was-given',
    title: 'Judgment was given',
    aim: 'Hear יְהִב as passive, with the judgment as subject.',
    practices: ['וְדִינָא יְהִב, and judgment was given', 'עַד דִּי, until'],
    passage: { reference: 'Daniel 7:22', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Was given, to the saints',
        body: 'עַד דִּי אֲתָה is until he came. אֲתָה is finite, he came. וְדִינָא יְהִב is and judgment was given. יְהִב is passive. דִּינָא is the subject. לְקַדִּישֵׁי עֶלְיוֹנִין is to the saints of the Most High. The reader’s English is until the Ancient of Days came, and judgment was given for the saints of the Most High.',
      },
    ],
    steps: [
      {
        title: 'Until he came',
        body: 'עַד דִּי introduces the time. The finite verb is he came.',
        lines: [
          { form: 'עַד דִּי אֲתָה', sound: 'ad dee a-ta', gloss: 'until he came', note: 'אֲתָה is finite.' },
        ],
      },
      {
        title: 'Judgment was given',
        body: 'The subject follows the vav and precedes the passive. The saints are the ones who receive it.',
        lines: [
          { form: 'וְדִינָא יְהִב לְקַדִּישֵׁי עֶלְיוֹנִין', sound: 've-di-na ye-hiv le-kad-di-shei el-yo-nin', gloss: 'and judgment was given to the saints of the Most High', note: 'יְהִב is passive. דִּינָא is the subject.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is יְהִב, and what is its subject?', answer: 'Passive, was given. The subject is דִּינָא, the judgment.' },
      { prompt: 'What is עַד דִּי אֲתָה?', answer: 'Until he came. אֲתָה is finite.' },
    ],
  },
  {
    slug: 'syn-the-court-shall-sit',
    title: 'The court shall sit',
    aim: 'Hear יִתִּב as the court sitting, and the dominion before יְהַעְדּוֹן.',
    practices: ['וְדִינָא יִתִּב, and the court shall sit', 'שָׁלְטָנֵהּ before the verb'],
    passage: { reference: 'Daniel 7:26', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The court, then the dominion',
        body: 'וְדִינָא יִתִּב is and the court shall sit. דִּינָא is the subject. יִתִּב is shall sit. וְשָׁלְטָנֵהּ יְהַעְדּוֹן is and his dominion they shall take away. The dominion, with the suffix his, stands before the verb. יְהַעְדּוֹן is haphel, they shall take away. The reader’s English is the court shall sit, and his dominion shall be taken away.',
      },
    ],
    steps: [
      {
        title: 'The court shall sit',
        body: 'Subject, then the verb. This is the first clause.',
        lines: [
          { form: 'וְדִינָא יִתִּב', sound: 've-di-na yit-tiv', gloss: 'and the court shall sit', note: 'דִּינָא is the subject.' },
        ],
      },
      {
        title: 'His dominion, they shall take away',
        body: 'The object is in front. The haphel imperfect follows it. לְהַשְׁמָדָה וּלְהוֹבָדָה is for destruction and for perishing.',
        lines: [
          { form: 'וְשָׁלְטָנֵהּ יְהַעְדּוֹן', sound: 've-shal-ta-neh ye-ha-don', gloss: 'and his dominion they shall take away', note: 'The object stands before יְהַעְדּוֹן, haphel.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of יִתִּב?', answer: 'דִּינָא, the court.' },
      { prompt: 'Where does שָׁלְטָנֵהּ stand?', answer: 'Before יְהַעְדּוֹן. His dominion is the object, and the verb is haphel, they shall take away.' },
    ],
  },
  {
    slug: 'syn-be-careful',
    title: 'Be careful',
    aim: 'Hear הֱווֹ as the verb be, with a participle.',
    practices: ['וּזְהִירִין הֱווֹ, be careful', 'שָׁלוּ, be slack'],
    passage: { reference: 'Ezra 4:22', href: read('Ezra', 4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Be, careful',
        body: 'וּזְהִירִין הֱווֹ is and be careful. זְהִירִין is a plural participle, careful. הֱווֹ is be, a plural command. שָׁלוּ לְמֶעְבַּד is be slack in doing. The stored line has no לָא. The reader’s English is take care not to be slack in this matter. The slackness is שָׁלוּ.',
      },
    ],
    steps: [
      {
        title: 'Be careful',
        body: 'The participle names the state. The command is the verb be.',
        lines: [
          { form: 'וּזְהִירִין הֱווֹ', sound: 'u-ze-hi-rin he-vo', gloss: 'and be careful', note: 'זְהִירִין is a participle. הֱווֹ is be.' },
        ],
      },
      {
        title: 'Be slack',
        body: 'שָׁלוּ is the slackness they are warned about. עַל דְּנָה is in this matter.',
        lines: [
          { form: 'שָׁלוּ לְמֶעְבַּד עַל דְּנָה', sound: 'sha-lu le-me-bad al de-na', gloss: 'be slack in doing this', note: 'No לָא is stored. שָׁלוּ is be slack.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are זְהִירִין and הֱווֹ?', answer: 'זְהִירִין is a participle, careful. הֱווֹ is the verb be, a command.' },
      { prompt: 'Where is the not of the English?', answer: 'The stored line has no לָא. שָׁלוּ is be slack, and the English reads that as not to be slack.' },
    ],
  },
  {
    slug: 'syn-we-are-his-servants',
    title: 'We are his servants',
    aim: 'Read a verbless clause: we, they, his servants.',
    practices: ['אֲנַחְנָא הִמּוֹ, we are they', 'עַבְדוֹהִי, his servants'],
    passage: { reference: 'Ezra 5:11', href: read('Ezra', 5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'We are',
        body: 'אֲנַחְנָא הִמּוֹ עַבְדוֹהִי is we are his servants. אֲנַחְנָא is we. הִמּוֹ is they, and here it does the work of are. עַבְדוֹהִי is his servants. There is no finite verb. דִי אֱלָהּ שְׁמַיָּא וְאַרְעָא is of the God of heaven and earth. The reader’s English is we are the servants of the God of heaven and earth.',
      },
    ],
    steps: [
      {
        title: 'We, they, his servants',
        body: 'Three pieces, and no verb of being. הִמּוֹ links we to the servants.',
        lines: [
          { form: 'אֲנַחְנָא הִמּוֹ עַבְדוֹהִי', sound: 'a-nakh-na him-mo av-do-hi', gloss: 'we are his servants', note: 'Verbless. הִמּוֹ does the work of are.' },
        ],
      },
      {
        title: 'Of heaven and earth',
        body: 'דִי introduces what the servants belong to. Both nouns are determined.',
        lines: [
          { form: 'דִי אֱלָהּ שְׁמַיָּא וְאַרְעָא', sound: 'dee e-la-ha she-mai-ya ve-ar-a', gloss: 'of the God of heaven and earth', note: 'The God of heaven and earth.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הִמּוֹ do in אֲנַחְנָא הִמּוֹ עַבְדוֹהִי?', answer: 'It links we to his servants. There is no finite is.' },
      { prompt: 'Is a word for God stored in the line?', answer: 'Yes. אֱלָהּ, God, stands before שְׁמַיָּא.' },
    ],
  },
  {
    slug: 'syn-a-decree-is-set',
    title: 'A decree is set',
    aim: 'Hear שִׂים טְעֵם as a decree set, and דֵךְ as that.',
    practices: ['שִׂים טְעֵם, a decree is set', 'בֵּית דֵךְ, that house'],
    passage: { reference: 'Ezra 6:8', href: read('Ezra', 6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'From me a decree is set',
        body: 'וּמִנִּי שִׂים טְעֵם is and from me a decree is set. שִׂים is set, a passive participle. טְעֵם is the decree. There is no finite verb in that opening. לְמִבְנֵא בֵּית אֱלָהָא דֵךְ is to build this house of God. דֵךְ is that, masculine, with בֵּית, house. תֶּהֱוֵא מִתְיַהֲבָא is it shall be given: תֶּהֱוֵא is it shall be, and מִתְיַהֲבָא is a passive participle, being given. The reader’s English is a decree is made, the cost is to be paid to these men.',
      },
    ],
    steps: [
      {
        title: 'A decree is set',
        body: 'מִנִּי is from me. The participle and the noun are the decree.',
        lines: [
          { form: 'וּמִנִּי שִׂים טְעֵם', sound: 'u-min-ni sim te-em', gloss: 'and from me a decree is set', note: 'שִׂים is a passive participle.' },
        ],
      },
      {
        title: 'That house, and it shall be given',
        body: 'דֵךְ follows the house. The giving is verb be plus a passive participle.',
        lines: [
          { form: 'לְמִבְנֵא בֵּית אֱלָהָא דֵךְ', sound: 'le-miv-ne bet e-la-ha dekh', gloss: 'to build this house of God', note: 'דֵךְ is that, masculine.' },
          { form: 'תֶּהֱוֵא מִתְיַהֲבָא', sound: 'te-he-ve mit-ya-ha-va', gloss: 'it shall be given', note: 'תֶּהֱוֵא is it shall be. מִתְיַהֲבָא is a passive participle.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is שִׂים in שִׂים טְעֵם?', answer: 'A passive participle: is set. טְעֵם is the decree.' },
      { prompt: 'What is דֵךְ?', answer: 'That, masculine, with בֵּית, house.' },
    ],
  },
  {
    slug: 'syn-let-it-be-done-diligently',
    title: 'Let it be done diligently',
    aim: 'Hear יִתְעֲבֵד as passive, let it be done.',
    practices: ['יִתְעֲבֵד, let it be done', 'לֶהֱוֵא קְצַף, let there be wrath'],
    passage: { reference: 'Ezra 7:23', href: read('Ezra', 7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Whatever is from the decree',
        body: 'כָּל דִּי מִן טַעַם שְׁמַיָּא יִתְעֲבֵד אַדְרַזְדָּא is whatever is from the decree of heaven, let it be done diligently. יִתְעֲבֵד is passive, let it be done. כָּל דִּי is whatever, the subject. אַדְרַזְדָּא is diligently. לְמָה לֶהֱוֵא קְצַף is why should there be wrath. לֶהֱוֵא is let there be. קְצַף is wrath. A separate word for God is not stored. The reader’s English is whatever is decreed by the God of heaven, let it be done in full.',
      },
    ],
    steps: [
      {
        title: 'Let it be done',
        body: 'The whatever clause is the subject. The passive is the wish.',
        lines: [
          { form: 'יִתְעֲבֵד אַדְרַזְדָּא', sound: 'yit-a-ved ad-raz-da', gloss: 'let it be done diligently', note: 'יִתְעֲבֵד is passive.' },
        ],
      },
      {
        title: 'Lest there be wrath',
        body: 'לְמָה introduces the fear. The verb be and the noun wrath have no separate subject stored besides the wrath itself.',
        lines: [
          { form: 'לְמָה לֶהֱוֵא קְצַף', sound: 'le-ma le-he-ve ke-tsaf', gloss: 'why should there be wrath', note: 'לֶהֱוֵא is let there be. קְצַף is wrath.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is יִתְעֲבֵד?', answer: 'Passive: let it be done. The subject is whatever is from the decree of heaven.' },
      { prompt: 'What is לֶהֱוֵא קְצַף?', answer: 'Let there be wrath. לֶהֱוֵא is the verb be.' },
    ],
  },
]
