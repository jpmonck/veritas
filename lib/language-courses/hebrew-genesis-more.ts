import type { CourseLesson } from './types'

export const hebrewGenesisMoreLessons: CourseLesson[] = [
  {
    slug: 'gen-more-12-1',
    title: 'The command to leave and the promise to make',
    aim: 'Read the opening command and promise, and notice how a prefixed וַיְהִי-style narrative form carries the action forward.',
    practices: ['Read וַיֹּאמֶר aloud and give its gloss.', 'Read לֶךְ and say what Abram is told to do.'],
    passage: { reference: 'Genesis 12:1–2', href: '/word/read?book=Genesis&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'Narrative wayyiqtol', body: 'The form וַיֹּאמֶר begins with וַ and a doubled consonant, then a short verb. This is the common Hebrew way of moving a story forward, often glossed with the simple past. Gesenius–Kautzsch–Cowley describes this narrative sequence. Read it as \'and he said,\' not as a future.' },
    ],
    steps: [
      {
        title: 'Hear the opening',
        body: 'The verse opens with the narrative form and the divine name. Read the name as a-do-nai.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'vai-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'The command and the goal',
        body: 'The imperative is followed by the place to leave and the place to go.',
        lines: [
          { form: 'לֶךְ', sound: 'lekh', gloss: 'go', href: '/lexicon/H3212' },
          { form: 'מֵאַרְצְךָ', sound: 'me-ar-ts-kha', gloss: 'from your land', href: '/lexicon/H776' },
          { form: 'אֶל הָאָרֶץ', sound: 'el ha-a-rets', gloss: 'to the land' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the opening form וַיֹּאמֶר mean here?', answer: 'It means \'and he said,\' carrying the narrative forward.' },
      { prompt: 'What two places frame the command?', answer: 'Abram is told to leave his land and go to the land God will show him.' },
    ],
  },
  {
    slug: 'gen-more-12-3',
    title: 'Blessing and cursing among the families',
    aim: 'Read the promise about blessing and cursing, and notice a prefixed וַ form that continues the speech.',
    practices: ['Read וַאֲבָרֲכָה and give its gloss.', 'Read מִשְׁפְּחֹת הָאֲדָמָה and say what is meant.'],
    passage: { reference: 'Genesis 12:3', href: '/word/read?book=Genesis&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'Prefixed וַ on a verb', body: 'The form וַאֲבָרֲכָה begins with וַ and a hateph vowel under the first consonant. Here it links this clause to the promise just spoken. Read the prefix as \'and\' or \'so\' and let the gloss carry the sense. BDB lists the root behind this form under bless.' },
    ],
    steps: [
      {
        title: 'The blessing verb',
        body: 'The same root appears more than once in this verse. Read the opening form first.',
        lines: [
          { form: 'וַאֲבָרֲכָה', sound: 'va-a-va-ra-kha', gloss: 'and I will bless', href: '/lexicon/H1288' },
          { form: 'מְבָרְכֶיךָ', sound: 'me-va-re-khe-kha', gloss: 'those who bless you', href: '/lexicon/H1288' },
        ],
      },
      {
        title: 'The families of the ground',
        body: 'The last phrase names the groups involved. Read the construct phrase as a unit.',
        lines: [
          { form: 'כֹּל', sound: 'kol', gloss: 'all', href: '/lexicon/H3605' },
          { form: 'מִשְׁפְּחֹת', sound: 'mish-pe-khot', gloss: 'families of', href: '/lexicon/H4940' },
          { form: 'הָאֲדָמָה', sound: 'ha-a-da-ma', gloss: 'the ground', href: '/lexicon/H127' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefixed וַ on וַאֲבָרֲכָה signal?', answer: 'It links this clause to the preceding promise, read as \'and\' or \'so.\'' },
      { prompt: 'Which groups are named at the end of the verse?', answer: 'All the families of the ground.' },
    ],
  },
  {
    slug: 'gen-more-12-4',
    title: 'Abram goes as the LORD spoke',
    aim: 'Read the departure of Abram and notice the repeated narrative verb that carries the journey.',
    practices: ['Read וַיֵּלֶךְ twice and give its gloss.', 'Read בְּצֵאתוֹ מֵחָרָן and say what it marks.'],
    passage: { reference: 'Genesis 12:4', href: '/word/read?book=Genesis&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'Repeated narrative verb', body: 'The form וַיֵּלֶךְ appears twice in this verse. Each time it opens with וַ and a doubled consonant, the narrative pattern that moves the story along. Read both as \'and he went\' or \'and he set out.\' Davidson treats this prefixed narrative form as a standard way of reporting past action.' },
    ],
    steps: [
      {
        title: 'Abram sets out',
        body: 'The first clause names the one who goes and the one who spoke.',
        lines: [
          { form: 'וַיֵּלֶךְ', sound: 'vai-ye-lekh', gloss: 'and he went', href: '/lexicon/H3212' },
          { form: 'אַבְרָם', sound: 'av-ram', gloss: 'Abram', href: '/lexicon/H87' },
          { form: 'דִּבֶּר', sound: 'di-ber', gloss: 'had spoken', href: '/lexicon/H1696' },
        ],
      },
      {
        title: 'The age at departure',
        body: 'The last clause gives Abram\'s age when he left Haran.',
        lines: [
          { form: 'בֶּן', sound: 'ben', gloss: 'son of', href: '/lexicon/H1121' },
          { form: 'חָמֵשׁ', sound: 'kha-mesh', gloss: 'five', href: '/lexicon/H2568' },
          { form: 'וְשִׁבְעִים', sound: 've-shiv-eem', gloss: 'and seventy', href: '/lexicon/H7657' },
        ],
      },
    ],
    checks: [
      { prompt: 'How many times does וַיֵּלֶךְ appear in this verse?', answer: 'It appears twice, once for Abram and once for Lot going with him.' },
      { prompt: 'What does the final clause tell about Abram?', answer: 'It gives his age, seventy-five years, when he left Haran.' },
    ],
  },
  {
    slug: 'gen-more-12-5',
    title: 'Taking Sarai, Lot, and the possessions',
    aim: 'Read the list of what Abram took and notice the sign of the definite direct object before each item.',
    practices: ['Read אֶת שָׂרַי and say what אֶת marks.', 'Read וַיָּבֹאוּ אַרְצָה כְּנָעַן and give its gloss.'],
    passage: { reference: 'Genesis 12:5', href: '/word/read?book=Genesis&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'The object marker אֶת', body: 'The word אֶת stands before a definite direct object and is not translated. In this verse it appears before Sarai, before Lot, before all their property, and before the persons they had made in Haran. Harper\'s grammar lists this sign as a common marker of a definite object.' },
    ],
    steps: [
      {
        title: 'The first objects taken',
        body: 'The verb of taking is followed by the marker and the names.',
        lines: [
          { form: 'וַיִּקַּח', sound: 'va-yi-kakh', gloss: 'and he took', href: '/lexicon/H3947' },
          { form: 'אֶת', sound: 'et', gloss: '[object marker]', href: '/lexicon/H853' },
          { form: 'שָׂרַי', sound: 'sa-rai', gloss: 'Sarai', href: '/lexicon/H8297' },
        ],
      },
      {
        title: 'Arriving in Canaan',
        body: 'The verse closes with the journey\'s end.',
        lines: [
          { form: 'וַיֵּצְאוּ', sound: 'vai-ye-tse-oo', gloss: 'and they set out', href: '/lexicon/H3318' },
          { form: 'לָלֶכֶת', sound: 'la-le-khet', gloss: 'to go', href: '/lexicon/H3212' },
          { form: 'וַיָּבֹאוּ', sound: 'vai-ya-vo-oo', gloss: 'and they came', href: '/lexicon/H935' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֶת do before שָׂרַי?', answer: 'It marks Sarai as the definite direct object of the verb and is not translated.' },
      { prompt: 'Where do Abram and his household arrive?', answer: 'They come to the land of Canaan.' },
    ],
  },
  {
    slug: 'gen-more-12-6',
    title: 'The place where Abram stopped',
    aim: 'Read a short travel line and notice the preposition עַד marking a stopping point.',
    practices: ['Say עַד מְקוֹם שְׁכֶם aloud twice.', 'Find the two places named after עַד.'],
    passage: { reference: 'Genesis 12:6–7', href: '/word/read?book=Genesis&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'A preposition of extent', body: 'עַד means till or as far as. It is followed by a noun and marks how far the journey goes. Here it appears twice: as far as the place Shechem, and as far as the oak of Moreh. The noun after it simply names the stopping point.' },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The verb comes first, then the traveler, then the land, then the stopping points.',
        lines: [
          { form: 'וַיַּעֲבֹר', sound: 'va-ya-a-vor', gloss: 'and he passed through', note: 'The opening verb of the verse.', href: '/lexicon/H5674' },
          { form: 'אַבְרָם', sound: 'av-ram', gloss: 'Abram', href: '/lexicon/H87' },
          { form: 'בָּאָרֶץ', sound: 'ba-a-rets', gloss: 'in the land', href: '/lexicon/H776' },
        ],
      },
      {
        title: 'Mark the extent',
        body: 'Each עַד opens a phrase that names where the journey reaches.',
        lines: [
          { form: 'עַד מְקוֹם שְׁכֶם', sound: 'ad me-kom she-khem', gloss: 'as far as the place Shechem', note: 'Two words after the preposition.' },
          { form: 'עַד אֵלוֹן מוֹרֶה', sound: 'ad e-lon mo-re', gloss: 'as far as the oak of Moreh' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does עַד mark in this verse?', answer: 'It marks how far the journey reaches, as far as a named place.' },
      { prompt: 'How many times does עַד appear in the verse?', answer: 'Twice, once before each place name.' },
    ],
  },
  {
    slug: 'gen-more-12-8',
    title: 'Calling on the name',
    aim: 'Read a line of building and worship and notice the phrase בְּשֵׁם יְהוָה.',
    practices: ['Say בְּשֵׁם יְהוָה slowly, remembering that the divine name is read a-do-nai.', 'Point to the verb וַיִּקְרָא and its phrase.'],
    passage: { reference: 'Genesis 12:8–9', href: '/word/read?book=Genesis&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'A phrase with בְּ', body: 'The preposition בְּ means in or with. Joined to שֵׁם, name, it gives the phrase בְּשֵׁם, in the name. The verb וַיִּקְרָא means to call or proclaim. Together the line reports that Abram called in the name of the LORD. Gesenius–Kautzsch–Cowley treats such prepositional phrases briefly.' },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Abram moves, pitches his tent, and builds.',
        lines: [
          { form: 'וַיַּעְתֵּק', sound: 'va-ya-tek', gloss: 'and he moved on', href: '/lexicon/H6275' },
          { form: 'אָהֳלֹה', sound: 'a-ho-lo', gloss: 'tent', note: 'The hateph under the first letter is short o.', href: '/lexicon/H168' },
          { form: 'וַיִּבֶן', sound: 'va-yi-ven', gloss: 'and he built', href: '/lexicon/H1129' },
        ],
      },
      {
        title: 'The phrase of worship',
        body: 'The last clause names what Abram did at the altar.',
        lines: [
          { form: 'מִזְבֵּחַ', sound: 'miz-be-akh', gloss: 'altar', href: '/lexicon/H4196' },
          { form: 'וַיִּקְרָא', sound: 'va-yik-ra', gloss: 'and he called', href: '/lexicon/H7121' },
          { form: 'בְּשֵׁם יְהוָה', sound: 'be-shem a-do-nai', gloss: 'in the name of the LORD', note: 'The divine name is read a-do-nai.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the preposition בְּ add before שֵׁם?', answer: 'It gives the sense in or with, so the phrase means in the name.' },
      { prompt: 'How is יְהוָה read aloud here?', answer: 'It is read a-do-nai.' },
    ],
  },
  {
    slug: 'gen-more-12-10',
    title: 'A famine in the land',
    aim: 'Read a report of famine and notice the word כִּי giving the reason.',
    practices: ['Say כִּי כָבֵד הָרָעָב aloud.', 'Find the two words for famine in the verse.'],
    passage: { reference: 'Genesis 12:10–11', href: '/word/read?book=Genesis&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'Giving a reason', body: 'כִּי here introduces the reason for the journey: the famine was heavy in the land. The word is common and can mean for, because, or that. Read it as for in this line. The adjective כָבֵד means heavy.' },
    ],
    steps: [
      {
        title: 'Hear the report',
        body: 'The verse opens with the famine and the move to Egypt.',
        lines: [
          { form: 'וַיְהִי', sound: 'va-ye-hee', gloss: 'and there was', href: '/lexicon/H1961' },
          { form: 'רָעָב', sound: 'ra-av', gloss: 'famine', href: '/lexicon/H7458' },
          { form: 'וַיֵּרֶד', sound: 'va-ye-red', gloss: 'and he went down', href: '/lexicon/H3381' },
        ],
      },
      {
        title: 'The reason clause',
        body: 'The last clause explains why Abram went down.',
        lines: [
          { form: 'כִּי', sound: 'kee', gloss: 'for', href: '/lexicon/H3588' },
          { form: 'כָבֵד', sound: 'kha-ved', gloss: 'heavy', href: '/lexicon/H3515' },
          { form: 'הָרָעָב', sound: 'ha-ra-av', gloss: 'famine', href: '/lexicon/H7458' },
        ],
      },
    ],
    checks: [
      { prompt: 'What work does כִּי do in this verse?', answer: 'It introduces the reason, read as for.' },
      { prompt: 'What does כָבֵד describe here?', answer: 'It describes the famine as heavy.' },
    ],
  },
  {
    slug: 'gen-more-12-12',
    title: 'Words about Abram and Sarai',
    aim: 'Read a short speech and notice the object marker אֹת with its endings.',
    practices: ['Say אֹתָךְ and אֹתִי aloud.', 'Find the two verbs of the Egyptians\' plan.'],
    passage: { reference: 'Genesis 12:12–13', href: '/word/read?book=Genesis&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'The object marker with endings', body: 'אֶת marks a definite direct object. With a pronoun ending it takes the form אֹת. So אֹתָךְ means you as object and אֹתִי means me as object. The marker stands before the one acted upon.' },
    ],
    steps: [
      {
        title: 'Hear the speech',
        body: 'The verse reports what the Egyptians will say and do.',
        lines: [
          { form: 'יִרְאוּ', sound: 'yir-oo', gloss: 'they will see', href: '/lexicon/H7200' },
          { form: 'הַמִּצְרִים', sound: 'ha-mits-reem', gloss: 'the Egyptians', href: '/lexicon/H4713' },
          { form: 'וְאָמְרוּ', sound: 've-a-me-roo', gloss: 'and they will say', href: '/lexicon/H559' },
        ],
      },
      {
        title: 'Mark the objects',
        body: 'The marker points to the person acted upon.',
        lines: [
          { form: 'אֹתָךְ', sound: 'o-takh', gloss: 'you', note: 'Object marker with a second-person ending.', href: '/lexicon/H853' },
          { form: 'אֹתִי', sound: 'o-tee', gloss: 'me', note: 'Object marker with a first-person ending.', href: '/lexicon/H853' },
          { form: 'יְחַיּוּ', sound: 'ye-khai-yoo', gloss: 'they will let live', href: '/lexicon/H2421' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the form אֹתִי mean?', answer: 'It means me as the direct object.' },
      { prompt: 'What does the marker אֶת point to?', answer: 'It points to a definite direct object.' },
    ],
  },
  {
    slug: 'gen-more-12-14',
    title: 'Seeing the woman was beautiful',
    aim: 'Read the report of Abram\'s arrival in Egypt and notice the object marker before a definite noun.',
    practices: ['Say the phrase וַיִּרְאוּ הַמִּצְרִים aloud.', 'Point out אֶת before הָאִשָּׁה.'],
    passage: { reference: 'Genesis 12:14–16', href: '/word/read?book=Genesis&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'The object marker', body: 'The word אֶת stands before a definite direct object. In וַיִּרְאוּ הַמִּצְרִים אֶת הָאִשָּׁה the Egyptians see the woman, and אֶת marks her as the object. Gesenius–Kautzsch–Cowley describes this use.' },
    ],
    steps: [
      {
        title: 'Hear the clause',
        body: 'The verb comes first, then the subject, then the marked object.',
        lines: [
          { form: 'וַיִּרְאוּ', sound: 'vai-yir-oo', gloss: 'and they saw', href: '/lexicon/H7200' },
          { form: 'הַמִּצְרִים', sound: 'ha-mits-reem', gloss: 'the Egyptians', href: '/lexicon/H4713' },
          { form: 'אֶת הָאִשָּׁה', sound: 'et ha-ish-sha', gloss: 'the woman', note: 'אֶת marks the definite object.' },
        ],
      },
      {
        title: 'The reason given',
        body: 'כִּי introduces the reason: she was very beautiful.',
        lines: [
          { form: 'כִּי', sound: 'kee', gloss: 'for', href: '/lexicon/H3588' },
          { form: 'יָפָה הִוא', sound: 'ya-fa hi', gloss: 'she was beautiful', note: 'The pronoun is written with aleph, not yod.' },
          { form: 'מְאֹד', sound: 'me-od', gloss: 'very', href: '/lexicon/H3966' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֶת do before הָאִשָּׁה?', answer: 'It marks the woman as the definite direct object of the verb.' },
      { prompt: 'What reason does כִּי give?', answer: 'That the woman was very beautiful.' },
    ],
  },
  {
    slug: 'gen-more-12-17',
    title: 'Plagues on Pharaoh',
    aim: 'Read the account of the plagues and notice the preposition עַל with its object.',
    practices: ['Say וַיְנַגַּע יְהוָה אֶת פַּרְעֹה aloud.', 'Find עַל before דְּבַר.'],
    passage: { reference: 'Genesis 12:17–18', href: '/word/read?book=Genesis&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'The preposition עַל', body: 'עַל means upon or because of. In עַל דְּבַר שָׂרַי it gives the reason: because of the matter of Sarai. BDB lists this sense.' },
    ],
    steps: [
      {
        title: 'The LORD strikes',
        body: 'The verb is first, then the subject, then the marked object.',
        lines: [
          { form: 'וַיְנַגַּע', sound: 'vai-na-ga', gloss: 'and he struck', href: '/lexicon/H5060' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', note: 'Read as a-do-nai.', href: '/lexicon/H3068' },
          { form: 'אֶת פַּרְעֹה', sound: 'et par-o', gloss: 'Pharaoh' },
        ],
      },
      {
        title: 'The reason',
        body: 'עַל introduces the cause of the plagues.',
        lines: [
          { form: 'עַל', sound: 'al', gloss: 'because of', href: '/lexicon/H5921' },
          { form: 'דְּבַר', sound: 'de-var', gloss: 'the matter of', href: '/lexicon/H1697' },
          { form: 'שָׂרַי', sound: 'sa-rai', gloss: 'Sarai', href: '/lexicon/H8297' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does עַל mean in עַל דְּבַר שָׂרַי?', answer: 'It means because of, giving the reason for the plagues.' },
      { prompt: 'Who is struck with plagues?', answer: 'Pharaoh and his house.' },
    ],
  },
  {
    slug: 'gen-more-12-19',
    title: 'Why did you say she was your sister',
    aim: 'Read Pharaoh\'s question and notice the interrogative לָמָה.',
    practices: ['Say לָמָה אָמַרְתָּ aloud.', 'Find the two imperatives קַח וָלֵךְ.'],
    passage: { reference: 'Genesis 12:19–20', href: '/word/read?book=Genesis&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'The question word לָמָה', body: 'לָמָה means why. It opens the question לָמָה אָמַרְתָּ, why did you say. Davidson notes this interrogative.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'The question word comes first, then the verb.',
        lines: [
          { form: 'לָמָה', sound: 'la-ma', gloss: 'why', href: '/lexicon/H4100' },
          { form: 'אָמַרְתָּ', sound: 'a-mar-ta', gloss: 'did you say', href: '/lexicon/H559' },
          { form: 'אֲחֹתִי הִוא', sound: 'a-kho-tee', gloss: 'she is my sister' },
        ],
      },
      {
        title: 'The command',
        body: 'Two imperatives close the speech.',
        lines: [
          { form: 'קַח', sound: 'kach', gloss: 'take', href: '/lexicon/H3947' },
          { form: 'וָלֵךְ', sound: 'va-lekh', gloss: 'and go', href: '/lexicon/H3212' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does לָמָה ask?', answer: 'It asks why.' },
      { prompt: 'What two commands does Pharaoh give?', answer: 'Take her and go.' },
    ],
  },
  {
    slug: 'gen-more-13-1',
    title: 'Abram goes up from Egypt',
    aim: 'Read the journey notice and notice the preposition עִם with its pronoun suffix.',
    practices: ['Say וַיַּעַל אַבְרָם מִמִּצְרַיִם aloud.', 'Find עִמּוֹ after וְלוֹט.'],
    passage: { reference: 'Genesis 13:1–4', href: '/word/read?book=Genesis&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'עִם with a suffix', body: 'עִם means with. With the suffix וֹ it becomes עִמּוֹ, with him. Harper lists this form.' },
    ],
    steps: [
      {
        title: 'The journey',
        body: 'The verb comes first, then the subject and the place.',
        lines: [
          { form: 'וַיַּעַל', sound: 'vai-ya-al', gloss: 'and he went up', href: '/lexicon/H5927' },
          { form: 'אַבְרָם', sound: 'av-ram', gloss: 'Abram', href: '/lexicon/H87' },
          { form: 'מִמִּצְרַיִם', sound: 'mi-mits-ra-yim', gloss: 'from Egypt', href: '/lexicon/H4714' },
        ],
      },
      {
        title: 'Those with him',
        body: 'עִמּוֹ means with him.',
        lines: [
          { form: 'וְלוֹט', sound: 've-lot', gloss: 'and Lot', href: '/lexicon/H3876' },
          { form: 'עִמּוֹ', sound: 'i-mo', gloss: 'with him', href: '/lexicon/H5973' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does עִמּוֹ mean?', answer: 'It means with him.' },
      { prompt: 'From where did Abram go up?', answer: 'From Egypt.' },
    ],
  },
  {
    slug: 'gen-more-13-5',
    title: 'Also Lot had flocks',
    aim: 'Read a short clause about what Lot possessed and notice the word for also.',
    practices: ['Say the phrase for also Lot aloud.', 'Point to the word for flock in the verse.'],
    passage: { reference: 'Genesis 13:5–7', href: '/word/read?book=Genesis&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'The word for also', body: 'The verse opens with a small word meaning also. It stands before the name Lot and adds him to what came before. Read it as a separate word, then join it to the name.' },
    ],
    steps: [
      {
        title: 'Hear the opening',
        body: 'The first two words pair the word for also with the name Lot.',
        lines: [
          { form: 'וְגַם', sound: 've-gam', gloss: 'also', href: '/lexicon/H1571' },
          { form: 'לְלוֹט', sound: 'le-lot', gloss: 'Lot', href: '/lexicon/H3876' },
        ],
      },
      {
        title: 'What Lot had',
        body: 'The verse lists what belonged to Lot. Read the nouns in order.',
        lines: [
          { form: 'צֹאן', sound: 'tson', gloss: 'flock', href: '/lexicon/H6629' },
          { form: 'וּבָקָר', sound: 'oo-va-kar', gloss: 'cattle', href: '/lexicon/H1241' },
          { form: 'וְאֹהָלִים', sound: 've-o-ha-leem', gloss: 'tents', href: '/lexicon/H168' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the first word of the verse add to the sentence?', answer: 'It means also and adds Lot to what was already mentioned.' },
      { prompt: 'Which word names the animals Lot kept in a flock?', answer: 'צֹאן, meaning flock.' },
    ],
  },
  {
    slug: 'gen-more-13-8',
    title: 'Abram speaks to Lot',
    aim: 'Read Abram\'s plea and notice the negative word used with a request.',
    practices: ['Say the phrase for please not aloud.', 'Find the word for brothers in the verse.'],
    passage: { reference: 'Genesis 13:8–9', href: '/word/read?book=Genesis&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'A plea with a negative', body: 'Abram asks that strife not exist. The negative word here is not the usual word for not; it is the one used with requests. The particle after it softens the plea, like please. Together they introduce what Abram does not want to happen.' },
    ],
    steps: [
      {
        title: 'The plea begins',
        body: 'The negative and the particle come before the verb.',
        lines: [
          { form: 'אַל', sound: 'al', gloss: 'not', href: '/lexicon/H408' },
          { form: 'נָא', sound: 'na', gloss: 'please', href: '/lexicon/H4994' },
          { form: 'תְהִי', sound: 'te-hee', gloss: 'let it be', href: '/lexicon/H1961' },
        ],
      },
      {
        title: 'The reason given',
        body: 'Abram gives a reason at the end of the verse.',
        lines: [
          { form: 'כִּי', sound: 'kee', gloss: 'for', href: '/lexicon/H3588' },
          { form: 'אֲנָשִׁים', sound: 'a-na-sheem', gloss: 'men', href: '/lexicon/H376' },
          { form: 'אַחִים', sound: 'a-kheem', gloss: 'brothers', href: '/lexicon/H251' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word marks Abram\'s request as a plea?', answer: 'נָא, meaning please, follows the negative.' },
      { prompt: 'What reason does Abram give at the end of the verse?', answer: 'That they are men who are brothers.' },
    ],
  },
  {
    slug: 'gen-more-13-10',
    title: 'Lot lifts his eyes',
    aim: 'Read the opening of the scene and notice the verb for lifting the eyes.',
    practices: ['Say the phrase for lifted his eyes aloud.', 'Find the word for eyes in the verse.'],
    passage: { reference: 'Genesis 13:10–11', href: '/word/read?book=Genesis&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'A verb with its object', body: 'The verse begins with a verb for lifting, then the name Lot, then the word for his eyes. The verb carries a prefixed element that marks it as a past narrative form. Read the whole phrase as one action: Lot lifted his eyes.' },
    ],
    steps: [
      {
        title: 'The action',
        body: 'Read the verb and its subject first.',
        lines: [
          { form: 'וַיִּשָּׂא', sound: 'va-yi-sa', gloss: 'and he lifted', href: '/lexicon/H5375' },
          { form: 'לוֹט', sound: 'lot', gloss: 'Lot', href: '/lexicon/H3876' },
        ],
      },
      {
        title: 'What he lifted',
        body: 'The object follows with the sign of the definite direct object.',
        lines: [
          { form: 'אֶת', sound: 'et', gloss: '[obj.]', href: '/lexicon/H853' },
          { form: 'עֵינָיו', sound: 'ei-nav', gloss: 'his eyes', href: '/lexicon/H5869' },
        ],
      },
      {
        title: 'What he saw',
        body: 'The next verb reports what Lot saw.',
        lines: [
          { form: 'וַיַּרְא', sound: 'va-yar', gloss: 'and he saw', href: '/lexicon/H7200' },
          { form: 'כָּל', sound: 'kol', gloss: 'all', href: '/lexicon/H3605' },
          { form: 'כִּכַּר', sound: 'ki-kar', gloss: 'plain', href: '/lexicon/H3603' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the first verb of the verse describe?', answer: 'Lot lifting his eyes.' },
      { prompt: 'Which word means his eyes?', answer: 'עֵינָיו, meaning his eyes.' },
    ],
  },
  {
    slug: 'gen-more-13-12',
    title: 'Abram and Lot settle',
    aim: 'Read where each man lived and notice the repeated verb for dwelling.',
    practices: ['Say the phrase for Lot dwelt aloud.', 'Compare the two clauses that use the same verb.'],
    passage: { reference: 'Genesis 13:12–13', href: '/word/read?book=Genesis&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'The same verb twice', body: 'The verse has two short clauses. Each names a man and then the same verb for dwelling. The first clause places Abram in the land of Canaan; the second places Lot in the cities of the plain. Reading the two side by side shows the contrast.' },
    ],
    steps: [
      {
        title: 'Abram\'s place',
        body: 'The first clause names Abram and his location.',
        lines: [
          { form: 'אַבְרָם', sound: 'av-ram', gloss: 'Abram', href: '/lexicon/H87' },
          { form: 'יָשַׁב', sound: 'ya-shav', gloss: 'dwelt', href: '/lexicon/H3427' },
          { form: 'בְּאֶרֶץ', sound: 'be-e-rets', gloss: 'in the land of', href: '/lexicon/H776' },
        ],
      },
      {
        title: 'Lot\'s place',
        body: 'The second clause repeats the verb and gives Lot\'s location.',
        lines: [
          { form: 'וְלוֹט', sound: 've-lot', gloss: 'and Lot', href: '/lexicon/H3876' },
          { form: 'בְּעָרֵי', sound: 'be-a-rei', gloss: 'in the cities of', href: '/lexicon/H5892' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb appears in both clauses of the verse?', answer: 'יָשַׁב, meaning dwelt.' },
      { prompt: 'Where did Lot dwell according to the verse?', answer: 'In the cities of the plain.' },
    ],
  },
  {
    slug: 'gen-more-13-14',
    title: 'Directions from the place where you stand',
    aim: 'Read the four compass words and the command to lift the eyes.',
    practices: ['Say the four direction words aloud with the ending -ah.', 'Point out the phrase שָׂא נָא עֵינֶיךָ and give its sense.'],
    passage: { reference: 'Genesis 13:14–18', href: '/word/read?book=Genesis&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'Direction words with a final he', body: 'צָפֹנָה, וָנֶגְבָּה, וָקֵדְמָה, וָיָמָּה each end in ה. The ending gives the sense \'toward\' the direction named. The waw before the last three is the conjunction \'and\'. Davidson notes such forms as directional.' },
    ],
    steps: [
      {
        title: 'Look from where you are',
        body: 'The command joins a verb of lifting with the word for eyes.',
        lines: [
          { form: 'שָׂא', sound: 'sa', gloss: 'lift', note: 'imperative', href: '/lexicon/H5375' },
          { form: 'נָא', sound: 'na', gloss: 'please', href: '/lexicon/H4994' },
          { form: 'עֵינֶיךָ', sound: 'ei-nei-kha', gloss: 'your eyes', href: '/lexicon/H5869' },
        ],
      },
      {
        title: 'Four directions',
        body: 'Each form names a direction and points toward it.',
        lines: [
          { form: 'צָפֹנָה', sound: 'tsa-fo-na', gloss: 'north', href: '/lexicon/H6828' },
          { form: 'וָנֶגְבָּה', sound: 'va-neg-ba', gloss: 'and southward', href: '/lexicon/H5045' },
          { form: 'וָקֵדְמָה', sound: 'va-keed-ma', gloss: 'and eastward', href: '/lexicon/H6924' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final he on צָפֹנָה add to the word?', answer: 'It gives the sense \'toward\' the direction named.' },
      { prompt: 'What does the waw on וָנֶגְבָּה do?', answer: 'It joins the word to the list as \'and\'.' },
    ],
  },
  {
    slug: 'gen-more-14-1',
    title: 'Kings and their nations',
    aim: 'See how a noun is joined to a name to say who rules.',
    practices: ['Read the chain מֶלֶךְ שִׁנְעָר and say what it means.', 'Find the repeated word מֶלֶךְ in the verse.'],
    passage: { reference: 'Genesis 14:1–3', href: '/word/read?book=Genesis&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Two nouns side by side', body: 'In מֶלֶךְ שִׁנְעָר the second word limits the first: \'king of Shinar\'. Hebrew often joins two nouns this way without a word for \'of\'. Gesenius–Kautzsch–Cowley treats this as the construct chain.' },
    ],
    steps: [
      {
        title: 'The opening clause',
        body: 'The verse begins with a waw-consecutive form of the verb \'to be\'.',
        lines: [
          { form: 'וַיְהִי', sound: 'va-ye-hee', gloss: 'and it came to pass', href: '/lexicon/H1961' },
          { form: 'בִּימֵי', sound: 'bi-mei', gloss: 'in the days of', href: '/lexicon/H3117' },
        ],
      },
      {
        title: 'King of a place',
        body: 'The same pattern repeats with each ruler.',
        lines: [
          { form: 'מֶלֶךְ', sound: 'me-lekh', gloss: 'king of', href: '/lexicon/H4428' },
          { form: 'שִׁנְעָר', sound: 'shin-ar', gloss: 'Shinar', href: '/lexicon/H8152' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does Hebrew say \'king of Shinar\' in this verse?', answer: 'It puts the two nouns side by side: מֶלֶךְ שִׁנְעָר.' },
      { prompt: 'Which word is repeated before each place name?', answer: 'The word מֶלֶךְ.' },
    ],
  },
  {
    slug: 'gen-more-14-4',
    title: 'Years of service and rebellion',
    aim: 'Read a number phrase and two verbs in the perfect.',
    practices: ['Say the number phrase שְׁתֵּים עֶשְׂרֵה שָׁנָה.', 'Compare עָבְדוּ and מָרָדוּ.'],
    passage: { reference: 'Genesis 14:4–6', href: '/word/read?book=Genesis&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Perfect verbs with a plural subject', body: 'עָבְדוּ and מָרָדוּ both end in וּ. That ending marks a plural subject, here \'they\'. The same ending appears on both verbs, so the two clauses are built alike.' },
    ],
    steps: [
      {
        title: 'Twelve years',
        body: 'The number is built from \'two\' and \'ten\' with the word for year.',
        lines: [
          { form: 'שְׁתֵּים', sound: 'she-teim', gloss: 'two', href: '/lexicon/H8147' },
          { form: 'עֶשְׂרֵה', sound: 'es-re', gloss: 'ten', href: '/lexicon/H6240' },
          { form: 'שָׁנָה', sound: 'sha-na', gloss: 'year', href: '/lexicon/H8141' },
        ],
      },
      {
        title: 'They served, they rebelled',
        body: 'Both verbs carry the plural ending.',
        lines: [
          { form: 'עָבְדוּ', sound: 'av-du', gloss: 'they served', href: '/lexicon/H5647' },
          { form: 'מָרָדוּ', sound: 'ma-ra-du', gloss: 'they rebelled', href: '/lexicon/H4775' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending וּ on עָבְדוּ show?', answer: 'It shows a plural subject, \'they served\'.' },
      { prompt: 'How is \'twelve years\' expressed here?', answer: 'As שְׁתֵּים עֶשְׂרֵה שָׁנָה, \'two ten year\'.' },
    ],
  },
  {
    slug: 'gen-more-14-7',
    title: 'They turned and came',
    aim: 'Notice two waw-consecutive verbs in sequence.',
    practices: ['Read וַיָּשֻׁבוּ וַיָּבֹאוּ as one sequence.', 'Find the place name joined by apposition.'],
    passage: { reference: 'Genesis 14:7–9', href: '/word/read?book=Genesis&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Waw with a prefixed verb form', body: 'וַיָּשֻׁבוּ and וַיָּבֹאוּ each begin with waw plus a prefixed form. This pattern carries the narrative forward, one action after another. Harper describes the waw as continuing the sequence.' },
    ],
    steps: [
      {
        title: 'Two actions in a row',
        body: 'The first verb is \'return\', the second \'come\'.',
        lines: [
          { form: 'וַיָּשֻׁבוּ', sound: 'vai-ya-shu-vu', gloss: 'and they turned back', href: '/lexicon/H7725' },
          { form: 'וַיָּבֹאוּ', sound: 'vai-ya-vo-oo', gloss: 'and they came', href: '/lexicon/H935' },
        ],
      },
      {
        title: 'A name explained',
        body: 'A place name is followed by another name for the same place.',
        lines: [
          { form: 'עֵין', sound: 'ein', gloss: 'En', href: '/lexicon/H5880' },
          { form: 'מִשְׁפָּט', sound: 'mish-pat', gloss: 'Mishpat', href: '/lexicon/H5880' },
          { form: 'הִוא', sound: 'hi', gloss: 'that is', note: 'The form is written with aleph, not yod.', href: '/lexicon/H1931' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the two verbs וַיָּשֻׁבוּ and וַיָּבֹאוּ share?', answer: 'Both begin with waw plus a prefixed form and continue the narrative in order.' },
      { prompt: 'What does הִוא do between the two place names?', answer: 'It links them, saying the second name is the same place.' },
    ],
  },
  {
    slug: 'gen-more-14-10',
    title: 'Wells of bitumen in the valley',
    aim: 'Read the report of the kings\' flight and recognize the plural noun for pits.',
    practices: ['Say the plural בֶּאֱרֹת aloud and note the ending.', 'Find the two verbs of fleeing in the verse.'],
    passage: { reference: 'Genesis 14:10–12', href: '/word/read?book=Genesis&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'A plural you can see', body: 'The word בֶּאֱרֹת means pits or wells. Its ending marks it as plural, and the same form appears twice in a row for emphasis. Gesenius–Kautzsch–Cowley treats such noun endings under plural formation.' },
    ],
    steps: [
      {
        title: 'Hear the plural pits',
        body: 'The repeated noun names what filled the valley.',
        lines: [
          { form: 'בֶּאֱרֹת', sound: 'be-rot', gloss: 'wells', note: 'plural; the ending shows more than one', href: '/lexicon/H875' },
          { form: 'חֵמָר', sound: 'khe-mar', gloss: 'bitumen', href: '/lexicon/H2564' },
        ],
      },
      {
        title: 'Two verbs of flight',
        body: 'The narrative reports that some fell there and the rest fled.',
        lines: [
          { form: 'וַיָּנֻסוּ', sound: 'vai-ya-nu-soo', gloss: 'and they fled', href: '/lexicon/H5127' },
          { form: 'נָּסוּ', sound: 'na-soo', gloss: 'they fled', href: '/lexicon/H5127' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending of בֶּאֱרֹת show?', answer: 'It marks the noun as plural, so the valley had more than one pit.' },
      { prompt: 'Which word tells what the pits contained?', answer: 'חֵמָר, bitumen.' },
    ],
  },
  {
    slug: 'gen-more-14-13',
    title: 'The survivor brings word to Abram',
    aim: 'Notice the object marker אֶת before a definite direct object.',
    practices: ['Point to אֶת before each definite object in the verse.', 'Read the phrase with לוֹט aloud.'],
    passage: { reference: 'Genesis 14:13–16', href: '/word/read?book=Genesis&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Marking the object', body: 'Hebrew often puts אֶת before a direct object that is definite. In this verse it stands before the name Lot and before his property. Davidson describes this sign of the definite object in its treatment of the accusative.' },
    ],
    steps: [
      {
        title: 'The marker before a name',
        body: 'The verb of taking is followed by the marker and then the name.',
        lines: [
          { form: 'אֶת', sound: 'et', gloss: '[object marker]', note: 'introduces a definite object', href: '/lexicon/H853' },
          { form: 'לוֹט', sound: 'lot', gloss: 'Lot', href: '/lexicon/H3876' },
        ],
      },
      {
        title: 'The marker before property',
        body: 'The same marker appears again before the noun for property.',
        lines: [
          { form: 'וְאֶת', sound: 've-et', gloss: 'and [object marker]', href: '/lexicon/H853' },
          { form: 'רְכֻשׁוֹ', sound: 're-khu-sho', gloss: 'his property' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֶת do in this verse?', answer: 'It stands before a definite direct object, here Lot and his property.' },
      { prompt: 'Where is Lot when the report comes?', answer: 'He was dwelling in Sodom.' },
    ],
  },
  {
    slug: 'gen-more-14-17',
    title: 'Bread and wine from Salem',
    aim: 'Read a noun clause that names who someone is.',
    practices: ['Read the clause with וְהוּא aloud.', 'Name the two things the king of Salem brought out.'],
    passage: { reference: 'Genesis 14:17–20', href: '/word/read?book=Genesis&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'A clause without a verb', body: 'Hebrew can join a pronoun and a noun to say what someone is, with no verb of being. Here the pronoun plus the word for priest states his office. Harper notes such verbless clauses in its syntax section.' },
    ],
    steps: [
      {
        title: 'Pronoun plus noun',
        body: 'The clause identifies the speaker\'s role.',
        lines: [
          { form: 'וְהוּא', sound: 've-hoo', gloss: 'and he', href: '/lexicon/H1931' },
          { form: 'כֹהֵן', sound: 'kho-hen', gloss: 'priest', href: '/lexicon/H3548' },
        ],
      },
      {
        title: 'What he brought out',
        body: 'The verb of bringing out is followed by two items of food.',
        lines: [
          { form: 'הוֹצִיא', sound: 'ho-tsee', gloss: 'he brought out', href: '/lexicon/H3318' },
          { form: 'לֶחֶם', sound: 'le-khem', gloss: 'bread', href: '/lexicon/H3899' },
          { form: 'וָיָיִן', sound: 'va-ya-yin', gloss: 'and wine', href: '/lexicon/H3196' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does the verse say the man was a priest without using a verb?', answer: 'It joins the pronoun וְהוּא to the noun כֹהֵן, a verbless clause.' },
      { prompt: 'What two things did he bring out?', answer: 'Bread and wine.' },
    ],
  },
  {
    slug: 'gen-more-14-21',
    title: 'Give me the people, take the property',
    aim: 'Recognize two imperative forms addressed to Abram.',
    practices: ['Say both commands aloud and note their short shape.', 'Find the two nouns that are the objects of the commands.'],
    passage: { reference: 'Genesis 14:21–24', href: '/word/read?book=Genesis&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Short commands', body: 'The king of Sodom speaks two commands in a row. Each is a single short form of the verb, with no prefix. Gesenius–Kautzsch–Cowley describes the imperative as a bare stem form of this kind.' },
    ],
    steps: [
      {
        title: 'The first command',
        body: 'The verb of giving comes first, then its object.',
        lines: [
          { form: 'תֶּן', sound: 'ten', gloss: 'give', note: 'imperative', href: '/lexicon/H5414' },
          { form: 'הַנֶּפֶשׁ', sound: 'ha-ne-fesh', gloss: 'the people', href: '/lexicon/H5315' },
        ],
      },
      {
        title: 'The second command',
        body: 'The verb of taking closes the sentence.',
        lines: [
          { form: 'קַח', sound: 'kakh', gloss: 'take', note: 'imperative', href: '/lexicon/H3947' },
          { form: 'וְהָרְכֻשׁ', sound: 've-har-khush', gloss: 'and the property', href: '/lexicon/H7399' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of verb form are תֶּן and קַח?', answer: 'They are short imperative forms, commands addressed to Abram.' },
      { prompt: 'What does the king ask to keep for himself?', answer: 'The people; Abram may take the property.' },
    ],
  },
  {
    slug: 'gen-more-15-1',
    title: 'Saying do not fear',
    aim: 'Read the opening words of the vision and meet the negative command with אַל.',
    practices: ['Say the negative command aloud twice.', 'Match אַל with the verb that follows it.'],
    passage: { reference: 'Genesis 15:1–3', href: '/word/read?book=Genesis&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Negative command with אַל', body: 'אַל comes before a verb to forbid an action. Here it stands before תִּירָא, so the whole phrase means do not fear. The negative simply precedes the verb it governs.' },
    ],
    steps: [
      {
        title: 'Hear the command',
        body: 'The LORD speaks to Abram in a vision and opens with a prohibition.',
        lines: [
          { form: 'אַל', sound: 'al', gloss: 'not', note: 'negative particle before a verb', href: '/lexicon/H408' },
          { form: 'תִּירָא', sound: 'tee-ra', gloss: 'you shall fear', href: '/lexicon/H3372' },
        ],
      },
      {
        title: 'The speaker names himself',
        body: 'After the prohibition the speaker identifies himself and what he will be to Abram.',
        lines: [
          { form: 'אָנֹכִי', sound: 'a-no-khee', gloss: 'I', href: '/lexicon/H595' },
          { form: 'מָגֵן', sound: 'ma-gen', gloss: 'shield', href: '/lexicon/H4043' },
          { form: 'שְׂכָרְךָ', sound: 'se-khor-kha', gloss: 'your wages', href: '/lexicon/H7939' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אַל do before תִּירָא?', answer: 'It makes the verb a prohibition, so the phrase means do not fear.' },
      { prompt: 'Who is the shield in this sentence?', answer: 'The speaker, the LORD, says that he himself is Abram\'s shield.' },
    ],
  },
  {
    slug: 'gen-more-15-4',
    title: 'The one who comes out',
    aim: 'See how אֲשֶׁר introduces the person described in the promise.',
    practices: ['Point to the word after אֲשֶׁר and name its verb.', 'Read the promise aloud as one sentence.'],
    passage: { reference: 'Genesis 15:4–6', href: '/word/read?book=Genesis&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Relative clause with אֲשֶׁר', body: 'אֲשֶׁר links a following clause to a noun or pronoun already mentioned. In this verse it ties the coming-out to the heir: the one who comes out of your body. Read the clause as a description of that person.' },
    ],
    steps: [
      {
        title: 'The promise stated',
        body: 'The word of the LORD answers Abram\'s concern about an heir.',
        lines: [
          { form: 'לֹא', sound: 'lo', gloss: 'not', href: '/lexicon/H3808' },
          { form: 'יִירָשְׁךָ', sound: 'yee-rash-kha', gloss: 'shall inherit you', href: '/lexicon/H3423' },
          { form: 'זֶה', sound: 'ze', gloss: 'this one', href: '/lexicon/H2088' },
        ],
      },
      {
        title: 'The clause that names the heir',
        body: 'אֲשֶׁר opens the description of who will inherit.',
        lines: [
          { form: 'אֲשֶׁר', sound: 'a-sher', gloss: 'who', href: '/lexicon/H834' },
          { form: 'מִמֵּעֶיךָ', sound: 'mi-me-e-kha', gloss: 'from your body', href: '/lexicon/H4578' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֲשֶׁר do in this verse?', answer: 'It introduces the clause that describes the heir, the one who comes out of Abram\'s body.' },
      { prompt: 'Does זֶה refer to Abram or to someone else?', answer: 'It refers to the servant in Abram\'s house, who will not be the heir.' },
    ],
  },
  {
    slug: 'gen-more-15-7',
    title: 'I brought you out',
    aim: 'Read the self-introduction of the LORD and the purpose clause with לָתֶת.',
    practices: ['Read the long sentence in two breaths.', 'Find the verb after לָתֶת.'],
    passage: { reference: 'Genesis 15:7–8', href: '/word/read?book=Genesis&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Purpose with לָתֶת', body: 'The prefixed ל on a verb can mark purpose, the goal of the action just named. After הוֹצֵאתִיךָ the form לָתֶת gives the reason for bringing Abram out: to give the land. Read it as to give.' },
    ],
    steps: [
      {
        title: 'The LORD identifies himself',
        body: 'The sentence begins with the speaker and the name.',
        lines: [
          { form: 'אֲנִי', sound: 'a-nee', gloss: 'I', href: '/lexicon/H589' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', note: 'read a-do-nai', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'From Ur to the gift of land',
        body: 'The relative clause recalls the bringing out and states its purpose.',
        lines: [
          { form: 'הוֹצֵאתִיךָ', sound: 'ho-tse-tee-kha', gloss: 'I brought you out', href: '/lexicon/H3318' },
          { form: 'מֵאוּר', sound: 'me-oor', gloss: 'from Ur', href: '/lexicon/H218' },
          { form: 'לָתֶת', sound: 'la-tet', gloss: 'to give', href: '/lexicon/H5414' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ל on לָתֶת express here?', answer: 'It marks purpose, so the phrase means to give the land.' },
      { prompt: 'Where does the sentence say Abram was brought out from?', answer: 'From Ur of the Chaldeans.' },
    ],
  },
  {
    slug: 'gen-more-15-9',
    title: 'Take these for me',
    aim: 'Read the list of animals and notice the command form קְחָה.',
    practices: ['Read the animal list in order.', 'Say the command and its object together.'],
    passage: { reference: 'Genesis 15:9–11', href: '/word/read?book=Genesis&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Command with ה', body: 'קְחָה is a command to take, and the final ה marks the form as addressed to one person. The command is followed by a list of animals, each named in turn.' },
    ],
    steps: [
      {
        title: 'The command and the first animals',
        body: 'The LORD tells Abram what to bring.',
        lines: [
          { form: 'קְחָה', sound: 'qe-kha', gloss: 'take', href: '/lexicon/H3947' },
          { form: 'עֶגְלָה', sound: 'eg-la', gloss: 'a heifer', href: '/lexicon/H5697' },
          { form: 'וְעֵז', sound: 've-ez', gloss: 'and a goat', href: '/lexicon/H5795' },
        ],
      },
      {
        title: 'The birds complete the list',
        body: 'The list ends with two birds.',
        lines: [
          { form: 'וְאַיִל', sound: 've-a-yil', gloss: 'and a ram', href: '/lexicon/H352' },
          { form: 'וְתֹר', sound: 've-tor', gloss: 'and a turtledove', href: '/lexicon/H8449' },
          { form: 'וְגוֹזָל', sound: 've-go-zal', gloss: 'and a young bird', href: '/lexicon/H1469' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of form is קְחָה?', answer: 'It is a command to one person, meaning take.' },
      { prompt: 'How many kinds of animals are named in the list?', answer: 'Five: a heifer, a goat, a ram, a turtledove, and a young bird.' },
    ],
  },
  {
    slug: 'gen-more-15-12',
    title: 'The infinitive construct with a prefixed preposition',
    aim: 'Recognize a prefixed preposition attached to an infinitive construct and read it as a purpose or result clause.',
    practices: ['Read לָבוֹא aloud and name the prefixed preposition.', 'Find the infinitive construct in the verse and give its gloss.'],
    passage: { reference: 'Genesis 15:12–16', href: '/word/read?book=Genesis&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'A preposition plus an infinitive', body: 'An infinitive construct can take a preposition in front. Here the prefixed ל sits on the infinitive of the verb for coming and going, so the phrase reads as a purpose or result: the sun was about to set. The same pattern appears in לֵאמֹר, where the preposition is joined to the infinitive of saying. Gesenius–Kautzsch–Cowley treats this use of the infinitive with a preposition.' },
    ],
    steps: [
      {
        title: 'Hear the prefixed preposition',
        body: 'The first syllable is the preposition, not part of the root. Read the whole phrase as one unit.',
        lines: [
          { form: 'לָבוֹא', sound: 'la-vo', gloss: 'to go down', note: 'Prefixed ל on an infinitive construct.', href: '/lexicon/H935' },
        ],
      },
      {
        title: 'The sleep and the darkness',
        body: 'The second half of the verse adds the deep sleep and the darkness that fell on Abram. Read the noun and the verb that follows it.',
        lines: [
          { form: 'וְתַרְדֵּמָה', sound: 've-tar-de-ma', gloss: 'and a deep sleep' },
          { form: 'נָפְלָה', sound: 'na-fe-la', gloss: 'fell' },
          { form: 'עַל אַבְרָם', sound: 'al av-ram', gloss: 'upon Abram' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefixed ל on לָבוֹא signal?', answer: 'It marks an infinitive construct used with a preposition, here expressing purpose or result.' },
      { prompt: 'How do you read לָבוֹא aloud?', answer: 'As la-vo, with the preposition as the first syllable.' },
    ],
  },
  {
    slug: 'gen-more-15-17',
    title: 'The narrative prefix and a changed verb form',
    aim: 'Notice the prefixed element that carries narrative sequence and read the verb that follows it.',
    practices: ['Read וַיְהִי and identify the prefixed element.', 'Read בָּאָה and give its gloss in context.'],
    passage: { reference: 'Genesis 15:17–21', href: '/word/read?book=Genesis&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'The narrative prefix', body: 'Many Hebrew narrative verbs begin with a prefixed element that links the action to what came before. In וַיְהִי the prefix is joined to the verb for being, and the form carries the story forward. The same prefix appears in וַיֹּאמֶר and in וַיְהִי at the start of the next verse. Davidson describes this narrative prefix in its treatment of the verb.' },
    ],
    steps: [
      {
        title: 'Read the prefixed verb',
        body: 'The prefix is short and unstressed; the main stress falls later in the word.',
        lines: [
          { form: 'וַיְהִי', sound: 'va-ye-hee', gloss: 'and it came to pass', note: 'Narrative prefix joined to the verb for being.', href: '/lexicon/H1961' },
        ],
      },
      {
        title: 'Read a verb without the prefix',
        body: 'Not every verb in the passage carries the prefix. This one is a simple perfect form.',
        lines: [
          { form: 'בָּאָה', sound: 'ba-a', gloss: 'had gone down', note: 'Perfect form, no narrative prefix.', href: '/lexicon/H935' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the prefix on וַיְהִי do?', answer: 'It links the verb to the preceding narrative and carries the story forward.' },
      { prompt: 'Does בָּאָה carry the narrative prefix?', answer: 'No, it is a simple perfect form without the prefix.' },
    ],
  },
]
