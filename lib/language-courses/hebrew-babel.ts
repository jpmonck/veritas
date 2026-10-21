import type { CourseLesson } from './types'

export const hebrewBabelLessons: CourseLesson[] = [
  {
    slug: 'babel-table-of-nations',
    title: 'Peoples and lands in the table of nations',
    aim: 'Read a genealogical list and notice how the phrase בְּנֵי plus a name introduces a line of descendants.',
    practices: ['Read each name aloud and mark the syllable stress.', 'Find the three sons of Noah in the first verse.'],
    passage: { reference: 'Genesis 10:1–32', href: '/word/read?book=Genesis&chapter=10' },
    status: 'ready',
    notes: [
      { title: 'The phrase בְּנֵי', body: 'The plural construct בְּנֵי means sons of and links a parent to a list of descendants. The same phrase opens several lines of the table, so the reader can follow each branch by watching for it.' },
    ],
    steps: [
      {
        title: 'Sons of Noah',
        body: 'The table opens with the three sons of Noah. Read the names and note the waw before the last one.',
        lines: [
          { form: 'בְּנֵי', sound: 'be-nee', gloss: 'sons of', href: '/lexicon/H1121' },
          { form: 'שֵׁם', sound: 'shem', gloss: 'Shem', href: '/lexicon/H8035' },
          { form: 'חָם', sound: 'kham', gloss: 'Ham', href: '/lexicon/H2526' },
        ],
      },
      {
        title: 'Lines of Japheth and Ham',
        body: 'Each new branch repeats the construct phrase. Watch how the waw joins the names in a series.',
        lines: [
          { form: 'בְּנֵי יֶפֶת', sound: 'be-nee ye-fet', gloss: 'the sons of Japheth' },
          { form: 'גֹּמֶר', sound: 'go-mer', gloss: 'Gomer', href: '/lexicon/H1586' },
          { form: 'וּבְנֵי חָם', sound: 'oo-ve-nee', gloss: 'and the sons of Ham' },
        ],
      },
      {
        title: 'Cush and Nimrod',
        body: 'A short clause breaks the list to describe Nimrod. Read the verb with its subject and the phrase that follows.',
        lines: [
          { form: 'וְכוּשׁ', sound: 've-khoosh', gloss: 'and Cush', href: '/lexicon/H3568' },
          { form: 'יָלַד', sound: 'ya-lad', gloss: 'fathered', href: '/lexicon/H3205' },
          { form: 'נִמְרֹד', sound: 'nim-rod', gloss: 'Nimrod', href: '/lexicon/H5248' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does בְּנֵי mean in this list?', answer: 'It means sons of and introduces the descendants of the named father.' },
      { prompt: 'Which son of Noah is named first in the opening verse?', answer: 'Shem is named first, followed by Ham and Japheth.' },
      { prompt: 'What is said of Nimrod after his name?', answer: 'He is called a mighty man in the land.' },
    ],
  },
  {
    slug: 'babel-11-1',
    title: 'One language and one set of words',
    aim: 'Read a short noun clause that describes the whole earth.',
    practices: ['Say the clause aloud with smooth syllables.', 'Match each noun to its gloss.'],
    passage: { reference: 'Genesis 11:1', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'A clause without a verb', body: 'Hebrew often joins a subject and a description without any form of to be. Here the subject is the land, and the description is one lip, that is, one language. English supplies is; Hebrew leaves it out.' },
    ],
    steps: [
      {
        title: 'The subject',
        body: 'The noun carries the definite article, so it names the whole known land.',
        lines: [
          { form: 'הָאָרֶץ', sound: 'ha-a-rets', gloss: 'the land', href: '/lexicon/H776' },
        ],
      },
      {
        title: 'The description',
        body: 'The number follows the noun it describes and agrees with it.',
        lines: [
          { form: 'שָׂפָה אֶחָת', sound: 'sa-fa e-khat', gloss: 'one language' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is there no Hebrew word for is in this clause?', answer: 'Hebrew can join a subject and its description without a verb of being.' },
      { prompt: 'What does the phrase with the number mean here?', answer: 'It means one language shared by all.' },
    ],
  },
  {
    slug: 'babel-11-2',
    title: 'A journey and a settlement',
    aim: 'Follow a short story chain of wayyiqtol verbs.',
    practices: ['Read the chain in order without pausing.', 'Note how each verb begins with vav.'],
    passage: { reference: 'Genesis 11:2', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'The narrative chain', body: 'A series of verbs each beginning with vav plus a short vowel carries a story forward: and he was, and they found, and they dwelt. Gesenius–Kautzsch–Cowley describes this as the usual way to narrate past events.' },
    ],
    steps: [
      {
        title: 'Setting out',
        body: 'The first verb is followed by a preposition with a pronoun ending, giving when they set out.',
        lines: [
          { form: 'בְּנָסְעָם', sound: 'be-na-se-am', gloss: 'when they set out', href: '/lexicon/H5265' },
        ],
      },
      {
        title: 'Finding and dwelling',
        body: 'Two more verbs continue the chain, each with vav and a short vowel.',
        lines: [
          { form: 'וַיִּמְצְאוּ', sound: 'vai-yim-tse-oo', gloss: 'and they found', href: '/lexicon/H4672' },
          { form: 'וַיֵּשְׁבוּ', sound: 'vai-ye-she-voo', gloss: 'and they dwelt', href: '/lexicon/H3427' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the verbs of this verse have in common at their start?', answer: 'Each begins with vav and a short vowel, carrying the story forward.' },
      { prompt: 'What does the form with the pronoun ending tell us?', answer: 'It gives the time, when they set out.' },
    ],
  },
  {
    slug: 'babel-11-3',
    title: 'Come, let us make bricks',
    aim: 'Recognize a plural cohortative call to action.',
    practices: ['Say the call and the two verbs after it.', 'Point out the ending on each verb.'],
    passage: { reference: 'Genesis 11:3', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'An invitation with a long ending', body: 'The word for come is followed by verbs ending in a long a-vowel. That ending marks a plural invitation, let us do something. Davidson notes this use of the cohortative for mutual urging.' },
    ],
    steps: [
      {
        title: 'The call',
        body: 'The short word opens the speech and invites the group to act.',
        lines: [
          { form: 'הָבָה', sound: 'ha-va', gloss: 'come', href: '/lexicon/H3051' },
        ],
      },
      {
        title: 'The invited actions',
        body: 'Both verbs end in the same long vowel, matching the plural speaker.',
        lines: [
          { form: 'נִלְבְּנָה', sound: 'nil-be-na', gloss: 'let us make bricks', href: '/lexicon/H3835' },
          { form: 'וְנִשְׂרְפָה', sound: 've-nis-re-fa', gloss: 'and let us burn them thoroughly', href: '/lexicon/H8313' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the long a-vowel ending on these verbs signal?', answer: 'It marks a plural invitation, let us do it.' },
      { prompt: 'Who is speaking in this verse?', answer: 'A group speaking to one another, each to his neighbor.' },
    ],
  },
  {
    slug: 'babel-11-4',
    title: 'A city and a tower with its top in the heavens',
    aim: 'Read a purpose clause introduced by lest.',
    practices: ['Read the plan and then the reason for it.', 'Find the word that introduces the feared outcome.'],
    passage: { reference: 'Genesis 11:4', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'Naming a feared result', body: 'The short word before the last verb introduces something the speakers want to avoid. English renders it lest or so that not. Harper lists it among the particles of purpose and fear.' },
    ],
    steps: [
      {
        title: 'The plan',
        body: 'Two invited verbs state what the group intends to build and make.',
        lines: [
          { form: 'נִבְנֶה', sound: 'niv-ne', gloss: 'let us build', href: '/lexicon/H1129' },
          { form: 'וְנַעֲשֶׂה', sound: 've-na-a-se', gloss: 'and let us make', href: '/lexicon/H6213' },
        ],
      },
      {
        title: 'The feared outcome',
        body: 'The particle is followed by a verb describing what they do not want to happen.',
        lines: [
          { form: 'פֶּן', sound: 'pen', gloss: 'lest', href: '/lexicon/H6435' },
          { form: 'נָפוּץ', sound: 'na-foots', gloss: 'we are scattered', href: '/lexicon/H6327' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the particle before the last verb introduce?', answer: 'It introduces the outcome the speakers fear and want to avoid.' },
      { prompt: 'What are the speakers planning to build?', answer: 'A city and a tower with its top in the heavens.' },
    ],
  },
  {
    slug: 'babel-11-5',
    title: 'The LORD came down to see',
    aim: 'Read the narrative of Genesis 11:5 and meet the sign of the definite direct object.',
    practices: ['Say the opening phrase aloud, then name the object marker.', 'Point to each word after אֶת and say its gloss.'],
    passage: { reference: 'Genesis 11:5–6', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'The object marker', body: 'Hebrew marks a definite direct object with אֶת. In this verse it stands before הָעִיר and before הַמִּגְדָּל, both nouns with the article. The marker itself is not translated; it only signals that what follows is the object of the verb. Gesenius–Kautzsch–Cowley treats this particle under the accusative sign.' },
    ],
    steps: [
      {
        title: 'Hear the opening',
        body: 'The verse begins with a wayyiqtol form of ירד, then the divine name, then an infinitive of seeing.',
        lines: [
          { form: 'וַיֵּרֶד', sound: 'vai-ye-red', gloss: 'and he went down', href: '/lexicon/H3381' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', note: 'Read as a-do-nai.', href: '/lexicon/H3068' },
          { form: 'לִרְאֹת', sound: 'li-rot', gloss: 'to see', href: '/lexicon/H7200' },
        ],
      },
      {
        title: 'Mark the objects',
        body: 'Two nouns follow, each introduced by אֶת because each is definite.',
        lines: [
          { form: 'אֶת', sound: 'et', gloss: '[object marker]', href: '/lexicon/H853' },
          { form: 'הָעִיר', sound: 'ha-eer', gloss: 'the city', href: '/lexicon/H5892' },
          { form: 'הַמִּגְדָּל', sound: 'ham-mig-dal', gloss: 'the tower', href: '/lexicon/H4026' },
        ],
      },
      {
        title: 'Who built it',
        body: 'The relative clause names the builders.',
        lines: [
          { form: 'אֲשֶׁר', sound: 'a-sher', gloss: 'which', href: '/lexicon/H834' },
          { form: 'בָּנוּ', sound: 'ba-noo', gloss: 'they built', href: '/lexicon/H1129' },
          { form: 'בְּנֵי הָאָדָם', sound: 'be-ne ha-a-dam', gloss: 'the children of man' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֶת signal before הָעִיר?', answer: 'It marks הָעִיר as the definite direct object of the verb.' },
      { prompt: 'Why does אֶת appear twice in this verse?', answer: 'Because both הָעִיר and הַמִּגְדָּל are definite objects of לִרְאֹת.' },
    ],
  },
  {
    slug: 'babel-11-7',
    title: 'Let us go down and confuse',
    aim: 'Notice the plural cohortative forms that express resolve in Genesis 11:7.',
    practices: ['Read the three opening words and mark the ending each verb shares.', 'Say the purpose clause aloud and give its gloss.'],
    passage: { reference: 'Genesis 11:7', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'Forms ending in ָה', body: 'Two verbs here end in ָה: נֵרְדָה and וְנָבְלָה. This ending on a first person plural form expresses resolve or invitation, often rendered let us. The same shape appears after the call הָבָה. Davidson describes this cohortative use of the lengthened imperfect.' },
    ],
    steps: [
      {
        title: 'The call and the resolve',
        body: 'The verse opens with an urging word, then two verbs of the same shape.',
        lines: [
          { form: 'הָבָה', sound: 'ha-va', gloss: 'come, give', href: '/lexicon/H3051' },
          { form: 'נֵרְדָה', sound: 'ne-re-da', gloss: 'let us go down', href: '/lexicon/H3381' },
          { form: 'וְנָבְלָה', sound: 've-na-ve-la', gloss: 'and let us confuse', href: '/lexicon/H1101' },
        ],
      },
      {
        title: 'The purpose',
        body: 'A relative clause with a negative states the goal.',
        lines: [
          { form: 'שְׂפָתָם', sound: 'se-fa-tam', gloss: 'their language', href: '/lexicon/H8193' },
          { form: 'אֲשֶׁר', sound: 'a-sher', gloss: 'which', href: '/lexicon/H834' },
          { form: 'לֹא יִשְׁמְעוּ', sound: 'yish-me-oo', gloss: 'they may not hear' },
        ],
      },
      {
        title: 'One from another',
        body: 'The clause closes with a man and his neighbor.',
        lines: [
          { form: 'אִישׁ', sound: 'eesh', gloss: 'a man', href: '/lexicon/H376' },
          { form: 'שְׂפַת רֵעֵהוּ', sound: 'se-fat re-e-hu', gloss: 'the language of his neighbor' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending ָה on נֵרְדָה add to the verb?', answer: 'It gives the first person plural form a sense of resolve, let us go down.' },
      { prompt: 'What is the stated purpose of the action?', answer: 'That they may not hear, each the language of his neighbor.' },
    ],
  },
  {
    slug: 'babel-11-8',
    title: 'Scattered from there',
    aim: 'Read how the narrative reports the scattering and the naming of Babel.',
    practices: ['Say the wayyiqtol verbs in order and give each gloss.', 'Find the phrase that repeats at the end of verse 9.'],
    passage: { reference: 'Genesis 11:8–9', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'The wayyiqtol chain', body: 'The narrative advances with verbs prefixed by וַ and a doubled consonant: וַיָּפֶץ, וַיַּחְדְּלוּ. This form carries the story forward in sequence, usually translated with and plus a past tense. Harper calls this the narrative preterite.' },
    ],
    steps: [
      {
        title: 'The LORD scatters',
        body: 'The subject and verb open verse 8, followed by the object marker.',
        lines: [
          { form: 'וַיָּפֶץ', sound: 'vai-ya-fets', gloss: 'and he scattered', href: '/lexicon/H6327' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
          { form: 'אֹתָם', sound: 'o-tam', gloss: 'them', href: '/lexicon/H853' },
        ],
      },
      {
        title: 'They stop building',
        body: 'A second wayyiqtol reports the result.',
        lines: [
          { form: 'וַיַּחְדְּלוּ', sound: 'vai-yakh-de-loo', gloss: 'and they ceased', href: '/lexicon/H2308' },
          { form: 'לִבְנֹת', sound: 'liv-not', gloss: 'to build', href: '/lexicon/H1129' },
          { form: 'הָעִיר', sound: 'ha-eer', gloss: 'the city', href: '/lexicon/H5892' },
        ],
      },
      {
        title: 'The name Babel',
        body: 'Verse 9 gives the reason for the name.',
        lines: [
          { form: 'קָרָא', sound: 'qa-ra', gloss: 'he called', href: '/lexicon/H7121' },
          { form: 'בָּבֶל', sound: 'ba-vel', gloss: 'Babel', href: '/lexicon/H894' },
          { form: 'בָּלַל', sound: 'ba-lal', gloss: 'he confused', href: '/lexicon/H1101' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the verbs וַיָּפֶץ and וַיַּחְדְּלוּ have in common?', answer: 'Both are wayyiqtol forms that carry the narrative forward with and plus a past tense.' },
      { prompt: 'Why is the city called Babel?', answer: 'Because there the LORD confused the language of all the earth.' },
    ],
  },
  {
    slug: 'babel-11-10',
    title: 'The generations of Shem',
    aim: 'Read the opening of the genealogy and meet the verb that reports begetting.',
    practices: ['Say the heading phrase and give its gloss.', 'Trace the age notice and the birth notice in order.'],
    passage: { reference: 'Genesis 11:10–11', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'Reporting a birth', body: 'The genealogy uses וַיּוֹלֶד, a wayyiqtol of ילד, to report that a man fathered a son. The same verb returns in verse 11. BDB lists this verb under the sense of begetting.' },
    ],
    steps: [
      {
        title: 'The heading',
        body: 'The line opens with a demonstrative and a noun in construct.',
        lines: [
          { form: 'אֵלֶּה', sound: 'el-le', gloss: 'these', href: '/lexicon/H428' },
          { form: 'תּוֹלְדֹת', sound: 'tol-dot', gloss: 'the generations of', href: '/lexicon/H8435' },
          { form: 'שֵׁם', sound: 'shem', gloss: 'Shem', href: '/lexicon/H8035' },
        ],
      },
      {
        title: 'Age and birth',
        body: 'An age notice precedes the report of fathering.',
        lines: [
          { form: 'בֶּן מְאַת שָׁנָה', sound: 'ben me-at sha-na', gloss: 'a son of a hundred years' },
          { form: 'וַיּוֹלֶד', sound: 'vai-yo-led', gloss: 'and he fathered', href: '/lexicon/H3205' },
          { form: 'אַרְפַּכְשָׁד', sound: 'ar-pakh-shad', gloss: 'Arpachshad', href: '/lexicon/H775' },
        ],
      },
      {
        title: 'After the flood',
        body: 'A time phrase closes verse 10.',
        lines: [
          { form: 'שְׁנָתַיִם', sound: 'she-na-ta-yim', gloss: 'two years', href: '/lexicon/H8141' },
          { form: 'אַחַר', sound: 'a-khar', gloss: 'after', href: '/lexicon/H310' },
          { form: 'הַמַּבּוּל', sound: 'ham-mab-bool', gloss: 'the flood', href: '/lexicon/H3999' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַיּוֹלֶד report in this genealogy?', answer: 'It reports that Shem fathered a son, Arpachshad.' },
      { prompt: 'How long after the flood was Arpachshad born?', answer: 'Two years after the flood.' },
    ],
  },
  {
    slug: 'babel-11-12',
    title: 'Living thirty-five years',
    aim: 'Read a lifespan clause and recognize the verb for living.',
    practices: ['Say the lifespan phrase aloud with smooth syllables.', 'Match the verb for living to its gloss.'],
    passage: { reference: 'Genesis 11:12–13', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'The verb for living', body: 'חַי means he lived. It opens a lifespan clause that names a man, a number, and שָׁנָה, year. The same verb returns in the next verse as וַיְחִי, he lived and then.' },
    ],
    steps: [
      {
        title: 'Hear the clause',
        body: 'The clause runs from the man\'s name to the word for year.',
        lines: [
          { form: 'חַי', sound: 'khai', gloss: 'living', note: 'Opens the lifespan clause.', href: '/lexicon/H2421' },
          { form: 'חָמֵשׁ', sound: 'kha-mesh', gloss: 'five', href: '/lexicon/H2568' },
          { form: 'וּשְׁלֹשִׁים', sound: 'oo-she-lo-sheem', gloss: 'and thirty', href: '/lexicon/H7970' },
        ],
      },
      {
        title: 'The birth formula',
        body: 'The verb וַיּוֹלֶד introduces the son, marked by אֶת.',
        lines: [
          { form: 'וַיּוֹלֶד', sound: 'vai-yo-led', gloss: 'and he fathered', href: '/lexicon/H3205' },
          { form: 'אֶת', sound: 'et', gloss: '[object marker]', href: '/lexicon/H853' },
          { form: 'שָׁלַח', sound: 'sha-lakh', gloss: 'Shelah', href: '/lexicon/H7974' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does חַי mean in this clause?', answer: 'It means he lived, giving the length of the man\'s life.' },
      { prompt: 'Which word marks the son as the direct object?', answer: 'The word אֶת stands before the name Shelah.' },
    ],
  },
  {
    slug: 'babel-11-14',
    title: 'After he fathered',
    aim: 'Notice the form that means after he fathered.',
    practices: ['Read the after-clause aloud.', 'Find the word for after.'],
    passage: { reference: 'Genesis 11:14–15', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'After he fathered', body: 'אַחֲרֵי means after. It is followed by הוֹלִידוֹ, a form of the verb to beget with a pronoun ending, so the phrase reads after he fathered him, that is, after he fathered. Gesenius–Kautzsch–Cowley treats such endings under pronominal suffixes.' },
    ],
    steps: [
      {
        title: 'The after-phrase',
        body: 'The phrase links the second half of the lifespan to the birth.',
        lines: [
          { form: 'אַחֲרֵי', sound: 'a-kha-ray', gloss: 'after', href: '/lexicon/H310' },
          { form: 'הוֹלִידוֹ', sound: 'ho-lee-do', gloss: 'he fathered', note: 'The ending points back to the father.', href: '/lexicon/H3205' },
        ],
      },
      {
        title: 'Years counted',
        body: 'The years after the birth are counted in two parts.',
        lines: [
          { form: 'שָׁלֹשׁ', sound: 'sha-losh', gloss: 'three', href: '/lexicon/H7969' },
          { form: 'שָׁנִים', sound: 'sha-neem', gloss: 'years', href: '/lexicon/H8141' },
          { form: 'מֵאוֹת', sound: 'me-ot', gloss: 'hundred', href: '/lexicon/H3967' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אַחֲרֵי mean?', answer: 'It means after, introducing the years that follow the birth.' },
      { prompt: 'What does the ending on הוֹלִידוֹ add?', answer: 'It points back to the father, so the phrase means after he fathered.' },
    ],
  },
  {
    slug: 'babel-11-16',
    title: 'Four and thirty years',
    aim: 'Read a number phrase where the smaller number comes first.',
    practices: ['Say the number phrase aloud.', 'Compare the order of the two numbers.'],
    passage: { reference: 'Genesis 11:16–17', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'Small number first', body: 'Hebrew often puts the smaller number before the larger with the conjunction ו. Here אַרְבַּע וּשְׁלֹשִׁים means four and thirty, that is, thirty-four. The same order appears in the next verse with the hundreds.' },
    ],
    steps: [
      {
        title: 'The number phrase',
        body: 'The two numbers are joined by the conjunction.',
        lines: [
          { form: 'אַרְבַּע', sound: 'ar-ba', gloss: 'four', href: '/lexicon/H702' },
          { form: 'וּשְׁלֹשִׁים', sound: 'oo-she-lo-sheem', gloss: 'and thirty', href: '/lexicon/H7970' },
          { form: 'שָׁנָה', sound: 'sha-na', gloss: 'year', href: '/lexicon/H8141' },
        ],
      },
      {
        title: 'The birth formula again',
        body: 'The same verb and object marker introduce the son.',
        lines: [
          { form: 'וַיּוֹלֶד', sound: 'vai-yo-led', gloss: 'and he fathered', href: '/lexicon/H3205' },
          { form: 'אֶת', sound: 'et', gloss: '[object marker]', href: '/lexicon/H853' },
          { form: 'פָּלֶג', sound: 'pa-leg', gloss: 'Peleg', href: '/lexicon/H6389' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is the number thirty-four built here?', answer: 'The smaller number four comes first, joined by ו to thirty.' },
      { prompt: 'What does וַיּוֹלֶד mean?', answer: 'It means and he fathered, introducing the son.' },
    ],
  },
  {
    slug: 'babel-11-18',
    title: 'Nine and two hundred years',
    aim: 'Read a hundreds phrase with the smaller number first.',
    practices: ['Say the hundreds phrase aloud.', 'Find the word for hundred.'],
    passage: { reference: 'Genesis 11:18–19', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'Hundreds after the smaller number', body: 'The phrase תֵּשַׁע שָׁנִים וּמָאתַיִם שָׁנָה puts nine years before two hundred. מָאתַיִם is the dual form meaning two hundred. Davidson lists this dual among the numerals.' },
    ],
    steps: [
      {
        title: 'The hundreds phrase',
        body: 'The smaller number comes first, then the hundreds.',
        lines: [
          { form: 'תֵּשַׁע', sound: 'te-sha', gloss: 'nine', href: '/lexicon/H8672' },
          { form: 'שָׁנִים', sound: 'sha-neem', gloss: 'years', href: '/lexicon/H8141' },
          { form: 'וּמָאתַיִם', sound: 'u-ma-ta-yim', gloss: 'and two hundred', note: 'A dual form.', href: '/lexicon/H3967' },
        ],
      },
      {
        title: 'Sons and daughters',
        body: 'The verse closes with the two words for children.',
        lines: [
          { form: 'בָּנִים', sound: 'ba-neem', gloss: 'sons', href: '/lexicon/H1121' },
          { form: 'וּבָנוֹת', sound: 'oo-va-not', gloss: 'and daughters', href: '/lexicon/H1323' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does מָאתַיִם mean?', answer: 'It means two hundred, a dual form of the word for hundred.' },
      { prompt: 'Which number comes first in the phrase?', answer: 'Nine comes first, then two hundred.' },
    ],
  },
  {
    slug: 'babel-11-20',
    title: 'Two and thirty years',
    aim: 'Read a number phrase with a noun and see how a waw prefix joins words.',
    practices: ['Say the number phrase aloud with the noun it counts.', 'Find the waw that joins the second number word.'],
    passage: { reference: 'Genesis 11:20–21', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'Joined words', body: 'A short waw on the front of a word links it to what comes before. Here it joins the two number words into one count. The same waw appears on verbs throughout these verses.' },
    ],
    steps: [
      {
        title: 'The count',
        body: 'The two number words stand together before the noun they count.',
        lines: [
          { form: 'שְׁתַּיִם', sound: 'shta-yim', gloss: 'two', href: '/lexicon/H8147' },
          { form: 'וּשְׁלֹשִׁים', sound: 'oo-she-lo-sheem', gloss: 'and thirty', href: '/lexicon/H7970' },
          { form: 'שָׁנָה', sound: 'sha-na', gloss: 'year', note: 'The noun counted follows the numbers.', href: '/lexicon/H8141' },
        ],
      },
      {
        title: 'The verb of the line',
        body: 'The same verb opens each verse of this section.',
        lines: [
          { form: 'וַיְחִי', sound: 'vay-khee', gloss: 'and he lived', href: '/lexicon/H2421' },
          { form: 'וַיּוֹלֶד', sound: 'vay-yo-led', gloss: 'and he fathered', href: '/lexicon/H3205' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the waw on וּשְׁלֹשִׁים do?', answer: 'It joins the word to the number before it, giving and thirty.' },
      { prompt: 'Which word does the number phrase count?', answer: 'The noun שָׁנָה, year.' },
    ],
  },
  {
    slug: 'babel-11-22',
    title: 'After he fathered',
    aim: 'Notice the word for after and the form that follows it.',
    practices: ['Read the phrase after he fathered aloud.', 'Point to the word that means after.'],
    passage: { reference: 'Genesis 11:22–23', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'A time word', body: 'The word for after stands before a verb form that names the act already done. Together they set the time for the living that follows. Gesenius–Kautzsch–Cowley treats such time phrases briefly.' },
    ],
    steps: [
      {
        title: 'The phrase',
        body: 'The time word comes first, then the verb with its ending.',
        lines: [
          { form: 'אַחֲרֵי', sound: 'a-kha-ray', gloss: 'after', href: '/lexicon/H310' },
          { form: 'הוֹלִידוֹ', sound: 'ho-lee-do', gloss: 'he fathered', note: 'The ending on the verb points back to the one who acted.', href: '/lexicon/H3205' },
        ],
      },
      {
        title: 'The object marker',
        body: 'The marker stands before the name of the one fathered.',
        lines: [
          { form: 'אֶת', sound: 'et', gloss: '[object marker]', href: '/lexicon/H853' },
          { form: 'נָחוֹר', sound: 'na-khor', gloss: 'Nahor', href: '/lexicon/H5152' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אַחֲרֵי mean?', answer: 'After.' },
      { prompt: 'What does the ending on הוֹלִידוֹ show?', answer: 'It points back to the one who did the fathering.' },
    ],
  },
  {
    slug: 'babel-11-24',
    title: 'Nine and twenty years',
    aim: 'Read a compound number and the noun it counts.',
    practices: ['Say the compound number with its noun.', 'Compare the number words in the two verses.'],
    passage: { reference: 'Genesis 11:24–25', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'Numbers joined by waw', body: 'A number in the teens is built from a unit and a ten joined by waw. The noun follows the pair. The same pattern appears in the next verse with a different unit.' },
    ],
    steps: [
      {
        title: 'The compound number',
        body: 'Unit first, then the joined ten, then the noun.',
        lines: [
          { form: 'תֵּשַׁע', sound: 'tay-sha', gloss: 'nine', href: '/lexicon/H8672' },
          { form: 'וְעֶשְׂרִים', sound: 've-es-reem', gloss: 'and twenty', href: '/lexicon/H6242' },
          { form: 'שָׁנָה', sound: 'sha-na', gloss: 'year', href: '/lexicon/H8141' },
        ],
      },
      {
        title: 'A second count',
        body: 'The next verse counts with a different unit and a different noun form.',
        lines: [
          { form: 'תֵּשַׁע', sound: 'te-sha', gloss: 'nine', href: '/lexicon/H8672' },
          { form: 'עֶשְׂרֵה', sound: 'es-ray', gloss: 'ten', note: 'Unit and ten stand side by side without waw here.', href: '/lexicon/H6240' },
        ],
      },
    ],
    checks: [
      { prompt: 'How are the unit and the ten joined in תֵּשַׁע וְעֶשְׂרִים?', answer: 'They are joined by waw, giving nine and twenty.' },
      { prompt: 'Which word follows the number pair?', answer: 'The noun שָׁנָה, year.' },
    ],
  },
  {
    slug: 'babel-11-26',
    title: 'These are the generations',
    aim: 'See a plural noun with the word for these and a repeated name.',
    practices: ['Read the opening phrase aloud.', 'Find the name repeated in the verse.'],
    passage: { reference: 'Genesis 11:26–27', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'Pointing to what follows', body: 'The word for these stands before a plural noun to introduce a list or account. The plural noun carries its own ending. Harper notes such opening phrases in narrative.' },
    ],
    steps: [
      {
        title: 'The opening phrase',
        body: 'The pointing word comes first, then the plural noun.',
        lines: [
          { form: 'וְאֵלֶּה', sound: 've-ey-le', gloss: 'and these', href: '/lexicon/H428' },
          { form: 'תּוֹלְדֹת', sound: 'tol-dot', gloss: 'generations', note: 'The plural ending is visible on the noun.', href: '/lexicon/H8435' },
        ],
      },
      {
        title: 'The repeated name',
        body: 'The name is said, then said again before the verb.',
        lines: [
          { form: 'תֶּרַח', sound: 'te-rakh', gloss: 'Terah', href: '/lexicon/H8646' },
          { form: 'הוֹלִיד', sound: 'ho-leed', gloss: 'he fathered', href: '/lexicon/H3205' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וְאֵלֶּה introduce?', answer: 'It points to what follows, here the generations of Terah.' },
      { prompt: 'What ending does תּוֹלְדֹת carry?', answer: 'A plural ending.' },
    ],
  },
  {
    slug: 'babel-11-28',
    title: 'Haran dies before his father',
    aim: 'Learn to read the phrase עַל־פְּנֵי and understand its sense of \'before\' or \'in the presence of\'.',
    practices: ['Read the phrase עַל־פְּנֵי aloud, noting the short a-vowels.', 'Identify the two words that make up the phrase and their basic meanings.'],
    passage: { reference: 'Genesis 11:28–29', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'The phrase עַל־פְּנֵי', body: 'עַל means \'upon\' and פְּנֵי is the construct form of פָּנִים \'face\'. Together they can mean \'before\' or \'in the presence of\'. Here they describe Haran dying before his father Terah.' },
    ],
    steps: [
      {
        title: 'Read the phrase',
        body: 'The phrase is עַל־פְּנֵי. The first word is עַל, the second is פְּנֵי.',
        lines: [
          { form: 'עַל', sound: 'al', gloss: 'upon', href: '/lexicon/H5921' },
          { form: 'פְּנֵי', sound: 'pe-nee', gloss: 'face: before', href: '/lexicon/H6440' },
        ],
      },
      {
        title: 'See the phrase in context',
        body: 'The full clause is וַיָּמָת הָרָן עַל־פְּנֵי תֶּרַח אָבִיו. Notice how the phrase links Haran\'s death to his father\'s presence.',
        lines: [
          { form: 'וַיָּמָת', sound: 'va-ya-mat', gloss: 'and he died', href: '/lexicon/H4191' },
          { form: 'הָרָן', sound: 'ha-ran', gloss: 'Haran', href: '/lexicon/H2039' },
          { form: 'עַל־פְּנֵי', sound: 'al-pe-nee', gloss: 'before', note: 'literally \'upon the face of\'' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the phrase עַל־פְּנֵי mean in this verse?', answer: 'It means \'before\' or \'in the presence of\'.' },
      { prompt: 'Which word in the phrase means \'face\'?', answer: 'פְּנֵי is the construct form of the word for \'face\'.' },
    ],
  },
  {
    slug: 'babel-11-30',
    title: 'Sarai was barren',
    aim: 'Learn the word אֵין and how it expresses absence.',
    practices: ['Read the clause וַתְּהִי שָׂרַי עֲקָרָה אֵין וָלָד.', 'Note the position of אֵין before the noun it negates.'],
    passage: { reference: 'Genesis 11:30–31', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'The particle אֵין', body: 'אֵין is a negative particle that means \'there is not\' or \'without\'. It often stands before a noun to indicate the absence of that thing. Here it precedes וָלָד \'child\', giving the sense \'she had no child\'.' },
    ],
    steps: [
      {
        title: 'Read the clause',
        body: 'The clause is וַתְּהִי שָׂרַי עֲקָרָה אֵין וָלָד. The word אֵין introduces the lack of a child.',
        lines: [
          { form: 'וַתְּהִי', sound: 'vat-hee', gloss: 'and she was', href: '/lexicon/H1961' },
          { form: 'שָׂרַי', sound: 'sa-rai', gloss: 'Sarai', href: '/lexicon/H8297' },
          { form: 'עֲקָרָה', sound: 'a-qa-ra', gloss: 'barren', href: '/lexicon/H6135' },
        ],
      },
      {
        title: 'Understand the negation',
        body: 'The phrase אֵין וָלָד means \'no child\' or \'without child\'. It follows the description of Sarai as barren.',
        lines: [
          { form: 'אֵין', sound: 'en', gloss: 'there is not', href: '/lexicon/H369' },
          { form: 'וָלָד', sound: 'va-lad', gloss: 'child', href: '/lexicon/H2056' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אֵין mean in this verse?', answer: 'It means \'there is not\' or \'without\'.' },
      { prompt: 'What is the effect of אֵין before וָלָד?', answer: 'It negates the noun, giving the sense \'no child\'.' },
    ],
  },
  {
    slug: 'babel-11-32',
    title: 'The days of Terah',
    aim: 'Learn the construct form יְמֵי and how it expresses a total number of days or years.',
    practices: ['Read the phrase יְמֵי תֶרַח and note the ending of the first word.', 'Compare the singular שָׁנָה with the plural שָׁנִים in the verse.'],
    passage: { reference: 'Genesis 11:32', href: '/word/read?book=Genesis&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'Construct form יְמֵי', body: 'יְמֵי is the construct plural of יוֹם \'day\'. It is used here in the phrase יְמֵי תֶרַח \'the days of Terah\', which introduces the length of his life. The same construct form often appears in genealogies to sum up a person\'s lifespan.' },
    ],
    steps: [
      {
        title: 'Read the opening phrase',
        body: 'The verse begins וַיִּהְיוּ יְמֵי תֶרַח. The word יְמֵי is in construct with the name that follows.',
        lines: [
          { form: 'וַיִּהְיוּ', sound: 'va-yih-yoo', gloss: 'and they were', href: '/lexicon/H1961' },
          { form: 'יְמֵי', sound: 'ye-mey', gloss: 'days of', href: '/lexicon/H3117' },
          { form: 'תֶרַח', sound: 'te-rakh', gloss: 'Terah', href: '/lexicon/H8646' },
        ],
      },
      {
        title: 'See the number of years',
        body: 'The count is given as חָמֵשׁ שָׁנִים וּמָאתַיִם שָׁנָה. Note the singular שָׁנָה after the hundreds.',
        lines: [
          { form: 'חָמֵשׁ', sound: 'kha-mesh', gloss: 'five', href: '/lexicon/H2568' },
          { form: 'שָׁנִים', sound: 'sha-neem', gloss: 'years', href: '/lexicon/H8141' },
          { form: 'וּמָאתַיִם', sound: 'u-ma-ta-yim', gloss: 'and two hundred', href: '/lexicon/H3967' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the construct form of יוֹם seen in this verse?', answer: 'The construct plural is יְמֵי.' },
      { prompt: 'How is the number of years expressed in the verse?', answer: 'It is given as חָמֵשׁ שָׁנִים וּמָאתַיִם שָׁנָה, using both plural and singular forms of שָׁנָה.' },
    ],
  },
]
