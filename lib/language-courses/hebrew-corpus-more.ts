import type { CourseLesson } from './types'

export const hebrewCorpusMoreLessons: CourseLesson[] = [
  {
    slug: 'cor2-1kgs18-chain',
    title: 'The wayyiqtol chain at Carmel',
    aim: 'Trace how the narrative verbs of 1 Kings 18:17–20 carry the action forward, and see how a participle and a perfect stand apart from that chain.',
    practices: ['Read verses 17 and 20 aloud and mark each verb that begins with a waw and moves the story on.', 'Find the one verb in verse 18 that is a perfect and say why Elijah\'s denial is not part of the running sequence.'],
    passage: { reference: '1 Kings 18:17–20', href: '/word/read?book=1%20Kings&chapter=18&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Why the chain matters here', body: 'Hebrew narrative moves by wayyiqtol, and this passage shows the pattern plainly. In verse 17 וַיְהִי and וַיֹּאמֶר carry the scene forward, and in verse 20 וַיִּשְׁלַח and וַיִּקְבֹּץ report what Ahab did. Against that background the qal perfect עָכַרְתִּי in verse 18 stands out: Elijah\'s denial is a direct reply, not another link in the sequence. The qal active participle עֹכֵר in verse 17 works the same way, describing Ahab as the one who troubles Israel while the narrative waits on his words. Reading the chain first, then the forms outside it, shows you where the story runs and where a character speaks.' },
    ],
    steps: [
      {
        title: 'The chain begins',
        body: 'The scene opens with a string of wayyiqtol forms, each one pushing the action to the next beat. Read them in order and the plot moves without a pause.',
        lines: [
          { form: 'וַיְהִי', sound: 'va-ye-hi', gloss: 'and it happened', href: '/lexicon/H1961' },
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said', note: 'The same form opens countless scenes in Genesis and Jonah. Here it sets the time for Ahab\'s meeting with Elijah.' },
          { form: 'כִּרְאוֹת', sound: 'ki-rot', gloss: 'when he saw' },
        ],
      },
      {
        title: 'A participle and a perfect',
        body: 'Not every verb in the passage belongs to the chain. One describes Ahab as he speaks; another answers him directly.',
        lines: [
          { form: 'עֹכֵר', sound: 'o-kher', gloss: 'troubler (one who troubles)', href: '/lexicon/H5916' },
          { form: 'עָכַרְתִּי', sound: 'a-khar-ti', gloss: 'I have not troubled', note: 'A qal perfect first person. Elijah answers the accusation with a completed claim, not a new step in the story.' },
          { form: 'וַתֵּלֶךְ', sound: 'va-te-lekh', gloss: 'and you went' },
        ],
      },
      {
        title: 'Commands and their fulfilment',
        body: 'Elijah gives two commands, and verse 20 reports Ahab carrying them out with the same roots. Watch the imperative become wayyiqtol.',
        lines: [
          { form: 'שְׁלַח', sound: 'she-lakh', gloss: 'send' },
          { form: 'קְבֹץ', sound: 'ke-vots', gloss: 'gather', href: '/lexicon/H6908' },
          { form: 'וַיִּקְבֹּץ', sound: 'va-yik-bots', gloss: 'and he gathered' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form in verse 17 describes Ahab rather than narrating an action?', answer: 'עֹכֵר, a qal active participle meaning \'troubler\'.' },
      { prompt: 'What happens to Elijah\'s command קְבֹץ in verse 20?', answer: 'It is carried out: וַיִּקְבֹּץ reports that Ahab gathered the prophets.' },
      { prompt: 'Why is עָכַרְתִּי not part of the wayyiqtol chain?', answer: 'It is a qal perfect first person, Elijah\'s direct denial, not a narrative step.' },
    ],
  },
  {
    slug: 'cor2-judg4-fem',
    title: 'Deborah sends and rises: feminine wayyiqtol in Judges 4',
    aim: 'Read the narrative verbs of Judges 4:4–9 and see how qal wayyiqtol 3fs forms carry Deborah\'s actions, while participles and imperfects describe what is ongoing or promised.',
    practices: ['Read Judges 4:4–6 aloud and circle every verb whose subject is Deborah.', 'Compare the two participles in verses 4–5 with the wayyiqtol forms in verse 6 and say what each is doing.'],
    passage: { reference: 'Judges 4:4–9', href: '/word/read?book=Judges&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Participle and wayyiqtol side by side', body: 'Verse 5 has Deborah sitting, a qal active participle feminine singular, and verse 6 has her sending, a qal wayyiqtol 3fs. The participle holds a scene still; the wayyiqtol moves it forward. The same contrast appears in verse 9, where Barak is described as walking on the way with a qal active participle masculine singular, while Deborah\'s rising and going are wayyiqtol 3fs. Watch the verb shape, not only the subject, to see what is background and what is event.' },
    ],
    steps: [
      {
        title: 'Deborah described',
        body: 'Verses 4–5 do not narrate an action; they portray Deborah. Two qal active participles carry the description.',
        lines: [
          { form: 'שֹׁפְטָה', sound: 'sho-fe-ta', gloss: 'judging, she was judging Israel' },
          { form: 'יוֹשֶׁבֶת', sound: 'yo-she-vet', gloss: 'sitting, she sat under the palm of Deborah', note: 'A qal active participle feminine singular can describe ongoing activity. Here it presents Deborah as one who judges, not as one who judged once.' },
        ],
      },
      {
        title: 'Deborah acts',
        body: 'In verse 6 the narrative moves, and the verbs change shape. Each begins with the conjunction and a qal wayyiqtol 3fs.',
        lines: [
          { form: 'וַתִּשְׁלַח', sound: 'va-tish-lakh', gloss: 'and she sent' },
          { form: 'וַתִּקְרָא', sound: 'va-tik-ra', gloss: 'and she called for Barak' },
          { form: 'וַתֹּאמֶר', sound: 'va-to-mer', gloss: 'and she said to him' },
        ],
      },
      {
        title: 'Deborah answers and rises',
        body: 'Barak speaks first in verse 8, and his words are conditions. Deborah answers in verse 9, and the scene closes with two more wayyiqtol 3fs forms.',
        lines: [
          { form: 'וַתֹּאמֶר', sound: 'va-to-mer', gloss: 'and she said' },
          { form: 'וַתָּקָם', sound: 'va-ta-kom', gloss: 'and she rose' },
          { form: 'וַתֵּלֶך', sound: 'va-te-lekh', gloss: 'and she went with Barak to Kedesh' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form in verse 4 tells you Deborah\'s judging is presented as ongoing?', answer: 'שֹׁפְטָה, a qal active participle feminine singular.' },
      { prompt: 'What do the three verbs of verse 6 have in common?', answer: 'Each is a qal wayyiqtol 3fs with Deborah as subject: she sent, she called, she said.' },
      { prompt: 'In verse 8, is Barak\'s going a wayyiqtol?', answer: 'No. תֵּלְכִי is a qal imperfect 2fs inside his condition, and אֵלֵךְ is a qal imperfect 1cs.' },
    ],
  },
  {
    slug: 'cor2-ps24-construct',
    title: 'The earth is the LORD\'s',
    aim: 'Read Psalm 24:1–2 as a claim about who owns the world, and learn to spot a construct chain and a suffix that points back to the earth.',
    practices: ['Read verse 1 aloud and mark the two nouns that are joined to a following word: וּמְלוֹאָהּ and וְיֹשְׁבֵי.', 'Find the two suffixes in verse 2 that both refer to the earth, and say what each verb says the LORD did to it.'],
    passage: { reference: 'Psalms 24:1–2', href: '/word/read?book=Psalms&chapter=24&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Two nouns, one owner', body: 'A construct chain joins two nouns so tightly that only the last one may take the definite article. In verse 1 you see this twice: וּמְלוֹאָהּ is construct and carries a suffix rather than the article, and וְיֹשְׁבֵי is construct plural attached to the following word. The absolute nouns הָאָרֶץ and תֵּבֵל stand first, and the construct forms lean on them. Read the pair as one thought: the earth and its fullness, the world and its dwellers. The claim of the verse is not two claims but one, stated twice for weight.' },
    ],
    steps: [
      {
        title: 'Whose the earth is',
        body: 'The psalm opens with a title line, then names the owner. Watch how the nouns are bound together.',
        lines: [
          { form: 'לַיהוָה', sound: 'la-do-nai', gloss: 'to the LORD, belonging to the LORD', href: '/lexicon/H3068' },
          { form: 'הָאָרֶץ', sound: 'ha-a-rets', gloss: 'the earth', href: '/lexicon/H776' },
          { form: 'וּמְלוֹאָהּ', sound: 'u-mlo-a', gloss: 'and its fullness, and all that fills it', note: 'The noun is in the construct state and carries a suffix, so it leans on the earth just named: the fullness that belongs to it.', href: '/lexicon/H4393' },
        ],
      },
      {
        title: 'The world and those who live in it',
        body: 'The second half of the verse repeats the claim with a second pair of nouns.',
        lines: [
          { form: 'תֵּבֵל', sound: 'te-vel', gloss: 'the world' },
          { form: 'וְיֹשְׁבֵי', sound: 've-yo-she-vey', gloss: 'and those who dwell in it', note: 'This is a qal active participle in the construct state, plural, joined to the word that follows. It names the people as dwellers, not as an action happening now.' },
        ],
      },
      {
        title: 'What the LORD did to the earth',
        body: 'Verse 2 gives the reason for the claim: the one who owns the earth is the one who set it in place.',
        lines: [
          { form: 'יְסָדָהּ', sound: 'ye-sa-da', gloss: 'he founded it', href: '/lexicon/H3245' },
          { form: 'יְכוֹנְנֶהָ', sound: 'ye-kho-ne-ne-ha', gloss: 'he established it', href: '/lexicon/H3559' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 1, which word is in the construct state and carries a suffix?', answer: 'וּמְלוֹאָהּ, glossed \'and its fullness\' — the fullness belonging to the earth.' },
      { prompt: 'What do the suffixes on יְסָדָהּ and יְכוֹנְנֶהָ point to?', answer: 'The earth. Both verbs say what the LORD did to it: he founded it and established it.' },
      { prompt: 'Is וְיֹשְׁבֵי a finite verb?', answer: 'No. It is a qal active participle, plural and construct, naming \'those who dwell\' in the world.' },
    ],
  },
  {
    slug: 'cor2-prov1-construct',
    title: 'Fear of the LORD as a construct chain',
    aim: 'Learn to read a Hebrew construct chain by meeting the opening of Proverbs, where the fear of the LORD is bound to the beginning of knowledge.',
    practices: ['Read Proverbs 1:7 aloud and mark every word that is joined tightly to the word after it.', 'Copy the construct pairs in verses 7 and 8 and write a plain English gloss under each pair.'],
    passage: { reference: 'Proverbs 1:7–9', href: '/word/read?book=Proverbs&chapter=1&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Why the chain matters here', body: 'The construct chain joins two nouns into one unit of meaning, and the first noun is the one that is defined by the second. In יִרְאַת יְהוָה the fear is not a general dread but a fear defined by the LORD himself. The same shape appears in רֵאשִׁית דָּעַת, where the beginning belongs to knowledge. Notice that the chain does not need the word of or an article to hold it together; the bound form of the first noun does that work. When you meet a construct noun, look to the right for the word that completes it.' },
    ],
    steps: [
      {
        title: 'The first link of the chain',
        body: 'A construct noun cannot stand alone. It leans on the word that follows, and the two together make one idea.',
        lines: [
          { form: 'יִרְאַת', sound: 'yir-at', gloss: 'fear of', note: 'This noun is in the construct state, so it is waiting for its partner.', href: '/lexicon/H3374' },
          { form: 'יִרְאַת יְהוָה', sound: 'yir-at a-do-nai', gloss: 'the fear of the LORD' },
          { form: 'רֵאשִׁית', sound: 're-shit', gloss: 'beginning of' },
        ],
      },
      {
        title: 'The second link',
        body: 'The chain continues with a second construct noun. The absolute noun at the end carries the weight of the whole phrase.',
        lines: [
          { form: 'רֵאשִׁית דָּעַת', sound: 're-shit da-at', gloss: 'the beginning of knowledge' },
          { form: 'דָּעַת', sound: 'da-at', gloss: 'knowledge' },
          { form: 'חָכְמָה', sound: 'kha-khe-ma', gloss: 'wisdom', href: '/lexicon/H2451' },
        ],
      },
      {
        title: 'A chain in the household',
        body: 'Verse 8 uses the same shape for instruction that comes from a parent. The construct noun is bound to the noun with its pronoun suffix.',
        lines: [
          { form: 'מוּסַר', sound: 'mu-sar', gloss: 'discipline of', href: '/lexicon/H4148' },
          { form: 'מוּסַר אָבִיךָ', sound: 'mu-sar a-vi-kha', gloss: 'the discipline of your father' },
          { form: 'תּוֹרַת', sound: 'to-rat', gloss: 'instruction of', href: '/lexicon/H8451' },
          { form: 'תּוֹרַת אִמֶּךָ', sound: 'to-rat im-me-kha', gloss: 'the instruction of your mother' },
        ],
      },
    ],
    checks: [
      { prompt: 'In the phrase יִרְאַת יְהוָה, which word is in the construct state?', answer: 'יִרְאַת is the construct form, and יְהוָה completes the chain.' },
      { prompt: 'What does the chain רֵאשִׁית דָּעַת mean as a unit?', answer: 'The beginning of knowledge.' },
      { prompt: 'In verse 8, what two things does the son are told to hear and not abandon?', answer: 'The discipline of his father and the instruction of his mother.' },
    ],
  },
  {
    slug: 'cor2-ps19-article',
    title: 'The heavens speak',
    aim: 'Read Psalm 19:2–5 and learn how the definite article marks the heavens and the earth, and how participles and finite verbs carry the speech of creation.',
    practices: ['Read verses 2 and 3 aloud twice, once for the nouns and once for the verbs.', 'Find every form in the passage that begins with the article and say what it names.'],
    passage: { reference: 'Psalms 19:2–5', href: '/word/read?book=Psalms&chapter=19&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'The article and the two witnesses', body: 'The article appears on the two great subjects of the opening: הַשָּׁמַיִם and הָרָקִיעַ. It marks them as the heavens and expanse everyone knows, not some heaven in general. The same marking returns in verse 5 with הָאָרֶץ, the earth that receives the line. Notice the movement: the speech begins above, in the definite heavens, and ends below, across the definite earth. The article quietly ties the two ends of the psalm\'s picture together, so the reader hears one sky speaking to one world.' },
      { title: 'Which numbering this lesson uses', body: 'The verse numbers here are the Hebrew ones, where the superscription counts as verse 1. Psalm 19:2–5 therefore corresponds to English 19:1–4, from "The heavens declare the glory of God" through "Their line has gone out through all the earth." The corpus and the Hebrew text follow the same Hebrew numbering, so the words quoted below sit in the verses cited.' },
    ],
    steps: [
      {
        title: 'The heavens and the expanse',
        body: 'The psalm opens with two subjects, each marked by the article. Watch what each one does.',
        lines: [
          { form: 'הַשָּׁמַיִם', sound: 'ha-sha-ma-yim', gloss: 'the heavens', note: 'The article makes these the known heavens, the ones you see overhead.' },
          { form: 'מְסַפְּרִים', sound: 'me-sap-rim', gloss: 'are recounting' },
          { form: 'הָרָקִיעַ', sound: 'ha-ra-ki-a', gloss: 'the expanse', href: '/lexicon/H7549' },
        ],
      },
      {
        title: 'Day to day, night to night',
        body: 'Verse 3 pairs each period of time with itself and gives each pair its own verb.',
        lines: [
          { form: 'יוֹם', sound: 'yom', gloss: 'day', href: '/lexicon/H3117' },
          { form: 'לְיוֹם', sound: 'le-yom', gloss: 'to day', href: '/lexicon/H3117' },
          { form: 'יַבִּיעַ', sound: 'ya-bi-a', gloss: 'pours out' },
          { form: 'יְחַוֶּה', sound: 'ye-khav-ve', gloss: 'declares' },
        ],
      },
      {
        title: 'No speech, yet a voice',
        body: 'Verse 4 denies the words and then grants the sound. Verse 5 sends the line out to the whole earth.',
        lines: [
          { form: 'נִשְׁמָע', sound: 'nish-ma', gloss: 'heard' },
          { form: 'קוֹלָם', sound: 'ko-lam', gloss: 'their voice', href: '/lexicon/H6963' },
          { form: 'יָצָא', sound: 'ya-tsa', gloss: 'has gone out', href: '/lexicon/H3318' },
          { form: 'הָאָרֶץ', sound: 'ha-a-rets', gloss: 'the earth', href: '/lexicon/H776' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which two subjects in verse 2 carry the definite article?', answer: 'הַשָּׁמַיִם and הָרָקִיעַ, the heavens and the expanse.' },
      { prompt: 'What does the suffix on קוֹלָם refer to?', answer: 'The heavens and the expanse, whose voice is not heard.' },
      { prompt: 'Which verb in verse 5 is a qal perfect, and what does it report?', answer: 'יָצָא, reporting that their line has gone out.' },
    ],
  },
  {
    slug: 'cor2-isa6-abs',
    title: 'Hearing that will not understand',
    aim: 'Learn to read the infinitive absolute beside its finite verb, and to see how Isaiah 6:8-10 pairs commanded hearing with refused understanding.',
    practices: ['Read Isaiah 6:9 aloud and mark the two places where the same verb appears twice in a row.', 'Copy the three hiphil imperatives of verse 10 and note what each one commands.'],
    passage: { reference: 'Isaiah 6:8–10', href: '/word/read?book=Isaiah&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Why the infinitive absolute matters here', body: 'Hebrew can place an infinitive absolute directly before or after a finite verb of the same root. The infinitive does not add a new action; it intensifies the one already there. In verse 9 you see this twice: the imperative to hear is followed by the infinitive of the same root, and the imperative to see is followed by the infinitive of its root. The effect is a command that cannot be mistaken for a suggestion. The tragedy of the verse is that the emphatic hearing is paired with a jussive that forbids understanding. The people will indeed hear, and that hearing will not lead them to discern. Read the doubled forms slowly; they carry the weight of the whole sentence.' },
    ],
    steps: [
      {
        title: 'The doubled command',
        body: 'In verse 9 the command to hear is followed at once by the same verb in another form. The pair is one strong, deliberate command.',
        lines: [
          { form: 'שִׁמְעוּ', sound: 'shi-mu', gloss: 'hear, you plural' },
          { form: 'שָׁמוֹעַ', sound: 'sha-mo-a', gloss: 'hearing, indeed hearing', note: 'The infinitive absolute stands beside the imperative and strengthens it. Read the two together as one emphatic command.' },
          { form: 'וְאַל תָּבִינוּ', sound: 've-al ta-vi-nu', gloss: 'and do not understand' },
        ],
      },
      {
        title: 'Seeing and not knowing',
        body: 'The second half of verse 9 repeats the pattern with a different verb. The same shape carries the same force.',
        lines: [
          { form: 'וּרְאוּ', sound: 'u-ru', gloss: 'and see, you plural', href: '/lexicon/H7200' },
          { form: 'רָאוֹ', sound: 'ra-o', gloss: 'seeing, indeed seeing', href: '/lexicon/H7200' },
          { form: 'וְאַל תֵּדָעוּ', sound: 've-al te-de-u', gloss: 'and do not know' },
        ],
      },
      {
        title: 'Three commands of verse 10',
        body: 'Verse 10 turns from the people\'s ears to their whole way of perceiving. Three hiphil imperatives are given to the prophet.',
        lines: [
          { form: 'הַשְׁמֵן', sound: 'hash-men', gloss: 'make fat', note: 'A hiphil imperative: the prophet is told to bring about the condition, not merely to describe it.' },
          { form: 'הַכְבֵּד', sound: 'hakh-bed', gloss: 'make heavy' },
          { form: 'הָשַׁע', sound: 'ha-sha', gloss: 'smear over, close up' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 9, which two verbs are each followed by their own infinitive absolute?', answer: 'Hearing (שִׁמְעוּ with שָׁמוֹעַ) and seeing (וּרְאוּ with רָאוֹ).' },
      { prompt: 'What stem are the three imperatives of verse 10, and what does that stem signal here?', answer: 'They are hiphil imperatives, telling the prophet to bring about the condition: make fat, make heavy, smear over.' },
      { prompt: 'What follows the command to hear in verse 9?', answer: 'A negative jussive: and do not understand.' },
    ],
  },
  {
    slug: 'cor2-deut6-suffix',
    title: 'Suffixes on heart, soul, and strength',
    aim: 'Read the three suffixed nouns in Deuteronomy 6:5 and the suffixed heart in verse 6, and see how each suffix ties the command to the one who hears it.',
    practices: ['Copy out the three phrases of verse 5 that begin with all, and underline the ending of each noun.', 'Say verse 6 aloud twice, once with the relative clause and once without it, and notice what the suffix on heart does each time.'],
    passage: { reference: 'Deuteronomy 6:5–6', href: '/word/read?book=Deuteronomy&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Why the suffix matters', body: 'The three nouns of verse 5 share one ending, and verse 6 repeats it on heart. The suffix is second person masculine singular, so the command is not addressed to people in general but to each hearer: your heart, your soul, your much. The same ending appears on the participle מְצַוְּךָ, where God is the one commanding you. Read the verse with the suffixes in view and the love command becomes personal at every point. Compare the way Genesis and Jonah speak of the heart and the soul of a single person, and you will see the same pattern of a noun in construct with a suffix.' },
    ],
    steps: [
      {
        title: 'Three nouns, one owner',
        body: 'Verse 5 piles up three nouns, and each one carries the same ending. That ending is a pronominal suffix for the second person masculine singular, so each noun is claimed by the one being addressed.',
        lines: [
          { form: 'לְבָבְךָ', sound: 'le-va-ve-kha', gloss: 'your heart', note: 'The noun is singular and in the construct state, and the suffix for your stands on its end.', href: '/lexicon/H3824' },
          { form: 'נַפְשְׁךָ', sound: 'naf-she-kha', gloss: 'your soul' },
          { form: 'מְאֹדֶךָ', sound: 'me-o-de-kha', gloss: 'your much, your abundance', href: '/lexicon/H3966' },
        ],
      },
      {
        title: 'The verb that carries the command',
        body: 'The command opens with a form built from the conjunction and a qal sequential perfect. It looks back to what God has done and forward to what Israel will do, and the same pattern returns in verse 6.',
        lines: [
          { form: 'וְאָהַבְתָּ', sound: 've-a-hav-ta', gloss: 'and you shall love' },
          { form: 'וְהָיוּ', sound: 've-ha-yu', gloss: 'and they shall be', note: 'Here the ending is third person plural, because the subject is the words.', href: '/lexicon/H1961' },
        ],
      },
      {
        title: 'The words on the heart',
        body: 'Verse 6 turns from loving to keeping. The words God commands are to rest upon the heart, and the heart is again marked as yours.',
        lines: [
          { form: 'הַדְּבָרִים', sound: 'had-va-rim', gloss: 'the words' },
          { form: 'מְצַוְּךָ', sound: 'me-tsav-ve-kha', gloss: 'commanding you' },
          { form: 'עַל לְבָבֶךָ', sound: 'al le-va-ve-kha', gloss: 'upon your heart' },
        ],
      },
    ],
    checks: [
      { prompt: 'What person and number do the suffixes on לְבָבְךָ, נַפְשְׁךָ, and מְאֹדֶךָ share?', answer: 'Second person masculine singular, so each noun is claimed by the one addressed.' },
      { prompt: 'In verse 6, what is the relation of the words to the heart?', answer: 'They are to be upon your heart, as the phrase עַל לְבָבֶךָ states.' },
      { prompt: 'Which form in verse 6 is a participle, and what does it mean here?', answer: 'מְצַוְּךָ, a piel active participle with a suffix, meaning commanding you.' },
    ],
  },
  {
    slug: 'cor2-num6-bless',
    title: 'The priestly blessing and its jussives',
    aim: 'Read the three lines of the priestly blessing and see how each verb is a jussive, a form that asks for something to happen, and how each one is aimed at the person addressed.',
    practices: ['Read Numbers 6:24–26 aloud and mark every verb.', 'Find the three forms that carry a suffix and say whom each suffix points to.'],
    passage: { reference: 'Numbers 6:24–26', href: '/word/read?book=Numbers&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Why jussive, not ordinary future', body: 'Every verb in these three verses is a jussive, the form used for a wish or a request rather than a plain statement about the future. You can see it in the shortened shapes: יָאֵר and יִשָּׂא and וְיָשֵׂם each drop something that the ordinary imperfect would carry. The priest is not predicting what the LORD will do; he is asking that he do it. That is why the blessing is spoken over the people and not merely about them. The suffixes keep the request personal: you are blessed, you are kept, you are shown a face. Compare the way a request is phrased elsewhere in narrative, where a speaker asks for something to happen, and you will hear the same tone here.' },
    ],
    steps: [
      {
        title: 'The first line: bless and keep',
        body: 'The blessing opens with two jussives, one piel and one qal. Both carry a suffix that points to the one being blessed.',
        lines: [
          { form: 'יְבָרֶכְךָ', sound: 'ye-va-rekh-kha', gloss: 'may he bless you', note: 'This is a piel jussive, the intensive stem, and the suffix on the end is second person masculine singular.', href: '/lexicon/H1288' },
          { form: 'וְיִשְׁמְרֶךָ', sound: 've-yish-me-re-kha', gloss: 'and may he keep you' },
          { form: 'יְהוָה', sound: 'a-do-nai', gloss: 'the LORD', href: '/lexicon/H3068' },
        ],
      },
      {
        title: 'The second line: light and grace',
        body: 'Here the verb for shining is hiphil, the causative stem: the LORD causes his face to give light. The second verb returns to qal.',
        lines: [
          { form: 'יָאֵר', sound: 'ya-er', gloss: 'may he cause to shine', note: 'A hiphil jussive. The stem is causative, so the LORD is the one who makes the light come.', href: '/lexicon/H215' },
          { form: 'פָּנָיו', sound: 'pa-nav', gloss: 'his face' },
          { form: 'אֵלֶיךָ', sound: 'e-ley-kha', gloss: 'toward you', href: '/lexicon/H413' },
          { form: 'וִיחֻנֶּךָּ', sound: 'vi-khun-ne-ka', gloss: 'and may he be gracious to you' },
        ],
      },
      {
        title: 'The third line: lift and set',
        body: 'The last line has two qal jussives, and the second one has no suffix. Its object is the noun peace.',
        lines: [
          { form: 'יִשָּׂא', sound: 'yis-sa', gloss: 'may he lift up' },
          { form: 'פָּנָיו', sound: 'pa-nav', gloss: 'his face' },
          { form: 'וְיָשֵׂם', sound: 've-ya-sem', gloss: 'and may he set' },
          { form: 'שָׁלוֹם', sound: 'sha-lom', gloss: 'peace' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb in verse 25 is in the hiphil stem, and what does that stem add to the meaning?', answer: 'יָאֵר, may he cause to shine. The hiphil is causative, so the LORD is the one who makes his face give light.' },
      { prompt: 'Which verb in verse 26 has no pronominal suffix, and what is its object?', answer: 'וְיָשֵׂם, and may he set. Its object is שָׁלוֹם, peace.' },
      { prompt: 'What person do the suffixes on יְבָרֶכְךָ and אֵלֶיךָ share?', answer: 'Both are second person masculine singular, pointing to the one being blessed.' },
    ],
  },
  {
    slug: 'cor2-ps121-part',
    title: 'The keeper who does not slumber',
    aim: 'Learn to read the participle and the yiqtol in Psalm 121:1–4, and to hear how the psalm moves from your lifted eyes to the keeper of Israel.',
    practices: ['Read verses 1–2 aloud and mark who acts in each line: the speaker, then the LORD.', 'Read verses 3–4 and circle every form that names the keeper\'s action.'],
    passage: { reference: 'Psalms 121:1–4', href: '/word/read?book=Psalms&chapter=121&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Participle and yiqtol side by side', body: 'In verse 4 the same root appears twice in different shapes. שׁוֹמֵר is a qal active participle: it names the keeper as the one who is keeping. יָנוּם and יִישָׁן are qal imperfects: they say what he will not do. The participle gives you the person; the imperfects deny the actions. Read together, the line says the keeper is there and that slumber and sleep do not belong to him. The same contrast returns in verse 3, where the jussive יָנוּם asks that your keeper not slumber, and verse 4 answers with the plain imperfect לֹא יָנוּם. The psalm first prays it, then declares it.' },
    ],
    steps: [
      {
        title: 'The help that comes',
        body: 'The psalm opens with the speaker\'s own voice and a question, then answers it at once.',
        lines: [
          { form: 'אֶשָּׂא', sound: 'es-sa', gloss: 'I lift up' },
          { form: 'יָבֹא', sound: 'ya-vo', gloss: 'will come', href: '/lexicon/H935' },
          { form: 'עֶזְרִי', sound: 'ez-ri', gloss: 'my help', href: '/lexicon/H5828' },
        ],
      },
      {
        title: 'The maker of heaven and earth',
        body: 'The answer to the question is a person, described by what he does.',
        lines: [
          { form: 'עֹשֵׂה', sound: 'o-se', gloss: 'maker of', note: 'A qal active participle. It describes the LORD as the one whose work is making, joined here to שָׁמַיִם וָאָרֶץ.' },
          { form: 'שָׁמַיִם', sound: 'sha-ma-yim', gloss: 'heaven' },
          { form: 'וָאָרֶץ', sound: 'va-a-rets', gloss: 'and earth', href: '/lexicon/H776' },
        ],
      },
      {
        title: 'The keeper who watches your foot',
        body: 'Verse 3 turns to address you directly, and the keeper appears as a participle.',
        lines: [
          { form: 'יִתֵּן', sound: 'yi-ten', gloss: 'may he give' },
          { form: 'לַמּוֹט', sound: 'la-mot', gloss: 'to shaking', href: '/lexicon/H4132' },
          { form: 'שֹׁמְרֶךָ', sound: 'sho-me-re-kha', gloss: 'your keeper', note: 'A qal active participle with a second person masculine singular suffix. The one who keeps is named by this participle, and the suffix makes the keeping personal to you.' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 2, what kind of form is עֹשֵׂה, and what does it tell you about the LORD?', answer: 'It is a qal active participle, so the LORD is described as the one who makes heaven and earth.' },
      { prompt: 'Verse 3 has יָנוּם as a jussive, and verse 4 has יָנוּם as an imperfect. How does the sense differ?', answer: 'In verse 3 it follows אַל and expresses a wish that your keeper not slumber; in verse 4 it is a plain statement that the keeper of Israel does not slumber.' },
      { prompt: 'Which form in verse 4 names the keeper himself rather than his action?', answer: 'שׁוֹמֵר, a qal active participle, \'keeper\', here of Israel.' },
    ],
  },
  {
    slug: 'cor2-jer31-cov',
    title: 'The new covenant formula and the object marker',
    aim: 'Read the covenant promise of Jeremiah 31:31–34 and learn to recognise the object marker, the verb for making a covenant, and the promise formula \'I will be their God\'.',
    practices: ['Read v31 aloud and find the two places where the object marker stands before a name.', 'Copy v33 and mark every form of the verb \'to be\'.', 'Say the promise \'I will be their God and they shall be my people\' from memory, then check it against v33.'],
    passage: { reference: 'Jeremiah 31:31–34', href: '/word/read?book=Jeremiah&chapter=31&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Perfect and imperfect in one promise', body: 'In v33 the promise holds several verb forms side by side: נָתַתִּי and וְהָיִיתִי are qal perfect first person singular, while אֶכְרֹת and אֶכְתֲּבֶנָּה are qal imperfect first person singular. The perfect forms present God\'s action as settled; the imperfect forms present what he will yet do. The same chapter that looks back to the covenant at Sinai (v32, כָּרַתִּי) also looks forward to a covenant still to be cut (v33, אֶכְרֹת). Reading the forms in order shows the movement: what God has done grounds what he promises to do.' },
    ],
    steps: [
      {
        title: 'Cutting a covenant',
        body: 'Hebrew makes a covenant with the verb \'to cut\'. The same verb carries the promise from the past into the future.',
        lines: [
          { form: 'וְכָרַתִּי', sound: 've-kha-ra-ti', gloss: 'and I will cut (a covenant)', note: 'A qal sequential perfect, first person singular: the speaker binds himself to act.', href: '/lexicon/H3772' },
          { form: 'כָּרַתִּי', sound: 'ka-ra-ti', gloss: 'I cut (a covenant with their fathers)', href: '/lexicon/H3772' },
          { form: 'אֶכְרֹת', sound: 'ekh-rot', gloss: 'I will cut (with the house of Israel)', href: '/lexicon/H3772' },
        ],
      },
      {
        title: 'The marker before a definite object',
        body: 'One small word stands before a definite object. Watch where it appears and where it does not.',
        lines: [
          { form: 'אֶת בֵּית יִשְׂרָאֵל', sound: 'et beyt yis-ra-el', gloss: 'the house of Israel (as object)', note: 'Two words side by side in v31: the marker plus the name it marks.' },
          { form: 'אֶת תּוֹרָתִי', sound: 'et to-ra-ti', gloss: 'my instruction (as object)' },
          { form: 'אֶת יְהוָה', sound: 'et a-do-nai', gloss: 'the LORD (as object of knowing)' },
        ],
      },
      {
        title: 'The promise formula',
        body: 'The heart of the new covenant is a short sentence with \'to be\' on both sides.',
        lines: [
          { form: 'וְהָיִיתִי', sound: 've-ha-yi-ti', gloss: 'and I will be', href: '/lexicon/H1961' },
          { form: 'יִהְיוּ', sound: 'yi-he-yu', gloss: 'they will be', href: '/lexicon/H1961' },
          { form: 'לֵאלֹהִים', sound: 'le-lo-heem', gloss: 'as God (to them)', href: '/lexicon/H430' },
        ],
      },
    ],
    checks: [
      { prompt: 'In v31, what does God say he will cut, and for whom?', answer: 'A new covenant with the house of Israel and with the house of Judah.' },
      { prompt: 'In v33, where does God put his instruction, and where does he write it?', answer: 'He gives it within them and writes it on their heart.' },
      { prompt: 'According to v34, who will know the LORD?', answer: 'All of them, from the least to the greatest.' },
    ],
  },
  {
    slug: 'cor2-ezek37-ruach',
    title: 'The hand of the LORD and the breath in the valley',
    aim: 'Learn to read the wayyiqtol chain that carries Ezekiel\'s vision forward, and to hear how רוּחַ works in this passage as the spirit or breath that gives life.',
    practices: ['Read Ezekiel 37:1-2 aloud and mark each wayyiqtol form you meet.', 'Say the wayyiqtol forms of verse 1 in order, then give each one its gloss in this scene.'],
    passage: { reference: 'Ezekiel 37:1–6', href: '/word/read?book=Ezekiel&chapter=37&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Why the chain matters', body: 'Hebrew narrative often strings wayyiqtol forms together to move a story forward, and Ezekiel 37:1-2 does exactly that. After the opening perfect הָיְתָה, the actions arrive one after another: וַיּוֹצִאֵנִי, וַיְנִיחֵנִי. Each form carries the conjunction and the narrative tense, so the reader hears a sequence rather than a list. Compare the way Jonah\'s story moves with wayyiqtol forms such as וַיֹּאמֶר, which you have already met. In this vision the chain is not merely grammatical: it enacts the LORD\'s control, carrying the prophet out and setting him down in the valley. When you read the chain aloud, let each link depend on the one before it.' },
    ],
    steps: [
      {
        title: 'The vision moves by wayyiqtol',
        body: 'The narrative advances with wayyiqtol forms, each one adding the next action. Watch the hand of the LORD carry the prophet from place to place.',
        lines: [
          { form: 'הָיְתָה', sound: 'ha-ye-ta', gloss: 'it was, it came to be', href: '/lexicon/H1961' },
          { form: 'וַיּוֹצִאֵנִי', sound: 'va-yo-tsi-e-ni', gloss: 'and he brought me out', note: 'A hiphil wayyiqtol with a suffix for me: the LORD is the one who causes the prophet to go out.', href: '/lexicon/H3318' },
          { form: 'וַיְנִיחֵנִי', sound: 'va-ye-ni-khe-ni', gloss: 'and he set me down', href: '/lexicon/H5117' },
        ],
      },
      {
        title: 'Spirit and breath',
        body: 'רוּחַ appears in verse 1 as the agency by which the prophet is carried, and again in verse 5 as what the LORD will put into the bones. The same word serves both scenes.',
        lines: [
          { form: 'בְרוּחַ', sound: 've-ru-akh', gloss: 'by the spirit', href: '/lexicon/H7307' },
          { form: 'רוּחַ', sound: 'ru-akh', gloss: 'breath, spirit', note: 'In verse 5 the LORD promises to bring רוּחַ into the bones, and the next verse names life as the result.', href: '/lexicon/H7307' },
          { form: 'מֵבִיא', sound: 'me-vi', gloss: 'bringing', href: '/lexicon/H935' },
        ],
      },
      {
        title: 'From promise to life',
        body: 'The speech turns on sequential perfect forms that list what the LORD will do, one action after another, ending in life and knowledge.',
        lines: [
          { form: 'וִחְיִיתֶם', sound: 'vi-khe-yi-tem', gloss: 'and you shall live', href: '/lexicon/H2421' },
          { form: 'וִידַעְתֶּם', sound: 'vi-da-e-tem', gloss: 'and you shall know' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 1, which form tells you that the LORD is the one causing the prophet to go out?', answer: 'וַיּוֹצִאֵנִי, a hiphil wayyiqtol with a suffix for me.' },
      { prompt: 'What does the LORD promise to bring into the bones in verse 5?', answer: 'רוּחַ, breath or spirit, and the result is life.' },
      { prompt: 'Which form closes verses 5 and 6 and frames the promise of life?', answer: 'וִחְיִיתֶם, and you shall live.' },
    ],
  },
  {
    slug: 'cor2-zech4-construct',
    title: 'Not by might: construct chains and paired negation',
    aim: 'Read Zechariah 4:6–8 by noticing two things: the construct chain, and the doubled negation that clears the ground before the positive word.',
    practices: ['Read verse 6 aloud and mark each construct noun. Say what belongs to what.', 'Find the two negated phrases in verse 6 and the positive phrase that follows them.'],
    passage: { reference: 'Zechariah 4:6–8', href: '/word/read?book=Zechariah&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Construct nouns in this passage', body: 'A construct noun is the first half of a chain. דְּבַר in verse 6 and again in verse 8 is such a form, and each time יְהוָה completes it: the word belongs to the LORD. The same shape appears in הַר הַגָּדוֹל in verse 7, where the adjective follows a construct noun and describes it. Compare a chain you have met before, the opening of Jonah, where the word of the LORD also comes to a prophet. Reading the pair as one unit keeps you from treating the first noun as standing alone.' },
    ],
    steps: [
      {
        title: 'The word that belongs to the LORD',
        body: 'A construct noun leans on the word after it. The pair reads as one unit, and the second word names the owner or source.',
        lines: [
          { form: 'דְּבַר', sound: 'de-var', gloss: 'the word of' },
          { form: 'דְּבַר יְהוָה', sound: 'de-var a-do-nai', gloss: 'the word of the LORD', note: 'The first noun is bound to the second, so the two are read as a single phrase. The same pairing opens verse 8.' },
          { form: 'זֶה דְּבַר', sound: 'ze de-var', gloss: 'this is the word of' },
        ],
      },
      {
        title: 'Two negations, then the turn',
        body: 'The sentence denies one ground, denies a second, and then names the true one.',
        lines: [
          { form: 'לֹא', sound: 'lo', gloss: 'not', href: '/lexicon/H3808' },
          { form: 'בְחַיִל', sound: 've-kha-yil', gloss: 'by strength', href: '/lexicon/H2428' },
          { form: 'וְלֹא', sound: 've-lo', gloss: 'and not', href: '/lexicon/H3808' },
          { form: 'בְכֹחַ', sound: 've-kho-akh', gloss: 'by power', href: '/lexicon/H3581' },
        ],
      },
      {
        title: 'The spirit that does the work',
        body: 'The positive half of the sentence is short and personal. A suffix ties the spirit to the speaker.',
        lines: [
          { form: 'בְּרוּחִי', sound: 'be-ru-khi', gloss: 'by my spirit', note: 'The noun is bound with a first person suffix, so the spirit named is the LORD\'s own. The preposition marks it as the means.' },
          { form: 'אָמַר', sound: 'a-mar', gloss: 'has said', href: '/lexicon/H559' },
          { form: 'יְהוָה צְבָאוֹת', sound: 'a-do-nai tse-va-ot', gloss: 'the LORD of hosts' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 6, what two grounds does the LORD deny before naming his spirit?', answer: 'Strength and power, each introduced by a negative particle.' },
      { prompt: 'What completes the construct phrase דְּבַר in verse 6?', answer: 'יְהוָה, so the phrase reads as the word of the LORD.' },
      { prompt: 'Which word turns the sentence from denial to the positive statement?', answer: 'כִּי אִם, rendered here as but rather.' },
    ],
  },
  {
    slug: 'cor2-1sam2-hiphil',
    title: 'Hiphil and qal side by side',
    aim: 'Read Hannah\'s confession of the LORD\'s authority over death and wealth, and learn to tell a hiphil participle from a piel or polel participle by the form itself.',
    practices: ['Read 1 Samuel 2:6 aloud twice. On the first pass, mark every form that names the LORD as the one acting.', 'List the four participles of verse 7 and write the simple sense of each verb.'],
    passage: { reference: '1 Samuel 2:6–7', href: '/word/read?book=1%20Samuel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Reading the stems as a set', body: 'Four of the participles in these two verses are hiphil: מֵמִית, מוֹרִיד, מוֹרִישׁ, מַשְׁפִּיל. Each takes a simple verb and makes the LORD the cause of it. Two are not hiphil: וּמְחַיֶּה is piel, and מְרוֹמֵם is polel. The poet has not used one stem mechanically. He has chosen the stem each verb needs, and the effect is a portrait of one agent, the LORD, doing every one of these things. When you meet a participle in your reading, first ask which stem it is, then ask who is acting. Here the answer to the second question never changes.' },
    ],
    steps: [
      {
        title: 'The LORD who kills and makes alive',
        body: 'Verse 6 opens with the divine name and then two participles set against each other. One describes bringing death; the other describes giving life.',
        lines: [
          { form: 'מֵמִית', sound: 'me-mit', gloss: 'the one who puts to death', note: 'This is a hiphil active participle. The hiphil is the causative stem, so the verb of dying becomes an act of causing death.', href: '/lexicon/H4191' },
          { form: 'וּמְחַיֶּה', sound: 'u-mkhay-ye', gloss: 'and the one who keeps alive' },
          { form: 'מוֹרִיד', sound: 'mo-rid', gloss: 'the one who brings down', href: '/lexicon/H3381' },
          { form: 'וַיָּעַל', sound: 'va-ya-al', gloss: 'and he brought up', note: 'A hiphil wayyiqtol, a narrative form. After three participles, this finite verb lands like a single completed act.' },
        ],
      },
      {
        title: 'Riches and lowliness in one breath',
        body: 'Verse 7 repeats the pattern of verse 6: the divine name, then paired participles. Here the pairs concern property and status.',
        lines: [
          { form: 'מוֹרִישׁ', sound: 'mo-rish', gloss: 'the one who makes poor', href: '/lexicon/H3423' },
          { form: 'וּמַעֲשִׁיר', sound: 'u-ma-a-shir', gloss: 'and the one who makes rich' },
          { form: 'מַשְׁפִּיל', sound: 'mash-pil', gloss: 'the one who brings low' },
          { form: 'מְרוֹמֵם', sound: 'me-ro-mem', gloss: 'the one who raises high', href: '/lexicon/H7311' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 6, which form is a finite verb rather than a participle, and what does it mean here?', answer: 'וַיָּעַל, a hiphil wayyiqtol meaning \'and he brought up.\'' },
      { prompt: 'Which two participles in these verses are not hiphil?', answer: 'וּמְחַיֶּה, which is piel, and מְרוֹמֵם, which is polel.' },
      { prompt: 'What does מַשְׁפִּיל say the LORD does?', answer: 'He brings low; the form is a hiphil active participle.' },
    ],
  },
  {
    slug: 'cor2-song1-construct',
    title: 'Construct chains in the opening poem',
    aim: 'Read the opening poem of the Song and learn to follow a construct chain: a noun in construct joined to the word that completes it, sometimes with a suffix on the last link.',
    practices: ['Find each construct form in verses 1–4 and name the word that completes its chain.', 'Read the cohortative verbs of verse 4 aloud as one run of shared resolve.'],
    passage: { reference: 'Song of Songs 1:1–4', href: '/word/read?book=Song%20of%20Songs&chapter=1&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Construct and absolute', body: 'A noun in construct is bound to what follows. Compare the two forms of "song" in verse 1: the first is construct and the second is absolute, plural and definite. The chain "song of songs" uses the bound form first and the free form last, the way a superlative is built in Hebrew. The same pattern appears in verse 2, where the construct noun for kisses is followed by the construct noun for mouth, which carries a suffix. When you meet a construct form, look to the right: the chain ends only when a word in the absolute state, or a suffix, closes it.' },
    ],
    steps: [
      {
        title: 'The chain that names the song',
        body: 'A construct noun leans on the word after it. In verse 1 the chain runs from the first word to the last.',
        lines: [
          { form: 'שִׁיר', sound: 'shir', gloss: 'song of', note: 'This form is in construct, so it cannot stand alone; it waits for the word that completes it.' },
          { form: 'הַשִּׁירִים', sound: 'hash-shi-rim', gloss: 'songs' },
          { form: 'אֲשֶׁר', sound: 'a-sher', gloss: 'which' },
          { form: 'לִשְׁלֹמֹה', sound: 'lish-lo-mo', gloss: 'belongs to Solomon' },
        ],
      },
      {
        title: 'Chains of the mouth and the name',
        body: 'The same shape returns in verses 2 and 3: a construct noun plus a suffix, or a construct noun plus a following noun.',
        lines: [
          { form: 'מִנְּשִׁיקוֹת', sound: 'min-shi-kot', gloss: 'from the kisses of' },
          { form: 'פִּיהוּ', sound: 'pi-hu', gloss: 'his mouth', note: 'The construct noun carries a suffix here, so the chain closes on the person rather than on another noun.' },
          { form: 'דֹּדֶיךָ', sound: 'do-dey-kha', gloss: 'your caresses' },
          { form: 'שְׁמָנֶיךָ', sound: 'she-ma-ney-kha', gloss: 'your oils' },
        ],
      },
      {
        title: 'One voice, many verbs',
        body: 'Verse 4 gathers several first-person plural verbs. They share the same speaker and the same momentum.',
        lines: [
          { form: 'נָּרוּצָה', sound: 'nna-ru-tsa', gloss: 'let us run' },
          { form: 'הֱבִיאַנִי', sound: 'he-vi-a-ni', gloss: 'he has brought me', href: '/lexicon/H935' },
          { form: 'חֲדָרָיו', sound: 'kha-da-rayv', gloss: 'his chambers', href: '/lexicon/H2315' },
          { form: 'נָגִילָה', sound: 'na-gi-la', gloss: 'let us rejoice', href: '/lexicon/H1523' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 1, which word completes the chain begun by the construct form for "song"?', answer: 'The plural absolute form for "songs," giving "song of songs."' },
      { prompt: 'In verse 2, what closes the chain that begins with the construct form for "kisses"?', answer: 'The construct noun for "mouth" with a suffix, "his mouth."' },
      { prompt: 'In verse 4, which two cohortative verbs sit side by side in one clause?', answer: 'The verbs for "let us rejoice" and "and let us be glad."' },
    ],
  },
  {
    slug: 'cor2-eccl1-hevel',
    title: 'Hevel and the bound noun',
    aim: 'Learn to read the construct chain הֲבֵל הֲבָלִים, to tell a bound noun from an absolute one, and to hear how the participles in verse 4 hold the poem still.',
    practices: ['Read verse 2 aloud, pausing after each word.', 'Copy verse 4 and underline its three participles.'],
    passage: { reference: 'Ecclesiastes 1:2–4', href: '/word/read?book=Ecclesiastes&chapter=1&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Why the chain matters here', body: 'The construct chain הֲבֵל הֲבָלִים is not two separate words but one unit of meaning. The bound noun הֲבֵל cannot be read by itself; it takes its sense from the plural that follows. The same pair returns in the second half of verse 2, and then the verse ends with the free form הָבֶל. So the line moves from bound to free: from a phrase that clings to its partner to a single noun that stands alone and sums up הַכֹּל. Watch for this shape as you read further in the book. When you meet a noun in the construct state, look for the word it is bound to before you translate.' },
    ],
    steps: [
      {
        title: 'The bound noun at the head of the chain',
        body: 'A noun in the construct state leans on the word after it. Here the first word leans on the second, and the pair names a whole.',
        lines: [
          { form: 'הֲבֵל', sound: 'ha-vel', gloss: 'vanity of — the bound head of the phrase', note: 'This form is construct, so it cannot stand alone here. It is waiting for the word it belongs to.', href: '/lexicon/H1892' },
          { form: 'הֲבָלִים', sound: 'ha-va-lim', gloss: 'vanities — the plural that completes the phrase', note: 'This form is absolute, the free state. The chain runs from a singular bound noun to a plural free one: vanity of vanities.', href: '/lexicon/H1892' },
          { form: 'הָבֶל', sound: 'ha-vel', gloss: 'vanity — the free, absolute noun that closes the verse', href: '/lexicon/H1892' },
        ],
      },
      {
        title: 'The same word, bound and free',
        body: 'The chapter opens with the bound form and closes the sentence with the free one. Seeing both side by side teaches the difference faster than a rule.',
        lines: [
          { form: 'הֲבֵל', sound: 'ha-vel', gloss: 'vanity of — bound, joined to what follows', href: '/lexicon/H1892' },
          { form: 'הָבֶל', sound: 'ha-vel', gloss: 'vanity — free, standing on its own', href: '/lexicon/H1892' },
        ],
      },
      {
        title: 'Participles that keep the world moving',
        body: 'Verse 4 does not report one event. It paints ongoing action with participles, so the generations keep passing while the earth keeps standing.',
        lines: [
          { form: 'הֹלֵךְ', sound: 'ho-lekh', gloss: 'going — a generation on its way out', href: '/lexicon/H1980' },
          { form: 'בָּא', sound: 'ba', gloss: 'coming — the next generation arriving' },
          { form: 'עֹמָדֶת', sound: 'o-ma-det', gloss: 'standing — the earth, and it does not move', href: '/lexicon/H5975' },
        ],
      },
    ],
    checks: [
      { prompt: 'In the phrase הֲבֵל הֲבָלִים, which word is in the construct state?', answer: 'הֲבֵל, the first word. It is bound to the plural that follows it.' },
      { prompt: 'What state is הָבֶל at the end of verse 2?', answer: 'Absolute. It stands free and closes the sentence as a summary.' },
      { prompt: 'In verse 4, is עֹמָדֶת a finite verb or a participle?', answer: 'A qal active participle, feminine singular. It pictures the earth as standing continually.' },
    ],
  },
  {
    slug: 'cor2-isa53-qatal',
    title: 'Bearing and being borne',
    aim: 'Read Isaiah 53:4–6 by watching how qatal verbs and passive participles divide the work: we counted, he carried; he was struck, we were healed.',
    practices: ['Read verse 4 aloud and mark the two qatal verbs whose subject is the servant and the one whose subject is \'we\'.', 'In verse 5, list every participle and say who is being acted upon in each.', 'Read verse 6 and note the qal perfect forms in the first person plural.'],
    passage: { reference: 'Isaiah 53:4–6', href: '/word/read?book=Isaiah&chapter=53&translation=ESV' },
    status: 'ready',
    stageId: 'corpus',
    notes: [
      { title: 'Perfect and participle', body: 'A qatal verb reports a completed act and names its doer: נָשָׂא has the servant as subject, and תָּעִינוּ has us. A passive participle describes a state that has come upon someone: מְדֻכָּא and מְחֹלָל leave the servant as the one acted upon. The two together carry the argument of the song. Our completed acts are straying and turning; his completed act is bearing. What the participles say of him is not something he does but something done to him, and verse 5 closes with healing that reaches us.' },
    ],
    steps: [
      {
        title: 'What he carried, what we counted',
        body: 'Verse 4 opens with the servant\'s action in qatal, then turns to our own estimate of him.',
        lines: [
          { form: 'נָשָׂא', sound: 'na-sa', gloss: 'he carried', note: 'Qal perfect, third person masculine singular. The subject is the servant; the burden named just before is ours.' },
          { form: 'סְבָלָם', sound: 'se-va-lam', gloss: 'he bore them', href: '/lexicon/H5445' },
          { form: 'חֲשַׁבְנֻהוּ', sound: 'kha-shav-nu-hu', gloss: 'we counted him' },
        ],
      },
      {
        title: 'Struck and pierced',
        body: 'The description of the servant in verse 4b and verse 5 is built from passive participles. They present him as one acted upon, not acting.',
        lines: [
          { form: 'מֻכֵּה', sound: 'mu-ke', gloss: 'struck down by' },
          { form: 'מְחֹלָל', sound: 'me-kho-lal', gloss: 'pierced', href: '/lexicon/H2490' },
          { form: 'מְדֻכָּא', sound: 'me-du-ka', gloss: 'crushed' },
        ],
      },
      {
        title: 'Our turning, his bearing',
        body: 'Verse 6 returns to us in the first person plural, then hands the whole weight back to the LORD\'s action on the servant.',
        lines: [
          { form: 'תָּעִינוּ', sound: 'ta-i-nu', gloss: 'we strayed', note: 'Qal perfect, first person plural. Compare the same pattern in פָּנִינוּ, the next qal perfect in the verse.' },
          { form: 'פָּנִינוּ', sound: 'pa-ni-nu', gloss: 'we turned' },
          { form: 'הִפְגִּיעַ', sound: 'hif-gi-a', gloss: 'he caused to fall' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 4, which verb has the servant as its subject and which has \'we\'?', answer: 'נָשָׂא and סְבָלָם are his; חֲשַׁבְנֻהוּ is ours.' },
      { prompt: 'What kind of form is מְדֻכָּא, and what does that tell you about the servant here?', answer: 'A pual passive participle: he is described as crushed, as one acted upon.' },
      { prompt: 'Verse 6 has qal perfect verbs in the first person plural. Which ones?', answer: 'תָּעִינוּ and פָּנִינוּ, both first person plural, spoken by the whole community.' },
    ],
  },
]
