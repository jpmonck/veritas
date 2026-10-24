import type { CourseLesson } from './types'

const jonah1 = '/word/read?book=Jonah&chapter=1&translation=ESV'
const jonah2 = '/word/read?book=Jonah&chapter=2&translation=ESV'
const jonah3 = '/word/read?book=Jonah&chapter=3&translation=ESV'
const jonah4 = '/word/read?book=Jonah&chapter=4&translation=ESV'

function whatDoYouMean(): CourseLesson {
  return {
    slug: 'what-do-you-mean',
    title: 'What do you mean, you sleeper?',
    aim: 'Hear the captain come near, and hear מַה ask what.',
    practices: ['וַיִּקְרַב אֵלָיו, came to him', 'מַה נִרְדָּם, What do you mean, you sleeper?'],
    passage: { reference: 'Jonah 1:6', href: jonah1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line from the right. The English is So the captain came and said to him, What do you mean, you sleeper?',
        lines: [
          { form: 'וַיִּקְרַב אֵלָיו רַב הַחֹבֵל', sound: 'va-yik-rav e-lav rav ha-kho-vel', gloss: 'the captain came to him' },
          { form: 'מַה לְּךָ נִרְדָּם', sound: 'ma le-kha nir-dam', gloss: 'What do you mean, you sleeper?' },
        ],
      },
      {
        title: 'The words',
        body: 'He comes to Jonah. Then he asks, and then the command you already know: Arise, call out.',
        lines: [
          { form: 'וַיִּקְרַב', sound: 'va-yik-rav', gloss: 'and he came near', href: '/lexicon/H7126' },
          { form: 'אֵלָיו', sound: 'e-lav', gloss: 'to him' },
          { form: 'רַב הַחֹבֵל', sound: 'rav ha-kho-vel', gloss: 'the captain' },
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and said' },
          { form: 'נִרְדָּם', sound: 'nir-dam', gloss: 'you sleeper', note: 'The same root as וַיֵּרָדַם, was fast asleep.' },
        ],
      },
      {
        title: 'מַה asks what',
        body: 'מַה is what. Set before נִרְדָּם, the sleeper, it is the question. The English is What do you mean, you sleeper? The reader line is מַה נִרְדָּם.',
        lines: [
          { form: 'מַה', sound: 'ma', gloss: 'what', href: '/lexicon/H4100' },
          { form: 'נִרְדָּם', sound: 'nir-dam', gloss: 'you sleeper' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the question once more.',
        lines: [
          { form: 'מַה לְּךָ נִרְדָּם', sound: 'ma le-kha nir-dam', gloss: 'What do you mean, you sleeper?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does מַה ask?', answer: 'What. מַה נִרְדָּם is What do you mean, you sleeper?' },
      { prompt: 'Who came to Jonah?', answer: 'The captain. רַב הַחֹבֵל. וַיִּקְרַב אֵלָיו, he came to him.' },
      { prompt: 'Where have you heard the root of נִרְדָּם?', answer: 'Jonah was fast asleep. וַיֵּרָדַם. נִרְדָּם is you sleeper.' },
    ],
  }
}

function tellUs(): CourseLesson {
  return {
    slug: 'tell-us',
    title: 'Tell us',
    aim: 'Hear a command lengthened into a request, and the questions that follow.',
    practices: ['הַגִּידָה נָּא, Tell us', 'מַה, וּמֵאַיִן, מָה, וְאֵי, the questions'],
    passage: { reference: 'Jonah 1:8', href: jonah1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the request. The English is Tell us on whose account this evil has come upon us.',
        lines: [
          { form: 'הַגִּידָה נָּא לָנוּ בַּאֲשֶׁר לְמִי הָרָעָה הַזֹּאת', sound: 'ha-gi-da na la-nu ba-a-sher le-mi ha-ra-a ha-zot', gloss: 'Tell us on whose account this evil' },
        ],
      },
      {
        title: 'The words',
        body: 'Four questions follow. Occupation, origin, country, and people.',
        lines: [
          { form: 'מַה מְּלַאכְתְּךָ', sound: 'ma me-lakh-te-kha', gloss: 'What is your occupation?' },
          { form: 'וּמֵאַיִן תָּבוֹא', sound: 'u-me-a-yin ta-vo', gloss: 'And where do you come from?' },
          { form: 'מָה אַרְצֶךָ', sound: 'ma ar-tse-kha', gloss: 'What is your country?' },
          { form: 'וְאֵי מִזֶּה עַם אָתָּה', sound: 've-e mi-ze am a-ta', gloss: 'And of what people are you?' },
        ],
      },
      {
        title: 'The he of a request',
        body: 'הַגִּידָה is tell. The he at the end lengthens the command into a request. נָּא is please. Together the English is Tell us. The reader points the nun of נָּא with a dagesh.',
        lines: [
          { form: 'הַגִּידָה', sound: 'ha-gi-da', gloss: 'Tell', note: 'The final he is the request.', href: '/lexicon/H5046' },
          { form: 'נָּא', sound: 'na', gloss: 'please', note: 'Dagesh in the nun.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the request once more.',
        lines: [
          { form: 'הַגִּידָה נָּא', sound: 'ha-gi-da na', gloss: 'Tell us' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final he of הַגִּידָה do?', answer: 'It lengthens the command into a request. Tell us. הַגִּידָה נָּא.' },
      { prompt: 'What is מְּלַאכְתְּךָ?', answer: 'Your occupation. What is your occupation?' },
      { prompt: 'What does אָתָּה mean?', answer: 'You. Of what people are you?' },
    ],
  }
}

function whatIsThisYouHaveDone(): CourseLesson {
  return {
    slug: 'what-is-this-you-have-done',
    title: 'What is this that you have done?',
    aim: 'Hear כִּי as because, three times, and the line as the reader ends it.',
    practices: ['מַה זֹּאת עָשִׂיתָ, What is this that you have done', 'כִּי, because'],
    passage: { reference: 'Jonah 1:10', href: jonah1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the cry. The English is What is this that you have done!',
        lines: [
          { form: 'מַה זֹּאת עָשִׂיתָ', sound: 'ma zot a-si-ta', gloss: 'What is this that you have done' },
        ],
      },
      {
        title: 'The words',
        body: 'The men were exceedingly afraid. They knew he was fleeing from the presence of the LORD. The reader line ends at הִגִּיד, he had told.',
        lines: [
          { form: 'יִרְאָה גְדוֹלָה', sound: 'yir-a ge-do-la', gloss: 'exceedingly afraid', note: 'A great fear. The English is exceedingly afraid.' },
          { form: 'הוּא בֹרֵחַ', sound: 'hu vo-re-akh', gloss: 'he was fleeing', note: 'Bet with no dagesh is v. A describing word.' },
          { form: 'מִלִּפְנֵי יְהוָה', sound: 'mi-lif-ney a-do-nai', gloss: 'from the presence of the LORD' },
          { form: 'הִגִּיד', sound: 'hi-gid', gloss: 'he had told', note: 'The reader line ends here.' },
        ],
      },
      {
        title: 'כִּי is because',
        body: 'כִּי comes three times. Each one gives the reason. Because the men knew. Because he was fleeing from the presence of the LORD. Because he had told. Say ki.',
        lines: [
          { form: 'כִּי', sound: 'ki', gloss: 'because', href: '/lexicon/H3588' },
          { form: 'כִּי הִגִּיד', sound: 'ki hi-gid', gloss: 'because he had told' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the cry once more.',
        lines: [
          { form: 'מַה זֹּאת עָשִׂיתָ', sound: 'ma zot a-si-ta', gloss: 'What is this that you have done' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does כִּי mean in this verse?', answer: 'Because. It comes three times.' },
      { prompt: 'What was Jonah doing, in their words?', answer: 'He was fleeing from the presence of the LORD. הוּא בֹרֵחַ מִלִּפְנֵי יְהוָה. Say a-do-nai.' },
      { prompt: 'Where does the reader line end?', answer: 'At הִגִּיד, he had told.' },
    ],
  }
}

function whatShallWeDo(): CourseLesson {
  return {
    slug: 'what-shall-we-do',
    title: 'What shall we do?',
    aim: 'Hear the question that opens the verse, מַה נַּעֲשֶׂה.',
    practices: ['מַה נַּעֲשֶׂה, What shall we do', 'The nun of we'],
    passage: { reference: 'Jonah 1:11', href: jonah1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the question. The English of these words is What shall we do?',
        lines: [
          { form: 'מַה נַּעֲשֶׂה', sound: 'ma na-a-se', gloss: 'What shall we do' },
        ],
      },
      {
        title: 'The words',
        body: 'They say it to him. The wish you already know follows: that the sea may quiet down for us. The reader question is מַה נַּעֲשֶׂה.',
        lines: [
          { form: 'וַיֹּאמְרוּ אֵלָיו', sound: 'va-yo-me-ru e-lav', gloss: 'and they said to him' },
          { form: 'מַה', sound: 'ma', gloss: 'what' },
          { form: 'נַּעֲשֶׂה', sound: 'na-a-se', gloss: 'shall we do', note: 'Dagesh in the nun.' },
        ],
      },
      {
        title: 'The nun is we',
        body: 'נַּעֲשֶׂה means we shall do. The nun at the front is we. מַה makes it the question What shall we do?',
        lines: [
          { form: 'נַּעֲשֶׂה', sound: 'na-a-se', gloss: 'we shall do', href: '/lexicon/H6213' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the question once more.',
        lines: [
          { form: 'וַיֹּאמְרוּ אֵלָיו מַה נַּעֲשֶׂה', sound: 'va-yo-me-ru e-lav ma na-a-se', gloss: 'they said to him, What shall we do' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does נַּעֲשֶׂה mean?', answer: 'We shall do. With מַה, What shall we do?' },
      { prompt: 'What letter carries we?', answer: 'The nun at the front of נַּעֲשֶׂה.' },
      { prompt: 'To whom do they say it?', answer: 'To him. אֵלָיו. To Jonah.' },
    ],
  }
}

function aGreatFish(): CourseLesson {
  return {
    slug: 'a-great-fish',
    title: 'A great fish',
    aim: 'Hear the LORD appoint the fish. This is Hebrew Jonah 2:1, English Jonah 1:17.',
    practices: ['וַיְמַן, appointed', 'שְׁלֹשָׁה יָמִים וּשְׁלֹשָׁה לֵילוֹת, three days and three nights'],
    passage: { reference: 'Jonah 2:1 (MT; English 1:17)', href: jonah1 },
    status: 'ready',
    notes: [
      {
        title: 'Hebrew 2:1',
        body: 'The fish is Hebrew Jonah 2:1. In the English of the ESV it is Jonah 1:17. The reader link opens ESV Jonah 1, where the ESV prints the fish.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is And the LORD appointed a great fish to swallow up Jonah.',
        lines: [
          { form: 'וַיְמַן יְהוָה דָּג גָּדוֹל לִבְלֹעַ אֶת יוֹנָה', sound: 'va-ye-man a-do-nai dag ga-dol liv-lo-a et yo-na', gloss: 'the LORD appointed a great fish to swallow up Jonah' },
        ],
      },
      {
        title: 'The words',
        body: 'Jonah was in the belly of the fish three days and three nights.',
        lines: [
          { form: 'דָּג גָּדוֹל', sound: 'dag ga-dol', gloss: 'a great fish', href: '/lexicon/H1709' },
          { form: 'לִבְלֹעַ', sound: 'liv-lo-a', gloss: 'to swallow up' },
          { form: 'בִּמְעֵי הַדָּג', sound: 'bi-me-ey ha-dag', gloss: 'in the belly of the fish' },
          { form: 'שְׁלֹשָׁה יָמִים', sound: 'she-lo-sha ya-mim', gloss: 'three days' },
          { form: 'וּשְׁלֹשָׁה לֵילוֹת', sound: 'u-she-lo-sha le-lot', gloss: 'and three nights' },
        ],
      },
      {
        title: 'וַיְמַן is appointed',
        body: 'וַיְמַן means he appointed. The LORD appointed the fish. You will meet the same verb when a plant, a worm, and an east wind are appointed.',
        lines: [
          { form: 'וַיְמַן', sound: 'va-ye-man', gloss: 'and he appointed', href: '/lexicon/H4487' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the appointing line once more. a-do-nai.',
        lines: [
          { form: 'וַיְמַן יְהוָה דָּג גָּדוֹל', sound: 'va-ye-man a-do-nai dag ga-dol', gloss: 'the LORD appointed a great fish' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַיְמַן mean?', answer: 'He appointed. The LORD appointed a great fish.' },
      { prompt: 'Which Hebrew verse is the fish, and which English verse?', answer: 'Hebrew Jonah 2:1. English Jonah 1:17.' },
      { prompt: 'How long was Jonah in the belly of the fish?', answer: 'Three days and three nights. שְׁלֹשָׁה יָמִים וּשְׁלֹשָׁה לֵילוֹת.' },
    ],
  }
}

function jonahPrayed(): CourseLesson {
  return {
    slug: 'jonah-prayed',
    title: 'Jonah prayed',
    aim: 'Hear וַיִּתְפַּלֵּל, he prayed, and the feminine דָּגָה for the fish.',
    practices: ['וַיִּתְפַּלֵּל, he prayed', 'הַדָּגָה, the fish'],
    passage: { reference: 'Jonah 2:2', href: jonah2 },
    status: 'ready',
    notes: [
      {
        title: 'Hebrew 2:2',
        body: 'Hebrew Jonah 2:2 is English Jonah 2:1. Then Jonah prayed to the LORD his God from the belly of the fish.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is Then Jonah prayed to the LORD his God from the belly of the fish.',
        lines: [
          { form: 'וַיִּתְפַּלֵּל יוֹנָה אֶל יְהוָה אֱלֹהָיו', sound: 'va-yit-pa-lel yo-na el a-do-nai e-lo-hav', gloss: 'Jonah prayed to the LORD his God' },
        ],
      },
      {
        title: 'The words',
        body: 'The place is the belly of the fish. Verse 1 said דָּג. This verse says דָּגָה. Both are the fish.',
        lines: [
          { form: 'אֱלֹהָיו', sound: 'e-lo-hav', gloss: 'his God' },
          { form: 'מִמְּעֵי', sound: 'mi-me-ey', gloss: 'from the belly of' },
          { form: 'הַדָּגָה', sound: 'ha-da-ga', gloss: 'the fish', note: 'The same fish as דָּג in the verse before.' },
        ],
      },
      {
        title: 'He prayed',
        body: 'וַיִּתְפַּלֵּל means he prayed. The tav in the middle of the verb is part of that meaning: he prayed. The story-vav is the and then of the narrative.',
        lines: [
          { form: 'וַיִּתְפַּלֵּל', sound: 'va-yit-pa-lel', gloss: 'and he prayed', href: '/lexicon/H6419' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the prayer line once more.',
        lines: [
          { form: 'וַיִּתְפַּלֵּל יוֹנָה אֶל יְהוָה', sound: 'va-yit-pa-lel yo-na el a-do-nai', gloss: 'Jonah prayed to the LORD' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַיִּתְפַּלֵּל mean?', answer: 'He prayed.' },
      { prompt: 'What are דָּג and דָּגָה in these two verses?', answer: 'The fish. דָּג in Hebrew 2:1, הַדָּגָה in Hebrew 2:2.' },
      { prompt: 'From where did he pray?', answer: 'From the belly of the fish. מִמְּעֵי הַדָּגָה.' },
    ],
  }
}

function iCalled(): CourseLesson {
  return {
    slug: 'i-called',
    title: 'I called out to the LORD',
    aim: 'Hear תִּי as I, and תָּ as you.',
    practices: ['קָרָאתִי, I called', 'שָׁמַעְתָּ, you heard'],
    passage: { reference: 'Jonah 2:3', href: jonah2 },
    status: 'ready',
    notes: [
      {
        title: 'Hebrew 2:3',
        body: 'Hebrew Jonah 2:3 is English Jonah 2:2.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is I called out to the LORD, out of my distress, and he answered me.',
        lines: [
          { form: 'קָרָאתִי מִצָּרָה לִי אֶל יְהוָה וַיַּעֲנֵנִי', sound: 'ka-ra-ti mi-tsa-ra li el a-do-nai va-ya-a-ne-ni', gloss: 'I called out to the LORD, out of my distress, and he answered me' },
        ],
      },
      {
        title: 'The words',
        body: 'Out of the belly of Sheol he cried, and the LORD heard his voice.',
        lines: [
          { form: 'מִצָּרָה', sound: 'mi-tsa-ra', gloss: 'out of my distress' },
          { form: 'וַיַּעֲנֵנִי', sound: 'va-ya-a-ne-ni', gloss: 'and he answered me', note: 'נִי is me.' },
          { form: 'מִבֶּטֶן שְׁאוֹל', sound: 'mi-be-ten she-ol', gloss: 'out of the belly of Sheol' },
          { form: 'שִׁוַּעְתִּי', sound: 'shi-va-ti', gloss: 'I cried' },
          { form: 'קוֹלִי', sound: 'ko-li', gloss: 'my voice' },
        ],
      },
      {
        title: 'תִּי is I, and תָּ is you',
        body: 'קָרָאתִי and שִׁוַּעְתִּי end in תִּי. That ending is I. שָׁמַעְתָּ ends in תָּ. That ending is you. I cried, and you heard my voice.',
        lines: [
          { form: 'קָרָאתִי', sound: 'ka-ra-ti', gloss: 'I called', note: 'תִּי is I.' },
          { form: 'שָׁמַעְתָּ', sound: 'sha-ma-ta', gloss: 'you heard', note: 'תָּ is you.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the calling line once more.',
        lines: [
          { form: 'קָרָאתִי מִצָּרָה לִי אֶל יְהוָה', sound: 'ka-ra-ti mi-tsa-ra li el a-do-nai', gloss: 'I called out to the LORD, out of my distress' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending תִּי mean?', answer: 'I. קָרָאתִי is I called. שִׁוַּעְתִּי is I cried.' },
      { prompt: 'What does the ending תָּ mean on שָׁמַעְתָּ?', answer: 'You. You heard.' },
      { prompt: 'What is מִבֶּטֶן שְׁאוֹל?', answer: 'Out of the belly of Sheol.' },
    ],
  }
}

function yourWaves(): CourseLesson {
  return {
    slug: 'your-waves',
    title: 'Your waves passed over me',
    aim: 'Hear ךָ as your, on the breakers and the waves.',
    practices: ['מִשְׁבָּרֶיךָ, your breakers', 'וַתַּשְׁלִיכֵנִי, you cast me'],
    passage: { reference: 'Jonah 2:4', href: jonah2 },
    status: 'ready',
    notes: [
      {
        title: 'Hebrew 2:4',
        body: 'Hebrew Jonah 2:4 is English Jonah 2:3.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is For you cast me into the deep, into the heart of the seas.',
        lines: [
          { form: 'וַתַּשְׁלִיכֵנִי מְצוּלָה בִּלְבַב יַמִּים', sound: 'va-tash-li-khe-ni me-tsu-la bil-vav yam-mim', gloss: 'you cast me into the deep, into the heart of the seas' },
        ],
      },
      {
        title: 'The words',
        body: 'The flood surrounded him. All your breakers and your waves passed over him.',
        lines: [
          { form: 'וְנָהָר', sound: 've-na-har', gloss: 'the flood', note: 'The word is a river. The English is the flood.' },
          { form: 'יְסֹבְבֵנִי', sound: 'ye-so-ve-ve-ni', gloss: 'surrounded me' },
          { form: 'מִשְׁבָּרֶיךָ', sound: 'mish-ba-re-kha', gloss: 'your breakers' },
          { form: 'וְגַלֶּיךָ', sound: 've-gal-le-kha', gloss: 'and your waves' },
          { form: 'עָבָרוּ', sound: 'a-va-ru', gloss: 'passed' },
        ],
      },
      {
        title: 'ךָ is your',
        body: 'מִשְׁבָּרֶיךָ is your breakers. וְגַלֶּיךָ is your waves. The ךָ at the end is your. וַתַּשְׁלִיכֵנִי is you cast me. The ת at the front is you, and נִי is me.',
        lines: [
          { form: 'מִשְׁבָּרֶיךָ וְגַלֶּיךָ', sound: 'mish-ba-re-kha ve-gal-le-kha', gloss: 'your breakers and your waves' },
          { form: 'וַתַּשְׁלִיכֵנִי', sound: 'va-tash-li-khe-ni', gloss: 'you cast me' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the casting line once more.',
        lines: [
          { form: 'כָּל מִשְׁבָּרֶיךָ וְגַלֶּיךָ עָלַי עָבָרוּ', sound: 'kol mish-ba-re-kha ve-gal-le-kha a-lai a-va-ru', gloss: 'all your breakers and your waves passed over me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ךָ mean on מִשְׁבָּרֶיךָ?', answer: 'Your. Your breakers.' },
      { prompt: 'What does וַתַּשְׁלִיכֵנִי mean?', answer: 'You cast me. ת is you, and נִי is me.' },
      { prompt: 'What is the English of וְנָהָר here?', answer: 'The flood. The word is a river.' },
    ],
  }
}

function yetIShallLook(): CourseLesson {
  return {
    slug: 'yet-i-shall-look',
    title: 'Yet I shall again look',
    aim: 'Hear אַךְ as yet, after I am driven away.',
    practices: ['נִגְרַשְׁתִּי, I am driven away', 'אַךְ, yet'],
    passage: { reference: 'Jonah 2:5', href: jonah2 },
    status: 'ready',
    notes: [
      {
        title: 'Hebrew 2:5',
        body: 'Hebrew Jonah 2:5 is English Jonah 2:4.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is Then I said, I am driven away from your sight.',
        lines: [
          { form: 'וַאֲנִי אָמַרְתִּי נִגְרַשְׁתִּי מִנֶּגֶד עֵינֶיךָ', sound: 'va-a-ni a-mar-ti nig-rash-ti mi-ne-ged e-ne-kha', gloss: 'I said, I am driven away from your sight' },
        ],
      },
      {
        title: 'The words',
        body: 'Yet he shall again look upon the holy temple.',
        lines: [
          { form: 'עֵינֶיךָ', sound: 'e-ne-kha', gloss: 'your sight', note: 'Your eyes. The English is your sight.' },
          { form: 'אוֹסִיף', sound: 'o-sif', gloss: 'I shall again' },
          { form: 'לְהַבִּיט', sound: 'le-ha-bit', gloss: 'look' },
          { form: 'הֵיכַל קָדְשֶׁךָ', sound: 'he-khal kod-she-kha', gloss: 'your holy temple' },
        ],
      },
      {
        title: 'אַךְ is yet',
        body: 'אַךְ is yet. The line has turned. He is driven away, yet he shall again look upon the holy temple. The English is yet I shall again look upon your holy temple.',
        lines: [
          { form: 'אַךְ', sound: 'akh', gloss: 'yet' },
          { form: 'אַךְ אוֹסִיף לְהַבִּיט', sound: 'akh o-sif le-ha-bit', gloss: 'yet I shall again look' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the yet line once more.',
        lines: [
          { form: 'אַךְ אוֹסִיף לְהַבִּיט אֶל הֵיכַל קָדְשֶׁךָ', sound: 'akh o-sif le-ha-bit el he-khal kod-she-kha', gloss: 'yet I shall again look upon your holy temple' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אַךְ mean here?', answer: 'Yet. Yet I shall again look.' },
      { prompt: 'What does נִגְרַשְׁתִּי mean?', answer: 'I am driven away.' },
      { prompt: 'Upon what shall he look?', answer: 'Your holy temple. הֵיכַל קָדְשֶׁךָ.' },
    ],
  }
}

function theWaters(): CourseLesson {
  return {
    slug: 'the-waters-closed-in',
    title: 'The waters closed in',
    aim: 'Hear עַד נֶפֶשׁ as to take my life.',
    practices: ['אֲפָפוּנִי מַיִם, the waters closed in over me', 'עַד נֶפֶשׁ, to take my life'],
    passage: { reference: 'Jonah 2:6', href: jonah2 },
    status: 'ready',
    notes: [
      {
        title: 'Hebrew 2:6',
        body: 'Hebrew Jonah 2:6 is English Jonah 2:5.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is The waters closed in over me to take my life.',
        lines: [
          { form: 'אֲפָפוּנִי מַיִם עַד נֶפֶשׁ', sound: 'a-fa-fu-ni ma-yim ad ne-fesh', gloss: 'The waters closed in over me to take my life' },
        ],
      },
      {
        title: 'The words',
        body: 'The deep surrounded him. Weeds were wrapped about his head.',
        lines: [
          { form: 'תְּהוֹם', sound: 'te-hom', gloss: 'the deep' },
          { form: 'יְסֹבְבֵנִי', sound: 'ye-so-ve-ve-ni', gloss: 'surrounded me' },
          { form: 'סוּף', sound: 'suf', gloss: 'weeds' },
          { form: 'חָבוּשׁ', sound: 'kha-vush', gloss: 'wrapped' },
          { form: 'לְרֹאשִׁי', sound: 'le-ro-shi', gloss: 'about my head' },
        ],
      },
      {
        title: 'עַד is as far as',
        body: 'עַד means as far as, up to. עַד נֶפֶשׁ is up to the life. The English is to take my life. נֶפֶשׁ is life here, the same word you will meet when he asks for his life to be taken.',
        lines: [
          { form: 'עַד נֶפֶשׁ', sound: 'ad ne-fesh', gloss: 'to take my life' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the waters line once more.',
        lines: [
          { form: 'אֲפָפוּנִי מַיִם עַד נֶפֶשׁ', sound: 'a-fa-fu-ni ma-yim ad ne-fesh', gloss: 'The waters closed in over me to take my life' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the English of עַד נֶפֶשׁ?', answer: 'To take my life.' },
      { prompt: 'What closed in over him?', answer: 'The waters. אֲפָפוּנִי מַיִם.' },
      { prompt: 'What was wrapped about his head?', answer: 'Weeds. סוּף חָבוּשׁ לְרֹאשִׁי.' },
    ],
  }
}

function fromThePit(): CourseLesson {
  return {
    slug: 'from-the-pit',
    title: 'You brought up my life',
    aim: 'Hear וַתַּעַל as you brought up.',
    practices: ['לְעוֹלָם, forever', 'וַתַּעַל, you brought up'],
    passage: { reference: 'Jonah 2:7', href: jonah2 },
    status: 'ready',
    notes: [
      {
        title: 'Hebrew 2:7',
        body: 'Hebrew Jonah 2:7 is English Jonah 2:6.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is Yet you brought up my life from the pit, O LORD my God.',
        lines: [
          { form: 'וַתַּעַל מִשַּׁחַת חַיַּי יְהוָה אֱלֹהָי', sound: 'va-ta-al mi-sha-khat khay-yai a-do-nai e-lo-hai', gloss: 'you brought up my life from the pit, O LORD my God' },
        ],
      },
      {
        title: 'The words',
        body: 'He went down to the roots of the mountains, to the land whose bars closed upon him forever.',
        lines: [
          { form: 'לְקִצְבֵי הָרִים', sound: 'le-kits-ve ha-rim', gloss: 'to the roots of the mountains' },
          { form: 'יָרַדְתִּי', sound: 'ya-rad-ti', gloss: 'I went down', note: 'תִּי is I.' },
          { form: 'בְּרִחֶיהָ', sound: 'be-ri-khe-ha', gloss: 'its bars' },
          { form: 'בַעֲדִי', sound: 'va-a-di', gloss: 'upon me' },
          { form: 'לְעוֹלָם', sound: 'le-o-lam', gloss: 'forever' },
        ],
      },
      {
        title: 'וַתַּעַל is you brought up',
        body: 'וַתַּעַל means you brought up. The tav is you, said to the LORD. He went down. The LORD brought his life up from the pit.',
        lines: [
          { form: 'וַתַּעַל', sound: 'va-ta-al', gloss: 'you brought up' },
          { form: 'מִשַּׁחַת', sound: 'mi-sha-khat', gloss: 'from the pit' },
          { form: 'חַיַּי', sound: 'khay-yai', gloss: 'my life' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the bringing-up line once more.',
        lines: [
          { form: 'וַתַּעַל מִשַּׁחַת חַיַּי', sound: 'va-ta-al mi-sha-khat khay-yai', gloss: 'you brought up my life from the pit' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַתַּעַל mean?', answer: 'You brought up.' },
      { prompt: 'From where?', answer: 'From the pit. מִשַּׁחַת.' },
      { prompt: 'What does לְעוֹלָם mean?', answer: 'Forever. The bars closed upon him forever.' },
    ],
  }
}

function iRemembered(): CourseLesson {
  return {
    slug: 'i-remembered',
    title: 'I remembered the LORD',
    aim: 'Hear בְּ on בְּהִתְעַטֵּף as when.',
    practices: ['בְּהִתְעַטֵּף, when my life was fainting', 'זָכָרְתִּי, I remembered'],
    passage: { reference: 'Jonah 2:8', href: jonah2 },
    status: 'ready',
    notes: [
      {
        title: 'Hebrew 2:8',
        body: 'Hebrew Jonah 2:8 is English Jonah 2:7.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is When my life was fainting away, I remembered the LORD.',
        lines: [
          { form: 'בְּהִתְעַטֵּף עָלַי נַפְשִׁי אֶת יְהוָה זָכָרְתִּי', sound: 'be-hit-a-tef a-lai naf-shi et a-do-nai za-khar-ti', gloss: 'When my life was fainting away, I remembered the LORD' },
        ],
      },
      {
        title: 'The words',
        body: 'His prayer came to the LORD, into his holy temple.',
        lines: [
          { form: 'נַפְשִׁי', sound: 'naf-shi', gloss: 'my life' },
          { form: 'זָכָרְתִּי', sound: 'za-khar-ti', gloss: 'I remembered', note: 'תִּי is I.' },
          { form: 'וַתָּבוֹא', sound: 'va-ta-vo', gloss: 'and came' },
          { form: 'תְּפִלָּתִי', sound: 'te-fi-la-ti', gloss: 'my prayer' },
          { form: 'אֶל הֵיכַל קָדְשֶׁךָ', sound: 'el he-khal kod-she-kha', gloss: 'into your holy temple' },
        ],
      },
      {
        title: 'בְּ here is when',
        body: 'בְּהִתְעַטֵּף opens with בְּ. Here that prefix is when. When my life was fainting away. Then the remembering: I remembered the LORD.',
        lines: [
          { form: 'בְּהִתְעַטֵּף', sound: 'be-hit-a-tef', gloss: 'when fainting away', note: 'בְּ is when.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the remembering line once more.',
        lines: [
          { form: 'אֶת יְהוָה זָכָרְתִּי', sound: 'et a-do-nai za-khar-ti', gloss: 'I remembered the LORD' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does בְּ mean on בְּהִתְעַטֵּף?', answer: 'When. When my life was fainting away.' },
      { prompt: 'What did he remember?', answer: 'The LORD. אֶת יְהוָה זָכָרְתִּי. Say a-do-nai.' },
      { prompt: 'Where did his prayer come?', answer: 'Into the holy temple. אֶל הֵיכַל קָדְשֶׁךָ.' },
    ],
  }
}

function vainIdols(): CourseLesson {
  return {
    slug: 'vain-idols',
    title: 'Vain idols',
    aim: 'Hear the describing word for those who pay regard to vain idols.',
    practices: ['מְשַׁמְּרִים, those who pay regard', 'הַבְלֵי שָׁוְא, vain idols'],
    passage: { reference: 'Jonah 2:9', href: jonah2 },
    status: 'ready',
    notes: [
      {
        title: 'Hebrew 2:9',
        body: 'Hebrew Jonah 2:9 is English Jonah 2:8.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is Those who pay regard to vain idols forsake their hope of steadfast love.',
        lines: [
          { form: 'מְשַׁמְּרִים הַבְלֵי שָׁוְא', sound: 'me-sham-me-rim hav-ley shav', gloss: 'Those who pay regard to vain idols' },
        ],
      },
      {
        title: 'The words',
        body: 'The second clause is the forsaking.',
        lines: [
          { form: 'הַבְלֵי שָׁוְא', sound: 'hav-ley shav', gloss: 'vain idols' },
          { form: 'חַסְדָּם', sound: 'khas-dam', gloss: 'their steadfast love', href: '/lexicon/H2617' },
          { form: 'יַעֲזֹבוּ', sound: 'ya-a-zo-vu', gloss: 'they forsake' },
        ],
      },
      {
        title: 'A describing word for they',
        body: 'מְשַׁמְּרִים describes them: those who pay regard. It is a describing word in the plural, and it is the subject. They pay regard to vain idols, and they forsake their hope of steadfast love.',
        lines: [
          { form: 'מְשַׁמְּרִים', sound: 'me-sham-me-rim', gloss: 'those who pay regard' },
          { form: 'חַסְדָּם יַעֲזֹבוּ', sound: 'khas-dam ya-a-zo-vu', gloss: 'forsake their hope of steadfast love' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line of the idols once more.',
        lines: [
          { form: 'מְשַׁמְּרִים הַבְלֵי שָׁוְא', sound: 'me-sham-me-rim hav-ley shav', gloss: 'Those who pay regard to vain idols' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is הַבְלֵי שָׁוְא?', answer: 'Vain idols.' },
      { prompt: 'What kind of word is מְשַׁמְּרִים?', answer: 'A describing word for they: those who pay regard.' },
      { prompt: 'What do they forsake, in the English?', answer: 'Their hope of steadfast love. חַסְדָּם יַעֲזֹבוּ.' },
    ],
  }
}

function voiceOfThanksgiving(): CourseLesson {
  return {
    slug: 'voice-of-thanksgiving',
    title: 'With the voice of thanksgiving',
    aim: 'Hear the final he on אֶזְבְּחָה as I will.',
    practices: ['אֶזְבְּחָה, I will sacrifice', 'אֲשַׁלֵּמָה, I will pay'],
    passage: { reference: 'Jonah 2:10', href: jonah2 },
    status: 'ready',
    notes: [
      {
        title: 'Hebrew 2:10',
        body: 'Hebrew Jonah 2:10 is English Jonah 2:9.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is But I with the voice of thanksgiving will sacrifice to you.',
        lines: [
          { form: 'וַאֲנִי בְּקוֹל תּוֹדָה אֶזְבְּחָה', sound: 'va-a-ni be-kol to-da ez-be-kha', gloss: 'I with the voice of thanksgiving will sacrifice' },
        ],
      },
      {
        title: 'The words',
        body: 'What he has vowed he will pay. Salvation belongs to the LORD.',
        lines: [
          { form: 'תּוֹדָה', sound: 'to-da', gloss: 'thanksgiving' },
          { form: 'אֲשֶׁר נָדַרְתִּי', sound: 'a-sher na-dar-ti', gloss: 'what I have vowed' },
          { form: 'אֲשַׁלֵּמָה', sound: 'a-sha-le-ma', gloss: 'I will pay' },
          { form: 'יְשׁוּעָתָה', sound: 'ye-shu-a-ta', gloss: 'Salvation', href: '/lexicon/H3444' },
          { form: 'לַיהוָה', sound: 'la-do-nai', gloss: 'belongs to the LORD' },
        ],
      },
      {
        title: 'The he of I will',
        body: 'אֶזְבְּחָה is I will sacrifice. אֲשַׁלֵּמָה is I will pay. The he at the end is the resolve: I will. You met a he like this on let us cast. Here it is said in the first person.',
        lines: [
          { form: 'אֶזְבְּחָה', sound: 'ez-be-kha', gloss: 'I will sacrifice', note: 'The final he is I will.' },
          { form: 'אֲשַׁלֵּמָה', sound: 'a-sha-le-ma', gloss: 'I will pay' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the thanksgiving line once more.',
        lines: [
          { form: 'יְשׁוּעָתָה לַיהוָה', sound: 'ye-shu-a-ta la-do-nai', gloss: 'Salvation belongs to the LORD' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final he of אֶזְבְּחָה mean?', answer: 'I will. I will sacrifice.' },
      { prompt: 'What will he pay?', answer: 'What he has vowed. אֲשֶׁר נָדַרְתִּי אֲשַׁלֵּמָה.' },
      { prompt: 'What belongs to the LORD?', answer: 'Salvation. יְשׁוּעָתָה לַיהוָה. Say a-do-nai.' },
    ],
  }
}

function uponTheDryLand(): CourseLesson {
  return {
    slug: 'upon-the-dry-land',
    title: 'Upon the dry land',
    aim: 'Hear the fish vomit Jonah out, וַיָּקֵא.',
    practices: ['וַיֹּאמֶר יְהוָה לַדָּג, the LORD spoke to the fish', 'וַיָּקֵא, it vomited'],
    passage: { reference: 'Jonah 2:11', href: jonah2 },
    status: 'ready',
    notes: [
      {
        title: 'Hebrew 2:11',
        body: 'Hebrew Jonah 2:11 is English Jonah 2:10.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is And the LORD spoke to the fish, and it vomited Jonah out upon the dry land.',
        lines: [
          { form: 'וַיֹּאמֶר יְהוָה לַדָּג וַיָּקֵא אֶת יוֹנָה אֶל הַיַּבָּשָׁה', sound: 'va-yo-mer a-do-nai la-dag va-ya-ke et yo-na el ha-ya-ba-sha', gloss: 'the LORD spoke to the fish, and it vomited Jonah out upon the dry land' },
        ],
      },
      {
        title: 'The words',
        body: 'Dry land is the word from Genesis 1 and from the sailors who tried to row back.',
        lines: [
          { form: 'לַדָּג', sound: 'la-dag', gloss: 'to the fish' },
          { form: 'וַיָּקֵא', sound: 'va-ya-ke', gloss: 'and it vomited', href: '/lexicon/H6958' },
          { form: 'הַיַּבָּשָׁה', sound: 'ha-ya-ba-sha', gloss: 'the dry land', href: '/lexicon/H3004' },
        ],
      },
      {
        title: 'The fish is the one who vomits',
        body: 'The LORD spoke to the fish. וַיָּקֵא is and it vomited. The fish is the subject. Jonah comes out upon the dry land.',
        lines: [
          { form: 'וַיָּקֵא אֶת יוֹנָה', sound: 'va-ya-ke et yo-na', gloss: 'and it vomited Jonah' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the landing line once more.',
        lines: [
          { form: 'וַיָּקֵא אֶת יוֹנָה אֶל הַיַּבָּשָׁה', sound: 'va-ya-ke et yo-na el ha-ya-ba-sha', gloss: 'it vomited Jonah out upon the dry land' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַיָּקֵא mean?', answer: 'It vomited. The fish vomited Jonah out.' },
      { prompt: 'Who spoke to the fish?', answer: 'The LORD. וַיֹּאמֶר יְהוָה לַדָּג. Say a-do-nai.' },
      { prompt: 'Onto what?', answer: 'The dry land. אֶל הַיַּבָּשָׁה.' },
    ],
  }
}

function theSecondTime(): CourseLesson {
  return {
    slug: 'the-second-time',
    title: 'The second time',
    aim: 'Hear שֵׁנִית, a second time, and the message he is to call.',
    practices: ['שֵׁנִית, the second time', 'הַקְּרִיאָה, the message'],
    passage: { reference: 'Jonah 3:1–2', href: jonah3 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is Then the word of the LORD came to Jonah the second time.',
        lines: [
          { form: 'וַיְהִי דְבַר יְהוָה אֶל יוֹנָה שֵׁנִית', sound: 'va-ye-hi de-var a-do-nai el yo-na she-nit', gloss: 'the word of the LORD came to Jonah the second time' },
        ],
      },
      {
        title: 'The words',
        body: 'Arise, go to Nineveh, that great city, and call out the message that he tells him. The reader points the and of this call as וִּקְרָא. Say u-kra, and call out, as in chapter 1.',
        lines: [
          { form: 'שֵׁנִית', sound: 'she-nit', gloss: 'a second time' },
          { form: 'קוּם לֵךְ', sound: 'kum lekh', gloss: 'Arise, go' },
          { form: 'וִּקְרָא', sound: 'u-kra', gloss: 'and call out', note: 'The reader has both a shureq and a hireq on the vav. Say u-kra.' },
          { form: 'הַקְּרִיאָה', sound: 'ha-ke-ri-a', gloss: 'the message', href: '/lexicon/H7150' },
          { form: 'אָנֹכִי דֹּבֵר אֵלֶיךָ', sound: 'a-no-khi do-ver e-le-kha', gloss: 'that I tell you' },
        ],
      },
      {
        title: 'שֵׁנִית is a second time',
        body: 'שֵׁנִית means a second time. The word came once, and Jonah fled. It comes again. The message is הַקְּרִיאָה, the proclamation he is to call.',
        lines: [
          { form: 'שֵׁנִית', sound: 'she-nit', gloss: 'the second time' },
          { form: 'הַקְּרִיאָה', sound: 'ha-ke-ri-a', gloss: 'the message' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the second-time line once more.',
        lines: [
          { form: 'דְבַר יְהוָה אֶל יוֹנָה שֵׁנִית', sound: 'de-var a-do-nai el yo-na she-nit', gloss: 'the word of the LORD to Jonah the second time' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does שֵׁנִית mean?', answer: 'A second time. The word of the LORD came the second time.' },
      { prompt: 'What is הַקְּרִיאָה?', answer: 'The message. The proclamation he is to call.' },
      { prompt: 'How do you say the reader’s וִּקְרָא?', answer: 'u-kra. And call out.' },
    ],
  }
}

function accordingToTheWord(): CourseLesson {
  return {
    slug: 'according-to-the-word',
    title: 'According to the word of the LORD',
    aim: 'Hear כִּדְבַר as according to the word.',
    practices: ['כִּדְבַר יְהוָה, according to the word of the LORD', 'מַהֲלַךְ שְׁלֹשֶׁת יָמִים, three days’ journey'],
    passage: { reference: 'Jonah 3:3', href: jonah3 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is So Jonah arose and went to Nineveh, according to the word of the LORD.',
        lines: [
          { form: 'וַיָּקָם יוֹנָה וַיֵּלֶךְ אֶל נִינְוֶה כִּדְבַר יְהוָה', sound: 'va-ya-kom yo-na va-ye-lekh el ni-ne-ve ki-de-var a-do-nai', gloss: 'Jonah arose and went to Nineveh, according to the word of the LORD' },
        ],
      },
      {
        title: 'The words',
        body: 'Nineveh was an exceedingly great city, three days’ journey in breadth. The reader spells the city נִינְוֶה in the first clause and נִינְוֵה in the second.',
        lines: [
          { form: 'וַיֵּלֶךְ', sound: 'va-ye-lekh', gloss: 'and went' },
          { form: 'עִיר גְּדוֹלָה לֵאלֹהִים', sound: 'ir ge-do-la le-lo-heem', gloss: 'an exceedingly great city', note: 'The words are a great city to God. The English is exceedingly great.' },
          { form: 'מַהֲלַךְ שְׁלֹשֶׁת יָמִים', sound: 'ma-ha-lakh she-lo-shet ya-mim', gloss: 'three days’ journey' },
        ],
      },
      {
        title: 'כִּ is according to',
        body: 'כִּדְבַר is according to the word. The kaf at the front is as, or according to. The vowel on it is hireq: ki. He went according to the word of the LORD.',
        lines: [
          { form: 'כִּדְבַר יְהוָה', sound: 'ki-de-var a-do-nai', gloss: 'according to the word of the LORD' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the going line once more.',
        lines: [
          { form: 'כִּדְבַר יְהוָה', sound: 'ki-de-var a-do-nai', gloss: 'according to the word of the LORD' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the כְּ of כִּדְבַר mean?', answer: 'According to. According to the word of the LORD.' },
      { prompt: 'What is the English of עִיר גְּדוֹלָה לֵאלֹהִים?', answer: 'An exceedingly great city.' },
      { prompt: 'How broad was the journey?', answer: 'Three days. מַהֲלַךְ שְׁלֹשֶׁת יָמִים.' },
    ],
  }
}

function yetFortyDays(): CourseLesson {
  return {
    slug: 'yet-forty-days',
    title: 'Yet forty days',
    aim: 'Hear עוֹד as yet, and the city overthrown.',
    practices: ['עוֹד אַרְבָּעִים יוֹם, Yet forty days', 'נֶהְפָּכֶת, shall be overthrown'],
    passage: { reference: 'Jonah 3:4', href: jonah3 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the cry. The English is Yet forty days, and Nineveh shall be overthrown!',
        lines: [
          { form: 'עוֹד אַרְבָּעִים יוֹם וְנִינְוֵה נֶהְפָּכֶת', sound: 'od ar-ba-im yom ve-ni-ne-ve ne-he-pa-khet', gloss: 'Yet forty days, and Nineveh shall be overthrown' },
        ],
      },
      {
        title: 'The words',
        body: 'Jonah began to go into the city, going a day’s journey. Then he called out.',
        lines: [
          { form: 'וַיָּחֶל', sound: 'va-ya-khel', gloss: 'began' },
          { form: 'לָבוֹא בָעִיר', sound: 'la-vo va-ir', gloss: 'to go into the city' },
          { form: 'מַהֲלַךְ יוֹם אֶחָד', sound: 'ma-ha-lakh yom e-khad', gloss: 'a day’s journey' },
          { form: 'וַיִּקְרָא', sound: 'va-yik-ra', gloss: 'and he called out' },
        ],
      },
      {
        title: 'עוֹד is yet',
        body: 'עוֹד means yet, still. Forty days are still to come, and then the overthrow. נֶהְפָּכֶת agrees with the city: she shall be overthrown. Nineveh is feminine.',
        lines: [
          { form: 'עוֹד', sound: 'od', gloss: 'yet' },
          { form: 'נֶהְפָּכֶת', sound: 'ne-he-pa-khet', gloss: 'shall be overthrown', href: '/lexicon/H2015' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the cry once more.',
        lines: [
          { form: 'עוֹד אַרְבָּעִים יוֹם', sound: 'od ar-ba-im yom', gloss: 'Yet forty days' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does עוֹד mean?', answer: 'Yet. Yet forty days.' },
      { prompt: 'What will happen to Nineveh?', answer: 'She shall be overthrown. נֶהְפָּכֶת.' },
      { prompt: 'How far had he gone when he called?', answer: 'A day’s journey. מַהֲלַךְ יוֹם אֶחָד.' },
    ],
  }
}

function thePeopleBelieved(): CourseLesson {
  return {
    slug: 'the-people-believed',
    title: 'The people believed God',
    aim: 'Hear וַיַּאֲמִינוּ, they believed.',
    practices: ['וַיַּאֲמִינוּ, believed', 'מִגְּדוֹלָם וְעַד קְטַנָּם, from the greatest to the least'],
    passage: { reference: 'Jonah 3:5', href: jonah3 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is And the people of Nineveh believed God.',
        lines: [
          { form: 'וַיַּאֲמִינוּ אַנְשֵׁי נִינְוֵה בֵּאלֹהִים', sound: 'va-ya-a-mi-nu an-shey ni-ne-ve be-lo-heem', gloss: 'the people of Nineveh believed God' },
        ],
      },
      {
        title: 'The words',
        body: 'They called for a fast and put on sackcloth, from the greatest of them to the least of them.',
        lines: [
          { form: 'צוֹם', sound: 'tsom', gloss: 'a fast' },
          { form: 'שַׂקִּים', sound: 'sak-kim', gloss: 'sackcloth', note: 'Sin, so s.' },
          { form: 'מִגְּדוֹלָם', sound: 'mi-ge-do-lam', gloss: 'from the greatest of them' },
          { form: 'וְעַד קְטַנָּם', sound: 've-ad ke-tan-nam', gloss: 'to the least of them' },
        ],
      },
      {
        title: 'They believed',
        body: 'וַיַּאֲמִינוּ means they believed. בֵּאלֹהִים is in God. The English is believed God. The story-vav carries the narrative: and they believed.',
        lines: [
          { form: 'וַיַּאֲמִינוּ', sound: 'va-ya-a-mi-nu', gloss: 'and they believed' },
          { form: 'בֵּאלֹהִים', sound: 'be-lo-heem', gloss: 'God' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the believing line once more.',
        lines: [
          { form: 'וַיַּאֲמִינוּ אַנְשֵׁי נִינְוֵה בֵּאלֹהִים', sound: 'va-ya-a-mi-nu an-shey ni-ne-ve be-lo-heem', gloss: 'the people of Nineveh believed God' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַיַּאֲמִינוּ mean?', answer: 'They believed.' },
      { prompt: 'Whom did they believe?', answer: 'God. בֵּאלֹהִים.' },
      { prompt: 'From whom to whom did the sackcloth reach?', answer: 'From the greatest of them to the least of them. מִגְּדוֹלָם וְעַד קְטַנָּם.' },
    ],
  }
}

function theKingArose(): CourseLesson {
  return {
    slug: 'the-king-arose',
    title: 'The king arose',
    aim: 'Hear the ending וֹ as his.',
    practices: ['מִכִּסְאוֹ, from his throne', 'אַדַּרְתּוֹ, his robe'],
    passage: { reference: 'Jonah 3:6', href: jonah3 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is The word reached the king of Nineveh, and he arose from his throne.',
        lines: [
          { form: 'וַיִּגַּע הַדָּבָר אֶל מֶלֶך נִינְוֵה וַיָּקָם מִכִּסְאוֹ', sound: 'va-yi-ga ha-da-var el me-lekh ni-ne-ve va-ya-kom mi-kis-o', gloss: 'The word reached the king of Nineveh, and he arose from his throne' },
        ],
      },
      {
        title: 'The words',
        body: 'He removed his robe, covered himself with sackcloth, and sat in ashes.',
        lines: [
          { form: 'וַיַּעֲבֵר', sound: 'va-ya-a-ver', gloss: 'removed' },
          { form: 'אַדַּרְתּוֹ', sound: 'a-dar-to', gloss: 'his robe' },
          { form: 'וַיְכַס שַׂק', sound: 'va-ye-khas sak', gloss: 'covered himself with sackcloth' },
          { form: 'וַיֵּשֶׁב עַל הָאֵפֶר', sound: 'va-ye-shev al ha-e-fer', gloss: 'and sat in ashes' },
        ],
      },
      {
        title: 'וֹ is his',
        body: 'כִּסְאוֹ is his throne. אַדַּרְתּוֹ is his robe. The וֹ at the end is his. You have heard הוּ as him. This וֹ is his.',
        lines: [
          { form: 'מִכִּסְאוֹ', sound: 'mi-kis-o', gloss: 'from his throne', note: 'וֹ is his.' },
          { form: 'אַדַּרְתּוֹ', sound: 'a-dar-to', gloss: 'his robe' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the throne line once more.',
        lines: [
          { form: 'וַיָּקָם מִכִּסְאוֹ', sound: 'va-ya-kom mi-kis-o', gloss: 'he arose from his throne' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וֹ mean on כִּסְאוֹ?', answer: 'His. His throne.' },
      { prompt: 'What did he do with his robe?', answer: 'He removed it. וַיַּעֲבֵר אַדַּרְתּוֹ.' },
      { prompt: 'Where did he sit?', answer: 'In ashes. עַל הָאֵפֶר.' },
    ],
  }
}

function letThemNotTaste(): CourseLesson {
  return {
    slug: 'let-them-not-taste',
    title: 'Let them not taste',
    aim: 'Hear אַל in the king’s decree.',
    practices: ['אַל יִטְעֲמוּ, Let them not taste', 'בְּחָזְקָה, mightily'],
    passage: { reference: 'Jonah 3:7–8', href: jonah3 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the decree. The English is Let neither man nor beast, herd nor flock, taste anything.',
        lines: [
          { form: 'הָאָדָם וְהַבְּהֵמָה הַבָּקָר וְהַצֹּאן אַל יִטְעֲמוּ מְאוּמָה', sound: 'ha-a-dam ve-ha-be-he-ma ha-ba-kar ve-ha-tson al yit-a-mu me-u-ma', gloss: 'Let neither man nor beast, herd nor flock, taste anything' },
        ],
      },
      {
        title: 'The words',
        body: 'By the decree of the king and his nobles. They are not to feed or drink water. They are to call out mightily and turn from the evil way and from the violence in their hands.',
        lines: [
          { form: 'מִטַּעַם הַמֶּלֶךְ וּגְדֹלָיו', sound: 'mi-ta-am ha-me-lekh u-ge-do-lav', gloss: 'By the decree of the king and his nobles' },
          { form: 'אַל יִרְעוּ', sound: 'al yir-u', gloss: 'Let them not feed' },
          { form: 'וּמַיִם אַל יִשְׁתּוּ', sound: 'u-ma-yim al yish-tu', gloss: 'or drink water' },
          { form: 'בְּחָזְקָה', sound: 'be-kha-ze-ka', gloss: 'mightily' },
          { form: 'הֶחָמָס', sound: 'he-kha-mas', gloss: 'the violence' },
          { form: 'בְּכַפֵּיהֶם', sound: 'be-khap-pe-hem', gloss: 'in their hands' },
        ],
      },
      {
        title: 'אַל in a decree',
        body: 'You heard אַל in the sailors’ prayer: let us not perish. Here the king decrees with the same word. אַל יִטְעֲמוּ is Let them not taste. אַל יִרְעוּ is Let them not feed. אַל יִשְׁתּוּ is let them not drink.',
        lines: [
          { form: 'אַל יִטְעֲמוּ', sound: 'al yit-a-mu', gloss: 'Let them not taste', href: '/lexicon/H408' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the tasting line once more.',
        lines: [
          { form: 'אַל יִטְעֲמוּ מְאוּמָה', sound: 'al yit-a-mu me-u-ma', gloss: 'Let them not taste anything' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אַל יִטְעֲמוּ mean?', answer: 'Let them not taste. A decree.' },
      { prompt: 'How are they to call out to God?', answer: 'Mightily. בְּחָזְקָה.' },
      { prompt: 'From what are they to turn, besides the evil way?', answer: 'From the violence that is in their hands. הֶחָמָס אֲשֶׁר בְּכַפֵּיהֶם.' },
    ],
  }
}

function godRelented(): CourseLesson {
  return {
    slug: 'god-relented',
    title: 'God relented',
    aim: 'Hear וַיִּנָּחֶם, he relented, and Who knows.',
    practices: ['מִי יוֹדֵעַ, Who knows', 'וַיִּנָּחֶם, relented'],
    passage: { reference: 'Jonah 3:9–10', href: jonah3 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the hope. The English is Who knows? God may turn and relent.',
        lines: [
          { form: 'מִי יוֹדֵעַ יָשׁוּב וְנִחַם הָאֱלֹהִים', sound: 'mi yo-de-a ya-shuv ve-ni-kham ha-e-lo-heem', gloss: 'Who knows? God may turn and relent' },
        ],
      },
      {
        title: 'The words',
        body: 'God saw what they did. They turned from their evil way. He relented of the disaster, and he did not do it.',
        lines: [
          { form: 'מֵחֲרוֹן אַפּוֹ', sound: 'me-kha-ron ap-po', gloss: 'from his fierce anger' },
          { form: 'וְלֹא נֹאבֵד', sound: 've-lo no-ved', gloss: 'so that we may not perish' },
          { form: 'וַיַּרְא הָאֱלֹהִים', sound: 'va-yar ha-e-lo-heem', gloss: 'When God saw' },
          { form: 'כִּי שָׁבוּ', sound: 'ki sha-vu', gloss: 'how they turned' },
          { form: 'וְלֹא עָשָׂה', sound: 've-lo a-sa', gloss: 'and he did not do it' },
        ],
      },
      {
        title: 'He relented',
        body: 'וְנִחַם in the king’s hope is and relent. וַיִּנָּחֶם in the story is and he relented. The English of verse 10 is God relented of the disaster that he had said he would do to them, and he did not do it.',
        lines: [
          { form: 'וְנִחַם', sound: 've-ni-kham', gloss: 'and relent' },
          { form: 'וַיִּנָּחֶם', sound: 'va-yin-na-khem', gloss: 'and he relented', href: '/lexicon/H5162' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say Who knows once more.',
        lines: [
          { form: 'מִי יוֹדֵעַ', sound: 'mi yo-de-a', gloss: 'Who knows' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does מִי יוֹדֵעַ mean?', answer: 'Who knows?' },
      { prompt: 'What did God do when he saw that they turned?', answer: 'He relented, and he did not do it. וַיִּנָּחֶם … וְלֹא עָשָׂה.' },
      { prompt: 'What is מֵחֲרוֹן אַפּוֹ?', answer: 'His fierce anger. Turn from his fierce anger.' },
    ],
  }
}

function itDispleasedJonah(): CourseLesson {
  return {
    slug: 'it-displeased-jonah',
    title: 'It displeased Jonah',
    aim: 'Hear וַיֵּרַע as it displeased, and וַיִּחַר as he was angry.',
    practices: ['וַיֵּרַע, it displeased', 'וַיִּחַר, he was angry'],
    passage: { reference: 'Jonah 4:1', href: jonah4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is But it displeased Jonah exceedingly, and he was angry.',
        lines: [
          { form: 'וַיֵּרַע אֶל יוֹנָה רָעָה גְדוֹלָה וַיִּחַר', sound: 'va-ye-ra el yo-na ra-a ge-do-la va-yi-khar', gloss: 'it displeased Jonah exceedingly, and he was angry' },
        ],
      },
      {
        title: 'The words',
        body: 'The reader line is these six words. רָעָה גְדוֹלָה is a great evil, and the English of the whole is exceedingly.',
        lines: [
          { form: 'וַיֵּרַע', sound: 'va-ye-ra', gloss: 'it displeased' },
          { form: 'אֶל יוֹנָה', sound: 'el yo-na', gloss: 'Jonah' },
          { form: 'רָעָה גְדוֹלָה', sound: 'ra-a ge-do-la', gloss: 'exceedingly' },
          { form: 'וַיִּחַר', sound: 'va-yi-khar', gloss: 'and he was angry' },
        ],
      },
      {
        title: 'It was evil to Jonah',
        body: 'וַיֵּרַע אֶל יוֹנָה is it was evil to Jonah. The English is it displeased Jonah. וַיִּחַר is and he was angry. The same anger returns when the LORD asks whether he does well to be angry.',
        lines: [
          { form: 'וַיֵּרַע אֶל יוֹנָה', sound: 'va-ye-ra el yo-na', gloss: 'it displeased Jonah' },
          { form: 'וַיִּחַר', sound: 'va-yi-khar', gloss: 'and he was angry' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the displeasure line once more.',
        lines: [
          { form: 'וַיֵּרַע אֶל יוֹנָה רָעָה גְדוֹלָה', sound: 'va-ye-ra el yo-na ra-a ge-do-la', gloss: 'it displeased Jonah exceedingly' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the English of וַיֵּרַע אֶל יוֹנָה?', answer: 'It displeased Jonah.' },
      { prompt: 'What does וַיִּחַר mean?', answer: 'He was angry.' },
      { prompt: 'What is רָעָה גְדוֹלָה in the English of this verse?', answer: 'Exceedingly.' },
    ],
  }
}

function graciousAndMerciful(): CourseLesson {
  return {
    slug: 'gracious-and-merciful',
    title: 'Gracious and merciful',
    aim: 'Hear הֲלוֹא as the question Is not.',
    practices: ['הֲלוֹא, is not', 'חַנּוּן וְרַחוּם, gracious and merciful'],
    passage: { reference: 'Jonah 4:2', href: jonah4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the question. The English is O LORD, is not this what I said when I was yet in my country?',
        lines: [
          { form: 'אָנָּה יְהוָה הֲלוֹא זֶה דְבָרִי', sound: 'a-na a-do-nai ha-lo ze de-va-ri', gloss: 'O LORD, is not this what I said' },
        ],
      },
      {
        title: 'The words',
        body: 'That is why he made haste to flee to Tarshish. He knew who the LORD is.',
        lines: [
          { form: 'עַל כֵּן קִדַּמְתִּי לִבְרֹחַ', sound: 'al ken ki-dam-ti liv-ro-akh', gloss: 'That is why I made haste to flee' },
          { form: 'חַנּוּן וְרַחוּם', sound: 'kha-nun ve-ra-khum', gloss: 'gracious and merciful', href: '/lexicon/H2587' },
          { form: 'אֶרֶךְ אַפַּיִם', sound: 'e-rekh ap-pa-yim', gloss: 'slow to anger' },
          { form: 'וְרַב חֶסֶד', sound: 've-rav khe-sed', gloss: 'and abounding in steadfast love', href: '/lexicon/H2617' },
          { form: 'וְנִחָם עַל הָרָעָה', sound: 've-ni-kham al ha-ra-a', gloss: 'and relenting from disaster' },
        ],
      },
      {
        title: 'הֲלוֹא asks Is not',
        body: 'הֲלוֹא is is not. The he at the front is the question. Is not this what I said? He says it because he knew the LORD is gracious and merciful, slow to anger and abounding in steadfast love.',
        lines: [
          { form: 'הֲלוֹא', sound: 'ha-lo', gloss: 'is not', note: 'The he asks the question.' },
          { form: 'זֶה דְבָרִי', sound: 'ze de-va-ri', gloss: 'this what I said', note: 'This my word.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the names of the LORD once more. a-do-nai.',
        lines: [
          { form: 'חַנּוּן וְרַחוּם אֶרֶךְ אַפַּיִם וְרַב חֶסֶד', sound: 'kha-nun ve-ra-khum e-rekh ap-pa-yim ve-rav khe-sed', gloss: 'gracious and merciful, slow to anger and abounding in steadfast love' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הֲלוֹא ask?', answer: 'Is not. Is not this what I said?' },
      { prompt: 'Why had he fled to Tarshish, in his own words?', answer: 'Because he knew the LORD is gracious and merciful, slow to anger and abounding in steadfast love, and relenting from disaster.' },
      { prompt: 'What is אֶרֶךְ אַפַּיִם?', answer: 'Slow to anger.' },
    ],
  }
}

function betterToDie(): CourseLesson {
  return {
    slug: 'better-to-die',
    title: 'Better for me to die',
    aim: 'Hear מִ as than, in better to die than to live.',
    practices: ['קַח נָא אֶת נַפְשִׁי, please take my life', 'טוֹב … מִ, better … than'],
    passage: { reference: 'Jonah 4:3', href: jonah4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the plea. The English is Therefore now, O LORD, please take my life from me.',
        lines: [
          { form: 'וְעַתָּה יְהוָה קַח נָא אֶת נַפְשִׁי מִמֶּנִּי', sound: 've-a-ta a-do-nai kakh na et naf-shi mi-men-ni', gloss: 'now, O LORD, please take my life from me' },
        ],
      },
      {
        title: 'The words',
        body: 'The reason is the comparison.',
        lines: [
          { form: 'קַח', sound: 'kakh', gloss: 'take' },
          { form: 'נָא', sound: 'na', gloss: 'please' },
          { form: 'נַפְשִׁי', sound: 'naf-shi', gloss: 'my life' },
          { form: 'מוֹתִי', sound: 'mo-ti', gloss: 'for me to die', note: 'My death.' },
          { form: 'מֵחַיָּי', sound: 'me-khay-yai', gloss: 'than to live' },
        ],
      },
      {
        title: 'מִ is than',
        body: 'טוֹב is better, good. מֵחַיָּי is than my life. The מִ, written מֵ before the guttural, is than. The English is it is better for me to die than to live.',
        lines: [
          { form: 'טוֹב מוֹתִי מֵחַיָּי', sound: 'tov mo-ti me-khay-yai', gloss: 'it is better for me to die than to live' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the comparison once more.',
        lines: [
          { form: 'טוֹב מוֹתִי מֵחַיָּי', sound: 'tov mo-ti me-khay-yai', gloss: 'it is better for me to die than to live' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the מִ of מֵחַיָּי mean?', answer: 'Than. Better to die than to live.' },
      { prompt: 'What does he ask the LORD to take?', answer: 'His life. נַפְשִׁי.' },
      { prompt: 'What does נָא add?', answer: 'Please. Please take my life.' },
    ],
  }
}

function doYouDoWell(): CourseLesson {
  return {
    slug: 'do-you-do-well',
    title: 'Do you do well to be angry?',
    aim: 'Hear הַהֵיטֵב as the question Do you do well.',
    practices: ['הַהֵיטֵב, Do you do well', 'חָרָה, to be angry'],
    passage: { reference: 'Jonah 4:4', href: jonah4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the question. The English is Do you do well to be angry?',
        lines: [
          { form: 'הַהֵיטֵב חָרָה', sound: 'ha-he-tev kha-ra', gloss: 'Do you do well to be angry' },
        ],
      },
      {
        title: 'The words',
        body: 'The LORD says it. The reader line is וַיֹּאמֶר יְהוָה הַהֵיטֵב חָרָה.',
        lines: [
          { form: 'וַיֹּאמֶר יְהוָה', sound: 'va-yo-mer a-do-nai', gloss: 'And the LORD said' },
          { form: 'הַהֵיטֵב', sound: 'ha-he-tev', gloss: 'Do you do well' },
          { form: 'חָרָה', sound: 'kha-ra', gloss: 'to be angry', note: 'The verb of וַיִּחַר, he was angry.' },
        ],
      },
      {
        title: 'The he asks the question',
        body: 'הַהֵיטֵב begins with הַ. That he makes it a question: Do you do well. חָרָה is to be angry. Together the English is Do you do well to be angry?',
        lines: [
          { form: 'הַהֵיטֵב חָרָה', sound: 'ha-he-tev kha-ra', gloss: 'Do you do well to be angry' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the question once more.',
        lines: [
          { form: 'הַהֵיטֵב חָרָה', sound: 'ha-he-tev kha-ra', gloss: 'Do you do well to be angry' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הַהֵיטֵב ask?', answer: 'Do you do well.' },
      { prompt: 'What is חָרָה?', answer: 'To be angry. Do you do well to be angry?' },
      { prompt: 'Who asks?', answer: 'The LORD. וַיֹּאמֶר יְהוָה. Say a-do-nai.' },
    ],
  }
}

function aBooth(): CourseLesson {
  return {
    slug: 'a-booth',
    title: 'A booth',
    aim: 'Hear סֻכָּה, a booth, and מִקֶּדֶם, to the east.',
    practices: ['סֻכָּה, a booth', 'מִקֶּדֶם לָעִיר, to the east of the city'],
    passage: { reference: 'Jonah 4:5', href: jonah4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is Jonah went out of the city and sat to the east of the city and made a booth for himself there.',
        lines: [
          { form: 'וַיֵּצֵא יוֹנָה מִן הָעִיר וַיֵּשֶׁב מִקֶּדֶם לָעִיר', sound: 'va-ye-tse yo-na min ha-ir va-ye-shev mi-ke-dem la-ir', gloss: 'Jonah went out of the city and sat to the east of the city' },
        ],
      },
      {
        title: 'The words',
        body: 'He sat under it in the shade, till he should see what would become of the city.',
        lines: [
          { form: 'וַיַּעַשׂ לוֹ שָׁם סֻכָּה', sound: 'va-ya-as lo sham su-ka', gloss: 'and made a booth there' },
          { form: 'תַּחְתֶּיהָ', sound: 'takh-te-ha', gloss: 'under it' },
          { form: 'בַּצֵּל', sound: 'ba-tsel', gloss: 'in the shade' },
          { form: 'מַה יִּהְיֶה בָּעִיר', sound: 'ma yih-ye ba-ir', gloss: 'what would become of the city' },
        ],
      },
      {
        title: 'סֻכָּה is a booth',
        body: 'סֻכָּה is a booth. He makes it there, to the east, and sits under it in the shade. מִקֶּדֶם לָעִיר is to the east of the city.',
        lines: [
          { form: 'סֻכָּה', sound: 'su-ka', gloss: 'a booth' },
          { form: 'מִקֶּדֶם', sound: 'mi-ke-dem', gloss: 'to the east' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the booth line once more.',
        lines: [
          { form: 'וַיַּעַשׂ לוֹ שָׁם סֻכָּה', sound: 'va-ya-as lo sham su-ka', gloss: 'and made a booth there' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is סֻכָּה?', answer: 'A booth.' },
      { prompt: 'Where did he sit, relative to the city?', answer: 'To the east of the city. מִקֶּדֶם לָעִיר.' },
      { prompt: 'What was he waiting to see?', answer: 'What would become of the city. מַה יִּהְיֶה בָּעִיר.' },
    ],
  }
}

function aPlant(): CourseLesson {
  return {
    slug: 'a-plant',
    title: 'A plant',
    aim: 'Hear קִיקָיוֹן, a plant, and Jonah glad.',
    practices: ['קִיקָיוֹן, a plant', 'וַיִּשְׂמַח, was glad'],
    passage: { reference: 'Jonah 4:6', href: jonah4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is Now the LORD God appointed a plant and made it come up over Jonah.',
        lines: [
          { form: 'וַיְמַן יְהוָה אֱלֹהִים קִיקָיוֹן', sound: 'va-ye-man a-do-nai e-lo-heem ki-ka-yon', gloss: 'the LORD God appointed a plant' },
        ],
      },
      {
        title: 'The words',
        body: 'It was a shade over his head, to save him from his discomfort. Jonah was exceedingly glad because of the plant. With the article the reader points הַקִּיקָיוֹן.',
        lines: [
          { form: 'קִיקָיוֹן', sound: 'ki-ka-yon', gloss: 'a plant', href: '/lexicon/H7021' },
          { form: 'צֵל עַל רֹאשׁוֹ', sound: 'tsel al ro-sho', gloss: 'a shade over his head' },
          { form: 'לְהַצִּיל לוֹ מֵרָעָתוֹ', sound: 'le-ha-tsil lo me-ra-a-to', gloss: 'to save him from his discomfort' },
          { form: 'וַיִּשְׂמַח', sound: 'va-yis-makh', gloss: 'was glad', note: 'Sin, so s.' },
          { form: 'שִׂמְחָה גְדוֹלָה', sound: 'sim-kha ge-do-la', gloss: 'exceedingly glad' },
        ],
      },
      {
        title: 'Glad, and gladness',
        body: 'וַיִּשְׂמַח is he was glad. שִׂמְחָה is gladness. The same letters. The dot on the left of the shin is sin, so s. The English is Jonah was exceedingly glad because of the plant.',
        lines: [
          { form: 'וַיִּשְׂמַח יוֹנָה', sound: 'va-yis-makh yo-na', gloss: 'Jonah was glad' },
          { form: 'שִׂמְחָה גְדוֹלָה', sound: 'sim-kha ge-do-la', gloss: 'exceedingly', note: 'A great gladness.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the plant line once more.',
        lines: [
          { form: 'וַיְמַן יְהוָה אֱלֹהִים קִיקָיוֹן', sound: 'va-ye-man a-do-nai e-lo-heem ki-ka-yon', gloss: 'the LORD God appointed a plant' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is קִיקָיוֹן?', answer: 'A plant. The LORD God appointed it.' },
      { prompt: 'What did Jonah feel, and what is the noun?', answer: 'He was glad. וַיִּשְׂמַח. The noun is שִׂמְחָה, gladness. Sin, so s.' },
      { prompt: 'Why was the plant appointed?', answer: 'To be a shade over his head, to save him from his discomfort.' },
    ],
  }
}

function aWorm(): CourseLesson {
  return {
    slug: 'a-worm',
    title: 'A worm',
    aim: 'Hear the worm attack the plant, and the plant wither.',
    practices: ['תּוֹלַעַת, a worm', 'וַיִּיבָשׁ, it withered'],
    passage: { reference: 'Jonah 4:7', href: jonah4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is God appointed a worm that attacked the plant, so that it withered.',
        lines: [
          { form: 'וַיְמַן הָאֱלֹהִים תּוֹלַעַת בַּעֲלוֹת הַשַּׁחַר לַמָּחֳרָת וַתַּךְ אֶת הַקִּיקָיוֹן וַיִּיבָשׁ', sound: 'va-ye-man ha-e-lo-heem to-la-at ba-a-lot ha-sha-khar la-mo-kho-rat va-takh et ha-ki-ka-yon va-yi-vash', gloss: 'God appointed a worm when dawn came up the next day, and it attacked the plant, so that it withered' },
        ],
      },
      {
        title: 'The words',
        body: 'It happened when dawn came up the next day.',
        lines: [
          { form: 'תּוֹלַעַת', sound: 'to-la-at', gloss: 'a worm' },
          { form: 'בַּעֲלוֹת הַשַּׁחַר', sound: 'ba-a-lot ha-sha-khar', gloss: 'when dawn came up' },
          { form: 'לַמָּחֳרָת', sound: 'la-mo-kho-rat', gloss: 'the next day' },
          { form: 'וַתַּךְ', sound: 'va-takh', gloss: 'attacked', note: 'She attacked. The worm.' },
          { form: 'וַיִּיבָשׁ', sound: 'va-yi-vash', gloss: 'it withered' },
        ],
      },
      {
        title: 'It withered',
        body: 'וַתַּךְ is attacked. The tav matches the worm, תּוֹלַעַת, which is feminine. וַיִּיבָשׁ is and it withered. The plant dries up.',
        lines: [
          { form: 'וַתַּךְ אֶת הַקִּיקָיוֹן', sound: 'va-takh et ha-ki-ka-yon', gloss: 'attacked the plant' },
          { form: 'וַיִּיבָשׁ', sound: 'va-yi-vash', gloss: 'and it withered' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the withering line once more.',
        lines: [
          { form: 'וַיִּיבָשׁ', sound: 'va-yi-vash', gloss: 'it withered' },
        ],
      },
    ],
    checks: [
      { prompt: 'What did God appoint this time?', answer: 'A worm. תּוֹלַעַת.' },
      { prompt: 'What did the worm do?', answer: 'It attacked the plant. וַתַּךְ אֶת הַקִּיקָיוֹן.' },
      { prompt: 'What did the plant do?', answer: 'It withered. וַיִּיבָשׁ.' },
    ],
  }
}

function anEastWind(): CourseLesson {
  return {
    slug: 'an-east-wind',
    title: 'A scorching east wind',
    aim: 'Hear רוּחַ קָדִים as an east wind, and Jonah faint.',
    practices: ['רוּחַ קָדִים, an east wind', 'וַיִּתְעַלָּף, he was faint'],
    passage: { reference: 'Jonah 4:8', href: jonah4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is God appointed a scorching east wind.',
        lines: [
          { form: 'וַיְמַן אֱלֹהִים רוּחַ קָדִים חֲרִישִׁית', sound: 'va-ye-man e-lo-heem ru-akh ka-dim kha-ri-shit', gloss: 'God appointed a scorching east wind' },
        ],
      },
      {
        title: 'The words',
        body: 'The sun beat down on Jonah’s head so that he was faint. He asked that he might die.',
        lines: [
          { form: 'כִּזְרֹחַ הַשֶּׁמֶשׁ', sound: 'kiz-ro-akh ha-she-mesh', gloss: 'When the sun rose' },
          { form: 'רוּחַ קָדִים', sound: 'ru-akh ka-dim', gloss: 'an east wind', note: 'Wind, as in the storm. קָדִים is east.' },
          { form: 'חֲרִישִׁית', sound: 'kha-ri-shit', gloss: 'scorching' },
          { form: 'וַתַּךְ הַשֶּׁמֶשׁ', sound: 'va-takh ha-she-mesh', gloss: 'the sun beat down' },
          { form: 'וַיִּתְעַלָּף', sound: 'va-yit-a-laf', gloss: 'he was faint' },
          { form: 'לָמוּת', sound: 'la-mut', gloss: 'that he might die' },
        ],
      },
      {
        title: 'קָדִים is east',
        body: 'רוּחַ is wind, the word of the storm in chapter 1. קָדִים is east. חֲרִישִׁית is scorching. A scorching east wind. Then he says again that it is better for him to die than to live.',
        lines: [
          { form: 'רוּחַ קָדִים חֲרִישִׁית', sound: 'ru-akh ka-dim kha-ri-shit', gloss: 'a scorching east wind' },
          { form: 'טוֹב מוֹתִי מֵחַיָּי', sound: 'tov mo-ti me-khay-yai', gloss: 'It is better for me to die than to live' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the wind line once more.',
        lines: [
          { form: 'רוּחַ קָדִים חֲרִישִׁית', sound: 'ru-akh ka-dim kha-ri-shit', gloss: 'a scorching east wind' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is רוּחַ קָדִים?', answer: 'An east wind.' },
      { prompt: 'What does חֲרִישִׁית add?', answer: 'Scorching. A scorching east wind.' },
      { prompt: 'What happened to Jonah?', answer: 'He was faint, and he asked that he might die. וַיִּתְעַלָּף.' },
    ],
  }
}

function angryEnoughToDie(): CourseLesson {
  return {
    slug: 'angry-enough-to-die',
    title: 'Angry enough to die',
    aim: 'Hear the question הַהֵיטֵב and the answer הֵיטֵב.',
    practices: ['הַהֵיטֵב, Do you do well', 'הֵיטֵב, I do well'],
    passage: { reference: 'Jonah 4:9', href: jonah4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the question. The English is Do you do well to be angry for the plant?',
        lines: [
          { form: 'הַהֵיטֵב חָרָה לְךָ עַל הַקִּיקָיוֹן', sound: 'ha-he-tev kha-ra le-kha al ha-ki-ka-yon', gloss: 'Do you do well to be angry for the plant' },
        ],
      },
      {
        title: 'The words',
        body: 'Jonah answers without the question he.',
        lines: [
          { form: 'הֵיטֵב חָרָה', sound: 'he-tev kha-ra', gloss: 'I do well to be angry' },
          { form: 'עַד מָוֶת', sound: 'ad ma-vet', gloss: 'angry enough to die', note: 'As far as death.' },
        ],
      },
      {
        title: 'The question, then the answer',
        body: 'הַהֵיטֵב asks. The he is the question. הֵיטֵב answers. The he is gone. Yes, I do well to be angry, angry enough to die. The English of עַד מָוֶת is angry enough to die.',
        lines: [
          { form: 'הַהֵיטֵב', sound: 'ha-he-tev', gloss: 'Do you do well', note: 'A question.' },
          { form: 'הֵיטֵב', sound: 'he-tev', gloss: 'I do well', note: 'His answer.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say his answer once more.',
        lines: [
          { form: 'הֵיטֵב חָרָה לִי עַד מָוֶת', sound: 'he-tev kha-ra li ad ma-vet', gloss: 'I do well to be angry, angry enough to die' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between הַהֵיטֵב and הֵיטֵב here?', answer: 'הַהֵיטֵב asks, Do you do well. הֵיטֵב answers, I do well.' },
      { prompt: 'For what is the anger this time?', answer: 'For the plant. עַל הַקִּיקָיוֹן.' },
      { prompt: 'What is the English of עַד מָוֶת?', answer: 'Angry enough to die.' },
    ],
  }
}

function youPity(): CourseLesson {
  return {
    slug: 'you-pity',
    title: 'You pity the plant',
    aim: 'Hear חַסְתָּ, you pity, and אָחוּס, I pity.',
    practices: ['חַסְתָּ, you pity', 'לֹא אָחוּס, should not I pity'],
    passage: { reference: 'Jonah 4:10–11', href: jonah4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is You pity the plant, for which you did not labor.',
        lines: [
          { form: 'אַתָּה חַסְתָּ עַל הַקִּיקָיוֹן', sound: 'at-ta khas-ta al ha-ki-ka-yon', gloss: 'You pity the plant' },
        ],
      },
      {
        title: 'The words',
        body: 'He did not make it grow. It came into being in a night and perished in a night. Nineveh has more than 120,000 persons who do not know their right hand from their left, and also much cattle.',
        lines: [
          { form: 'לֹא עָמַלְתָּ', sound: 'lo a-mal-ta', gloss: 'you did not labor' },
          { form: 'וְלֹא גִדַּלְתּוֹ', sound: 've-lo gi-dal-to', gloss: 'nor did you make it grow' },
          { form: 'שֶׁבִּן לַיְלָה', sound: 'she-bin lay-la', gloss: 'in a night' },
          { form: 'מִשְׁתֵּים עֶשְׂרֵה רִבּוֹ', sound: 'mish-te-yim es-re ri-bo', gloss: 'more than 120,000', note: 'Twelve ten-thousands. Sin in עֶשְׂרֵה, so s.' },
          { form: 'יְמִינוֹ', sound: 'ye-mi-no', gloss: 'his right hand' },
          { form: 'לִשְׂמֹאלוֹ', sound: 'lis-mo-lo', gloss: 'from his left', note: 'Sin, so s.' },
          { form: 'וּבְהֵמָה רַבָּה', sound: 'u-ve-he-ma ra-ba', gloss: 'and also much cattle' },
        ],
      },
      {
        title: 'You pity, and I',
        body: 'אַתָּה חַסְתָּ is you pity. The ending תָּ is you. וַאֲנִי לֹא אָחוּס is And I, should not I pity. The English reads the line as a question: And should not I pity Nineveh, that great city?',
        lines: [
          { form: 'אַתָּה חַסְתָּ', sound: 'at-ta khas-ta', gloss: 'You pity' },
          { form: 'וַאֲנִי לֹא אָחוּס', sound: 'va-a-ni lo a-khus', gloss: 'And should not I pity' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the pity line once more.',
        lines: [
          { form: 'וַאֲנִי לֹא אָחוּס עַל נִינְוֵה הָעִיר הַגְּדוֹלָה', sound: 'va-a-ni lo a-khus al ni-ne-ve ha-ir ha-ge-do-la', gloss: 'And should not I pity Nineveh, that great city' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אַתָּה חַסְתָּ mean?', answer: 'You pity.' },
      { prompt: 'What is the English of וַאֲנִי לֹא אָחוּס?', answer: 'And should not I pity.' },
      { prompt: 'What is the English of מִשְׁתֵּים עֶשְׂרֵה רִבּוֹ?', answer: 'More than 120,000. Twelve ten-thousands.' },
    ],
  }
}

export const jonahInserted: { after: string; lessons: CourseLesson[] }[] = [
  { after: 'arise-and-call', lessons: [whatDoYouMean()] },
  { after: 'cast-lots', lessons: [tellUs()] },
  { after: 'i-am-a-hebrew', lessons: [whatIsThisYouHaveDone()] },
  { after: 'the-sea-grew', lessons: [whatShallWeDo()] },
]

export const jonahRestLessons: CourseLesson[] = [
  aGreatFish(),
  jonahPrayed(),
  iCalled(),
  yourWaves(),
  yetIShallLook(),
  theWaters(),
  fromThePit(),
  iRemembered(),
  vainIdols(),
  voiceOfThanksgiving(),
  uponTheDryLand(),
  theSecondTime(),
  accordingToTheWord(),
  yetFortyDays(),
  thePeopleBelieved(),
  theKingArose(),
  letThemNotTaste(),
  godRelented(),
  itDispleasedJonah(),
  graciousAndMerciful(),
  betterToDie(),
  doYouDoWell(),
  aBooth(),
  aPlant(),
  aWorm(),
  anEastWind(),
  angryEnoughToDie(),
  youPity(),
]
