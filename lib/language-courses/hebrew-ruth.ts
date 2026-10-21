import type { CourseLesson } from './types'

const ruth1 = '/word/read?book=Ruth&chapter=1&translation=ESV'
const ruth2 = '/word/read?book=Ruth&chapter=2&translation=ESV'
const ruth3 = '/word/read?book=Ruth&chapter=3&translation=ESV'
const ruth4 = '/word/read?book=Ruth&chapter=4&translation=ESV'

function whenTheJudgesRuled(): CourseLesson {
  return {
    slug: 'when-the-judges-ruled',
    title: 'When the judges ruled',
    aim: 'Hear the days of the judges, and a man go to sojourn in Moab.',
    practices: ['שְׁפֹט הַשֹּׁפְטִים, when the judges ruled', 'לָגוּר, to sojourn'],
    passage: { reference: 'Ruth 1:1–2', href: ruth1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line from the right. The English is In the days when the judges ruled there was a famine in the land.',
        lines: [
          { form: 'וַיְהִי בִּימֵי שְׁפֹט הַשֹּׁפְטִים וַיְהִי רָעָב בָּאָרֶץ', sound: 'va-ye-hi bi-mey she-fot ha-sho-fe-tim va-ye-hi ra-av ba-a-rets', gloss: 'In the days when the judges ruled there was a famine in the land' },
        ],
      },
      {
        title: 'The words',
        body: 'A man of Bethlehem in Judah went to sojourn in the country of Moab, he and his wife and his two sons. His name was Elimelech, his wife Naomi, and his sons Mahlon and Chilion. They were Ephrathites.',
        lines: [
          { form: 'מִבֵּית לֶחֶם יְהוּדָה', sound: 'mi-bet le-khem ye-hu-da', gloss: 'from Bethlehem in Judah', note: 'The English is of Bethlehem in Judah.' },
          { form: 'לָגוּר', sound: 'la-gur', gloss: 'to sojourn' },
          { form: 'בִּשְׂדֵי מוֹאָב', sound: 'bi-se-de mo-av', gloss: 'in the country of Moab', note: 'Sin, so s.' },
          { form: 'אֱלִימֶלֶךְ', sound: 'e-li-me-lekh', gloss: 'Elimelech' },
          { form: 'נָעֳמִי', sound: 'na-o-mi', gloss: 'Naomi', href: '/lexicon/H5281' },
          { form: 'מַחְלוֹן וְכִלְיוֹן', sound: 'makh-lon ve-khil-yon', gloss: 'Mahlon and Chilion' },
        ],
      },
      {
        title: 'The same root twice',
        body: 'שְׁפֹט is the ruling. הַשֹּׁפְטִים is the judges. The same root. The English is when the judges ruled. בִּימֵי is in the days of.',
        lines: [
          { form: 'בִּימֵי', sound: 'bi-mey', gloss: 'in the days of' },
          { form: 'שְׁפֹט הַשֹּׁפְטִים', sound: 'she-fot ha-sho-fe-tim', gloss: 'when the judges ruled' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the opening once more.',
        lines: [
          { form: 'בִּימֵי שְׁפֹט הַשֹּׁפְטִים', sound: 'bi-mey she-fot ha-sho-fe-tim', gloss: 'In the days when the judges ruled' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is שְׁפֹט הַשֹּׁפְטִים?', answer: 'When the judges ruled. The same root twice.' },
      { prompt: 'Where did the man go to sojourn?', answer: 'In the country of Moab. בִּשְׂדֵי מוֹאָב.' },
      { prompt: 'What are the four names in verse 2?', answer: 'Elimelech, Naomi, Mahlon, and Chilion.' },
    ],
  }
}

function sheWasLeft(): CourseLesson {
  return {
    slug: 'she-was-left',
    title: 'She was left',
    aim: 'Hear וַתִּשָּׁאֵר, she was left, after the deaths.',
    practices: ['וַיָּמָת, he died', 'וַתִּשָּׁאֵר, she was left'],
    passage: { reference: 'Ruth 1:3–5', href: ruth1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is But Elimelech, the husband of Naomi, died, and she was left with her two sons.',
        lines: [
          { form: 'וַיָּמָת אֱלִימֶלֶךְ אִישׁ נָעֳמִי וַתִּשָּׁאֵר הִיא וּשְׁנֵי בָנֶיהָ', sound: 'va-ya-mot e-li-me-lekh ish na-o-mi va-tish-sha-er hi u-shney va-ney-ha', gloss: 'Elimelech, the husband of Naomi, died, and she was left with her two sons' },
        ],
      },
      {
        title: 'The words',
        body: 'They took Moabite wives, Orpah and Ruth, and lived there about ten years. Then Mahlon and Chilion died, and the woman was left without her two sons and her husband.',
        lines: [
          { form: 'נָשִׁים מֹאֲבִיּוֹת', sound: 'na-shim mo-a-vi-yot', gloss: 'Moabite wives' },
          { form: 'עָרְפָּה', sound: 'or-pa', gloss: 'Orpah' },
          { form: 'רוּת', sound: 'rut', gloss: 'Ruth', href: '/lexicon/H7327' },
          { form: 'כְּעֶשֶׂר שָׁנִים', sound: 'ke-e-ser sha-nim', gloss: 'about ten years', note: 'Sin, so s. כְּ is about.' },
          { form: 'וַיָּמוּתוּ גַם שְׁנֵיהֶם', sound: 'va-ya-mu-tu gam shney-hem', gloss: 'and both of them died' },
        ],
      },
      {
        title: 'וַתִּשָּׁאֵר is she was left',
        body: 'וַיָּמָת is and he died. וַתִּשָּׁאֵר is and she was left. The tav is she. The verse says it of Naomi, and verse 5 says it again: the woman was left.',
        lines: [
          { form: 'וַתִּשָּׁאֵר', sound: 'va-tish-sha-er', gloss: 'and she was left' },
          { form: 'הִיא', sound: 'hi', gloss: 'she' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the left-behind line once more.',
        lines: [
          { form: 'וַתִּשָּׁאֵר הִיא', sound: 'va-tish-sha-er hi', gloss: 'and she was left' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַתִּשָּׁאֵר mean?', answer: 'She was left.' },
      { prompt: 'Who were the two wives?', answer: 'Orpah and Ruth. עָרְפָּה and רוּת.' },
      { prompt: 'How long did they live there?', answer: 'About ten years. כְּעֶשֶׂר שָׁנִים.' },
    ],
  }
}

function theLordVisited(): CourseLesson {
  return {
    slug: 'the-lord-visited',
    title: 'The LORD had visited his people',
    aim: 'Hear the ending נָה as they, the women, and פָקַד as visited.',
    practices: ['פָקַד יְהוָה, the LORD had visited', 'וַתֵּלַכְנָה, they went'],
    passage: { reference: 'Ruth 1:6–7', href: ruth1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is The LORD had visited his people and given them food.',
        lines: [
          { form: 'כִּי פָקַד יְהוָה אֶת עַמּוֹ לָתֵת לָהֶם לָחֶם', sound: 'ki fa-kad a-do-nai et am-mo la-tet la-hem la-khem', gloss: 'the LORD had visited his people and given them food' },
        ],
      },
      {
        title: 'The words',
        body: 'She arose with her daughters-in-law to return from the country of Moab. They went on the way to return to the land of Judah.',
        lines: [
          { form: 'וַתָּקָם', sound: 'va-ta-kom', gloss: 'she arose' },
          { form: 'וְכַלֹּתֶיהָ', sound: 've-khal-lo-te-ha', gloss: 'and her daughters-in-law' },
          { form: 'וַתָּשָׁב', sound: 'va-ta-shov', gloss: 'to return' },
          { form: 'לָחֶם', sound: 'la-khem', gloss: 'food' },
          { form: 'אֶרֶץ יְהוּדָה', sound: 'e-rets ye-hu-da', gloss: 'the land of Judah' },
        ],
      },
      {
        title: 'נָה is they, the women',
        body: 'וַתֵּלַכְנָה means they went. The ending נָה is they, said of the women. She arose, וַתָּקָם. They went, וַתֵּלַכְנָה. פָקַד is visited. The English is the LORD had visited his people.',
        lines: [
          { form: 'וַתֵּלַכְנָה', sound: 'va-te-lakh-na', gloss: 'and they went', note: 'נָה is they, the women.' },
          { form: 'פָקַד', sound: 'fa-kad', gloss: 'had visited', href: '/lexicon/H6485' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the visiting line once more. a-do-nai.',
        lines: [
          { form: 'פָקַד יְהוָה אֶת עַמּוֹ', sound: 'fa-kad a-do-nai et am-mo', gloss: 'the LORD had visited his people' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending נָה mean on וַתֵּלַכְנָה?', answer: 'They, the women. They went.' },
      { prompt: 'What does פָקַד mean here?', answer: 'Visited. The LORD had visited his people.' },
      { prompt: 'What had he given them?', answer: 'Food. לָחֶם.' },
    ],
  }
}

function goReturn(): CourseLesson {
  return {
    slug: 'go-return',
    title: 'Go, return',
    aim: 'Hear a command to the women, לֵכְנָה שֹּׁבְנָה.',
    practices: ['לֵכְנָה, Go', 'שֹּׁבְנָה, return'],
    passage: { reference: 'Ruth 1:8–9', href: ruth1 },
    status: 'ready',
    notes: [
      {
        title: 'The pointed words',
        body: 'One word in the reader, between אִמָּהּ and יְהוָה, has no vowels. We read the pointed words.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the command. The English is Go, return each of you to her mother’s house.',
        lines: [
          { form: 'לֵכְנָה שֹּׁבְנָה אִשָּׁה לְבֵית אִמָּהּ', sound: 'le-khe-na sho-ve-na i-sha le-vet im-mah', gloss: 'Go, return each of you to her mother’s house' },
        ],
      },
      {
        title: 'The words',
        body: 'May the LORD deal kindly with you, as you have dealt with the dead and with me. The LORD grant that you may find rest, each in the house of her husband. Then she kissed them, and they wept.',
        lines: [
          { form: 'חֶסֶד', sound: 'khe-sed', gloss: 'kindly', note: 'Steadfast love. The English is deal kindly.', href: '/lexicon/H2617' },
          { form: 'כַּאֲשֶׁר עֲשִׂיתֶם', sound: 'ka-a-sher a-si-tem', gloss: 'as you have dealt', note: 'Sin, so s.' },
          { form: 'הַמֵּתִים', sound: 'ha-me-tim', gloss: 'the dead' },
          { form: 'וְעִמָּדִי', sound: 've-im-ma-di', gloss: 'and with me' },
          { form: 'וּמְצֶאןָ מְנוּחָה', sound: 'u-me-tse-na me-nu-kha', gloss: 'that you may find rest' },
          { form: 'וַתִּבְכֶּינָה', sound: 'va-tiv-ke-na', gloss: 'and wept' },
        ],
      },
      {
        title: 'A command to the women',
        body: 'לֵכְנָה is Go. שֹּׁבְנָה is return. The ending נָה, which was they on the story verb, is you on these commands: you women, go, return. The reader points a dagesh in the shin of שֹּׁבְנָה.',
        lines: [
          { form: 'לֵכְנָה', sound: 'le-khe-na', gloss: 'Go' },
          { form: 'שֹּׁבְנָה', sound: 'sho-ve-na', gloss: 'return', note: 'Dagesh in the shin.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the command once more.',
        lines: [
          { form: 'לֵכְנָה שֹּׁבְנָה', sound: 'le-khe-na sho-ve-na', gloss: 'Go, return' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do לֵכְנָה and שֹּׁבְנָה mean?', answer: 'Go, return. Commands to the women.' },
      { prompt: 'What is חֶסֶד in the English of this verse?', answer: 'Kindly. May the LORD deal kindly with you.' },
      { prompt: 'What does she ask that they find?', answer: 'Rest. מְנוּחָה. Each in the house of her husband.' },
    ],
  }
}

function weWillReturnWithYou(): CourseLesson {
  return {
    slug: 'we-will-return-with-you',
    title: 'We will return with you',
    aim: 'Hear ךְ as you, said to a woman.',
    practices: ['אִתָּךְ, with you', 'לְעַמֵּךְ, to your people'],
    passage: { reference: 'Ruth 1:10–12', href: ruth1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the answer. The English is No, we will return with you to your people.',
        lines: [
          { form: 'כִּי אִתָּךְ נָשׁוּב לְעַמֵּךְ', sound: 'ki it-takh na-shuv le-am-mekh', gloss: 'No, we will return with you to your people' },
        ],
      },
      {
        title: 'The words',
        body: 'Naomi says turn back. Why will you go with me? Have I yet sons in my womb? She is too old to have a husband. The reader points תִקְוָה with no dagesh in the tav.',
        lines: [
          { form: 'שֹׁבְנָה בְנֹתַי', sound: 'sho-ve-na ve-no-tai', gloss: 'Turn back, my daughters' },
          { form: 'לָמָּה', sound: 'la-ma', gloss: 'why' },
          { form: 'הַעוֹד', sound: 'ha-od', gloss: 'Have I yet' },
          { form: 'בָנִים בְּמֵעַי', sound: 'va-nim be-me-ai', gloss: 'sons in my womb' },
          { form: 'זָקַנְתִּי', sound: 'za-kan-ti', gloss: 'I am too old' },
          { form: 'תִקְוָה', sound: 'tik-va', gloss: 'hope', note: 'No dagesh in the tav.' },
        ],
      },
      {
        title: 'ךְ is you, a woman',
        body: 'אִתָּךְ is with you. לְעַמֵּךְ is to your people. The ךְ at the end is you, said to Naomi, a woman. You have heard ךָ as your, said to a man. This ךְ is you, said to her.',
        lines: [
          { form: 'אִתָּךְ', sound: 'it-takh', gloss: 'with you' },
          { form: 'לְעַמֵּךְ', sound: 'le-am-mekh', gloss: 'to your people' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say their answer once more.',
        lines: [
          { form: 'אִתָּךְ נָשׁוּב', sound: 'it-takh na-shuv', gloss: 'we will return with you' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ךְ mean on אִתָּךְ?', answer: 'You, said to a woman. With you.' },
      { prompt: 'What is the English of כִּי אִתָּךְ נָשׁוּב לְעַמֵּךְ?', answer: 'No, we will return with you to your people.' },
      { prompt: 'What does לָמָּה ask?', answer: 'Why. Why will you go with me?' },
    ],
  }
}

function exceedinglyBitter(): CourseLesson {
  return {
    slug: 'exceedingly-bitter',
    title: 'It is exceedingly bitter',
    aim: 'Hear אַל בְּנֹתַי as No, my daughters, and the bitterness.',
    practices: ['אַל בְּנֹתַי, No, my daughters', 'מַר מְאֹד, exceedingly bitter'],
    passage: { reference: 'Ruth 1:13', href: ruth1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the refusal. The English is No, my daughters, for it is exceedingly bitter to me for your sake.',
        lines: [
          { form: 'אַל בְּנֹתַי כִּי מַר לִי מְאֹד מִכֶּם', sound: 'al be-no-tai ki mar li me-od mi-kem', gloss: 'No, my daughters, for it is exceedingly bitter to me for your sake' },
        ],
      },
      {
        title: 'The words',
        body: 'Would you wait till they were grown? Would you refrain from marrying? The reader line ends at the hand of the LORD.',
        lines: [
          { form: 'הֲלָהֵן', sound: 'ha-la-hen', gloss: 'would you therefore' },
          { form: 'תְּשַׂבֵּרְנָה', sound: 'te-sa-ber-na', gloss: 'wait' },
          { form: 'לְבִלְתִּי הֱיוֹת לְאִישׁ', sound: 'le-vil-ti he-yot le-ish', gloss: 'refrain from marrying' },
          { form: 'יָצְאָה בִי יַד יְהוָה', sound: 'ya-tse-a bi yad a-do-nai', gloss: 'the hand of the LORD has gone out', note: 'The reader line ends here.' },
        ],
      },
      {
        title: 'מַר is bitter',
        body: 'מַר is bitter. מְאֹד is exceedingly. אַל בְּנֹתַי is No, my daughters. The same אַל you heard as a plea and as a decree is her No.',
        lines: [
          { form: 'מַר לִי מְאֹד', sound: 'mar li me-od', gloss: 'exceedingly bitter' },
          { form: 'אַל בְּנֹתַי', sound: 'al be-no-tai', gloss: 'No, my daughters' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the bitter line once more.',
        lines: [
          { form: 'מַר לִי מְאֹד', sound: 'mar li me-od', gloss: 'exceedingly bitter' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does מַר מְאֹד mean?', answer: 'Exceedingly bitter.' },
      { prompt: 'What is אַל בְּנֹתַי?', answer: 'No, my daughters.' },
      { prompt: 'Where does the reader line end?', answer: 'At יַד יְהוָה, the hand of the LORD has gone out.' },
    ],
  }
}

function ruthClung(): CourseLesson {
  return {
    slug: 'ruth-clung',
    title: 'Ruth clung',
    aim: 'Hear דָּבְקָה, she clung, and שׁוּבִי, return, said to one woman.',
    practices: ['דָּבְקָה, clung', 'שׁוּבִי, return'],
    passage: { reference: 'Ruth 1:14–15', href: ruth1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is Orpah kissed her mother-in-law, but Ruth clung.',
        lines: [
          { form: 'וַתִּשַּׁק עָרְפָּה לַחֲמוֹתָהּ וְרוּת דָּבְקָה', sound: 'va-tish-shak or-pa la-kha-mo-tah ve-rut da-ve-ka', gloss: 'Orpah kissed her mother-in-law, but Ruth clung' },
        ],
      },
      {
        title: 'The words',
        body: 'See, your sister-in-law has gone back to her people and to her gods. Return after your sister-in-law.',
        lines: [
          { form: 'לַחֲמוֹתָהּ', sound: 'la-kha-mo-tah', gloss: 'her mother-in-law' },
          { form: 'יְבִמְתֵּךְ', sound: 'ye-vim-tekh', gloss: 'your sister-in-law' },
          { form: 'אֶל עַמָּהּ', sound: 'el am-mah', gloss: 'to her people' },
          { form: 'וְאֶל אֱלֹהֶיהָ', sound: 've-el e-lo-he-ha', gloss: 'and to her gods' },
          { form: 'שׁוּבִי', sound: 'shu-vi', gloss: 'return' },
        ],
      },
      {
        title: 'שׁוּבִי is return, to one woman',
        body: 'שֹׁבְנָה was return, to the women. שׁוּבִי is return, to one woman. The י at the end is you. דָּבְקָה is she clung. The reader line is וְרוּת דָּבְקָה.',
        lines: [
          { form: 'דָּבְקָה', sound: 'da-ve-ka', gloss: 'clung', href: '/lexicon/H1692' },
          { form: 'שׁוּבִי', sound: 'shu-vi', gloss: 'return', note: 'You, one woman.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say Ruth’s clinging once more.',
        lines: [
          { form: 'וְרוּת דָּבְקָה', sound: 've-rut da-ve-ka', gloss: 'but Ruth clung' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does דָּבְקָה mean?', answer: 'She clung. Ruth clung.' },
      { prompt: 'What does שׁוּבִי mean, and to whom?', answer: 'Return. To one woman. Return after your sister-in-law.' },
      { prompt: 'Where had the sister-in-law gone?', answer: 'Back to her people and to her gods.' },
    ],
  }
}

function whereYouGo(): CourseLesson {
  return {
    slug: 'where-you-go',
    title: 'Where you go I will go',
    aim: 'Hear you and I in one line: תֵּלְכִי and אֵלֵךְ.',
    practices: ['תֵּלְכִי אֵלֵךְ, where you go I will go', 'עַמֵּךְ עַמִּי, your people my people'],
    passage: { reference: 'Ruth 1:16–17', href: ruth1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the vow. The English is For where you go I will go, and where you lodge I will lodge.',
        lines: [
          { form: 'כִּי אֶל אֲשֶׁר תֵּלְכִי אֵלֵךְ וּבַאֲשֶׁר תָּלִינִי אָלִין', sound: 'ki el a-sher te-le-khi e-lekh u-va-a-sher ta-li-ni a-lin', gloss: 'where you go I will go, and where you lodge I will lodge' },
        ],
      },
      {
        title: 'The words',
        body: 'Do not urge me to leave you. Your people shall be my people, and your God my God. Where you die I will die. May the LORD do so to me and more also if anything but death parts me from you.',
        lines: [
          { form: 'אַל תִּפְגְּעִי', sound: 'al tif-ge-i', gloss: 'Do not urge me' },
          { form: 'עַמֵּךְ עַמִּי', sound: 'am-mekh am-mi', gloss: 'Your people shall be my people' },
          { form: 'וֵאלֹהַיִךְ אֱלֹהָי', sound: 've-lo-ha-yikh e-lo-hai', gloss: 'and your God my God' },
          { form: 'תָּמוּתִי אָמוּת', sound: 'ta-mu-ti a-mut', gloss: 'where you die I will die' },
          { form: 'כֹּה יַעֲשֶׂה יְהוָה', sound: 'ko ya-a-se a-do-nai', gloss: 'May the LORD do so to me', href: '/lexicon/H3541' },
          { form: 'הַמָּוֶת יַפְרִיד', sound: 'ha-ma-vet yaf-rid', gloss: 'death parts' },
        ],
      },
      {
        title: 'You go, I will go',
        body: 'תֵּלְכִי is you go. The י is you, a woman. אֵלֵךְ is I will go. The aleph at the front is I. The same pair returns: תָּלִינִי you lodge, אָלִין I will lodge. תָּמוּתִי you die, אָמוּת I will die.',
        lines: [
          { form: 'תֵּלְכִי', sound: 'te-le-khi', gloss: 'you go' },
          { form: 'אֵלֵךְ', sound: 'e-lekh', gloss: 'I will go' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the vow once more.',
        lines: [
          { form: 'אֶל אֲשֶׁר תֵּלְכִי אֵלֵךְ', sound: 'el a-sher te-le-khi e-lekh', gloss: 'where you go I will go' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the pair תֵּלְכִי and אֵלֵךְ?', answer: 'You go, and I will go.' },
      { prompt: 'What does עַמֵּךְ עַמִּי mean?', answer: 'Your people, my people. Your people shall be my people.' },
      { prompt: 'What alone will part them, in her words?', answer: 'Death. הַמָּוֶת יַפְרִיד.' },
    ],
  }
}

function isThisNaomi(): CourseLesson {
  return {
    slug: 'is-this-naomi',
    title: 'Is this Naomi?',
    aim: 'Hear הֲזֹאת as the question Is this.',
    practices: ['מִתְאַמֶּצֶת, determined', 'הֲזֹאת נָעֳמִי, Is this Naomi?'],
    passage: { reference: 'Ruth 1:18–19', href: ruth1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the question. The English is Is this Naomi?',
        lines: [
          { form: 'הֲזֹאת נָעֳמִי', sound: 'ha-zot na-o-mi', gloss: 'Is this Naomi?' },
        ],
      },
      {
        title: 'The words',
        body: 'Naomi saw that she was determined to go with her, and she said no more. The two of them went until they came to Bethlehem, and the whole town was stirred because of them.',
        lines: [
          { form: 'וַתֵּרֶא', sound: 'va-te-re', gloss: 'and she saw' },
          { form: 'מִתְאַמֶּצֶת הִיא', sound: 'mit-a-met-set hi', gloss: 'she was determined' },
          { form: 'וַתֶּחְדַּל לְדַבֵּר', sound: 'va-tekh-dal le-da-ber', gloss: 'she said no more' },
          { form: 'בֵּית לָחֶם', sound: 'bet la-khem', gloss: 'Bethlehem' },
          { form: 'וַתֵּהֹם כָּל הָעִיר', sound: 'va-te-hom kol ha-ir', gloss: 'the whole town was stirred' },
        ],
      },
      {
        title: 'הֲזֹאת asks Is this',
        body: 'הֲזֹאת is Is this. The he at the front is the question, as on הֲלוֹא and הַהֵיטֵב. The women ask, Is this Naomi?',
        lines: [
          { form: 'הֲזֹאת', sound: 'ha-zot', gloss: 'Is this' },
          { form: 'נָעֳמִי', sound: 'na-o-mi', gloss: 'Naomi' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the question once more.',
        lines: [
          { form: 'הֲזֹאת נָעֳמִי', sound: 'ha-zot na-o-mi', gloss: 'Is this Naomi?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הֲזֹאת ask?', answer: 'Is this. Is this Naomi?' },
      { prompt: 'What did Naomi see about Ruth?', answer: 'That she was determined to go with her. מִתְאַמֶּצֶת הִיא.' },
      { prompt: 'What did the whole town do?', answer: 'It was stirred because of them. וַתֵּהֹם כָּל הָעִיר.' },
    ],
  }
}

function callMeMara(): CourseLesson {
  return {
    slug: 'call-me-mara',
    title: 'Call me Mara',
    aim: 'Hear מָרָא, Mara, from the bitterness.',
    practices: ['קְרֶאןָ מָרָא, call me Mara', 'שַׁדַּי, the Almighty'],
    passage: { reference: 'Ruth 1:20–22', href: ruth1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is Do not call me Naomi; call me Mara.',
        lines: [
          { form: 'אַל תִּקְרֶאנָה לִי נָעֳמִי קְרֶאןָ לִי מָרָא', sound: 'al tik-re-na li na-o-mi ke-re-na li ma-ra', gloss: 'Do not call me Naomi; call me Mara' },
        ],
      },
      {
        title: 'The words',
        body: 'The Almighty has dealt very bitterly with her. She went away full, and the LORD has brought her back empty. The reader line of verse 21 ends at הֵרַע. They came to Bethlehem at the beginning of barley harvest.',
        lines: [
          { form: 'שַׁדַּי', sound: 'shad-dai', gloss: 'the Almighty', href: '/lexicon/H7706' },
          { form: 'הֵמַר', sound: 'he-mar', gloss: 'has dealt bitterly' },
          { form: 'מְלֵאָה', sound: 'me-le-a', gloss: 'full' },
          { form: 'וְרֵיקָם', sound: 've-re-kam', gloss: 'empty' },
          { form: 'הֵרַע', sound: 'he-ra', gloss: 'has brought calamity', note: 'The reader line of the verse ends here.' },
          { form: 'קְצִיר שְׂעֹרִים', sound: 'ke-tsir se-o-rim', gloss: 'barley harvest', note: 'Sin, so s.' },
        ],
      },
      {
        title: 'מָרָא is Mara',
        body: 'מַר was bitter. מָרָא is Mara, the name she asks. Call me Mara, for the Almighty has dealt very bitterly with me. אַל תִּקְרֶאנָה is Do not call, said to the women.',
        lines: [
          { form: 'מָרָא', sound: 'ma-ra', gloss: 'Mara', href: '/lexicon/H4755' },
          { form: 'קְרֶאןָ', sound: 'ke-re-na', gloss: 'call me' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the name once more.',
        lines: [
          { form: 'קְרֶאןָ לִי מָרָא', sound: 'ke-re-na li ma-ra', gloss: 'call me Mara' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does she want to be called, and why that name?', answer: 'Mara. It is the bitter name. Call me Mara.' },
      { prompt: 'Who dealt bitterly with her?', answer: 'The Almighty. שַׁדַּי.' },
      { prompt: 'When did they come to Bethlehem?', answer: 'At the beginning of barley harvest. קְצִיר שְׂעֹרִים.' },
    ],
  }
}

function aWorthyMan(): CourseLesson {
  return {
    slug: 'a-worthy-man',
    title: 'A worthy man',
    aim: 'Hear גִּבּוֹר חַיִל as a worthy man, and the name Boaz.',
    practices: ['גִּבּוֹר חַיִל, a worthy man', 'בֹּעַז, Boaz'],
    passage: { reference: 'Ruth 2:1', href: ruth2 },
    status: 'ready',
    notes: [
      {
        title: 'The pointed words',
        body: 'The reader has one word without vowels before לְאִישָׁהּ. We read the pointed words: a worthy man of the clan of Elimelech, whose name was Boaz.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is a worthy man of the clan of Elimelech, whose name was Boaz.',
        lines: [
          { form: 'אִישׁ גִּבּוֹר חַיִל מִמִּשְׁפַּחַת אֱלִימֶלֶךְ וּשְׁמוֹ בֹּעַז', sound: 'ish gib-bor kha-yil mi-mish-pa-khat e-li-me-lekh u-shmo bo-az', gloss: 'a worthy man of the clan of Elimelech, whose name was Boaz' },
        ],
      },
      {
        title: 'The words',
        body: 'He is of her husband’s family.',
        lines: [
          { form: 'גִּבּוֹר חַיִל', sound: 'gib-bor kha-yil', gloss: 'a worthy man', href: '/lexicon/H2428' },
          { form: 'מִמִּשְׁפַּחַת', sound: 'mi-mish-pa-khat', gloss: 'of the clan of' },
          { form: 'וּשְׁמוֹ', sound: 'u-shmo', gloss: 'and his name' },
          { form: 'בֹּעַז', sound: 'bo-az', gloss: 'Boaz', href: '/lexicon/H1162' },
        ],
      },
      {
        title: 'גִּבּוֹר חַיִל',
        body: 'גִּבּוֹר is a mighty man. חַיִל is strength, worth. Together the English is a worthy man. His name is Boaz.',
        lines: [
          { form: 'גִּבּוֹר חַיִל', sound: 'gib-bor kha-yil', gloss: 'a worthy man' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the name once more.',
        lines: [
          { form: 'וּשְׁמוֹ בֹּעַז', sound: 'u-shmo bo-az', gloss: 'whose name was Boaz' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the English of גִּבּוֹר חַיִל?', answer: 'A worthy man.' },
      { prompt: 'What is his name?', answer: 'Boaz. בֹּעַז.' },
      { prompt: 'Of whose clan is he?', answer: 'Elimelech. מִמִּשְׁפַּחַת אֱלִימֶלֶךְ.' },
    ],
  }
}

function letMeGlean(): CourseLesson {
  return {
    slug: 'let-me-glean',
    title: 'Let me glean',
    aim: 'Hear אֵלְכָה and וַאֲלַקֳטָּה as let me.',
    practices: ['אֵלְכָה נָּא, Let me go', 'וַאֲלַקֳטָּה, and glean'],
    passage: { reference: 'Ruth 2:2–3', href: ruth2 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the request. The English is Let me go to the field and glean among the ears of grain.',
        lines: [
          { form: 'אֵלְכָה נָּא הַשָּׂדֶה וַאֲלַקֳטָּה בַשִׁבֳּלִים', sound: 'e-le-kha na ha-sa-de va-a-la-ko-ta va-shib-bo-lim', gloss: 'Let me go to the field and glean among the ears of grain' },
        ],
      },
      {
        title: 'The words',
        body: 'After him in whose sight she shall find favor. Naomi says, Go, my daughter. She gleaned after the reapers, and she happened to come to the part of the field belonging to Boaz.',
        lines: [
          { form: 'חֵן בְּעֵינָיו', sound: 'khen be-e-nav', gloss: 'favor in his sight' },
          { form: 'לְכִי בִתִּי', sound: 'le-khi vit-ti', gloss: 'Go, my daughter' },
          { form: 'הַקֹּצְרִים', sound: 'ha-ko-tse-rim', gloss: 'the reapers' },
          { form: 'וַיִּקֶר מִקְרֶהָ', sound: 'va-yi-ker mik-re-ha', gloss: 'she happened to come' },
          { form: 'חֶלְקַת הַשָּׂדֶה', sound: 'khel-kat ha-sa-de', gloss: 'the part of the field' },
        ],
      },
      {
        title: 'Let me',
        body: 'אֵלְכָה is let me go. וַאֲלַקֳטָּה is and let me glean. The he at the end is the resolve, I, as on I will sacrifice. נָּא is please. The reader points a dagesh in the nun.',
        lines: [
          { form: 'אֵלְכָה', sound: 'e-le-kha', gloss: 'Let me go' },
          { form: 'וַאֲלַקֳטָּה', sound: 'va-a-la-ko-ta', gloss: 'and glean' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the request once more.',
        lines: [
          { form: 'אֵלְכָה נָּא', sound: 'e-le-kha na', gloss: 'Let me go' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֵלְכָה mean?', answer: 'Let me go.' },
      { prompt: 'What does וַאֲלַקֳטָּה mean?', answer: 'And let me glean.' },
      { prompt: 'Whose field did she happen to come to?', answer: 'The part of the field belonging to Boaz, of the clan of Elimelech.' },
    ],
  }
}

function theLordBeWithYou(): CourseLesson {
  return {
    slug: 'the-lord-be-with-you',
    title: 'The LORD be with you',
    aim: 'Hear the greeting, and לְמִי as whose.',
    practices: ['יְהוָה עִמָּכֶם, The LORD be with you', 'לְמִי, Whose'],
    passage: { reference: 'Ruth 2:4–5', href: ruth2 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the greeting. The English is The LORD be with you!',
        lines: [
          { form: 'יְהוָה עִמָּכֶם', sound: 'a-do-nai im-ma-khem', gloss: 'The LORD be with you' },
        ],
      },
      {
        title: 'The words',
        body: 'Behold, Boaz came from Bethlehem. The reapers answer. Then he asks whose young woman this is.',
        lines: [
          { form: 'וְהִנֵּה בֹעַז בָּא', sound: 've-hin-ne vo-az ba', gloss: 'And behold, Boaz came' },
          { form: 'יְבָרֶכְךָ יְהוָה', sound: 'ye-va-rekh-kha a-do-nai', gloss: 'The LORD bless you' },
          { form: 'לְנַעֲרוֹ', sound: 'le-na-a-ro', gloss: 'to his young man' },
          { form: 'הַנִּצָּב', sound: 'ha-nits-tsav', gloss: 'who was in charge' },
          { form: 'לְמִי הַנַּעֲרָה הַזֹּאת', sound: 'le-mi ha-na-a-ra ha-zot', gloss: 'Whose young woman is this?' },
        ],
      },
      {
        title: 'לְמִי is whose',
        body: 'לְמִי is whose, to whom. הַנַּעֲרָה הַזֹּאת is this young woman. The English is Whose young woman is this? The greeting before it is יְהוָה עִמָּכֶם, The LORD be with you, and the answer is The LORD bless you.',
        lines: [
          { form: 'לְמִי', sound: 'le-mi', gloss: 'Whose' },
          { form: 'יְהוָה עִמָּכֶם', sound: 'a-do-nai im-ma-khem', gloss: 'The LORD be with you' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the greeting and the answer once more.',
        lines: [
          { form: 'יְהוָה עִמָּכֶם', sound: 'a-do-nai im-ma-khem', gloss: 'The LORD be with you' },
          { form: 'יְבָרֶכְךָ יְהוָה', sound: 'ye-va-rekh-kha a-do-nai', gloss: 'The LORD bless you' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the greeting, and what is the answer?', answer: 'The LORD be with you. The LORD bless you. יְהוָה עִמָּכֶם and יְבָרֶכְךָ יְהוָה.' },
      { prompt: 'What does לְמִי ask?', answer: 'Whose. Whose young woman is this?' },
      { prompt: 'Whom does Boaz ask?', answer: 'His young man who was in charge of the reapers. הַנִּצָּב עַל הַקּוֹצְרִים.' },
    ],
  }
}

function theYoungMoabite(): CourseLesson {
  return {
    slug: 'the-young-moabite',
    title: 'The young Moabite woman',
    aim: 'Hear הַשָּׁבָה as who came back.',
    practices: ['נַעֲרָה מוֹאֲבִיָּה, the young Moabite woman', 'הַשָּׁבָה, who came back'],
    passage: { reference: 'Ruth 2:6–7', href: ruth2 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the answer. The English is She is the young Moabite woman, who came back with Naomi.',
        lines: [
          { form: 'נַעֲרָה מוֹאֲבִיָּה הִיא הַשָּׁבָה עִם נָעֳמִי', sound: 'na-a-ra mo-a-vi-ya hi ha-sha-va im na-o-mi', gloss: 'She is the young Moabite woman, who came back with Naomi' },
        ],
      },
      {
        title: 'The words',
        body: 'She said, Please let me glean and gather among the sheaves after the reapers. She has continued from early morning until now, except for a short rest.',
        lines: [
          { form: 'אֲלַקֳטָה נָּא', sound: 'a-la-ko-ta na', gloss: 'Please let me glean' },
          { form: 'וְאָסַפְתִּי', sound: 've-a-saf-ti', gloss: 'and gather' },
          { form: 'בָעֳמָרִים', sound: 'va-o-ma-rim', gloss: 'among the sheaves' },
          { form: 'מֵאָז הַבֹּקֶר', sound: 'me-az ha-bo-ker', gloss: 'from early morning' },
          { form: 'מְעָט', sound: 'me-at', gloss: 'a short rest' },
        ],
      },
      {
        title: 'הַשָּׁבָה describes her',
        body: 'הַשָּׁבָה is who came back. It describes her, as יָרֵא described Jonah: I fear. She is the one who came back with Naomi from the country of Moab.',
        lines: [
          { form: 'הַשָּׁבָה', sound: 'ha-sha-va', gloss: 'who came back' },
          { form: 'עִם נָעֳמִי', sound: 'im na-o-mi', gloss: 'with Naomi' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the answer once more.',
        lines: [
          { form: 'הַשָּׁבָה עִם נָעֳמִי', sound: 'ha-sha-va im na-o-mi', gloss: 'who came back with Naomi' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הַשָּׁבָה mean?', answer: 'Who came back. The young Moabite woman who came back with Naomi.' },
      { prompt: 'What had she asked?', answer: 'Please let me glean and gather among the sheaves. אֲלַקֳטָה נָּא וְאָסַפְתִּי.' },
      { prompt: 'From when has she continued?', answer: 'From early morning until now. מֵאָז הַבֹּקֶר.' },
    ],
  }
}

function doNotGoToGlean(): CourseLesson {
  return {
    slug: 'do-not-go-to-glean',
    title: 'Do not go to glean in another field',
    aim: 'Hear שָׁמַעַתְּ as you have heard, said to a woman.',
    practices: ['שָׁמַעַתְּ, you have heard', 'אַל תֵּלְכִי, do not go'],
    passage: { reference: 'Ruth 2:8–9', href: ruth2 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is Now, listen, my daughter.',
        lines: [
          { form: 'הֲלוֹא שָׁמַעַתְּ בִּתִּי', sound: 'ha-lo sha-ma-at bit-ti', gloss: 'Now, listen, my daughter' },
        ],
      },
      {
        title: 'The words',
        body: 'Do not go to glean in another field. Keep close to my young women. Let your eyes be on the field. When you are thirsty, drink what the young men have drawn. The reader points וְהָלַכְתִּ and, later in the verse, וְהָלַכְתְּ.',
        lines: [
          { form: 'אַל תֵּלְכִי', sound: 'al te-le-khi', gloss: 'do not go' },
          { form: 'לִלְקֹט', sound: 'lil-kot', gloss: 'to glean' },
          { form: 'בְּשָׂדֶה אַחֵר', sound: 'be-sa-de a-kher', gloss: 'in another field' },
          { form: 'תִדְבָּקִין', sound: 'tid-ba-kin', gloss: 'keep close', note: 'No dagesh in the tav.' },
          { form: 'נַעֲרֹתָי', sound: 'na-a-ro-tai', gloss: 'my young women' },
          { form: 'וְהָלַכְתִּ', sound: 've-ha-lakh-ti', gloss: 'and go', note: 'The reader points hireq on the tav.' },
          { form: 'וְהָלַכְתְּ', sound: 've-ha-lakht', gloss: 'go', note: 'Later in the verse, shewa on the tav.' },
          { form: 'וְשָׁתִית', sound: 've-sha-tit', gloss: 'and drink' },
        ],
      },
      {
        title: 'תְּ is you, a woman',
        body: 'שָׁמַעַתְּ is you have heard. The ending תְּ is you, a woman. הֲלוֹא asks the question, and the English is Now, listen, my daughter. אַל תֵּלְכִי is do not go. The י on תֵּלְכִי is the same you.',
        lines: [
          { form: 'שָׁמַעַתְּ', sound: 'sha-ma-at', gloss: 'you have heard', note: 'תְּ is you, a woman.' },
          { form: 'בִּתִּי', sound: 'bit-ti', gloss: 'my daughter' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the address once more.',
        lines: [
          { form: 'הֲלוֹא שָׁמַעַתְּ בִּתִּי', sound: 'ha-lo sha-ma-at bit-ti', gloss: 'Now, listen, my daughter' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending תְּ on שָׁמַעַתְּ mean?', answer: 'You, a woman. You have heard. The English is Now, listen.' },
      { prompt: 'What must she not do?', answer: 'Go to glean in another field. אַל תֵּלְכִי לִלְקֹט בְּשָׂדֶה אַחֵר.' },
      { prompt: 'To whom should she keep close?', answer: 'His young women. נַעֲרֹתָי.' },
    ],
  }
}

function whyHaveIFoundFavor(): CourseLesson {
  return {
    slug: 'why-have-i-found-favor',
    title: 'Why have I found favor?',
    aim: 'Hear מַדּוּעַ as why, and נָכְרִיָּה as a foreigner.',
    practices: ['מַדּוּעַ, Why', 'נָכְרִיָּה, a foreigner'],
    passage: { reference: 'Ruth 2:10', href: ruth2 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the question. The English is Why have I found favor in your eyes, that you should take notice of me, since I am a foreigner?',
        lines: [
          { form: 'מַדּוּעַ מָצָאתִי חֵן בְּעֵינֶיךָ', sound: 'mad-du-a ma-tsa-ti khen be-e-ne-kha', gloss: 'Why have I found favor in your eyes' },
        ],
      },
      {
        title: 'The words',
        body: 'She fell on her face, bowing to the ground. The reader points וְאָּנֹכִי with a dagesh in the aleph.',
        lines: [
          { form: 'וַתִּפֹּל עַל פָּנֶיהָ', sound: 'va-tip-pol al pa-ne-ha', gloss: 'she fell on her face' },
          { form: 'וַתִּשְׁתַּחוּ אָרְצָה', sound: 'va-tish-ta-khu ar-tsa', gloss: 'bowing to the ground', note: 'The final he is toward the ground.' },
          { form: 'לְהַכִּירֵנִי', sound: 'le-ha-ki-re-ni', gloss: 'that you should take notice of me' },
          { form: 'וְאָּנֹכִי', sound: 've-a-no-khi', gloss: 'since I', note: 'Dagesh in the aleph.' },
          { form: 'נָכְרִיָּה', sound: 'nokh-ri-ya', gloss: 'a foreigner' },
        ],
      },
      {
        title: 'מַדּוּעַ is why',
        body: 'מַדּוּעַ means why. לָמָּה was why in Naomi’s question. This is Boaz’s field, and Ruth’s why. Why have I found favor, since I am a foreigner?',
        lines: [
          { form: 'מַדּוּעַ', sound: 'mad-du-a', gloss: 'Why', href: '/lexicon/H4069' },
          { form: 'נָכְרִיָּה', sound: 'nokh-ri-ya', gloss: 'a foreigner' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the question once more.',
        lines: [
          { form: 'מַדּוּעַ מָצָאתִי חֵן', sound: 'mad-du-a ma-tsa-ti khen', gloss: 'Why have I found favor' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does מַדּוּעַ mean?', answer: 'Why.' },
      { prompt: 'What does she call herself?', answer: 'A foreigner. נָכְרִיָּה.' },
      { prompt: 'What did she do before she spoke?', answer: 'She fell on her face, bowing to the ground.' },
    ],
  }
}

function fullyTold(): CourseLesson {
  return {
    slug: 'fully-told',
    title: 'It has been fully told',
    aim: 'Hear the verb said twice, הֻגֵּד הֻגַּד, as fully told.',
    practices: ['הֻגֵּד הֻגַּד, fully told', 'כְּנָפָיו, his wings'],
    passage: { reference: 'Ruth 2:11–12', href: ruth2 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is All that you have done for your mother-in-law has been fully told to me.',
        lines: [
          { form: 'הֻגֵּד הֻגַּד לִי כֹּל אֲשֶׁר עָשִׂית אֶת חֲמוֹתֵךְ', sound: 'hug-gad hug-gad li kol a-sher a-sit et kha-mo-tekh', gloss: 'All that you have done for your mother-in-law has been fully told' },
        ],
      },
      {
        title: 'The words',
        body: 'She left her father and mother and her native land. The LORD repay her, under whose wings she has come to take refuge. The reader points אָּבִיךְ with a dagesh in the aleph.',
        lines: [
          { form: 'אַחֲרֵי מוֹת אִישֵׁךְ', sound: 'a-kha-re mot i-shekh', gloss: 'since the death of your husband' },
          { form: 'אָּבִיךְ וְאִמֵּךְ', sound: 'a-vikh ve-im-mekh', gloss: 'your father and mother', note: 'Dagesh in the aleph.' },
          { form: 'מוֹלַדְתֵּךְ', sound: 'mo-lad-tekh', gloss: 'your native land' },
          { form: 'יְשַׁלֵּם', sound: 'ye-sha-lem', gloss: 'repay' },
          { form: 'כְּנָפָיו', sound: 'ke-na-fav', gloss: 'his wings' },
          { form: 'לַחֲסוֹת', sound: 'la-kha-sot', gloss: 'to take refuge' },
        ],
      },
      {
        title: 'The verb twice',
        body: 'הֻגֵּד הֻגַּד is the same verb twice. The English is has been fully told. One word would be told. The pair is fully told. Then the blessing: a full reward, under his wings.',
        lines: [
          { form: 'הֻגֵּד הֻגַּד', sound: 'hug-gad hug-gad', gloss: 'has been fully told' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the pair once more.',
        lines: [
          { form: 'הֻגֵּד הֻגַּד', sound: 'hug-gad hug-gad', gloss: 'has been fully told' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the English of הֻגֵּד הֻגַּד?', answer: 'Has been fully told.' },
      { prompt: 'Under what has she come to take refuge?', answer: 'Under the wings of the LORD, the God of Israel. כְּנָפָיו.' },
      { prompt: 'Whom did she leave?', answer: 'Her father and mother and her native land.' },
    ],
  }
}

function spokenKindly(): CourseLesson {
  return {
    slug: 'spoken-kindly',
    title: 'You have spoken kindly',
    aim: 'Hear עַל לֵב as kindly, spoken to the heart.',
    practices: ['דִבַּרְתָּ עַל לֵב, spoken kindly', 'גֹּשִׁי הֲלֹם, Come here'],
    passage: { reference: 'Ruth 2:13–14', href: ruth2 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is You have comforted me and spoken kindly to your servant.',
        lines: [
          { form: 'כִּי נִחַמְתָּנִי וְכִי דִבַּרְתָּ עַל לֵב שִׁפְחָתֶךָ', sound: 'ki ni-kham-ta-ni ve-ki di-bar-ta al lev shif-kha-te-kha', gloss: 'you have comforted me and spoken kindly to your servant' },
        ],
      },
      {
        title: 'The words',
        body: 'At mealtime he says, Come here and eat some bread and dip your morsel in the wine. She ate until she was satisfied, and she had some left over.',
        lines: [
          { form: 'אֲדֹנִי', sound: 'a-do-ni', gloss: 'my lord' },
          { form: 'שִׁפְחָתֶךָ', sound: 'shif-kha-te-kha', gloss: 'your servant' },
          { form: 'גֹּשִׁי הֲלֹם', sound: 'go-shi ha-lom', gloss: 'Come here' },
          { form: 'וְטָבַלְתְּ פִּתֵּךְ', sound: 've-ta-valt pit-tekh', gloss: 'dip your morsel' },
          { form: 'בַּחֹמֶץ', sound: 'ba-kho-mets', gloss: 'in the wine' },
          { form: 'וַתִּשְׂבַּע', sound: 'va-tis-ba', gloss: 'she was satisfied' },
          { form: 'וַתֹּתַר', sound: 'va-to-tar', gloss: 'and she had some left over' },
        ],
      },
      {
        title: 'עַל לֵב is kindly',
        body: 'דִבַּרְתָּ עַל לֵב is you have spoken upon the heart. The English is spoken kindly. לֵב is heart. The reader points דִבַּרְתָּ with no dagesh in the dalet.',
        lines: [
          { form: 'עַל לֵב', sound: 'al lev', gloss: 'kindly', note: 'Upon the heart.' },
          { form: 'דִבַּרְתָּ', sound: 'di-bar-ta', gloss: 'you have spoken' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the kindness line once more.',
        lines: [
          { form: 'דִבַּרְתָּ עַל לֵב', sound: 'di-bar-ta al lev', gloss: 'you have spoken kindly' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the English of דִבַּרְתָּ עַל לֵב?', answer: 'Spoken kindly. Spoken upon the heart.' },
      { prompt: 'What does גֹּשִׁי הֲלֹם mean?', answer: 'Come here.' },
      { prompt: 'What did she dip, and in what?', answer: 'Her morsel in the wine. פִּתֵּךְ בַּחֹמֶץ.' },
    ],
  }
}

function evenAmongTheSheaves(): CourseLesson {
  return {
    slug: 'even-among-the-sheaves',
    title: 'Even among the sheaves',
    aim: 'Hear the ending וּהָ as her.',
    practices: ['תְּלַקֵּט, Let her glean', 'תַכְלִימוּהָ, reproach her'],
    passage: { reference: 'Ruth 2:15–17', href: ruth2 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the instruction. The English is Let her glean even among the sheaves, and do not reproach her.',
        lines: [
          { form: 'גַּם בֵּין הָעֳמָרִים תְּלַקֵּט וְלֹא תַכְלִימוּהָ', sound: 'gam ben ha-o-ma-rim te-la-ket ve-lo takh-li-mu-ha', gloss: 'Let her glean even among the sheaves, and do not reproach her' },
        ],
      },
      {
        title: 'The words',
        body: 'Pull out some from the bundles for her and leave it for her to glean, and do not rebuke her. She gleaned until evening, and it was about an ephah of barley.',
        lines: [
          { form: 'שֹׁל תָּשֹׁלּוּ', sound: 'shol ta-shol-lu', gloss: 'pull out' },
          { form: 'הַצְּבָתִים', sound: 'ha-tse-va-tim', gloss: 'the bundles' },
          { form: 'וְלֹא תִגְעֲרוּ', sound: 've-lo tig-a-ru', gloss: 'and do not rebuke her', note: 'No dagesh in the tav.' },
          { form: 'עַד הָעָרֶב', sound: 'ad ha-a-rev', gloss: 'until evening' },
          { form: 'כְּאֵיפָה שְׂעֹרִים', sound: 'ke-e-fa se-o-rim', gloss: 'about an ephah of barley' },
        ],
      },
      {
        title: 'וּהָ is her',
        body: 'תַכְלִימוּהָ is reproach her. The ending וּהָ is her. You have heard הוּ as him. This is her. Do not reproach her.',
        lines: [
          { form: 'וְלֹא תַכְלִימוּהָ', sound: 've-lo takh-li-mu-ha', gloss: 'and do not reproach her', note: 'וּהָ is her.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the sheaves line once more.',
        lines: [
          { form: 'תְּלַקֵּט וְלֹא תַכְלִימוּהָ', sound: 'te-la-ket ve-lo takh-li-mu-ha', gloss: 'Let her glean, and do not reproach her' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending on תַכְלִימוּהָ mean?', answer: 'Her. Do not reproach her.' },
      { prompt: 'Where may she glean?', answer: 'Even among the sheaves. בֵּין הָעֳמָרִים.' },
      { prompt: 'How much barley was it?', answer: 'About an ephah. כְּאֵיפָה שְׂעֹרִים.' },
    ],
  }
}

function oneOfOurRedeemers(): CourseLesson {
  return {
    slug: 'one-of-our-redeemers',
    title: 'One of our redeemers',
    aim: 'Hear מִגֹּאֲלֵנוּ as one of our redeemers.',
    practices: ['בָּרוּךְ, blessed', 'מִגֹּאֲלֵנוּ, one of our redeemers'],
    passage: { reference: 'Ruth 2:18–20', href: ruth2 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the blessing. The English is May he be blessed by the LORD, whose kindness has not forsaken the living or the dead!',
        lines: [
          { form: 'בָּרוּךְ הוּא לַיהוָה אֲשֶׁר לֹא עָזַב חַסְדּוֹ', sound: 'ba-rukh hu la-do-nai a-sher lo a-zav khas-do', gloss: 'May he be blessed by the LORD, whose kindness has not forsaken' },
        ],
      },
      {
        title: 'The words',
        body: 'Where did you glean today? The man’s name is Boaz. The man is a close relative, one of our redeemers.',
        lines: [
          { form: 'אֵיפֹה לִקַּטְתְּ', sound: 'e-fo li-kat', gloss: 'Where did you glean' },
          { form: 'וְאָנָה עָשִׂית', sound: 've-a-na a-sit', gloss: 'And where have you worked' },
          { form: 'יְהִי מַכִּירֵךְ בָּרוּךְ', sound: 'ye-hi mak-ki-rekh ba-rukh', gloss: 'Blessed be the man who took notice of you' },
          { form: 'הַחַיִּים וְאֶת הַמֵּתִים', sound: 'ha-khay-yim ve-et ha-me-tim', gloss: 'the living or the dead' },
          { form: 'קָרוֹב', sound: 'ka-rov', gloss: 'a close relative' },
          { form: 'מִגֹּאֲלֵנוּ', sound: 'mi-go-a-le-nu', gloss: 'one of our redeemers' },
        ],
      },
      {
        title: 'מִגֹּאֲלֵנוּ is one of our redeemers',
        body: 'מִגֹּאֲלֵנוּ is one of our redeemers. The English is one of our redeemers. He is a close relative. The kindness has not forsaken the living or the dead.',
        lines: [
          { form: 'מִגֹּאֲלֵנוּ', sound: 'mi-go-a-le-nu', gloss: 'one of our redeemers', href: '/lexicon/H1350' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the redeemer line once more.',
        lines: [
          { form: 'קָרוֹב לָנוּ הָאִישׁ מִגֹּאֲלֵנוּ הוּא', sound: 'ka-rov la-nu ha-ish mi-go-a-le-nu hu', gloss: 'The man is a close relative of ours, one of our redeemers' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is מִגֹּאֲלֵנוּ?', answer: 'One of our redeemers.' },
      { prompt: 'What has not forsaken the living or the dead?', answer: 'His kindness. חַסְדּוֹ.' },
      { prompt: 'What does אֵיפֹה ask?', answer: 'Where. Where did you glean today?' },
    ],
  }
}

function untilTheHarvest(): CourseLesson {
  return {
    slug: 'until-the-harvest',
    title: 'Until the end of the harvest',
    aim: 'Hear וַתִּדְבַּק as she kept close, the story of clinging.',
    practices: ['וַתִּדְבַּק, she kept close', 'טוֹב בִּתִּי, It is good, my daughter'],
    passage: { reference: 'Ruth 2:21–23', href: ruth2 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say Naomi’s word. The English is It is good, my daughter, that you go out with his young women.',
        lines: [
          { form: 'טוֹב בִּתִּי כִּי תֵצְאִי עִם נַעֲרוֹתָיו', sound: 'tov bit-ti ki te-tse-i im na-a-ro-tav', gloss: 'It is good, my daughter, that you go out with his young women' },
        ],
      },
      {
        title: 'The words',
        body: 'Ruth reports that she is to keep close by the young men until they have finished all the harvest. The reader verse ends at אֲשֶׁר. She kept close until the end of the barley and wheat harvests, and she lived with her mother-in-law.',
        lines: [
          { form: 'תִּדְבָּקִין', sound: 'tid-ba-kin', gloss: 'keep close' },
          { form: 'עַד אִם כִּלּוּ', sound: 'ad im kil-lu', gloss: 'until they have finished' },
          { form: 'כָּל הַקָּצִיר', sound: 'kol ha-ka-tsir', gloss: 'all the harvest' },
          { form: 'וְלֹא יִפְגְּעוּ', sound: 've-lo yif-ge-u', gloss: 'lest you be assaulted' },
          { form: 'קְצִיר הַשְּׂעֹרִים', sound: 'ke-tsir ha-se-o-rim', gloss: 'the barley harvest' },
          { form: 'וּקְצִיר הַחִטִּים', sound: 'u-ke-tsir ha-khit-tim', gloss: 'and the wheat harvest' },
        ],
      },
      {
        title: 'She kept close',
        body: 'דָּבְקָה was she clung, in chapter 1. וַתִּדְבַּק is the story: and she kept close. She kept close to the young women of Boaz until the end of the harvests.',
        lines: [
          { form: 'וַתִּדְבַּק', sound: 'va-tid-bak', gloss: 'and she kept close' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say Naomi’s good once more.',
        lines: [
          { form: 'טוֹב בִּתִּי', sound: 'tov bit-ti', gloss: 'It is good, my daughter' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַתִּדְבַּק mean?', answer: 'She kept close. The story form of clung.' },
      { prompt: 'Until when?', answer: 'Until the end of the barley and wheat harvests.' },
      { prompt: 'What does טוֹב בִּתִּי mean?', answer: 'It is good, my daughter.' },
    ],
  }
}

function theThreshingFloor(): CourseLesson {
  return {
    slug: 'the-threshing-floor',
    title: 'At the threshing floor',
    aim: 'Hear גֹּרֶן, the threshing floor, and הֲלֹא as should I not, is not.',
    practices: ['מָנוֹחַ, rest', 'גֹּרֶן, the threshing floor'],
    passage: { reference: 'Ruth 3:1–2', href: ruth3 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the question. The English is My daughter, should I not seek rest for you, that it may be well.',
        lines: [
          { form: 'בִּתִּי הֲלֹא אֲבַקֶּשׁ לָךְ מָנוֹחַ אֲשֶׁר יִיטַב', sound: 'bit-ti ha-lo a-va-kesh le-kha ma-no-akh a-sher yi-tav', gloss: 'My daughter, should I not seek rest for you, that it may be well' },
        ],
      },
      {
        title: 'The words',
        body: 'Is not Boaz our relative? He is winnowing barley tonight at the threshing floor. The reader line of verse 1 ends at יִיטַב.',
        lines: [
          { form: 'מָנוֹחַ', sound: 'ma-no-akh', gloss: 'rest', note: 'The same rest as מְנוּחָה.' },
          { form: 'מֹדַעְתָּנוּ', sound: 'mo-da-ta-nu', gloss: 'our relative' },
          { form: 'זֹרֶה', sound: 'zo-re', gloss: 'winnowing' },
          { form: 'גֹּרֶן', sound: 'go-ren', gloss: 'the threshing floor' },
          { form: 'הַשְּׂעֹרִים', sound: 'ha-se-o-rim', gloss: 'barley' },
          { form: 'הַלָּיְלָה', sound: 'ha-lay-la', gloss: 'tonight' },
        ],
      },
      {
        title: 'גֹּרֶן is the threshing floor',
        body: 'גֹּרֶן is the threshing floor. Tonight he is there, winnowing the barley. הֲלֹא asks should I not, and is not. Should I not seek rest. Is not Boaz our relative.',
        lines: [
          { form: 'גֹּרֶן הַשְּׂעֹרִים', sound: 'go-ren ha-se-o-rim', gloss: 'the threshing floor of the barley' },
          { form: 'הֲלֹא', sound: 'ha-lo', gloss: 'should I not, is not' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the place once more.',
        lines: [
          { form: 'גֹּרֶן הַשְּׂעֹרִים הַלָּיְלָה', sound: 'go-ren ha-se-o-rim ha-lay-la', gloss: 'barley tonight at the threshing floor' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is גֹּרֶן?', answer: 'The threshing floor.' },
      { prompt: 'What does הֲלֹא ask in verse 1?', answer: 'Should I not. Should I not seek rest for you.' },
      { prompt: 'What is he doing tonight?', answer: 'Winnowing barley. זֹרֶה אֶת גֹּרֶן הַשְּׂעֹרִים.' },
    ],
  }
}

function washAndAnoint(): CourseLesson {
  return {
    slug: 'wash-and-anoint',
    title: 'Wash and anoint yourself',
    aim: 'Hear the chain וְרָחַצְתְּ וָסַכְתְּ וְשַׂמְתְּ, and you shall.',
    practices: ['וְרָחַצְתְּ, wash', 'אַל תִּוָּדְעִי, do not make yourself known'],
    passage: { reference: 'Ruth 3:3–4', href: ruth3 },
    status: 'ready',
    notes: [
      {
        title: 'The pointed words',
        body: 'The reader has words without vowels in these two verses. We read the pointed commands: wash, anoint, put on, do not make yourself known, uncover his feet.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the commands. The English is Wash therefore and anoint yourself, and put on.',
        lines: [
          { form: 'וְרָחַצְתְּ וָסַכְתְּ וְשַׂמְתְּ', sound: 've-ra-khatst va-sakh-t ve-samt', gloss: 'Wash and anoint yourself, and put on' },
        ],
      },
      {
        title: 'The words',
        body: 'Do not make yourself known to the man until he has finished eating and drinking. When he lies down, observe the place, go, and uncover his feet. He will tell you what to do.',
        lines: [
          { form: 'אַל תִּוָּדְעִי', sound: 'al tiv-va-de-i', gloss: 'do not make yourself known' },
          { form: 'לֶאֱכֹל וְלִשְׁתּוֹת', sound: 'le-e-khol ve-lish-tot', gloss: 'eating and drinking' },
          { form: 'בְשָׁכְבוֹ', sound: 've-shokh-vo', gloss: 'when he lies down' },
          { form: 'וְגִלִּית מַרְגְּלֹתָיו', sound: 've-gil-lit mar-ge-lo-tav', gloss: 'uncover his feet' },
          { form: 'יַגִּיד', sound: 'yag-gid', gloss: 'he will tell' },
        ],
      },
      {
        title: 'And you shall',
        body: 'וְרָחַצְתְּ is and you shall wash. וָסַכְתְּ is and anoint. וְשַׂמְתְּ is and put on. The ending תְּ is you, a woman. The vav joins them into a chain of what she is to do.',
        lines: [
          { form: 'וְרָחַצְתְּ', sound: 've-ra-khatst', gloss: 'Wash' },
          { form: 'וָסַכְתְּ', sound: 'va-sakh-t', gloss: 'and anoint yourself' },
          { form: 'וְשַׂמְתְּ', sound: 've-samt', gloss: 'and put on' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the chain once more.',
        lines: [
          { form: 'וְרָחַצְתְּ וָסַכְתְּ וְשַׂמְתְּ', sound: 've-ra-khatst va-sakh-t ve-samt', gloss: 'Wash and anoint yourself, and put on' },
        ],
      },
    ],
    checks: [
      { prompt: 'What three commands open the verse?', answer: 'Wash, anoint, and put on. וְרָחַצְתְּ וָסַכְתְּ וְשַׂמְתְּ.' },
      { prompt: 'What must she not do until he has finished eating and drinking?', answer: 'Make herself known to the man. אַל תִּוָּדְעִי.' },
      { prompt: 'What is she to uncover?', answer: 'His feet. מַרְגְּלֹתָיו.' },
    ],
  }
}

function allThatYouSay(): CourseLesson {
  return {
    slug: 'all-that-you-say',
    title: 'All that you say I will do',
    aim: 'Hear אֶעֱשֶׂה, I will do, and בַלָּט, softly.',
    practices: ['אֶעֱשֶׂה, I will do', 'בַלָּט, softly'],
    passage: { reference: 'Ruth 3:5–7', href: ruth3 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the answer. The English is All that you say I will do.',
        lines: [
          { form: 'כֹּל אֲשֶׁר תֹּאמְרִי אֶעֱשֶׂה', sound: 'kol a-sher to-me-ri e-e-se', gloss: 'All that you say I will do' },
        ],
      },
      {
        title: 'The words',
        body: 'She went down to the threshing floor and did as her mother-in-law had commanded. When Boaz had eaten and drunk, and his heart was merry, he lay down. She came softly, uncovered his feet, and lay down.',
        lines: [
          { form: 'וַתֵּרֶד הַגֹּרֶן', sound: 'va-te-red ha-go-ren', gloss: 'she went down to the threshing floor' },
          { form: 'כְּכֹל אֲשֶׁר צִוַּתָּה', sound: 'ke-khol a-sher tsiv-vat-ta', gloss: 'just as she had commanded' },
          { form: 'וַיִּיטַב לִבּוֹ', sound: 'va-yi-tav lib-bo', gloss: 'his heart was merry' },
          { form: 'בִּקְצֵה הָעֲרֵמָה', sound: 'bik-tse ha-a-re-ma', gloss: 'at the end of the heap of grain' },
          { form: 'בַלָּט', sound: 'val-lat', gloss: 'softly' },
          { form: 'וַתִּשְׁכָּב', sound: 'va-tish-kav', gloss: 'and lay down' },
        ],
      },
      {
        title: 'אֶעֱשֶׂה is I will do',
        body: 'תֹּאמְרִי is you say, to a woman. אֶעֱשֶׂה is I will do. The aleph is I. All that you say, I will do. Then the story: she did it, and she came softly.',
        lines: [
          { form: 'אֶעֱשֶׂה', sound: 'e-e-se', gloss: 'I will do' },
          { form: 'בַלָּט', sound: 'val-lat', gloss: 'softly' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say her answer once more.',
        lines: [
          { form: 'כֹּל אֲשֶׁר תֹּאמְרִי אֶעֱשֶׂה', sound: 'kol a-sher to-me-ri e-e-se', gloss: 'All that you say I will do' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֶעֱשֶׂה mean?', answer: 'I will do.' },
      { prompt: 'How did she come?', answer: 'Softly. בַלָּט.' },
      { prompt: 'What was his heart?', answer: 'Merry. וַיִּיטַב לִבּוֹ.' },
    ],
  }
}

function spreadYourWings(): CourseLesson {
  return {
    slug: 'spread-your-wings',
    title: 'Spread your wings',
    aim: 'Hear the request to spread the wing, and גֹאֵל, a redeemer.',
    practices: ['מִי אָתּ, Who are you', 'פָרַשְׂתָּ כְנָפֶךָ, Spread your wings'],
    passage: { reference: 'Ruth 3:8–9', href: ruth3 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say his question. The reader word is מִי אָתּ. The English is Who are you?',
        lines: [
          { form: 'מִי אָתּ', sound: 'mi at', gloss: 'Who are you?' },
        ],
      },
      {
        title: 'The words',
        body: 'At midnight the man was startled. A woman lay at his feet. She answers, I am Ruth, your servant. Spread your wings over your servant, for you are a redeemer.',
        lines: [
          { form: 'בַּחֲצִי הַלַּיְלָה', sound: 'ba-kha-tsi ha-lay-la', gloss: 'At midnight' },
          { form: 'וַיֶּחֱרַד', sound: 'va-ye-khe-rad', gloss: 'was startled' },
          { form: 'שֹׁכֶבֶת', sound: 'sho-khe-vet', gloss: 'lay' },
          { form: 'אָנֹכִי רוּת', sound: 'a-no-khi rut', gloss: 'I am Ruth' },
          { form: 'אֲמָתֶךָ', sound: 'a-ma-te-kha', gloss: 'your servant' },
          { form: 'כְנָפֶךָ', sound: 'khe-na-fe-kha', gloss: 'your wings' },
          { form: 'גֹאֵל אָתָּה', sound: 'go-el a-ta', gloss: 'you are a redeemer', href: '/lexicon/H1350' },
        ],
      },
      {
        title: 'The wing, again',
        body: 'Boaz had spoken of refuge under his wings, כְּנָפָיו. She now says כְנָפֶךָ, your wing. The English is Spread your wings over your servant. The reason is גֹאֵל אָתָּה, for you are a redeemer.',
        lines: [
          { form: 'וּפָרַשְׂתָּ כְנָפֶךָ', sound: 'u-fa-ras-ta khe-na-fe-kha', gloss: 'Spread your wings' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say her name once more.',
        lines: [
          { form: 'אָנֹכִי רוּת אֲמָתֶךָ', sound: 'a-no-khi rut a-ma-te-kha', gloss: 'I am Ruth, your servant' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does מִי אָתּ mean in the English?', answer: 'Who are you?' },
      { prompt: 'What does she ask him to spread?', answer: 'His wings over his servant. כְנָפֶךָ.' },
      { prompt: 'Why? What is he?', answer: 'A redeemer. גֹאֵל אָתָּה.' },
    ],
  }
}

function aWorthyWoman(): CourseLesson {
  return {
    slug: 'a-worthy-woman',
    title: 'A worthy woman',
    aim: 'Hear אֵשֶׁת חַיִל as a worthy woman, beside the worthy man.',
    practices: ['אַל תִּירְאִי, do not fear', 'אֵשֶׁת חַיִל, a worthy woman'],
    passage: { reference: 'Ruth 3:10–11', href: ruth3 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the blessing. The English is May you be blessed by the LORD, my daughter.',
        lines: [
          { form: 'בְּרוּכָה אַתְּ לַיהוָה בִּתִּי', sound: 'be-ru-kha at la-do-nai bit-ti', gloss: 'May you be blessed by the LORD, my daughter' },
        ],
      },
      {
        title: 'The words',
        body: 'This last kindness is greater than the first. She has not gone after young men, whether poor or rich. All the gate of his people knows that she is a worthy woman.',
        lines: [
          { form: 'חַסְדֵּךְ הָאַחֲרוֹן', sound: 'khas-dekh ha-a-kha-ron', gloss: 'this last kindness' },
          { form: 'מִן הָרִאשׁוֹן', sound: 'min ha-ri-shon', gloss: 'greater than the first' },
          { form: 'הַבַּחוּרִים', sound: 'ha-ba-khu-rim', gloss: 'young men' },
          { form: 'אִם דַּל וְאִם עָשִׁיר', sound: 'im dal ve-im a-shir', gloss: 'whether poor or rich' },
          { form: 'אַל תִּירְאִי', sound: 'al ti-ri', gloss: 'do not fear' },
          { form: 'שַׁעַר עַמִּי', sound: 'sha-ar am-mi', gloss: 'my fellow townsmen', note: 'The gate of my people.' },
          { form: 'אֵשֶׁת חַיִל', sound: 'e-shet kha-yil', gloss: 'a worthy woman' },
        ],
      },
      {
        title: 'אֵשֶׁת חַיִל',
        body: 'גִּבּוֹר חַיִל was a worthy man, Boaz. אֵשֶׁת חַיִל is a worthy woman. The same חַיִל, worth. All the gate of his people knows it. אַל תִּירְאִי is do not fear.',
        lines: [
          { form: 'אֵשֶׁת חַיִל', sound: 'e-shet kha-yil', gloss: 'a worthy woman', href: '/lexicon/H2428' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the name of her worth once more.',
        lines: [
          { form: 'אֵשֶׁת חַיִל אָתְּ', sound: 'e-shet kha-yil at', gloss: 'you are a worthy woman' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is אֵשֶׁת חַיִל?', answer: 'A worthy woman.' },
      { prompt: 'What is אַל תִּירְאִי?', answer: 'Do not fear.' },
      { prompt: 'Which kindness is greater?', answer: 'This last kindness, greater than the first. חַסְדֵּךְ הָאַחֲרוֹן מִן הָרִאשׁוֹן.' },
    ],
  }
}

function asTheLordLives(): CourseLesson {
  return {
    slug: 'as-the-lord-lives',
    title: 'As the LORD lives',
    aim: 'Hear the oath חַי יְהוָה, and a nearer redeemer.',
    practices: ['גֹּאֵל קָרוֹב, a redeemer nearer', 'חַי יְהוָה, as the LORD lives'],
    passage: { reference: 'Ruth 3:12–13', href: ruth3 },
    status: 'ready',
    notes: [
      {
        title: 'The pointed words',
        body: 'Before גֹאֵל אָנֹכִי the reader has a word of two consonants and no vowels. We read the pointed words: there is a redeemer nearer than I, and the oath.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the oath. The English is As the LORD lives, I will redeem you.',
        lines: [
          { form: 'וּגְאַלְתִּיךְ אָנֹכִי חַי יְהוָה', sound: 'u-ge-al-tikh a-no-khi khai a-do-nai', gloss: 'I will redeem you, as the LORD lives' },
        ],
      },
      {
        title: 'The words',
        body: 'There is a redeemer nearer than I. Remain tonight. In the morning, if he will redeem you, good. If he is not willing, Boaz will. Lie down until the morning.',
        lines: [
          { form: 'גֹּאֵל קָרוֹב מִמֶּנִּי', sound: 'go-el ka-rov mi-men-ni', gloss: 'a redeemer nearer than I' },
          { form: 'לִינִי הַלַּיְלָה', sound: 'li-ni ha-lay-la', gloss: 'Remain tonight' },
          { form: 'אִם יִגְאָלֵךְ טוֹב יִגְאָל', sound: 'im yig-a-lekh tov yig-al', gloss: 'if he will redeem you, good; let him do it' },
          { form: 'וְאִם לֹא יַחְפֹּץ', sound: 've-im lo yakh-pots', gloss: 'But if he is not willing' },
          { form: 'שִׁכְבִי עַד הַבֹּקֶר', sound: 'shikh-vi ad ha-bo-ker', gloss: 'Lie down until the morning' },
        ],
      },
      {
        title: 'חַי יְהוָה',
        body: 'חַי יְהוָה is as the LORD lives. It is the oath. Under it he says וּגְאַלְתִּיךְ, I will redeem you. The ךְ is you, the woman.',
        lines: [
          { form: 'חַי יְהוָה', sound: 'khai a-do-nai', gloss: 'as the LORD lives' },
          { form: 'וּגְאַלְתִּיךְ', sound: 'u-ge-al-tikh', gloss: 'I will redeem you' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the oath once more.',
        lines: [
          { form: 'חַי יְהוָה', sound: 'khai a-do-nai', gloss: 'as the LORD lives' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does חַי יְהוָה mean?', answer: 'As the LORD lives.' },
      { prompt: 'Who else is there?', answer: 'A redeemer nearer than I. גֹּאֵל קָרוֹב מִמֶּנִּי.' },
      { prompt: 'What will Boaz do if the other man will not?', answer: 'He will redeem her. וּגְאַלְתִּיךְ אָנֹכִי.' },
    ],
  }
}

function sixMeasures(): CourseLesson {
  return {
    slug: 'six-measures',
    title: 'Six measures of barley',
    aim: 'Hear הָבִי, Bring, a command to a woman, and six measures.',
    practices: ['אַל יִוָּדַע, Let it not be known', 'שֵׁשׁ שְׂעֹרִים, six measures of barley'],
    passage: { reference: 'Ruth 3:14–15', href: ruth3 },
    status: 'ready',
    notes: [
      {
        title: 'The pointed words',
        body: 'Two words in verse 14 have no vowels. We read the pointed line: she arose, a man could recognize his neighbor, and Let it not be known.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the command. The English is Bring the garment you are wearing and hold it out.',
        lines: [
          { form: 'הָבִי הַמִּטְפַּחַת אֲשֶׁר עָלַיִךְ וְאֶחֳזִי', sound: 'ha-vi ha-mit-pa-khat a-sher a-la-yikh ve-e-kho-zi', gloss: 'Bring the garment you are wearing and hold it out' },
        ],
      },
      {
        title: 'The words',
        body: 'Let it not be known that the woman came to the threshing floor. He measured six measures of barley and put it on her. Then she went into the city.',
        lines: [
          { form: 'יַכִּיר אִישׁ אֶת רֵעֵהוּ', sound: 'yak-kir ish et re-e-hu', gloss: 'one could recognize another' },
          { form: 'אַל יִוָּדַע', sound: 'al yiv-va-da', gloss: 'Let it not be known' },
          { form: 'שֵׁשׁ שְׂעֹרִים', sound: 'shesh se-o-rim', gloss: 'six measures of barley', note: 'Sin, so s.' },
          { form: 'וַיָּשֶׁת עָלֶיהָ', sound: 'va-ya-shet a-le-ha', gloss: 'and put it on her' },
          { form: 'וַיָּבֹא הָעִיר', sound: 'va-ya-vo ha-ir', gloss: 'Then she went into the city' },
        ],
      },
      {
        title: 'הָבִי is Bring',
        body: 'הָבִי is Bring, said to a woman. וְאֶחֳזִי is and hold it out, the same you. She held it, and he measured six measures of barley.',
        lines: [
          { form: 'הָבִי', sound: 'ha-vi', gloss: 'Bring' },
          { form: 'וְאֶחֳזִי', sound: 've-e-kho-zi', gloss: 'and hold it out' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the measure once more.',
        lines: [
          { form: 'שֵׁשׁ שְׂעֹרִים', sound: 'shesh se-o-rim', gloss: 'six measures of barley' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הָבִי mean?', answer: 'Bring. A command to her.' },
      { prompt: 'How much barley?', answer: 'Six measures. שֵׁשׁ שְׂעֹרִים.' },
      { prompt: 'What must not be known?', answer: 'That the woman came to the threshing floor. אַל יִוָּדַע.' },
    ],
  }
}

function howDidYouFare(): CourseLesson {
  return {
    slug: 'how-did-you-fare',
    title: 'How did you fare?',
    aim: 'Hear מִי אַתְּ as the English How did you fare, and כִּי אִם as but.',
    practices: ['מִי אַתְּ בִּתִּי, How did you fare, my daughter', 'כִּי אִם, but'],
    passage: { reference: 'Ruth 3:16–18', href: ruth3 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the question. The words are מִי אַתְּ בִּתִּי. The English is How did you fare, my daughter?',
        lines: [
          { form: 'מִי אַתְּ בִּתִּי', sound: 'mi at bit-ti', gloss: 'How did you fare, my daughter?' },
        ],
      },
      {
        title: 'The words',
        body: 'These six measures of barley he gave her, for she must not go back empty-handed. Wait, until you learn how the matter turns out. The man will not rest but will settle the matter today.',
        lines: [
          { form: 'שֵׁשׁ הַשְּׂעֹרִים', sound: 'shesh ha-se-o-rim', gloss: 'These six measures of barley' },
          { form: 'אַל תָּבוֹאִי רֵיקָם', sound: 'al ta-vo-i re-kam', gloss: 'You must not go back empty-handed' },
          { form: 'שְׁבִי בִתִּי', sound: 'she-vi vit-ti', gloss: 'Wait, my daughter' },
          { form: 'אֵיךְ יִפֹּל דָּבָר', sound: 'ekh yip-pol da-var', gloss: 'how the matter turns out' },
          { form: 'לֹא יִשְׁקֹט', sound: 'lo yish-kot', gloss: 'will not rest' },
          { form: 'כִּלָּה הַדָּבָר', sound: 'kil-la ha-da-var', gloss: 'will settle the matter' },
        ],
      },
      {
        title: 'כִּי אִם is but',
        body: 'לֹא יִשְׁקֹט is he will not rest. כִּי אִם כִּלָּה הַדָּבָר הַיּוֹם is but he will settle the matter today. כִּי אִם is the but of that sentence. רֵיקָם is empty-handed, the empty of chapter 1.',
        lines: [
          { form: 'כִּי אִם', sound: 'ki im', gloss: 'but' },
          { form: 'כִּי אִם כִּלָּה הַדָּבָר הַיּוֹם', sound: 'ki im kil-la ha-da-var ha-yom', gloss: 'but will settle the matter today' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the waiting line once more.',
        lines: [
          { form: 'שְׁבִי בִתִּי', sound: 'she-vi vit-ti', gloss: 'Wait, my daughter' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the English of מִי אַתְּ בִּתִּי?', answer: 'How did you fare, my daughter?' },
      { prompt: 'What does כִּי אִם do in verse 18?', answer: 'It is the but. He will not rest, but will settle the matter today.' },
      { prompt: 'How was she not to go back?', answer: 'Empty-handed. רֵיקָם.' },
    ],
  }
}

function turnAsideFriend(): CourseLesson {
  return {
    slug: 'turn-aside-friend',
    title: 'Turn aside, friend',
    aim: 'Hear פְּלֹנִי אַלְמֹנִי as friend, and the request he on סוּרָה.',
    practices: ['סוּרָה שְׁבָה, Turn aside, sit down', 'פְּלֹנִי אַלְמֹנִי, friend'],
    passage: { reference: 'Ruth 4:1–2', href: ruth4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the call. The English is Turn aside, friend; sit down here.',
        lines: [
          { form: 'סוּרָה שְׁבָה פֹּה פְּלֹנִי אַלְמֹנִי', sound: 'su-ra she-va po pe-lo-ni al-mo-ni', gloss: 'Turn aside, friend; sit down here' },
        ],
      },
      {
        title: 'The words',
        body: 'Boaz had gone up to the gate and sat down. The redeemer came by. Boaz took ten men of the elders of the city.',
        lines: [
          { form: 'הַשַּׁעַר', sound: 'ha-sha-ar', gloss: 'the gate' },
          { form: 'הַגֹּאֵל', sound: 'ha-go-el', gloss: 'the redeemer', href: '/lexicon/H1350' },
          { form: 'עֹבֵר', sound: 'o-ver', gloss: 'came by' },
          { form: 'עֲשָׂרָה אֲנָשִׁים', sound: 'a-sa-ra a-na-shim', gloss: 'ten men' },
          { form: 'מִזִּקְנֵי הָעִיר', sound: 'mi-zik-ney ha-ir', gloss: 'of the elders of the city' },
          { form: 'שְׁבוּ פֹה', sound: 'she-vu fo', gloss: 'Sit down here' },
        ],
      },
      {
        title: 'The he of the request, again',
        body: 'סוּרָה is turn aside. שְׁבָה is sit down. The he at the end is the request, as on Tell us. פְּלֹנִי אַלְמֹנִי is the name he uses, and the English is friend.',
        lines: [
          { form: 'סוּרָה', sound: 'su-ra', gloss: 'Turn aside' },
          { form: 'שְׁבָה', sound: 'she-va', gloss: 'sit down' },
          { form: 'פְּלֹנִי אַלְמֹנִי', sound: 'pe-lo-ni al-mo-ni', gloss: 'friend' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the call once more.',
        lines: [
          { form: 'סוּרָה שְׁבָה פֹּה', sound: 'su-ra she-va po', gloss: 'Turn aside, sit down here' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the English of פְּלֹנִי אַלְמֹנִי?', answer: 'Friend.' },
      { prompt: 'What do סוּרָה and שְׁבָה mean?', answer: 'Turn aside, and sit down. The he is the request.' },
      { prompt: 'How many elders did he take?', answer: 'Ten men of the elders of the city. עֲשָׂרָה אֲנָשִׁים מִזִּקְנֵי הָעִיר.' },
    ],
  }
}

function buyIt(): CourseLesson {
  return {
    slug: 'buy-it',
    title: 'Buy it',
    aim: 'Hear קְנֵה, Buy, and אֶגְאָל, I will redeem.',
    practices: ['קְנֵה, Buy', 'אָנֹכִי אֶגְאָל, I will redeem it'],
    passage: { reference: 'Ruth 4:3–4', href: ruth4 },
    status: 'ready',
    notes: [
      {
        title: 'The pointed words',
        body: 'One word in verse 4 has no vowels. We read the pointed words: Buy, redeem, and I will redeem it.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the offer. The English is Naomi is selling the parcel of land that belonged to our relative Elimelech.',
        lines: [
          { form: 'חֶלְקַת הַשָּׂדֶה אֲשֶׁר לְאָחִינוּ לֶאֱלִימֶלֶךְ', sound: 'khel-kat ha-sa-de a-sher le-a-khi-nu le-e-li-me-lekh', gloss: 'the parcel of land that belonged to our relative Elimelech' },
        ],
      },
      {
        title: 'The words',
        body: 'Buy it in the presence of those sitting here and in the presence of the elders. If you will redeem it, redeem it. There is no one besides you to redeem it, and I come after you. He said, I will redeem it.',
        lines: [
          { form: 'מָכְרָה נָעֳמִי', sound: 'ma-khe-ra na-o-mi', gloss: 'Naomi is selling' },
          { form: 'קְנֵה', sound: 'ke-ne', gloss: 'Buy' },
          { form: 'אִם תִּגְאַל גְּאָל', sound: 'im tig-al ge-al', gloss: 'If you will redeem it, redeem it' },
          { form: 'אֵין זוּלָתְךָ', sound: 'en zu-la-te-kha', gloss: 'there is no one besides you' },
          { form: 'אָנֹכִי אֶגְאָל', sound: 'a-no-khi eg-al', gloss: 'I will redeem it' },
        ],
      },
      {
        title: 'Redeem, and I will redeem',
        body: 'גְּאָל is redeem, the command. אֶגְאָל is I will redeem. The aleph is I. He answers אָנֹכִי אֶגְאָל, I will redeem it.',
        lines: [
          { form: 'גְּאָל', sound: 'ge-al', gloss: 'redeem' },
          { form: 'אֶגְאָל', sound: 'eg-al', gloss: 'I will redeem' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say his answer once more.',
        lines: [
          { form: 'אָנֹכִי אֶגְאָל', sound: 'a-no-khi eg-al', gloss: 'I will redeem it' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is Naomi selling?', answer: 'The parcel of land that belonged to Elimelech.' },
      { prompt: 'What does גְּאָל mean?', answer: 'Redeem. If you will redeem it, redeem it.' },
      { prompt: 'What does the redeemer answer?', answer: 'I will redeem it. אָנֹכִי אֶגְאָל.' },
    ],
  }
}

function theNameOfTheDead(): CourseLesson {
  return {
    slug: 'the-name-of-the-dead',
    title: 'The name of the dead',
    aim: 'Hear לְהָקִים as to perpetuate, to raise up the name.',
    practices: ['לְהָקִים שֵׁם הַמֵּת, to perpetuate the name of the dead', 'לֹא אוּכַל, I cannot'],
    passage: { reference: 'Ruth 4:5–6', href: ruth4 },
    status: 'ready',
    notes: [
      {
        title: 'The pointed words',
        body: 'Each of these verses has a word without vowels. We read the pointed words: Ruth the Moabite, to perpetuate the name of the dead, and I cannot redeem it.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the purpose. The English is in order to perpetuate the name of the dead in his inheritance.',
        lines: [
          { form: 'לְהָקִים שֵׁם הַמֵּת עַל נַחֲלָתוֹ', sound: 'le-ha-kim shem ha-met al na-kha-la-to', gloss: 'to perpetuate the name of the dead in his inheritance' },
        ],
      },
      {
        title: 'The words',
        body: 'The day you buy the field from the hand of Naomi, you also acquire Ruth the Moabite, the widow of the dead. The redeemer says he cannot, lest he impair his own inheritance. The pointed close of verse 6 is כִּי לֹא אוּכַל לִגְאֹל, for I cannot redeem it.',
        lines: [
          { form: 'רוּת הַמּוֹאֲבִיָּה', sound: 'rut ha-mo-a-vi-ya', gloss: 'Ruth the Moabite' },
          { form: 'אֵשֶׁת הַמֵּת', sound: 'e-shet ha-met', gloss: 'the widow of the dead' },
          { form: 'לֹא אוּכַל', sound: 'lo u-khal', gloss: 'I cannot' },
          { form: 'פֶּן אַשְׁחִית', sound: 'pen ash-khit', gloss: 'lest I impair' },
          { form: 'נַחֲלָתִי', sound: 'na-kha-la-ti', gloss: 'my own inheritance' },
          { form: 'גְּאַל לְךָ אַתָּה', sound: 'ge-al le-kha at-ta', gloss: 'Take my right of redemption yourself' },
          { form: 'לִגְאֹל', sound: 'lig-ol', gloss: 'to redeem' },
        ],
      },
      {
        title: 'לְהָקִים is to perpetuate',
        body: 'לְהָקִים is to raise up, and the English is to perpetuate. The name of the dead, on his inheritance. That is why Ruth is named with the field.',
        lines: [
          { form: 'לְהָקִים', sound: 'le-ha-kim', gloss: 'to perpetuate' },
          { form: 'שֵׁם הַמֵּת', sound: 'shem ha-met', gloss: 'the name of the dead' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the purpose once more.',
        lines: [
          { form: 'לְהָקִים שֵׁם הַמֵּת', sound: 'le-ha-kim shem ha-met', gloss: 'to perpetuate the name of the dead' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does לְהָקִים שֵׁם הַמֵּת mean?', answer: 'To perpetuate the name of the dead.' },
      { prompt: 'Why does the nearer redeemer refuse?', answer: 'He cannot, lest he impair his own inheritance. לֹא אוּכַל.' },
      { prompt: 'What does he tell Boaz?', answer: 'Take it yourself. גְּאַל אַתָּה. For I cannot redeem it.' },
    ],
  }
}

function hisSandal(): CourseLesson {
  return {
    slug: 'his-sandal',
    title: 'He drew off his sandal',
    aim: 'Hear נַעֲלוֹ, his sandal, the attestation in Israel.',
    practices: ['נַעֲלוֹ, his sandal', 'הַתְּעוּדָה, the manner of attesting'],
    passage: { reference: 'Ruth 4:7–8', href: ruth4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the custom. The English is To confirm a transaction, the one drew off his sandal and gave it to the other.',
        lines: [
          { form: 'שָׁלַף אִישׁ נַעֲלוֹ וְנָתַן לְרֵעֵהוּ', sound: 'sha-laf ish na-a-lo ve-na-tan le-re-e-hu', gloss: 'the one drew off his sandal and gave it to the other' },
        ],
      },
      {
        title: 'The words',
        body: 'This was the custom in former times in Israel concerning redeeming and exchanging. So the redeemer said, Buy it for yourself, and he drew off his sandal.',
        lines: [
          { form: 'לְפָנִים', sound: 'le-fa-nim', gloss: 'in former times' },
          { form: 'הַגְּאוּלָּה', sound: 'ha-ge-u-la', gloss: 'redeeming' },
          { form: 'הַתְּמוּרָה', sound: 'ha-te-mu-ra', gloss: 'exchanging' },
          { form: 'לְקַיֵּם כָּל דָּבָר', sound: 'le-ka-yem kol da-var', gloss: 'to confirm a transaction' },
          { form: 'הַתְּעוּדָה', sound: 'ha-te-u-da', gloss: 'the manner of attesting' },
          { form: 'קְנֵה', sound: 'ke-ne', gloss: 'Buy it for yourself' },
        ],
      },
      {
        title: 'נַעֲלוֹ is his sandal',
        body: 'נַעֲלוֹ is his sandal. The וֹ is his. He draws it off and gives it to the other. That is the attestation in Israel. Then the story is short: Buy it, and he drew off his sandal.',
        lines: [
          { form: 'נַעֲלוֹ', sound: 'na-a-lo', gloss: 'his sandal', href: '/lexicon/H5275' },
          { form: 'וַיִּשְׁלֹף', sound: 'va-yish-lof', gloss: 'and he drew off' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the sandal line once more.',
        lines: [
          { form: 'וַיִּשְׁלֹף נַעֲלוֹ', sound: 'va-yish-lof na-a-lo', gloss: 'he drew off his sandal' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is נַעֲלוֹ?', answer: 'His sandal.' },
      { prompt: 'What did drawing it off confirm?', answer: 'A transaction. The manner of attesting in Israel.' },
      { prompt: 'What did the redeemer say to Boaz?', answer: 'Buy it for yourself. קְנֵה.' },
    ],
  }
}

function youAreWitnesses(): CourseLesson {
  return {
    slug: 'you-are-witnesses',
    title: 'You are witnesses',
    aim: 'Hear עֵדִים אַתֶּם, You are witnesses.',
    practices: ['עֵדִים, witnesses', 'קָנִיתִי, I have bought'],
    passage: { reference: 'Ruth 4:9–10', href: ruth4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the declaration. The English is You are witnesses this day.',
        lines: [
          { form: 'עֵדִים אַתֶּם הַיּוֹם', sound: 'e-dim at-tem ha-yom', gloss: 'You are witnesses this day' },
        ],
      },
      {
        title: 'The words',
        body: 'He has bought from the hand of Naomi all that belonged to Elimelech and all that belonged to Chilion and to Mahlon. Also Ruth the Moabite, the widow of Mahlon, to be his wife, so that the name of the dead may not be cut off.',
        lines: [
          { form: 'קָנִיתִי', sound: 'ka-ni-ti', gloss: 'I have bought', note: 'The ending תִי is I. No dagesh in the tav.' },
          { form: 'לֶאֱלִימֶלֶךְ', sound: 'le-e-li-me-lekh', gloss: 'to Elimelech' },
          { form: 'לְכִלְיוֹן וּמַחְלוֹן', sound: 'le-khil-yon u-makh-lon', gloss: 'to Chilion and to Mahlon' },
          { form: 'אֵשֶׁת מַחְלוֹן', sound: 'e-shet makh-lon', gloss: 'the widow of Mahlon' },
          { form: 'לְאִשָּׁה', sound: 'le-i-sha', gloss: 'to be my wife' },
          { form: 'וְלֹא יִכָּרֵת', sound: 've-lo yik-ka-ret', gloss: 'may not be cut off' },
        ],
      },
      {
        title: 'עֵדִים are witnesses',
        body: 'עֵדִים is witnesses. אַתֶּם is you, the men at the gate. You are witnesses this day. He says it twice, once for the field and once for Ruth.',
        lines: [
          { form: 'עֵדִים', sound: 'e-dim', gloss: 'witnesses', href: '/lexicon/H5707' },
          { form: 'אַתֶּם', sound: 'at-tem', gloss: 'you' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the declaration once more.',
        lines: [
          { form: 'עֵדִים אַתֶּם הַיּוֹם', sound: 'e-dim at-tem ha-yom', gloss: 'You are witnesses this day' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does עֵדִים אַתֶּם mean?', answer: 'You are witnesses.' },
      { prompt: 'What has he bought besides the field?', answer: 'Ruth the Moabite, the widow of Mahlon, to be his wife.' },
      { prompt: 'What must not be cut off?', answer: 'The name of the dead, from among his brothers and from the gate of his native place.' },
    ],
  }
}

function likeRachelAndLeah(): CourseLesson {
  return {
    slug: 'like-rachel-and-leah',
    title: 'Like Rachel and Leah',
    aim: 'Hear כְּ as like, in the blessing at the gate.',
    practices: ['כְּרָחֵל וּכְלֵאָה, like Rachel and Leah', 'כְּבֵית פֶּרֶץ, like the house of Perez'],
    passage: { reference: 'Ruth 4:11–12', href: ruth4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the blessing. The English is May the LORD make the woman like Rachel and Leah.',
        lines: [
          { form: 'יִתֵּן יְהוָה אֶת הָאִשָּׁה הַבָּאָה אֶל בֵּיתְךָ כְּרָחֵל וּכְלֵאָה', sound: 'yit-ten a-do-nai et ha-i-sha ha-ba-a el be-te-kha ke-ra-khel u-khe-le-a', gloss: 'May the LORD make the woman who is coming into your house like Rachel and Leah' },
        ],
      },
      {
        title: 'The words',
        body: 'We are witnesses. May you act worthily in Ephrathah and be renowned in Bethlehem, and may your house be like the house of Perez, whom Tamar bore to Judah.',
        lines: [
          { form: 'עֵדִים', sound: 'e-dim', gloss: 'We are witnesses' },
          { form: 'בָּנוּ', sound: 'ba-nu', gloss: 'built up' },
          { form: 'בֵּית יִשְׂרָאֵל', sound: 'bet yis-ra-el', gloss: 'the house of Israel' },
          { form: 'וַעֲשֵׂה חַיִל', sound: 'va-a-se kha-yil', gloss: 'May you act worthily' },
          { form: 'בְּאֶפְרָתָה', sound: 'be-ef-ra-ta', gloss: 'in Ephrathah' },
          { form: 'פֶּרֶץ', sound: 'pe-rets', gloss: 'Perez' },
          { form: 'תָמָר', sound: 'ta-mar', gloss: 'Tamar' },
          { form: 'לִיהוּדָה', sound: 'li-hu-da', gloss: 'to Judah' },
        ],
      },
      {
        title: 'כְּ is like',
        body: 'כְּרָחֵל is like Rachel. וּכְלֵאָה is and like Leah. כְּבֵית פֶּרֶץ is like the house of Perez. The prefix כְּ is like. You met it as according to, in כִּדְבַר. Here it is like.',
        lines: [
          { form: 'כְּרָחֵל וּכְלֵאָה', sound: 'ke-ra-khel u-khe-le-a', gloss: 'like Rachel and Leah' },
          { form: 'כְּבֵית פֶּרֶץ', sound: 'ke-vet pe-rets', gloss: 'like the house of Perez' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the like line once more.',
        lines: [
          { form: 'כְּרָחֵל וּכְלֵאָה', sound: 'ke-ra-khel u-khe-le-a', gloss: 'like Rachel and Leah' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does כְּ mean in כְּרָחֵל?', answer: 'Like. Like Rachel and like Leah.' },
      { prompt: 'Whose house is the blessing compared with?', answer: 'The house of Perez, whom Tamar bore to Judah.' },
      { prompt: 'What do the people say they are?', answer: 'Witnesses. עֵדִים.' },
    ],
  }
}

function sheBoreASon(): CourseLesson {
  return {
    slug: 'she-bore-a-son',
    title: 'She bore a son',
    aim: 'Hear וַתֵּלֶד בֵּן, she bore a son, and better than seven sons.',
    practices: ['וַתֵּלֶד בֵּן, she bore a son', 'טוֹבָה מִשִּׁבְעָה בָּנִים, better than seven sons'],
    passage: { reference: 'Ruth 4:13–15', href: ruth4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is So Boaz took Ruth, and she became his wife, and she bore a son.',
        lines: [
          { form: 'וַיִּקַּח בֹּעַז אֶת רוּת וַתְּהִי לוֹ לְאִשָּׁה וַיָּבֹא אֵלֶיהָ וַיִּתֵּן יְהוָה לָהּ הֵרָיוֹן וַתֵּלֶד בֵּן', sound: 'va-yik-kakh bo-az et rut va-te-hi lo le-i-sha va-ya-vo e-le-ha va-yit-ten a-do-nai la he-ra-yon va-te-led ben', gloss: 'Boaz took Ruth, and she became his wife, and he went in to her, and the LORD gave her conception, and she bore a son' },
        ],
      },
      {
        title: 'The words',
        body: 'The LORD gave her conception. Blessed be the LORD, who has not left Naomi this day without a redeemer. The child will be a restorer of life. The daughter-in-law who loves her is better to her than seven sons.',
        lines: [
          { form: 'הֵרָיוֹן', sound: 'he-ra-yon', gloss: 'conception' },
          { form: 'בָּרוּךְ יְהוָה', sound: 'ba-rukh a-do-nai', gloss: 'Blessed be the LORD' },
          { form: 'לֹא הִשְׁבִּית לָךְ גֹּאֵל', sound: 'lo hish-bit le-kha go-el', gloss: 'has not left you without a redeemer' },
          { form: 'לְמֵשִׁיב נֶפֶשׁ', sound: 'le-me-shiv ne-fesh', gloss: 'a restorer of life' },
          { form: 'שֵׂיבָתֵךְ', sound: 'se-va-tekh', gloss: 'your old age', note: 'Sin, so s.' },
          { form: 'מִשִּׁבְעָה בָּנִים', sound: 'mi-shiv-a ba-nim', gloss: 'than seven sons' },
        ],
      },
      {
        title: 'Better than seven',
        body: 'טוֹבָה is she is good, better. מִשִּׁבְעָה is than seven. The מִ is than, as in better to die than to live. She is better to you than seven sons, and she has given birth to him.',
        lines: [
          { form: 'טוֹבָה לָךְ מִשִּׁבְעָה בָּנִים', sound: 'to-va le-kha mi-shiv-a ba-nim', gloss: 'better than seven sons' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the birth line once more.',
        lines: [
          { form: 'וַתֵּלֶד בֵּן', sound: 'va-te-led ben', gloss: 'and she bore a son' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַתֵּלֶד בֵּן mean?', answer: 'She bore a son.' },
      { prompt: 'What is the English of טוֹבָה מִשִּׁבְעָה בָּנִים?', answer: 'Better than seven sons. The מִ is than.' },
      { prompt: 'What has the LORD not done this day?', answer: 'He has not left Naomi without a redeemer. לֹא הִשְׁבִּית גֹּאֵל.' },
    ],
  }
}

function theyNamedHimObed(): CourseLesson {
  return {
    slug: 'they-named-him-obed',
    title: 'They named him Obed',
    aim: 'Hear the name עוֹבֵד, and אֲבִי as the father of.',
    practices: ['לְאֹמֶנֶת, his nurse', 'עוֹבֵד, Obed'],
    passage: { reference: 'Ruth 4:16–17', href: ruth4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the naming. The English is They named him Obed. He was the father of Jesse, the father of David.',
        lines: [
          { form: 'וַתִּקְרֶאנָה שְׁמוֹ עוֹבֵד הוּא אֲבִי יִשַׁי אֲבִי דָוִד', sound: 'va-tik-re-na shmo o-ved hu a-vi yi-shai a-vi da-vid', gloss: 'They named him Obed. He was the father of Jesse, the father of David' },
        ],
      },
      {
        title: 'The words',
        body: 'Naomi took the child and laid him on her lap and became his nurse. The women of the neighborhood said, A son has been born to Naomi. The reader points דָוִד here with no dagesh in the dalet.',
        lines: [
          { form: 'הַיֶּלֶד', sound: 'ha-ye-led', gloss: 'the child' },
          { form: 'וַתְּשִׁתֵהוּ', sound: 'va-te-shi-te-hu', gloss: 'and laid him', note: 'הוּ is him.' },
          { form: 'בְחֵיקָהּ', sound: 've-khe-kah', gloss: 'on her lap' },
          { form: 'לְאֹמֶנֶת', sound: 'le-o-me-net', gloss: 'his nurse' },
          { form: 'יֻלַּד בֵּן', sound: 'yul-lad ben', gloss: 'A son has been born' },
          { form: 'עוֹבֵד', sound: 'o-ved', gloss: 'Obed', href: '/lexicon/H5744' },
          { form: 'יִשַׁי', sound: 'yi-shai', gloss: 'Jesse', href: '/lexicon/H3448' },
          { form: 'דָוִד', sound: 'da-vid', gloss: 'David', note: 'No dagesh in the dalet in this verse.' },
        ],
      },
      {
        title: 'אֲבִי is the father of',
        body: 'הוּא אֲבִי יִשַׁי is he was the father of Jesse. אֲבִי דָוִד is the father of David. The name they give is עוֹבֵד, Obed. The women say a son has been born to Naomi.',
        lines: [
          { form: 'אֲבִי', sound: 'a-vi', gloss: 'the father of' },
          { form: 'עוֹבֵד', sound: 'o-ved', gloss: 'Obed' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line of the fathers once more.',
        lines: [
          { form: 'אֲבִי יִשַׁי אֲבִי דָוִד', sound: 'a-vi yi-shai a-vi da-vid', gloss: 'the father of Jesse, the father of David' },
        ],
      },
    ],
    checks: [
      { prompt: 'What name did they give him?', answer: 'Obed. עוֹבֵד.' },
      { prompt: 'Whose father was he?', answer: 'The father of Jesse, the father of David.' },
      { prompt: 'What did Naomi become?', answer: 'His nurse. לְאֹמֶנֶת. She laid him on her lap.' },
    ],
  }
}

function theseAreTheGenerations(): CourseLesson {
  return {
    slug: 'these-are-the-generations',
    title: 'These are the generations',
    aim: 'Hear הוֹלִיד, he fathered, down to David.',
    practices: ['תּוֹלְדוֹת, the generations', 'הוֹלִיד, fathered'],
    passage: { reference: 'Ruth 4:18–22', href: ruth4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the heading. The English is Now these are the generations of Perez.',
        lines: [
          { form: 'וְאֵלֶּה תּוֹלְדוֹת פָּרֶץ', sound: 've-el-le to-le-dot pa-rets', gloss: 'Now these are the generations of Perez' },
        ],
      },
      {
        title: 'The words',
        body: 'Perez fathered Hezron, Hezron fathered Ram, Ram fathered Amminadab, Amminadab fathered Nahshon, Nahshon fathered Salmon, Salmon fathered Boaz, Boaz fathered Obed, Obed fathered Jesse, and Jesse fathered David. The reader writes שַׂלְמָה and then וְשַׂלְמוֹן. Both are Salmon. The last David is דָּוִד, with a dagesh.',
        lines: [
          { form: 'הוֹלִיד', sound: 'ho-lid', gloss: 'fathered', href: '/lexicon/H3205' },
          { form: 'חֶצְרוֹן', sound: 'khets-ron', gloss: 'Hezron' },
          { form: 'רָם', sound: 'ram', gloss: 'Ram' },
          { form: 'עַמִּינָדָב', sound: 'am-mi-na-dav', gloss: 'Amminadab' },
          { form: 'נַחְשׁוֹן', sound: 'nakh-shon', gloss: 'Nahshon' },
          { form: 'שַׂלְמָה', sound: 'sal-ma', gloss: 'Salmon', note: 'Sin, so s. Verse 20.' },
          { form: 'וְשַׂלְמוֹן', sound: 've-sal-mon', gloss: 'Salmon', note: 'Sin, so s. The and is on the name. Verse 21.' },
          { form: 'דָּוִד', sound: 'da-vid', gloss: 'David', note: 'Dagesh in the dalet. Verse 22.', href: '/lexicon/H1732' },
        ],
      },
      {
        title: 'הוֹלִיד is fathered',
        body: 'הוֹלִיד means he fathered. The list is one verb, repeated. Perez fathered Hezron, and the line comes down to Jesse, and Jesse fathered David.',
        lines: [
          { form: 'הוֹלִיד', sound: 'ho-lid', gloss: 'fathered' },
          { form: 'וְיִשַׁי הוֹלִיד אֶת דָּוִד', sound: 've-yi-shai ho-lid et da-vid', gloss: 'and Jesse fathered David' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the last line once more.',
        lines: [
          { form: 'וְיִשַׁי הוֹלִיד אֶת דָּוִד', sound: 've-yi-shai ho-lid et da-vid', gloss: 'and Jesse fathered David' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הוֹלִיד mean?', answer: 'He fathered.' },
      { prompt: 'What are the two reader spellings of Salmon?', answer: 'שַׂלְמָה and וְשַׂלְמוֹן. Both are Salmon. Sin, so s.' },
      { prompt: 'Who fathered David?', answer: 'Jesse. וְיִשַׁי הוֹלִיד אֶת דָּוִד.' },
    ],
  }
}

export const ruthLessons: CourseLesson[] = [
  whenTheJudgesRuled(),
  sheWasLeft(),
  theLordVisited(),
  goReturn(),
  weWillReturnWithYou(),
  exceedinglyBitter(),
  ruthClung(),
  whereYouGo(),
  isThisNaomi(),
  callMeMara(),
  aWorthyMan(),
  letMeGlean(),
  theLordBeWithYou(),
  theYoungMoabite(),
  doNotGoToGlean(),
  whyHaveIFoundFavor(),
  fullyTold(),
  spokenKindly(),
  evenAmongTheSheaves(),
  oneOfOurRedeemers(),
  untilTheHarvest(),
  theThreshingFloor(),
  washAndAnoint(),
  allThatYouSay(),
  spreadYourWings(),
  aWorthyWoman(),
  asTheLordLives(),
  sixMeasures(),
  howDidYouFare(),
  turnAsideFriend(),
  buyIt(),
  theNameOfTheDead(),
  hisSandal(),
  youAreWitnesses(),
  likeRachelAndLeah(),
  sheBoreASon(),
  theyNamedHimObed(),
  theseAreTheGenerations(),
]
