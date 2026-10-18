import type { CourseLesson } from './types'

const genesis1 = '/word/read?book=Genesis&chapter=1&translation=ESV'
const jonah1 = '/word/read?book=Jonah&chapter=1&translation=ESV'

function withoutForm(): CourseLesson {
  return {
    slug: 'without-form',
    title: 'Without form and void',
    aim: 'Hear Genesis 1:2, and hear a feminine verb agree with the earth.',
    practices: ['הָיְתָה with הָאָרֶץ', 'תֹהוּ וָבֹהוּ, without form and void'],
    passage: { reference: 'Genesis 1:2', href: genesis1 },
    status: 'ready',
    notes: [
      {
        title: 'She was',
        body: 'אֶרֶץ is feminine. The verb that goes with it takes a feminine ending. הָיְתָה is was, said of the earth.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line from the right. The English is The earth was without form and void.',
        lines: [
          { form: 'וְהָאָרֶץ הָיְתָה תֹהוּ וָבֹהוּ', sound: 've-ha-a-rets ha-ye-ta to-hu va-vo-hu', gloss: 'The earth was without form and void' },
        ],
      },
      {
        title: 'The words',
        body: 'Darkness, the deep, and the Spirit are the rest of the verse. רוּחַ is Spirit here. The same word is wind in Jonah.',
        lines: [
          { form: 'תֹהוּ', sound: 'to-hu', gloss: 'without form', href: '/lexicon/H8414' },
          { form: 'וָבֹהוּ', sound: 'va-vo-hu', gloss: 'and void' },
          { form: 'וְחֹשֶׁךְ', sound: 've-kho-shekh', gloss: 'and darkness', href: '/lexicon/H2822' },
          { form: 'פְּנֵי תְהוֹם', sound: 'pe-ney te-hom', gloss: 'the face of the deep', note: 'פְּנֵי is face, bound to the deep.' },
          { form: 'וְרוּחַ אֱלֹהִים', sound: 've-ru-akh e-lo-heem', gloss: 'And the Spirit of God', note: 'The same word רוּחַ is wind in Jonah.', href: '/lexicon/H7307' },
          { form: 'מְרַחֶפֶת', sound: 'me-ra-khe-fet', gloss: 'was hovering' },
        ],
      },
      {
        title: 'הָיְתָה agrees with the earth',
        body: 'הָיְתָה means was, or she was. The ending matches הָאָרֶץ, which is feminine. A masculine noun such as יוֹם would not take this ending. The headword in the lexicon is הָיָה.',
        lines: [
          { form: 'וְהָאָרֶץ', sound: 've-ha-a-rets', gloss: 'And the earth', note: 'Feminine.', href: '/lexicon/H776' },
          { form: 'הָיְתָה', sound: 'ha-ye-ta', gloss: 'was', note: 'Feminine. She was.', href: '/lexicon/H1961' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line once more. Earth, then was, then without form and void.',
        lines: [
          { form: 'וְהָאָרֶץ הָיְתָה תֹהוּ וָבֹהוּ', sound: 've-ha-a-rets ha-ye-ta to-hu va-vo-hu', gloss: 'The earth was without form and void' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the verb הָיְתָה, and not a masculine form?', answer: 'הָאָרֶץ is feminine. הָיְתָה agrees with it: was.' },
      { prompt: 'What is the English of תֹהוּ וָבֹהוּ?', answer: 'Without form and void.' },
      { prompt: 'What does רוּחַ mean in this verse?', answer: 'Spirit. The Spirit of God was hovering over the face of the waters.' },
    ],
  }
}

function letThereBeLight(): CourseLesson {
  return {
    slug: 'let-there-be-light',
    title: 'Let there be light',
    aim: 'Hear the story-vav in two verbs, and read Genesis 1:3 aloud.',
    practices: ['The story-vav on וַיֹּאמֶר and וַיְהִי', 'יְהִי, let there be'],
    passage: { reference: 'Genesis 1:3', href: genesis1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The vav at the front of the first word has a short a, and the next letter has a dagesh.',
        lines: [
          { form: 'וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר', sound: 'va-yo-mer e-lo-heem ye-hi or', gloss: 'And God said, Let there be light' },
        ],
      },
      {
        title: 'The words',
        body: 'The last word is the light. The word before it is let there be. Then the story says that there was light.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', href: '/lexicon/H559' },
          { form: 'אֱלֹהִים', sound: 'e-lo-heem', gloss: 'God', href: '/lexicon/H430' },
          { form: 'יְהִי', sound: 'ye-hi', gloss: 'let there be', href: '/lexicon/H1961' },
          { form: 'אוֹר', sound: 'or', gloss: 'light', href: '/lexicon/H216' },
          { form: 'וַיְהִי אוֹר', sound: 'va-ye-hi or', gloss: 'and there was light' },
        ],
      },
      {
        title: 'The story-vav',
        body: 'וַיֹּאמֶר and וַיְהִי both begin with vav plus a short a, and the next letter has a dagesh. In a story that pair means and he did the act: and he said, and there was. It is a different word from the ordinary and, which is וְ, ve.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', note: 'Vav with a short a, and a dagesh in the yod.' },
          { form: 'וַיְהִי', sound: 'va-ye-hi', gloss: 'and there was', note: 'The same story-vav, on the verb to be.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line once more, from the speaking to the light.',
        lines: [
          { form: 'וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר', sound: 'va-yo-mer e-lo-heem ye-hi or', gloss: 'And God said, Let there be light' },
        ],
      },
    ],
    checks: [
      { prompt: 'What sound does the vav have in וַיֹּאמֶר?', answer: 'A short a. va-yo-mer, and he said.' },
      { prompt: 'What mark follows that vav?', answer: 'A dagesh in the next letter. The same pattern is on וַיְהִי, and there was.' },
      { prompt: 'What does יְהִי mean?', answer: 'Let there be.' },
    ],
  }
}

function itWasGood(): CourseLesson {
  return {
    slug: 'it-was-good',
    title: 'And it was good',
    aim: 'Read Genesis 1:4 and hold כִּי טוֹב as that it was good.',
    practices: ['כִּי טוֹב, that it was good', 'בֵּין, between, where the English says from'],
    passage: { reference: 'Genesis 1:4', href: genesis1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The last two words are the verdict on the light.',
        lines: [
          { form: 'וַיַּרְא אֱלֹהִים אֶת הָאוֹר כִּי טוֹב', sound: 'va-yar e-lo-heem et ha-or ki tov', gloss: 'And God saw that the light was good' },
        ],
      },
      {
        title: 'The words',
        body: 'God saw the light. Then he separated the light from the darkness. בֵּין means between. The English of that clause is from.',
        lines: [
          { form: 'וַיַּרְא', sound: 'va-yar', gloss: 'and he saw', href: '/lexicon/H7200' },
          { form: 'הָאוֹר', sound: 'ha-or', gloss: 'the light', href: '/lexicon/H216' },
          { form: 'כִּי', sound: 'ki', gloss: 'that' },
          { form: 'טוֹב', sound: 'tov', gloss: 'good', href: '/lexicon/H2896' },
          { form: 'בֵּין הָאוֹר וּבֵין הַחֹשֶׁךְ', sound: 'ben ha-or u-ven ha-kho-shekh', gloss: 'the light from the darkness', note: 'Word for word: between the light and between the darkness.' },
        ],
      },
      {
        title: 'כִּי טוֹב',
        body: 'In this line כִּי means that, and טוֹב means good. The reader English is that the light was good. You will meet כִּי טוֹב again each time God looks at what he has made.',
        lines: [
          { form: 'כִּי טוֹב', sound: 'ki tov', gloss: 'that it was good', href: '/lexicon/H2896' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line once more, and land on the two short words.',
        lines: [
          { form: 'וַיַּרְא אֱלֹהִים אֶת הָאוֹר כִּי טוֹב', sound: 'va-yar e-lo-heem et ha-or ki tov', gloss: 'And God saw that the light was good' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does כִּי mean in כִּי טוֹב?', answer: 'That. The line is that it was good.' },
      { prompt: 'What does טוֹב mean here?', answer: 'Good.' },
      { prompt: 'What is the reader English of בֵּין הָאוֹר וּבֵין הַחֹשֶׁךְ?', answer: 'The light from the darkness. The Hebrew says between, and between.' },
    ],
  }
}

function dayAndNight(): CourseLesson {
  return {
    slug: 'day-and-night',
    title: 'The first day',
    aim: 'Hear God name the light Day, and the darkness Night.',
    practices: ['לָאוֹר יוֹם, he called the light Day', 'יוֹם אֶחָד, the first day'],
    passage: { reference: 'Genesis 1:5', href: genesis1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the naming line. The English is God called the light Day, and the darkness he called Night.',
        lines: [
          { form: 'וַיִּקְרָא אֱלֹהִים לָאוֹר יוֹם', sound: 'va-yik-ra e-lo-heem la-or yom', gloss: 'God called the light Day' },
        ],
      },
      {
        title: 'The words',
        body: 'The lamed marks the thing being named. Evening and morning close the day. You already know the story-vav on וַיְהִי.',
        lines: [
          { form: 'וַיִּקְרָא', sound: 'va-yik-ra', gloss: 'and he called', href: '/lexicon/H7121' },
          { form: 'לָאוֹר', sound: 'la-or', gloss: 'the light', note: 'Lamed: he called the light Day.' },
          { form: 'יוֹם', sound: 'yom', gloss: 'Day', href: '/lexicon/H3117' },
          { form: 'וְלַחֹשֶׁךְ', sound: 've-la-kho-shekh', gloss: 'and the darkness', href: '/lexicon/H2822' },
          { form: 'לָיְלָה', sound: 'la-ye-la', gloss: 'Night' },
          { form: 'עֶרֶב', sound: 'e-rev', gloss: 'evening' },
          { form: 'בֹקֶר', sound: 'bo-ker', gloss: 'morning' },
        ],
      },
      {
        title: 'יוֹם אֶחָד is the first day',
        body: 'אֶחָד means one. The Hebrew says day one. The reader English of this line is the first day. Later days use second, third, and the rest. The first day is counted with one.',
        lines: [
          { form: 'יוֹם אֶחָד', sound: 'yom e-khad', gloss: 'the first day', note: 'Word for word: day one.', href: '/lexicon/H259' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the naming line, then the close of the day: and there was evening and there was morning, the first day.',
        lines: [
          { form: 'וַיִּקְרָא אֱלֹהִים לָאוֹר יוֹם', sound: 'va-yik-ra e-lo-heem la-or yom', gloss: 'God called the light Day' },
          { form: 'וַיְהִי עֶרֶב וַיְהִי בֹקֶר יוֹם אֶחָד', sound: 'va-ye-hi e-rev va-ye-hi bo-ker yom e-khad', gloss: 'And there was evening and there was morning, the first day' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the lamed on לָאוֹר mark?', answer: 'The thing being named. He called the light Day.' },
      { prompt: 'What does אֶחָד mean, and what is the reader English of יוֹם אֶחָד?', answer: 'One. The reader English is the first day.' },
      { prompt: 'What two words close every day in this chapter?', answer: 'עֶרֶב and בֹקֶר. Evening and morning.' },
    ],
  }
}

function anExpanse(): CourseLesson {
  return {
    slug: 'an-expanse',
    title: 'Let there be an expanse',
    aim: 'Meet רָקִיעַ, and the line and it was so.',
    practices: ['רָקִיעַ, an expanse', 'וַיְהִי כֵן, and it was so'],
    passage: { reference: 'Genesis 1:6–8', href: genesis1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the command. The English is Let there be an expanse in the midst of the waters.',
        lines: [
          { form: 'יְהִי רָקִיעַ בְּתוֹךְ הַמָּיִם', sound: 'ye-hi ra-ki-a be-tokh ha-ma-yim', gloss: 'Let there be an expanse in the midst of the waters' },
        ],
      },
      {
        title: 'The words',
        body: 'God makes the expanse and separates the waters under it from the waters above it. He calls the expanse Heaven. The second day closes as the first day did.',
        lines: [
          { form: 'רָקִיעַ', sound: 'ra-ki-a', gloss: 'an expanse', href: '/lexicon/H7549' },
          { form: 'בְּתוֹךְ', sound: 'be-tokh', gloss: 'in the midst of' },
          { form: 'וַיַּעַשׂ', sound: 'va-ya-as', gloss: 'and he made', note: 'Verse 7. And God made the expanse.', href: '/lexicon/H6213' },
          { form: 'וַיִּקְרָא אֱלֹהִים לָרָקִיעַ שָׁמָיִם', sound: 'va-yik-ra e-lo-heem la-ra-ki-a sha-ma-yim', gloss: 'And God called the expanse Heaven' },
          { form: 'שֵׁנִי', sound: 'she-ni', gloss: 'the second day', note: 'יוֹם שֵׁנִי, the second day.' },
        ],
      },
      {
        title: 'וַיְהִי כֵן',
        body: 'כֵן in this chapter means so. וַיְהִי כֵן is and it was so. You will hear it whenever the command has taken effect. A lexicon may also list a sense right. The reader English here is so.',
        lines: [
          { form: 'וַיְהִי כֵן', sound: 'va-ye-hi ken', gloss: 'And it was so', href: '/lexicon/H3651' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the command, then and it was so.',
        lines: [
          { form: 'יְהִי רָקִיעַ בְּתוֹךְ הַמָּיִם', sound: 'ye-hi ra-ki-a be-tokh ha-ma-yim', gloss: 'Let there be an expanse in the midst of the waters' },
          { form: 'וַיְהִי כֵן', sound: 'va-ye-hi ken', gloss: 'And it was so' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the reader English of רָקִיעַ?', answer: 'An expanse.' },
      { prompt: 'What does וַיְהִי כֵן mean in this chapter?', answer: 'And it was so.' },
      { prompt: 'What name does God give the expanse?', answer: 'שָׁמָיִם, Heaven.' },
    ],
  }
}

function dryLand(): CourseLesson {
  return {
    slug: 'dry-land',
    title: 'Let the dry land appear',
    aim: 'Hear the waters gathered, and the dry land named Earth.',
    practices: ['יִקָּווּ, be gathered together', 'הַיַּבָּשָׁה, the dry land'],
    passage: { reference: 'Genesis 1:9–10', href: genesis1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the command. The English is Let the waters under the heavens be gathered together into one place.',
        lines: [
          { form: 'יִקָּווּ הַמַּיִם', sound: 'yik-ka-vu ha-ma-yim', gloss: 'Let the waters be gathered together' },
        ],
      },
      {
        title: 'The words',
        body: 'The dry land appears. God calls it Earth, and the gathered waters he calls Seas. Then, again, he sees that it was good.',
        lines: [
          { form: 'הַיַּבָּשָׁה', sound: 'ha-ya-ba-sha', gloss: 'the dry land', href: '/lexicon/H3004' },
          { form: 'מָקוֹם אֶחָד', sound: 'ma-kom e-khad', gloss: 'one place' },
          { form: 'לַיַּבָּשָׁה אֶרֶץ', sound: 'la-ya-ba-sha e-rets', gloss: 'the dry land Earth' },
          { form: 'יַמִּים', sound: 'ya-mim', gloss: 'Seas', href: '/lexicon/H3220' },
          { form: 'כִּי טוֹב', sound: 'ki tov', gloss: 'that it was good' },
        ],
      },
      {
        title: 'Be gathered',
        body: 'יִקָּווּ means be gathered together. The waters are not told to go and gather in their own name. The form itself is be gathered. The dry land is what then appears.',
        lines: [
          { form: 'יִקָּווּ', sound: 'yik-ka-vu', gloss: 'be gathered together' },
          { form: 'וְתֵרָאֶה', sound: 've-te-ra-e', gloss: 'and let appear', note: 'וְתֵרָאֶה הַיַּבָּשָׁה, and let the dry land appear.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the command once more.',
        lines: [
          { form: 'יִקָּווּ הַמַּיִם', sound: 'yik-ka-vu ha-ma-yim', gloss: 'Let the waters be gathered together' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does יִקָּווּ mean?', answer: 'Be gathered together. Let the waters be gathered together.' },
      { prompt: 'What does God call the dry land?', answer: 'אֶרֶץ, Earth.' },
      { prompt: 'What does he call the gathered waters?', answer: 'יַמִּים, Seas.' },
    ],
  }
}

function accordingToItsKind(): CourseLesson {
  return {
    slug: 'according-to-its-kind',
    title: 'According to its kind',
    aim: 'Hear the earth told to sprout, and the ending that means its.',
    practices: ['תַּדְשֵׁא הָאָרֶץ, Let the earth sprout', 'לְמִינוֹ, according to its kind'],
    passage: { reference: 'Genesis 1:11–13', href: genesis1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the command. The English is Let the earth sprout vegetation.',
        lines: [
          { form: 'תַּדְשֵׁא הָאָרֶץ דֶּשֶׁא', sound: 'tad-she ha-a-rets de-she', gloss: 'Let the earth sprout vegetation' },
        ],
      },
      {
        title: 'The words',
        body: 'Plants, seed, and fruit trees. Verse 12 says the earth brought forth, and God saw that it was good. Verse 13 is the third day.',
        lines: [
          { form: 'דֶּשֶׁא', sound: 'de-she', gloss: 'vegetation' },
          { form: 'עֵשֶׂב', sound: 'e-sev', gloss: 'plants' },
          { form: 'זֶרַע', sound: 'ze-ra', gloss: 'seed' },
          { form: 'עֵץ פְּרִי', sound: 'ets pe-ri', gloss: 'fruit trees', note: 'A tree of fruit. The English is fruit trees.' },
          { form: 'וַתּוֹצֵא', sound: 'va-to-tse', gloss: 'brought forth', note: 'Verse 12. The earth brought forth. The verb is feminine, with הָאָרֶץ.' },
          { form: 'שְׁלִישִׁי', sound: 'she-li-shi', gloss: 'the third day' },
        ],
      },
      {
        title: 'לְמִינוֹ',
        body: 'לְמִינוֹ means according to its kind. The וֹ at the end is its. Verse 12 uses a longer ending, לְמִינֵהוּ, and the English there is according to their kinds. Both endings point back to the plant or the tree.',
        lines: [
          { form: 'לְמִינוֹ', sound: 'le-mi-no', gloss: 'according to its kind', note: 'וֹ is its.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the command once more.',
        lines: [
          { form: 'תַּדְשֵׁא הָאָרֶץ דֶּשֶׁא', sound: 'tad-she ha-a-rets de-she', gloss: 'Let the earth sprout vegetation' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does תַּדְשֵׁא הָאָרֶץ דֶּשֶׁא mean?', answer: 'Let the earth sprout vegetation.' },
      { prompt: 'What does the וֹ on לְמִינוֹ mean?', answer: 'Its. According to its kind.' },
      { prompt: 'Which day closes this scene?', answer: 'The third day. יוֹם שְׁלִישִׁי.' },
    ],
  }
}

function signsAndSeasons(): CourseLesson {
  return {
    slug: 'signs-and-seasons',
    title: 'For signs and for seasons',
    aim: 'Hear lights set in the expanse, and one infinitive: to give light.',
    practices: ['מְאֹרֹת, lights', 'לְהָאִיר, to give light'],
    passage: { reference: 'Genesis 1:14–15', href: genesis1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the command. The English is Let there be lights in the expanse of the heavens.',
        lines: [
          { form: 'יְהִי מְאֹרֹת בִּרְקִיעַ הַשָּׁמַיִם', sound: 'ye-hi me-o-rot bi-r-ki-a ha-sha-ma-yim', gloss: 'Let there be lights in the expanse of the heavens' },
        ],
      },
      {
        title: 'The words',
        body: 'The lights separate day from night. They are for signs, for seasons, and for days and years. Verse 15 says they give light upon the earth, and it was so.',
        lines: [
          { form: 'מְאֹרֹת', sound: 'me-o-rot', gloss: 'lights' },
          { form: 'לְהַבְדִּיל', sound: 'le-hav-dil', gloss: 'to separate' },
          { form: 'לְאֹתֹת', sound: 'le-o-tot', gloss: 'for signs' },
          { form: 'וּלְמוֹעֲדִים', sound: 'u-le-mo-a-dim', gloss: 'and for seasons' },
          { form: 'וּלְיָמִים וְשָׁנִים', sound: 'u-le-ya-mim ve-sha-nim', gloss: 'and for days and years' },
        ],
      },
      {
        title: 'לְהָאִיר',
        body: 'לְהָאִיר means to give light. The lamed and the form that follows are to do something. You saw the same shape in לְהַבְדִּיל, to separate. Verse 15 puts it on the earth: to give light upon the earth.',
        lines: [
          { form: 'לְהָאִיר', sound: 'le-ha-ir', gloss: 'to give light', href: '/lexicon/H215' },
          { form: 'עַל הָאָרֶץ', sound: 'al ha-a-rets', gloss: 'upon the earth' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the command once more.',
        lines: [
          { form: 'יְהִי מְאֹרֹת בִּרְקִיעַ הַשָּׁמַיִם', sound: 'ye-hi me-o-rot bi-r-ki-a ha-sha-ma-yim', gloss: 'Let there be lights in the expanse of the heavens' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are מְאֹרֹת in this verse?', answer: 'Lights, in the expanse of the heavens.' },
      { prompt: 'What does לְהָאִיר mean?', answer: 'To give light.' },
      { prompt: 'What three things are the lights for, besides separating day and night?', answer: 'Signs, seasons, and days and years.' },
    ],
  }
}

function greaterAndLesser(): CourseLesson {
  return {
    slug: 'greater-and-lesser',
    title: 'The greater light and the lesser',
    aim: 'Read the two lights, and the stars with them.',
    practices: ['הַמָּאוֹר הַגָּדֹל, the greater light', 'הַמָּאוֹר הַקָּטֹן, the lesser light'],
    passage: { reference: 'Genesis 1:16–19', href: genesis1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is And God made the two great lights.',
        lines: [
          { form: 'וַיַּעַשׂ אֱלֹהִים אֶת שְׁנֵי הַמְּאֹרֹת הַגְּדֹלִים', sound: 'va-ya-as e-lo-heem et shney ha-me-o-rot ha-ge-do-lim', gloss: 'And God made the two great lights' },
        ],
      },
      {
        title: 'The words',
        body: 'The great light rules the day. The small light rules the night. The stars are with them. Verse 17 says God set them in the expanse. Verse 19 is the fourth day.',
        lines: [
          { form: 'שְׁנֵי', sound: 'shney', gloss: 'the two of', note: 'שְׁנֵי, two, bound to the lights.' },
          { form: 'הַמָּאוֹר הַגָּדֹל', sound: 'ha-ma-or ha-ga-dol', gloss: 'the greater light', note: 'The word is great. In the pair, the English is greater.' },
          { form: 'הַמָּאוֹר הַקָּטֹן', sound: 'ha-ma-or ha-ka-ton', gloss: 'the lesser light', note: 'The word is small. The English of the pair is lesser.' },
          { form: 'הַכּוֹכָבִים', sound: 'ha-ko-kha-vim', gloss: 'the stars', href: '/lexicon/H3556' },
          { form: 'וַיִּתֵּן אֹתָם', sound: 'va-yit-ten o-tam', gloss: 'And he set them', note: 'Verse 17. אֹתָם is them.' },
          { form: 'רְבִיעִי', sound: 're-vi-i', gloss: 'the fourth day' },
        ],
      },
      {
        title: 'Greater and lesser',
        body: 'הַגָּדֹל is great, and הַקָּטֹן is small. Set side by side, the reader English is the greater light and the lesser light. The greater one is for the rule of the day. The lesser one is for the rule of the night.',
        lines: [
          { form: 'הַגָּדֹל', sound: 'ha-ga-dol', gloss: 'the greater', href: '/lexicon/H1419' },
          { form: 'הַקָּטֹן', sound: 'ha-ka-ton', gloss: 'the lesser' },
          { form: 'וְלִמְשֹׁל בַּיּוֹם', sound: 've-lim-shol ba-yom', gloss: 'to rule over the day', note: 'Verse 18.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line of the two great lights once more.',
        lines: [
          { form: 'וַיַּעַשׂ אֱלֹהִים אֶת שְׁנֵי הַמְּאֹרֹת הַגְּדֹלִים', sound: 'va-ya-as e-lo-heem et shney ha-me-o-rot ha-ge-do-lim', gloss: 'And God made the two great lights' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the reader English of הַמָּאוֹר הַגָּדֹל?', answer: 'The greater light. The Hebrew word is great.' },
      { prompt: 'What is the reader English of הַמָּאוֹר הַקָּטֹן?', answer: 'The lesser light. The Hebrew word is small.' },
      { prompt: 'Where does God set them?', answer: 'In the expanse of the heavens, to give light on the earth. Verse 17.' },
    ],
  }
}

function livingCreatures(): CourseLesson {
  return {
    slug: 'living-creatures',
    title: 'Every living creature',
    aim: 'Hear the waters swarm, and say כָּל as kol.',
    practices: ['נֶפֶשׁ חַיָּה, living creatures', 'כָּל, every, said kol'],
    passage: { reference: 'Genesis 1:20–21', href: genesis1 },
    status: 'ready',
    notes: [
      {
        title: 'Say kol',
        body: 'Most qamats vowels in this course are a. כָּל is the common exception. The syllable is closed and unstressed, so the vowel is a short o. Say kol, every.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the command. The English is Let the waters swarm with swarms of living creatures.',
        lines: [
          { form: 'יִשְׁרְצוּ הַמַּיִם שֶׁרֶץ נֶפֶשׁ חַיָּה', sound: 'yish-re-tsu ha-ma-yim she-rets ne-fesh kha-ya', gloss: 'Let the waters swarm with swarms of living creatures' },
        ],
      },
      {
        title: 'The words',
        body: 'Birds fly above the earth. Verse 21 says God created the great sea creatures, and every living creature that moves in the waters, and every winged bird. Then, again, it was good.',
        lines: [
          { form: 'נֶפֶשׁ חַיָּה', sound: 'ne-fesh kha-ya', gloss: 'living creatures', href: '/lexicon/H5315' },
          { form: 'וְעוֹף', sound: 've-of', gloss: 'and birds', href: '/lexicon/H5775' },
          { form: 'יְעוֹפֵף', sound: 'ye-o-fef', gloss: 'let fly' },
          { form: 'הַתַּנִּינִם הַגְּדֹלִים', sound: 'ha-ta-ni-nim ha-ge-do-lim', gloss: 'the great sea creatures', note: 'Verse 21. The reader English is great sea creatures.' },
          { form: 'עוֹף כָּנָף', sound: 'of ka-naf', gloss: 'winged bird', note: 'Every winged bird. כָּנָף is wing.' },
        ],
      },
      {
        title: 'כָּל is kol',
        body: 'כָּל means all, or every. Say kol, with a short o, even though the sign is qamats. In verse 21, כָּל נֶפֶשׁ הַחַיָּה is every living creature. You will meet כָּל constantly. Keep the o.',
        lines: [
          { form: 'כָּל', sound: 'kol', gloss: 'every', note: 'Short o. Not kal.', href: '/lexicon/H3605' },
          { form: 'כָּל נֶפֶשׁ הַחַיָּה', sound: 'kol ne-fesh ha-kha-ya', gloss: 'every living creature' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the swarming line once more.',
        lines: [
          { form: 'יִשְׁרְצוּ הַמַּיִם שֶׁרֶץ נֶפֶשׁ חַיָּה', sound: 'yish-re-tsu ha-ma-yim she-rets ne-fesh kha-ya', gloss: 'Let the waters swarm with swarms of living creatures' },
        ],
      },
    ],
    checks: [
      { prompt: 'How do you say כָּל, and what does it mean?', answer: 'Kol. Every, or all.' },
      { prompt: 'What is נֶפֶשׁ חַיָּה in this scene?', answer: 'Living creatures.' },
      { prompt: 'What is the reader English of הַתַּנִּינִם הַגְּדֹלִים?', answer: 'The great sea creatures.' },
    ],
  }
}

function beFruitful(): CourseLesson {
  return {
    slug: 'be-fruitful',
    title: 'Be fruitful and multiply',
    aim: 'Hear three commands said to many: be fruitful, multiply, fill.',
    practices: ['פְּרוּ, Be fruitful', 'The וּ ending of a command to a group'],
    passage: { reference: 'Genesis 1:22–23', href: genesis1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the blessing. The English is Be fruitful and multiply and fill the waters in the seas.',
        lines: [
          { form: 'פְּרוּ וּרְבוּ וּמִלְאוּ אֶת הַמַּיִם', sound: 'pe-ru u-re-vu u-mil-u et ha-ma-yim', gloss: 'Be fruitful and multiply and fill the waters' },
        ],
      },
      {
        title: 'The words',
        body: 'God blessed them, saying this. The birds multiply on the earth. Verse 23 is the fifth day.',
        lines: [
          { form: 'וַיְבָרֶךְ', sound: 'va-ye-va-rekh', gloss: 'and he blessed', href: '/lexicon/H1288' },
          { form: 'לֵאמֹר', sound: 'le-mor', gloss: 'saying' },
          { form: 'פְּרוּ', sound: 'pe-ru', gloss: 'Be fruitful', href: '/lexicon/H6509' },
          { form: 'וּרְבוּ', sound: 'u-re-vu', gloss: 'and multiply' },
          { form: 'וּמִלְאוּ', sound: 'u-mil-u', gloss: 'and fill' },
          { form: 'יִרֶב', sound: 'yi-rev', gloss: 'let multiply', note: 'And let birds multiply on the earth.' },
          { form: 'חֲמִישִׁי', sound: 'kha-mi-shi', gloss: 'the fifth day' },
        ],
      },
      {
        title: 'A command to many',
        body: 'פְּרוּ, וּרְבוּ, and וּמִלְאוּ are commands said to a group. The וּ ending is the group. One person would not be addressed with this ending. Be fruitful. Multiply. Fill.',
        lines: [
          { form: 'פְּרוּ', sound: 'pe-ru', gloss: 'Be fruitful', note: 'A command to many.' },
          { form: 'וּרְבוּ', sound: 'u-re-vu', gloss: 'and multiply' },
          { form: 'וּמִלְאוּ', sound: 'u-mil-u', gloss: 'and fill' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the three commands once more.',
        lines: [
          { form: 'פְּרוּ וּרְבוּ וּמִלְאוּ', sound: 'pe-ru u-re-vu u-mil-u', gloss: 'Be fruitful and multiply and fill' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does פְּרוּ mean?', answer: 'Be fruitful. A command.' },
      { prompt: 'Who is addressed by the וּ ending?', answer: 'A group. Be fruitful, multiply, and fill, said to many.' },
      { prompt: 'Which day is this?', answer: 'The fifth day.' },
    ],
  }
}

function beastsOfTheEarth(): CourseLesson {
  return {
    slug: 'beasts-of-the-earth',
    title: 'Beasts of the earth',
    aim: 'Read livestock, creeping things, and beasts of the earth.',
    practices: ['בְּהֵמָה, livestock', 'וְחַיְתוֹ אֶרֶץ, beasts of the earth'],
    passage: { reference: 'Genesis 1:24–25', href: genesis1 },
    status: 'ready',
    notes: [
      {
        title: 'Beast of the earth',
        body: 'וְחַיְתוֹ אֶרֶץ is beasts of the earth. The holem-vav on חַיְתוֹ is an old ending of the bound form, the beast of. It does not mean his beast.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the command. The English is Let the earth bring forth living creatures according to their kinds.',
        lines: [
          { form: 'תּוֹצֵא הָאָרֶץ נֶפֶשׁ חַיָּה', sound: 'to-tse ha-a-rets ne-fesh kha-ya', gloss: 'Let the earth bring forth living creatures' },
        ],
      },
      {
        title: 'The words',
        body: 'Livestock, creeping things, and beasts of the earth. Verse 25 says God made them, and saw that it was good. הָאֲדָמָה is the ground, the same core as אָדָם.',
        lines: [
          { form: 'בְּהֵמָה', sound: 'be-he-ma', gloss: 'livestock', href: '/lexicon/H929' },
          { form: 'וָרֶמֶשׂ', sound: 'va-re-mes', gloss: 'and creeping things' },
          { form: 'וְחַיְתוֹ אֶרֶץ', sound: 've-khay-to e-rets', gloss: 'and beasts of the earth' },
          { form: 'הָאֲדָמָה', sound: 'ha-a-da-ma', gloss: 'the ground', note: 'Verse 25. Creeping things of the ground.', href: '/lexicon/H127' },
          { form: 'כִּי טוֹב', sound: 'ki tov', gloss: 'that it was good' },
        ],
      },
      {
        title: 'Beasts of the earth',
        body: 'Read וְחַיְתוֹ אֶרֶץ as one phrase: beasts of the earth. Verse 25 says the same idea in the ordinary bound form, חַיַּת הָאָרֶץ, the beasts of the earth. Both are the reader English beasts of the earth.',
        lines: [
          { form: 'וְחַיְתוֹ אֶרֶץ', sound: 've-khay-to e-rets', gloss: 'beasts of the earth', note: 'Bound form. Beast of the earth.' },
          { form: 'חַיַּת הָאָרֶץ', sound: 'kha-yat ha-a-rets', gloss: 'the beasts of the earth' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the command once more.',
        lines: [
          { form: 'תּוֹצֵא הָאָרֶץ נֶפֶשׁ חַיָּה', sound: 'to-tse ha-a-rets ne-fesh kha-ya', gloss: 'Let the earth bring forth living creatures' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the reader English of וְחַיְתוֹ אֶרֶץ?', answer: 'Beasts of the earth. The ending is the bound form, beast of, not his.' },
      { prompt: 'What is בְּהֵמָה here?', answer: 'Livestock.' },
      { prompt: 'What noun shares its core with הָאֲדָמָה?', answer: 'אָדָם, man. הָאֲדָמָה is the ground.' },
    ],
  }
}

function inOurImage(): CourseLesson {
  return {
    slug: 'in-our-image',
    title: 'In our image',
    aim: 'Hear let us make man, and the ending that means our.',
    practices: ['נַעֲשֶׂה אָדָם, Let us make man', 'בְּצַלְמֵנוּ, in our image'],
    passage: { reference: 'Genesis 1:26–27', href: genesis1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is Let us make man in our image, after our likeness.',
        lines: [
          { form: 'נַעֲשֶׂה אָדָם בְּצַלְמֵנוּ כִּדְמוּתֵנוּ', sound: 'na-a-se a-dam be-tsal-me-nu kid-mu-te-nu', gloss: 'Let us make man in our image, after our likeness' },
        ],
      },
      {
        title: 'The words',
        body: 'Verse 27 says God created man in his image, male and female. The story-vav וַיִּבְרָא is and he created, the same verb as בָּרָא in verse 1.',
        lines: [
          { form: 'נַעֲשֶׂה', sound: 'na-a-se', gloss: 'Let us make', href: '/lexicon/H6213' },
          { form: 'אָדָם', sound: 'a-dam', gloss: 'man', href: '/lexicon/H120' },
          { form: 'בְּצַלְמֵנוּ', sound: 'be-tsal-me-nu', gloss: 'in our image', href: '/lexicon/H6754' },
          { form: 'כִּדְמוּתֵנוּ', sound: 'kid-mu-te-nu', gloss: 'after our likeness' },
          { form: 'זָכָר וּנְקֵבָה', sound: 'za-khar u-ne-ke-va', gloss: 'male and female' },
          { form: 'וַיִּבְרָא', sound: 'va-yiv-ra', gloss: 'and he created', note: 'Verse 27. The story-vav on בָּרָא.', href: '/lexicon/H1254' },
        ],
      },
      {
        title: 'נוּ means our',
        body: 'בְּצַלְמֵנוּ is in our image. The נוּ at the end is our. The same ending is on כִּדְמוּתֵנוּ, after our likeness. In verse 27 the ending changes to וֹ, his: בְּצַלְמוֹ, in his image. God created man in his own image.',
        lines: [
          { form: 'בְּצַלְמֵנוּ', sound: 'be-tsal-me-nu', gloss: 'in our image', note: 'נוּ is our.' },
          { form: 'בְּצַלְמוֹ', sound: 'be-tsal-mo', gloss: 'in his image', note: 'Verse 27. וֹ is his.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line once more.',
        lines: [
          { form: 'נַעֲשֶׂה אָדָם בְּצַלְמֵנוּ כִּדְמוּתֵנוּ', sound: 'na-a-se a-dam be-tsal-me-nu kid-mu-te-nu', gloss: 'Let us make man in our image, after our likeness' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does נַעֲשֶׂה אָדָם mean?', answer: 'Let us make man.' },
      { prompt: 'What does נוּ mean on בְּצַלְמֵנוּ?', answer: 'Our. In our image.' },
      { prompt: 'What is the reader English of זָכָר וּנְקֵבָה?', answer: 'Male and female.' },
    ],
  }
}

function fillTheEarth(): CourseLesson {
  return {
    slug: 'fill-the-earth',
    title: 'Fill the earth and subdue it',
    aim: 'Hear the blessing to the man and the woman, and a command with it on the end.',
    practices: ['פְּרוּ וּרְבוּ וּמִלְאוּ, Be fruitful and multiply and fill', 'וְכִבְשֻׁהָ, and subdue it'],
    passage: { reference: 'Genesis 1:28', href: genesis1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the blessing you already know, now said to the man and the woman, and aimed at the earth.',
        lines: [
          { form: 'פְּרוּ וּרְבוּ וּמִלְאוּ אֶת הָאָרֶץ', sound: 'pe-ru u-re-vu u-mil-u et ha-a-rets', gloss: 'Be fruitful and multiply and fill the earth' },
        ],
      },
      {
        title: 'The words',
        body: 'God blessed them and said this. Then, have dominion over the fish, the birds, and every living thing that creeps on the earth.',
        lines: [
          { form: 'וַיְבָרֶךְ', sound: 'va-ye-va-rekh', gloss: 'and he blessed' },
          { form: 'פְּרוּ', sound: 'pe-ru', gloss: 'Be fruitful' },
          { form: 'וְכִבְשֻׁהָ', sound: 've-khiv-shu-ha', gloss: 'and subdue it' },
          { form: 'וּרְדוּ', sound: 'ur-du', gloss: 'and have dominion', note: 'The reader English is and have dominion.' },
          { form: 'בִּדְגַת הַיָּם', sound: 'bid-gat ha-yam', gloss: 'over the fish of the sea' },
        ],
      },
      {
        title: 'Subdue it',
        body: 'וְכִבְשֻׁהָ means and subdue it. The הָ at the end is it, the earth just named. The command still has the group ending you learned, and then the object is fastened on. Fill the earth, and subdue it.',
        lines: [
          { form: 'וְכִבְשֻׁהָ', sound: 've-khiv-shu-ha', gloss: 'and subdue it', note: 'הָ is it, the earth.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the blessing once more, through subdue it.',
        lines: [
          { form: 'פְּרוּ וּרְבוּ וּמִלְאוּ אֶת הָאָרֶץ וְכִבְשֻׁהָ', sound: 'pe-ru u-re-vu u-mil-u et ha-a-rets ve-khiv-shu-ha', gloss: 'Be fruitful and multiply and fill the earth and subdue it' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וְכִבְשֻׁהָ mean?', answer: 'And subdue it. The הָ is it, the earth.' },
      { prompt: 'Whom is God blessing in this verse?', answer: 'Them. The man and the woman he has just created.' },
      { prompt: 'What ending shows that the command is said to many?', answer: 'The וּ ending, as in פְּרוּ, וּרְבוּ, and וּמִלְאוּ.' },
    ],
  }
}

function forFood(): CourseLesson {
  return {
    slug: 'for-food',
    title: 'I have given them for food',
    aim: 'Hear behold, I have given, and the phrase for food.',
    practices: ['נָתַתִּי, I have given', 'לְאָכְלָה, for food'],
    passage: { reference: 'Genesis 1:29–30', href: genesis1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the gift. The English is Behold, I have given you every plant yielding seed.',
        lines: [
          { form: 'הִנֵּה נָתַתִּי', sound: 'hin-ne na-ta-ti', gloss: 'Behold, I have given' },
        ],
      },
      {
        title: 'The words',
        body: 'Every plant and every tree is for food. Verse 30 gives the green plants to the beasts, the birds, and the creeping things. Then, and it was so.',
        lines: [
          { form: 'הִנֵּה', sound: 'hin-ne', gloss: 'Behold', href: '/lexicon/H2009' },
          { form: 'נָתַתִּי', sound: 'na-ta-ti', gloss: 'I have given', href: '/lexicon/H5414' },
          { form: 'עֵשֶׂב', sound: 'e-sev', gloss: 'plant' },
          { form: 'לְאָכְלָה', sound: 'le-okh-la', gloss: 'for food' },
          { form: 'יֶרֶק עֵשֶׂב', sound: 'ye-rek e-sev', gloss: 'green plant', note: 'Verse 30. Every green plant for food.' },
          { form: 'וַיְהִי כֵן', sound: 'va-ye-hi ken', gloss: 'And it was so' },
        ],
      },
      {
        title: 'I have given',
        body: 'נָתַתִּי means I have given. The תִּי ending is I. הִנֵּה is Behold: look at what is being given. לְאָכְלָה is for food. The plants and the fruit of the trees are given for food.',
        lines: [
          { form: 'נָתַתִּי', sound: 'na-ta-ti', gloss: 'I have given', note: 'תִּי is I.' },
          { form: 'לְאָכְלָה', sound: 'le-okh-la', gloss: 'for food' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say Behold, I have given, once more.',
        lines: [
          { form: 'הִנֵּה נָתַתִּי', sound: 'hin-ne na-ta-ti', gloss: 'Behold, I have given' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does נָתַתִּי mean?', answer: 'I have given. The תִּי ending is I.' },
      { prompt: 'What does לְאָכְלָה mean?', answer: 'For food.' },
      { prompt: 'What does הִנֵּה mean at the start of the gift?', answer: 'Behold.' },
    ],
  }
}

function veryGood(): CourseLesson {
  return {
    slug: 'very-good',
    title: 'And behold, it was very good',
    aim: 'Close Genesis 1 with טוֹב מְאֹד, very good, and the sixth day.',
    practices: ['טוֹב מְאֹד, very good', 'יוֹם הַשִּׁשִּׁי, the sixth day'],
    passage: { reference: 'Genesis 1:31', href: genesis1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the verdict on the whole work. The English is and behold, it was very good.',
        lines: [
          { form: 'וְהִנֵּה טוֹב מְאֹד', sound: 've-hin-ne tov me-od', gloss: 'and behold, it was very good' },
        ],
      },
      {
        title: 'The words',
        body: 'God saw everything that he had made. כָּל is kol, every, as you learned. The day closes: evening, morning, the sixth day.',
        lines: [
          { form: 'וַיַּרְא', sound: 'va-yar', gloss: 'and he saw', href: '/lexicon/H7200' },
          { form: 'כָּל', sound: 'kol', gloss: 'everything', note: 'Say kol.', href: '/lexicon/H3605' },
          { form: 'עָשָׂה', sound: 'a-sa', gloss: 'he had made', href: '/lexicon/H6213' },
          { form: 'טוֹב', sound: 'tov', gloss: 'good', href: '/lexicon/H2896' },
          { form: 'מְאֹד', sound: 'me-od', gloss: 'very' },
          { form: 'הַשִּׁשִּׁי', sound: 'ha-shi-shi', gloss: 'the sixth' },
        ],
      },
      {
        title: 'Very good',
        body: 'טוֹב alone has been that it was good. מְאֹד raises it. טוֹב מְאֹד is very good. This is the only time in the chapter the verdict is very good. It looks at everything he had made, and then the sixth day ends.',
        lines: [
          { form: 'טוֹב מְאֹד', sound: 'tov me-od', gloss: 'very good', href: '/lexicon/H3966' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the verdict, then the close of the sixth day.',
        lines: [
          { form: 'וְהִנֵּה טוֹב מְאֹד', sound: 've-hin-ne tov me-od', gloss: 'and behold, it was very good' },
          { form: 'וַיְהִי עֶרֶב וַיְהִי בֹקֶר יוֹם הַשִּׁשִּׁי', sound: 'va-ye-hi e-rev va-ye-hi bo-ker yom ha-shi-shi', gloss: 'And there was evening and there was morning, the sixth day' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does טוֹב מְאֹד mean?', answer: 'Very good.' },
      { prompt: 'What did God see before that verdict?', answer: 'Everything that he had made. כָּל אֲשֶׁר עָשָׂה. Say kol.' },
      { prompt: 'Which day is יוֹם הַשִּׁשִּׁי?', answer: 'The sixth day.' },
    ],
  }
}

function wordOfTheLord(): CourseLesson {
  return {
    slug: 'the-word-of-the-lord',
    title: 'The word of the LORD',
    aim: 'Read the opening of Jonah and hear two commands, arise and go.',
    practices: ['דְּבַר יְהוָה, the word of the LORD', 'קוּם לֵךְ, Arise, go'],
    passage: { reference: 'Jonah 1:1–2', href: jonah1 },
    status: 'ready',
    notes: [
      {
        title: 'Say a-do-nai',
        body: 'יְהוָה is the name. In class you say a-do-nai. The English is the LORD. Genesis 1 used אֱלֹהִים. Jonah begins with the name.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the two commands. The English is Arise, go to Nineveh.',
        lines: [
          { form: 'קוּם לֵךְ אֶל נִינְוֵה', sound: 'kum lekh el ni-ne-ve', gloss: 'Arise, go to Nineveh' },
        ],
      },
      {
        title: 'The words',
        body: 'The word of the LORD came to Jonah the son of Amittai. Nineveh is the great city. Their evil has come up before him.',
        lines: [
          { form: 'וַיְהִי דְּבַר יְהוָה', sound: 'va-ye-hi de-var a-do-nai', gloss: 'Now the word of the LORD came', href: '/lexicon/H3068' },
          { form: 'דְּבַר', sound: 'de-var', gloss: 'the word of', href: '/lexicon/H1697' },
          { form: 'יוֹנָה בֶן אֲמִתַּי', sound: 'yo-na ben a-mi-tai', gloss: 'Jonah the son of Amittai', href: '/lexicon/H3124' },
          { form: 'הָעִיר הַגְּדוֹלָה', sound: 'ha-ir ha-ge-do-la', gloss: 'the great city', href: '/lexicon/H5892' },
          { form: 'עָלְתָה רָעָתָם', sound: 'a-le-ta ra-a-tam', gloss: 'their evil has come up' },
        ],
      },
      {
        title: 'Arise, go, and call out',
        body: 'קוּם and לֵךְ are commands. Arise. Go. לֵךְ ends in final kaf, so the sound is kh: lekh. וּקְרָא is a third command: and call out against it.',
        lines: [
          { form: 'קוּם', sound: 'kum', gloss: 'Arise', href: '/lexicon/H6965' },
          { form: 'לֵךְ', sound: 'lekh', gloss: 'go', note: 'Final kaf is kh.' },
          { form: 'וּקְרָא', sound: 'u-kra', gloss: 'and call out', href: '/lexicon/H7121' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the two commands once more, then the city.',
        lines: [
          { form: 'קוּם לֵךְ אֶל נִינְוֵה', sound: 'kum lekh el ni-ne-ve', gloss: 'Arise, go to Nineveh' },
        ],
      },
    ],
    checks: [
      { prompt: 'How do you say יְהוָה here, and what is the English?', answer: 'a-do-nai. The English is the LORD.' },
      { prompt: 'What does לֵךְ mean, and how does the final letter sound?', answer: 'Go. Final kaf is kh: lekh.' },
      { prompt: 'What is הָעִיר הַגְּדוֹלָה?', answer: 'The great city. Nineveh.' },
    ],
  }
}

function fledToTarshish(): CourseLesson {
  return {
    slug: 'fled-to-tarshish',
    title: 'Jonah rose to flee',
    aim: 'Hear Jonah flee, and see a place-name pointed toward its destination.',
    practices: ['לִבְרֹחַ, to flee', 'תַּרְשִׁישָׁה, to Tarshish'],
    passage: { reference: 'Jonah 1:3', href: jonah1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is But Jonah rose to flee to Tarshish.',
        lines: [
          { form: 'וַיָּקָם יוֹנָה לִבְרֹחַ תַּרְשִׁישָׁה', sound: 'va-ya-kom yo-na liv-ro-akh tar-shi-sha', gloss: 'Jonah rose to flee to Tarshish' },
        ],
      },
      {
        title: 'The words',
        body: 'He goes from the presence of the LORD. He goes down to Joppa and finds a ship. He pays the fare and goes with them.',
        lines: [
          { form: 'וַיָּקָם', sound: 'va-ya-kom', gloss: 'and he rose', href: '/lexicon/H6965' },
          { form: 'לִבְרֹחַ', sound: 'liv-ro-akh', gloss: 'to flee' },
          { form: 'מִלִּפְנֵי יְהוָה', sound: 'mi-lif-ney a-do-nai', gloss: 'from the presence of the LORD', href: '/lexicon/H3068' },
          { form: 'יָפוֹ', sound: 'ya-fo', gloss: 'Joppa' },
          { form: 'אָנִיָּה', sound: 'o-ni-ya', gloss: 'a ship', href: '/lexicon/H591' },
          { form: 'שְׂכָרָהּ', sound: 'se-kha-rah', gloss: 'the fare', note: 'He paid the fare. Sin, so s, not sh.' },
        ],
      },
      {
        title: 'The ending that means toward',
        body: 'תַרְשִׁישׁ is the name. The he at the end of תַּרְשִׁישָׁה means toward. The name becomes the destination: to Tarshish. The verse uses that ending twice, once when he rises to flee and again when he goes down into the ship.',
        lines: [
          { form: 'תַּרְשִׁישָׁה', sound: 'tar-shi-sha', gloss: 'to Tarshish', note: 'The final he means toward. The verse uses this ending again when he goes down into the ship.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line once more, and hear the destination in the last word.',
        lines: [
          { form: 'וַיָּקָם יוֹנָה לִבְרֹחַ תַּרְשִׁישָׁה', sound: 'va-ya-kom yo-na liv-ro-akh tar-shi-sha', gloss: 'Jonah rose to flee to Tarshish' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final he on תַּרְשִׁישָׁה add?', answer: 'Toward. To Tarshish, the place he is going.' },
      { prompt: 'What does לִבְרֹחַ mean?', answer: 'To flee.' },
      { prompt: 'From whose presence does he flee?', answer: 'From the presence of the LORD. מִלִּפְנֵי יְהוָה. Say a-do-nai.' },
    ],
  }
}

function aGreatWind(): CourseLesson {
  return {
    slug: 'a-great-wind',
    title: 'A great wind',
    aim: 'Hear the storm, and tell this רוּחַ as wind.',
    practices: ['רוּחַ גְּדוֹלָה, a great wind', 'וַיֵּרָדַם, was fast asleep'],
    passage: { reference: 'Jonah 1:4–5', href: jonah1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the line. The English is But the LORD hurled a great wind upon the sea.',
        lines: [
          { form: 'וַיהוָה הֵטִיל רוּחַ גְּדוֹלָה', sound: 'va-do-nai he-til ru-akh ge-do-la', gloss: 'the LORD hurled a great wind' },
        ],
      },
      {
        title: 'The words',
        body: 'There was a mighty tempest on the sea. The mariners were afraid. Jonah had gone down into the ship and was fast asleep.',
        lines: [
          { form: 'הֵטִיל', sound: 'he-til', gloss: 'hurled' },
          { form: 'רוּחַ גְּדוֹלָה', sound: 'ru-akh ge-do-la', gloss: 'a great wind', href: '/lexicon/H7307' },
          { form: 'סַעַר גָּדוֹל', sound: 'sa-ar ga-dol', gloss: 'a mighty tempest' },
          { form: 'וַיִּירְאוּ', sound: 'va-yi-re-u', gloss: 'were afraid', note: 'Verse 5. The mariners were afraid.', href: '/lexicon/H3372' },
          { form: 'וַיִּשְׁכַּב וַיֵּרָדַם', sound: 'va-yish-kav va-ye-ra-dam', gloss: 'had lain down and was fast asleep' },
        ],
      },
      {
        title: 'רוּחַ is wind here',
        body: 'In Genesis 1:2, רוּחַ was the Spirit of God hovering over the waters. Here the same word is a wind, and the LORD hurls it on the sea. The reader English of this verse is wind. The storm decides the sense.',
        lines: [
          { form: 'רוּחַ', sound: 'ru-akh', gloss: 'wind', note: 'The same word as Spirit in Genesis 1:2.', href: '/lexicon/H7307' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line of the great wind once more.',
        lines: [
          { form: 'וַיהוָה הֵטִיל רוּחַ גְּדוֹלָה', sound: 'va-do-nai he-til ru-akh ge-do-la', gloss: 'the LORD hurled a great wind' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does רוּחַ mean in Jonah 1:4?', answer: 'Wind. A great wind.' },
      { prompt: 'What did רוּחַ mean in Genesis 1:2?', answer: 'Spirit. The Spirit of God.' },
      { prompt: 'What was Jonah doing in the ship?', answer: 'He had lain down and was fast asleep. וַיִּשְׁכַּב וַיֵּרָדַם.' },
    ],
  }
}

function ariseAndCall(): CourseLesson {
  return {
    slug: 'arise-and-call',
    title: 'Arise, call out to your god',
    aim: 'Hear the captain, and hear לֹא deny a verb.',
    practices: ['קוּם קְרָא, Arise, call out', 'וְלֹא נֹאבֵד, that we may not perish'],
    passage: { reference: 'Jonah 1:6', href: jonah1 },
    status: 'ready',
    notes: [
      {
        title: 'The line we are learning',
        body: 'Learn the command and the fear of perishing. קוּם is the same command as verse 2. Now it is said to Jonah in the ship.',
      },
    ],
    steps: [
      {
        title: 'Hear it',
        body: 'Say the command. The English is Arise, call out to your god.',
        lines: [
          { form: 'קוּם קְרָא אֶל אֱלֹהֶיךָ', sound: 'kum ke-ra el e-lo-he-kha', gloss: 'Arise, call out to your god' },
        ],
      },
      {
        title: 'The words',
        body: 'The captain comes to him. Perhaps God will give a thought. The last clause is that we may not perish.',
        lines: [
          { form: 'רַב הַחֹבֵל', sound: 'rav ha-kho-vel', gloss: 'the captain' },
          { form: 'אוּלַי', sound: 'u-lai', gloss: 'Perhaps' },
          { form: 'יִתְעַשֵּׁת', sound: 'yit-a-shet', gloss: 'will give a thought', note: 'The reader English is will give a thought.' },
          { form: 'הָאֱלֹהִים', sound: 'ha-e-lo-him', gloss: 'God' },
          { form: 'וְלֹא נֹאבֵד', sound: 've-lo no-ved', gloss: 'that we may not perish' },
        ],
      },
      {
        title: 'לֹא denies the verb',
        body: 'לֹא with a verb denies it. נֹאבֵד is we perish. וְלֹא נֹאבֵד is and we will not perish. The reader English joins it to the hope before it: that we may not perish. Later a prayer will use a different word for do not. This one denies a fact they fear.',
        lines: [
          { form: 'וְלֹא', sound: 've-lo', gloss: 'and not', href: '/lexicon/H3808' },
          { form: 'נֹאבֵד', sound: 'no-ved', gloss: 'we perish' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the command once more.',
        lines: [
          { form: 'קוּם קְרָא אֶל אֱלֹהֶיךָ', sound: 'kum ke-ra el e-lo-he-kha', gloss: 'Arise, call out to your god' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does קוּם קְרָא mean?', answer: 'Arise, call out.' },
      { prompt: 'What does לֹא do to נֹאבֵד?', answer: 'It denies it. We will not perish. The reader English is that we may not perish.' },
      { prompt: 'Who comes and says this?', answer: 'The captain. רַב הַחֹבֵל.' },
    ],
  }
}

function castLots(): CourseLesson {
  return {
    slug: 'cast-lots',
    title: 'Let us cast lots',
    aim: 'Hear the sailors resolve, and then the lot fall on Jonah.',
    practices: ['וְנַפִּילָה, and let us cast', 'וַיִּפֹּל הַגּוֹרָל, and the lot fell'],
    passage: { reference: 'Jonah 1:7', href: jonah1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the plan. The English is Come, let us cast lots.',
        lines: [
          { form: 'לְכוּ וְנַפִּילָה גוֹרָלוֹת', sound: 'le-khoo ve-na-pee-la go-ra-lot', gloss: 'Come, let us cast lots' },
        ],
      },
      {
        title: 'The words',
        body: 'They want to know on whose account this evil has come. They cast lots. The lot falls on Jonah.',
        lines: [
          { form: 'לְכוּ', sound: 'le-khoo', gloss: 'Come', note: 'Kaf with no dagesh is kh. Shureq is oo.' },
          { form: 'וְנַפִּילָה', sound: 've-na-pee-la', gloss: 'and let us cast' },
          { form: 'גוֹרָלוֹת', sound: 'go-ra-lot', gloss: 'lots', href: '/lexicon/H1486' },
          { form: 'וַיַּפִּלוּ', sound: 'va-ya-pi-lu', gloss: 'and they cast', note: 'The story form: and they cast.' },
          { form: 'וַיִּפֹּל הַגּוֹרָל עַל יוֹנָה', sound: 'va-yi-pol ha-go-ral al yo-na', gloss: 'and the lot fell on Jonah' },
        ],
      },
      {
        title: 'Let us',
        body: 'וְנַפִּילָה means and let us cast. The nun and the final he are the resolve: let us. It is said before the act. The next verb, וַיַּפִּלוּ, is the story: and they cast. A resolve, then the deed.',
        lines: [
          { form: 'וְנַפִּילָה', sound: 've-na-pee-la', gloss: 'and let us cast', note: 'Let us. A resolve.' },
          { form: 'וַיַּפִּלוּ', sound: 'va-ya-pi-lu', gloss: 'and they cast', note: 'The story-vav. They did it.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the resolve once more.',
        lines: [
          { form: 'לְכוּ וְנַפִּילָה גוֹרָלוֹת', sound: 'le-khoo ve-na-pee-la go-ra-lot', gloss: 'Come, let us cast lots' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וְנַפִּילָה mean?', answer: 'And let us cast. A resolve.' },
      { prompt: 'What is the story form and they cast?', answer: 'וַיַּפִּלוּ.' },
      { prompt: 'On whom did the lot fall?', answer: 'On Jonah. עַל יוֹנָה.' },
    ],
  }
}

function iAmAHebrew(): CourseLesson {
  return {
    slug: 'i-am-a-hebrew',
    title: 'I am a Hebrew',
    aim: 'Hear Jonah name himself, and hear I fear as a describing word.',
    practices: ['עִבְרִי אָנֹכִי, I am a Hebrew', 'אֲנִי יָרֵא, I fear'],
    passage: { reference: 'Jonah 1:9', href: jonah1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the answer. The English is I am a Hebrew. The Hebrew order is a Hebrew am I.',
        lines: [
          { form: 'עִבְרִי אָנֹכִי', sound: 'iv-ri a-no-khi', gloss: 'I am a Hebrew' },
        ],
      },
      {
        title: 'The words',
        body: 'He fears the LORD, the God of heaven, who made the sea and the dry land. You met the dry land in Genesis 1.',
        lines: [
          { form: 'אָנֹכִי', sound: 'a-no-khi', gloss: 'I' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
          { form: 'אֲנִי יָרֵא', sound: 'a-ni ya-re', gloss: 'I fear' },
          { form: 'אֱלֹהֵי הַשָּׁמַיִם', sound: 'e-lo-hey ha-sha-ma-yim', gloss: 'the God of heaven', href: '/lexicon/H8064' },
          { form: 'הַיָּם', sound: 'ha-yam', gloss: 'the sea', href: '/lexicon/H3220' },
          { form: 'הַיַּבָּשָׁה', sound: 'ha-ya-ba-sha', gloss: 'the dry land', href: '/lexicon/H3004' },
        ],
      },
      {
        title: 'Two words for I',
        body: 'אָנֹכִי and אֲנִי both mean I. He uses both in this verse. יָרֵא means I fear. It describes him. It is not the story-vav you have been reading, and he did. The reader English is I fear the LORD.',
        lines: [
          { form: 'אָנֹכִי', sound: 'a-no-khi', gloss: 'I' },
          { form: 'אֲנִי', sound: 'a-ni', gloss: 'I' },
          { form: 'יָרֵא', sound: 'ya-re', gloss: 'I fear', note: 'A describing word.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the short confession once more.',
        lines: [
          { form: 'עִבְרִי אָנֹכִי', sound: 'iv-ri a-no-khi', gloss: 'I am a Hebrew' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the Hebrew word order of I am a Hebrew?', answer: 'A Hebrew am I. עִבְרִי אָנֹכִי.' },
      { prompt: 'Which two words in this verse mean I?', answer: 'אָנֹכִי and אֲנִי.' },
      { prompt: 'What kind of word is יָרֵא here?', answer: 'A describing word: I fear. The reader English is I fear the LORD.' },
    ],
  }
}

function theSeaGrew(): CourseLesson {
  return {
    slug: 'the-sea-grew',
    title: 'The sea grew more tempestuous',
    aim: 'Hear the sea quiet down, and the pair that means it grew more tempestuous.',
    practices: ['וְיִשְׁתֹּק הַיָּם, that the sea may quiet down', 'הוֹלֵךְ וְסֹעֵר, grew more and more tempestuous'],
    passage: { reference: 'Jonah 1:11', href: jonah1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the wish. The English is that the sea may quiet down for us.',
        lines: [
          { form: 'וְיִשְׁתֹּק הַיָּם מֵעָלֵינוּ', sound: 've-yish-tok ha-yam me-a-le-nu', gloss: 'that the sea may quiet down for us' },
        ],
      },
      {
        title: 'The words',
        body: 'They ask what they should do. The reason follows: the sea grew more and more tempestuous.',
        lines: [
          { form: 'וְיִשְׁתֹּק', sound: 've-yish-tok', gloss: 'that it may quiet down' },
          { form: 'הַיָּם', sound: 'ha-yam', gloss: 'the sea' },
          { form: 'מֵעָלֵינוּ', sound: 'me-a-le-nu', gloss: 'for us', note: 'From upon us. The English is for us.' },
          { form: 'הוֹלֵךְ', sound: 'ho-lekh', gloss: 'grew', note: 'Walking, going on.' },
          { form: 'וְסֹעֵר', sound: 've-so-er', gloss: 'and more tempestuous' },
        ],
      },
      {
        title: 'Going and storming',
        body: 'הוֹלֵךְ וְסֹעֵר is two describing words: going, and storming. Together the reader English is grew more and more tempestuous. The sea is not done. It keeps rising against them. You will meet the same pair again when they try to row back.',
        lines: [
          { form: 'הוֹלֵךְ וְסֹעֵר', sound: 'ho-lekh ve-so-er', gloss: 'grew more and more tempestuous' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the wish for a quiet sea once more.',
        lines: [
          { form: 'וְיִשְׁתֹּק הַיָּם מֵעָלֵינוּ', sound: 've-yish-tok ha-yam me-a-le-nu', gloss: 'that the sea may quiet down for us' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וְיִשְׁתֹּק הַיָּם mean?', answer: 'That the sea may quiet down.' },
      { prompt: 'What is the reader English of הוֹלֵךְ וְסֹעֵר?', answer: 'Grew more and more tempestuous.' },
      { prompt: 'What does מֵעָלֵינוּ mean in the English of this line?', answer: 'For us. Word for word, from upon us.' },
    ],
  }
}

function hurlMe(): CourseLesson {
  return {
    slug: 'hurl-me',
    title: 'Pick me up and hurl me',
    aim: 'Hear the ending that means me, and because of me.',
    practices: ['שָׂאוּנִי, Pick me up', 'בְשֶׁלִּי, because of me'],
    passage: { reference: 'Jonah 1:12', href: jonah1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the answer he gives them. The English is Pick me up and hurl me into the sea.',
        lines: [
          { form: 'שָׂאוּנִי וַהֲטִילֻנִי אֶל הַיָּם', sound: 'se-u-ni va-ha-ti-lu-ni el ha-yam', gloss: 'Pick me up and hurl me into the sea' },
        ],
      },
      {
        title: 'The words',
        body: 'Then the sea will quiet down for them. He knows why the tempest has come.',
        lines: [
          { form: 'שָׂאוּנִי', sound: 'se-u-ni', gloss: 'Pick me up', note: 'Sin, so s. The ending is me.', href: '/lexicon/H5375' },
          { form: 'וַהֲטִילֻנִי', sound: 'va-ha-ti-lu-ni', gloss: 'and hurl me' },
          { form: 'וְיִשְׁתֹּק הַיָּם', sound: 've-yish-tok ha-yam', gloss: 'then the sea will quiet down' },
          { form: 'יוֹדֵעַ אָנִי', sound: 'yo-de-a a-ni', gloss: 'I know' },
          { form: 'בְשֶׁלִּי', sound: 've-she-li', gloss: 'because of me' },
        ],
      },
      {
        title: 'The ending נִי is me',
        body: 'שָׂאוּנִי is pick me up. וַהֲטִילֻנִי is and hurl me. The נִי fastened on the end is me. בְשֶׁלִּי is because of me. The reader English of the whole reason is for I know it is because of me that this great tempest has come upon you.',
        lines: [
          { form: 'שָׂאוּנִי', sound: 'se-u-ni', gloss: 'Pick me up', note: 'נִי is me.' },
          { form: 'בְשֶׁלִּי', sound: 've-she-li', gloss: 'because of me' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the command he gives them once more.',
        lines: [
          { form: 'שָׂאוּנִי וַהֲטִילֻנִי אֶל הַיָּם', sound: 'se-u-ni va-ha-ti-lu-ni el ha-yam', gloss: 'Pick me up and hurl me into the sea' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending נִי mean on שָׂאוּנִי?', answer: 'Me. Pick me up.' },
      { prompt: 'What does בְשֶׁלִּי mean?', answer: 'Because of me.' },
      { prompt: 'What does he say the sea will do after they hurl him?', answer: 'It will quiet down. וְיִשְׁתֹּק הַיָּם.' },
    ],
  }
}

function theyCouldNot(): CourseLesson {
  return {
    slug: 'they-could-not',
    title: 'They could not',
    aim: 'Hear the men row, and hear לֹא deny what they could do.',
    practices: ['וַיַּחְתְּרוּ, they rowed hard', 'וְלֹא יָכֹלוּ, but they could not'],
    passage: { reference: 'Jonah 1:13', href: jonah1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the effort. The English is Nevertheless, the men rowed hard to get back to dry land.',
        lines: [
          { form: 'וַיַּחְתְּרוּ הָאֲנָשִׁים לְהָשִׁיב אֶל הַיַּבָּשָׁה', sound: 'va-yakh-te-ru ha-a-na-shim le-ha-shiv el ha-ya-ba-sha', gloss: 'the men rowed hard to get back to dry land' },
        ],
      },
      {
        title: 'The words',
        body: 'Dry land is the word from Genesis 1. The sea is still growing more tempestuous against them.',
        lines: [
          { form: 'וַיַּחְתְּרוּ', sound: 'va-yakh-te-ru', gloss: 'and they rowed hard' },
          { form: 'לְהָשִׁיב', sound: 'le-ha-shiv', gloss: 'to get back', note: 'To return.' },
          { form: 'הַיַּבָּשָׁה', sound: 'ha-ya-ba-sha', gloss: 'dry land', href: '/lexicon/H3004' },
          { form: 'וְלֹא יָכֹלוּ', sound: 've-lo ya-khe-lu', gloss: 'but they could not' },
          { form: 'הוֹלֵךְ וְסֹעֵר', sound: 'ho-lekh ve-so-er', gloss: 'grew more and more tempestuous' },
        ],
      },
      {
        title: 'לֹא denies a fact',
        body: 'You met לֹא when the captain spoke of perishing. Here it denies what the men attempted. יָכֹלוּ is they were able. וְלֹא יָכֹלוּ is but they could not. The rowing happened. The return did not.',
        lines: [
          { form: 'וְלֹא יָכֹלוּ', sound: 've-lo ya-khe-lu', gloss: 'but they could not', href: '/lexicon/H3808' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the rowing line once more.',
        lines: [
          { form: 'וַיַּחְתְּרוּ הָאֲנָשִׁים', sound: 'va-yakh-te-ru ha-a-na-shim', gloss: 'the men rowed hard' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does וַיַּחְתְּרוּ mean?', answer: 'They rowed hard.' },
      { prompt: 'What does וְלֹא יָכֹלוּ mean?', answer: 'But they could not. לֹא denies the fact.' },
      { prompt: 'Where were they trying to get back to?', answer: 'To dry land. אֶל הַיַּבָּשָׁה.' },
    ],
  }
}

function letUsNotPerish(): CourseLesson {
  return {
    slug: 'let-us-not-perish',
    title: 'Let us not perish',
    aim: 'Hear אַל in a prayer, where לֹא had denied a fact.',
    practices: ['אַל נָא נֹאבְדָה, let us not perish', 'דָּם נָקִיא, innocent blood'],
    passage: { reference: 'Jonah 1:14', href: jonah1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the prayer. The English is O LORD, let us not perish for the life of this man.',
        lines: [
          { form: 'יְהוָה אַל נָא נֹאבְדָה', sound: 'a-do-nai al na no-ve-da', gloss: 'O LORD, let us not perish' },
        ],
      },
      {
        title: 'The words',
        body: 'They call out to the LORD. They ask that innocent blood not be laid on them. The last line is you have done as it pleased you.',
        lines: [
          { form: 'אַל', sound: 'al', gloss: 'let not', href: '/lexicon/H408' },
          { form: 'נָא', sound: 'na', gloss: 'please' },
          { form: 'נֹאבְדָה', sound: 'no-ve-da', gloss: 'let us perish' },
          { form: 'דָּם נָקִיא', sound: 'dam na-ki', gloss: 'innocent blood' },
          { form: 'כַּאֲשֶׁר חָפַצְתָּ', sound: 'ka-a-sher kha-fats-ta', gloss: 'as it pleased you' },
          { form: 'עָשִׂיתָ', sound: 'a-si-ta', gloss: 'you have done' },
        ],
      },
      {
        title: 'אַל is the not of a plea',
        body: 'לֹא denied a fact: they could not, we will not perish. אַל is said to God as a plea. אַל נָא נֹאבְדָה is let us not perish. נָא is please. The same אַל returns in the next clause: and lay not on us innocent blood.',
        lines: [
          { form: 'אַל נָא נֹאבְדָה', sound: 'al na no-ve-da', gloss: 'let us not perish', note: 'A plea. אַל, please, let us not perish.' },
          { form: 'וְאַל', sound: 've-al', gloss: 'and do not', note: 'And lay not innocent blood on us.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the plea once more.',
        lines: [
          { form: 'אַל נָא נֹאבְדָה', sound: 'al na no-ve-da', gloss: 'let us not perish' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does אַל do in this prayer?', answer: 'It is the not of a plea. Let us not perish.' },
      { prompt: 'How was לֹא different when the men rowed?', answer: 'לֹא denied a fact: they could not. אַל asks God not to let them perish.' },
      { prompt: 'What is דָּם נָקִיא?', answer: 'Innocent blood.' },
    ],
  }
}

function theSeaCeased(): CourseLesson {
  return {
    slug: 'the-sea-ceased',
    title: 'The sea ceased from its raging',
    aim: 'Hear them hurl Jonah, and the ending that means him.',
    practices: ['וַיְטִלֻהוּ, and hurled him', 'וַיַּעֲמֹד הַיָּם, the sea ceased'],
    passage: { reference: 'Jonah 1:15–16', href: jonah1 },
    status: 'ready',
    steps: [
      {
        title: 'Hear it',
        body: 'Say the act. The English is So they picked up Jonah and hurled him into the sea.',
        lines: [
          { form: 'וַיִּשְׂאוּ אֶת יוֹנָה וַיְטִלֻהוּ אֶל הַיָּם', sound: 'va-yis-u et yo-na va-ye-ti-lu-hu el ha-yam', gloss: 'they picked up Jonah and hurled him into the sea' },
        ],
      },
      {
        title: 'The words',
        body: 'The sea ceased from its raging. The men feared the LORD with a great fear, offered a sacrifice, and made vows.',
        lines: [
          { form: 'וַיְטִלֻהוּ', sound: 'va-ye-ti-lu-hu', gloss: 'and hurled him', note: 'הוּ is him.' },
          { form: 'וַיַּעֲמֹד הַיָּם', sound: 'va-ya-a-mod ha-yam', gloss: 'and the sea ceased' },
          { form: 'מִזַּעְפּוֹ', sound: 'mi-za-po', gloss: 'from its raging' },
          { form: 'יִרְאָה גְדוֹלָה', sound: 'yir-a ge-do-la', gloss: 'a great fear', note: 'Verse 16. They feared the LORD exceedingly.' },
          { form: 'וַיִּזְבְּחוּ זֶבַח', sound: 'va-yiz-be-khu ze-vakh', gloss: 'and they offered a sacrifice' },
          { form: 'וַיִּדְּרוּ נְדָרִים', sound: 'va-yid-de-ru ne-da-rim', gloss: 'and made vows' },
        ],
      },
      {
        title: 'הוּ means him',
        body: 'You heard נִי as me, on pick me up. הוּ is him. וַיְטִלֻהוּ is and they hurled him. Then the sea stood still from its raging. The reader English is the sea ceased from its raging. The last line of the chapter is their fear: they feared the LORD exceedingly.',
        lines: [
          { form: 'וַיְטִלֻהוּ', sound: 'va-ye-ti-lu-hu', gloss: 'and hurled him', note: 'הוּ is him.' },
          { form: 'וַיַּעֲמֹד הַיָּם מִזַּעְפּוֹ', sound: 'va-ya-a-mod ha-yam mi-za-po', gloss: 'and the sea ceased from its raging' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the hurling line once more.',
        lines: [
          { form: 'וַיִּשְׂאוּ אֶת יוֹנָה וַיְטִלֻהוּ אֶל הַיָּם', sound: 'va-yis-u et yo-na va-ye-ti-lu-hu el ha-yam', gloss: 'they picked up Jonah and hurled him into the sea' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הוּ mean on וַיְטִלֻהוּ?', answer: 'Him. And they hurled him into the sea.' },
      { prompt: 'What did the sea do?', answer: 'It ceased from its raging. וַיַּעֲמֹד הַיָּם מִזַּעְפּוֹ.' },
      { prompt: 'What did the men do in verse 16?', answer: 'They feared the LORD exceedingly, offered a sacrifice to the LORD, and made vows.' },
    ],
  }
}

export const hebrewReadingLessons: CourseLesson[] = [
  withoutForm(),
  letThereBeLight(),
  itWasGood(),
  dayAndNight(),
  anExpanse(),
  dryLand(),
  accordingToItsKind(),
  signsAndSeasons(),
  greaterAndLesser(),
  livingCreatures(),
  beFruitful(),
  beastsOfTheEarth(),
  inOurImage(),
  fillTheEarth(),
  forFood(),
  veryGood(),
  wordOfTheLord(),
  fledToTarshish(),
  aGreatWind(),
  ariseAndCall(),
  castLots(),
  iAmAHebrew(),
  theSeaGrew(),
  hurlMe(),
  theyCouldNot(),
  letUsNotPerish(),
  theSeaCeased(),
]
