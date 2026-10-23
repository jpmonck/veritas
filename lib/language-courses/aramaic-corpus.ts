import type { CourseLesson } from './types'

function read(book: string, chapter: number): string {
  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`
}

function theDeterminedKing(): CourseLesson {
  return {
    slug: 'cor-the-determined-king',
    title: 'The king, determined',
    aim: 'See מַלְכָּא, the king, with the same determined ending in a Daniel proclamation and in Ezra.',
    practices: ['The final aleph determines the king', 'Daniel 4:1 and Ezra 4:17 and 6:1'],
    passage: { reference: 'Daniel 4:1', href: read('Daniel', 4) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'One ending, both books',
        body: 'מַלְכָּא is the king, determined. Marti takes that final aleph as the mark of the determined state. Daniel’s proclamation opens with it, and Ezra’s royal replies use the same word. The reader’s verse for the proclamation is Daniel 4:1. The Hebrew text numbers that line Daniel 3:31.',
      },
    ],
    steps: [
      {
        title: 'The proclamation',
        body: 'The king addresses all the peoples. The noun is already determined.',
        lines: [
          { form: 'מַלְכָּא לְכָל עַמְמַיָּא', sound: 'mal-ka le-khol a-ma-ma-ya', gloss: 'the king, to all the peoples', note: 'Daniel 4:1. Hebrew numbering: Daniel 3:31.' },
        ],
      },
      {
        title: 'The same noun in Ezra',
        body: 'The reply goes out from the king, and later the king issues an order. Both lines store מַלְכָּא.',
        lines: [
          { form: 'פִּתְגָמָא שְׁלַח מַלְכָּא', sound: 'pit-ga-ma she-lakh mal-ka', gloss: 'the king sent a message', note: 'Ezra 4:17.' },
          { form: 'בֵּאדַיִן … מַלְכָּא שָׂם טְעֵם', sound: 'be-da-yin … mal-ka sam te-em', gloss: 'then the king issued an order', note: 'Ezra 6:1. The ellipsis marks the king’s name, omitted here.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending makes מַלְכָּא determined?', answer: 'The final aleph. Marti takes that aleph as the determined state.' },
      { prompt: 'Where else is that same מַלְכָּא stored?', answer: 'Ezra 4:17, פִּתְגָמָא שְׁלַח מַלְכָּא, and Ezra 6:1, מַלְכָּא שָׂם טְעֵם.' },
    ],
  }
}

function heavenDetermined(): CourseLesson {
  return {
    slug: 'cor-heaven-determined',
    title: 'Heaven, determined',
    aim: 'See שְׁמַיָּא stored as the determined plural in Daniel and in Ezra.',
    practices: ['שְׁמַיָּא, heaven', 'Daniel 2:18 and 4:26, Ezra 5:11 and 7:23'],
    passage: { reference: 'Daniel 2:18', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The plural is determined',
        body: 'שְׁמַיָּא ends in the determined plural. Daniel seeks from before the God of heaven, and later says that heaven rules. Ezra’s builders call themselves servants of the God of heaven and earth, and the decree speaks of the house of heaven. The reader’s English of Daniel 4:26 is that Heaven rules. The Hebrew text numbers that line Daniel 4:23.',
      },
    ],
    steps: [
      {
        title: 'Daniel',
        body: 'The same determined plural stands in the request and in the interpretation.',
        lines: [
          { form: 'מִן קֳדָם אֱלָהּ שְׁמַיָּא', sound: 'min ko-dam e-la-ha she-ma-ya', gloss: 'from before the God of heaven', note: 'Daniel 2:18.' },
          { form: 'דִּי שַׁלִּטִן שְׁמַיָּא', sound: 'dee shal-li-tin she-ma-ya', gloss: 'that heaven rules', note: 'Daniel 4:26. Hebrew numbering: Daniel 4:23.' },
        ],
      },
      {
        title: 'Ezra',
        body: 'Heaven is determined again when the builders answer, and when the decree names the house of heaven.',
        lines: [
          { form: 'עַבְדוֹהִי דִי אֱלָהּ שְׁמַיָּא וְאַרְעָא', sound: 'av-do-hee dee e-la-ha she-ma-ya ve-ar-a', gloss: 'servants of the God of heaven and earth', note: 'Ezra 5:11.' },
          { form: 'לְבֵית … שְׁמַיָּא', sound: 'le-vet … she-ma-ya', gloss: 'for the house of heaven', note: 'Ezra 7:23. The ellipsis marks the word for God, omitted here.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is שְׁמַיָּא?', answer: 'Determined plural. Heaven.' },
      { prompt: 'Name one Daniel line and one Ezra line.', answer: 'Daniel 2:18, מִן קֳדָם אֱלָהּ שְׁמַיָּא. Ezra 5:11, עַבְדוֹהִי דִי אֱלָהּ שְׁמַיָּא, or Ezra 7:23, לְבֵית … שְׁמַיָּא.' },
    ],
  }
}

function theEarthDetermined(): CourseLesson {
  return {
    slug: 'cor-the-earth-determined',
    title: 'The earth, determined',
    aim: 'See אַרְעָא, the earth, determined in the dream and in Ezra’s reply.',
    practices: ['אַרְעָא with the final aleph', 'Daniel 2:35 and 4:1 and 4:11, Ezra 5:11'],
    passage: { reference: 'Daniel 2:35', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The same earth',
        body: 'אַרְעָא is the earth, determined by the final aleph. The stone fills the whole earth. The proclamation goes to those who dwell in the whole earth. The tree’s appearance reaches the end of the whole earth. Ezra’s builders name that same determined earth beside heaven. Daniel 4:1 is Hebrew Daniel 3:31. Daniel 4:11 is Hebrew Daniel 4:8.',
      },
    ],
    steps: [
      {
        title: 'Daniel',
        body: 'Three lines store כָּל אַרְעָא or בְּכָל אַרְעָא.',
        lines: [
          { form: 'וּמְלָת כָּל אַרְעָא', sound: 'u-me-lat kol ar-a', gloss: 'and it filled the whole earth', note: 'Daniel 2:35.' },
          { form: 'בְּכָל אַרְעָא', sound: 'be-khol ar-a', gloss: 'in the whole earth', note: 'Daniel 4:1. Hebrew numbering: Daniel 3:31.' },
          { form: 'לְסוֹף כָּל אַרְעָא', sound: 'le-sof kol ar-a', gloss: 'to the end of the whole earth', note: 'Daniel 4:11. Hebrew numbering: Daniel 4:8.' },
        ],
      },
      {
        title: 'Ezra',
        body: 'The reply pairs the determined earth with the determined heaven.',
        lines: [
          { form: 'דִי … שְׁמַיָּא וְאַרְעָא', sound: 'dee … she-ma-ya ve-ar-a', gloss: 'of heaven and earth', note: 'Ezra 5:11. אַרְעָא is determined. The ellipsis marks the word for God, omitted here.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending does אַרְעָא have?', answer: 'The final aleph of the determined state.' },
      { prompt: 'Where does Ezra store it beside heaven?', answer: 'Ezra 5:11, דִי … שְׁמַיָּא וְאַרְעָא.' },
    ],
  }
}

function theHouseDetermined(): CourseLesson {
  return {
    slug: 'cor-the-house-determined',
    title: 'The house, two ways',
    aim: 'Tell the determined בַּיְתָא from the suffixed בַּיְתֵהּ, his house.',
    practices: ['בַּיְתָא in Ezra 5:3 and 6:3', 'בַּיְתֵהּ in Daniel 3:29 and 6:10'],
    passage: { reference: 'Ezra 5:3', href: read('Ezra', 5) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'Aleph, or a suffix',
        body: 'בַּיְתָא is the house, determined by the aleph. Ezra’s officials ask about this house, and the memorandum says the house shall be rebuilt. בַּיְתֵהּ is his house: the suffix determines it. Daniel stores that suffix on the house of the one who speaks neglect, and again on the house Daniel enters. The reader’s לִבְּנֵא in Ezra 5:3 stays as stored.',
      },
    ],
    steps: [
      {
        title: 'The house, with aleph',
        body: 'Both Ezra lines determine the house with aleph.',
        lines: [
          { form: 'בַּיְתָא דְנָה לִבְּנֵא', sound: 'bay-ta de-nah lib-be-ne', gloss: 'to build this house', note: 'Ezra 5:3. לִבְּנֵא is the reader’s form.' },
          { form: 'בַּיְתָא יִתְבְּנֵא', sound: 'bay-ta yit-be-ne', gloss: 'the house shall be rebuilt', note: 'Ezra 6:3.' },
        ],
      },
      {
        title: 'His house',
        body: 'The suffix is a second way of determining a house. Daniel uses it twice.',
        lines: [
          { form: 'וּבַיְתֵהּ נְוָלִי יִשְׁתַּוֵּה', sound: 'u-vay-teh ne-va-lee yish-tav-veh', gloss: 'and his house shall be made a dunghill', note: 'Daniel 3:29. The suffix is his.' },
          { form: 'עַל לְבַיְתֵהּ', sound: 'al le-vay-teh', gloss: 'he went to his house', note: 'Daniel 6:10. Hebrew numbering: Daniel 6:11.' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is בַּיְתָא determined?', answer: 'By the final aleph. Ezra 5:3 and Ezra 6:3.' },
      { prompt: 'How is בַּיְתֵהּ determined?', answer: 'By the suffix, his. Daniel 3:29 and Daniel 6:10.' },
    ],
  }
}

function demonstrativeAndTheNoun(): CourseLesson {
  return {
    slug: 'cor-demonstrative-and-the-noun',
    title: 'This, before or after',
    aim: 'See the demonstrative before the dream in Daniel and after the house in Ezra.',
    practices: ['דְּנָה חֶלְמָא, this dream', 'בַּיְתָא דְנָה, this house'],
    passage: { reference: 'Daniel 4:18', href: read('Daniel', 4) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'Two orders',
        body: 'Daniel 4:18 stores the demonstrative first: דְּנָה חֶלְמָא, this dream. Ezra 5:3 and Ezra 5:9 store it after the determined house: בַּיְתָא דְנָה. The reader’s verse Daniel 4:18 is Hebrew Daniel 4:15. The reader stores דָךְ and דֵךְ as they stand; this lesson follows דְּנָה.',
      },
    ],
    steps: [
      {
        title: 'Before the noun',
        body: 'The dream is determined, and this stands in front of it.',
        lines: [
          { form: 'דְּנָה חֶלְמָא חֲזֵית', sound: 'de-nah khel-ma kha-zet', gloss: 'this dream I saw', note: 'Daniel 4:18. Hebrew numbering: Daniel 4:15.' },
        ],
      },
      {
        title: 'After the noun',
        body: 'The same demonstrative follows the house in both reports of the question.',
        lines: [
          { form: 'בַּיְתָא דְנָה', sound: 'bay-ta de-nah', gloss: 'this house', note: 'Ezra 5:3, and again Ezra 5:9.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does דְּנָה stand in Daniel 4:18?', answer: 'Before חֶלְמָא. This dream.' },
      { prompt: 'Where does דְנָה stand in Ezra 5:3 and 5:9?', answer: 'After בַּיְתָא. This house.' },
    ],
  }
}

function theLawDetermined(): CourseLesson {
  return {
    slug: 'cor-the-law-determined',
    title: 'The decree, determined',
    aim: 'See דָּתָא determined when a decree goes out in Daniel and when Ezra names two laws.',
    practices: ['וְדָתָא נֶפְקַת', 'Two determined laws in Ezra 7:26'],
    passage: { reference: 'Daniel 2:13', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The decree is known',
        body: 'דָּתָא is determined. In Daniel the decree goes out, and the captain asks why that decree is urgent. In Ezra 7:26 the line stores two determined laws: דָּתָא דִי and דָּתָא דִּי מַלְכָּא. A separate word for God is not stored on the first of those two.',
      },
    ],
    steps: [
      {
        title: 'Daniel’s decree',
        body: 'The determined noun is the thing that goes out, and then the thing that is asked about.',
        lines: [
          { form: 'וְדָתָא נֶפְקַת', sound: 've-da-ta nef-kat', gloss: 'and the decree went out', note: 'Daniel 2:13.' },
          { form: 'דָתָא מְהַחְצְפָה', sound: 'da-ta me-hakh-tse-fa', gloss: 'the decree is urgent', note: 'Daniel 2:15.' },
        ],
      },
      {
        title: 'Ezra’s two laws',
        body: 'Both nouns carry the determined aleph.',
        lines: [
          { form: 'דָּתָא דִי … וְדָתָא דִּי מַלְכָּא', sound: 'da-ta dee … ve-da-ta dee mal-ka', gloss: 'the law, and the law of the king', note: 'Ezra 7:26. Both are determined. The ellipsis marks the word for God, omitted in the first phrase.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What state is דָּתָא in Daniel 2:13?', answer: 'Determined. The decree went out.' },
      { prompt: 'How many determined laws does Ezra 7:26 store in this phrase?', answer: 'Two. דָּתָא דִי and דָּתָא דִּי מַלְכָּא.' },
    ],
  }
}

function theDeterminedPlural(): CourseLesson {
  return {
    slug: 'cor-the-determined-plural',
    title: 'Plural aleph, plural nun',
    aim: 'Count the determined plural in יָּא and the absolute plural in ין, in both books.',
    practices: ['עַמְמַיָּא and כָּהֲנַיָּא', 'מַלְכִין in Daniel 2:21 and Ezra 4:15'],
    passage: { reference: 'Daniel 7:14', href: read('Daniel', 7) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'Two plural endings',
        body: 'The determined plural ends in יָּא. Daniel 7:14 stores it on peoples, nations, and languages. Ezra 6:9 stores it on the priests, כָּהֲנַיָּא. The absolute plural of kings is מַלְכִין, with nun. Daniel 2:21 removes and raises kings. Ezra 4:15 stores מַלְכִין in the report that the city damaged kings.',
      },
    ],
    steps: [
      {
        title: 'Determined plural',
        body: 'The ending יָּא determines the group.',
        lines: [
          { form: 'עַמְמַיָּא אֻמַיָּא וְלִשָּׁנַיָּא', sound: 'a-ma-ma-ya u-ma-ya ve-lish-sha-na-ya', gloss: 'peoples, nations, and languages', note: 'Daniel 7:14. Determined plurals.' },
          { form: 'כָּהֲנַיָּא', sound: 'ko-ha-na-ya', gloss: 'the priests', note: 'Ezra 6:9. Determined plural.' },
        ],
      },
      {
        title: 'Absolute plural',
        body: 'מַלְכִין has nun. It is kings, not a determined group.',
        lines: [
          { form: 'מְהַעְדֵּה מַלְכִין וּמְהָקֵים מַלְכִין', sound: 'me-ha-deh mal-keen u-me-ha-kem mal-keen', gloss: 'he removes kings and raises up kings', note: 'Daniel 2:21. Absolute plural.' },
          { form: 'מְהַנְזְקַת מַלְכִין', sound: 'me-han-ze-kat mal-keen', gloss: 'damaging kings', note: 'Ezra 4:15. Absolute plural.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending determines עַמְמַיָּא and כָּהֲנַיָּא?', answer: 'The plural יָּא.' },
      { prompt: 'What state is מַלְכִין in Daniel 2:21 and Ezra 4:15?', answer: 'Absolute plural, with nun.' },
    ],
  }
}

function noPlaceWasFound(): CourseLesson {
  return {
    slug: 'cor-no-place-was-found',
    title: 'It was not found',
    aim: 'See the third-person passive of find, masculine, when Daniel says something was not found.',
    practices: ['לָא הִשְׁתֲּכַח and לָא הִשְׁתְּכַח', 'Ezra 6:2 stores וְהִשְׁתְּכַח'],
    passage: { reference: 'Daniel 2:35', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The same passive, two vowels',
        body: 'הִשְׁתֲּכַח and הִשְׁתְּכַח are the passive of find, third person masculine. Kautzsch treats this tav stem as passive. Daniel 2:35 stores the hateph under the tav: every place was not found. Daniel 6:23 stores the shewa: any harm was not found. Ezra 6:2 stores וְהִשְׁתְּכַח, the same passive, when the search succeeds. The reader’s verse Daniel 6:23 is Hebrew Daniel 6:24.',
      },
    ],
    steps: [
      {
        title: 'Not found',
        body: 'The negative sits immediately before the passive. Keep the vowel the reader stores under the tav.',
        lines: [
          { form: 'כָּל אֲתַר לָא הִשְׁתֲּכַח', sound: 'kol a-tar la hish-te-khakh', gloss: 'every place was not found', note: 'Daniel 2:35. אֲתַר is place. The reader’s English is that no trace of them could be found. Hateph under the tav.' },
          { form: 'כָּל חֲבָל לָא הִשְׁתְּכַח', sound: 'kol kha-val la hish-te-khakh', gloss: 'any harm was not found', note: 'Daniel 6:23. Hebrew numbering: Daniel 6:24. Shewa under the tav.' },
        ],
      },
      {
        title: 'The same stem when it is found',
        body: 'Ezra uses the masculine passive without the negative.',
        lines: [
          { form: 'וְהִשְׁתְּכַח', sound: 've-hish-te-khakh', gloss: 'and it was found', note: 'Ezra 6:2. Passive of find.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are הִשְׁתֲּכַח and הִשְׁתְּכַח?', answer: 'The passive of find, third person masculine. Daniel stores both vowels.' },
      { prompt: 'What does Ezra 6:2 store of that passive?', answer: 'וְהִשְׁתְּכַח, and it was found.' },
    ],
  }
}

function sheWasFound(): CourseLesson {
  return {
    slug: 'cor-she-was-found',
    title: 'She was found',
    aim: 'See the feminine ending on the passive of find, in Daniel 5 and Daniel 6.',
    practices: ['הִשְׁתְּכַחַת', 'Wisdom was found, corruption was not'],
    passage: { reference: 'Daniel 5:14', href: read('Daniel', 5) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The ending ת',
        body: 'הִשְׁתְּכַחַת is the passive of find with a feminine ending. Daniel 5:14 stores it with wisdom: surpassing wisdom was found. Daniel 5:11 and 5:12 store the same form. Daniel 6:4 stores it with the negative: corruption was not found against him. The reader’s verse Daniel 6:4 is Hebrew Daniel 6:5.',
      },
    ],
    steps: [
      {
        title: 'Wisdom was found',
        body: 'The feminine noun and the feminine passive stand together.',
        lines: [
          { form: 'וְחָכְמָה יַתִּירָה הִשְׁתְּכַחַת', sound: 've-khokh-ma yat-tee-ra hish-te-kha-khat', gloss: 'and surpassing wisdom was found', note: 'Daniel 5:14.' },
          { form: 'הִשְׁתְּכַחַת', sound: 'hish-te-kha-khat', gloss: 'was found', note: 'The same feminine passive in Daniel 5:11 and 5:12.' },
        ],
      },
      {
        title: 'Corruption was not found',
        body: 'The negative is the new piece. The ending is the same feminine passive.',
        lines: [
          { form: 'וּשְׁחִיתָה לָא הִשְׁתְּכַחַת עֲלוֹהִי', sound: 'u-she-khee-ta la hish-te-kha-khat a-lo-hee', gloss: 'and corruption was not found against him', note: 'Daniel 6:4. Hebrew numbering: Daniel 6:5.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending marks הִשְׁתְּכַחַת as feminine?', answer: 'The final ת. Passive of find.' },
      { prompt: 'What was found in Daniel 5:14, and what was not found in Daniel 6:4?', answer: 'Surpassing wisdom was found. Corruption was not found against him.' },
    ],
  }
}

function youWereFound(): CourseLesson {
  return {
    slug: 'cor-you-were-found',
    title: 'You were found',
    aim: 'See the second-person ending on the passive of find, beside the feminine and the Ezra masculine.',
    practices: ['וְהִשְׁתְּכַחַתְּ, you were found', 'One second person in the corpus'],
    passage: { reference: 'Daniel 5:27', href: read('Daniel', 5) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The ending is you',
        body: 'וְהִשְׁתְּכַחַתְּ is the passive of find with the ending you. It is stored once, in Daniel 5:27. Daniel 5:14 stores the feminine הִשְׁתְּכַחַת on the same stem. Ezra 6:2 stores the third-person masculine וְהִשְׁתְּכַח. The personal ending changes. The stem stays the passive of find.',
      },
    ],
    steps: [
      {
        title: 'You',
        body: 'The final tav with the shewa is the second person.',
        lines: [
          { form: 'וְהִשְׁתְּכַחַתְּ', sound: 've-hish-te-kha-khat', gloss: 'and you were found', note: 'Daniel 5:27. Passive of find.' },
        ],
      },
      {
        title: 'The other endings of the same passive',
        body: 'Feminine in Daniel 5, masculine in Ezra.',
        lines: [
          { form: 'הִשְׁתְּכַחַת', sound: 'hish-te-kha-khat', gloss: 'she was found', note: 'Daniel 5:14. Feminine.' },
          { form: 'וְהִשְׁתְּכַח', sound: 've-hish-te-khakh', gloss: 'and it was found', note: 'Ezra 6:2. Third person masculine.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What person is וְהִשְׁתְּכַחַתְּ?', answer: 'Second person. You were found. Passive of find. Daniel 5:27.' },
      { prompt: 'What person is Ezra’s וְהִשְׁתְּכַח?', answer: 'Third person masculine. And it was found.' },
    ],
  }
}

function theyFound(): CourseLesson {
  return {
    slug: 'cor-they-found',
    title: 'They found',
    aim: 'See the active plural וְהַשְׁכַּחוּ in Daniel’s officials and in Ezra’s search.',
    practices: ['וְהַשְׁכַּחוּ, and they found', 'Daniel 6:11 and Ezra 4:19'],
    passage: { reference: 'Daniel 6:11', href: read('Daniel', 6) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'Active, plural',
        body: 'וְהַשְׁכַּחוּ is active: they found. The tav of the passive is not in this form. Daniel 6:11 stores it when the officials come upon him. Ezra 4:19 stores it when the searchers report what they found about the city. The reader’s verse Daniel 6:11 is Hebrew Daniel 6:12. The reader stores דָךְ with the city.',
      },
    ],
    steps: [
      {
        title: 'Daniel',
        body: 'The officials are the finders.',
        lines: [
          { form: 'הַרְגִּשׁוּ וְהַשְׁכַּחוּ', sound: 'har-gi-shu ve-hash-ka-khu', gloss: 'they thronged and found', note: 'Daniel 6:11. Hebrew numbering: Daniel 6:12. Active plural.' },
        ],
      },
      {
        title: 'Ezra',
        body: 'The same active plural reports the result of the search.',
        lines: [
          { form: 'וּבַקַּרוּ וְהַשְׁכַּחוּ', sound: 'u-vak-ka-ru ve-hash-ka-khu', gloss: 'and they searched and found', note: 'Ezra 4:19.' },
          { form: 'דִּי קִרְיְתָא דָךְ', sound: 'dee kir-ya-ta dakh', gloss: 'that this city', note: 'What they found, as the reader stores דָךְ.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is וְהַשְׁכַּחוּ?', answer: 'Active plural. They found.' },
      { prompt: 'Which two verses store it?', answer: 'Daniel 6:11 and Ezra 4:19.' },
    ],
  }
}

function theFinder(): CourseLesson {
  return {
    slug: 'cor-the-finder',
    title: 'I found, we find, you will find',
    aim: 'See active find with a person as the finder, in Daniel and in Ezra.',
    practices: ['הַשְׁכַּחַת, I have found', 'וּתְהַשְׁכַּח and תְהַשְׁכַּח, you will find'],
    passage: { reference: 'Daniel 2:25', href: read('Daniel', 2) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'A person finds',
        body: 'These forms are active. Daniel 2:25 stores הַשְׁכַּחַת, I have found a man. Daniel 6:5 stores לָא נְהַשְׁכַּח, we shall not find, and הַשְׁכַּחְנָה, we shall find. Ezra 4:15 stores וּתְהַשְׁכַּח, and you will find, in the book of records. Ezra 7:16 stores תְהַשְׁכַּח, you will find. The reader’s verse Daniel 6:5 is Hebrew Daniel 6:6.',
      },
    ],
    steps: [
      {
        title: 'Daniel',
        body: 'First person, singular and then plural.',
        lines: [
          { form: 'הַשְׁכַּחַת גְּבַר', sound: 'hash-ka-khat ge-var', gloss: 'I have found a man', note: 'Daniel 2:25.' },
          { form: 'לָא נְהַשְׁכַּח', sound: 'la ne-hash-kakh', gloss: 'we shall not find', note: 'Daniel 6:5. Hebrew numbering: Daniel 6:6.' },
          { form: 'הַשְׁכַּחְנָה', sound: 'hash-kakh-na', gloss: 'we shall find', note: 'Daniel 6:5, later in the verse.' },
        ],
      },
      {
        title: 'Ezra',
        body: 'Second person. You will find.',
        lines: [
          { form: 'וּתְהַשְׁכַּח בִּסְפַר דָּכְרָנַיָּא', sound: 'u-te-hash-kakh be-se-far dokh-ra-na-ya', gloss: 'and you will find in the book of the records', note: 'Ezra 4:15.' },
          { form: 'דִּי תְהַשְׁכַּח', sound: 'dee te-hash-kakh', gloss: 'which you will find', note: 'Ezra 7:16.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who finds in Daniel 2:25?', answer: 'The speaker. הַשְׁכַּחַת, I have found a man.' },
      { prompt: 'What do Ezra 4:15 and Ezra 7:16 say the addressee will do?', answer: 'Find. וּתְהַשְׁכַּח and תְהַשְׁכַּח, you will find.' },
    ],
  }
}

function toFind(): CourseLesson {
  return {
    slug: 'cor-to-find',
    title: 'To find',
    aim: 'See the infinitive לְהַשְׁכָּחָה twice in Daniel 6:4, and the finite you-will-find in Ezra.',
    practices: ['לְהַשְׁכָּחָה, to find', 'Ezra stores the finite, not this infinitive'],
    passage: { reference: 'Daniel 6:4', href: read('Daniel', 6) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'Twice, in one search',
        body: 'לְהַשְׁכָּחָה is the infinitive, to find. Daniel 6:4 stores it twice: a ground to find, and they were not able to find. Ezra does not store this infinitive. Ezra 4:15 and 7:16 store the finite תְהַשְׁכַּח, you will find. The reader’s verse Daniel 6:4 is Hebrew Daniel 6:5.',
      },
    ],
    steps: [
      {
        title: 'The infinitive, twice',
        body: 'Both are the same form. The second is what they could not do.',
        lines: [
          { form: 'עִלָּה לְהַשְׁכָּחָה', sound: 'il-la le-hash-ka-kha', gloss: 'a ground to find', note: 'Daniel 6:4. Hebrew numbering: Daniel 6:5.' },
          { form: 'לָא יָכְלִין לְהַשְׁכָּחָה', sound: 'la ya-khe-lin le-hash-ka-kha', gloss: 'they were not able to find', note: 'The same infinitive, later in Daniel 6:4.' },
        ],
      },
      {
        title: 'Ezra’s finite',
        body: 'The other book uses a finite verb for the finding the king is told to expect.',
        lines: [
          { form: 'וּתְהַשְׁכַּח', sound: 'u-te-hash-kakh', gloss: 'and you will find', note: 'Ezra 4:15. Finite.' },
          { form: 'תְהַשְׁכַּח', sound: 'te-hash-kakh', gloss: 'you will find', note: 'Ezra 7:16. Finite.' },
        ],
      },
    ],
    checks: [
      { prompt: 'How many times does Daniel 6:4 store לְהַשְׁכָּחָה?', answer: 'Twice. A ground to find, and they were not able to find.' },
      { prompt: 'What does Ezra store instead of that infinitive?', answer: 'The finite, you will find: וּתְהַשְׁכַּח in 4:15 and תְהַשְׁכַּח in 7:16.' },
    ],
  }
}

function heRescued(): CourseLesson {
  return {
    slug: 'cor-he-rescued',
    title: 'He rescued',
    aim: 'Count the finite shaphel of rescue in the furnace and in the lions’ den.',
    practices: ['יְשֵׁיזִב and וְשֵׁיזִב and שֵׁיזִיב', 'The shin is the shaphel'],
    passage: { reference: 'Daniel 3:17', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'A shin that rescues',
        body: 'Rescue is a shaphel. Kautzsch counts the prefixed shin as that causative stem. The root did not begin with shin. Daniel 3:15, 3:17, and 3:28 store finite forms in the furnace. Daniel 6:16 and 6:27 store finite forms at the den. The reader’s verse Daniel 6:16 is Hebrew Daniel 6:17, and Daniel 6:27 is Hebrew Daniel 6:28. Daniel 3:15 stores דֵּי as the reader has it.',
      },
    ],
    steps: [
      {
        title: 'The furnace',
        body: 'Three finite shaphels. The shin stays.',
        lines: [
          { form: 'יְשֵׁיזְבִנְכוֹן', sound: 'ye-she-ziv-ne-khon', gloss: 'he will rescue you', note: 'Daniel 3:15. The reader stores דֵּי before it.' },
          { form: 'מַלְכָּא יְשֵׁיזִב', sound: 'mal-ka ye-she-ziv', gloss: 'he will rescue, O king', note: 'Daniel 3:17.' },
          { form: 'וְשֵׁיזִב לְעַבְדוֹהִי', sound: 've-she-ziv le-av-do-hee', gloss: 'and he rescued his servants', note: 'Daniel 3:28.' },
        ],
      },
      {
        title: 'The den',
        body: 'The same finite shaphel, with a suffix and then without one.',
        lines: [
          { form: 'הוּא יְשֵׁיזְבִנָּךְ', sound: 'hu ye-she-ziv-nakh', gloss: 'he will rescue you', note: 'Daniel 6:16. Hebrew numbering: Daniel 6:17.' },
          { form: 'דִּי שֵׁיזִיב', sound: 'dee she-ziv', gloss: 'who rescued', note: 'Daniel 6:27. Hebrew numbering: Daniel 6:28.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is the shin in יְשֵׁיזִב and שֵׁיזִיב?', answer: 'Shaphel, the causative of rescue.' },
      { prompt: 'Name a furnace verse and a den verse.', answer: 'Daniel 3:17 or 3:28, and Daniel 6:16 or 6:27.' },
    ],
  }
}

function toRescue(): CourseLesson {
  return {
    slug: 'cor-to-rescue',
    title: 'To rescue',
    aim: 'See the shaphel infinitive of rescue, with a suffix, in Daniel 3 and Daniel 6.',
    practices: ['לְשֵׁיזָבוּתַנָא, to rescue us', 'לְשֵׁיזָבוּתֵהּ and לְשֵׁיזָבוּתָךְ'],
    passage: { reference: 'Daniel 3:17', href: read('Daniel', 3) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'Lamed, then the shaphel infinitive',
        body: 'לְשֵׁיזָבוּתַנָא is to rescue us. לְשֵׁיזָבוּתֵהּ is to rescue him. לְשֵׁיזָבוּתָךְ is to rescue you. The shin is the shaphel. Daniel 3:17 is the furnace. Daniel 6:14 and 6:20 are the den. The reader’s verse Daniel 6:14 is Hebrew Daniel 6:15, and Daniel 6:20 is Hebrew Daniel 6:21.',
      },
    ],
    steps: [
      {
        title: 'Us',
        body: 'The infinitive carries the suffix us.',
        lines: [
          { form: 'יָכִל לְשֵׁיזָבוּתַנָא', sound: 'ya-khil le-she-za-vu-ta-na', gloss: 'he is able to rescue us', note: 'Daniel 3:17.' },
        ],
      },
      {
        title: 'Him, and you',
        body: 'The same infinitive, two other suffixes.',
        lines: [
          { form: 'שָׂם בָּל לְשֵׁיזָבוּתֵהּ', sound: 'sam bal le-she-za-vu-teh', gloss: 'he set the heart to rescue him', note: 'Daniel 6:14. Hebrew numbering: Daniel 6:15. בָּל is heart.' },
          { form: 'הַיְכִל לְשֵׁיזָבוּתָךְ', sound: 'hay-khil le-she-za-vu-takh', gloss: 'has he been able to rescue you', note: 'Daniel 6:20. Hebrew numbering: Daniel 6:21.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are לְשֵׁיזָבוּתַנָא, לְשֵׁיזָבוּתֵהּ, and לְשֵׁיזָבוּתָךְ?', answer: 'Shaphel infinitives: to rescue us, him, and you.' },
      { prompt: 'Which chapters store them?', answer: 'Daniel 3:17, and Daniel 6:14 and 6:20.' },
    ],
  }
}

function rescuingAndRescued(): CourseLesson {
  return {
    slug: 'cor-rescuing-and-rescued',
    title: 'Rescuing, and rescued',
    aim: 'Tell the shaphel participle מְשֵׁיזִב from the finite shaphel, and note that Ezra’s finish-shaphel is finite.',
    practices: ['מְשֵׁיזִב has the participle mem', 'שֵׁיזִיב and וְשַׁכְלִלוּ are finite'],
    passage: { reference: 'Daniel 6:27', href: read('Daniel', 6) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'One participle',
        body: 'מְשֵׁיזִב is the participle, rescuing. The mem marks it. In the same verse שֵׁיזִיב is finite, he rescued, with no mem. Daniel 3:28 stores another finite, וְשֵׁיזִב. Ezra’s shaphel of finish is finite too: וְשַׁכְלְלֵהּ in 5:11 and וְשַׁכְלִלוּ in 6:14. The reader does not store a mem participle of that finish shaphel. The reader’s verse Daniel 6:27 is Hebrew Daniel 6:28.',
      },
    ],
    steps: [
      {
        title: 'Participle and finite together',
        body: 'The mem is only on the first.',
        lines: [
          { form: 'מְשֵׁיזִב', sound: 'me-she-ziv', gloss: 'rescuing', note: 'Daniel 6:27. Participle. Hebrew numbering: Daniel 6:28.' },
          { form: 'דִּי שֵׁיזִיב', sound: 'dee she-ziv', gloss: 'who rescued', note: 'Same verse. Finite shaphel.' },
        ],
      },
      {
        title: 'Finite in the other chapter, and in Ezra',
        body: 'No mem on these.',
        lines: [
          { form: 'וְשֵׁיזִב', sound: 've-she-ziv', gloss: 'and he rescued', note: 'Daniel 3:28. Finite.' },
          { form: 'וְשַׁכְלִלוּ', sound: 've-shakh-li-lu', gloss: 'and they finished', note: 'Ezra 6:14. Finite shaphel of finish.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the participle, and what marks it?', answer: 'מְשֵׁיזִב. The mem. Daniel 6:27.' },
      { prompt: 'What form of the finish shaphel does Ezra 6:14 store?', answer: 'The finite וְשַׁכְלִלוּ. No mem participle of that shaphel is stored.' },
    ],
  }
}

function theyFinished(): CourseLesson {
  return {
    slug: 'cor-they-finished',
    title: 'They finished',
    aim: 'Count the active shaphel of finish in Ezra 4, 5, and 6.',
    practices: ['אשכללו as the reader stores it', 'וְשַׁכְלְלֵהּ and וְשַׁכְלִלוּ'],
    passage: { reference: 'Ezra 4:12', href: read('Ezra', 4) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'Finish, three times',
        body: 'The shin on כלל is the shaphel, finish. Ezra 4:12 stores אשכללו without vowels. Ezra 5:11 stores וְשַׁכְלְלֵהּ, and he finished it, after a great king built it. Ezra 6:14 stores וְשַׁכְלִלוּ, and they finished. All three are active.',
      },
    ],
    steps: [
      {
        title: 'Unpointed, then pointed',
        body: 'Keep the reader’s consonants in 4:12. The later verses are pointed.',
        lines: [
          { form: 'אשכללו', sound: 'ash-ke-lu', gloss: 'they finished', note: 'Ezra 4:12. Stored without vowels.' },
          { form: 'בְּנָהִי וְשַׁכְלְלֵהּ', sound: 've-na-hee ve-shakh-le-leh', gloss: 'he built it and finished it', note: 'Ezra 5:11. מֶלֶךְ רַב is the builder.' },
        ],
      },
      {
        title: 'And they finished',
        body: 'The report of the completed house uses the plural.',
        lines: [
          { form: 'וּבְנוֹ וְשַׁכְלִלוּ', sound: 'u-ve-no ve-shakh-li-lu', gloss: 'and they built and finished', note: 'Ezra 6:14.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What stem is the shin in אשכללו, וְשַׁכְלְלֵהּ, and וְשַׁכְלִלוּ?', answer: 'Shaphel, finish. Active.' },
      { prompt: 'How does Ezra 4:12 store the verb?', answer: 'אשכללו, without vowels.' },
    ],
  }
}

function toFinish(): CourseLesson {
  return {
    slug: 'cor-to-finish',
    title: 'To finish',
    aim: 'See the shaphel infinitive לְשַׁכְלָלָה repeated in Ezra 5:3 and 5:9.',
    practices: ['לְשַׁכְלָלָה, to finish', 'The reader’s לִבְּנֵא stays in 5:3'],
    passage: { reference: 'Ezra 5:3', href: read('Ezra', 5) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'The same infinitive, twice',
        body: 'לְשַׁכְלָלָה is the shaphel infinitive, to finish. Ezra 5:3 and Ezra 5:9 both store it on the structure. Ezra 5:3 stores לִבְּנֵא for to build. Ezra 5:9 stores לְמִבְנְיָה for to build. The finish infinitive is the same word in both verses. Daniel’s shaphel infinitive is the rescue form לְשֵׁיזָבוּתַנָא, a different verb with the same kind of shin.',
      },
    ],
    steps: [
      {
        title: 'The question, first report',
        body: 'Build, then finish. Leave לִבְּנֵא as the reader stores it.',
        lines: [
          { form: 'בַּיְתָא דְנָה לִבְּנֵא', sound: 'bay-ta de-nah lib-be-ne', gloss: 'to build this house', note: 'Ezra 5:3. The reader’s לִבְּנֵא.' },
          { form: 'אֻשַּׁרְנָא דְנָה לְשַׁכְלָלָה', sound: 'ush-shar-na de-nah le-shakh-le-la', gloss: 'to finish this structure', note: 'Shaphel infinitive.' },
        ],
      },
      {
        title: 'The question, reported again',
        body: 'The build infinitive differs. The finish infinitive does not.',
        lines: [
          { form: 'בַּיְתָא דְנָה לְמִבְנְיָה', sound: 'bay-ta de-nah le-miv-ne-ya', gloss: 'to build this house', note: 'Ezra 5:9.' },
          { form: 'אֻשַּׁרְנָא דְנָה לְשַׁכְלָלָה', sound: 'ush-shar-na de-nah le-shakh-le-la', gloss: 'to finish this structure', note: 'The same shaphel infinitive as Ezra 5:3.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is לְשַׁכְלָלָה, and where is it repeated?', answer: 'The shaphel infinitive, to finish. Ezra 5:3 and Ezra 5:9.' },
      { prompt: 'What does Ezra 5:3 store for to build?', answer: 'לִבְּנֵא.' },
    ],
  }
}

function theWallsFinished(): CourseLesson {
  return {
    slug: 'cor-the-walls-finished',
    title: 'The walls brought to completion',
    aim: 'See the passive shaphel יִשְׁתַּכְלְלוּן twice in Ezra 4, and the active וְשַׁכְלִלוּ in Ezra 6.',
    practices: ['יִשְׁתַּכְלְלוּן is shaphel, not hithpaal', 'Ezra 4:13, 4:16, and 6:14'],
    passage: { reference: 'Ezra 4:16', href: read('Ezra', 4) },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      {
        title: 'Said twice, then done',
        body: 'יִשְׁתַּכְלְלוּן is shaphel, not hithpaal. The shin is the causative, and the tav makes it passive: they shall be brought to completion. Ezra 4:13 and Ezra 4:16 both store וְשׁוּרַיָּה יִשְׁתַּכְלְלוּן. Ezra 6:14 stores the active וְשַׁכְלִלוּ, and they finished, with no passive tav. The reader stores דָךְ on the city in the warning.',
      },
    ],
    steps: [
      {
        title: 'The warning, twice',
        body: 'The walls are the subject both times. The verb does not change.',
        lines: [
          { form: 'וְשׁוּרַיָּה יִשְׁתַּכְלְלוּן', sound: 've-shu-rai-ah yish-tak-le-lun', gloss: 'and its walls will be brought to completion', note: 'Ezra 4:13, and the same words in Ezra 4:16. Shaphel, not hithpaal.' },
        ],
      },
      {
        title: 'The later report',
        body: 'The active plural has the shin of the shaphel and no passive tav.',
        lines: [
          { form: 'וְשַׁכְלִלוּ', sound: 've-shakh-li-lu', gloss: 'and they finished', note: 'Ezra 6:14. Active shaphel.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is יִשְׁתַּכְלְלוּן, and where is it repeated?', answer: 'Shaphel, not hithpaal. The walls will be brought to completion. Ezra 4:13 and Ezra 4:16.' },
      { prompt: 'What does Ezra 6:14 store of this stem?', answer: 'The active וְשַׁכְלִלוּ, and they finished.' },
    ],
  }
}

export const aramaicCorpusLessons: CourseLesson[] = [
  theDeterminedKing(),
  heavenDetermined(),
  theEarthDetermined(),
  theHouseDetermined(),
  demonstrativeAndTheNoun(),
  theLawDetermined(),
  theDeterminedPlural(),
  noPlaceWasFound(),
  sheWasFound(),
  youWereFound(),
  theyFound(),
  theFinder(),
  toFind(),
  heRescued(),
  toRescue(),
  rescuingAndRescued(),
  theyFinished(),
  toFinish(),
  theWallsFinished(),
]
