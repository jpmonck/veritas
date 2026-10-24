import type { CourseLesson } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

function theWordHasGone(): CourseLesson {
  return {
    slug: 'exe-the-word-has-gone',
    title: 'The word has gone out',
    aim: 'Hear אַזְדָּא as gone: the king’s word has already left him.',
    practices: ['אַזְדָּא means gone', 'Firm in English is this going out'],
    passage: { reference: 'Daniel 2:5', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'A word that has left',
        body: 'מִלְּתָא מִנִּי אַזְדָּא is the word from me is gone. אַזְדָּא means gone. Once the word has gone out, the dream and its interpretation are no longer a request he will soften. The reader’s English is the word from me is firm. The firmness is this going out.',
      },
    ],
    steps: [
      {
        title: 'From me, gone',
        body: 'The king names the word, then where it came from, then what has happened to it.',
        lines: [
          { form: 'מִלְּתָא מִנִּי אַזְדָּא', sound: 'mil-le-ta min-nee az-da', gloss: 'The word from me is gone', note: 'אַזְדָּא is gone. English says firm.' },
        ],
      },
      {
        title: 'The same word later',
        body: 'Daniel 2:8 stores אַזְדָּא again, when the king says they have seen that the word from him is gone. The English there is firm as well.',
        lines: [
          { form: 'אַזְדָּא מִנִּי מִלְּתָא', sound: 'az-da min-nee mil-le-ta', gloss: 'the word from me is gone', note: 'Daniel 2:8. The same going out.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אַזְדָּא say about the king’s word?', answer: 'It is gone. It has gone out from him.' },
      { prompt: 'What does the English call that going out?', answer: 'Firm. The word from me is firm.' },
    ],
  }
}

function buyingTheTime(): CourseLesson {
  return {
    slug: 'exe-buying-the-time',
    title: 'You are buying the time',
    aim: 'Hear זָבְנִין as buying: they are purchasing the time.',
    practices: ['זָבְנִין, buying', 'The time is עִדָּנָא'],
    passage: { reference: 'Daniel 2:8', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'The time is a purchase',
        body: 'עִדָּנָא אַנְתּוּן זָבְנִין is the time, you are buying. זָבְנִין is the participle buying. The delay is a purchase. The reader’s English is you are trying to gain time. The Aramaic names the act as buying.',
      },
    ],
    steps: [
      {
        title: 'You, buying',
        body: 'The time stands first. The people addressed are the buyers.',
        lines: [
          { form: 'עִדָּנָא אַנְתּוּן זָבְנִין', sound: 'id-da-na an-tun zav-neen', gloss: 'you are buying the time', note: 'זָבְנִין is buying. English says gain time.' },
        ],
      },
      {
        title: 'He knows it for certain',
        body: 'מִן יַצִּיב יָדַע אֲנָה is from certainty I know. The purchase of time is not a guess he is making.',
        lines: [
          { form: 'מִן יַצִּיב יָדַע אֲנָה', sound: 'min yat-tseev ya-da a-nah', gloss: 'I know from certainty', note: 'English says I know with certainty.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are they doing to עִדָּנָא?', answer: 'Buying it. זָבְנִין is buying.' },
      { prompt: 'What does the English say they are trying to do?', answer: 'Gain time.' },
    ],
  }
}

function mercies(): CourseLesson {
  return {
    slug: 'exe-mercies',
    title: 'Mercies, plural',
    aim: 'Hear רַחֲמִין as mercies, more than one mercy.',
    practices: ['רַחֲמִין is plural', 'They are sought from before heaven'],
    passage: { reference: 'Daniel 2:18', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'More than a single mercy',
        body: 'וְרַחֲמִין לְמִבְעֵא מִן קֳדָם שְׁמַיָּא is and mercies, to seek from before heaven. רַחֲמִין is plural. The mystery is still closed, so what they ask is a series of mercies, not one favor. The reader’s English is seek mercy. The Aramaic number is plural.',
      },
    ],
    steps: [
      {
        title: 'Mercies to seek',
        body: 'The noun comes first. The infinitive says what is to be done with them.',
        lines: [
          { form: 'וְרַחֲמִין לְמִבְעֵא', sound: 've-ra-kha-meen le-miv-e', gloss: 'and mercies, to seek', note: 'Plural. English says mercy.' },
        ],
      },
      {
        title: 'From before heaven',
        body: 'מִן קֳדָם אֱלָהּ שְׁמַיָּא sets the mercies before the God of heaven, concerning this mystery, so that they not be destroyed.',
        lines: [
          { form: 'מִן קֳדָם אֱלָהּ שְׁמַיָּא עַל רָזָה דְּנָה', sound: 'min ko-dam e-la-ha she-ma-ya al ra-zah de-nah', gloss: 'from before the God of heaven, concerning this mystery', note: 'The mercies are sought there.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What number is רַחֲמִין?', answer: 'Plural. Mercies.' },
      { prompt: 'What does the English use?', answer: 'Mercy, singular.' },
    ],
  }
}

function notByHands(): CourseLesson {
  return {
    slug: 'exe-not-by-hands',
    title: 'Not by hands',
    aim: 'Hear the stone cut without hands, with no stored word for human.',
    practices: ['לָא בִידַיִן, not by hands', 'הִתְגְּזֶרֶת, it was cut'],
    passage: { reference: 'Daniel 2:34', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Hands, and nothing further',
        body: 'אֶבֶן דִּי לָא בִידַיִן is a stone which was not by hands. הִתְגְּזֶרֶת is it was cut. The line gives the cutting and then removes hands. It does not store a further word for human. The reader’s English is a stone was cut out by no human hand. Human is the English.',
      },
    ],
    steps: [
      {
        title: 'Cut, not by hands',
        body: 'The stone is absolute, a stone. The relative says how it was not cut.',
        lines: [
          { form: 'הִתְגְּזֶרֶת אֶבֶן דִּי לָא בִידַיִן', sound: 'hit-ge-ze-ret e-ven dee la vee-da-yin', gloss: 'a stone was cut which was not by hands', note: 'No stored word human.' },
        ],
      },
      {
        title: 'It struck the feet',
        body: 'וּמְחָת לְצַלְמָא עַל רַגְלוֹהִי is and it struck the image on its feet, the iron and the clay, and broke them. The hands are already out of the cutting.',
        lines: [
          { form: 'וּמְחָת לְצַלְמָא עַל רַגְלוֹהִי', sound: 'u-me-khat le-tsal-ma al rag-lo-hee', gloss: 'and it struck the image on its feet', note: 'The stone, after the cutting without hands.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is absent from the cutting?', answer: 'Hands. דִּי לָא בִידַיִן, which was not by hands.' },
      { prompt: 'What does the English add in front of hand?', answer: 'Human. By no human hand.' },
    ],
  }
}

function notLeftToAnother(): CourseLesson {
  return {
    slug: 'exe-not-left-to-another',
    title: 'Not left to another people',
    aim: 'Hear the kingdom abandoned to no other people, and standing for the ages.',
    practices: ['לָא תִשְׁתְּבִק, it shall not be left', 'וְהִיא תְּקוּם, and it shall stand'],
    passage: { reference: 'Daniel 2:44', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'It is not handed on',
        body: 'וּמַלְכוּתָה לְעַם אָחֳרָן לָא תִשְׁתְּבִק is and its kingdom shall not be left to another people. תִשְׁתְּבִק is be left, be abandoned. וְהִיא תְּקוּם לְעָלְמַיָּא is and it shall stand for the ages. The reader’s English is nor shall the kingdom be left to another people, and it shall stand forever. The Aramaic leaves it to nobody, and the pronoun וְהִיא is the kingdom that stands.',
      },
    ],
    steps: [
      {
        title: 'Not abandoned',
        body: 'Another people is named so that the verb can refuse them.',
        lines: [
          { form: 'לְעַם אָחֳרָן לָא תִשְׁתְּבִק', sound: 'le-am o-kho-ran la tish-te-vik', gloss: 'it shall not be left to another people', note: 'תִשְׁתְּבִק is be left, be abandoned.' },
        ],
      },
      {
        title: 'And it stands',
        body: 'וְהִיא picks up the kingdom. לְעָלְמַיָּא is for the ages. The same sentence has already said לְעָלְמִין לָא תִתְחַבַּל, for ages it shall not be destroyed.',
        lines: [
          { form: 'וְהִיא תְּקוּם לְעָלְמַיָּא', sound: 've-hee te-kum le-al-ma-ya', gloss: 'and it shall stand for the ages', note: 'וְהִיא is the kingdom.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What happens to the kingdom and another people?', answer: 'It is not left to them. לָא תִשְׁתְּבִק.' },
      { prompt: 'Who stands for the ages?', answer: 'וְהִיא, the kingdom itself. It shall stand for the ages.' },
    ],
  }
}

function andIfNot(): CourseLesson {
  return {
    slug: 'exe-and-if-not',
    title: 'And if not',
    aim: 'Hear וְהֵן לָא as and if not: the refusal stands when deliverance is not granted.',
    practices: ['וְהֵן לָא, and if not', 'They will not serve and will not bow'],
    passage: { reference: 'Daniel 3:18', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'The if continues',
        body: 'Daniel 3:17 opens with הֵן, if. This verse continues וְהֵן לָא, and if not. The not does not name a new subject. Let it be known to the king that they are not serving, and they will not bow to the image. The reader’s English is But if not. The Aramaic keeps the same if, and then the refusal.',
      },
    ],
    steps: [
      {
        title: 'And if not',
        body: 'הֵן is if, the word that opened the previous verse. לָא is not.',
        lines: [
          { form: 'וְהֵן לָא', sound: 've-hen la', gloss: 'and if not', note: 'The same הֵן as Daniel 3:17. English says But if not.' },
        ],
      },
      {
        title: 'The refusal under that if',
        body: 'יְדִיעַ לֶהֱוֵא מַלְכָּא is let it be known to the king. They are not serving, and they will not bow to the image of gold he set up.',
        lines: [
          { form: 'לָא איתינא פָלְחִין', sound: 'la i-tai-na fa-le-kheen', gloss: 'we are not serving', note: 'איתינא is the reader’s spelling. Under the if not.' },
          { form: 'לָא נִסְגֻּד', sound: 'la nis-gud', gloss: 'we will not bow', note: 'To the image of gold.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is וְהֵן לָא?', answer: 'And if not. הֵן is if, continued from the previous verse.' },
      { prompt: 'What do they still refuse?', answer: 'Serving, and bowing to the image he set up.' },
    ],
  }
}

function aWordOfNeglect(): CourseLesson {
  return {
    slug: 'exe-a-word-of-neglect',
    title: 'A word of neglect',
    aim: 'Hear the reader’s שלה as neglect: that word is enough for the penalty.',
    practices: ['שלה, neglect, as the reader stores it', 'Any people, nation, or tongue'],
    passage: { reference: 'Daniel 3:29', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Neglect is the offense',
        body: 'דִּי יֵאמַר שלה is who says neglect. The reader stores שלה, neglect, remissness. The decree does not wait for a long attack. A negligent word is the offense, and the penalty follows. The reader’s English is speaks anything against. Anything against is this שלה.',
      },
    ],
    steps: [
      {
        title: 'Who says neglect',
        body: 'The decree covers every people, nation, and tongue. The verb is say. The thing said is the reader’s שלה.',
        lines: [
          { form: 'דִּי יֵאמַר שלה', sound: 'dee ye-mar sha-lah', gloss: 'who says neglect', note: 'שלה is the reader’s spelling: neglect, remissness.' },
        ],
      },
      {
        title: 'Why the penalty is this heavy',
        body: 'כָּל קֳבֵל דִּי לָא אִיתַי אֱלָהּ אָחֳרָן דִּי יִכֻּל לְהַצָּלָה כִּדְנָה is because there is no other god who is able to rescue like this. The neglect is weighed against that rescue.',
        lines: [
          { form: 'לָא אִיתַי אֱלָהּ אָחֳרָן דִּי יִכֻּל לְהַצָּלָה כִּדְנָה', sound: 'la i-tai e-la-ha o-kho-ran dee yik-kul le-hats-tsa-lah kid-nah', gloss: 'there is no other god who is able to rescue like this', note: 'The ground of the decree.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the reader’s שלה?', answer: 'Neglect, remissness. The thing someone says.' },
      { prompt: 'What does the English call that speech?', answer: 'Anything against.' },
    ],
  }
}

function aWatcher(): CourseLesson {
  return {
    slug: 'exe-a-watcher',
    title: 'A watcher and a holy one',
    aim: 'Hear עִיר as a watcher, a waking one, come down from heaven.',
    practices: ['עִיר, watcher', 'וְקַדִּישׁ, and a holy one'],
    passage: { reference: 'Daniel 4:13', href: read('Daniel', 4) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Watcher, then holy one',
        body: 'וַאֲלוּ עִיר וְקַדִּישׁ מִן שְׁמַיָּא נָחִת is and behold, a watcher and a holy one came down from heaven. עִיר is a watcher, a waking one. The reader’s gloss is waking, watchful. One verb, נָחִת, he came down, carries both titles. The reader’s English is a watcher, a holy one, came down from heaven. The reader’s verse is Daniel 4:13. The Hebrew text numbers it Daniel 4:10.',
      },
    ],
    steps: [
      {
        title: 'Two titles, one descent',
        body: 'The vision word וַאֲלוּ opens the sight. The watcher and the holy one are one coming down.',
        lines: [
          { form: 'עִיר וְקַדִּישׁ מִן שְׁמַיָּא נָחִת', sound: 'eer ve-kad-deesh min she-ma-ya na-khit', gloss: 'a watcher and a holy one came down from heaven', note: 'עִיר is a waking one, a watcher. נָחִת is singular.' },
        ],
      },
      {
        title: 'Where he saw it',
        body: 'חָזֵה הֲוֵית בְּחֶזְוֵי רֵאשִׁי עַל מִשְׁכְּבִי is I was seeing in the visions of my head upon my bed. The watcher belongs to that night vision.',
        lines: [
          { form: 'בְּחֶזְוֵי רֵאשִׁי עַל מִשְׁכְּבִי', sound: 'be-khez-vay ray-shee al mish-ke-vee', gloss: 'in the visions of my head upon my bed', note: 'The setting of the descent.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is עִיר?', answer: 'A watcher, a waking one.' },
      { prompt: 'Which English verse is this?', answer: 'Daniel 4:13. The Hebrew text numbers it Daniel 4:10.' },
    ],
  }
}

function hisHeart(): CourseLesson {
  return {
    slug: 'exe-his-heart',
    title: 'His heart',
    aim: 'Hear לִבְבֵהּ as his heart, the thing that is changed, and a beast’s heart given.',
    practices: ['לִבְבֵהּ, his heart', 'וּלְבַב חֵיוָה, and a beast’s heart'],
    passage: { reference: 'Daniel 4:16', href: read('Daniel', 4) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Heart, twice',
        body: 'לִבְבֵהּ יְשַׁנּוֹן is his heart, they shall change. וּלְבַב חֵיוָה יִתְיְהִב is and a beast’s heart shall be given. Both words are heart. The reader stores אנושא for the human the heart is taken from. The reader’s English is let his mind be changed from a man’s, and let a beast’s mind be given to him. Mind is the English for these two hearts. The reader’s verse is Daniel 4:16. The Hebrew text numbers it Daniel 4:13.',
      },
    ],
    steps: [
      {
        title: 'His heart shall be changed',
        body: 'The heart is named before the verb. The change is done to it.',
        lines: [
          { form: 'לִבְבֵהּ מִן אנושא יְשַׁנּוֹן', sound: 'liv-veh min a-no-sha ye-shan-non', gloss: 'his heart they shall change from a man', note: 'Heart. The reader stores אנושא. English says mind.' },
        ],
      },
      {
        title: 'A beast’s heart',
        body: 'The second heart is a beast’s, and it is given. שִׁבְעָה עִדָּנִין יַחְלְפוּן עֲלוֹהִי is seven times shall pass over him, the length of that exchange.',
        lines: [
          { form: 'וּלְבַב חֵיוָה יִתְיְהִב', sound: 'u-le-vav khev-vah yit-ye-hiv', gloss: 'and a beast’s heart shall be given', note: 'Heart again. English says a beast’s mind.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is changed, and what is given?', answer: 'His heart is changed. A beast’s heart is given.' },
      { prompt: 'What does the English call both?', answer: 'Mind. His mind, and a beast’s mind.' },
    ],
  }
}

function ifThereIsALengthening(): CourseLesson {
  return {
    slug: 'exe-if-there-is-a-lengthening',
    title: 'If there is a lengthening',
    aim: 'Hear הֵן as if: the lengthening of his ease is conditional.',
    practices: ['הֵן, if', 'פְרֻק, tear away, by righteousness'],
    passage: { reference: 'Daniel 4:27', href: read('Daniel', 4) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'If, not a promise already made',
        body: 'הֵן תֶּהֱוֵא אַרְכָה לִשְׁלֵוְתָךְ is if there shall be a lengthening to your ease. הֵן is if. אַרְכָה is a lengthening. The counsel in front of it is פְרֻק, tear away, by righteousness, and the reader stores וחטיך for your sins. The reader’s English is that there may perhaps be a lengthening of your prosperity. Perhaps is carrying this if. The reader’s verse is Daniel 4:27. The Hebrew text numbers it Daniel 4:24.',
      },
    ],
    steps: [
      {
        title: 'Tear away by righteousness',
        body: 'פְרֻק is tear away, break off. בְּצִדְקָה is by righteousness. בְּמִחַן is by showing favor.',
        lines: [
          { form: 'בְּצִדְקָה פְרֻק', sound: 'be-tsid-kah pe-ruk', gloss: 'tear away by righteousness', note: 'פְרֻק is tear away. The reader stores וחטיך for your sins.' },
        ],
      },
      {
        title: 'If there is a lengthening',
        body: 'The lengthening is under הֵן. It is what may follow the tearing away. It is not stated as a length already granted.',
        lines: [
          { form: 'הֵן תֶּהֱוֵא אַרְכָה לִשְׁלֵוְתָךְ', sound: 'hen te-he-ve ar-kah lish-le-ve-takh', gloss: 'if there shall be a lengthening to your ease', note: 'הֵן is if. English says perhaps.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הֵן make of the lengthening?', answer: 'A condition. If there shall be a lengthening.' },
      { prompt: 'What is פְרֻק?', answer: 'Tear away, break off, by righteousness.' },
    ],
  }
}

function theKnotsOfHisLoins(): CourseLesson {
  return {
    slug: 'exe-the-knots-of-his-loins',
    title: 'The knots of his loins',
    aim: 'Hear the loins’ knots loosening, which English calls limbs giving way.',
    practices: ['קִטְרֵי חַרְצֵהּ, the knots of his loins', 'מִשְׁתָּרַיִן, were loosening'],
    passage: { reference: 'Daniel 5:6', href: read('Daniel', 5) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'The knots come loose',
        body: 'וְקִטְרֵי חַרְצֵהּ מִשְׁתָּרַיִן is and the knots of his loins were loosening. קִטְרֵי is knots, the joints. חַרְצֵהּ is his loins. The terror is named at the joint, not as a general collapse. The reader’s English is his limbs gave way. Limbs is this line of knots.',
      },
    ],
    steps: [
      {
        title: 'Knots loosening',
        body: 'The color of his face has changed, and his thoughts alarm him. Then the body is specified.',
        lines: [
          { form: 'וְקִטְרֵי חַרְצֵהּ מִשְׁתָּרַיִן', sound: 've-kit-ray khar-tseh mish-ta-ra-yin', gloss: 'and the knots of his loins were loosening', note: 'English says his limbs gave way.' },
        ],
      },
      {
        title: 'Knee against knee',
        body: 'וְאַרְכֻבָּתֵהּ דָּא לְדָא נָקְשָׁן is and his knees were knocking, this one against that one. The loosening and the knocking are two motions.',
        lines: [
          { form: 'דָּא לְדָא נָקְשָׁן', sound: 'da le-da nak-shan', gloss: 'they were knocking, one against the other', note: 'The knees.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is loosening?', answer: 'The knots of his loins. קִטְרֵי חַרְצֵהּ.' },
      { prompt: 'What does the English call that?', answer: 'His limbs gave way.' },
    ],
  }
}

function andHalves(): CourseLesson {
  return {
    slug: 'exe-and-halves',
    title: 'And halves',
    aim: 'Hear וּפַרְסִין as a plural on the wall, which English transliterates.',
    practices: ['וּפַרְסִין is plural', 'מְנֵא מְנֵא תְּקֵל are the words before it'],
    passage: { reference: 'Daniel 5:25', href: read('Daniel', 5) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'The last word is plural',
        body: 'מְנֵא מְנֵא תְּקֵל וּפַרְסִין is the writing that was inscribed. מְנֵא is a mina. The last word, וּפַרְסִין, ends as a plural, halves. The reader’s English is MENE, MENE, TEKEL, and PARSIN. PARSIN keeps the sound and hides the plural ending. The interpretation in the next verses turns these words into acts.',
      },
    ],
    steps: [
      {
        title: 'The writing',
        body: 'וּדְנָה כְתָבָא דִּי רְשִׁים introduces the inscribed words. What follows is the inscription itself.',
        lines: [
          { form: 'מְנֵא מְנֵא תְּקֵל וּפַרְסִין', sound: 'me-ne me-ne te-kel u-far-seen', gloss: 'a mina, a mina, a shekel, and halves', note: 'וּפַרְסִין is plural. English says PARSIN.' },
        ],
      },
      {
        title: 'Why the plural matters',
        body: 'A plural of halves is already more than one share. Daniel 5:28 reads the word as your kingdom is divided. The plural is written before that sentence is spoken.',
        lines: [
          { form: 'וּפַרְסִין', sound: 'u-far-seen', gloss: 'and halves', note: 'The plural on the wall.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What number is וּפַרְסִין?', answer: 'Plural. Halves.' },
      { prompt: 'How does the English present that word?', answer: 'As PARSIN, a transliteration.' },
    ],
  }
}

function heFinishedTheKingdom(): CourseLesson {
  return {
    slug: 'exe-he-finished-the-kingdom',
    title: 'He finished the kingdom',
    aim: 'Hear the kingdom itself numbered and finished.',
    practices: ['מְנָה, he numbered', 'וְהַשְׁלְמַהּ, and he finished it'],
    passage: { reference: 'Daniel 5:26', href: read('Daniel', 5) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'The kingdom is what is numbered',
        body: 'מְנֵא מְנָה אֱלָהָא מַלְכוּתָךְ וְהַשְׁלְמַהּ is mina, God numbered your kingdom and finished it. מְנָה is he numbered, the verb taken from the inscription’s מְנֵא. The object is מַלְכוּתָךְ, your kingdom. וְהַשְׁלְמַהּ is and he finished it. The reader’s English is God has numbered the days of your kingdom and brought it to an end. Days is the English. The stored object is the kingdom, and the second verb finishes it.',
      },
    ],
    steps: [
      {
        title: 'Numbered, then finished',
        body: 'The inscription word is repeated, then read as a verb, then given its object.',
        lines: [
          { form: 'מְנָה אֱלָהָא מַלְכוּתָךְ וְהַשְׁלְמַהּ', sound: 'me-nah e-la-ha mal-ku-takh ve-hash-le-mah', gloss: 'God numbered your kingdom and finished it', note: 'The object is the kingdom. English says the days of your kingdom.' },
        ],
      },
      {
        title: 'This is the interpretation',
        body: 'דְּנָה פְּשַׁר מִלְּתָא is this is the interpretation of the matter. The matter is the first word on the wall.',
        lines: [
          { form: 'דְּנָה פְּשַׁר מִלְּתָא', sound: 'de-nah pe-shar mil-le-ta', gloss: 'this is the interpretation of the matter', note: 'מְנֵא is being read.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is numbered?', answer: 'מַלְכוּתָךְ, your kingdom.' },
      { prompt: 'What does וְהַשְׁלְמַהּ add?', answer: 'He finished it. The kingdom is brought to completion.' },
    ],
  }
}

function foundWanting(): CourseLesson {
  return {
    slug: 'exe-found-wanting',
    title: 'Found lacking',
    aim: 'Hear חַסִּיר as lacking: the scale shows a deficiency.',
    practices: ['חַסִּיר, lacking', 'וְהִשְׁתְּכַחַתְּ is the passive of find'],
    passage: { reference: 'Daniel 5:27', href: read('Daniel', 5) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Too light',
        body: 'תְּקִילְתָּה בְמֹאזַנְיָא וְהִשְׁתְּכַחַתְּ חַסִּיר is you have been weighed in the balances and found lacking. וְהִשְׁתְּכַחַתְּ is the passive of find. חַסִּיר is lacking, deficient. The verdict is not a moral label sitting beside the scale. The scale itself comes out short. The reader’s English is found wanting. Wanting is this חַסִּיר.',
      },
    ],
    steps: [
      {
        title: 'Weighed, then the result',
        body: 'תְּקֵל repeats the inscription. תְּקִילְתָּה is you have been weighed. The place is the balances.',
        lines: [
          { form: 'תְּקִילְתָּה בְמֹאזַנְיָא', sound: 'te-keel-tah ve-mo-zan-ya', gloss: 'you have been weighed in the balances', note: 'The inscription word read as the weighing.' },
        ],
      },
      {
        title: 'Lacking',
        body: 'The passive of find states the result. The result-word is the deficiency.',
        lines: [
          { form: 'וְהִשְׁתְּכַחַתְּ חַסִּיר', sound: 've-hish-te-kha-khat kha-seer', gloss: 'and you were found lacking', note: 'וְהִשְׁתְּכַחַתְּ is the passive of find. חַסִּיר is lacking.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is חַסִּיר?', answer: 'Lacking, deficient. The scale’s result.' },
      { prompt: 'What is וְהִשְׁתְּכַחַתְּ?', answer: 'The passive of find. You were found.' },
    ],
  }
}

function itWasDivided(): CourseLesson {
  return {
    slug: 'exe-it-was-divided',
    title: 'Your kingdom is divided',
    aim: 'Hear פְּרִיסַת as divided, the verb read out of פְּרֵס.',
    practices: ['פְּרֵס is read as פְּרִיסַת', 'וִיהִיבַת, and it was given'],
    passage: { reference: 'Daniel 5:28', href: read('Daniel', 5) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'The word becomes the sentence',
        body: 'פְּרֵס פְּרִיסַת מַלְכוּתָךְ וִיהִיבַת is Peres, your kingdom is divided and given. פְּרִיסַת is divided, from the inscription’s word. וִיהִיבַת is and it was given. The reader’s English is your kingdom is divided and given. The Aramaic shows the verb built from the word on the wall, and then the giving.',
      },
    ],
    steps: [
      {
        title: 'Divided',
        body: 'The inscription word stands first. The next word is its reading.',
        lines: [
          { form: 'פְּרֵס פְּרִיסַת מַלְכוּתָךְ', sound: 'pe-res pe-ree-sat mal-ku-takh', gloss: 'Peres, your kingdom is divided', note: 'פְּרִיסַת is the verb divided.' },
        ],
      },
      {
        title: 'And given',
        body: 'Division is not the last act. וִיהִיבַת adds that the divided kingdom was given.',
        lines: [
          { form: 'וִיהִיבַת', sound: 'vee-hee-vat', gloss: 'and it was given', note: 'After the division.' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is פְּרֵס read?', answer: 'פְּרִיסַת, your kingdom is divided.' },
      { prompt: 'What follows the division?', answer: 'וִיהִיבַת, and it was given.' },
    ],
  }
}

function aSonOfYears(): CourseLesson {
  return {
    slug: 'exe-a-son-of-years',
    title: 'A son of sixty-two years',
    aim: 'Hear the age as a son of years, sixty and two.',
    practices: ['כְּבַר שְׁנִין, a son of years', 'שִׁתִּין וְתַרְתֵּין, sixty and two'],
    passage: { reference: 'Daniel 5:31 (English; MT 6:1)', href: read('Daniel', 5) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Son of years',
        body: 'קַבֵּל מַלְכוּתָא כְּבַר שְׁנִין שִׁתִּין וְתַרְתֵּין is he received the kingdom, a son of years, sixty and two. כְּבַר is as a son. The age is kinship with the years, and the number is exact: sixty and two. The reader’s English is being about sixty-two years old. About is the English. The reader’s English verse is Daniel 5:31. The Hebrew text numbers it Daniel 6:1, the first stored verse of that chapter.',
      },
    ],
    steps: [
      {
        title: 'He received the kingdom',
        body: 'קַבֵּל מַלְכוּתָא is the act. The age is how the receiver is then described.',
        lines: [
          { form: 'קַבֵּל מַלְכוּתָא', sound: 'kab-bel mal-ku-ta', gloss: 'he received the kingdom', note: 'The act. The age follows.' },
        ],
      },
      {
        title: 'Sixty and two',
        body: 'The years are a construct with son. The number is sixty plus two, not a rounded life.',
        lines: [
          { form: 'כְּבַר שְׁנִין שִׁתִּין וְתַרְתֵּין', sound: 'ke-var she-neen shit-teen ve-tar-tayn', gloss: 'a son of years, sixty and two', note: 'English says about sixty-two years old.' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is the age said?', answer: 'A son of years, sixty and two. כְּבַר שְׁנִין שִׁתִּין וְתַרְתֵּין.' },
      { prompt: 'Which English verse is this?', answer: 'Daniel 5:31. The Hebrew text numbers it Daniel 6:1.' },
    ],
  }
}

function aSurpassingSpirit(): CourseLesson {
  return {
    slug: 'exe-a-surpassing-spirit',
    title: 'A surpassing spirit',
    aim: 'Hear יַתִּירָא as surpassing: the spirit is more than enough.',
    practices: ['רוּחַ יַתִּירָא, a surpassing spirit', 'מִתְנַצַּח, distinguishing himself'],
    passage: { reference: 'Daniel 6:3', href: read('Daniel', 6) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'More than excellent',
        body: 'רוּחַ יַתִּירָא is a surpassing spirit. יַתִּירָא is preeminent, extreme, more than enough. He was מִתְנַצַּח, distinguishing himself, over the officials, and the king thought to set him over the whole kingdom. The reader’s English is an excellent spirit. Excellent is this surplus. The reader’s verse is Daniel 6:3. The Hebrew text numbers it Daniel 6:4.',
      },
    ],
    steps: [
      {
        title: 'Surpassing',
        body: 'The spirit is the reason he stands above the officials. The adjective is the surplus.',
        lines: [
          { form: 'רוּחַ יַתִּירָא', sound: 'ru-ach yat-tee-ra', gloss: 'a surpassing spirit', note: 'יַתִּירָא is preeminent, extreme. English says excellent.' },
        ],
      },
      {
        title: 'Over the whole kingdom',
        body: 'וּמַלְכָּא עֲשִׁית לַהֲקָמוּתֵהּ עַל כָּל מַלְכוּתָא is and the king thought to set him over the whole kingdom. The surpassing spirit is why that thought arises.',
        lines: [
          { form: 'לַהֲקָמוּתֵהּ עַל כָּל מַלְכוּתָא', sound: 'la-ha-ka-mu-teh al kol mal-ku-ta', gloss: 'to set him over the whole kingdom', note: 'The plan that follows the spirit.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of spirit is יַתִּירָא?', answer: 'Surpassing, preeminent, more than enough.' },
      { prompt: 'What does the English say?', answer: 'An excellent spirit.' },
    ],
  }
}

function theMouthOfTheLions(): CourseLesson {
  return {
    slug: 'exe-the-mouth-of-the-lions',
    title: 'The mouth of the lions',
    aim: 'Hear one mouth, פֻּם, shut, for the lions as a group.',
    practices: ['פֻּם is singular', 'אַרְיָוָתָא is the lions'],
    passage: { reference: 'Daniel 6:22', href: read('Daniel', 6) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'One mouth',
        body: 'שְׁלַח מַלְאֲכֵהּ וּסֲגַר פֻּם אַרְיָוָתָא is he sent his angel and shut the mouth of the lions. פֻּם is mouth, singular. אַרְיָוָתָא is the lions, plural. One mouth is shut for the whole den. The reader’s English is shut the lions’ mouths. Mouths is plural. The stored mouth is one. The reader’s verse is Daniel 6:22. The Hebrew text numbers it Daniel 6:23.',
      },
    ],
    steps: [
      {
        title: 'Sent, and shut',
        body: 'The angel is sent. The next verb is what the angel did.',
        lines: [
          { form: 'וּסֲגַר פֻּם אַרְיָוָתָא', sound: 'u-se-gar pum ar-ya-va-ta', gloss: 'and shut the mouth of the lions', note: 'פֻּם is one mouth. English says mouths.' },
        ],
      },
      {
        title: 'They did not harm me',
        body: 'וְלָא חַבְּלוּנִי is and they did not harm me. The shut mouth is why the plural lions do not harm.',
        lines: [
          { form: 'וְלָא חַבְּלוּנִי', sound: 've-la khab-blu-nee', gloss: 'and they did not harm me', note: 'After the one mouth is shut.' },
        ],
      },
    ],
    checks: [
      { prompt: 'How many mouths does פֻּם name?', answer: 'One. The mouth of the lions.' },
      { prompt: 'What does the English pluralize?', answer: 'Mouths. The lions’ mouths.' },
    ],
  }
}

function ancientOfDays(): CourseLesson {
  return {
    slug: 'exe-ancient-of-days',
    title: 'An ancient one of days',
    aim: 'Hear עַתִּיק יוֹמִין as an aged one of days, who sat.',
    practices: ['עַתִּיק יוֹמִין, ancient of days', 'יְתִב, he sat'],
    passage: { reference: 'Daniel 7:9', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Aged of days',
        body: 'וְעַתִּיק יוֹמִין יְתִב is and an ancient one of days sat. עַתִּיק is ancient, aged. יוֹמִין is days. The title is age measured in days, and the verb is he sat. לְבוּשֵׁהּ כִּתְלַג חִוָּר is his clothing like snow, white, and the hair of his head like pure wool. The reader’s English is the Ancient of Days took his seat. Took his seat is יְתִב, he sat.',
      },
    ],
    steps: [
      {
        title: 'He sat',
        body: 'The title and the verb are the arrival in the scene. Days are the second noun of the title.',
        lines: [
          { form: 'עַתִּיק יוֹמִין יְתִב', sound: 'at-teek yo-meen ye-tiv', gloss: 'an ancient one of days sat', note: 'English says the Ancient of Days took his seat.' },
        ],
      },
      {
        title: 'White, and pure wool',
        body: 'The clothing is like white snow. The hair is like clean wool. The fire of the throne is a further clause. The title is already seated.',
        lines: [
          { form: 'לְבוּשֵׁהּ כִּתְלַג חִוָּר', sound: 'le-vu-sheh kit-lag khiv-var', gloss: 'his clothing like snow, white', note: 'The appearance after he sat.' },
          { form: 'וּשְׂעַר רֵאשֵׁהּ כַּעֲמַר נְקֵא', sound: 'u-se-ar ray-sheh ka-a-mar ne-ke', gloss: 'and the hair of his head like pure wool', note: 'נְקֵא is clean, pure.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is עַתִּיק יוֹמִין?', answer: 'An ancient one of days. Aged, of days.' },
      { prompt: 'What did he do?', answer: 'יְתִב, he sat.' },
    ],
  }
}

function theJudgmentSat(): CourseLesson {
  return {
    slug: 'exe-the-judgment-sat',
    title: 'The judgment sat',
    aim: 'Hear דִּינָא יְתִב as the judgment itself sitting, and the books opened.',
    practices: ['דִּינָא, the judgment', 'יְתִב, sat'],
    passage: { reference: 'Daniel 7:10', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Judgment takes the seat',
        body: 'דִּינָא יְתִב וְסִפְרִין פְּתִיחוּ is the judgment sat, and books were opened. דִּינָא is the judgment, determined. The verb is sat, the same sitting as the ancient one of days. The reader’s English is the court sat in judgment, and the books were opened. Court, and a second act of judging, is the English for דִּינָא יְתִב. The stored words are the judgment sat.',
      },
    ],
    steps: [
      {
        title: 'The judgment sat',
        body: 'No separate word for a bench is stored. The judgment is the one that sits.',
        lines: [
          { form: 'דִּינָא יְתִב', sound: 'dee-na ye-tiv', gloss: 'the judgment sat', note: 'English says the court sat in judgment.' },
        ],
      },
      {
        title: 'And the books were opened',
        body: 'וְסִפְרִין פְּתִיחוּ is the next act. The sitting and the open books belong together. A river of fire, נְהַר דִּי נוּר, was flowing out from before him before this.',
        lines: [
          { form: 'וְסִפְרִין פְּתִיחוּ', sound: 've-sif-reen pe-tee-khu', gloss: 'and books were opened', note: 'After the judgment sat.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What sat?', answer: 'דִּינָא, the judgment.' },
      { prompt: 'What does the English call דִּינָא יְתִב?', answer: 'The court sat in judgment.' },
    ],
  }
}

function theyBroughtHimNear(): CourseLesson {
  return {
    slug: 'exe-they-brought-him-near',
    title: 'They brought him near',
    aim: 'Hear הַקְרְבוּהִי as they brought him near, a causative of approach.',
    practices: ['הַקְרְבוּהִי, they brought him near', 'Before the ancient one of days'],
    passage: { reference: 'Daniel 7:13', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Brought, not merely presented',
        body: 'וְעַד עַתִּיק יוֹמַיָּא מְטָה וּקְדָמוֹהִי הַקְרְבוּהִי is and he reached the ancient one of days, and they brought him near before him. הַקְרְבוּהִי is the causative: they caused him to approach, they brought him near. The suffix is him. The reader’s English is he was presented before him. Presented is this bringing.',
      },
    ],
    steps: [
      {
        title: 'They brought him near',
        body: 'He comes with the clouds of heaven and reaches the ancient one. Then other hands bring him near.',
        lines: [
          { form: 'וּקְדָמוֹהִי הַקְרְבוּהִי', sound: 'u-kod-a-mo-hee hak-re-vu-hee', gloss: 'and before him they brought him near', note: 'Causative of approach. English says was presented.' },
        ],
      },
      {
        title: 'With the clouds',
        body: 'עִם עֲנָנֵי שְׁמַיָּא is with the clouds of heaven. The bringing near happens after that coming.',
        lines: [
          { form: 'עִם עֲנָנֵי שְׁמַיָּא', sound: 'im a-na-nay she-ma-ya', gloss: 'with the clouds of heaven', note: 'The coming, before they bring him near.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is הַקְרְבוּהִי?', answer: 'They brought him near. The causative of approach, with the suffix him.' },
      { prompt: 'What does the English say?', answer: 'He was presented before him.' },
    ],
  }
}

function theyShallServeHim(): CourseLesson {
  return {
    slug: 'exe-they-shall-serve-him',
    title: 'They shall serve him',
    aim: 'Hear יִפְלְחוּן as the worship-verb: peoples, nations, and tongues will serve him.',
    practices: ['יִפְלְחוּן, they shall serve', 'The verb of worship'],
    passage: { reference: 'Daniel 7:14', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Service that is worship',
        body: 'וְכֹל עַמְמַיָּא אֻמַיָּא וְלִשָּׁנַיָּא לֵהּ יִפְלְחוּן is and all peoples, nations, and tongues shall serve him. יִפְלְחוּן is the verb serve, worship, the verb the three refused when they would not serve the image. Here every people does that verb toward him. The reader’s English is should serve him. The Aramaic verb is the worship of the earlier court.',
      },
    ],
    steps: [
      {
        title: 'Peoples, nations, tongues',
        body: 'Three groups are the subject. One verb takes all of them.',
        lines: [
          { form: 'עַמְמַיָּא אֻמַיָּא וְלִשָּׁנַיָּא לֵהּ יִפְלְחוּן', sound: 'a-ma-ma-ya um-ma-ya ve-lish-sha-na-ya leh yif-le-khun', gloss: 'peoples, nations, and tongues shall serve him', note: 'יִפְלְחוּן is serve, worship. לֵהּ is him.' },
        ],
      },
      {
        title: 'The dominion does not depart',
        body: 'שָׁלְטָנֵהּ שָׁלְטָן עָלַם דִּי לָא יֶעְדֵּה is his dominion is an everlasting dominion which shall not pass away. The service and the unending dominion stand in one verse.',
        lines: [
          { form: 'דִּי לָא יֶעְדֵּה', sound: 'dee la ye-e-deh', gloss: 'which shall not pass away', note: 'The dominion. יֶעְדֵּה is pass away, depart.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What will the peoples do?', answer: 'יִפְלְחוּן, they shall serve, the verb of worship.' },
      { prompt: 'Where else is that verb the refusal?', answer: 'When the three will not serve the image. The nations here do serve him.' },
    ],
  }
}

function theHighestOnes(): CourseLesson {
  return {
    slug: 'exe-the-highest-ones',
    title: 'The holy ones of the highest ones',
    aim: 'Hear עֶלְיוֹנִין as a plural: holy ones of the highest ones shall possess the kingdom.',
    practices: ['עֶלְיוֹנִין is plural', 'יַחְסְנוּן, they shall possess'],
    passage: { reference: 'Daniel 7:18', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'A plural title',
        body: 'קַדִּישֵׁי עֶלְיוֹנִין is holy ones of the highest ones. עֶלְיוֹנִין is plural. They shall receive the kingdom and possess it until the age, and until the age of ages. The reader’s English is the saints of the Most High. Most High is singular. The stored title is plural, and וְיַחְסְנוּן is they shall take possession.',
      },
    ],
    steps: [
      {
        title: 'Highest ones',
        body: 'The holy ones are a construct. The genitive is the plural highest ones.',
        lines: [
          { form: 'קַדִּישֵׁי עֶלְיוֹנִין', sound: 'kad-dee-shay el-yo-neen', gloss: 'holy ones of the highest ones', note: 'עֶלְיוֹנִין is plural. English says the Most High.' },
        ],
      },
      {
        title: 'They shall possess it',
        body: 'וִיקַבְּלוּן is they shall receive. וְיַחְסְנוּן is they shall possess. Reception is the first verb. Possession is the second, and it runs until the age of ages.',
        lines: [
          { form: 'וְיַחְסְנוּן מַלְכוּתָא', sound: 've-yakh-se-nun mal-ku-ta', gloss: 'and they shall possess the kingdom', note: 'After they receive it.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What number is עֶלְיוֹנִין?', answer: 'Plural. The highest ones.' },
      { prompt: 'What is וְיַחְסְנוּן?', answer: 'They shall possess the kingdom.' },
    ],
  }
}

function aTimeTimesAndAHalf(): CourseLesson {
  return {
    slug: 'exe-a-time-times-and-a-half',
    title: 'A time, times, and half a time',
    aim: 'Hear one time, a plural of times, and a half of a time.',
    practices: ['עִדָּן, a time', 'וּפְלַג עִדָּן, and half a time'],
    passage: { reference: 'Daniel 7:25', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Three measures, one word',
        body: 'עַד עִדָּן וְעִדָּנִין וּפְלַג עִדָּן is until a time, and times, and half a time. עִדָּן is the time already used for the seven times over the king. Here it is one, then the plural, then פְלַג, a half, of that same time. They are given into his hand until that measure ends. The reader’s English is for a time, times, and half a time. Half is the noun פְלַג, a division.',
      },
    ],
    steps: [
      {
        title: 'One, then the plural, then a half',
        body: 'The same noun is repeated in three shapes. The half is a noun in front of the third time.',
        lines: [
          { form: 'עִדָּן וְעִדָּנִין וּפְלַג עִדָּן', sound: 'id-dan ve-id-da-neen u-flag id-dan', gloss: 'a time, and times, and half a time', note: 'פְלַג is a half, a division.' },
        ],
      },
      {
        title: 'Given into his hand until then',
        body: 'וְיִתְיַהֲבוּן בִּידֵהּ is and they shall be given into his hand. The until-clause is the length of that giving. He will also wear out the holy ones of the highest ones, יְבַלֵּא.',
        lines: [
          { form: 'וְיִתְיַהֲבוּן בִּידֵהּ', sound: 've-yit-ye-ha-vun bee-deh', gloss: 'and they shall be given into his hand', note: 'Until the time, the times, and the half.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are the three measures?', answer: 'A time, times, and half a time. עִדָּן וְעִדָּנִין וּפְלַג עִדָּן.' },
      { prompt: 'What is פְלַג?', answer: 'A half, a division, of a time.' },
    ],
  }
}

function theWallsAndTheRevenue(): CourseLesson {
  return {
    slug: 'exe-the-walls-and-the-revenue',
    title: 'The walls and the revenue',
    aim: 'Hear the walls brought to completion, and three payments stopped.',
    practices: ['יִשְׁתַּכְלְלוּן is shaphel, the walls finished', 'מִנְדָּה בְלוֹ וַהֲלָךְ, three payments'],
    passage: { reference: 'Ezra 4:13', href: read('Ezra', 4) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Finished walls, damaged revenue',
        body: 'וְשׁוּרַיָּה יִשְׁתַּכְלְלוּן is and its walls will be brought to completion. יִשְׁתַּכְלְלוּן is shaphel, not hithpaal. Then מִנְדָּה בְלוֹ וַהֲלָךְ לָא יִנְתְּנוּן, tribute, tax, and toll will not be given, and the king’s revenue וְאַפְּתֹם will be damaged, תְּהַנְזִק. The reader stores דָךְ in קִרְיְתָא דָךְ, this city. The reader’s English is they will not pay tribute, custom, or toll, and the royal revenue will be impaired. The Aramaic ties that loss to the walls being finished.',
      },
    ],
    steps: [
      {
        title: 'The walls finished',
        body: 'The walls are the subject. The verb brings them to completion. Shaphel, not hithpaal.',
        lines: [
          { form: 'וְשׁוּרַיָּה יִשְׁתַּכְלְלוּן', sound: 've-shu-rai-ah yish-tak-le-lun', gloss: 'and its walls will be brought to completion', note: 'יִשְׁתַּכְלְלוּן is shaphel, not hithpaal.' },
        ],
      },
      {
        title: 'Three payments, then the treasury',
        body: 'Three words name three payments. The revenue is a further loss, damage to the king’s treasury.',
        lines: [
          { form: 'מִנְדָּה בְלוֹ וַהֲלָךְ לָא יִנְתְּנוּן', sound: 'min-dah ve-lo va-ha-lakh la yin-te-nun', gloss: 'tribute, tax, and toll they will not give', note: 'Three payments.' },
          { form: 'וְאַפְּתֹם מַלְכִים תְּהַנְזִק', sound: 've-af-tom mal-keen te-han-zik', gloss: 'and the royal revenue will be damaged', note: 'אַפְּתֹם is the treasury, the revenue.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is יִשְׁתַּכְלְלוּן?', answer: 'Shaphel, not hithpaal. The walls will be brought to completion.' },
      { prompt: 'What stops, and what is damaged?', answer: 'Tribute, tax, and toll are not given. The king’s revenue is damaged.' },
    ],
  }
}

function theKingsNakedness(): CourseLesson {
  return {
    slug: 'exe-the-kings-nakedness',
    title: 'The king’s nakedness',
    aim: 'Hear עַרְוַת as nakedness: the dishonor they will not look on.',
    practices: ['עַרְוַת מַלְכָּא, the king’s nakedness', 'Because they salt the palace salt'],
    passage: { reference: 'Ezra 4:14', href: read('Ezra', 4) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Nakedness, called dishonor',
        body: 'וְעַרְוַת מַלְכָּא לָא אֲרִיךְ לַנָא לְמֶחֱזֵא is and the king’s nakedness is not fitting for us to see. עַרְוָה is nakedness, and the reader’s gloss also gives dishonor. They salt the salt of the palace, מְלַח הֵיכְלָא מְלַחְנָא, so that nakedness is not theirs to watch. The reader’s English is it is not fitting for us to witness the king’s dishonor. Dishonor is this nakedness.',
      },
    ],
    steps: [
      {
        title: 'Not fitting to see',
        body: 'The object of the seeing is the king’s nakedness. אֲרִיךְ is be fitting. The verb of seeing is לְמֶחֱזֵא.',
        lines: [
          { form: 'וְעַרְוַת מַלְכָּא לָא אֲרִיךְ לַנָא לְמֶחֱזֵא', sound: 've-ar-vat mal-ka la a-reekh la-na le-me-khe-ze', gloss: 'and the king’s nakedness is not fitting for us to see', note: 'עַרְוָה is nakedness. English says dishonor.' },
        ],
      },
      {
        title: 'The salt is the reason',
        body: 'כָּל קֳבֵל דִּי introduces the reason. They share the palace salt, so they send and make the matter known.',
        lines: [
          { form: 'מְלַח הֵיכְלָא מְלַחְנָא', sound: 'me-lakh hay-khe-la me-lakh-na', gloss: 'we salt the salt of the palace', note: 'The bond that makes the nakedness their business to report.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is עַרְוַת מַלְכָּא?', answer: 'The king’s nakedness. The gloss also gives dishonor.' },
      { prompt: 'Why will they not look at it?', answer: 'They salt the salt of the palace. It is not fitting to see that nakedness.' },
    ],
  }
}

function aRollingStone(): CourseLesson {
  return {
    slug: 'exe-a-rolling-stone',
    title: 'Stone of rolling',
    aim: 'Hear אֶבֶן גְּלָל as stone of rolling, the block English calls huge.',
    practices: ['גְּלָל, rolling', 'The house is being built of that stone'],
    passage: { reference: 'Ezra 5:8', href: read('Ezra', 5) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'A stone that is rolled',
        body: 'וְהוּא מִתְבְּנֵא אֶבֶן גְּלָל is and it is being built of stone of rolling. גְּלָל is rolling. The reader’s gloss is great, rolling. The size is in the way the stone is moved. The reader stores דָךְ on the work, וַעֲבִידְתָּא דָךְ. The reader’s English is huge stones. Huge is this rolling.',
      },
    ],
    steps: [
      {
        title: 'Stone of rolling',
        body: 'The house of the great one is the thing being built. The material is named next.',
        lines: [
          { form: 'אֶבֶן גְּלָל', sound: 'e-ven ge-lal', gloss: 'stone of rolling', note: 'גְּלָל is rolling. English says huge stones.' },
        ],
      },
      {
        title: 'Timber in the walls',
        body: 'וְאָע מִתְּשָׂם בְּכֻתְלַיָּא is and timber is placed in the walls. The rolling stone and the timber are the two materials they report.',
        lines: [
          { form: 'וְאָע מִתְּשָׂם בְּכֻתְלַיָּא', sound: 've-a me-tu-sam be-khut-la-ya', gloss: 'and timber is placed in the walls', note: 'Beside the rolling stone.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is גְּלָל?', answer: 'Rolling. Stone of rolling, a great block.' },
      { prompt: 'What does the English call that stone?', answer: 'Huge stones.' },
    ],
  }
}

function itIsNotComplete(): CourseLesson {
  return {
    slug: 'exe-it-is-not-complete',
    title: 'It is not complete',
    aim: 'Hear וְלָא שְׁלִם as it is not complete, with no stored yet.',
    practices: ['שְׁלִם, be complete', 'From then until now it is being built'],
    passage: { reference: 'Ezra 5:16', href: read('Ezra', 5) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Not complete',
        body: 'וּמִן אֱדַיִן וְעַד כְּעַן מִתְבְּנֵא וְלָא שְׁלִם is and from then until now it is being built, and it is not complete. שְׁלִם is be complete. The reader stores דֵּךְ for the one who came and laid the foundations. The line states the incompleteness. It does not store a word for yet. The reader’s English is it is not yet finished. Yet is the English.',
      },
    ],
    steps: [
      {
        title: 'From then until now',
        body: 'The foundations were given. The span after that is from then until now, and the house is being built through that whole span.',
        lines: [
          { form: 'וּמִן אֱדַיִן וְעַד כְּעַן מִתְבְּנֵא', sound: 'u-min e-da-yin ve-ad ke-an mit-be-ne', gloss: 'and from then until now it is being built', note: 'The span of the work.' },
        ],
      },
      {
        title: 'And it is not complete',
        body: 'שְׁלִם is the verb complete. The negative is לָא. Completeness has not arrived.',
        lines: [
          { form: 'וְלָא שְׁלִם', sound: 've-la she-lim', gloss: 'and it is not complete', note: 'English says not yet finished. Yet is not stored.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is שְׁלִם here?', answer: 'Be complete. It is not complete.' },
      { prompt: 'What does the English add?', answer: 'Yet. It is not yet finished.' },
    ],
  }
}

function soothingOfferings(): CourseLesson {
  return {
    slug: 'exe-soothing-offerings',
    title: 'Soothing offerings',
    aim: 'Hear נִיחוֹחִין as soothing offerings, and prayer for the king’s life and his sons.',
    practices: ['נִיחוֹחִין, soothing offerings', 'לְחַיֵּי מַלְכָּא וּבְנוֹהִי, for the life of the king and his sons'],
    passage: { reference: 'Ezra 6:10', href: read('Ezra', 6) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Offerings that soothe',
        body: 'דִּי לֶהֱוֺן מְהַקְרְבִין נִיחוֹחִין is that they may be offering soothing offerings. נִיחוֹחִין is the plural of what soothes, the offerings whose odor quiets. וּמְצַלַּיִן לְחַיֵּי מַלְכָּא וּבְנוֹהִי is and praying for the life of the king and his sons. The reader’s English is pleasing sacrifices, and pray for the life of the king and his sons. Pleasing is this soothing.',
      },
    ],
    steps: [
      {
        title: 'Soothing offerings',
        body: 'The verb is they shall be offering. The thing offered is named by its effect.',
        lines: [
          { form: 'מְהַקְרְבִין נִיחוֹחִין', sound: 'me-hak-re-veen nee-kho-kheen', gloss: 'offering soothing offerings', note: 'נִיחוֹחִין is soothing. English says pleasing sacrifices.' },
        ],
      },
      {
        title: 'For his life and his sons',
        body: 'The prayer is the second participle. The life is the king’s, and the sons are included.',
        lines: [
          { form: 'וּמְצַלַּיִן לְחַיֵּי מַלְכָּא וּבְנוֹהִי', sound: 'u-me-tsal-la-yin le-khay-yay mal-ka u-ve-no-hee', gloss: 'and praying for the life of the king and his sons', note: 'The prayer joined to the offerings.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are נִיחוֹחִין?', answer: 'Soothing offerings. Offerings whose odor soothes.' },
      { prompt: 'Who is prayed for?', answer: 'The life of the king and his sons.' },
    ],
  }
}

function hisNameDwellsThere(): CourseLesson {
  return {
    slug: 'exe-his-name-dwells-there',
    title: 'His name dwells there',
    aim: 'Hear the name caused to dwell there, and the overthrow of a hand stretched out against the house.',
    practices: ['שַׁכִּן שְׁמֵהּ, caused his name to dwell', 'יְמַגַּר, he will overthrow'],
    passage: { reference: 'Ezra 6:12', href: read('Ezra', 6) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'The name, then the overthrow',
        body: 'דִּי שַׁכִּן שְׁמֵהּ תַּמָּה is who caused his name to dwell there. שַׁכִּן is the causative, he caused to dwell. יְמַגַּר is he will overthrow every king or people who sends his hand to change it, לְהַשְׁנָיָה, or to destroy this house. The reader stores דֵךְ in בֵּית דֵךְ. The reader’s English is the God who has caused his name to dwell there overthrow any king or people. The name’s dwelling is the ground of the overthrow.',
      },
    ],
    steps: [
      {
        title: 'Caused to dwell',
        body: 'The relative identifies him by what he did with his name. תַּמָּה is there.',
        lines: [
          { form: 'שַׁכִּן שְׁמֵהּ תַּמָּה', sound: 'shak-kin she-meh tam-mah', gloss: 'he caused his name to dwell there', note: 'שַׁכִּן is causative, caused to dwell.' },
        ],
      },
      {
        title: 'He will overthrow',
        body: 'A hand sent to change or to destroy the house is the hand he overthrows. The reader’s דֵךְ is the demonstrative on the house.',
        lines: [
          { form: 'יְמַגַּר כָּל מֶלֶךְ וְעַם', sound: 'ye-mag-gar kol me-lekh ve-am', gloss: 'he will overthrow every king and people', note: 'Whoever sends a hand to change or destroy the house.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What did he do with his name?', answer: 'He caused it to dwell there. שַׁכִּן שְׁמֵהּ תַּמָּה.' },
      { prompt: 'What will he do to a king who sends a hand against the house?', answer: 'יְמַגַּר, he will overthrow him.' },
    ],
  }
}

function lestThereBeWrath(): CourseLesson {
  return {
    slug: 'exe-lest-there-be-wrath',
    title: 'Lest there be wrath',
    aim: 'Hear קְצַף as wrath against the kingdom of the king and his sons.',
    practices: ['קְצַף, wrath', 'אַדְרַזְדָּא, exactly, diligently'],
    passage: { reference: 'Ezra 7:23', href: read('Ezra', 7) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Wrath on the realm and the sons',
        body: 'דִּי לְמָה לֶהֱוֵא קְצַף עַל מַלְכוּת מַלְכָּא וּבְנוֹהִי is lest there be wrath against the kingdom of the king and his sons. קְצַף is wrath. What heaven has decreed is to be done אַדְרַזְדָּא, exactly, diligently, for the house of heaven. The reader’s English is lest his wrath be against the realm of the king and his sons. The wrath sits on the kingdom and on the sons.',
      },
    ],
    steps: [
      {
        title: 'Done exactly',
        body: 'כָּל דִּי מִן טַעַם שְׁמַיָּא יִתְעֲבֵד is whatever is from the decree of heaven, let it be done. אַדְרַזְדָּא is the manner: exactly, with diligence.',
        lines: [
          { form: 'יִתְעֲבֵד אַדְרַזְדָּא', sound: 'yit-a-ved ad-raz-da', gloss: 'let it be done exactly', note: 'אַדְרַזְדָּא is exactly, diligently. English says in full.' },
        ],
      },
      {
        title: 'Lest wrath',
        body: 'The purpose clause names the wrath and where it would fall: the king’s kingdom and his sons.',
        lines: [
          { form: 'לְמָה לֶהֱוֵא קְצַף עַל מַלְכוּת מַלְכָּא וּבְנוֹהִי', sound: 'le-mah le-he-ve ke-tsaf al mal-kut mal-ka u-ve-no-hee', gloss: 'lest there be wrath against the kingdom of the king and his sons', note: 'קְצַף is wrath.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is קְצַף, and where does it fall?', answer: 'Wrath, against the kingdom of the king and his sons.' },
      { prompt: 'How is heaven’s decree to be done?', answer: 'אַדְרַזְדָּא, exactly, diligently.' },
    ],
  }
}

function fourPenalties(): CourseLesson {
  return {
    slug: 'exe-four-penalties',
    title: 'Four penalties',
    aim: 'Hear the judgment branch into death, the reader’s לשרשו, a penalty on goods, and bonds.',
    practices: ['לְמוֹת, for death', 'לַעֲנָשׁ נִכְסִין, a penalty on goods', 'וְלֶאֱסוּרִין, and for bonds'],
    passage: { reference: 'Ezra 7:26', href: read('Ezra', 7) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Death is only the first',
        body: 'The judgment is executed from him, הֵן לְמוֹת הֵן לשרשו הֵן לַעֲנָשׁ נִכְסִין וְלֶאֱסוּרִין, whether for death, or for the reader’s לשרשו, or for a penalty on goods, and for bonds. לשרשו is the reader’s spelling. Its gloss is banishment, uprooting. לַעֲנָשׁ נִכְסִין is a penalty on property. וְלֶאֱסוּרִין is bonds, imprisonment. The reader’s English is death or banishment or confiscation of his goods or imprisonment. Four outcomes, and goods are one of them.',
      },
    ],
    steps: [
      {
        title: 'Death, or uprooting',
        body: 'הֵן introduces each branch. The second branch is stored without vowels, לשרשו.',
        lines: [
          { form: 'הֵן לְמוֹת הֵן לשרשו', sound: 'hen le-mot hen le-shar-shu', gloss: 'whether for death, or for banishment', note: 'לשרשו is the reader’s spelling: banishment, uprooting.' },
        ],
      },
      {
        title: 'Goods, and bonds',
        body: 'The third branch is property. The fourth is bonds. The judgment is not a single death sentence.',
        lines: [
          { form: 'הֵן לַעֲנָשׁ נִכְסִין וְלֶאֱסוּרִין', sound: 'hen la-a-nash nikh-seen ve-le-e-su-reen', gloss: 'or a penalty on goods, and for bonds', note: 'English says confiscation of his goods or imprisonment.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are the four outcomes?', answer: 'Death, the reader’s לשרשו (banishment, uprooting), a penalty on goods, and bonds.' },
      { prompt: 'What is לַעֲנָשׁ נִכְסִין?', answer: 'A penalty on property. English says confiscation of his goods.' },
    ],
  }
}

function twoWordsForEarth(): CourseLesson {
  return {
    slug: 'exe-two-words-for-earth',
    title: 'Two words for earth',
    aim: 'Hear אַרְקָא and אַרְעָא as two words for earth in the line you are to say.',
    practices: ['אַרְקָא, earth, with qoph', 'מֵאַרְעָא, from the earth, with ayin'],
    passage: { reference: 'Jeremiah 10:11', href: read('Jeremiah', 10) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Earth, and earth',
        body: 'כִּדְנָה תֵּאמְרוּן is thus you shall say. Those who did not make the heavens and אַרְקָא, the earth, shall perish מֵאַרְעָא, from the earth, and from under these heavens. אַרְקָא and אַרְעָא are both earth. One is what they did not make. The other is what they perish from. אֵלֶּה, at the end with the heavens, is Aramaic. The reader’s English uses earth for both words.',
      },
    ],
    steps: [
      {
        title: 'The earth they did not make',
        body: 'תֵּאמְרוּן makes the line something to be said. The relative is those who did not make the heavens and the earth.',
        lines: [
          { form: 'שְׁמַיָּא וְאַרְקָא לָא עֲבַדוּ', sound: 'she-ma-ya ve-ar-ka la a-va-du', gloss: 'the heavens and the earth they did not make', note: 'אַרְקָא is earth, spelled with qoph.' },
        ],
      },
      {
        title: 'The earth they perish from',
        body: 'יֵאבַדוּ מֵאַרְעָא is they shall perish from the earth. This earth is אַרְעָא, with ayin. וּמִן תְּחוֹת שְׁמַיָּא אֵלֶּה is and from under these heavens. אֵלֶּה is Aramaic.',
        lines: [
          { form: 'יֵאבַדוּ מֵאַרְעָא', sound: 'ye-ve-du me-ar-a', gloss: 'they shall perish from the earth', note: 'אַרְעָא is the other word for earth.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which earth did they not make?', answer: 'אַרְקָא, with the heavens.' },
      { prompt: 'Which earth do they perish from?', answer: 'אַרְעָא. מֵאַרְעָא, from the earth. אֵלֶּה with the heavens is Aramaic.' },
    ],
  }
}

export const aramaicExegesisLessons: CourseLesson[] = [
  theWordHasGone(),
  buyingTheTime(),
  mercies(),
  notByHands(),
  notLeftToAnother(),
  andIfNot(),
  aWordOfNeglect(),
  aWatcher(),
  hisHeart(),
  ifThereIsALengthening(),
  theKnotsOfHisLoins(),
  andHalves(),
  heFinishedTheKingdom(),
  foundWanting(),
  itWasDivided(),
  aSonOfYears(),
  aSurpassingSpirit(),
  theMouthOfTheLions(),
  ancientOfDays(),
  theJudgmentSat(),
  theyBroughtHimNear(),
  theyShallServeHim(),
  theHighestOnes(),
  aTimeTimesAndAHalf(),
  theWallsAndTheRevenue(),
  theKingsNakedness(),
  aRollingStone(),
  itIsNotComplete(),
  soothingOfferings(),
  hisNameDwellsThere(),
  lestThereBeWrath(),
  fourPenalties(),
  twoWordsForEarth(),
]
