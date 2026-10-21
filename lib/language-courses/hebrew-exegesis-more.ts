import type { CourseLesson } from './types'

export const hebrewExegesisMoreLessons: CourseLesson[] = [
  {
    slug: 'exg2-ps23-shepherd',
    title: 'My shepherd: the construct with a suffix',
    aim: 'Read Psalm 23:1–2 closely enough to see how one suffixed construct word carries the whole claim of the verse, and how the verbs that follow keep answering it.',
    practices: ['Copy out the two verses and mark every word that ends in a first-person suffix.', 'Say aloud what the speaker claims in verse 1 using only the words of the verse.'],
    passage: { reference: 'Psalms 23:1–2', href: '/word/read?book=Psalms&chapter=23&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'The suffix that runs through the line', body: 'Three words in these two verses end in the same first-person suffix: רֹעִי, יַרְבִּיצֵנִי, יְנַהֲלֵנִי. The first is a noun, the others are verbs, and all three put the speaker on the receiving end. Notice also the construct chain in verse 2: בִּנְאוֹת דֶּשֶׁא and מֵי מְנֻחוֹת each bind two nouns, the second noun narrowing the first. Pastures belong to grass; waters belong to rest. The grammar keeps saying the same thing twice over: the LORD acts, and the speaker is the one acted upon. An English rendering that says "he makes me lie down" and "he leads me" is faithful, but the repeated suffix is what makes the psalm sound like a personal claim rather than a description of shepherding in general.' },
    ],
    steps: [
      {
        title: 'One word that holds a whole claim',
        body: 'The psalm opens with a noun in construct form carrying a suffix. That single word does the work an English sentence needs several words to do.',
        lines: [
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD, named first, before anything is said about him', href: '/lexicon/H3068' },
          { form: 'רֹעִי', sound: 'ro-i', gloss: 'my shepherd: the one who tends me', note: 'The form is a qal active participle in construct state with a first-person suffix. The participle marks ongoing action, not a job held once. The suffix makes the tending personal: not a shepherd, but my shepherd.', href: '/lexicon/H7462' },
        ],
      },
      {
        title: 'The negative that follows',
        body: 'The next word is a plain negative, and the verb after it is first person. The speaker is the one who will not lack.',
        lines: [
          { form: 'לֹא', sound: 'lo', gloss: 'not', href: '/lexicon/H3808' },
          { form: 'אֶחְסָר', sound: 'e-khe-sar', gloss: 'I will lack, I will be without', href: '/lexicon/H2637' },
        ],
      },
      {
        title: 'What the shepherd does',
        body: 'Verse 2 answers the claim with two verbs, each carrying the same first-person suffix. The shepherd acts, and the speaker is the object of the action.',
        lines: [
          { form: 'יַרְבִּיצֵנִי', sound: 'yar-bi-tse-ni', gloss: 'he makes me lie down', note: 'The verb is hiphil, the causative stem: the shepherd does not lie down himself, he causes the flock to lie down. The suffix marks the speaker as the one made to rest.' },
          { form: 'יְנַהֲלֵנִי', sound: 'ye-na-ha-le-ni', gloss: 'he leads me', href: '/lexicon/H5095' },
          { form: 'עַל מֵי מְנֻחוֹת', sound: 'al mey me-nu-khot', gloss: 'beside waters of rest' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 1, which word names the LORD\'s relation to the speaker, and what does its ending show?', answer: 'רֹעִי, "my shepherd." It is a participle in construct form with a first-person suffix, so the tending is ongoing and it is directed at the speaker.' },
      { prompt: 'What stem is יַרְבִּיצֵנִי, and what does that stem add to the picture?', answer: 'Hiphil, the causative stem. The shepherd causes the speaker to lie down; the speaker does not simply lie down on his own.' },
      { prompt: 'Which two words in verse 2 are in construct state, and what follows each?', answer: 'בִּנְאוֹת is followed by דֶּשֶׁא, and מֵי is followed by מְנֻחוֹת. Each pair binds a broader noun to a narrower one.' },
    ],
  },
  {
    slug: 'exg2-ps1-ashrei',
    title: 'Blessed is the man: the plural construct',
    aim: 'Read Psalm 1:1–2 closely enough to see how the plural construct chains and the repeated negative shape the sentence, and say what that adds to a standard English rendering.',
    practices: ['Read verse 1 aloud and mark each negated verb.', 'List the three construct nouns in verse 1 and the plural word after each.'],
    passage: { reference: 'Psalms 1:1–2', href: '/word/read?book=Psalms&chapter=1&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'From walking to sitting', body: 'The three verbs of verse 1 are all qal perfect, and each carries its own negative. The sequence moves from walking to standing to sitting, a progression from passing through to settling down. The three constructs that follow the verbs also move: counsel, way, seat. The man is described not by one avoided act but by three, each refused at its own point. English can compress this into a single clause; the Hebrew keeps three separate negations, and the weight of the verse rests on that repetition. Read the verse as three refusals, not one.' },
    ],
    steps: [
      {
        title: 'The opening word is a plural',
        body: 'The first word of the psalm is not a singular adjective but a plural noun. English supplies a singular subject after it; the Hebrew opens with a plural form and then names one man.',
        lines: [
          { form: 'אַשְׁרֵי', sound: 'ash-rey', gloss: 'blessed — the state of being blessed, said of the man who follows' },
          { form: 'הָאִישׁ', sound: 'ha-ish', gloss: 'the man — one specific man, marked by the article', href: '/lexicon/H376' },
        ],
      },
      {
        title: 'Three constructs, three plurals',
        body: 'Each phrase in verse 1 is built the same way: a singular construct noun bound to a following plural. The construct form cannot stand alone; it leans on the plural that completes it.',
        lines: [
          { form: 'בַּעֲצַת', sound: 'ba-a-tsat', gloss: 'in the counsel of — the construct noun, bound to what follows', note: 'A construct noun is the first half of a single phrase. Here the construct is singular while the word completing it is plural, so the phrase means the counsel that the wicked as a group give, not the advice of one wicked man.' },
          { form: 'רְשָׁעִים', sound: 're-sha-im', gloss: 'wicked ones — the plural that completes the construct' },
          { form: 'וּבְדֶרֶךְ', sound: 'u-vde-rekh', gloss: 'and in the way of — the second construct, joined to the first phrase by the conjunction', href: '/lexicon/H1870' },
          { form: 'חַטָּאִים', sound: 'khat-ta-im', gloss: 'sinners — the plural that completes the second construct' },
        ],
      },
      {
        title: 'The negative before each verb',
        body: 'The verse does not say the man avoided one thing. It places the negative before each of the three verbs in turn, so each action is refused separately.',
        lines: [
          { form: 'לֹא הָלַךְ', sound: 'lo ha-lakh', gloss: 'he did not walk — the first refusal, a completed action in the perfect' },
          { form: 'לֹא עָמָד', sound: 'lo a-mad', gloss: 'he did not stand — the second refusal, again a perfect verb' },
          { form: 'לֹא יָשָׁב', sound: 'lo ya-shav', gloss: 'he did not sit — the third refusal, closing the sequence' },
        ],
      },
    ],
    checks: [
      { prompt: 'In the phrase rendered \'the counsel of the wicked,\' which word is the construct and which is the plural that completes it?', answer: 'The construct is the noun glossed \'counsel\'; the plural completing it is the word glossed \'wicked ones.\' The construct is singular and the completing word is plural.' },
      { prompt: 'How many times does the negative particle appear in verse 1, and what does it negate each time?', answer: 'Three times. Each occurrence stands before a different perfect verb: walking, standing, and sitting.' },
      { prompt: 'What does the man delight in, according to verse 2, and what does he do with it?', answer: 'His delight is in the instruction of the LORD, and he mutters it by day and by night.' },
    ],
  },
  {
    slug: 'exg2-isa6-holy',
    title: 'Holy, holy, holy and unclean lips',
    aim: 'Read Isaiah 6:3–5 closely enough to see how the thrice-spoken holiness, the shaken doorposts, and the doubled confession of unclean lips shape the scene.',
    practices: ['Read the three verses aloud once, then read them again and mark every place where a word or phrase is repeated.', 'Before you look at any translation, write down what the seraphim say about the earth and what Isaiah says about his own mouth.'],
    passage: { reference: 'Isaiah 6:3–5', href: '/word/read?book=Isaiah&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Why lips', body: 'The seraphim\'s song is about speech, and Isaiah\'s response is about speech. The word for lips appears twice in verse 5, and both times it is joined to unclean. What the seraphim declare with clean mouths, Isaiah confesses he cannot. The same verse ends with the eyes: the king, the LORD of armies, has been seen by his eyes. Speech and sight are the two things at stake in this call, and both belong to a man who has just called himself unclean. The Hebrew keeps the two confessions side by side rather than merging them, so the reader hears the personal guilt and the shared condition as distinct claims.' },
    ],
    steps: [
      {
        title: 'The threefold call and the fullness of the earth',
        body: 'The seraphim do not simply announce that the LORD is holy. They say it three times, and then they tie that holiness to the whole earth.',
        lines: [
          { form: 'קָדוֹשׁ קָדוֹשׁ קָדוֹשׁ', sound: 'ka-dosh ka-dosh ka-dosh', gloss: 'holy, holy, holy' },
          { form: 'מְלֹא', sound: 'me-lo', gloss: 'the fullness of', href: '/lexicon/H4393' },
          { form: 'צְבָאוֹת', sound: 'tse-va-ot', gloss: 'of armies', href: '/lexicon/H6635' },
        ],
      },
      {
        title: 'The house shakes and fills',
        body: 'The sound of the calling moves the building, and the building fills with smoke. The scene gives Isaiah something to see as well as something to hear.',
        lines: [
          { form: 'וַיָּנֻעוּ', sound: 'va-ya-nuu', gloss: 'and they shook' },
          { form: 'אַמּוֹת הַסִּפִּים', sound: 'a-mot has-si-pim', gloss: 'the doorposts of the thresholds' },
          { form: 'יִמָּלֵא עָשָׁן', sound: 'yim-ma-le a-shan', gloss: 'it was filling with smoke', note: 'The verb is niphal, so the house is not said to fill itself but to be filled. The same root for fullness appeared in verse 3, now turned into smoke filling the temple.' },
        ],
      },
      {
        title: 'Woe and the doubled confession',
        body: 'Isaiah answers the song with a cry of grief, and he names the same fault twice: unclean lips, and unclean lips among an unclean people.',
        lines: [
          { form: 'אוֹי', sound: 'oy', gloss: 'woe', href: '/lexicon/H188' },
          { form: 'אִישׁ טְמֵא שְׂפָתַיִם אָנֹכִי', sound: 'eesh te-me se-fa-ta-yim a-no-khee', gloss: 'I am a man unclean of lips' },
          { form: 'וּבְתוֹךְ עַם טְמֵא שְׂפָתַיִם אָנֹכִי יוֹשֵׁב', sound: 'u-vtokh am te-me se-fa-ta-yim a-no-khee yo-shev', gloss: 'and I dwell in the midst of a people unclean of lips', note: 'The phrase unclean of lips occurs twice, once for Isaiah alone and once for the people around him. The pronoun I stands at the end of each clause, so the confession lands on him both as an individual and as one who lives among them.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the seraphim\'s threefold holy lead into in verse 3?', answer: 'It leads into a claim about the whole earth: the fullness of all the earth is his glory.' },
      { prompt: 'How many times does the phrase unclean of lips appear in verse 5, and who is described each time?', answer: 'Twice: once for Isaiah himself and once for the people among whom he dwells.' },
      { prompt: 'What does Isaiah say his eyes have seen at the end of verse 5?', answer: 'The king, the LORD of armies.' },
    ],
  },
  {
    slug: 'exg2-isa6-oy',
    title: 'Woe is me: the prophet\'s own sentence',
    aim: 'Read Isaiah 6:5 closely enough to hear how the prophet pronounces his own verdict, and to see what the Hebrew word order and repeated words add to a standard English rendering.',
    practices: ['Read the verse aloud twice. On the first pass, follow the three clauses that begin with the conjunction.', 'Underline every form built on the root for \'unclean\' and every mention of lips.'],
    passage: { reference: 'Isaiah 6:5', href: '/word/read?book=Isaiah&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Why the prophet says \'unclean of lips\'', body: 'The charge is not general sinfulness but a specific uncleanness located at the lips. The phrase טְמֵא שְׂפָתַיִם occurs twice in the verse, once of the man and once of the people, with the same adjective and the same dual noun for lips. The repetition is the argument: the prophet\'s mouth is the site of the problem, and it is the same problem his people have. That matters for what follows in the chapter, where a burning coal touches the prophet\'s mouth and the guilt is taken away. The Hebrew has already told you where the remedy must land. Read the verse with that in view, and the confession stops sounding like a general piety and starts sounding like a diagnosis.' },
    ],
    steps: [
      {
        title: 'The cry that opens the sentence',
        body: 'The verse begins with the prophet speaking in his own voice, and the first thing out of his mouth is a cry of grief.',
        lines: [
          { form: 'וָאֹמַר', sound: 'va-o-mar', gloss: 'and I said', note: 'This is a first-person narrative form: the prophet reports his own speech. What follows is not a report about someone else but his own sentence on himself.', href: '/lexicon/H559' },
          { form: 'אוֹי', sound: 'oy', gloss: 'woe', href: '/lexicon/H188' },
        ],
      },
      {
        title: 'The charge, stated twice',
        body: 'The middle of the verse names the offense and then widens it from the man to the nation.',
        lines: [
          { form: 'כִּי אִישׁ טְמֵא שְׂפָתַיִם אָנֹכִי', sound: 'ki eesh te-me se-fa-ta-yim a-no-khee', gloss: 'for I am a man unclean of lips', note: 'The pronoun \'I\' stands at the end of the clause rather than the beginning. The verse withholds the subject until the charge has been spoken.' },
          { form: 'וּבְתוֹךְ עַם טְמֵא שְׂפָתַיִם אָנֹכִי יוֹשֵׁב', sound: 'u-vtokh am te-me se-fa-ta-yim a-no-khee yo-shev', gloss: 'and I dwell in the midst of a people unclean of lips' },
        ],
      },
      {
        title: 'The reason and the king',
        body: 'The final clause gives the ground for the cry, and it is built around what the eyes have done.',
        lines: [
          { form: 'כִּי אֶת הַמֶּלֶךְ יְהוָה צְבָאוֹת רָאוּ עֵינָי', sound: 'ki et ham-me-lekh a-do-nai tse-va-ot ra-u ey-nay', gloss: 'for my eyes have seen the King, the LORD of armies' },
          { form: 'רָאוּ עֵינָי', sound: 'ra-u ey-nay', gloss: 'my eyes have seen' },
        ],
      },
    ],
    checks: [
      { prompt: 'What phrase does the prophet use of himself, and where does he use it again in the same verse?', answer: 'He calls himself a man unclean of lips, and then says he dwells in the midst of a people unclean of lips. The same phrase is applied to him and to the nation.' },
      { prompt: 'In the last clause, what is named before the verb, and what does that order do?', answer: 'The King, the LORD of armies, is named before the verb \'have seen\'. The object of the seeing is put forward, and the seeing itself comes last.' },
      { prompt: 'What does the prophet say his eyes have done, and why does that ground his cry?', answer: 'His eyes have seen the King, the LORD of armies. The clause begins with \'for\', and the seeing is the reason he gives for his woe.' },
    ],
  },
  {
    slug: 'exg2-isa40-way',
    title: 'prepare the way: an imperative in the desert',
    aim: 'Read Isaiah 40:3–5 closely enough to see who speaks, where the command lands, and how the reversal of terrain leads to a public unveiling of glory.',
    practices: ['Copy verse 3 by hand and mark the two plural imperatives and the two nouns they govern.', 'Read verses 4–5 aloud and list every subject that receives a verb, in order.'],
    passage: { reference: 'Isaiah 40:3–5', href: '/word/read?book=Isaiah&chapter=40&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'The ground of the promise', body: 'The last clause of verse 5 gives the reason the whole scene can be trusted: the mouth of the LORD has spoken. The noun is in construct with the divine name, and the verb is a piel perfect, a completed act of speech. Everything before it — the commands to clear and level, the lifting and lowering of terrain, the revealing of glory and the seeing of all flesh — rests on that finished sentence. In English the clause can read as a closing flourish. In Hebrew it is the legal ground of the promise: the road work is commanded, the reversal is announced, and the certainty of both is the speech of God\'s own mouth.' },
    ],
    steps: [
      {
        title: 'A voice, and where it calls',
        body: 'The verse opens with a voice and a participle, then names the place before it gives any command. Notice that the Hebrew places the desert before the imperatives, so the command is heard inside the wilderness, not on the way out of it.',
        lines: [
          { form: 'קוֹל קוֹרֵא', sound: 'kol ko-re', gloss: 'a voice calling', note: 'The participle leaves the speaker unnamed and the calling ongoing. English supplies \'one crying\' or \'a voice cries\'; the Hebrew simply holds the voice and its action side by side.' },
          { form: 'בַּמִּדְבָּר', sound: 'bam-mid-bar', gloss: 'in the wilderness' },
          { form: 'פַּנּוּ', sound: 'pa-nu', gloss: 'clear, make ready', note: 'A plural imperative: the command is addressed to a group, not to an individual. What follows is the work of a community preparing a road.' },
        ],
      },
      {
        title: 'Two imperatives, one road',
        body: 'The two commands are parallel: clear a road, and make a highway straight. Each verb governs a noun, and the second noun carries a suffix that ties the road to God.',
        lines: [
          { form: 'דֶּרֶךְ יְהוָה', sound: 'de-rekh a-do-nai', gloss: 'the way of the LORD' },
          { form: 'יַשְּׁרוּ', sound: 'yash-ru', gloss: 'make straight' },
          { form: 'מְסִלָּה לֵאלֹהֵינוּ', sound: 'me-sil-la le-lo-hey-nu', gloss: 'a highway for our God' },
        ],
      },
      {
        title: 'Terrain reversed, glory shown',
        body: 'Verses 4 and 5 answer the commands with a chain of sequential verbs: what was high comes down, what was low goes up, and the rough ground becomes level. The sequence ends not in roadwork but in sight.',
        lines: [
          { form: 'כָּל גֶּיא יִנָּשֵׂא', sound: 'kol gey yin-na-se', gloss: 'every valley will be lifted up' },
          { form: 'וְהָיָה הֶעָקֹב לְמִישׁוֹר', sound: 've-ha-ya he-a-kov le-mi-shor', gloss: 'and the crooked will become level ground' },
          { form: 'וְנִגְלָה כְּבוֹד יְהוָה', sound: 've-nig-la ke-vod a-do-nai', gloss: 'and the glory of the LORD will be revealed' },
          { form: 'וְרָאוּ כָל בָּשָׂר יַחְדָּו', sound: 've-ra-u kol ba-sar ya-khe-dav', gloss: 'and all flesh will see together' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 3, where does the voice call, and what two commands follow?', answer: 'The voice calls in the wilderness, and the commands are to clear the way of the LORD and to make a highway straight for our God.' },
      { prompt: 'In verse 4, what happens to the valley, and what happens to the mountain and hill?', answer: 'The valley is lifted up, and the mountain and hill are brought low; the rough ground becomes level.' },
      { prompt: 'What reason does verse 5 give for the certainty of the promise?', answer: 'The mouth of the LORD has spoken.' },
    ],
  },
  {
    slug: 'exg2-isa53-pierced',
    title: 'Pierced and crushed: participles with min',
    aim: 'Read Isaiah 53:4–5 closely enough to see who acts, who is acted upon, and what the preposition min attaches to each wound.',
    practices: ['Underline every passive participle in verses 4 and 5 and note what each one is predicated of.', 'Trace the first person plural suffixes through both verses and list what is said to belong to the speakers.'],
    passage: { reference: 'Isaiah 53:4–5', href: '/word/read?book=Isaiah&chapter=53&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Why the participles matter', body: 'In verse 5 the wounds are not reported as events that happened and finished. They are stated as participles: מְחֹלָל and מְדֻכָּא describe him as one characterized by piercing and crushing. The two min phrases then supply the cause of each, and both causes are ours: מִפְּשָׁעֵנוּ and מֵעֲוֺנֹתֵינוּ. Set beside them the niphal perfect נִרְפָּא, which reports healing as an accomplished fact, and the line reads as a contrast: his condition is described, our healing is announced. A translation that renders the participles as simple past verbs flattens that contrast. The Hebrew keeps his wounds open in view while it states our healing as done.' },
    ],
    steps: [
      {
        title: 'The speakers lay a weight on him',
        body: 'Verse 4 opens with the community\'s own verdict, and the verbs are active. They are the ones doing something to him.',
        lines: [
          { form: 'חֳלָיֵנוּ', sound: 'kho-la-ye-nu', gloss: 'our sickness', note: 'The suffix makes the sickness theirs before it is ever his.', href: '/lexicon/H2483' },
          { form: 'נָשָׂא', sound: 'na-sa', gloss: 'he lifted and carried' },
          { form: 'סְבָלָם', sound: 'se-va-lam', gloss: 'he bore them', href: '/lexicon/H5445' },
        ],
      },
      {
        title: 'The verdict they reached',
        body: 'The same verse turns from what he carried to what they concluded about him. Their judgment is stated with three passive forms.',
        lines: [
          { form: 'חֲשַׁבְנֻהוּ', sound: 'kha-shav-nu-hu', gloss: 'we accounted him' },
          { form: 'נָגוּעַ', sound: 'na-gu-a', gloss: 'struck', href: '/lexicon/H5060' },
          { form: 'מֻכֵּה אֱלֹהִים', sound: 'mu-ke e-lo-heem', gloss: 'struck by God' },
        ],
      },
      {
        title: 'Two prepositions, two causes',
        body: 'Verse 5 pairs each wound with a min phrase, and each phrase names something that belongs to us.',
        lines: [
          { form: 'מְחֹלָל', sound: 'me-kho-lal', gloss: 'pierced', href: '/lexicon/H2490' },
          { form: 'מִפְּשָׁעֵנוּ', sound: 'mip-sha-e-nu', gloss: 'because of our transgressions', note: 'The min marks the cause: our transgressions are what the piercing is traced back to.' },
          { form: 'מְדֻכָּא', sound: 'me-du-ka', gloss: 'crushed' },
          { form: 'מֵעֲוֺנֹתֵינוּ', sound: 'me-av-no-tey-nu', gloss: 'because of our iniquities', href: '/lexicon/H5771' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 5, what does each min phrase attach to?', answer: 'מִפְּשָׁעֵנוּ attaches to מְחֹלָל, and מֵעֲוֺנֹתֵינוּ attaches to מְדֻכָּא. Each names the cause of the wound it follows.' },
      { prompt: 'Who is the subject of חֲשַׁבְנֻהוּ in verse 4?', answer: 'The speakers, the first person plural: we accounted him. It is their estimate of him, not God\'s own statement.' },
      { prompt: 'What do the suffixes on חֳלָיֵנוּ and סְבָלָם mark?', answer: 'They mark the sickness and the bearing as belonging to the speakers. What he carries in verse 4 is first named as ours.' },
    ],
  },
  {
    slug: 'exg2-isa45-none',
    title: 'There is none besides me: negation and the verbless clause',
    aim: 'Read Isaiah 45:5–7 as a series of verbless clauses built on negative particles, so that the exclusivity claim lands on the LORD\'s name and not on a general idea of God.',
    practices: ['Underline every negative particle in verses 5–6 and say what each one denies.', 'Read verse 7 aloud twice, once as a list of participles and once as a single sentence ending in the name.'],
    passage: { reference: 'Isaiah 45:5–7', href: '/word/read?book=Isaiah&chapter=45&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'The name at the end of the sentence', body: 'In verse 7 the participles come first and the subject comes last: forming light, creating darkness, making peace, creating harm — then the name. English usually front-loads the subject, which flattens the effect. Hebrew lets the reader hear the four activities before learning who does them. The same order appears in verse 5, where the name stands at the very front instead. Read the two verses side by side and notice that the name anchors both ends of the paragraph. The claim of the passage rests on that name, repeated in both verses, not on a general principle of monotheism.' },
    ],
    steps: [
      {
        title: 'The first clause has no verb',
        body: 'Verse 5 opens with a pronoun and a name, then a negative particle. Nothing stands between them as a verb, so the sentence simply asserts identity.',
        lines: [
          { form: 'אֲנִי יְהוָה', sound: 'a-nee a-do-nai', gloss: 'I am the LORD', note: 'Two words, no verb. Hebrew can say this without a form of "to be," and the English supply of "am" is a translation convenience, not a Hebrew word.' },
          { form: 'וְאֵין עוֹד', sound: 've-eyn od', gloss: 'and there is none besides' },
          { form: 'אֵין אֱלֹהִים', sound: 'en e-lo-heem', gloss: 'there is no god' },
        ],
      },
      {
        title: 'Two ways of saying "apart from"',
        body: 'Verse 5 uses a preposition with a suffix, and verse 6 uses a different one. Both attach to the speaker, so the exclusivity is personal, not abstract.',
        lines: [
          { form: 'זוּלָתִי', sound: 'zu-la-ti', gloss: 'besides me', href: '/lexicon/H2108' },
          { form: 'בִּלְעָדָי', sound: 'bil-a-day', gloss: 'apart from me', note: 'The suffix on each form is first person singular. The claim is not that no other deity exists in general but that none stands in relation to this speaker.' },
          { form: 'אֶפֶס', sound: 'e-fes', gloss: 'there is nothing', href: '/lexicon/H657' },
        ],
      },
      {
        title: 'One subject, four participles',
        body: 'Verse 7 piles up participles without a main verb, then names the subject at the end. The sentence holds its subject back until the last line.',
        lines: [
          { form: 'יוֹצֵר אוֹר', sound: 'yo-tser or', gloss: 'forming light' },
          { form: 'וּבוֹרֵא חֹשֶׁךְ', sound: 'u-vo-re kho-shekh', gloss: 'and creating darkness' },
          { form: 'עֹשֶׂה כָל אֵלֶּה', sound: 'o-se kol el-le', gloss: 'doing all these things' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 5, which word carries the sense "besides me" and what is attached to it?', answer: 'זוּלָתִי carries it, and a first person singular suffix is attached, so the speaker names himself as the point of exclusion.' },
      { prompt: 'Verse 7 has no main verb. What holds the line together grammatically?', answer: 'A series of qal active participles, all masculine singular, followed by the pronoun and name that identify the one doing them.' },
      { prompt: 'What does the negative particle in וְאֵין deny in verse 6?', answer: 'It denies any further reality alongside the speaker, matching the same construction in verse 5.' },
    ],
  },
  {
    slug: 'exg2-deut6-heart',
    title: 'With all your heart: the suffix and the preposition',
    aim: 'Read Deuteronomy 6:5 closely enough to see how the threefold \'with all\' works, and how each noun carries a suffix that ties the command to one person.',
    practices: ['Copy the verse once by hand, keeping the three \'with all\' phrases on separate lines.', 'Say each of the three suffixed nouns aloud and name whose heart, soul, and much it is.'],
    passage: { reference: 'Deuteronomy 6:5', href: '/word/read?book=Deuteronomy&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Why \'your much\' is not a thing', body: 'The third phrase uses a noun built from the word for \'much\' or \'exceedingly\', and it too takes the suffix for \'your\'. English has no single word for it, which is why translations say \'with all your might\' or \'strength\'. The Hebrew does not name a possession or a capacity; it names abundance, and the suffix claims that abundance for the one addressed. The same suffix appears on the heart and the soul, so the three phrases are grammatically parallel. The command reaches the inner life, the life itself, and whatever measure of strength and substance the person has. Notice also that the noun is singular, so the abundance is counted as one whole.' },
    ],
    steps: [
      {
        title: 'The verb that opens the command',
        body: 'The verse begins with a verb in the second person masculine singular, addressed to one Israelite. The conjunction joins it to what comes before, so love is the shape the preceding words take.',
        lines: [
          { form: 'וְאָהַבְתָּ', sound: 've-a-hav-ta', gloss: 'and you shall love' },
          { form: 'אֵת', sound: 'et', gloss: '(marks the definite object that follows)', href: '/lexicon/H853' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'Three nouns, three suffixes',
        body: 'Each of the three nouns is bound to a suffix in the second person masculine singular. The command is not about love in general but about this person\'s own heart, soul, and much.',
        lines: [
          { form: 'לְבָבְךָ', sound: 'le-va-ve-kha', gloss: 'your heart', note: 'The noun is singular and carries a suffix for \'your\'. The heart here is the inner life where thought and decision are made, not the organ.', href: '/lexicon/H3824' },
          { form: 'נַפְשְׁךָ', sound: 'naf-she-kha', gloss: 'your soul' },
          { form: 'מְאֹדֶךָ', sound: 'me-o-de-kha', gloss: 'your much, your abundance', href: '/lexicon/H3966' },
        ],
      },
      {
        title: 'The preposition repeated',
        body: 'The preposition is repeated before each noun, and the conjunction is added before the second and third. Three separate phrases stand side by side, each with its own \'with all\'.',
        lines: [
          { form: 'בְּכָל', sound: 'be-khol', gloss: 'with all' },
          { form: 'וּבְכָל', sound: 'u-vkhol', gloss: 'and with all', href: '/lexicon/H3605' },
          { form: 'אֱלֹהֶיךָ', sound: 'e-lo-hey-kha', gloss: 'your God', href: '/lexicon/H430' },
        ],
      },
    ],
    checks: [
      { prompt: 'To whom is the command in this verse addressed, and how does the grammar show it?', answer: 'To one person, a second person masculine singular. The verb and all three suffixed nouns are singular.' },
      { prompt: 'What does the third phrase add that the first two do not?', answer: 'It names abundance or much, rather than the inner life or the soul. It is still \'your\' abundance.' },
      { prompt: 'How many times does the preposition appear in the three phrases?', answer: 'Three times, once before each noun, with the conjunction added before the second and third.' },
    ],
  },
  {
    slug: 'exg2-1sam17-battle',
    title: 'The battle is the LORD\'s: a verbless clause',
    aim: 'Read 1 Samuel 17:45–47 closely enough to see how David sets his own approach beside the Philistine\'s, and how a clause with no verb carries the point of the whole speech.',
    practices: ['Read verse 45 aloud twice, once for the Philistine\'s three weapons and once for the name David brings.', 'Underline every form of יד (hand) in verses 46–47 and note whose hand is doing what.'],
    passage: { reference: '1 Samuel 17:45–47', href: '/word/read?book=1%20Samuel&chapter=17&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'A clause with no verb', body: 'The last line of David\'s speech has no verb: כִּי לַיהוָה הַמִּלְחָמָה. Hebrew can join a subject and a predicate with nothing between them, and the order here puts the prepositional phrase first. English needs a form of "to be" — "the battle belongs to the LORD" — but the Hebrew simply sets the battle beside the LORD and lets the reader supply the link. The same construction appears in the previous verse, כִּי יֵשׁ אֱלֹהִים לְיִשְׂרָאֵל, where a particle of existence carries the weight. Read the two together and the argument runs: Israel has a God, and the battle is his. The evidence is the absence of any verb form in the clause and the fronted preposition לַיהוָה.' },
    ],
    steps: [
      {
        title: 'Two approaches set side by side',
        body: 'David describes the Philistine\'s coming and then his own with the same participle, so the two stand as a matched pair. The only difference is what each man comes in.',
        lines: [
          { form: 'אַתָּה בָּא', sound: 'a-ta ba', gloss: 'you are coming', note: 'The pronoun is separate and the participle follows it, so the subject is stated twice over.' },
          { form: 'בְּחֶרֶב וּבַחֲנִית וּבְכִידוֹן', sound: 'be-khe-rev u-va-kha-nit u-vkhi-don', gloss: 'with sword and with spear and with javelin' },
          { form: 'וְאָנֹכִי בָא', sound: 've-a-no-khi va', gloss: 'and I am coming' },
          { form: 'בְּשֵׁם יְהוָה צְבָאוֹת', sound: 'be-shem a-do-nai tse-va-ot', gloss: 'in the name of the LORD of armies' },
        ],
      },
      {
        title: 'Whose hand gives the victory',
        body: 'In verse 46 the LORD is the subject of the opening verb, and David\'s own verbs follow in sequence. The hand that delivers is named first as the LORD\'s and then as David\'s.',
        lines: [
          { form: 'יְסַגֶּרְךָ יְהוָה בְּיָדִי', sound: 'ye-sa-ger-kha a-do-nai be-ya-di', gloss: 'the LORD will shut you up into my hand' },
          { form: 'וְהִכִּיתִךָ', sound: 've-hi-ki-ti-kha', gloss: 'and I will strike you' },
          { form: 'וְנָתַן אֶתְכֶם בְּיָדֵנוּ', sound: 've-na-tan et-khem be-ya-de-nu', gloss: 'and he will give you into our hand', note: 'The verb is singular and its subject is the LORD; the pronoun attached to the object marker is plural, and so is the hand at the end.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does David say he comes in, and what does he say the Philistine comes in?', answer: 'The Philistine comes with sword, spear, and javelin; David comes in the name of the LORD of armies, the God of the ranks of Israel.' },
      { prompt: 'In verse 47, who is the subject of יְהוֹשִׁיעַ, and what does the verse say he will not use?', answer: 'The LORD is the subject; he will not save by sword and spear.' },
      { prompt: 'Why does the final clause of verse 47 need a supplied verb in English?', answer: 'Hebrew joins subject and predicate without a verb, so English must add "is" or "belongs to" to make the sentence stand.' },
    ],
  },
  {
    slug: 'exg2-prov3-trust',
    title: 'Trust and lean not: two imperatives',
    aim: 'Read the two commands of verse 5 as a pair, and see how verse 6 answers them with a third command and a promise about your paths.',
    practices: ['Identify the positive and negative commands in verse 5 and say what each one asks of you.', 'Trace the word for \'all\' through the passage and note what it covers each time.'],
    passage: { reference: 'Proverbs 3:5–6', href: '/word/read?book=Proverbs&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Heart and understanding', body: 'Verse 5 sets \'all your heart\' beside \'your understanding\' and gives each its own command. The first is positive: trust. The second is negative: do not lean. The word for \'all\' appears with the heart here and again with \'your ways\' in verse 6, so the passage keeps widening what is handed over. The prohibition is not against thinking; it is against resting your weight on your own grasp of things. The evidence is the pair of prepositions: trust is directed \'to\' the LORD, while leaning is directed \'to\' your own understanding.' },
    ],
    steps: [
      {
        title: 'The first command',
        body: 'The verse opens with a single imperative addressed to one person. It asks for a settled reliance, not a feeling.',
        lines: [
          { form: 'בְּטַח', sound: 'be-takh', gloss: 'trust' },
          { form: 'בְּטַח אֶל יְהוָה', sound: 'be-takh el a-do-nai', gloss: 'trust in the LORD', note: 'The preposition after the verb points you towards the LORD as the one relied on. The command is bare and unqualified: no condition is attached to it.' },
          { form: 'בְּכָל לִבֶּךָ', sound: 'be-khol li-be-kha', gloss: 'with all your heart' },
        ],
      },
      {
        title: 'The command that limits it',
        body: 'The second half of the verse turns from trust to understanding, and forbids a posture rather than a feeling.',
        lines: [
          { form: 'וְאֶל בִּינָתְךָ', sound: 've-el bi-na-te-kha', gloss: 'and on your understanding' },
          { form: 'אַל תִּשָּׁעֵן', sound: 'al tish-sha-en', gloss: 'do not lean' },
        ],
      },
      {
        title: 'The command of verse 6 and its promise',
        body: 'Verse 6 replaces self-reliance with knowledge of God, and follows it with a promise about the road.',
        lines: [
          { form: 'בְּכָל דְּרָכֶיךָ', sound: 'be-khol de-ra-khey-kha', gloss: 'in all your ways' },
          { form: 'דָעֵהוּ', sound: 'da-e-hu', gloss: 'know him', note: 'The imperative carries a suffix for \'him\', so the knowing has an object: the LORD himself, not a set of facts about him.', href: '/lexicon/H3045' },
          { form: 'וְהוּא יְיַשֵּׁר', sound: 've-hu ye-ya-sher', gloss: 'and he will make straight' },
          { form: 'אֹרְחֹתֶיךָ', sound: 'o-re-kho-tey-kha', gloss: 'your paths', href: '/lexicon/H734' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two things does verse 5 set side by side, and what command does each receive?', answer: 'The LORD and your own understanding. Trust is commanded toward the LORD; leaning on your understanding is forbidden.' },
      { prompt: 'In verse 6, who is the subject of the verb \'will make straight\'?', answer: 'The LORD: the pronoun stands first for emphasis, and he is the one who straightens the paths.' },
      { prompt: 'What does the suffix on the imperative in verse 6 tell you about the knowing?', answer: 'It has an object, \'him\'. The command is to know the LORD himself, not merely information about him.' },
    ],
  },
  {
    slug: 'exg2-prov3-straight',
    title: 'he will make straight: the piel yiqtol',
    aim: 'Read Proverbs 3:6–7 closely enough to see what the piel of יְיַשֵּׁר adds to \'make straight\', and how the two imperatives of verse 7 answer the trust of verse 6.',
    practices: ['Copy verse 6 by hand and mark the two words that carry a suffix in the second person masculine singular.', 'Say aloud the three imperatives of these two verses and name what each one asks of the reader.'],
    passage: { reference: 'Proverbs 3:6–7', href: '/word/read?book=Proverbs&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Whose paths are made straight', body: 'English versions often render the end of verse 6 as \'he will make your paths straight\', which can suggest that God clears a road ahead of you. The Hebrew object is אֹרְחֹתֶיךָ, \'your paths\', a noun in the construct state carrying a second person masculine singular suffix. The suffix places the paths with the one who trusts, and the piel verb יְיַשֵּׁר names God\'s action on them. The promise is that the paths you already walk will be made straight, not that different paths will be supplied. That is a smaller and more exact claim, and it matches the preceding line, where the same suffix marks דְּרָכֶיךָ, \'your ways\'.' },
    ],
    steps: [
      {
        title: 'The one who acts',
        body: 'In verse 6 the human act comes first, and the divine act follows it. The pronoun with the conjunction stands as its own subject, so the sentence reads: and he, he will make straight.',
        lines: [
          { form: 'דָעֵהוּ', sound: 'da-e-hu', gloss: 'know him', note: 'An imperative with a suffix: the command to know has an object, and the object is him.', href: '/lexicon/H3045' },
          { form: 'וְהוּא', sound: 've-hu', gloss: 'and he', href: '/lexicon/H1931' },
          { form: 'יְיַשֵּׁר', sound: 'ye-ya-sher', gloss: 'he will make straight' },
        ],
      },
      {
        title: 'The piel of a root for straightness',
        body: 'The verb here is piel, and the piel of this root is causative-factitive: not \'he will be straight\' but \'he will make straight\'. The object is the paths, and they are already yours.',
        lines: [
          { form: 'יְיַשֵּׁר', sound: 'ye-ya-sher', gloss: 'he will make straight', note: 'The piel imperfect third masculine singular. The form names an action God performs on the paths, not a state he occupies.' },
          { form: 'אֹרְחֹתֶיךָ', sound: 'o-re-kho-tey-kha', gloss: 'your paths', href: '/lexicon/H734' },
          { form: 'דְּרָכֶיךָ', sound: 'de-ra-khey-kha', gloss: 'your ways' },
        ],
      },
      {
        title: 'Two commands in verse 7',
        body: 'Verse 7 turns from trust to posture. A jussive forbids a self-estimate, and two imperatives replace it with fear of the LORD and a turning away from evil.',
        lines: [
          { form: 'אַל תְּהִי חָכָם בְּעֵינֶיךָ', sound: 'al te-hi kha-kham be-ey-ney-kha', gloss: 'do not be wise in your own eyes' },
          { form: 'יְרָא', sound: 'ye-ra', gloss: 'fear', href: '/lexicon/H3372' },
          { form: 'וְסוּר מֵרָע', sound: 've-sur me-ra', gloss: 'and turn aside from evil' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the piel of יְיַשֵּׁר say that a simple \'be straight\' would not?', answer: 'It is causative-factitive: God makes the paths straight rather than being straight himself.' },
      { prompt: 'In verse 7, what does the jussive with אַל forbid?', answer: 'It forbids being wise in your own eyes, a settled self-estimate rather than a single act.' },
      { prompt: 'Which two words in verse 6 carry a second person masculine singular suffix?', answer: 'דְּרָכֶיךָ and אֹרְחֹתֶיךָ, \'your ways\' and \'your paths\'.' },
    ],
  },
  {
    slug: 'exg2-mic6-told',
    title: 'He has told you: the hiphil qatal in Micah 6:8',
    aim: 'Read Micah 6:8 as the answer to the questions of verses 6–7, and see how one hiphil perfect, הִגִּיד, turns a search for terms into a word already spoken.',
    practices: ['Read verses 6–7 aloud and count the questions. Notice how each one offers something larger than the last.', 'Underline what verse 8 says the LORD seeks, then state in one sentence what he has already done.'],
    passage: { reference: 'Micah 6:6–8', href: '/word/read?book=Micah&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'What the hiphil perfect adds', body: 'The verb הִגִּיד is a hiphil perfect of a root that in qal means to be conspicuous, to be told. The hiphil makes it causative: to cause to be known, hence to declare. The perfect views the declaring as complete. So verse 8 does not begin with a fresh oracle; it begins with a finished announcement. The contrast with the questions of verses 6–7 is exact. Those questions are imperfects, open and unresolved, asking what might satisfy. הִגִּיד is closed. The worshipper asks what he should bring; the answer is that the matter has already been made known to אָדָם, to man, not to a priest or a specialist. The verse then names what that known thing is: מִשְׁפָּט, חֶסֶד, and a humble walk. The grammar carries the point of the passage: the search is over because the telling is done.' },
    ],
    steps: [
      {
        title: 'The question that keeps climbing',
        body: 'The worshipper speaks first, and his questions stack up. Each line raises the price of admission.',
        lines: [
          { form: 'בַּמָּה', sound: 'bam-ma', gloss: 'with what?' },
          { form: 'אֲקַדֵּם', sound: 'a-ka-dem', gloss: 'shall I meet?', note: 'The verb is piel, an intensive stem: to come before someone with a gift. The same root returns later in the verse as הַאֲקַדְּמֶנּוּ, so the question doubles back on itself.' },
          { form: 'בְּנֵי שָׁנָה', sound: 'be-nee sha-na', gloss: 'calves a year old' },
        ],
      },
      {
        title: 'The offers grow until they break',
        body: 'Verse 7 pushes the scale past any plausible sacrifice and then past what is lawful.',
        lines: [
          { form: 'הֲיִרְצֶה', sound: 'ha-yir-tse', gloss: 'will he accept?', href: '/lexicon/H7521' },
          { form: 'בְּרִבְבוֹת נַחֲלֵי שָׁמֶן', sound: 'be-riv-vot na-kha-ley sha-men', gloss: 'with ten thousand streams of oil' },
          { form: 'הַאֶתֵּן', sound: 'ha-e-ten', gloss: 'shall I give?' },
        ],
      },
      {
        title: 'The answer is a word already spoken',
        body: 'Verse 8 does not answer with a new demand. It answers with a report: something has been told.',
        lines: [
          { form: 'הִגִּיד', sound: 'hi-geed', gloss: 'he has told', note: 'This is a hiphil perfect. The stem is causative, so the sense is to cause someone to know, to make a matter known. The perfect presents the telling as done, not pending.' },
          { form: 'אָדָם', sound: 'a-dam', gloss: 'man', href: '/lexicon/H120' },
          { form: 'מִמְּךָ', sound: 'mim-kha', gloss: 'from you' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 8, is הִגִּיד a demand or a report? What in the form tells you?', answer: 'It is a report. The form is a hiphil perfect, which presents the telling as completed, so the verse begins from an announcement already made rather than from a new requirement.' },
      { prompt: 'How do the questions of verses 6–7 differ in mood from the statement in verse 8?', answer: 'The questions use imperfect forms such as אֲקַדֵּם and הַאֶתֵּן, which leave the matter open, while הִגִּיד is perfect and closes it.' },
      { prompt: 'What does מִמְּךָ in verse 8 say about where the requirement is found?', answer: 'The preposition means from. What the LORD seeks is required from the worshipper himself, not supplied by an offering brought from outside.' },
    ],
  },
  {
    slug: 'exg2-hab3-strength',
    title: 'The LORD my strength: a noun with a suffix',
    aim: 'Read the suffixes on the nouns in these two verses and see how each one ties the LORD\'s strength, salvation, and footing to the speaker himself.',
    practices: ['Copy the two verses by hand, then circle every form that ends in a first person singular suffix.', 'Read verse 19 aloud twice: once as a list of titles, once as one sentence, and notice where the suffixes land.'],
    passage: { reference: 'Habakkuk 3:18–19', href: '/word/read?book=Habakkuk&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'The suffix that keeps repeating', body: 'Count the first person singular suffixes in these two verses: יִשְׁעִי, חֵילִי, רַגְלַי, בָּמוֹתַי, and the suffix on יַדְרִכֵנִי. Five times the text fastens a noun or a verb to the speaker. English can render each one with a possessive pronoun, but Hebrew builds the tie into the word itself, so the reader hears the personal claim at every turn. The effect is cumulative: salvation, strength, feet, high places, and the walking itself all belong to the one who speaks. Watch for this suffix when you read the verse in translation and ask whether the English has kept the repetition.' },
    ],
    steps: [
      {
        title: 'Two cohortatives of praise',
        body: 'The speaker does not simply say he will rejoice. He uses two cohortative verbs, the form that expresses resolve.',
        lines: [
          { form: 'וַאֲנִי', sound: 'wa-a-nee', gloss: 'but I', href: '/lexicon/H589' },
          { form: 'אֶעְלוֹזָה', sound: 'e-e-lo-za', gloss: 'let me exult', note: 'A cohortative of the first person: the speaker takes the praise on himself as a decision.', href: '/lexicon/H5937' },
          { form: 'אָגִילָה', sound: 'a-gi-la', gloss: 'let me rejoice', href: '/lexicon/H1523' },
        ],
      },
      {
        title: 'Whose salvation',
        body: 'The object of praise is named twice, and the second name carries a suffix that makes the deliverance personal.',
        lines: [
          { form: 'בַּיהוָה', sound: 'bay-hva', gloss: 'in the LORD' },
          { form: 'בֵּאלֹהֵי', sound: 'be-lo-hey', gloss: 'in the God of' },
          { form: 'יִשְׁעִי', sound: 'yish-i', gloss: 'my salvation' },
        ],
      },
      {
        title: 'Strength and footing',
        body: 'Verse 19 piles up titles and then two verbs of motion, each with a suffix pointing back to the speaker.',
        lines: [
          { form: 'חֵילִי', sound: 'khey-li', gloss: 'my strength', href: '/lexicon/H2428' },
          { form: 'רַגְלַי', sound: 'rag-lay', gloss: 'my feet', href: '/lexicon/H7272' },
          { form: 'יַדְרִכֵנִי', sound: 'yad-ri-khe-ni', gloss: 'he makes me tread', note: 'A hiphil verb with a suffix: the LORD causes the speaker to walk, and the suffix marks who is made to walk.', href: '/lexicon/H1869' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 18, what does the stated pronoun וַאֲנִי add to the line?', answer: 'It marks emphasis and contrast: the speaker sets himself over against the circumstances just described and resolves to exult in the LORD.' },
      { prompt: 'What kind of verb is אָגִילָה, and what does that form express?', answer: 'It is a qal cohortative of the first person, expressing the speaker\'s resolve: let me rejoice.' },
      { prompt: 'In verse 19, how does the suffix on יַדְרִכֵנִי differ in function from the suffix on חֵילִי?', answer: 'On חֵילִי the suffix marks a possession, my strength; on יַדְרִכֵנִי it marks the object of the verb, the one the LORD makes to tread.' },
    ],
  },
  {
    slug: 'exg2-lam3-mercies',
    title: 'Mercies and compassions: two plural nouns',
    aim: 'See how two plural nouns and two negated verbs carry the mercy of Lamentations 3:22–24.',
    practices: ['Read verse 22 twice, once as \'have not ceased\' and once as \'are not finished\', and note which the word order supports.', 'List the four suffixed nouns in these verses and mark whose each one is.'],
    passage: { reference: 'Lamentations 3:22–24', href: '/word/read?book=Lamentations&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Why \'your faithfulness\' is singular', body: 'In verse 23 the noun for faithfulness is feminine singular and carries a second person suffix, so it addresses God directly: \'your faithfulness\'. The compassions of verse 22 were plural and in the third person, \'his compassions\'. The poem moves from speaking about the LORD to speaking to him, and the two nouns are not interchangeable: the many mercies are his, while the faithfulness named here is the one thing the speaker addresses back to him. The adjective רַבָּה, feminine singular, agrees with this noun and says it is great. Read the line as a turn in address, not as one more item in a list.' },
    ],
    steps: [
      {
        title: 'Two plurals at the head of the sentence',
        body: 'The verse opens with a construct noun in the plural, and the LORD is the one it belongs to. What follows explains why the speaker can say it.',
        lines: [
          { form: 'חַסְדֵי', sound: 'khas-dey', gloss: 'the lovingkindnesses of', note: 'Plural and construct: the noun is not a single quality but a set of acts, and it is bound to the name that follows.', href: '/lexicon/H2617' },
          { form: 'חַסְדֵי יְהוָה', sound: 'khas-dey a-do-nai', gloss: 'the lovingkindnesses of the LORD' },
          { form: 'רַחֲמָיו', sound: 'ra-kha-mayv', gloss: 'his compassions', note: 'Also plural, and it carries a suffix for \'his\'. The word behind it names the womb, so the plural speaks of deep, repeated mercy rather than a single feeling.', href: '/lexicon/H7356' },
        ],
      },
      {
        title: 'Two verbs that say what has not happened',
        body: 'Both clauses are negated, and both verbs are perfects in the qal. The point is not that mercy is absent but that it has not run out.',
        lines: [
          { form: 'לֹא תָמְנוּ', sound: 'lo ta-me-nu', gloss: 'they have not come to an end' },
          { form: 'לֹא כָלוּ', sound: 'lo kha-lu', gloss: 'they have not been finished' },
          { form: 'רַחֲמָיו', sound: 'ra-kha-mayv', gloss: 'his compassions', href: '/lexicon/H7356' },
        ],
      },
      {
        title: 'New every morning, and a portion already named',
        body: 'The adjective for \'new\' stands first in verse 23, before the mornings it modifies. Verse 24 then turns from what the LORD gives to what the speaker has taken hold of.',
        lines: [
          { form: 'חֲדָשִׁים', sound: 'kha-da-shim', gloss: 'new' },
          { form: 'לַבְּקָרִים', sound: 'lab-ka-rim', gloss: 'for the mornings' },
          { form: 'חֶלְקִי', sound: 'khel-ki', gloss: 'my portion', href: '/lexicon/H2506' },
          { form: 'אוֹחִיל', sound: 'o-khil', gloss: 'I will wait', href: '/lexicon/H3176' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 22, are the LORD\'s compassions described as few or as many, and what in the text shows it?', answer: 'Many. The noun רַחֲמָיו is plural, and the two negated verbs לֹא תָמְנוּ and לֹא כָלוּ say they have not come to an end or been finished.' },
      { prompt: 'What does the suffix on חֶלְקִי add that \'the LORD is my portion\' might flatten?', answer: 'It marks the LORD as the speaker\'s own allotted share, a personal claim made in the first person.' },
      { prompt: 'Verse 23 shifts in whom it addresses. What shows this?', answer: 'The noun אֱמוּנָתֶךָ carries a second person masculine singular suffix, so the speaker now addresses God rather than speaking about him.' },
    ],
  },
  {
    slug: 'exg2-ps51-create',
    title: 'Create in me: the verbs of Psalm 51:10–12',
    aim: 'Read the three petitions of Psalm 51:10–12 closely, so that the imperatives, the suffixes, and the one participle in this passage carry their full weight in your teaching.',
    practices: ['Copy verse 12 by hand and underline every imperative.', 'Say aloud which person each suffix points to: the one who speaks, or the one addressed.'],
    passage: { reference: 'Psalms 51:10–12', href: '/word/read?book=Psalms&chapter=51&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Three imperatives in a row', body: 'Verses 11–12 carry three imperative verbs addressed to God: הַסְתֵּר, מְחֵה, and then בְּרָא with חַדֵּשׁ. The first two ask God to remove; the last two ask God to give. The order matters for reading: the prayer does not ask for a new heart before it asks for the old guilt to be blotted out. Notice also the suffixes: מֵחֲטָאָי and עֲוֺנֹתַי are both first person, so the sin named is the speaker\'s own, while בְּקִרְבִּי places the requested renewal inside the same speaker. The movement is from what is mine and must be wiped away to what must be created within me.' },
      { title: 'Which numbering this lesson uses', body: 'The verse numbers here are the Hebrew ones, where the superscription counts as verse 1. Hebrew 51:10–12 corresponds to English 51:8–10, from "Make me to hear joy and gladness" through "Create in me a clean heart, O God." The steps below cite the Hebrew verse numbers, so "verse 11" means the verse English Bibles print as 51:9.' },
    ],
    steps: [
      {
        title: 'The first petition: a heart made new',
        body: 'The prayer opens with a noun, then an adjective, then the verb. The verb is an imperative, so the speaker asks God to act.',
        lines: [
          { form: 'לֵב', sound: 'lev', gloss: 'heart, the inner self where thought and will sit', href: '/lexicon/H3820' },
          { form: 'טָהוֹר', sound: 'ta-hor', gloss: 'pure, clean', href: '/lexicon/H2889' },
          { form: 'בְּרָא', sound: 'be-ra', gloss: 'create, the verb used of God\'s own making', note: 'This is the same verb used in the opening of Genesis for God\'s creating. The request is not for repair but for something only God can produce.' },
        ],
      },
      {
        title: 'The second petition: a settled spirit within',
        body: 'The second half of verse 12 asks for something inside the speaker, and the preposition with its suffix makes the location personal.',
        lines: [
          { form: 'וְרוּחַ', sound: 've-ru-akh', gloss: 'and a spirit', href: '/lexicon/H7307' },
          { form: 'נָכוֹן', sound: 'na-khon', gloss: 'firm, established, steady', href: '/lexicon/H3559' },
          { form: 'חַדֵּשׁ', sound: 'kha-desh', gloss: 'renew, make new again' },
          { form: 'בְּקִרְבִּי', sound: 'be-kir-bi', gloss: 'within me, in my inner parts' },
        ],
      },
      {
        title: 'The plea behind the plea: verses 10–11',
        body: 'Before asking for a new heart, the speaker asks to hear joy and asks God to hide his face from sin. Both requests use the same direct address.',
        lines: [
          { form: 'תַּשְׁמִיעֵנִי', sound: 'tash-mi-e-ni', gloss: 'you will make me hear' },
          { form: 'הַסְתֵּר', sound: 'has-ter', gloss: 'hide' },
          { form: 'מְחֵה', sound: 'me-khe', gloss: 'wipe out, blot out', href: '/lexicon/H4229' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 12, which verb asks God to make something that was not there before?', answer: 'בְּרָא, the imperative \'create\', paired with לֵב טָהוֹר.' },
      { prompt: 'What does the suffix on בְּקִרְבִּי tell you about the request?', answer: 'It is first person singular: the renewal asked for is to happen inside the speaker.' },
      { prompt: 'In verse 11, what two things does the speaker ask God to do about sin?', answer: 'To hide his face from the speaker\'s sin and to wipe out all his iniquities.' },
    ],
  },
  {
    slug: 'exg2-ps130-depths',
    title: 'Out of the depths: the preposition and the plural',
    aim: 'This lesson shows how a preposition and a plural noun carry the cry of Psalm 130, and how the plural keeps returning at the points where the psalm speaks of what is many and what is heard.',
    practices: ['Read verses 1 to 4 aloud in Hebrew, then in English, and mark where the Hebrew uses a plural and the English uses a singular.', 'Copy out the four forms that carry a preposition and name what the preposition adds in each line.'],
    passage: { reference: 'Psalms 130:1–4', href: '/word/read?book=Psalms&chapter=130&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'Why the plurals matter', body: 'The psalm moves between plurals and a singular. The cry rises from depths in the plural, and the sins are counted in the plural. But the forgiveness in verse 4 stands in the singular with the article. The effect is that what is many and overwhelming is answered by one definite thing that belongs to the Lord. Notice also the closing purpose clause: the forgiveness is given so that he may be feared. The preposition with the suffix in עִמְּךָ anchors that forgiveness in the Lord himself rather than in anything the speaker brings.' },
    ],
    steps: [
      {
        title: 'The preposition of place',
        body: 'The psalm opens with a preposition attached to a plural noun. The preposition tells you where the speaker cries from, and the plural tells you it is not one depth but many.',
        lines: [
          { form: 'מִמַּעֲמַקִּים', sound: 'mim-ma-a-mak-kim', gloss: 'from the depths', note: 'The prefixed preposition marks the point of origin: the cry starts down there and travels up.' },
          { form: 'קְרָאתִיךָ', sound: 'ke-ra-ti-kha', gloss: 'I have called to you', href: '/lexicon/H7121' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'LORD', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'The plural of what is heard',
        body: 'In verse 2 the speaker asks that the Lord\'s ears be attentive. The adjective for attentive is plural, matching the dual noun for ears, so the whole organ of hearing is bent toward one voice.',
        lines: [
          { form: 'תִּהְיֶינָה', sound: 'ti-he-yey-na', gloss: 'let them be' },
          { form: 'קַשֻּׁבוֹת', sound: 'kash-shu-vot', gloss: 'attentive' },
          { form: 'לְקוֹל', sound: 'le-kol', gloss: 'to the voice', href: '/lexicon/H6963' },
        ],
      },
      {
        title: 'The plural of what is counted',
        body: 'Verse 3 puts sins in the plural and asks who could stand if they were kept. Verse 4 answers with a singular noun for forgiveness, set beside the preposition that names its owner.',
        lines: [
          { form: 'עֲוֺנוֹת', sound: 'av-not', gloss: 'iniquities', href: '/lexicon/H5771' },
          { form: 'יַעֲמֹד', sound: 'ya-a-mod', gloss: 'could stand', href: '/lexicon/H5975' },
          { form: 'עִמְּךָ', sound: 'im-kha', gloss: 'with you' },
          { form: 'הַסְּלִיחָה', sound: 'has-li-kha', gloss: 'the forgiveness', note: 'The article marks this forgiveness as the known and definite thing the psalm has been moving toward.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the preposition in מִמַּעֲמַקִּים tell you about the speaker\'s position?', answer: 'It marks the depths as the place from which the cry comes, so the prayer begins low and moves upward.' },
      { prompt: 'In verse 3, what is the difference between the number of the sins and the number of the forgiveness in verse 4?', answer: 'The sins are plural and indefinite, many and uncounted; the forgiveness is singular and definite, one known thing that belongs to the Lord.' },
      { prompt: 'What purpose does verse 4 give for forgiveness?', answer: 'The purpose clause says forgiveness is given so that the Lord may be feared.' },
    ],
  },
  {
    slug: 'exg2-jer31-heart',
    title: 'I will write it on their heart',
    aim: 'Read Jeremiah 31:31–34 closely enough to see how the Hebrew builds the contrast between the broken covenant and the new one, and what the writing on the heart actually changes.',
    practices: ['Read verses 31–34 aloud in Hebrew twice, then once in your own language. Mark where the word for covenant appears.', 'List every first-person form where the LORD speaks of himself. Note what he says he will do in each one.'],
    passage: { reference: 'Jeremiah 31:31–34', href: '/word/read?book=Jeremiah&chapter=31&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'From teaching to knowing', body: 'Verse 34 says no one will teach a neighbor to know the LORD, because all will know him. The verb for teach is the piel of the root for learning, and it is set against the simple verb for knowing that follows. The point is not that instruction becomes worthless but that the knowledge the covenant requires will no longer depend on one person passing it to another. The same verb for knowing appears in the imperative the people once spoke to each other and in the promise that all will know. The evidence is the repeated root across the verse, from the imperative to the imperfect, with the phrase from the least of them to the greatest marking the range.' },
    ],
    steps: [
      {
        title: 'A covenant that is cut',
        body: 'The promise opens with a participle of coming and a verb of cutting. Hebrew makes a covenant by cutting, and the same verb carries through all three verses.',
        lines: [
          { form: 'יָמִים בָּאִים', sound: 'ya-mim ba-im', gloss: 'days are coming' },
          { form: 'וְכָרַתִּי', sound: 've-kha-ra-ti', gloss: 'and I will cut', note: 'The subject is the LORD himself. He is the one who initiates the covenant.' },
          { form: 'בְּרִית חֲדָשָׁה', sound: 'be-rit kha-da-sha', gloss: 'a new covenant' },
        ],
      },
      {
        title: 'The covenant they broke',
        body: 'Verse 32 names the earlier covenant and then names who broke it. The contrast is not between two documents but between two responses.',
        lines: [
          { form: 'הֵפֵרוּ', sound: 'he-fe-ru', gloss: 'they broke', href: '/lexicon/H6565' },
          { form: 'בְּרִיתִי', sound: 'be-ri-ti', gloss: 'my covenant' },
          { form: 'בָּעַלְתִּי', sound: 'ba-al-ti', gloss: 'I was husband to them' },
        ],
      },
      {
        title: 'Given and written',
        body: 'In verse 33 the new covenant is described with two verbs of the LORD\'s action: giving and writing. Both reach inside the person.',
        lines: [
          { form: 'נָתַתִּי', sound: 'na-ta-ti', gloss: 'I have given' },
          { form: 'בְּקִרְבָּם', sound: 'be-kir-bam', gloss: 'within them' },
          { form: 'אֶכְתֲּבֶנָּה', sound: 'ekh-ta-ven-na', gloss: 'I will write it', note: 'The suffix on the verb points back to the instruction just named. The writing has a stated object.' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 32, who is named as the one who broke the covenant, and what does the pronoun stress?', answer: 'The people are named: they broke it. The emphatic pronoun before the verb stresses that they, not the LORD, broke the covenant, and the suffixed form my covenant makes the breach personal to him.' },
      { prompt: 'What two actions of the LORD describe the new covenant in verse 33, and where do they land?', answer: 'He gives his instruction within them and writes it on their heart. Both actions reach inside the person rather than remaining external.' },
      { prompt: 'In verse 34, what reason is given for the universal knowledge of the LORD?', answer: 'The verse grounds it in the LORD\'s own declaration that he will forgive their iniquity and no longer remember their sin.' },
    ],
  },
  {
    slug: 'exg2-ezek37-breath',
    title: 'The breath of life in the valley',
    aim: 'Read Ezekiel 37:4–6 closely enough to see how the command, the promise, and the name of the LORD hold the scene together, and to carry that precision into your teaching.',
    practices: ['Read verses 4 to 6 aloud twice, once slowly, and mark where the speaker changes from the prophet to the Lord.', 'List every form of רוּחַ in these verses and note what each one is promised to do.'],
    passage: { reference: 'Ezekiel 37:4–6', href: '/word/read?book=Ezekiel&chapter=37&translation=ESV' },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      { title: 'One word, two moments', body: 'רוּחַ appears twice in these verses, and the two occurrences frame the promise. In verse 5 the Lord says he is bringing רוּחַ into them, and in verse 6 he says he will put רוּחַ in them, each time followed by the same promise, וִחְיִיתֶם. The word itself is unmarked for gender in the text before you, so let the context carry the sense: breath that gives life to a body. The repetition is the point. The same gift is announced and then restated as the goal of everything the Lord lists in verse 6, so the sinews, flesh, and skin lead to the breath rather than replacing it. Read the two lines as one promise given twice.' },
    ],
    steps: [
      {
        title: 'The command given to the prophet',
        body: 'The Lord speaks, and the first thing the prophet receives is an imperative. Notice who is told to speak and to whom the speech is directed.',
        lines: [
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said' },
          { form: 'הִנָּבֵא', sound: 'hin-na-ve', gloss: 'prophesy', note: 'This imperative is niphal, so the prophet is not told to produce prophecy but to stand in the role of one who speaks on another\'s behalf.' },
          { form: 'עַל הָעֲצָמוֹת הָאֵלֶּה', sound: 'al ha-a-tsa-mot ha-el-le', gloss: 'upon these bones' },
        ],
      },
      {
        title: 'The word addressed to dry bones',
        body: 'The content of the prophecy is itself a command, and it is given to a crowd that cannot answer. The adjective marks their condition plainly.',
        lines: [
          { form: 'הָעֲצָמוֹת הַיְבֵשׁוֹת', sound: 'ha-a-tsa-mot ha-ye-ve-shot', gloss: 'the dry bones' },
          { form: 'שִׁמְעוּ', sound: 'shi-mu', gloss: 'hear', note: 'A plural imperative is addressed to the bones themselves, so the summons treats them as hearers before anything has been restored to them.' },
          { form: 'דְּבַר יְהוָה', sound: 'de-var a-do-nai', gloss: 'the word of the LORD' },
        ],
      },
      {
        title: 'What the Lord says he will do',
        body: 'The messenger formula introduces the Lord\'s own words, and the promise is carried by a participle and by sequential perfects that keep moving forward.',
        lines: [
          { form: 'כֹּה אָמַר אֲדֹנָי יְהוִה', sound: 'ko a-mar a-do-nay e-lo-him', gloss: 'thus says the Lord GOD' },
          { form: 'הִנֵּה אֲנִי מֵבִיא', sound: 'hin-ne a-nee me-vi', gloss: 'behold, I am bringing' },
          { form: 'רוּחַ', sound: 'ru-akh', gloss: 'breath', href: '/lexicon/H7307' },
          { form: 'וִחְיִיתֶם', sound: 'vi-khe-yi-tem', gloss: 'and you shall live', href: '/lexicon/H2421' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 4, what is the prophet told to do, and to whom is his speech directed?', answer: 'He is told הִנָּבֵא, prophesy, and his words are directed עַל הָעֲצָמוֹת הָאֵלֶּה, upon these bones.' },
      { prompt: 'What does the Lord say he is bringing in verse 5, and what follows it?', answer: 'He says הִנֵּה אֲנִי מֵבִיא רוּחַ, behold, I am bringing breath, and the result is וִחְיִיתֶם, and you shall live.' },
      { prompt: 'In verse 6, what comes before the gift of רוּחַ?', answer: 'Sinews, flesh, and skin are given and spread over them first, and then the Lord says וְנָתַתִּי רוּחַ, I will put breath.' },
    ],
  },
]
