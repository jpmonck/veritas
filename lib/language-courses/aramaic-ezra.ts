import type { CourseLesson } from './types'

const ezra4 = '/word/read?book=Ezra&chapter=4&translation=ESV'
const ezra5 = '/word/read?book=Ezra&chapter=5&translation=ESV'
const ezra6 = '/word/read?book=Ezra&chapter=6&translation=ESV'
const ezra7 = '/word/read?book=Ezra&chapter=7&translation=ESV'
const jeremiah10 = '/word/read?book=Jeremiah&chapter=10&translation=ESV'

export const aramaicEzraLessons: CourseLesson[] = [
  {
    slug: 'ezra-as-follows',
    title: 'A letter, as follows',
    aim: 'Hear כְּנֵמָא as as follows, at the opening of the Aramaic of Ezra.',
    practices: ['כְּנֵמָא, as follows', 'אִגְּרָה חֲדָה, a letter'],
    passage: { reference: 'Ezra 4:8–10', href: ezra4 },
    status: 'ready',
    notes: [{
      title: 'Names the English has',
      body: 'The reader’s English names Rehum, Shimshai, and Jerusalem. Those words are not among the Aramaic stored for these verses, so the lessons do not supply them. Read the words that are stored.',
    }],
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is wrote a letter ... as follows.',
        lines: [
          { form: 'כְּתַבוּ אִגְּרָה חֲדָה', sound: 'ke-ta-vu ig-ge-ra kha-da', gloss: 'wrote a letter' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'כְּתַבוּ', sound: 'ke-ta-vu', gloss: 'they wrote', note: 'The Hebrew look-alike is כָּתְבוּ.' },
          { form: 'אִגְּרָה', sound: 'ig-ge-ra', gloss: 'a letter' },
          { form: 'חֲדָה', sound: 'kha-da', gloss: 'one', note: 'Feminine. With אִגְּרָה the reader’s English is a letter.' },
          { form: 'כְּנֵמָא', sound: 'ke-ne-ma', gloss: 'as follows' },
          { form: 'סָפְרָא', sound: 'saf-ra', gloss: 'the scribe', note: 'Emphatic. The Hebrew look-alike is סֹפֵר.' },
          { form: 'וּכְעֶנֶת', sound: 'u-khe-e-net', gloss: 'and now', note: 'Verse 10. The Hebrew look-alike is וְעַתָּה.' },
        ],
      },
      {
        title: 'As follows',
        body: 'כְּנֵמָא means as follows. Official Aramaic uses it to open what the letter says. Hebrew letters more often use כֹּה. כְּתַבוּ is they wrote, and it looks like Hebrew כָּתְבוּ. אִגְּרָה חֲדָה is one letter, and the reader’s English is a letter. סָפְרָא is the scribe, emphatic, where Hebrew says הַסֹּפֵר. Verse 10 closes the address with וּכְעֶנֶת, and now. The Hebrew look-alike is וְעַתָּה.',
      },
      {
        title: 'Say it again',
        body: 'Say כְּתַבוּ אִגְּרָה חֲדָה, then כְּנֵמָא, as follows.',
        lines: [
          { form: 'כְּנֵמָא', sound: 'ke-ne-ma', gloss: 'as follows' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does כְּנֵמָא mean?', answer: 'As follows.' },
      { prompt: 'What is the Hebrew look-alike of כְּתַבוּ?', answer: 'כָּתְבוּ, they wrote.' },
      { prompt: 'What is וּכְעֶנֶת?', answer: 'And now. The Hebrew look-alike is וְעַתָּה.' },
    ],
  },
  {
    slug: 'ezra-copy-of-the-letter',
    title: 'This is a copy of the letter',
    aim: 'Hear דְּנָה as this, and the emphatic אִגַּרְתָּא beside the absolute אִגְּרָה.',
    practices: ['דְּנָה, this', 'אִגַּרְתָּא, the letter'],
    passage: { reference: 'Ezra 4:11', href: ezra4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is This is a copy of the letter.',
        lines: [
          { form: 'דְּנָה פַּרְשֶׁגֶן אִגַּרְתָּא', sound: 'de-na par-she-gen ig-gar-ta', gloss: 'This is a copy of the letter' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'דְּנָה', sound: 'de-na', gloss: 'this', note: 'Masculine. The Hebrew look-alike is זֶה.' },
          { form: 'פַּרְשֶׁגֶן', sound: 'par-she-gen', gloss: 'a copy' },
          { form: 'אִגַּרְתָּא', sound: 'ig-gar-ta', gloss: 'the letter', note: 'Emphatic. Verse 8 had the absolute אִגְּרָה.' },
          { form: 'שְׁלַחוּ', sound: 'she-la-khu', gloss: 'they sent', note: 'The Hebrew look-alike is שָׁלְחוּ.' },
        ],
      },
      {
        title: 'This, and the emphatic letter',
        body: 'דְּנָה means this. It is masculine. The Hebrew look-alike is זֶה. פַּרְשֶׁגֶן is a copy. אִגַּרְתָּא is the letter, emphatic. Verse 8 had אִגְּרָה, a letter, without the emphatic ending. The ת before the final aleph is how a feminine noun takes that ending. The reader’s English is This is a copy of the letter that they sent.',
      },
      {
        title: 'Say it again',
        body: 'Say דְּנָה פַּרְשֶׁגֶן אִגַּרְתָּא again.',
        lines: [
          { form: 'דְּנָה פַּרְשֶׁגֶן אִגַּרְתָּא', sound: 'de-na par-she-gen ig-gar-ta', gloss: 'This is a copy of the letter' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of דְּנָה?', answer: 'זֶה, this.' },
      { prompt: 'How does אִגַּרְתָּא differ from אִגְּרָה?', answer: 'אִגַּרְתָּא is emphatic, the letter. אִגְּרָה is a letter.' },
      { prompt: 'What is the reader’s English of the line?', answer: 'This is a copy of the letter.' },
    ],
  },
  {
    slug: 'ezra-be-it-known',
    title: 'Be it known to the king',
    aim: 'Hear יְדִיעַ as known, a peil, where Hebrew uses a holem.',
    practices: ['יְדִיעַ, known', 'לֶהֱוֵא, let it be'],
    passage: { reference: 'Ezra 4:12', href: ezra4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is Be it known to the king.',
        lines: [
          { form: 'יְדִיעַ לֶהֱוֵא לְמַלְכָּא', sound: 'ye-dee-a le-he-ve le-mal-ka', gloss: 'Be it known to the king' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'יְדִיעַ', sound: 'ye-dee-a', gloss: 'known', note: 'Peil. The Hebrew look-alike יָדוּעַ has a holem.' },
          { form: 'לֶהֱוֵא', sound: 'le-he-ve', gloss: 'let it be', note: 'The verb be, already met in Daniel.' },
          { form: 'לְמַלְכָּא', sound: 'le-mal-ka', gloss: 'to the king' },
          { form: 'סְלִקוּ', sound: 'se-li-ku', gloss: 'they came up' },
        ],
      },
      {
        title: 'Known, with hireq',
        body: 'יְדִיעַ means known. It is a peil, the passive of the simple stem, and the vowel is hireq. The Hebrew look-alike יָדוּעַ has a holem. לֶהֱוֵא is let it be, the verb be you met in Daniel. Together the reader’s English is Be it known to the king. סְלִקוּ, later in the verse, is they came up.',
      },
      {
        title: 'Say it again',
        body: 'Say יְדִיעַ לֶהֱוֵא לְמַלְכָּא again.',
        lines: [
          { form: 'יְדִיעַ לֶהֱוֵא לְמַלְכָּא', sound: 'ye-dee-a le-he-ve le-mal-ka', gloss: 'Be it known to the king' },
        ],
      },
    ],
    checks: [
      { prompt: 'What vowel does יְדִיעַ use where Hebrew יָדוּעַ has a holem?', answer: 'Hireq. It is a peil, known.' },
      { prompt: 'What is the reader’s English?', answer: 'Be it known to the king.' },
      { prompt: 'What does סְלִקוּ mean?', answer: 'They came up.' },
    ],
  },
  {
    slug: 'ezra-if-this-city',
    title: 'If this city is rebuilt',
    aim: 'Hear the shin inside יִשְׁתַּכְלְלוּן, they shall be finished.',
    practices: ['יִשְׁתַּכְלְלוּן, they shall be finished', 'דָךְ, that'],
    passage: { reference: 'Ezra 4:13', href: ezra4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is if this city is rebuilt and the walls finished.',
        lines: [
          { form: 'הֵן קִרְיְתָא דָךְ תִּתְבְּנֵא וְשׁוּרַיָּה יִשְׁתַּכְלְלוּן', sound: 'hen kir-ya-ta dakh tit-be-ne ve-shu-ra-ya yish-tak-le-lun', gloss: 'if this city is rebuilt and the walls finished' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'הֵן', sound: 'hen', gloss: 'if', note: 'Already met. Hebrew הֵן means behold.' },
          { form: 'דָךְ', sound: 'dakh', gloss: 'that', note: 'Feminine, matching קִרְיְתָא. Masculine this was דְּנָה.' },
          { form: 'תִּתְבְּנֵא', sound: 'tit-be-ne', gloss: 'it is rebuilt' },
          { form: 'יִשְׁתַּכְלְלוּן', sound: 'yish-tak-le-lun', gloss: 'they shall be finished', note: 'A shin inside the verb. The plural ending is וּן.' },
        ],
      },
      {
        title: 'A shin inside the verb',
        body: 'יִשְׁתַּכְלְלוּן means they shall be finished. The shin inside the verb is the shaphel stem, finished, and the tav with it makes the passive. Hebrew does not use this stem as a living conjugation. The ending וּן is the plural you already know. דָךְ is that, feminine, because קִרְיְתָא, the city, is feminine. Masculine this was דְּנָה. The reader’s English says this city. הֵן is if.',
      },
      {
        title: 'Say it again',
        body: 'Say יִשְׁתַּכְלְלוּן again, and keep the shin.',
        lines: [
          { form: 'יִשְׁתַּכְלְלוּן', sound: 'yish-tak-le-lun', gloss: 'they shall be finished' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the shin doing inside יִשְׁתַּכְלְלוּן?', answer: 'It marks the shaphel stem, be finished. Hebrew does not use that stem as a living conjugation.' },
      { prompt: 'Why דָךְ, and not דְּנָה?', answer: 'דָךְ is feminine that, with the feminine noun קִרְיְתָא, the city. דְּנָה is masculine this.' },
      { prompt: 'What is the reader’s English of הֵן?', answer: 'If.' },
    ],
  },
  {
    slug: 'ezra-salt-of-the-palace',
    title: 'We eat the salt of the palace',
    aim: 'Hear the ending נָא as we, where Hebrew uses נוּ.',
    practices: ['מְלַחְנָא, we eat salt', 'הֵיכְלָא, the palace'],
    passage: { reference: 'Ezra 4:14', href: ezra4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is we eat the salt of the palace.',
        lines: [
          { form: 'מְלַח הֵיכְלָא מְלַחְנָא', sound: 'me-lakh hay-khe-la me-lakh-na', gloss: 'we eat the salt of the palace' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'מְלַח', sound: 'me-lakh', gloss: 'salt', note: 'The Hebrew look-alike is מֶלַח.' },
          { form: 'הֵיכְלָא', sound: 'hay-khe-la', gloss: 'the palace', note: 'Emphatic. The reader’s English here is the palace.' },
          { form: 'מְלַחְנָא', sound: 'me-lakh-na', gloss: 'we eat salt', note: 'The ending נָא is we.' },
          { form: 'שְׁלַחְנָא', sound: 'she-lakh-na', gloss: 'we send', note: 'The same ending.' },
        ],
      },
      {
        title: 'We ends in nun-aleph',
        body: 'מְלַחְנָא means we eat salt. The ending נָא is we, on a finished verb. Hebrew marks the same person with נוּ, as in אָכַלְנוּ. שְׁלַחְנָא, we send, and וְהוֹדַעְנָא, and we inform, wear the same ending later in the verse. The reader’s English is we eat the salt of the palace and therefore we send and inform the king. מְלַח is salt, the Hebrew look-alike of מֶלַח.',
      },
      {
        title: 'Say it again',
        body: 'Say מְלַח הֵיכְלָא מְלַחְנָא again, and keep the נָא.',
        lines: [
          { form: 'מְלַח הֵיכְלָא מְלַחְנָא', sound: 'me-lakh hay-khe-la me-lakh-na', gloss: 'we eat the salt of the palace' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending means we on מְלַחְנָא?', answer: 'נָא. Hebrew uses נוּ.' },
      { prompt: 'What is the Hebrew look-alike of מְלַח?', answer: 'מֶלַח, salt.' },
      { prompt: 'What else in the verse ends in נָא?', answer: 'שְׁלַחְנָא, we send, and וְהוֹדַעְנָא, we inform.' },
    ],
  },
  {
    slug: 'ezra-you-will-find',
    title: 'You will find',
    aim: 'Hear שׁכח as find. In Hebrew the look-alike means forget.',
    practices: ['וּתְהַשְׁכַּח, and you will find', 'אֲבָהָתָךְ, your fathers'],
    passage: { reference: 'Ezra 4:15', href: ezra4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is You will find.',
        lines: [
          { form: 'וּתְהַשְׁכַּח', sound: 'u-te-hash-kakh', gloss: 'and you will find' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'וּתְהַשְׁכַּח', sound: 'u-te-hash-kakh', gloss: 'and you will find', note: 'Hebrew שָׁכַח means forget.' },
          { form: 'אֲבָהָתָךְ', sound: 'a-va-ha-takh', gloss: 'your fathers', note: 'The Hebrew look-alike is אֲבֹתֶיךָ.' },
          { form: 'דָּכְרָנַיָּא', sound: 'dokh-ra-na-ya', gloss: 'the records', note: 'Emphatic plural.' },
          { form: 'וְהַשְׁכַּחוּ', sound: 've-hash-ka-khu', gloss: 'and they found', note: 'Verse 19. Same verb.' },
        ],
      },
      {
        title: 'Find, not forget',
        body: 'וּתְהַשְׁכַּח means and you will find. The verb is שׁכח. In Hebrew, שָׁכַח means forget. That is the trap. Aramaic uses this root for find. The ה after the prefix is the haphel, the causative stem, kin to the Hebrew hiphil. Verse 19 has the same verb in וְהַשְׁכַּחוּ, and they found. The reader’s English there is it has been found. אֲבָהָתָךְ is your fathers. The Hebrew look-alike is אֲבֹתֶיךָ.',
      },
      {
        title: 'Say it again',
        body: 'Say וּתְהַשְׁכַּח again, and hear find.',
        lines: [
          { form: 'וּתְהַשְׁכַּח', sound: 'u-te-hash-kakh', gloss: 'and you will find' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Aramaic שׁכח mean in וּתְהַשְׁכַּח?', answer: 'Find. You will find.' },
      { prompt: 'What does Hebrew שָׁכַח mean?', answer: 'Forget.' },
      { prompt: 'What is וְהַשְׁכַּחוּ in verse 19?', answer: 'And they found. The reader’s English is it has been found.' },
    ],
  },
  {
    slug: 'ezra-we-make-known',
    title: 'We make known',
    aim: 'Hear אֲנַחְנָה as we, where Hebrew has אֲנַחְנוּ.',
    practices: ['אֲנַחְנָה, we', 'מְהוֹדְעִין, making known'],
    passage: { reference: 'Ezra 4:16', href: ezra4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is We make known to the king.',
        lines: [
          { form: 'מְהוֹדְעִין אֲנַחְנָה לְמַלְכָּא', sound: 'me-ho-de-in a-nakh-na le-mal-ka', gloss: 'We make known to the king' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'מְהוֹדְעִין', sound: 'me-ho-de-in', gloss: 'making known', note: 'Plural participle. The ending is nun.' },
          { form: 'אֲנַחְנָה', sound: 'a-nakh-na', gloss: 'we', note: 'The Hebrew look-alike is אֲנַחְנוּ.' },
          { form: 'לְמַלְכָּא', sound: 'le-mal-ka', gloss: 'to the king' },
          { form: 'לָא אִיתַי', sound: 'la i-tai', gloss: 'there is not', note: 'Already met in Daniel.' },
        ],
      },
      {
        title: 'We, with he',
        body: 'אֲנַחְנָה means we. The Hebrew look-alike is אֲנַחְנוּ. Aramaic ends the word in a, written here with he. מְהוֹדְעִין is a plural participle, making known, so the line is we are making known. The reader’s English is We make known to the king. לָא אִיתַי, later, is there is not, which you met in Daniel. The reader’s English there is you will then have no possession.',
      },
      {
        title: 'Say it again',
        body: 'Say מְהוֹדְעִין אֲנַחְנָה לְמַלְכָּא again.',
        lines: [
          { form: 'מְהוֹדְעִין אֲנַחְנָה לְמַלְכָּא', sound: 'me-ho-de-in a-nakh-na le-mal-ka', gloss: 'We make known to the king' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of אֲנַחְנָה?', answer: 'אֲנַחְנוּ, we.' },
      { prompt: 'What form is מְהוֹדְעִין?', answer: 'A plural participle, making known. It ends in nun.' },
      { prompt: 'What is the reader’s English of the line?', answer: 'We make known to the king.' },
    ],
  },
  {
    slug: 'ezra-greeting',
    title: 'Greeting',
    aim: 'Hear שְׁלָם as greeting. It is the Hebrew look-alike of שָׁלוֹם, without the holem-vav.',
    practices: ['שְׁלָם, greeting', 'יָתְבִין, living'],
    passage: { reference: 'Ezra 4:17', href: ezra4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is greeting.',
        lines: [
          { form: 'שְׁלָם', sound: 'she-lam', gloss: 'greeting' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'שְׁלָם', sound: 'she-lam', gloss: 'greeting', note: 'The Hebrew look-alike is שָׁלוֹם.' },
          { form: 'פִּתְגָמָא', sound: 'pit-ga-ma', gloss: 'the answer', note: 'Emphatic. The reader’s English is an answer.' },
          { form: 'שְׁלַח', sound: 'she-lakh', gloss: 'sent' },
          { form: 'יָתְבִין', sound: 'ya-te-vin', gloss: 'living', note: 'Plural participle. Hebrew יֹשְׁבִים ends in mem.' },
          { form: 'וּכְעֶת', sound: 'u-khe-et', gloss: 'and now', note: 'A short form of וּכְעֶנֶת.' },
        ],
      },
      {
        title: 'Peace, spelled short',
        body: 'שְׁלָם means greeting. The Hebrew look-alike is שָׁלוֹם, with a holem-vav that this word does not write. The reader’s English is greeting. יָתְבִין means living, a plural participle ending in nun. Hebrew יֹשְׁבִים ends in mem. The reader’s English is who live. וּכְעֶת is and now, a shorter spelling of the וּכְעֶנֶת you met in verse 10. פִּתְגָמָא שְׁלַח מַלְכָּא is the king sent an answer.',
      },
      {
        title: 'Say it again',
        body: 'Say שְׁלָם again: greeting.',
        lines: [
          { form: 'שְׁלָם', sound: 'she-lam', gloss: 'greeting' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of שְׁלָם?', answer: 'שָׁלוֹם. The Aramaic does not write the holem-vav.' },
      { prompt: 'What is the reader’s English of שְׁלָם?', answer: 'Greeting.' },
      { prompt: 'How does יָתְבִין differ from Hebrew יֹשְׁבִים?', answer: 'It ends in nun. The Hebrew plural ends in mem.' },
    ],
  },
  {
    slug: 'ezra-you-sent',
    title: 'The letter that you sent',
    aim: 'Hear the ending תּוּן as you, plural, where Hebrew uses תֶּם.',
    practices: ['שְׁלַחְתּוּן, you sent', 'קֱרִי, was read'],
    passage: { reference: 'Ezra 4:18', href: ezra4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is the letter that you sent to us has been plainly read before me.',
        lines: [
          { form: 'נִשְׁתְּוָנָא דִּי שְׁלַחְתּוּן', sound: 'nish-te-va-na dee she-lakh-tun', gloss: 'the letter that you sent' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'נִשְׁתְּוָנָא', sound: 'nish-te-va-na', gloss: 'the letter', note: 'Emphatic.' },
          { form: 'שְׁלַחְתּוּן', sound: 'she-lakh-tun', gloss: 'you sent', note: 'The ending תּוּן is you, plural. Hebrew תֶּם.' },
          { form: 'מְפָרַשׁ', sound: 'me-fa-rash', gloss: 'plainly' },
          { form: 'קֱרִי', sound: 'ke-ri', gloss: 'was read', note: 'A passive. The reader’s English is has been read.' },
          { form: 'קָדָמָי', sound: 'ka-da-mai', gloss: 'before me' },
        ],
      },
      {
        title: 'You, plural, ends in nun',
        body: 'שְׁלַחְתּוּן means you sent. The ending תּוּן is the plural you, on a finished verb. Hebrew uses תֶּם, as in שְׁלַחְתֶּם. There is no imperfect prefix here, so this is not the future. קֱרִי means was read. It is a passive, and the reader’s English is has been read. מְפָרַשׁ is plainly. קָדָמָי is before me. The line is the letter that you sent to us has been plainly read before me.',
      },
      {
        title: 'Say it again',
        body: 'Say שְׁלַחְתּוּן again, and keep the תּוּן.',
        lines: [
          { form: 'שְׁלַחְתּוּן', sound: 'she-lakh-tun', gloss: 'you sent' },
        ],
      },
    ],
    checks: [
      { prompt: 'What ending marks שְׁלַחְתּוּן as you, plural?', answer: 'תּוּן. Hebrew uses תֶּם.' },
      { prompt: 'What does קֱרִי mean?', answer: 'Was read. The reader’s English is has been read.' },
      { prompt: 'What is נִשְׁתְּוָנָא?', answer: 'The letter.' },
    ],
  },
  {
    slug: 'ezra-mighty-kings',
    title: 'Mighty kings have been',
    aim: 'Hear הֲווֹ as they were, where Hebrew has הָיוּ.',
    practices: ['הֲווֹ, they were', 'תַּקִּיפִין, mighty'],
    passage: { reference: 'Ezra 4:19–20', href: ezra4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is And mighty kings have been.',
        lines: [
          { form: 'וּמַלְכִין תַּקִּיפִין הֲווֹ', sound: 'u-mal-khin tak-kee-fin ha-vo', gloss: 'And mighty kings have been' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'מַלְכִין', sound: 'mal-khin', gloss: 'kings', note: 'Plural in nun. Hebrew מְלָכִים ends in mem.' },
          { form: 'תַּקִּיפִין', sound: 'tak-kee-fin', gloss: 'mighty', note: 'The same nun.' },
          { form: 'הֲווֹ', sound: 'ha-vo', gloss: 'they were', note: 'Hateph patah. Hebrew הָיוּ.' },
          { form: 'וּמִדָּה', sound: 'u-mid-da', gloss: 'and tribute' },
        ],
      },
      {
        title: 'They were',
        body: 'הֲווֹ means they were, from the verb be. The vowel under the he is hateph patah. Hebrew הָיוּ is the look-alike in meaning. תַּקִּיפִין means mighty, and מַלְכִין means kings. Both plurals end in nun, where Hebrew מְלָכִים ends in mem. The reader’s English is And mighty kings have been over Jerusalem. Verse 19, just before, has וְהַשְׁכַּחוּ, and they found, the find you met in verse 15. The reader’s English there is it has been found.',
      },
      {
        title: 'Say it again',
        body: 'Say וּמַלְכִין תַּקִּיפִין הֲווֹ again.',
        lines: [
          { form: 'וּמַלְכִין תַּקִּיפִין הֲווֹ', sound: 'u-mal-khin tak-kee-fin ha-vo', gloss: 'And mighty kings have been' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הֲווֹ mean here?', answer: 'They were. Hebrew הָיוּ.' },
      { prompt: 'What vowel is under the he?', answer: 'Hateph patah.' },
      { prompt: 'How do מַלְכִין and תַּקִּיפִין mark the plural?', answer: 'With nun. Hebrew מְלָכִים ends in mem.' },
    ],
  },
  {
    slug: 'ezra-these-men',
    title: 'These men',
    aim: 'Hear אִלֵּךְ as these, where Hebrew has אֵלֶּה.',
    practices: ['אִלֵּךְ, these', 'שִׂימוּ, make'],
    passage: { reference: 'Ezra 4:21', href: ezra4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is make a decree that these men be made to cease.',
        lines: [
          { form: 'שִׂימוּ טְּעֵם לְבַטָּלָא גֻּבְרַיָּא אִלֵּךְ', sound: 'si-mu te-em le-vat-ta-la guv-ra-ya il-lekh', gloss: 'make a decree that these men be made to cease' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'שִׂימוּ', sound: 'si-mu', gloss: 'make', note: 'A plural command. The Hebrew look-alike is שִׂימוּ.' },
          { form: 'טְּעֵם', sound: 'te-em', gloss: 'a decree' },
          { form: 'לְבַטָּלָא', sound: 'le-vat-ta-la', gloss: 'to cease' },
          { form: 'אִלֵּךְ', sound: 'il-lekh', gloss: 'these', note: 'The Hebrew look-alike is אֵלֶּה.' },
        ],
      },
      {
        title: 'These',
        body: 'אִלֵּךְ means these. The Hebrew look-alike is אֵלֶּה. גֻּבְרַיָּא אִלֵּךְ is these men, the men emphatic and then these. שִׂימוּ is make, a plural command, and it is the Hebrew look-alike. טְּעֵם is a decree. לְבַטָּלָא is to cease. The reader’s English is Therefore make a decree that these men be made to cease, and that this city be not rebuilt.',
      },
      {
        title: 'Say it again',
        body: 'Say גֻּבְרַיָּא אִלֵּךְ again: these men.',
        lines: [
          { form: 'גֻּבְרַיָּא אִלֵּךְ', sound: 'guv-ra-ya il-lekh', gloss: 'these men' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of אִלֵּךְ?', answer: 'אֵלֶּה, these.' },
      { prompt: 'What does שִׂימוּ mean, and what form is it?', answer: 'Make. A plural command. It is the Hebrew look-alike.' },
      { prompt: 'What is לְבַטָּלָא?', answer: 'To cease. The reader’s English is be made to cease.' },
    ],
  },
  {
    slug: 'ezra-take-care',
    title: 'Take care',
    aim: 'Hear הֱווֹ, with hateph segol, as the command be.',
    practices: ['הֱווֹ, be', 'זְהִירִין, taking care'],
    passage: { reference: 'Ezra 4:22', href: ezra4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is And take care.',
        lines: [
          { form: 'וּזְהִירִין הֱווֹ', sound: 'u-ze-hee-rin he-vo', gloss: 'And take care' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'זְהִירִין', sound: 'ze-hee-rin', gloss: 'taking care', note: 'Plural participle, ending in nun.' },
          { form: 'הֱווֹ', sound: 'he-vo', gloss: 'be', note: 'Hateph segol. Verse 20 הֲווֹ, they were, has hateph patah.' },
          { form: 'שָׁלוּ', sound: 'sha-lu', gloss: 'slack' },
          { form: 'לְמָה', sound: 'le-ma', gloss: 'why', note: 'The Hebrew look-alike is לָמָּה.' },
        ],
      },
      {
        title: 'Be, as a command',
        body: 'הֱווֹ means be. The vowel is hateph segol, and it is a command. Verse 20 had הֲווֹ, they were, with hateph patah. Do not read this one as that past. זְהִירִין is taking care, a plural participle in nun. The two words together are be taking care. The reader’s English is And take care not to be slack in this matter. לְמָה is why. The Hebrew look-alike is לָמָּה.',
      },
      {
        title: 'Say it again',
        body: 'Say וּזְהִירִין הֱווֹ again, with hateph segol in the command.',
        lines: [
          { form: 'וּזְהִירִין הֱווֹ', sound: 'u-ze-hee-rin he-vo', gloss: 'And take care' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does this הֱווֹ differ from הֲווֹ in verse 20?', answer: 'This one has hateph segol and is the command be. Verse 20 has hateph patah and means they were.' },
      { prompt: 'What is the reader’s English?', answer: 'And take care.' },
      { prompt: 'What does לְמָה mean?', answer: 'Why. The Hebrew look-alike is לָמָּה.' },
    ],
  },
  {
    slug: 'ezra-by-force',
    title: 'By force and power',
    aim: 'Hear אֶדְרָע as force. Hebrew says זְרוֹעַ, with zayin.',
    practices: ['אֶדְרָע, force', 'חָיִל, power'],
    passage: { reference: 'Ezra 4:23', href: ezra4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is by force and power.',
        lines: [
          { form: 'בְּאֶדְרָע וְחָיִל', sound: 'be-ed-ra ve-kha-yil', gloss: 'by force and power' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'אֶדְרָע', sound: 'ed-ra', gloss: 'force', note: 'Hebrew זְרוֹעַ, an arm, begins with zayin.' },
          { form: 'חָיִל', sound: 'kha-yil', gloss: 'power', note: 'The Hebrew look-alike is חַיִל.' },
          { form: 'אֲזַלוּ', sound: 'a-za-lu', gloss: 'they went' },
          { form: 'בִּבְהִילוּ', sound: 'bi-ve-hi-lu', gloss: 'in haste' },
        ],
      },
      {
        title: 'Daleth, where Hebrew has zayin',
        body: 'אֶדְרָע means force. It is the word for an arm. Hebrew זְרוֹעַ begins with zayin. Aramaic has daleth. וְחָיִל is and power, and חָיִל is the Hebrew look-alike of חַיִל. The reader’s English is by force and power made them cease. אֲזַלוּ בִּבְהִילוּ is they went in haste.',
      },
      {
        title: 'Say it again',
        body: 'Say בְּאֶדְרָע וְחָיִל again.',
        lines: [
          { form: 'בְּאֶדְרָע וְחָיִל', sound: 'be-ed-ra ve-kha-yil', gloss: 'by force and power' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of אֶדְרָע, and where does the first letter differ?', answer: 'זְרוֹעַ, an arm. Hebrew has zayin. Aramaic has daleth.' },
      { prompt: 'What is the Hebrew look-alike of חָיִל?', answer: 'חַיִל, power.' },
      { prompt: 'What is the reader’s English of the line?', answer: 'By force and power.' },
    ],
  },
  {
    slug: 'ezra-the-second-year',
    title: 'Until the second year',
    aim: 'Hear תַּרְתֵּין as two, feminine, where Hebrew has שְׁתַּיִם.',
    practices: ['תַּרְתֵּין, two', 'בְּטֵלַת, it stopped'],
    passage: { reference: 'Ezra 4:24', href: ezra4 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is until the second year.',
        lines: [
          { form: 'עַד שְׁנַת תַּרְתֵּין', sound: 'ad she-nat tar-teyn', gloss: 'until the second year' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'תַּרְתֵּין', sound: 'tar-teyn', gloss: 'two', note: 'Feminine. Hebrew שְׁתַּיִם. Masculine two is תְּרֵין.' },
          { form: 'שְׁנַת', sound: 'she-nat', gloss: 'year of', note: 'Construct. The Hebrew look-alike is שְׁנַת.' },
          { form: 'בְּטֵלַת', sound: 'be-te-lat', gloss: 'it stopped', note: 'Feminine finished verb, ending in ת.' },
          { form: 'עֲבִידַת', sound: 'a-vi-dat', gloss: 'the work of' },
        ],
      },
      {
        title: 'Two, with tav',
        body: 'תַּרְתֵּין means two, and it is feminine, because שְׁנַת, year, is feminine. Hebrew says שְׁתַּיִם. The tav is where Hebrew has shin. Masculine two is תְּרֵין, where Hebrew has שְׁנַיִם. The reader’s English is until the second year. בְּטֵלַת means it stopped. The ending ת is feminine singular, with the feminine noun work. Hebrew would end that person in ה. עֲבִידַת is the work of. The reader’s English is the work on the house of God stopped.',
      },
      {
        title: 'Say it again',
        body: 'Say שְׁנַת תַּרְתֵּין again: the second year.',
        lines: [
          { form: 'שְׁנַת תַּרְתֵּין', sound: 'she-nat tar-teyn', gloss: 'the second year' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of תַּרְתֵּין?', answer: 'שְׁתַּיִם, two. Aramaic has tav where Hebrew has shin.' },
      { prompt: 'Why is the feminine used?', answer: 'שְׁנַת, year, is feminine.' },
      { prompt: 'What does בְּטֵלַת mean?', answer: 'It stopped.' },
    ],
  },
  {
    slug: 'ezra-they-prophesied',
    title: 'Prophesied',
    aim: 'Hear וְהִתְנַבִּי as he prophesied, ending in yod.',
    practices: ['וְהִתְנַבִּי, and he prophesied', 'בְּשֻׁם, in the name'],
    passage: { reference: 'Ezra 5:1', href: ezra5 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is prophesied ... in the name.',
        lines: [
          { form: 'וְהִתְנַבִּי', sound: 've-hit-nab-bi', gloss: 'and prophesied' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'וְהִתְנַבִּי', sound: 've-hit-nab-bi', gloss: 'and he prophesied', note: 'Hebrew הִתְנַבֵּא ends in aleph.' },
          { form: 'בְּשֻׁם', sound: 'be-shum', gloss: 'in the name', note: 'The Hebrew look-alike is בְּשֵׁם.' },
          { form: 'עֲלֵיהוֹן', sound: 'a-le-hon', gloss: 'over them' },
        ],
      },
      {
        title: 'The verb ends in yod',
        body: 'וְהִתְנַבִּי means and he prophesied. The ת after the ה is the reflexive stem, and the dagesh in the bet is the intensive, kin to Hebrew הִתְנַבֵּא. The word ends in hireq-yod. Hebrew הִתְנַבֵּא ends in aleph. בְּשֻׁם means in the name. The Hebrew look-alike is בְּשֵׁם, with tsere. The reader’s English is prophesied in the name of the God of Israel. The personal names in that English are not among the stored words.',
      },
      {
        title: 'Say it again',
        body: 'Say וְהִתְנַבִּי again, and end on the yod.',
        lines: [
          { form: 'וְהִתְנַבִּי', sound: 've-hit-nab-bi', gloss: 'and prophesied' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does וְהִתְנַבִּי end, where Hebrew הִתְנַבֵּא ends in aleph?', answer: 'In hireq-yod.' },
      { prompt: 'What is the Hebrew look-alike of בְּשֻׁם?', answer: 'בְּשֵׁם, in the name.' },
      { prompt: 'What is the reader’s English of the verb?', answer: 'Prophesied.' },
    ],
  },
  {
    slug: 'ezra-to-build',
    title: 'Began to rebuild',
    aim: 'Hear the mem on לְמִבְנֵא, to build. Hebrew לִבְנוֹת has no mem.',
    practices: ['לְמִבְנֵא, to build', 'וְשָׁרִיו, and they began'],
    passage: { reference: 'Ezra 5:2', href: ezra5 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is and began to rebuild.',
        lines: [
          { form: 'וְשָׁרִיו לְמִבְנֵא', sound: 've-sha-riv le-miv-ne', gloss: 'and began to rebuild' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'וְשָׁרִיו', sound: 've-sha-riv', gloss: 'and they began' },
          { form: 'לְמִבְנֵא', sound: 'le-miv-ne', gloss: 'to build', note: 'The mem is the infinitive. Hebrew לִבְנוֹת has none.' },
          { form: 'קָמוּ', sound: 'ka-mu', gloss: 'they arose', note: 'The Hebrew look-alike is קָמוּ.' },
          { form: 'לִבְּנֵא', sound: 'lib-be-ne', gloss: 'to build', note: 'Verse 3 stores the same English without the mem.' },
        ],
      },
      {
        title: 'The infinitive takes mem',
        body: 'לְמִבְנֵא means to build. The mem is the mark of the Aramaic infinitive. Hebrew לִבְנוֹת has no mem. וְשָׁרִיו means and they began, so the line is and they began to build. The reader’s English is began to rebuild. קָמוּ is they arose, the Hebrew look-alike. Verse 3 stores לִבְּנֵא for the same English, to build, without that mem. The mem form is the one to learn as the infinitive.',
      },
      {
        title: 'Say it again',
        body: 'Say לְמִבְנֵא again, and keep the mem.',
        lines: [
          { form: 'לְמִבְנֵא', sound: 'le-miv-ne', gloss: 'to build' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the mem doing on לְמִבְנֵא?', answer: 'It marks the infinitive, to build. Hebrew לִבְנוֹת has no mem.' },
      { prompt: 'What does וְשָׁרִיו mean?', answer: 'And they began.' },
      { prompt: 'What does verse 3 store for to build?', answer: 'לִבְּנֵא, without the mem.' },
    ],
  },
  {
    slug: 'ezra-who-gave-a-decree',
    title: 'Who gave a decree',
    aim: 'Hear מַן as who. Hebrew asks who with מִי.',
    practices: ['מַן, who', 'בַּיְתָא דְנָה, this house'],
    passage: { reference: 'Ezra 5:3', href: ezra5 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is Who gave you a decree to build this house.',
        lines: [
          { form: 'מַן שָׂם לְכֹם טְעֵם בַּיְתָא דְנָה לִבְּנֵא', sound: 'man sam le-khom te-em bay-ta de-na lib-be-ne', gloss: 'Who gave you a decree to build this house' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'מַן', sound: 'man', gloss: 'who', note: 'Hebrew מִי. Verse 4 uses it where the English says What.' },
          { form: 'שָׂם', sound: 'sam', gloss: 'gave', note: 'Set. The reader’s English is gave.' },
          { form: 'טְעֵם', sound: 'te-em', gloss: 'a decree' },
          { form: 'בַּיְתָא דְנָה', sound: 'bay-ta de-na', gloss: 'this house', note: 'The this follows the noun. דְּנָה is masculine, with בַּיְתָא.' },
        ],
      },
      {
        title: 'Who',
        body: 'מַן means who. Hebrew asks who with מִי, and what with מָה. Aramaic מַן covers this question. The reader’s English is Who gave you a decree to build this house. שָׂם is set, and the English is gave. בַּיְתָא דְנָה is this house. Here this follows the noun. In the copy of the letter, דְּנָה stood first. It is still masculine this, and the house is masculine, so it is not the feminine דָךְ.',
      },
      {
        title: 'Say it again',
        body: 'Say מַן שָׂם לְכֹם טְעֵם again: Who gave you a decree.',
        lines: [
          { form: 'מַן שָׂם לְכֹם טְעֵם', sound: 'man sam le-khom te-em', gloss: 'Who gave you a decree' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew word for who, beside Aramaic מַן?', answer: 'מִי.' },
      { prompt: 'Where does דְנָה stand in בַּיְתָא דְנָה?', answer: 'After the noun. This house.' },
      { prompt: 'What is the reader’s English of the question?', answer: 'Who gave you a decree to build this house.' },
    ],
  },
  {
    slug: 'ezra-what-are-the-names',
    title: 'What are the names',
    aim: 'Hear אִנּוּן as they, where Hebrew has הֵם.',
    practices: ['אִנּוּן, they', 'שְׁמָהָת, names'],
    passage: { reference: 'Ezra 5:4', href: ezra5 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is What are the names of the men.',
        lines: [
          { form: 'מַן אִנּוּן שְׁמָהָת', sound: 'man in-nun she-ma-hat', gloss: 'What are the names' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'מַן', sound: 'man', gloss: 'what', note: 'The same word as who in verse 3. The reader’s English here is What.' },
          { form: 'אִנּוּן', sound: 'in-nun', gloss: 'they', note: 'The Hebrew look-alike is הֵם.' },
          { form: 'שְׁמָהָת', sound: 'she-ma-hat', gloss: 'names', note: 'A feminine plural, ending in ת.' },
          { form: 'גֻּבְרַיָּא', sound: 'guv-ra-ya', gloss: 'the men' },
        ],
      },
      {
        title: 'They',
        body: 'אִנּוּן means they. The Hebrew look-alike is הֵם. מַן אִנּוּן שְׁמָהָת is what are the names. מַן is the who of verse 3, and the reader’s English here is What. שְׁמָהָת means names. The ending ת is a feminine plural, not the nun you have been hearing on masculine plurals. The reader’s English is What are the names of the men who are building this building?',
      },
      {
        title: 'Say it again',
        body: 'Say מַן אִנּוּן שְׁמָהָת again.',
        lines: [
          { form: 'מַן אִנּוּן שְׁמָהָת', sound: 'man in-nun she-ma-hat', gloss: 'What are the names' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of אִנּוּן?', answer: 'הֵם, they.' },
      { prompt: 'What does the reader’s English use מַן for in this verse?', answer: 'What.' },
      { prompt: 'What ending does שְׁמָהָת use?', answer: 'ת, a feminine plural. Names.' },
    ],
  },
  {
    slug: 'ezra-the-eye',
    title: 'The eye was on the elders',
    aim: 'Hear הֲוָת as she was, where Hebrew has הָיְתָה.',
    practices: ['הֲוָת, was', 'עֵין, the eye of'],
    passage: { reference: 'Ezra 5:5', href: ezra5 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is But the eye ... was on the elders.',
        lines: [
          { form: 'וְעֵין אֱלָהֲהֹם הֲוָת', sound: 've-ayn e-la-ha-hom ha-vat', gloss: 'And the eye of their God was' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'עֵין', sound: 'ayn', gloss: 'the eye of', note: 'Construct. The Hebrew look-alike is עֵין.' },
          { form: 'הֲוָת', sound: 'ha-vat', gloss: 'was', note: 'Feminine. Hebrew הָיְתָה.' },
          { form: 'שָׂבֵי', sound: 'sa-vei', gloss: 'the elders of' },
          { form: 'וְלָא בַטִּלוּ', sound: 've-la vat-ti-lu', gloss: 'and they did not stop' },
        ],
      },
      {
        title: 'Was, feminine',
        body: 'הֲוָת means was, feminine, from the verb be. The ending is ת. Hebrew הָיְתָה ends in ה. The feminine is there because עֵין, eye, is feminine. עֵין is the construct, the eye of, and it is the Hebrew look-alike. The reader’s English is But the eye of their God was on the elders of the Jews. אֱלָהֲהֹם is their God, with the plural suffix ם. וְלָא בַטִּלוּ is and they did not stop them.',
      },
      {
        title: 'Say it again',
        body: 'Say וְעֵין אֱלָהֲהֹם הֲוָת again.',
        lines: [
          { form: 'וְעֵין אֱלָהֲהֹם הֲוָת', sound: 've-ayn e-la-ha-hom ha-vat', gloss: 'And the eye of their God was' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of הֲוָת?', answer: 'הָיְתָה, she was. Aramaic ends in ת.' },
      { prompt: 'Why is the verb feminine?', answer: 'עֵין, eye, is feminine.' },
      { prompt: 'What is the Hebrew look-alike of עֵין?', answer: 'עֵין, the eye of.' },
    ],
  },
  {
    slug: 'ezra-all-peace',
    title: 'All peace',
    aim: 'Hear the emphatic כֹלָּא and שְׁלָמָא, where verse 17 had absolute שְׁלָם.',
    practices: ['שְׁלָמָא, peace', 'כֹלָּא, all'],
    passage: { reference: 'Ezra 5:6–7', href: ezra5 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is all peace.',
        lines: [
          { form: 'מַלְכָּא שְׁלָמָא כֹלָּא', sound: 'mal-ka she-la-ma kol-la', gloss: 'To the king, all peace' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'שְׁלָמָא', sound: 'she-la-ma', gloss: 'peace', note: 'Emphatic. Ezra 4:17 had absolute שְׁלָם, greeting.' },
          { form: 'כֹלָּא', sound: 'kol-la', gloss: 'all', note: 'Emphatic. Hebrew כֹּל has no final aleph.' },
          { form: 'כִּדְנָה', sound: 'kid-na', gloss: 'as follows', note: 'Like this. כְּ plus דְּנָה.' },
          { form: 'כְּתִיב', sound: 'ke-tiv', gloss: 'written', note: 'The Hebrew look-alike is כָּתוּב.' },
        ],
      },
      {
        title: 'Peace, now emphatic',
        body: 'שְׁלָמָא means peace, emphatic. Ezra 4:17 had שְׁלָם, greeting, without the aleph. כֹלָּא means all, also emphatic. Hebrew כֹּל does not add that aleph. The reader’s English is To Darius the king, all peace. The name Darius is not among the stored words. כִּדְנָה means as follows, the כְּ of like on דְּנָה, this. כְּתִיב means written, the Hebrew look-alike of כָּתוּב.',
      },
      {
        title: 'Say it again',
        body: 'Say שְׁלָמָא כֹלָּא again: all peace.',
        lines: [
          { form: 'שְׁלָמָא כֹלָּא', sound: 'she-la-ma kol-la', gloss: 'all peace' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does שְׁלָמָא differ from שְׁלָם in Ezra 4:17?', answer: 'שְׁלָמָא is emphatic, peace. שְׁלָם was absolute, and the English there was greeting.' },
      { prompt: 'What is the Hebrew look-alike of כֹלָּא, and what does Aramaic add?', answer: 'כֹּל, all. Aramaic adds the emphatic aleph.' },
      { prompt: 'What does כִּדְנָה mean?', answer: 'As follows. Like this.' },
    ],
  },
  {
    slug: 'ezra-timber',
    title: 'Huge stones, and timber',
    aim: 'Hear אָע as timber. Hebrew says עֵץ.',
    practices: ['אָע, timber', 'אֶבֶן גְּלָל, huge stones'],
    passage: { reference: 'Ezra 5:8', href: ezra5 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is with huge stones, and timber is laid in the walls.',
        lines: [
          { form: 'אֶבֶן גְּלָל וְאָע', sound: 'e-ven ge-lal ve-a', gloss: 'huge stones, and timber' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'אֶבֶן', sound: 'e-ven', gloss: 'stone', note: 'The Hebrew look-alike is אֶבֶן.' },
          { form: 'גְּלָל', sound: 'ge-lal', gloss: 'huge' },
          { form: 'וְאָע', sound: 've-a', gloss: 'and timber', note: 'Hebrew עֵץ.' },
          { form: 'אֲזַלְנָא', sound: 'a-zal-na', gloss: 'we went', note: 'The ending נָא is we, as on מְלַחְנָא.' },
        ],
      },
      {
        title: 'Timber',
        body: 'אָע means timber, wood. Hebrew says עֵץ. The consonants are not the same, so do not read אָע as a Hebrew tree word you already know. אֶבֶן גְּלָל is huge stones. אֶבֶן is the Hebrew look-alike. The reader’s English is It is being built with huge stones, and timber is laid in the walls. אֲזַלְנָא means we went. The ending נָא is the we of מְלַחְנָא.',
      },
      {
        title: 'Say it again',
        body: 'Say וְאָע again: and timber.',
        lines: [
          { form: 'וְאָע', sound: 've-a', gloss: 'and timber' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew word for the timber that Aramaic calls אָע?', answer: 'עֵץ.' },
      { prompt: 'What is אֶבֶן גְּלָל?', answer: 'Huge stones. אֶבֶן is the Hebrew look-alike.' },
      { prompt: 'What ending on אֲזַלְנָא means we?', answer: 'נָא.' },
    ],
  },
  {
    slug: 'ezra-heaven-and-earth',
    title: 'Heaven and earth',
    aim: 'Hear אַרְעָא as the earth, with ayin. Hebrew אֶרֶץ.',
    practices: ['אַרְעָא, the earth', 'אֲנַחְנָא, we'],
    passage: { reference: 'Ezra 5:9–11', href: ezra5 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is We are the servants of the God of heaven and earth.',
        lines: [
          { form: 'אֲנַחְנָא הִמּוֹ עַבְדוֹהִי דִּי אֱלָהּ שְׁמַיָּא וְאַרְעָא', sound: 'a-nakh-na him-mo av-do-hi dee e-la-ha she-ma-ya ve-ar-a', gloss: 'We are the servants of the God of heaven and earth' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'אֲנַחְנָא', sound: 'a-nakh-na', gloss: 'we', note: 'Spelled with aleph. Ezra 4:16 had אֲנַחְנָה, with he. Hebrew אֲנַחְנוּ.' },
          { form: 'הִמּוֹ', sound: 'him-mo', gloss: 'they', note: 'Here it does the work of are.' },
          { form: 'שְׁמַיָּא', sound: 'she-ma-ya', gloss: 'heaven', note: 'Emphatic.' },
          { form: 'אַרְעָא', sound: 'ar-a', gloss: 'the earth', note: 'Emphatic, with ayin. Hebrew אֶרֶץ.' },
        ],
      },
      {
        title: 'Earth, with ayin',
        body: 'Verses 9 and 10 ask again who gave the decree, and the names, with מַן and שְׁמָהָת. אַרְעָא means the earth, emphatic, and it is spelled with ayin. Hebrew אֶרֶץ is the look-alike in meaning. שְׁמַיָּא is heaven, emphatic. אֲנַחְנָא is we, the same pronoun as אֲנַחְנָה in Ezra 4:16, spelled here with aleph. Hebrew is אֲנַחְנוּ. הִמּוֹ means they, and in this sentence it does the work of are: we are his servants. The reader’s English says the God of heaven and earth. The word God is אֱלָהּ, the construct beside שְׁמַיָּא.',
      },
      {
        title: 'Say it again',
        body: 'Say שְׁמַיָּא וְאַרְעָא again: heaven and earth.',
        lines: [
          { form: 'שְׁמַיָּא וְאַרְעָא', sound: 'she-ma-ya ve-ar-a', gloss: 'heaven and earth' },
        ],
      },
    ],
    checks: [
      { prompt: 'With which letter is אַרְעָא spelled?', answer: 'Ayin. It means the earth. Hebrew אֶרֶץ.' },
      { prompt: 'How is we spelled here, beside Ezra 4:16?', answer: 'אֲנַחְנָא, with aleph. Verse 16 of chapter 4 had אֲנַחְנָה, with he.' },
      { prompt: 'What does הִמּוֹ mean, and what work does it do in this line?', answer: 'They. Here it does the work of are.' },
    ],
  },
  {
    slug: 'ezra-but',
    title: 'But',
    aim: 'Hear לָהֵן as but. In Daniel 2:11 the same word was except.',
    practices: ['לָהֵן, but', 'הַגְלִי, he carried away'],
    passage: { reference: 'Ezra 5:12', href: ezra5 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is But.',
        lines: [
          { form: 'לָהֵן', sound: 'la-hen', gloss: 'But' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'לָהֵן', sound: 'la-hen', gloss: 'But', note: 'In Daniel 2:11 this word was except.' },
          { form: 'הַרְגִּזוּ', sound: 'har-gi-zu', gloss: 'they had angered', note: 'Haphel. The Hebrew look-alike is הִרְגִּיזוּ.' },
          { form: 'יְהַב', sound: 'ye-hav', gloss: 'he gave' },
          { form: 'הַגְלִי', sound: 'hag-li', gloss: 'he carried away' },
        ],
      },
      {
        title: 'But, this time',
        body: 'לָהֵן in this verse is But. In Daniel 2:11 the same word was except. The reader’s English decides it: But because our fathers had angered the God of heaven. הַרְגִּזוּ means they had angered. It is a haphel, and the Hebrew look-alike is הִרְגִּיזוּ. הַגְלִי means he carried away. The reader’s English is carried away the people.',
      },
      {
        title: 'Say it again',
        body: 'Say לָהֵן again, and hear But.',
        lines: [
          { form: 'לָהֵן', sound: 'la-hen', gloss: 'But' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is לָהֵן in this verse?', answer: 'But.' },
      { prompt: 'What was לָהֵן in Daniel 2:11?', answer: 'Except.' },
      { prompt: 'What is the Hebrew look-alike of הַרְגִּזוּ?', answer: 'הִרְגִּיזוּ, they had angered.' },
    ],
  },
  {
    slug: 'ezra-however',
    title: 'However, in the first year',
    aim: 'Hear בְּרַם as however, a word Hebrew does not use.',
    practices: ['בְּרַם, however', 'חֲדָה, one'],
    passage: { reference: 'Ezra 5:13', href: ezra5 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is However, in the first year.',
        lines: [
          { form: 'בְּרַם בִּשְׁנַת חֲדָה', sound: 'be-ram bish-nat kha-da', gloss: 'However, in the first year' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'בְּרַם', sound: 'be-ram', gloss: 'However' },
          { form: 'שְׁנַת', sound: 'she-nat', gloss: 'year of', note: 'The Hebrew look-alike is שְׁנַת.' },
          { form: 'חֲדָה', sound: 'kha-da', gloss: 'one', note: 'Feminine. Hebrew אַחַת. The reader’s English is the first.' },
          { form: 'שָׂם טְעֵם', sound: 'sam te-em', gloss: 'made a decree' },
        ],
      },
      {
        title: 'However',
        body: 'בְּרַם means however. It is not the לָהֵן of the verse before, and it is not a Hebrew word. Hebrew would reach for אוּלָם or אַךְ. חֲדָה means one, feminine, with שְׁנַת, year. Hebrew אַחַת is the look-alike in meaning. The reader’s English is the first year. שָׂם טְעֵם is made a decree, the set a decree you met when the officials asked who gave it.',
      },
      {
        title: 'Say it again',
        body: 'Say בְּרַם בִּשְׁנַת חֲדָה again.',
        lines: [
          { form: 'בְּרַם בִּשְׁנַת חֲדָה', sound: 'be-ram bish-nat kha-da', gloss: 'However, in the first year' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does בְּרַם mean?', answer: 'However.' },
      { prompt: 'Is בְּרַם the same word as לָהֵן?', answer: 'No. לָהֵן in the verse before is But. בְּרַם is However.' },
      { prompt: 'What does חֲדָה mean with שְׁנַת?', answer: 'One, feminine. The reader’s English is the first year. Hebrew אַחַת.' },
    ],
  },
  {
    slug: 'ezra-take-these',
    title: 'Take, go',
    aim: 'Hear אֵזֶל as go. Hebrew sends you with לֵךְ.',
    practices: ['אֵזֶל, go', 'שֵׂא, take'],
    passage: { reference: 'Ezra 5:14–15', href: ezra5 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is Take these vessels, go.',
        lines: [
          { form: 'שֵׂא אֵזֶל', sound: 'se a-zel', gloss: 'Take, go' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'שֵׂא', sound: 'se', gloss: 'take', note: 'A command. The Hebrew look-alike is שָׂא.' },
          { form: 'אֵזֶל', sound: 'a-zel', gloss: 'go', note: 'Hebrew לֵךְ, from הָלַךְ.' },
          { form: 'אַתְרֵהּ', sound: 'at-reh', gloss: 'its site' },
          { form: 'יִתְבְּנֵא', sound: 'yit-be-ne', gloss: 'let it be rebuilt' },
        ],
      },
      {
        title: 'Go',
        body: 'Verse 14 stores דַהֲבָה וְכַסְפָּא, gold and silver, the Hebrew look-alikes, for the vessels. The names in that English are not stored. אֵזֶל means go. It is a command. Hebrew says לֵךְ, from הָלַךְ. Aramaic does not use that verb here. שֵׂא means take, a command, and it is the Hebrew look-alike of שָׂא. The reader’s English is Take these vessels, go and put them in the temple. The word for these in the stored line is unpointed, so it is not given vowels here. יִתְבְּנֵא is let it be rebuilt. אַתְרֵהּ is its site.',
      },
      {
        title: 'Say it again',
        body: 'Say שֵׂא אֵזֶל again: Take, go.',
        lines: [
          { form: 'שֵׂא אֵזֶל', sound: 'se a-zel', gloss: 'Take, go' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֵזֶל mean, and what does Hebrew use instead?', answer: 'Go. Hebrew לֵךְ, from הָלַךְ.' },
      { prompt: 'What is the Hebrew look-alike of שֵׂא?', answer: 'שָׂא, take.' },
      { prompt: 'What is אַתְרֵהּ?', answer: 'Its site.' },
    ],
  },
  {
    slug: 'ezra-not-yet-finished',
    title: 'It is not yet finished',
    aim: 'Hear שְׁלִם as finished. The consonants are the Hebrew look-alike שָׁלֵם.',
    practices: ['שְׁלִם, finished', 'לָא, not'],
    passage: { reference: 'Ezra 5:16', href: ezra5 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is and it is not yet finished.',
        lines: [
          { form: 'וְלָא שְׁלִם', sound: 've-la she-lim', gloss: 'and it is not yet finished' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'לָא', sound: 'la', gloss: 'not' },
          { form: 'שְׁלִם', sound: 'she-lim', gloss: 'finished', note: 'The Hebrew look-alike is שָׁלֵם.' },
          { form: 'מִתְבְּנֵא', sound: 'mit-be-ne', gloss: 'being built' },
          { form: 'כְּעַן', sound: 'ke-an', gloss: 'now', note: 'Kin to כְּעֶנֶת, and now.' },
        ],
      },
      {
        title: 'Finished',
        body: 'שְׁלִם means finished. The consonants are the Hebrew look-alike שָׁלֵם, complete. The vowels are shewa and hireq, she-lim, not the Hebrew sha-lem. וְלָא שְׁלִם is and it is not finished. The reader’s English is and it is not yet finished. מִתְבְּנֵא means being built. כְּעַן means now, kin to the and now of the letters.',
      },
      {
        title: 'Say it again',
        body: 'Say וְלָא שְׁלִם again.',
        lines: [
          { form: 'וְלָא שְׁלִם', sound: 've-la she-lim', gloss: 'and it is not yet finished' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of שְׁלִם?', answer: 'שָׁלֵם. The Aramaic vowels are shewa and hireq.' },
      { prompt: 'What is the reader’s English?', answer: 'And it is not yet finished.' },
      { prompt: 'What does כְּעַן mean?', answer: 'Now.' },
    ],
  },
  {
    slug: 'ezra-if-it-seems-good',
    title: 'If it seems good to the king',
    aim: 'Hear טָב as good, with patah. Hebrew טוֹב has a holem.',
    practices: ['טָב, good', 'הֵן, if'],
    passage: { reference: 'Ezra 5:17', href: ezra5 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is if it seems good to the king.',
        lines: [
          { form: 'הֵן עַל מַלְכָּא טָב', sound: 'hen al mal-ka tav', gloss: 'if it seems good to the king' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'הֵן', sound: 'hen', gloss: 'if' },
          { form: 'עַל', sound: 'al', gloss: 'to', note: 'The reader’s English of עַל מַלְכָּא טָב is seems good to the king.' },
          { form: 'טָב', sound: 'tav', gloss: 'good', note: 'Patah. Hebrew טוֹב has a holem.' },
          { form: 'גִּנְזַיָּא', sound: 'gin-za-ya', gloss: 'the archives', note: 'Emphatic plural.' },
        ],
      },
      {
        title: 'Good, with patah',
        body: 'טָב means good. The vowel is patah. Hebrew טוֹב has a holem, tov. עַל מַלְכָּא טָב is good upon the king, and the reader’s English is if it seems good to the king. הֵן is if. גִּנְזַיָּא is the archives. The reader’s English is let search be made in the royal archives.',
      },
      {
        title: 'Say it again',
        body: 'Say הֵן עַל מַלְכָּא טָב again.',
        lines: [
          { form: 'הֵן עַל מַלְכָּא טָב', sound: 'hen al mal-ka tav', gloss: 'if it seems good to the king' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does טָב differ from Hebrew טוֹב?', answer: 'טָב has patah. Hebrew טוֹב has a holem.' },
      { prompt: 'What is the reader’s English of the line?', answer: 'If it seems good to the king.' },
      { prompt: 'What is גִּנְזַיָּא?', answer: 'The archives.' },
    ],
  },
  {
    slug: 'ezra-a-scroll',
    title: 'A scroll was found',
    aim: 'Hear וְהִשְׁתְּכַח as it was found, the passive of the verb that means find.',
    practices: ['וְהִשְׁתְּכַח, and it was found', 'מְגִלָּה, a scroll'],
    passage: { reference: 'Ezra 6:1–2', href: ezra6 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is a scroll was found.',
        lines: [
          { form: 'וְהִשְׁתְּכַח … מְגִלָּה חֲדָה', sound: 've-hish-te-khakh … me-gil-la kha-da', gloss: 'and a scroll was found' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'וְהִשְׁתְּכַח', sound: 've-hish-te-khakh', gloss: 'and it was found', note: 'Passive of find. The root already begins with shin, so the shin stands before the tav.' },
          { form: 'מְגִלָּה', sound: 'me-gil-la', gloss: 'a scroll', note: 'The Hebrew look-alike is מְגִלָּה.' },
          { form: 'חֲדָה', sound: 'kha-da', gloss: 'one', note: 'With מְגִלָּה the reader’s English is a scroll.' },
          { form: 'כְּתִיב', sound: 'ke-tiv', gloss: 'written' },
        ],
      },
      {
        title: 'Was found',
        body: 'וְהִשְׁתְּכַח means and it was found. The verb is the שׁכח that means find, not the Hebrew forget. The tav marks the passive stem. The root already begins with shin, so that shin stands before the tav, the same swap Hebrew makes in a form like הִשְׁתַּמֵּר. This is not the extra shin inside יִשְׁתַּכְלְלוּן, which is added to a root that had none. You met the active in Ezra 4:15, וּתְהַשְׁכַּח, you will find. מְגִלָּה חֲדָה is one scroll, and the reader’s English is a scroll. מְגִלָּה is the Hebrew look-alike. Verse 1 has the king make a decree and a search in the house of the archives. The scroll is what that search found.',
      },
      {
        title: 'Say it again',
        body: 'Say וְהִשְׁתְּכַח … מְגִלָּה חֲדָה again.',
        lines: [
          { form: 'וְהִשְׁתְּכַח … מְגִלָּה חֲדָה', sound: 've-hish-te-khakh … me-gil-la kha-da', gloss: 'and a scroll was found' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וְהִשְׁתְּכַח mean?', answer: 'And it was found.' },
      { prompt: 'How does this differ from וּתְהַשְׁכַּח in Ezra 4:15?', answer: 'That was you will find. This is passive, it was found. Both are the verb find, not Hebrew forget.' },
      { prompt: 'What is the Hebrew look-alike of מְגִלָּה?', answer: 'מְגִלָּה, a scroll.' },
    ],
  },
  {
    slug: 'ezra-sixty-cubits',
    title: 'Its height sixty cubits',
    aim: 'Hear אַמִּין as cubits, ending in nun. Hebrew אַמּוֹת ends in tav.',
    practices: ['אַמִּין, cubits', 'רוּמֵהּ, its height'],
    passage: { reference: 'Ezra 6:3', href: ezra6 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is Its height shall be sixty cubits.',
        lines: [
          { form: 'רוּמֵהּ אַמִּין שִׁתִּין', sound: 'ru-meh am-min shit-tin', gloss: 'Its height sixty cubits' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'רוּמֵהּ', sound: 'ru-meh', gloss: 'its height', note: 'The suffix הּ is its.' },
          { form: 'אַמִּין', sound: 'am-min', gloss: 'cubits', note: 'Plural in nun. Hebrew אַמּוֹת ends in tav.' },
          { form: 'שִׁתִּין', sound: 'shit-tin', gloss: 'sixty', note: 'Already met. Hebrew שִׁשִּׁים ends in mem.' },
          { form: 'פְּתָיֵהּ', sound: 'pe-ta-yeh', gloss: 'its breadth' },
        ],
      },
      {
        title: 'Cubits end in nun',
        body: 'אַמִּין means cubits. The plural ends in nun. Hebrew אַמּוֹת ends in tav. שִׁתִּין is sixty, the nun you already met, where Hebrew שִׁשִּׁים ends in mem. רוּמֵהּ means its height. The suffix is הּ, its, not the Hebrew וֹ. פְּתָיֵהּ is its breadth, with the same suffix. The reader’s English is Its height shall be sixty cubits and its breadth sixty cubits.',
      },
      {
        title: 'Say it again',
        body: 'Say רוּמֵהּ אַמִּין שִׁתִּין again.',
        lines: [
          { form: 'רוּמֵהּ אַמִּין שִׁתִּין', sound: 'ru-meh am-min shit-tin', gloss: 'Its height sixty cubits' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does אַמִּין differ from Hebrew אַמּוֹת?', answer: 'Cubits. Aramaic ends in nun. Hebrew ends in tav.' },
      { prompt: 'What is the suffix on רוּמֵהּ?', answer: 'הּ, its. Its height.' },
      { prompt: 'What is the reader’s English?', answer: 'Its height shall be sixty cubits.' },
    ],
  },
  {
    slug: 'ezra-three-layers',
    title: 'Three layers of great stones',
    aim: 'Hear תְּלָתָא as three. Hebrew שְׁלֹשָׁה has shin.',
    practices: ['תְּלָתָא, three', 'אָע, timber'],
    passage: { reference: 'Ezra 6:4', href: ezra6 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is three layers of great stones.',
        lines: [
          { form: 'נִדְבָּכִין דִּי אֶבֶן גְּלָל תְּלָתָא', sound: 'nid-ba-khin di e-ven ge-lal te-la-ta', gloss: 'three layers of great stones' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'תְּלָתָא', sound: 'te-la-ta', gloss: 'three', note: 'Hebrew שְׁלֹשָׁה. Aramaic has tav and lamed where Hebrew has shin.' },
          { form: 'נִדְבָּכִין', sound: 'nid-ba-khin', gloss: 'layers', note: 'Plural in nun.' },
          { form: 'אָע', sound: 'a', gloss: 'timber', note: 'The timber of Ezra 5:8. Hebrew עֵץ.' },
          { form: 'חֲדַת', sound: 'kha-dat', gloss: 'new' },
        ],
      },
      {
        title: 'Three',
        body: 'תְּלָתָא means three. Hebrew שְׁלֹשָׁה has shin where this word has tav. That is the same shift you heard in תַּרְתֵּין and שְׁתַּיִם. נִדְבָּכִין means layers, plural in nun. The reader’s English is three layers of great stones and one layer of timber. אָע is timber, the word from Ezra 5:8. חֲדַת means new. The English one comes from the singular layer, not from a second word for one.',
      },
      {
        title: 'Say it again',
        body: 'Say תְּלָתָא again: three.',
        lines: [
          { form: 'תְּלָתָא', sound: 'te-la-ta', gloss: 'three' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew word for the three that Aramaic calls תְּלָתָא?', answer: 'שְׁלֹשָׁה. Hebrew has shin where Aramaic has tav.' },
      { prompt: 'What does חֲדַת mean?', answer: 'New.' },
      { prompt: 'What is אָע?', answer: 'Timber. Hebrew עֵץ.' },
    ],
  },
  {
    slug: 'ezra-let-the-work-alone',
    title: 'Let the work alone',
    aim: 'Hear שְׁבֻקוּ as a plural command, ending in וּ, with no nun.',
    practices: ['שְׁבֻקוּ, let alone', 'רַחִיקִין, far'],
    passage: { reference: 'Ezra 6:5–7', href: ezra6 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is Let the work on this house of God alone.',
        lines: [
          { form: 'שְׁבֻקוּ לַעֲבִידַת בֵּית אֱלָהָא דֵךְ', sound: 'she-vu-ku la-a-vi-dat bet e-la-ha dekh', gloss: 'Let the work on this house of God alone' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'שְׁבֻקוּ', sound: 'she-vu-ku', gloss: 'let alone', note: 'A plural command. It ends in וּ, not וּן.' },
          { form: 'עֲבִידַת', sound: 'a-vi-dat', gloss: 'the work of' },
          { form: 'דֵךְ', sound: 'dekh', gloss: 'this', note: 'Masculine that, with בֵּית. Feminine that was דָךְ.' },
          { form: 'רַחִיקִין הֲווֹ', sound: 'ra-khi-kin ha-vo', gloss: 'keep away', note: 'Verse 6. Far, and the verb be. The reader’s English is keep away.' },
        ],
      },
      {
        title: 'The command has no nun',
        body: 'Verse 5 repeats the vessels, דַהֲבָה וְכַסְפָּא, gold and silver. שְׁבֻקוּ means let alone, leave. It is a plural command, and it ends in וּ. The nun you know belongs on the imperfect and on many participles, not on this command. Hebrew would say עִזְבוּ for leave. דֵךְ is the masculine that, with בֵּית, house. The feminine that in chapter 4 was דָךְ. The reader’s English is Let the work on this house of God alone. God is not a stored word in the line. Verse 6 has רַחִיקִין הֲווֹ, far, with the verb be. The reader’s English is keep away.',
      },
      {
        title: 'Say it again',
        body: 'Say שְׁבֻקוּ again, and stop at וּ.',
        lines: [
          { form: 'שְׁבֻקוּ', sound: 'she-vu-ku', gloss: 'let alone' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why does שְׁבֻקוּ not end in nun?', answer: 'It is a plural command. The ending is וּ. The nun belongs on imperfects and many participles.' },
      { prompt: 'What is דֵךְ, beside the feminine דָךְ?', answer: 'Masculine that, with בֵּית, this house.' },
      { prompt: 'What is the reader’s English of רַחִיקִין הֲווֹ?', answer: 'Keep away.' },
    ],
  },
  {
    slug: 'ezra-his-sons',
    title: 'The king and his sons',
    aim: 'Hear וּבְנוֹהִי as his sons. Hebrew בָּנָיו.',
    practices: ['וּבְנוֹהִי, and his sons', 'לְחַיֵּי, for the life of'],
    passage: { reference: 'Ezra 6:8–10', href: ezra6 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is for the life of the king and his sons.',
        lines: [
          { form: 'לְחַיֵּי מַלְכָּא וּבְנוֹהִי', sound: 'le-kha-yay mal-ka u-ve-no-hi', gloss: 'for the life of the king and his sons' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'לְחַיֵּי', sound: 'le-kha-yay', gloss: 'for the life of', note: 'The Hebrew look-alike is לְחַיֵּי.' },
          { form: 'וּבְנוֹהִי', sound: 'u-ve-no-hi', gloss: 'and his sons', note: 'The suffix וֹהִי is his, on a plural. Hebrew בָּנָיו.' },
          { form: 'יוֹם בְּיוֹם', sound: 'yom be-yom', gloss: 'day by day', note: 'Verse 9. The Hebrew look-alike is יוֹם בְּיוֹם.' },
          { form: 'לָא שָׁלוּ', sound: 'la sha-lu', gloss: 'without fail', note: 'The reader’s English of verse 9.' },
        ],
      },
      {
        title: 'His, on the plural',
        body: 'Verse 8 already uses אָסְפַּרְנָא for the cost, the diligence of the later decree. וּבְנוֹהִי means and his sons. The ending וֹהִי is his, on a plural noun. Hebrew says בָּנָיו. לְחַיֵּי means for the life of, and it is the Hebrew look-alike. The reader’s English is pray for the life of the king and his sons. Verse 9 has יוֹם בְּיוֹם, day by day, the Hebrew look-alike, and לָא שָׁלוּ, which the reader’s English gives as without fail.',
      },
      {
        title: 'Say it again',
        body: 'Say וּבְנוֹהִי again: and his sons.',
        lines: [
          { form: 'וּבְנוֹהִי', sound: 'u-ve-no-hi', gloss: 'and his sons' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of וּבְנוֹהִי?', answer: 'בָּנָיו, his sons. The Aramaic suffix is וֹהִי.' },
      { prompt: 'What is לְחַיֵּי?', answer: 'For the life of. It is the Hebrew look-alike.' },
      { prompt: 'What is יוֹם בְּיוֹם in verse 9?', answer: 'Day by day. The Hebrew look-alike.' },
    ],
  },
  {
    slug: 'ezra-his-house',
    title: 'A beam from his house',
    aim: 'Hear בַּיְתֵהּ as his house. The suffix is הּ. Hebrew בֵּיתוֹ uses vav.',
    practices: ['בַּיְתֵהּ, his house', 'יִתְנְסַח, shall be pulled'],
    passage: { reference: 'Ezra 6:11', href: ezra6 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is a beam shall be pulled out of his house.',
        lines: [
          { form: 'יִתְנְסַח אָע מִן בַּיְתֵהּ', sound: 'yit-ne-sakh a min bay-teh', gloss: 'a beam shall be pulled out of his house' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'יִתְנְסַח', sound: 'yit-ne-sakh', gloss: 'shall be pulled' },
          { form: 'אָע', sound: 'a', gloss: 'a beam', note: 'The timber of Ezra 5:8. Here the reader’s English is a beam.' },
          { form: 'בַּיְתֵהּ', sound: 'bay-teh', gloss: 'his house', note: 'The suffix הּ is his. Hebrew בֵּיתוֹ.' },
          { form: 'אֱנָשׁ', sound: 'e-nash', gloss: 'anyone', note: 'The Hebrew look-alike is אֱנוֹשׁ, a man.' },
        ],
      },
      {
        title: 'His, on the singular',
        body: 'בַּיְתֵהּ means his house. On a singular noun, his is הּ. Hebrew בֵּיתוֹ writes vav. This is not the וֹהִי of וּבְנוֹהִי, his sons, which is his on a plural. אָע is the timber you met, and the reader’s English here is a beam. יִתְנְסַח means shall be pulled. The reader’s English is a beam shall be pulled out of his house, and he shall be impaled on it, and his house shall be made a dunghill.',
      },
      {
        title: 'Say it again',
        body: 'Say בַּיְתֵהּ again, and hear the הּ.',
        lines: [
          { form: 'בַּיְתֵהּ', sound: 'bay-teh', gloss: 'his house' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the suffix on בַּיְתֵהּ, and what is the Hebrew?', answer: 'הּ, his. Hebrew בֵּיתוֹ.' },
      { prompt: 'How does that differ from וּבְנוֹהִי?', answer: 'הּ is his on a singular noun. וֹהִי is his on a plural, his sons.' },
      { prompt: 'What is אָע in this verse’s English?', answer: 'A beam. Earlier it was timber.' },
    ],
  },
  {
    slug: 'ezra-with-diligence',
    title: 'With all diligence',
    aim: 'Hear אָסְפַּרְנָא as with all diligence, a word Hebrew does not have.',
    practices: ['אָסְפַּרְנָא, with all diligence', 'אֲנָה שָׂמֶת, I make'],
    passage: { reference: 'Ezra 6:12–14', href: ezra6 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is let it be done with all diligence.',
        lines: [
          { form: 'אָסְפַּרְנָא יִתְעֲבִד', sound: 'as-par-na yit-a-vid', gloss: 'let it be done with all diligence' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'אָסְפַּרְנָא', sound: 'as-par-na', gloss: 'with all diligence' },
          { form: 'יִתְעֲבִד', sound: 'yit-a-vid', gloss: 'let it be done' },
          { form: 'אֲנָה', sound: 'a-na', gloss: 'I', note: 'Already met. Hebrew אֲנִי.' },
          { form: 'שָׂמֶת', sound: 'sa-met', gloss: 'I make', note: 'I have set. The reader’s English is I make a decree.' },
        ],
      },
      {
        title: 'Diligence',
        body: 'אָסְפַּרְנָא means with all diligence. It is not a Hebrew word. The letters use it when the order is to be carried out in full. יִתְעֲבִד means let it be done. אֲנָה is I, which you know, and Hebrew is אֲנִי. שָׂמֶת is I have set. The reader’s English is I Darius make a decree; let it be done with all diligence. The name Darius is not among the stored words. Verse 13 says they did, עֲבַדוּ, with the same diligence. Verse 14 says the elders built and prospered, וּמַצְלְחִין.',
      },
      {
        title: 'Say it again',
        body: 'Say אָסְפַּרְנָא again: with all diligence.',
        lines: [
          { form: 'אָסְפַּרְנָא', sound: 'as-par-na', gloss: 'with all diligence' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אָסְפַּרְנָא mean?', answer: 'With all diligence.' },
      { prompt: 'What does יִתְעֲבִד mean?', answer: 'Let it be done.' },
      { prompt: 'What is אֲנָה?', answer: 'I. Hebrew אֲנִי.' },
    ],
  },
  {
    slug: 'ezra-the-third-day',
    title: 'The third day',
    aim: 'Hear תְּלָתָה as three, and שֵׁת as six. A date reads them as the third day and the sixth year.',
    practices: ['תְּלָתָה, three', 'שֵׁת, six'],
    passage: { reference: 'Ezra 6:15', href: ezra6 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is on the third day of the month of Adar, in the sixth year.',
        lines: [
          { form: 'יוֹם תְּלָתָה', sound: 'yom te-la-ta', gloss: 'the third day' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'תְּלָתָה', sound: 'te-la-ta', gloss: 'three', note: 'The cardinal, like תְּלָתָא. Hebrew שְׁלֹשָׁה. The reader’s English of the date is the third day.' },
          { form: 'אֲדָר', sound: 'a-dar', gloss: 'Adar', note: 'The Hebrew look-alike is אֲדָר.' },
          { form: 'שֵׁת', sound: 'shet', gloss: 'six', note: 'Hebrew שֵׁשׁ. The reader’s English is the sixth year.' },
          { form: 'לִירַח', sound: 'li-yakh', gloss: 'of the month', note: 'Hebrew יֶרַח.' },
        ],
      },
      {
        title: 'Tav, where Hebrew has shin',
        body: 'תְּלָתָה means three, the same number as תְּלָתָא in the layers. It is not an ordinal. Hebrew שְׁלֹשָׁה is the look-alike. On a date, day three is read as the third day, which is the reader’s English. שֵׁת means six. Hebrew שֵׁשׁ. Year six is read as the sixth year. Both words have tav where Hebrew has shin. אֲדָר is Adar, the Hebrew look-alike. לִירַח is of the month. Hebrew יֶרַח.',
      },
      {
        title: 'Say it again',
        body: 'Say יוֹם תְּלָתָה again, then שֵׁת.',
        lines: [
          { form: 'יוֹם תְּלָתָה', sound: 'yom te-la-ta', gloss: 'the third day' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is תְּלָתָה, and why does the English say the third day?', answer: 'Three, the same number as תְּלָתָא. On a date, day three is the third day. Hebrew שְׁלֹשָׁה.' },
      { prompt: 'What is שֵׁת, and what is the Hebrew?', answer: 'Six. Hebrew שֵׁשׁ. The reader’s English is the sixth year.' },
      { prompt: 'What letter does Aramaic use where those Hebrew words have shin?', answer: 'Tav.' },
    ],
  },
  {
    slug: 'ezra-two-hundred',
    title: 'Two hundred rams',
    aim: 'Hear מָאתַיִן as two hundred, ending in nun. Hebrew מָאתַיִם ends in mem.',
    practices: ['מָאתַיִן, two hundred', 'מְאָה, a hundred'],
    passage: { reference: 'Ezra 6:16–17', href: ezra6 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is 200 rams.',
        lines: [
          { form: 'דִּכְרִין מָאתַיִן', sound: 'dikh-rin ma-ta-yin', gloss: '200 rams' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'מָאתַיִן', sound: 'ma-ta-yin', gloss: 'two hundred', note: 'Hebrew מָאתַיִם ends in mem.' },
          { form: 'מְאָה', sound: 'me-a', gloss: 'a hundred', note: 'The Hebrew look-alike is מֵאָה.' },
          { form: 'תּוֹרִין', sound: 'to-rin', gloss: 'bulls', note: 'Plural in nun.' },
          { form: 'חֲנֻכַּת', sound: 'kha-nuk-kat', gloss: 'the dedication of', note: 'Verse 16. The Hebrew look-alike is חֲנֻכַּת.' },
        ],
      },
      {
        title: 'The dual ends in nun',
        body: 'מָאתַיִן means two hundred. The ending יִן is the dual. Hebrew מָאתַיִם ends in mem. מְאָה means a hundred, the Hebrew look-alike of מֵאָה. תּוֹרִין מְאָה is a hundred bulls. The reader’s English is 100 bulls, 200 rams, 400 lambs. Verse 16 is the dedication, חֲנֻכַּת, the Hebrew look-alike, celebrated with joy, בְּחֶדְוָה, also a Hebrew look-alike.',
      },
      {
        title: 'Say it again',
        body: 'Say מָאתַיִן again, and keep the nun.',
        lines: [
          { form: 'מָאתַיִן', sound: 'ma-ta-yin', gloss: 'two hundred' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does מָאתַיִן differ from Hebrew מָאתַיִם?', answer: 'Two hundred. Aramaic ends in nun. Hebrew ends in mem.' },
      { prompt: 'What is מְאָה?', answer: 'A hundred. The Hebrew look-alike is מֵאָה.' },
      { prompt: 'What is חֲנֻכַּת?', answer: 'The dedication of. The Hebrew look-alike.' },
    ],
  },
  {
    slug: 'ezra-as-it-is-written',
    title: 'As it is written',
    aim: 'Hear כִּכְתָב as according to the writing. Hebrew כַּכָּתוּב is a participle.',
    practices: ['כִּכְתָב, according to the writing', 'סְפַר, book'],
    passage: { reference: 'Ezra 6:18', href: ezra6 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is as it is written in the Book.',
        lines: [
          { form: 'כִּכְתָב סְפַר', sound: 'ki-ke-tav se-far', gloss: 'as it is written in the Book' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'כִּכְתָב', sound: 'ki-ke-tav', gloss: 'according to the writing', note: 'A noun. Hebrew כַּכָּתוּב is a participle, written.' },
          { form: 'סְפַר', sound: 'se-far', gloss: 'the book of', note: 'Construct. Hebrew סֵפֶר.' },
          { form: 'כָהֲנַיָּא', sound: 'ka-ha-na-ya', gloss: 'the priests', note: 'Emphatic plural. Hebrew הַכֹּהֲנִים ends in mem.' },
          { form: 'וַהֲקִימוּ', sound: 'va-ha-ki-mu', gloss: 'and they set' },
        ],
      },
      {
        title: 'According to the writing',
        body: 'כִּכְתָב means according to the writing. כְּתָב is a noun, writing. Hebrew כַּכָּתוּב is a participle, written, and the reader’s English uses that sense: as it is written. Do not parse כִּכְתָב as that Hebrew participle. סְפַר is the book of, construct. Hebrew סֵפֶר has tsere. The reader’s English continues of Moses. That name is not among the stored words. כָהֲנַיָּא is the priests, emphatic plural, where Hebrew הַכֹּהֲנִים ends in mem.',
      },
      {
        title: 'Say it again',
        body: 'Say כִּכְתָב סְפַר again.',
        lines: [
          { form: 'כִּכְתָב סְפַר', sound: 'ki-ke-tav se-far', gloss: 'as it is written in the Book' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is כִּכְתָב, and what is Hebrew כַּכָּתוּב?', answer: 'According to the writing, a noun. Hebrew כַּכָּתוּב is a participle, written. The reader’s English is as it is written.' },
      { prompt: 'What is סְפַר?', answer: 'The book of. Hebrew סֵפֶר.' },
      { prompt: 'How does כָהֲנַיָּא differ from Hebrew הַכֹּהֲנִים?', answer: 'The priests, emphatic plural. Hebrew ends in mem.' },
    ],
  },
  {
    slug: 'ezra-king-of-kings',
    title: 'King of kings',
    aim: 'Hear מַלְכַיָּא as kings, the emphatic plural, beside absolute מַלְכִין.',
    practices: ['מַלְכַיָּא, kings', 'גְּמִיר, Peace'],
    passage: { reference: 'Ezra 7:12', href: ezra7 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is king of kings.',
        lines: [
          { form: 'מֶלֶךְ מַלְכַיָּא', sound: 'me-lekh mal-kha-ya', gloss: 'king of kings' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'מֶלֶךְ', sound: 'me-lekh', gloss: 'king', note: 'Absolute. The Hebrew look-alike is מֶלֶךְ.' },
          { form: 'מַלְכַיָּא', sound: 'mal-kha-ya', gloss: 'kings', note: 'Emphatic plural. Absolute plural is מַלְכִין.' },
          { form: 'כָהֲנָא', sound: 'ka-ha-na', gloss: 'the priest', note: 'Emphatic. Hebrew הַכֹּהֵן.' },
          { form: 'דָּתָא', sound: 'da-ta', gloss: 'the Law', note: 'Emphatic. The reader’s English is the Law.' },
          { form: 'גְּמִיר', sound: 'ge-mir', gloss: 'Peace', note: 'The word is complete. The reader’s English is Peace.' },
        ],
      },
      {
        title: 'Kings, emphatic',
        body: 'מַלְכַיָּא means kings, emphatic plural. The ending יָּא is that plural. Absolute kings is מַלְכִין, with nun. מֶלֶךְ מַלְכַיָּא is king of kings. מֶלֶךְ is the Hebrew look-alike. כָהֲנָא is the priest, emphatic, where Hebrew says הַכֹּהֵן. דָּתָא is the Law, emphatic. גְּמִיר means complete, and the reader’s English of it is Peace. It is not the word שְׁלָם. The spelling of the king’s name in this verse uses samekh, אַרְתַּחְשַׁסְתְּא. Chapter 4 stored shin in that name.',
      },
      {
        title: 'Say it again',
        body: 'Say מֶלֶךְ מַלְכַיָּא again.',
        lines: [
          { form: 'מֶלֶךְ מַלְכַיָּא', sound: 'me-lekh mal-kha-ya', gloss: 'king of kings' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does מַלְכַיָּא differ from מַלְכִין?', answer: 'מַלְכַיָּא is the emphatic plural, kings. מַלְכִין is the absolute plural.' },
      { prompt: 'What does גְּמִיר mean, and what is the reader’s English?', answer: 'Complete. The reader’s English is Peace. It is not שְׁלָם.' },
      { prompt: 'What is כָהֲנָא?', answer: 'The priest, emphatic. Hebrew הַכֹּהֵן.' },
    ],
  },
  {
    slug: 'ezra-freely-offers',
    title: 'Who freely offers',
    aim: 'Hear the tav inside מִתְנַדַּב. Hebrew מִתְנַדֵּב has tsere.',
    practices: ['מִתְנַדַּב, who freely offers', 'יְהָךְ, may go'],
    passage: { reference: 'Ezra 7:13', href: ezra7 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is who freely offers.',
        lines: [
          { form: 'מִתְנַדַּב', sound: 'mit-nad-dav', gloss: 'who freely offers' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'מִתְנַדַּב', sound: 'mit-nad-dav', gloss: 'who freely offers', note: 'The ת is inside the verb. Hebrew מִתְנַדֵּב has tsere.' },
          { form: 'יְהָךְ', sound: 'ye-hakh', gloss: 'may go' },
          { form: 'לִמְהָךְ', sound: 'lim-hakh', gloss: 'to go' },
          { form: 'עַמָּה', sound: 'am-ma', gloss: 'the people', note: 'The Hebrew look-alike is עַם.' },
        ],
      },
      {
        title: 'The tav is inside',
        body: 'מִתְנַדַּב means one who freely offers. The tav after the mem is the reflexive stem, kin to the Hebrew hithpael. The Hebrew look-alike is מִתְנַדֵּב, with tsere under the dalet. This form has patah: mit-nad-dav. The reader’s English is who freely offers to go to Jerusalem, may go with you. יְהָךְ is may go. לִמְהָךְ is to go. The place name is not among the stored words.',
      },
      {
        title: 'Say it again',
        body: 'Say מִתְנַדַּב again, with patah at the end.',
        lines: [
          { form: 'מִתְנַדַּב', sound: 'mit-nad-dav', gloss: 'who freely offers' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of מִתְנַדַּב, and how do the vowels differ?', answer: 'מִתְנַדֵּב. Hebrew has tsere. This has patah.' },
      { prompt: 'What is the tav doing?', answer: 'It marks the reflexive stem, one who freely offers.' },
      { prompt: 'What does יְהָךְ mean?', answer: 'May go.' },
    ],
  },
  {
    slug: 'ezra-seven-counselors',
    title: 'His seven counselors',
    aim: 'Hear שִׁבְעַת as seven. It is the Hebrew look-alike.',
    practices: ['שִׁבְעַת, seven', 'יָעֲטֹהִי, his counselors'],
    passage: { reference: 'Ezra 7:14', href: ezra7 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is his seven counselors.',
        lines: [
          { form: 'שִׁבְעַת יָעֲטֹהִי', sound: 'shiv-at ya-a-to-hi', gloss: 'his seven counselors' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'שִׁבְעַת', sound: 'shiv-at', gloss: 'seven', note: 'Construct. The Hebrew look-alike is שִׁבְעַת.' },
          { form: 'יָעֲטֹהִי', sound: 'ya-a-to-hi', gloss: 'his counselors', note: 'The suffix וֹהִי is his, as on וּבְנוֹהִי.' },
          { form: 'שְׁלִיחַ', sound: 'she-li-akh', gloss: 'sent' },
          { form: 'בְּדָת', sound: 'be-dat', gloss: 'according to the Law' },
        ],
      },
      {
        title: 'Seven, the look-alike',
        body: 'שִׁבְעַת means seven, in the construct, seven of. It is the Hebrew look-alike. יָעֲטֹהִי means his counselors. The suffix וֹהִי is the his you learned on וּבְנוֹהִי, his sons. The reader’s English is his seven counselors. שְׁלִיחַ means sent. The reader’s English is For you are sent by the king and his seven counselors.',
      },
      {
        title: 'Say it again',
        body: 'Say שִׁבְעַת יָעֲטֹהִי again.',
        lines: [
          { form: 'שִׁבְעַת יָעֲטֹהִי', sound: 'shiv-at ya-a-to-hi', gloss: 'his seven counselors' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of שִׁבְעַת?', answer: 'שִׁבְעַת, seven.' },
      { prompt: 'What suffix is on יָעֲטֹהִי?', answer: 'וֹהִי, his. The same suffix as וּבְנוֹהִי, his sons.' },
      { prompt: 'What is the reader’s English?', answer: 'His seven counselors.' },
    ],
  },
  {
    slug: 'ezra-the-altar',
    title: 'On the altar',
    aim: 'Hear מַדְבְּחָה as the altar. Hebrew מִזְבֵּחַ begins the root with zayin.',
    practices: ['מַדְבְּחָה, the altar', 'תּוֹרִין, bulls'],
    passage: { reference: 'Ezra 7:15–20', href: ezra7 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is on the altar.',
        lines: [
          { form: 'עַל מַדְבְּחָה', sound: 'al mad-be-kha', gloss: 'on the altar' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'מַדְבְּחָה', sound: 'mad-be-kha', gloss: 'the altar', note: 'Hebrew מִזְבֵּחַ has zayin. The final ה is emphatic.' },
          { form: 'תּוֹרִין', sound: 'to-rin', gloss: 'bulls' },
          { form: 'דִּכְרִין', sound: 'dikh-rin', gloss: 'rams' },
          { form: 'אִמְּרִין', sound: 'im-me-rin', gloss: 'lambs' },
        ],
      },
      {
        title: 'Daleth again',
        body: 'Verses 15 and 16 carry כְּסַף וּדְהַב, silver and gold, Hebrew look-alikes, and verse 16 has תְהַשְׁכַּח, you shall find. Verses 18 to 20 continue the silver and the vessels. מַדְבְּחָה means the altar. Hebrew מִזְבֵּחַ has zayin where this word has daleth, the shift you met in אֶדְרָע and זְרוֹעַ. The final ה is the emphatic, the altar, a spelling you have seen beside the usual aleph. The reader’s English is you shall offer them on the altar of the house of your God. תּוֹרִין, דִּכְרִין, and אִמְּרִין are bulls, rams, and lambs, each plural in nun.',
      },
      {
        title: 'Say it again',
        body: 'Say מַדְבְּחָה again: the altar.',
        lines: [
          { form: 'מַדְבְּחָה', sound: 'mad-be-kha', gloss: 'the altar' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of מַדְבְּחָה, and which letter differs?', answer: 'מִזְבֵּחַ, the altar. Hebrew has zayin. Aramaic has daleth.' },
      { prompt: 'What is the final ה?', answer: 'The emphatic: the altar.' },
      { prompt: 'What are תּוֹרִין, דִּכְרִין, and אִמְּרִין?', answer: 'Bulls, rams, and lambs.' },
    ],
  },
  {
    slug: 'ezra-a-hundred-talents',
    title: 'A hundred talents',
    aim: 'Hear כַּכְּרִין as talents, ending in nun. Hebrew כִּכָּרִים ends in mem.',
    practices: ['כַּכְּרִין, talents', 'גִּזַּבְרַיָּא, the treasurers'],
    passage: { reference: 'Ezra 7:21–22', href: ezra7 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is 100 talents of silver.',
        lines: [
          { form: 'כְּסַף כַּכְּרִין מְאָה', sound: 'ke-saf kak-ke-rin me-a', gloss: '100 talents of silver' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'כַּכְּרִין', sound: 'kak-ke-rin', gloss: 'talents', note: 'Plural in nun. Hebrew כִּכָּרִים ends in mem.' },
          { form: 'מְאָה', sound: 'me-a', gloss: 'a hundred' },
          { form: 'כֹּרִין', sound: 'ko-rin', gloss: 'cors', note: 'Also nun. Hebrew כֹּרִים ends in mem.' },
          { form: 'בַּתִּין', sound: 'bat-tin', gloss: 'baths', note: 'Also nun. Hebrew בַּתִּים ends in mem.' },
          { form: 'גִּזַּבְרַיָּא', sound: 'giz-ba-ra-ya', gloss: 'the treasurers', note: 'Verse 21. Emphatic plural, like מַלְכַיָּא.' },
        ],
      },
      {
        title: 'The measures end in nun',
        body: 'כַּכְּרִין means talents. The plural ends in nun. Hebrew כִּכָּרִים ends in mem. כֹּרִין, cors, and בַּתִּין, baths, do the same. מְאָה is a hundred. The reader’s English is up to 100 talents of silver, 100 cors of wheat, 100 baths of wine, 100 baths of oil, and salt without prescribing how much. Verse 21 addresses גִּזַּבְרַיָּא, the treasurers, an emphatic plural of the same shape as מַלְכַיָּא.',
      },
      {
        title: 'Say it again',
        body: 'Say כַּכְּרִין מְאָה again: a hundred talents.',
        lines: [
          { form: 'כַּכְּרִין מְאָה', sound: 'kak-ke-rin me-a', gloss: 'a hundred talents' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does כַּכְּרִין differ from Hebrew כִּכָּרִים?', answer: 'Talents. Aramaic ends in nun. Hebrew ends in mem.' },
      { prompt: 'What other measures in the verse end in nun?', answer: 'כֹּרִין, cors, and בַּתִּין, baths.' },
      { prompt: 'What is גִּזַּבְרַיָּא?', answer: 'The treasurers, emphatic plural.' },
    ],
  },
  {
    slug: 'ezra-his-wrath',
    title: 'Lest his wrath',
    aim: 'Hear קְצַף as wrath. The Hebrew look-alike is קֶצֶף.',
    practices: ['קְצַף, wrath', 'לְמָה, why'],
    passage: { reference: 'Ezra 7:23', href: ezra7 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is lest his wrath be.',
        lines: [
          { form: 'לְמָה לֶהֱוֵא קְצַף', sound: 'le-ma le-he-ve ke-tsaf', gloss: 'lest his wrath be' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'קְצַף', sound: 'ke-tsaf', gloss: 'wrath', note: 'The Hebrew look-alike is קֶצֶף.' },
          { form: 'לְמָה', sound: 'le-ma', gloss: 'why', note: 'The reader’s English is lest.' },
          { form: 'לֶהֱוֵא', sound: 'le-he-ve', gloss: 'be' },
          { form: 'מַלְכוּת', sound: 'mal-khut', gloss: 'the realm', note: 'The Hebrew look-alike is מַלְכוּת.' },
        ],
      },
      {
        title: 'Wrath',
        body: 'קְצַף means wrath. The Hebrew look-alike is קֶצֶף. The Aramaic has shewa and patah, ke-tsaf. Hebrew has segol and segol. לְמָה means why, and the reader’s English of the clause is lest his wrath be against the realm of the king and his sons. לֶהֱוֵא is be, the verb you know. מַלְכוּת is the realm, the Hebrew look-alike. וּבְנוֹהִי at the end of the verse is and his sons.',
      },
      {
        title: 'Say it again',
        body: 'Say קְצַף again: wrath.',
        lines: [
          { form: 'קְצַף', sound: 'ke-tsaf', gloss: 'wrath' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew look-alike of קְצַף?', answer: 'קֶצֶף, wrath.' },
      { prompt: 'What is the reader’s English of לְמָה לֶהֱוֵא קְצַף?', answer: 'Lest his wrath be.' },
      { prompt: 'What is מַלְכוּת?', answer: 'The realm. The Hebrew look-alike.' },
    ],
  },
  {
    slug: 'ezra-not-lawful',
    title: 'It shall not be lawful',
    aim: 'Hear לְמִרְמֵא as to impose, the mem infinitive again.',
    practices: ['לְמִרְמֵא, to impose', 'שַׁלִּיט, lawful'],
    passage: { reference: 'Ezra 7:24', href: ezra7 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is it shall not be lawful to impose.',
        lines: [
          { form: 'לָא שַׁלִּיט לְמִרְמֵא', sound: 'la shal-lit le-mir-me', gloss: 'it shall not be lawful to impose' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'שַׁלִּיט', sound: 'shal-lit', gloss: 'lawful', note: 'Having authority. The reader’s English is lawful.' },
          { form: 'לְמִרְמֵא', sound: 'le-mir-me', gloss: 'to impose', note: 'Mem infinitive, as on לְמִבְנֵא.' },
          { form: 'מִנְדָּה', sound: 'min-da', gloss: 'tribute' },
          { form: 'כָּהֲנַיָּא', sound: 'ka-ha-na-ya', gloss: 'the priests' },
        ],
      },
      {
        title: 'To impose',
        body: 'לְמִרְמֵא means to impose. The mem is the infinitive, the same mem as לְמִבְנֵא, to build. שַׁלִּיט means having authority, and the reader’s English is lawful. לָא שַׁלִּיט is it shall not be lawful. The reader’s English is it shall not be lawful to impose tribute, custom, or toll. מִנְדָּה is tribute. כָּהֲנַיָּא is the priests.',
      },
      {
        title: 'Say it again',
        body: 'Say לְמִרְמֵא again, and keep the mem.',
        lines: [
          { form: 'לְמִרְמֵא', sound: 'le-mir-me', gloss: 'to impose' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the mem on לְמִרְמֵא?', answer: 'The infinitive, to impose. The same mem as לְמִבְנֵא, to build.' },
      { prompt: 'What is the reader’s English of שַׁלִּיט?', answer: 'Lawful. The word is having authority.' },
      { prompt: 'What is מִנְדָּה?', answer: 'Tribute.' },
    ],
  },
  {
    slug: 'ezra-and-you',
    title: 'And you',
    aim: 'Hear אַנְתְּ as you. Daniel stored אַנְתְּה. Hebrew is אַתָּה.',
    practices: ['אַנְתְּ, you', 'שָׁפְטִין, magistrates'],
    passage: { reference: 'Ezra 7:25', href: ezra7 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is And you ... appoint magistrates and judges.',
        lines: [
          { form: 'וְאַנְתְּ', sound: 've-ant', gloss: 'And you' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'אַנְתְּ', sound: 'ant', gloss: 'you', note: 'No final he. Daniel stored אַנְתְּה. Hebrew אַתָּה.' },
          { form: 'מֶנִּי', sound: 'men-ni', gloss: 'appoint', note: 'A command, with tsere. Do not read it as Hebrew מִנִּי, from me.' },
          { form: 'שָׁפְטִין', sound: 'sha-fe-tin', gloss: 'magistrates', note: 'Qamats, then shewa. Plural in nun. Hebrew שֹׁפְטִים has a holem and ends in mem.' },
          { form: 'וְדַיָּנִין', sound: 've-da-ya-nin', gloss: 'and judges', note: 'Also nun.' },
          { form: 'תְּהוֹדְעוּן', sound: 'te-ho-de-un', gloss: 'you shall teach', note: 'The ending וּן. The reader’s English is you shall teach.' },
        ],
      },
      {
        title: 'You, without he',
        body: 'אַנְתְּ means you. This verse does not write the final he. Daniel stored אַנְתְּה for the same pronoun. Hebrew is אַתָּה. מֶנִּי means appoint. The vowel under the mem is tsere, and it is a command. Do not read it as Hebrew מִנִּי, from me. שָׁפְטִין means magistrates. The vowel is qamats, not the holem of Hebrew שֹׁפְטִים, and the plural ends in nun where Hebrew ends in mem. וְדַיָּנִין is and judges, the same nun. The reader’s English is And you, Ezra, according to the wisdom of your God that is in your hand, appoint magistrates and judges. The name is not among the stored words. תְּהוֹדְעוּן is you shall teach, ending in וּן.',
      },
      {
        title: 'Say it again',
        body: 'Say וְאַנְתְּ again: And you.',
        lines: [
          { form: 'וְאַנְתְּ', sound: 've-ant', gloss: 'And you' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is אַנְתְּ, and how did Daniel spell you?', answer: 'You. Daniel stored אַנְתְּה, with he. Hebrew is אַתָּה.' },
      { prompt: 'How does שָׁפְטִין differ from Hebrew שֹׁפְטִים?', answer: 'Magistrates, plural in nun. Hebrew ends in mem.' },
      { prompt: 'What does תְּהוֹדְעוּן mean?', answer: 'You shall teach.' },
    ],
  },
  {
    slug: 'ezra-whether-for-death',
    title: 'Whether for death',
    aim: 'Hear הֵן repeated as whether ... or. Alone, הֵן is if.',
    practices: ['הֵן לְמוֹת, whether for death', 'דִּינָה, judgment'],
    passage: { reference: 'Ezra 7:26', href: ezra7 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is whether for death.',
        lines: [
          { form: 'הֵן לְמוֹת', sound: 'hen le-mot', gloss: 'whether for death' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'הֵן', sound: 'hen', gloss: 'whether', note: 'Repeated, whether ... or. Alone, it is if.' },
          { form: 'לְמוֹת', sound: 'le-mot', gloss: 'for death', note: 'Hebrew לְמָוֶת.' },
          { form: 'דִּינָה', sound: 'di-na', gloss: 'judgment', note: 'The reader’s English is judgment.' },
          { form: 'נִכְסִין', sound: 'nikh-sin', gloss: 'goods', note: 'Plural in nun. Hebrew נְכָסִים ends in mem.' },
          { form: 'לַעֲנָשׁ', sound: 'la-a-nash', gloss: 'for confiscation', note: 'With נִכְסִין the reader’s English is confiscation of his goods.' },
        ],
      },
      {
        title: 'Whether, or',
        body: 'הֵן alone is if. Repeated, הֵן ... הֵן ... הֵן is whether ... or ... or. The reader’s English is whether for death or for banishment or for confiscation of his goods or for imprisonment. לְמוֹת is for death. Hebrew לְמָוֶת is the look-alike. One of the following words is stored without vowels, so it is not pointed here. לַעֲנָשׁ נִכְסִין is for confiscation of goods. נִכְסִין ends in nun. Hebrew נְכָסִים ends in mem. דִּינָה is judgment. The reader’s English is let judgment be strictly executed on him.',
      },
      {
        title: 'Say it again',
        body: 'Say הֵן לְמוֹת again: whether for death.',
        lines: [
          { form: 'הֵן לְמוֹת', sound: 'hen le-mot', gloss: 'whether for death' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does a repeated הֵן mean, beside if?', answer: 'Whether ... or.' },
      { prompt: 'What is the Hebrew look-alike of לְמוֹת?', answer: 'לְמָוֶת, for death.' },
      { prompt: 'How does נִכְסִין differ from Hebrew נְכָסִים?', answer: 'Goods. Aramaic ends in nun. Hebrew ends in mem.' },
    ],
  },
  {
    slug: 'jeremiah-thus-shall-you-say',
    title: 'Thus shall you say',
    aim: 'Hear earth spelled אַרְקָא and אַרְעָא in one verse, and עֲבַדוּ as they made.',
    practices: ['אַרְקָא and אַרְעָא, the earth', 'עֲבַדוּ, they made'],
    passage: { reference: 'Jeremiah 10:11', href: jeremiah10 },
    status: 'ready',
    notes: [{
      title: 'Two words the English has',
      body: 'The reader’s English says to them, and The gods. Those words are not among the Aramaic stored for this verse. The line below is the stored line.',
    }],
    steps: [
      {
        title: 'Hear it and say it',
        body: 'Say the line aloud. The reader’s English is Thus shall you say to them: The gods who did not make the heavens and the earth shall perish from the earth and from under the heavens.',
        lines: [
          { form: 'כִּדְנָה תֵּאמְרוּן', sound: 'kid-na te-e-me-run', gloss: 'Thus shall you say' },
        ],
      },
      {
        title: 'The words',
        body: 'Say each word with its classroom sound, then the English. A note names the Hebrew look-alike when there is one.',
        lines: [
          { form: 'כִּדְנָה', sound: 'kid-na', gloss: 'Thus', note: 'Like this. כְּ plus דְּנָה.' },
          { form: 'תֵּאמְרוּן', sound: 'te-e-me-run', gloss: 'you shall say', note: 'Tsere, and the ending וּן. Hebrew תֹּאמְרוּ has a holem and no nun.' },
          { form: 'עֲבַדוּ', sound: 'a-va-du', gloss: 'they made', note: 'Do, make. Hebrew עָבְדוּ means they served. Hebrew for they made is עָשׂוּ.' },
          { form: 'וְאַרְקָא', sound: 've-ar-ka', gloss: 'and the earth', note: 'With qoph.' },
          { form: 'מֵאַרְעָא', sound: 'me-ar-a', gloss: 'from the earth', note: 'With ayin, the Ezra spelling.' },
          { form: 'יֵאבַדוּ', sound: 'ye-av-du', gloss: 'they shall perish', note: 'Hebrew יֹאבְדוּ has a holem.' },
          { form: 'תְּחוֹת', sound: 'te-khot', gloss: 'under', note: 'The Hebrew look-alike is תַּחַת.' },
          { form: 'אֵלֶּה', sound: 'el-le', gloss: 'these', note: 'Aramaic in this verse, and the Hebrew look-alike. You have been using אִלֵּךְ.' },
        ],
      },
      {
        title: 'Earth, two ways, and they made',
        body: 'עֲבַדוּ means they made. In Aramaic this verb is do or make. The Hebrew look-alike עָבְדוּ means they served or they worked. Hebrew says they made with עָשׂוּ. Do not import the Hebrew meaning. The reader’s English is did not make. The earth is spelled twice. וְאַרְקָא has qoph. מֵאַרְעָא has ayin, the spelling Ezra uses for אַרְעָא. Both are the earth. תֵּאמְרוּן means you shall say. The prefix vowel is tsere, and the ending is וּן. Hebrew תֹּאמְרוּ has a holem and no nun. אֵלֶּה at the end is these. It is Aramaic in this verse, and it is the Hebrew look-alike. You have been using אִלֵּךְ for these. תְּחוֹת is under, the Hebrew look-alike of תַּחַת. This is the last verse of Biblical Aramaic outside Daniel and Ezra.',
      },
      {
        title: 'Say it again',
        body: 'Say the stored line once more. Earth comes twice, once with qoph and once with ayin. עֲבַדוּ is they made.',
        lines: [
          { form: 'כִּדְנָה תֵּאמְרוּן לְהוֹם אֱלָהַיָּא דִּי שְׁמַיָּא וְאַרְקָא לָא עֲבַדוּ יֵאבַדוּ מֵאַרְעָא וּמִן תְּחוֹת שְׁמַיָּא אֵלֶּה', sound: 'kid-na te-e-me-run le-hom e-la-hai-ya di she-ma-ya ve-ar-ka la a-va-du ye-av-du me-ar-a u-min te-khot she-ma-ya el-le', gloss: 'Thus shall you say to them: the gods who did not make the heavens and the earth shall perish from the earth and from under the heavens' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does עֲבַדוּ mean here, and what would the Hebrew look-alike mean?', answer: 'They made. Hebrew עָבְדוּ means they served. Hebrew for they made is עָשׂוּ.' },
      { prompt: 'How is the earth spelled the two times it appears?', answer: 'וְאַרְקָא with qoph, and מֵאַרְעָא with ayin.' },
      { prompt: 'How does תֵּאמְרוּן differ from Hebrew תֹּאמְרוּ?', answer: 'You shall say. Aramaic has tsere and the ending וּן. Hebrew has a holem and no nun.' },
    ],
  },
]
