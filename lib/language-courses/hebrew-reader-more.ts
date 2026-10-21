import type { CourseLesson } from './types'

export const hebrewReaderMoreLessons: CourseLesson[] = [
  {
    slug: 'rd2-ps1-1',
    title: 'The tree by the water',
    aim: 'Read Psalm 1:1–3 slowly, word by word, and say plainly what each line means.',
    practices: ['Read verse 1 aloud and point to each word as you say it.', 'Cover the glosses and give the meaning of each word in verse 3 from memory.'],
    passage: { reference: 'Psalms 1:1–3', href: '/word/read?book=Psalms&chapter=1&translation=ESV' },
    status: 'ready',
    stageId: 'reader',
    notes: [
      { title: 'Two ways of reading the law', body: 'Verse 2 turns from what the man avoids to what he loves. The word for his delight is joined to the word for instruction by a preposition, and the same instruction returns with a suffix meaning his. The verb between them pictures quiet, repeated speech, the low sound of someone going over a text. Day and night close the line, so the practice fills the whole day. The contrast with verse 1 is exact: the blessed man does not mutter with mockers, he mutters the instruction of the LORD.' },
    ],
    steps: [
      {
        title: 'The man who does not walk',
        body: 'Verse 1 opens with a word of blessing and then names the first place the blessed man does not go. Read each word on its own before you join them.',
        lines: [
          { form: 'אַשְׁרֵי', sound: 'ash-rey', gloss: 'blessed, happy' },
          { form: 'הָאִישׁ', sound: 'ha-ish', gloss: 'the man', note: 'The short prefix before the noun is the definite article, so the noun is marked as known: the man.', href: '/lexicon/H376' },
          { form: 'אֲשֶׁר לֹא', sound: 'a-sher lo', gloss: 'who does not' },
          { form: 'הָלַךְ', sound: 'ha-lakh', gloss: 'he walked', href: '/lexicon/H1980' },
        ],
      },
      {
        title: 'Standing and sitting',
        body: 'The verse moves from walking to standing to sitting. Each verb is negated, and each is a completed action in form.',
        lines: [
          { form: 'לֹא עָמָד', sound: 'lo a-mad', gloss: 'he did not stand' },
          { form: 'וּבְמוֹשַׁב', sound: 'u-vmo-shav', gloss: 'and in the seat of' },
          { form: 'לֵצִים', sound: 'le-tsim', gloss: 'mockers', href: '/lexicon/H3887' },
          { form: 'לֹא יָשָׁב', sound: 'lo ya-shav', gloss: 'he did not sit' },
        ],
      },
      {
        title: 'The tree and its fruit',
        body: 'Verse 3 compares the blessed man to a planted tree. Read the picture first, then the promise attached to it.',
        lines: [
          { form: 'כְּעֵץ', sound: 'ke-ets', gloss: 'like a tree', note: 'The prefix on this noun means like. The same letter opens the next word, where it means and.' },
          { form: 'שָׁתוּל', sound: 'sha-tul', gloss: 'planted' },
          { form: 'עַל פַּלְגֵי מָיִם', sound: 'al pal-gey ma-yim', gloss: 'by streams of water' },
          { form: 'יַצְלִיחַ', sound: 'yats-li-akh', gloss: 'he prospers', href: '/lexicon/H6743' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 1, what three things does the man not do?', answer: 'He does not walk in the counsel of the wicked, does not stand in the way of sinners, and does not sit in the seat of mockers.' },
      { prompt: 'What is the tree planted beside, and what does it give?', answer: 'It is planted by streams of water, and it gives its fruit in its season.' },
      { prompt: 'When does the man in verse 2 speak the instruction of the LORD?', answer: 'By day and by night.' },
    ],
  },
  {
    slug: 'rd2-ps23-1',
    title: 'The shepherd line and the valley',
    aim: 'Read Psalm 23:1–4 slowly, word by word, and say in plain words what each line means.',
    practices: ['Read verse 1 aloud twice, then say each word\'s gloss without looking.', 'Cover the glosses and read verses 2–3, naming only the verb in each line and who acts.', 'Read verse 4 aloud and point to the word that names the speaker\'s fear and the word that answers it.'],
    passage: { reference: 'Psalms 23:1–4', href: '/word/read?book=Psalms&chapter=23&translation=ESV' },
    status: 'ready',
    stageId: 'reader',
    notes: [
      { title: 'Two nouns and no verb', body: 'In verse 1 the words יְהוָה and רֹעִי stand next to each other with no verb between them. Hebrew often says "A is B" this way, and the reader supplies the word is. The same shape appears in the next pair, לֹא אֶחְסָר, where the negative particle sits directly before an imperfect verb, "I shall not lack." Notice that the whole confession of the psalm rests on this verbless opening: the LORD is his shepherd, and the lack is denied before anything is described. Read the line as one sentence, not three.' },
      { title: 'Why the valley does not frighten', body: 'Verse 4 gives its own reason with כִּי: not the absence of danger but the presence of a person, אַתָּה עִמָּדִי, "you are with me." The pronoun is separate and emphatic, and the preposition carries a suffix, "with me." Only after this does the speaker name שִׁבְטְךָ וּמִשְׁעַנְתֶּךָ, the staff and the support, and say הֵמָּה יְנַחֲמֻנִי, "they comfort me." The comfort follows the presence; it does not replace it.' },
    ],
    steps: [
      {
        title: 'The shepherd line',
        body: 'Verse 1 opens with a noun clause: two nouns stand side by side and no verb is needed. The second noun carries a suffix that makes it personal.',
        lines: [
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
          { form: 'רֹעִי', sound: 'ro-i', gloss: 'my shepherd', note: 'The form is a participle, a noun-like verb form, with a suffix meaning my. So the word is not a statement that he tends but a name for the one who tends.', href: '/lexicon/H7462' },
          { form: 'לֹא אֶחְסָר', sound: 'lo e-khe-sar', gloss: 'I shall not lack' },
        ],
      },
      {
        title: 'Green pastures and still waters',
        body: 'Verse 2 gives two pictures and two verbs. Each verb ends with the same suffix, so each action lands on the speaker.',
        lines: [
          { form: 'בִּנְאוֹת דֶּשֶׁא', sound: 'bin-ot de-she', gloss: 'in pastures of grass' },
          { form: 'יַרְבִּיצֵנִי', sound: 'yar-bi-tse-ni', gloss: 'he makes me lie down' },
          { form: 'עַל מֵי מְנֻחוֹת', sound: 'al mey me-nu-khot', gloss: 'beside waters of rest' },
          { form: 'יְנַהֲלֵנִי', sound: 'ye-na-ha-le-ni', gloss: 'he leads me', href: '/lexicon/H5095' },
        ],
      },
      {
        title: 'He restores and guides',
        body: 'Verse 3 turns from the flock to the inner life, then back to the path. The last phrase gives the reason for all of it.',
        lines: [
          { form: 'נַפְשִׁי', sound: 'naf-shi', gloss: 'my soul' },
          { form: 'יְשׁוֹבֵב', sound: 'ye-sho-vev', gloss: 'he restores', href: '/lexicon/H7725' },
          { form: 'יַנְחֵנִי', sound: 'yan-khe-ni', gloss: 'he leads me', href: '/lexicon/H5148' },
          { form: 'בְמַעְגְּלֵי צֶדֶק', sound: 'be-ma-ge-ley tse-dek', gloss: 'in paths of righteousness' },
        ],
      },
      {
        title: 'Through the valley',
        body: 'Verse 4 changes the sound of the poem. The speaker now walks, and the comfort is a person, not a pasture.',
        lines: [
          { form: 'גַּם כִּי אֵלֵךְ', sound: 'gam ki e-lekh', gloss: 'even when I walk' },
          { form: 'בְּגֵיא צַלְמָוֶת', sound: 'be-gey tsal-ma-vet', gloss: 'through the valley of deep shadow' },
          { form: 'לֹא אִירָא רָע', sound: 'lo i-ra ra', gloss: 'I shall not fear harm' },
          { form: 'כִּי אַתָּה עִמָּדִי', sound: 'ki a-ta i-ma-dee', gloss: 'for you are with me' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 1, which word tells you the shepherd belongs to the speaker?', answer: 'רֹעִי, "my shepherd," which carries the suffix meaning my.' },
      { prompt: 'In verse 4, what reason does the speaker give for not fearing harm?', answer: 'כִּי אַתָּה עִמָּדִי, "for you are with me."' },
      { prompt: 'In verse 3, what is the stated reason for the leading in right paths?', answer: 'לְמַעַן שְׁמוֹ, "for the sake of his name."' },
    ],
  },
  {
    slug: 'rd2-isa6-1',
    title: 'Holy, holy, holy: reading the throne vision',
    aim: 'Read Isaiah 6:1–4 slowly, word by word, and say plainly what the scene shows: the Lord enthroned, the seraphim calling, and the house filling with smoke.',
    practices: ['Read verse 1 aloud twice, then point to each word and give its plain gloss without looking at the notes.', 'Read verse 3 aloud and pause after each of the three holy words before going on.'],
    passage: { reference: 'Isaiah 6:1–4', href: '/word/read?book=Isaiah&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'reader',
    notes: [
      { title: 'Three times holy', body: 'Hebrew can repeat a word for emphasis, and here the adjective קָדוֹשׁ is said three times in a row: קָדוֹשׁ קָדוֹשׁ קָדוֹשׁ. The doubling is not a stutter but the strongest way the language has to set someone apart as holy. Notice also what follows: the whole earth is full of his glory, so the holiness is not confined to the throne room. The song moves from the one who is called holy to the whole earth that is filled with his glory.' },
    ],
    steps: [
      {
        title: 'The king dies, the Lord is seen',
        body: 'The vision is dated by a king\'s death. Then the prophet sees the true throne, high and lifted up.',
        lines: [
          { form: 'בִּשְׁנַת', sound: 'bish-nat', gloss: 'in the year of' },
          { form: 'מוֹת הַמֶּלֶךְ', sound: 'mot ham-me-lekh', gloss: 'the death of the king' },
          { form: 'וָאֶרְאֶה', sound: 'va-er-e', gloss: 'and I saw', href: '/lexicon/H7200' },
          { form: 'אֶת אֲדֹנָי', sound: 'et a-do-nay', gloss: 'the Lord', note: 'The object marker tells you the Lord is the one seen, not the one seeing.' },
        ],
      },
      {
        title: 'Six wings, two tasks, one flight',
        body: 'The seraphim stand above him. Each has six wings, and the wings are counted out in pairs.',
        lines: [
          { form: 'שְׂרָפִים', sound: 'se-ra-fim', gloss: 'seraphim' },
          { form: 'עֹמְדִים', sound: 'o-me-dim', gloss: 'standing', href: '/lexicon/H5975' },
          { form: 'שֵׁשׁ כְּנָפַיִם', sound: 'shesh ke-na-fa-yim', gloss: 'six wings' },
          { form: 'יְעוֹפֵף', sound: 'ye-o-fef', gloss: 'he flies', href: '/lexicon/H5774' },
        ],
      },
      {
        title: 'The call and the shaking',
        body: 'One calls to another, and the sound of the calling moves the doorposts. The house fills with smoke.',
        lines: [
          { form: 'וְקָרָא זֶה אֶל זֶה', sound: 've-ka-ra ze el ze', gloss: 'and one called to another' },
          { form: 'קָדוֹשׁ קָדוֹשׁ קָדוֹשׁ', sound: 'ka-dosh ka-dosh ka-dosh', gloss: 'holy, holy, holy' },
          { form: 'יְהוָה צְבָאוֹת', sound: 'a-do-nai tse-va-ot', gloss: 'the LORD of hosts' },
          { form: 'וְהַבַּיִת יִמָּלֵא עָשָׁן', sound: 've-ha-ba-yit yim-ma-le a-shan', gloss: 'and the house was filling with smoke' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 1, what is the Lord doing, and where?', answer: 'He is sitting upon a throne, high and lifted up.' },
      { prompt: 'How many wings does each seraph have, and what does he do with two of them?', answer: 'Six wings; with two he covers his face.' },
      { prompt: 'What fills the house at the end of verse 4, and what has just been heard?', answer: 'Smoke fills the house, and it comes after the sound of the one calling, whose voice shakes the doorposts.' },
    ],
  },
  {
    slug: 'rd2-isa40-1',
    title: 'Comfort, comfort my people',
    aim: 'Read Isaiah 40:1–5 slowly, word by word, and say in plain words what God commands and what he promises.',
    practices: ['Read verse 1 aloud twice, then say each word\'s gloss without looking.', 'Copy verses 3 and 5 by hand, saying the gloss of each word as you write it.'],
    passage: { reference: 'Isaiah 40:1–5', href: '/word/read?book=Isaiah&chapter=40&translation=ESV' },
    status: 'ready',
    stageId: 'reader',
    notes: [
      { title: 'Why the same word comes twice', body: 'The first word of the passage, נַחֲמוּ, is repeated without a break. Hebrew often repeats a command to strengthen it, and here the doubling sets the tone for everything that follows. The comfort is not a suggestion but an urgent charge given to many speakers. The same pattern appears in verse 3, where the road commands פַּנּוּ and יַשְּׁרוּ stand side by side, each one a plural imperative. When you meet a repeated imperative, read it as intensity, not as two separate orders. The comforters are told to comfort, and to keep comforting.' },
    ],
    steps: [
      {
        title: 'A command spoken twice',
        body: 'The passage opens with a command repeated for emphasis. Notice who speaks and who is addressed.',
        lines: [
          { form: 'נַחֲמוּ', sound: 'na-kha-mu', gloss: 'comfort (plural, spoken to several)', href: '/lexicon/H5162' },
          { form: 'עַמִּי', sound: 'a-mee', gloss: 'my people' },
          { form: 'יֹאמַר', sound: 'yo-mar', gloss: 'he says', note: 'The verb is singular, so the speaker is one: God. The command itself is plural, so the comforters are many.', href: '/lexicon/H559' },
          { form: 'אֱלֹהֵיכֶם', sound: 'e-lo-hey-khem', gloss: 'your God (plural addressees)', href: '/lexicon/H430' },
        ],
      },
      {
        title: 'Speak to the heart',
        body: 'The second command tells the comforters how to speak and to whom. Watch the prepositions that carry the direction.',
        lines: [
          { form: 'דַּבְּרוּ', sound: 'dab-ru', gloss: 'speak (plural)' },
          { form: 'עַל לֵב', sound: 'al lev', gloss: 'to the heart of' },
          { form: 'יְרוּשָׁלִַם', sound: 'ye-ru-sha-lim', gloss: 'Jerusalem' },
          { form: 'וְקִרְאוּ', sound: 've-ki-ru', gloss: 'and call out (plural)', href: '/lexicon/H7121' },
        ],
      },
      {
        title: 'The voice and the road',
        body: 'Verse 3 introduces a voice and two commands about a road. Read the line in order and let the picture build.',
        lines: [
          { form: 'קוֹל', sound: 'kol', gloss: 'a voice', href: '/lexicon/H6963' },
          { form: 'קוֹרֵא', sound: 'ko-re', gloss: 'calling out', note: 'This is a participle, a verb used like a noun: the one who calls. Together with the noun before it, the phrase means a voice that is calling.', href: '/lexicon/H7121' },
          { form: 'בַּמִּדְבָּר', sound: 'bam-mid-bar', gloss: 'in the wilderness' },
          { form: 'פַּנּוּ', sound: 'pa-nu', gloss: 'clear (plural)' },
        ],
      },
      {
        title: 'The glory seen',
        body: 'The last verse gives the purpose of the road: the LORD\'s glory appears, and all flesh sees it together.',
        lines: [
          { form: 'וְנִגְלָה', sound: 've-nig-la', gloss: 'and it will be revealed', href: '/lexicon/H1540' },
          { form: 'כְּבוֹד', sound: 'ke-vod', gloss: 'the glory of' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
          { form: 'וְרָאוּ', sound: 've-ra-u', gloss: 'and they will see', href: '/lexicon/H7200' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 1, who is told to comfort, and who is the one speaking?', answer: 'A plural group is told to comfort; the singular verb יֹאמַר shows that God is the one speaking.' },
      { prompt: 'What two things are done to the road in verse 3?', answer: 'The way of the LORD is cleared, and a highway is made straight.' },
      { prompt: 'According to verse 5, who will see the glory of the LORD?', answer: 'All flesh, that is, all people, together.' },
    ],
  },
  {
    slug: 'rd2-1sam17-45',
    title: 'Name against name',
    aim: 'Read 1 Samuel 17:45–47 slowly enough to hear David set the name of the LORD against the weapons and the taunts of the Philistine, and to say in your own words what he promises will be known.',
    practices: ['Read verse 45 aloud twice, once for the words and once for the sense. Pause at each preposition with a suffix and say whose it is.', 'Copy out the two forms of the verb to know in verses 46 and 47 and note who is meant to know and what they are to know.'],
    passage: { reference: '1 Samuel 17:45–47', href: '/word/read?book=1%20Samuel&chapter=17&translation=ESV' },
    status: 'ready',
    stageId: 'reader',
    notes: [
      { title: 'Two kinds of knowing', body: 'The verb to know appears twice, once in verse 46 and once in verse 47, and the two are not the same audience. In verse 46 the subject is all the land, and what is to be known is that there is a God for Israel. In verse 47 the subject is this assembly, the people standing and watching, and what they are to know is that the LORD does not save by sword and spear. The first is the widest possible circle; the second is the nearest. David speaks so that the crowd in front of him, and then the whole land behind them, will draw the same conclusion from what they see.' },
    ],
    steps: [
      {
        title: 'The weapons and the name',
        body: 'David answers the Philistine by setting two lists side by side. Read the first list as gear, and the second as a single name.',
        lines: [
          { form: 'אַתָּה בָּא', sound: 'a-ta ba', gloss: 'you are coming', note: 'The pronoun stands first for emphasis, and the participle describes him as he comes.' },
          { form: 'בְּחֶרֶב וּבַחֲנִית וּבְכִידוֹן', sound: 'be-khe-rev u-va-kha-nit u-vkhi-don', gloss: 'with sword and with spear and with javelin' },
          { form: 'וְאָנֹכִי בָא', sound: 've-a-no-khi va', gloss: 'and I am coming' },
          { form: 'בְּשֵׁם יְהוָה צְבָאוֹת', sound: 'be-shem a-do-nai tse-va-ot', gloss: 'in the name of the LORD of armies' },
        ],
      },
      {
        title: 'What the LORD will do',
        body: 'David moves from the name to what that name will accomplish. The verbs are first person: the LORD acts, and David is the hand.',
        lines: [
          { form: 'יְסַגֶּרְךָ יְהוָה בְּיָדִי', sound: 'ye-sa-ger-kha a-do-nai be-ya-di', gloss: 'the LORD will shut you up into my hand' },
          { form: 'וְהִכִּיתִךָ', sound: 've-hi-ki-ti-kha', gloss: 'and I will strike you' },
          { form: 'וְנָתַתִּי פֶּגֶר', sound: 've-na-ta-ti pe-ger', gloss: 'and I will give a corpse' },
          { form: 'וְיֵדְעוּ כָּל הָאָרֶץ', sound: 've-ye-de-u kol ha-a-rets', gloss: 'and all the land will know' },
        ],
      },
      {
        title: 'The battle belongs to the LORD',
        body: 'The last verse turns from the crowd to the whole assembly, and from the outcome to its cause.',
        lines: [
          { form: 'לֹא בְּחֶרֶב וּבַחֲנִית יְהוֹשִׁיעַ יְהוָה', sound: 'lo be-khe-rev u-va-kha-nit ye-ho-shi-a a-do-nai', gloss: 'not by sword and spear does the LORD save', note: 'The hiphil of the verb to save names the LORD as the one who brings the deliverance about.' },
          { form: 'כִּי לַיהוָה הַמִּלְחָמָה', sound: 'ki la-do-nai ham-mil-kha-ma', gloss: 'for the battle belongs to the LORD' },
          { form: 'וְנָתַן אֶתְכֶם בְּיָדֵנוּ', sound: 've-na-tan et-khem be-ya-de-nu', gloss: 'and he will give you into our hand' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 45, what three weapons does David name as the Philistine\'s approach?', answer: 'Sword, spear, and javelin.' },
      { prompt: 'According to verse 47, why does the LORD not need sword and spear to save?', answer: 'Because the battle belongs to the LORD.' },
      { prompt: 'Who is meant to know in verse 46, and who in verse 47?', answer: 'In verse 46, all the land; in verse 47, this assembly.' },
    ],
  },
  {
    slug: 'rd2-deut8-1',
    title: 'Bread and the word from the mouth of the LORD',
    aim: 'Read Deuteronomy 8:3 slowly, word by word, and say plainly what it claims about hunger, manna, and the word of the LORD.',
    practices: ['Read the three lines of verse 3 aloud twice, once for the letters and once for the sense.', 'Cover the glosses and name the meaning of each word in the line before you check yourself.'],
    passage: { reference: 'Deuteronomy 8:1–3', href: '/word/read?book=Deuteronomy&chapter=8&translation=ESV' },
    status: 'ready',
    stageId: 'reader',
    notes: [
      { title: 'The same verb, two directions', body: 'The verb יִחְיֶה appears twice in verse 3, once after the denial about bread and once after the statement about the mouth of the LORD. The repetition is the argument: life is not located in the food but in what the LORD speaks. Notice also that the subject הָאָדָם stands after the verb both times, so the two clauses run in parallel and invite you to hear them as one claim, not two. The manna itself was given by a word from the LORD, which is why the verse can move from bread to speech without changing the subject.' },
    ],
    steps: [
      {
        title: 'The LORD humbles and feeds',
        body: 'The verse opens with three verbs in a row, each one telling what the LORD did to Israel in the wilderness. Read them as a sequence, not as separate events.',
        lines: [
          { form: 'וַיְעַנְּךָ', sound: 'va-ye-an-kha', gloss: 'and he humbled you' },
          { form: 'וַיַּרְעִבֶךָ', sound: 'va-yar-i-ve-kha', gloss: 'and he made you hungry' },
          { form: 'וַיַּאֲכִלְךָ', sound: 'va-ya-a-khil-kha', gloss: 'and he fed you' },
        ],
      },
      {
        title: 'Food you did not know',
        body: 'The object of the last verb is named, then described by what the people and their fathers did not know. The relative particle ties the description to the manna.',
        lines: [
          { form: 'אֶת הַמָּן', sound: 'et ham-man', gloss: 'the manna' },
          { form: 'אֲשֶׁר לֹא יָדַעְתָּ', sound: 'a-sher lo ya-da-ta', gloss: 'which you did not know' },
          { form: 'וְלֹא יָדְעוּן אֲבֹתֶיךָ', sound: 've-lo ya-de-un a-vo-tey-kha', gloss: 'and your fathers did not know' },
        ],
      },
      {
        title: 'Not on bread alone',
        body: 'The purpose clause ends in a statement about what keeps a person alive. Read the two halves side by side and let the contrast carry the line.',
        lines: [
          { form: 'לֹא עַל הַלֶּחֶם לְבַדּוֹ', sound: 'lo al hal-le-khem le-va-do', gloss: 'not on bread alone' },
          { form: 'יִחְיֶה הָאָדָם', sound: 'yi-khe-ye ha-a-dam', gloss: 'does man live' },
          { form: 'עַל כָּל מוֹצָא פִי יְהוָה', sound: 'al kol mo-tsa fi a-do-nai', gloss: 'on every utterance of the mouth of the LORD' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 3, what did the LORD do before he fed Israel the manna?', answer: 'He humbled them and made them hungry.' },
      { prompt: 'According to verse 3, what does man live on besides bread?', answer: 'Every utterance of the mouth of the LORD.' },
      { prompt: 'Who did not know the manna before it was given?', answer: 'Israel and their fathers.' },
    ],
  },
  {
    slug: 'rd2-prov3-1',
    title: 'Trust with all your heart',
    aim: 'Read Proverbs 3:5–6 slowly, word by word, and say in plain words what the father asks of his son and what he promises.',
    practices: ['Read v5 aloud twice, once for each half of the verse, and name the two things the son is told to do and not to do.', 'Copy the imperative forms in v5–v6 onto a card and say what each one asks the reader to do.'],
    passage: { reference: 'Proverbs 3:1–8', href: '/word/read?book=Proverbs&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'reader',
    notes: [
      { title: 'Two words for the same road', body: 'Verse 6 uses two nouns for a road, דְּרָכֶיךָ and אֹרְחֹתֶיךָ. The first is the common word for a way or a manner of life; the second pictures a track or a rutted path. The father does not divide life into religious and ordinary parts. He says "in all your ways," then promises that the LORD will make straight the paths themselves. The promise is not that the road will be short, but that it will be made straight. The verb יְיַשֵּׁר is the one used of smoothing a surface, so the picture is a road cleared of what would trip you.' },
    ],
    steps: [
      {
        title: 'Two commands about trust',
        body: 'The father gives one positive command and one negative command, and both concern where the heart leans. Read each word on its own before joining the line.',
        lines: [
          { form: 'בְּטַח', sound: 'be-takh', gloss: 'trust', note: 'This is an imperative, a direct command to a single person.' },
          { form: 'אֶל', sound: 'el', gloss: 'in, towards', href: '/lexicon/H413' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
          { form: 'בְּכָל לִבֶּךָ', sound: 'be-khol li-be-kha', gloss: 'with all your heart' },
        ],
      },
      {
        title: 'The leaning you must refuse',
        body: 'The second half of the verse turns the command around. The son is told not to lean on something close to him.',
        lines: [
          { form: 'וְאֶל', sound: 've-el', gloss: 'and on', href: '/lexicon/H413' },
          { form: 'בִּינָתְךָ', sound: 'bi-na-te-kha', gloss: 'your own understanding' },
          { form: 'אַל', sound: 'al', gloss: 'do not', href: '/lexicon/H408' },
          { form: 'תִּשָּׁעֵן', sound: 'tish-sha-en', gloss: 'lean', note: 'The same verb pictures a body resting its weight on a support.' },
        ],
      },
      {
        title: 'Knowing him in every road',
        body: 'Verse 6 joins a command to a promise. The command covers the whole of life, and the promise names who does the straightening.',
        lines: [
          { form: 'בְּכָל', sound: 'be-khol', gloss: 'in all' },
          { form: 'דְּרָכֶיךָ', sound: 'de-ra-khey-kha', gloss: 'your ways' },
          { form: 'דָעֵהוּ', sound: 'da-e-hu', gloss: 'know him', href: '/lexicon/H3045' },
          { form: 'וְהוּא יְיַשֵּׁר', sound: 've-hu ye-ya-sher', gloss: 'and he will make straight' },
        ],
      },
    ],
    checks: [
      { prompt: 'In v5, what two things is the son told to do and not to do?', answer: 'Trust in the LORD with all his heart, and not lean on his own understanding.' },
      { prompt: 'In v6, who makes the paths straight?', answer: 'The LORD himself: וְהוּא יְיַשֵּׁר אֹרְחֹתֶיךָ.' },
      { prompt: 'What does the word לִבֶּךָ mean in v5?', answer: 'Your heart, the inner self where trust and leaning take place.' },
    ],
  },
  {
    slug: 'rd2-mic6-6',
    title: 'What the LORD requires',
    aim: 'Read Micah 6:8 slowly, word by word, and say plainly what the LORD asks of a person.',
    practices: ['Read verse 8 aloud twice, once for each half of the line.', 'Cover the glosses and say what each word of verse 8 means before you check yourself.'],
    passage: { reference: 'Micah 6:6–8', href: '/word/read?book=Micah&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'reader',
    notes: [
      { title: 'The list is short, and it is not a sacrifice', body: 'Verses 6 and 7 pile up offerings: burnt offerings, calves a year old, thousands of rams, streams of oil, even a firstborn child. Each is a question about what would be enough. Verse 8 answers with three things and no animal at all. The contrast is the point of the passage: the LORD is not asking for a larger gift but for justice, kindness, and a humble walk with him. Read the three items as the content of what is good, not as a price to be paid.' },
    ],
    steps: [
      {
        title: 'The question that opens the answer',
        body: 'Verse 8 begins with a report of something already said. Read the first words as one thought.',
        lines: [
          { form: 'הִגִּיד', sound: 'hi-geed', gloss: 'he has told' },
          { form: 'אָדָם', sound: 'a-dam', gloss: 'a human being, a person', note: 'The word here is the ordinary word for a human, not a name. The telling is done to people in general, and it is already finished.', href: '/lexicon/H120' },
        ],
      },
      {
        title: 'What is good, and what the LORD seeks',
        body: 'The next words name the good thing and the one who looks for it. Notice the small prefix on the last word.',
        lines: [
          { form: 'מַה', sound: 'ma', gloss: 'what', href: '/lexicon/H4100' },
          { form: 'טּוֹב', sound: 'tov', gloss: 'good', href: '/lexicon/H2896' },
          { form: 'דּוֹרֵשׁ', sound: 'do-resh', gloss: 'is seeking, asking for', note: 'This form is a participle, so it pictures the LORD as one who keeps seeking, not as one who asked once and stopped.', href: '/lexicon/H1875' },
          { form: 'מִמְּךָ', sound: 'mim-kha', gloss: 'from you' },
        ],
      },
      {
        title: 'Three things asked',
        body: 'The answer comes after the words for if only. Three phrases follow, and each one is something to do or to love or to walk.',
        lines: [
          { form: 'עֲשׂוֹת', sound: 'a-sot', gloss: 'to do', href: '/lexicon/H6213' },
          { form: 'מִשְׁפָּט', sound: 'mish-pat', gloss: 'justice' },
          { form: 'חֶסֶד', sound: 'khe-sed', gloss: 'steadfast kindness', href: '/lexicon/H2617' },
          { form: 'עִם', sound: 'im', gloss: 'with', href: '/lexicon/H5973' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 8, who has already told us what is good?', answer: 'The telling has already been done, and it is done to a human being, to people.' },
      { prompt: 'Name the three things the LORD seeks from you in verse 8.', answer: 'To do justice, to love steadfast kindness, and to walk humbly with your God.' },
      { prompt: 'What does the LORD seek, and from whom?', answer: 'He seeks it from you: the word is singular, addressed to one person.' },
    ],
  },
  {
    slug: 'rd2-hab3-17',
    title: 'When the fig tree fails',
    aim: 'Read Habakkuk 3:17–19 slowly, word by word, and say in plain words what the prophet sees and what he does when everything fails.',
    practices: ['Read verse 17 aloud twice, pausing at each negative word.', 'Cover the glosses and say the meaning of each word in verse 18 from memory.'],
    passage: { reference: 'Habakkuk 3:17–19', href: '/word/read?book=Habakkuk&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'reader',
    notes: [
      { title: 'Two cohortatives in a row', body: 'In verse 18 the two verbs of joy are both qal cohortatives, first person common singular. The cohortative form often carries resolve or intention, so the line reads less like a prediction and more like a decision: let me exult, let me rejoice. The prophet does not say the crops will return. He says where his joy will be placed. The two verbs are near synonyms, and placing them together strengthens the claim rather than adding a second idea. The object of both is the LORD, named first by the covenant name and then as the God of my salvation. The joy rests on who God is, not on what the fields give.' },
    ],
    steps: [
      {
        title: 'The fig tree and the vines',
        body: 'The verse opens with a word that ties it to what came before. Then come the crops, each with a negative.',
        lines: [
          { form: 'כִּי', sound: 'ki', gloss: 'for' },
          { form: 'תְאֵנָה', sound: 'te-e-na', gloss: 'a fig tree', href: '/lexicon/H8384' },
          { form: 'לֹא', sound: 'lo', gloss: 'not', href: '/lexicon/H3808' },
          { form: 'תִפְרָח', sound: 'tif-rakh', gloss: 'it will sprout', note: 'This is a qal imperfect, third person feminine singular, so it agrees with the feminine noun for fig tree.', href: '/lexicon/H6524' },
        ],
      },
      {
        title: 'The fields and the fold',
        body: 'The list widens from orchard to field to flock. Each item ends the same way: no food, no animals.',
        lines: [
          { form: 'כִּחֵשׁ', sound: 'ki-khesh', gloss: 'has failed', note: 'The piel perfect here pictures the olive crop as letting the farmer down, like a promise that does not hold.' },
          { form: 'מַעֲשֵׂה', sound: 'ma-a-se', gloss: 'the work of' },
          { form: 'זַיִת', sound: 'za-yit', gloss: 'the olive', href: '/lexicon/H2132' },
          { form: 'וּשְׁדֵמוֹת', sound: 'u-shde-mot', gloss: 'and the fields' },
        ],
      },
      {
        title: 'But I will rejoice',
        body: 'The prophet turns from the empty fields to himself. Two verbs of joy stand side by side, and both point to the LORD.',
        lines: [
          { form: 'וַאֲנִי', sound: 'wa-a-nee', gloss: 'but I', href: '/lexicon/H589' },
          { form: 'בַּיהוָה', sound: 'bay-hva', gloss: 'in the LORD' },
          { form: 'אֶעְלוֹזָה', sound: 'e-e-lo-za', gloss: 'I will exult', href: '/lexicon/H5937' },
          { form: 'אָגִילָה', sound: 'a-gi-la', gloss: 'I will rejoice', href: '/lexicon/H1523' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 17, what happens to the fig tree and the vines?', answer: 'The fig tree does not sprout, and there is no produce on the vines.' },
      { prompt: 'In verse 18, in whom does the prophet rejoice?', answer: 'In the LORD, the God of his salvation.' },
      { prompt: 'What two verbs of joy does the prophet use in verse 18?', answer: 'He says he will exult and he will rejoice.' },
    ],
  },
  {
    slug: 'rd2-lam3-22',
    title: 'Steadfast love every morning',
    aim: 'Read Lamentations 3:22–24 slowly, word by word, and say in plain words what the speaker claims about the LORD\'s love, faithfulness, and his own hope.',
    practices: ['Read verse 22 aloud twice, once for each half of the line, and gloss each word as you go.', 'Cover the glosses and read verse 23 from the Hebrew alone, then check yourself against the lesson.', 'Say verse 24 in your own words without looking at the page.'],
    passage: { reference: 'Lamentations 3:22–24', href: '/word/read?book=Lamentations&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'reader',
    notes: [
      { title: 'Whose faithfulness', body: 'The word אֱמוּנָתֶךָ carries a suffix for \'your\', so the faithfulness in verse 23 is addressed to God, not spoken about him. The same verse calls it רַבָּה, \'great\', a feminine adjective agreeing with the feminine noun. Notice also that the newness is plural, matching the compassion of verse 22, which is plural too. The claim is not that one thing is new, but that mercies arrive fresh morning after morning. Read the two verses as one sentence: the steadfast love of the LORD never ends, and his compassions are new each morning.' },
    ],
    steps: [
      {
        title: 'Love that has not ended',
        body: 'The verse opens with a plural noun in construct, so it is bound to the name that follows. Read the first two words as one phrase.',
        lines: [
          { form: 'חַסְדֵי', sound: 'khas-dey', gloss: 'the steadfast love of', href: '/lexicon/H2617' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
          { form: 'לֹא', sound: 'lo', gloss: 'not', href: '/lexicon/H3808' },
          { form: 'תָמְנוּ', sound: 'ta-me-nu', gloss: 'we have come to an end', note: 'The verb here speaks of reaching completeness. Paired with the negative, it says the LORD\'s steadfast love has not run out.', href: '/lexicon/H8552' },
        ],
      },
      {
        title: 'New every morning',
        body: 'Verse 23 has no verb of its own. It hangs on the last word of verse 22 and describes the compassion just named.',
        lines: [
          { form: 'חֲדָשִׁים', sound: 'kha-da-shim', gloss: 'new' },
          { form: 'לַבְּקָרִים', sound: 'lab-ka-rim', gloss: 'every morning' },
          { form: 'רַבָּה', sound: 'ra-ba', gloss: 'great is' },
          { form: 'אֱמוּנָתֶךָ', sound: 'e-mu-na-te-kha', gloss: 'your faithfulness', href: '/lexicon/H530' },
        ],
      },
      {
        title: 'My portion, my hope',
        body: 'The speaker names the LORD as his share, then reports what he has said to himself. The last word carries the weight of the verse.',
        lines: [
          { form: 'חֶלְקִי', sound: 'khel-ki', gloss: 'my portion is', href: '/lexicon/H2506' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
          { form: 'אָמְרָה', sound: 'a-me-ra', gloss: 'has said', href: '/lexicon/H559' },
          { form: 'אוֹחִיל', sound: 'o-khil', gloss: 'I will wait', href: '/lexicon/H3176' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 22, what has not come to an end?', answer: 'The steadfast love and the compassion of the LORD.' },
      { prompt: 'How often does verse 23 say the mercies are new?', answer: 'Every morning.' },
      { prompt: 'What does the speaker call the LORD in verse 24, and what does he then resolve to do?', answer: 'My portion; he resolves to wait for him.' },
    ],
  },
]
