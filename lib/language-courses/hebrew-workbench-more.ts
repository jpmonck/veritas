import type { CourseLesson } from './types'

export const hebrewWorkbenchMoreLessons: CourseLesson[] = [
  {
    slug: 'wb2-job1-give',
    title: 'The LORD gave and the LORD took',
    aim: 'Read Job 1:20–22 as an open text: mark the verbs, sort the clauses, and learn to hold your difficulties without forcing a tidy answer.',
    practices: ['Read the three verses aloud twice, then copy them by hand, leaving a wide margin for questions.', 'Underline every verb form you can identify and write its subject above it before you look at anything else.'],
    passage: { reference: 'Job 1:20–22', href: '/word/read?book=Job&chapter=1&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Two perfects side by side', body: 'In verse 21 the two verbs נָתַן and לָקָח are both qal perfect 3ms, with the same subject, יְהוָה. Hebrew sets them in parallel: what was given and what was taken are placed on one line, under one name. The verse does not explain the loss or soften it. It states both acts as belonging to the same hand. Read the pair slowly and let the symmetry stand before you reach for a reason. The next clause, יְהִי שֵׁם יְהוָה מְבֹרָךְ, is Job\'s response, not a explanation of why.' },
    ],
    steps: [
      {
        title: 'Mark the verbs first',
        body: 'Before you sort anything, find the verbs. In verse 20 the action moves quickly, one verb after another, all with the same subject.',
        lines: [
          { form: 'וַיָּקָם', sound: 'va-ya-kom', gloss: 'and he rose', note: 'This is a qal wayyiqtol, the narrative form that carries a story forward one step at a time.' },
          { form: 'וַיִּקְרַע', sound: 'va-yik-ra', gloss: 'and he tore' },
          { form: 'וַיִּפֹּל', sound: 'va-yi-pol', gloss: 'and he fell' },
        ],
      },
      {
        title: 'Notice the one verb that changes direction',
        body: 'The run of actions in verse 20 ends with a different kind of verb. Watch what Job does last.',
        lines: [
          { form: 'וַיִּשְׁתָּחוּ', sound: 'va-yish-ta-khu', gloss: 'and he bowed down', note: 'This form is hitpael, not qal. The change of binyan marks the turning point of the scene.' },
        ],
      },
      {
        title: 'Sort the clauses of the speech',
        body: 'In verse 21 Job speaks. Set his two parallel statements side by side, then the two clauses about the LORD, then the closing wish.',
        lines: [
          { form: 'עָרֹם', sound: 'a-rom', gloss: 'naked', href: '/lexicon/H6174' },
          { form: 'נָתַן', sound: 'na-tan', gloss: 'he gave', href: '/lexicon/H5414' },
          { form: 'לָקָח', sound: 'la-kakh', gloss: 'he took', href: '/lexicon/H3947' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 20, which verb is not qal, and what does that tell you about the scene?', answer: 'וַיִּשְׁתָּחוּ is hitpael. After rising, tearing, shearing, and falling, Job bows down, and the change of binyan marks that final act as the turning point.' },
      { prompt: 'What two verbs in verse 21 share the same subject, and what is that subject?', answer: 'נָתַן and לָקָח, both qal perfect 3ms, with יְהוָה as the subject. Giving and taking are set side by side under one name.' },
      { prompt: 'What does verse 22 say Job did not do?', answer: 'He did not sin, and he did not give תִּפְלָה to God. The verse states both negatives without explaining them.' },
    ],
  },
  {
    slug: 'wb2-job38-where',
    title: 'Where were you: working the whirlwind',
    aim: 'Learn a repeatable first pass for an open poetic text: mark the verbs, sort the clauses, and name what stays uncertain in Job 38:1–7.',
    practices: ['Read the seven verses aloud once without stopping, then read again and underline every form you recognise as a verb.', 'Write each verse on its own line and mark where one clause ends and the next begins, using the question words as your guide.'],
    passage: { reference: 'Job 38:1–7', href: '/word/read?book=Job&chapter=38&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Questions that do not close', body: 'Notice how the speech is built. אֵיפֹה in verse 4 asks where Job was; מִי in verses 5 and 6 asks who did the founding; עַל מָה in verse 6 asks on what the bases were sunk. Each question assumes an answer the hearer cannot give. The effect is not to supply information but to reposition the one being asked. When you meet a run of interrogatives in poetry, count them and note what each one asks about: place, agent, or ground. That count is often the shape of the argument itself. Carry the unanswered question with you rather than resolving it.' },
    ],
    steps: [
      {
        title: 'Mark the verbs first',
        body: 'Before you sort anything, find what is being done. In this speech the verbs carry the argument.',
        lines: [
          { form: 'וַיַּעַן', sound: 'va-ya-an', gloss: 'and he answered', note: 'A narrative verb opens the speech, so the whirlwind answers rather than merely appears.' },
          { form: 'וַיֹּאמַר', sound: 'va-yo-mar', gloss: 'and he said' },
          { form: 'מַחְשִׁיךְ', sound: 'ma-khe-shikh', gloss: 'darkening' },
        ],
      },
      {
        title: 'Sort the clauses by their question words',
        body: 'The speech moves by questions. Let the interrogatives show you the joints of the passage.',
        lines: [
          { form: 'אֵיפֹה', sound: 'ey-fo', gloss: 'where?', href: '/lexicon/H375' },
          { form: 'מִי', sound: 'mi', gloss: 'who?', href: '/lexicon/H4310' },
          { form: 'עַל מָה', sound: 'al ma', gloss: 'upon what?' },
        ],
      },
      {
        title: 'Name what you cannot settle',
        body: 'An open text leaves residue. Say plainly which forms you cannot yet place, and keep them on a list.',
        lines: [
          { form: 'בְּרָן', sound: 'be-ran', gloss: 'when sang', note: 'The form is unusual and its exact force is debated; note it and move on rather than forcing a meaning.' },
          { form: 'יָרָה', sound: 'ya-ra', gloss: 'threw, cast', href: '/lexicon/H3384' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 4, what two things does the speaker ask Job about?', answer: 'Where Job was at the founding of the earth, and whether he knows understanding enough to tell it.' },
      { prompt: 'Which word opens the central question of the passage in verse 4?', answer: 'אֵיפֹה, meaning where.' },
      { prompt: 'In verse 7, who shouts together?', answer: 'The morning stars and all the sons of God.' },
    ],
  },
  {
    slug: 'wb2-eccl3-time',
    title: 'A time for everything: reading the poem\'s frame',
    aim: 'Read Ecclesiastes 3:1–8 as a framed poem, learn to mark its repeated frame word and its infinitive verbs, and leave with an open question about what the poem does not settle.',
    practices: ['Read the eight verses aloud once. Then read them again and mark every form of the frame word that opens each pair.', 'Copy verses 1 and 8 onto one page with verse 2 between them. Underline every verb form that begins with the preposition ל.', 'List every line whose second half you cannot yet explain, and write one sentence beside each saying what is missing.'],
    passage: { reference: 'Ecclesiastes 3:1–8', href: '/word/read?book=Ecclesiastes&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Two words for time in one line', body: 'Verse 1 uses two different nouns for time. The first, זְמָן, is rare in the Hebrew Bible and occurs in this poem only in the opening line. The second, עֵת, is the word that opens nearly every pair in verses 2–8. Placing the rare word first and the common word second makes the opening line a heading: the poem will show what happens at each עֵת. Read the heading as a claim about the whole list that follows, not as a separate saying. The question it leaves open is whether a set time is the same as a known time.' },
    ],
    steps: [
      {
        title: 'Find the frame',
        body: 'The poem opens and closes with a word for time. Learn to see it before you parse anything else.',
        lines: [
          { form: 'זְמָן', sound: 'ze-man', gloss: 'a set time', href: '/lexicon/H2165' },
          { form: 'וְעֵת', sound: 've-et', gloss: 'and a time', note: 'The conjunction joins this word to the noun before it, so the opening line holds two words for time side by side.', href: '/lexicon/H6256' },
          { form: 'עֵת', sound: 'et', gloss: 'a time', href: '/lexicon/H6256' },
        ],
      },
      {
        title: 'Mark the verbs',
        body: 'Almost every line after verse 1 pairs the frame word with a verb in the infinitive. The infinitive names the action without a subject or a tense.',
        lines: [
          { form: 'לָמוּת', sound: 'la-mut', gloss: 'to die', href: '/lexicon/H4191' },
          { form: 'לִבְכּוֹת', sound: 'liv-kot', gloss: 'to weep', href: '/lexicon/H1058' },
          { form: 'לְדַבֵּר', sound: 'le-da-ber', gloss: 'to speak', note: 'This infinitive is piel, while most in the poem are qal. The poem is not built from one single verb pattern.' },
        ],
      },
      {
        title: 'Notice what the frame does not say',
        body: 'The frame word is repeated, but the poem never says who sets the times or how a person knows which time is now.',
        lines: [
          { form: 'תַּחַת', sound: 'ta-khat', gloss: 'under' },
          { form: 'הַשָּׁמָיִם', sound: 'hash-sha-ma-yim', gloss: 'the heavens' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word opens nearly every pair in verses 2–8?', answer: 'עֵת, the common noun for time.' },
      { prompt: 'What kind of verb form follows the frame word in most lines?', answer: 'An infinitive construct, usually with the preposition ל prefixed.' },
      { prompt: 'Where does the opening line place everything it names?', answer: 'Under the heavens.' },
    ],
  },
  {
    slug: 'wb2-song2-flower',
    title: 'The lily and the apple tree',
    aim: 'Read Song of Songs 2:1–4 as an open text: mark the verbs, sort the clauses, and name what stays uncertain.',
    practices: ['Read the four verses aloud once, then copy them by hand and circle every verb you can find.', 'Underline each comparison word and write beside it the two things being compared.'],
    passage: { reference: 'Song of Songs 2:1–4', href: '/word/read?book=Song%20of%20Songs&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'One word, two directions', body: 'The word for the woman in verse 2 is built from a root for shepherding or tending, and the same form can name a companion. In verse 1 the speaker calls herself a flower of the plain and a lily of the valleys, and in verse 2 the same lily word returns, now set among thorns. Watch the word move from the speaker\'s own mouth to a description of her. The text gives you the repetition; it does not tell you whether the speaker is quoting herself or being described. Carry that question with you rather than answering it too quickly.' },
    ],
    steps: [
      {
        title: 'Mark the verbs first',
        body: 'Before you sort anything, find the verbs and note what kind of action each one carries. Two of them are first person, and one is not.',
        lines: [
          { form: 'חִמַּדְתִּי', sound: 'khim-mad-ti', gloss: 'I desired' },
          { form: 'וְיָשַׁבְתִּי', sound: 've-ya-shav-ti', gloss: 'and I sat' },
          { form: 'הֱבִיאַנִי', sound: 'he-vi-a-ni', gloss: 'he brought me', note: 'The only verb here whose subject is someone other than the speaker. The suffix on the end is the speaker, the object being brought.', href: '/lexicon/H935' },
        ],
      },
      {
        title: 'Sort the clauses',
        body: 'Verses 1 and 3 open with a comparison, and verse 2 answers each with a matching clause. Set the two halves side by side and the shape of the poem appears.',
        lines: [
          { form: 'כְּשׁוֹשַׁנָּה', sound: 'ke-sho-shan-na', gloss: 'like a lily' },
          { form: 'כֵּן רַעְיָתִי', sound: 'ken ra-e-ya-ti', gloss: 'so is my darling' },
          { form: 'כְּתַפּוּחַ', sound: 'ke-ta-pu-akh', gloss: 'like an apple tree' },
        ],
      },
      {
        title: 'Name what stays open',
        body: 'Some words here carry more than one possible sense, and the text does not settle them for you. List them and keep the list.',
        lines: [
          { form: 'בְּצִלּוֹ', sound: 'be-tsi-lo', gloss: 'in his shade' },
          { form: 'וְדִגְלוֹ', sound: 've-dig-lo', gloss: 'and his banner', note: 'A military image in a love poem. Notice it, and decide later what to do with it.', href: '/lexicon/H1714' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 3, what two things does the comparison set side by side?', answer: 'An apple tree among the trees of the forest, and the beloved among the sons.' },
      { prompt: 'Which verb in verse 4 has a subject other than the speaker?', answer: 'הֱבִיאַנִי, he brought me.' },
      { prompt: 'What does the speaker say about the fruit in verse 3?', answer: 'מָתוֹק לְחִכִּי, it is sweet to my palate.' },
    ],
  },
  {
    slug: 'wb2-esther4-mordecai',
    title: 'Who knows whether you have come',
    aim: 'Read Esther 4:12–16 as an open text: mark the verbs, sort the clauses, and carry one unresolved question about Mordecai\'s words to Esther.',
    practices: ['Read the passage twice in Hebrew. First circle every verb you can identify. Then underline who speaks and who is addressed.', 'Sort each verse into clauses. Mark whether a clause reports speech, gives a command, or states a condition.'],
    passage: { reference: 'Esther 4:12–16', href: '/word/read?book=Esther&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The question Mordecai leaves open', body: 'In v14 Mordecai says וּמִי יוֹדֵעַ, and who knows, and then names the time: לְעֵת כָּזֹאת, for a time like this. The words are a question, and the passage does not answer it for him. He has already said that relief and deliverance will stand for the Jews מִמָּקוֹם אַחֵר, from another place. What remains uncertain is not whether help comes but through whom. Esther is asked to consider that her position לַמַּלְכוּת, for royalty, may be the appointed means. The text leaves the inference with her, and with you as you read.' },
    ],
    steps: [
      {
        title: 'Mark the verbs first',
        body: 'Begin with the verbs, because they carry the action and the speakers. Read each one in its clause before you decide anything about it.',
        lines: [
          { form: 'וַיַּגִּידוּ', sound: 'va-ya-gi-du', gloss: 'and they told' },
          { form: 'וַיֹּאמֶר', sound: 'va-yo-mer', gloss: 'and he said' },
          { form: 'וַתֹּאמֶר', sound: 'va-to-mer', gloss: 'and she said', note: 'The same verb as the previous line, now with a feminine subject. Esther answers Mordecai in v15.' },
        ],
      },
      {
        title: 'Sort the clauses',
        body: 'Mordecai\'s speech in v13–14 moves from a warning to a condition to a question. Esther\'s reply in v16 moves from commands to her own resolve.',
        lines: [
          { form: 'אַל תְּדַמִּי', sound: 'al te-dam-mi', gloss: 'do not imagine' },
          { form: 'כִּי אִם הַחֲרֵשׁ תַּחֲרִישִׁי', sound: 'ki im ha-kha-resh ta-kha-ri-shi', gloss: 'for if you keep silent' },
          { form: 'וּמִי יוֹדֵעַ', sound: 'u-mi yo-de-a', gloss: 'and who knows', note: 'A question, not a statement. Mordecai leaves the outcome open.' },
        ],
      },
      {
        title: 'List the difficulties',
        body: 'Some forms resist a quick decision. Name them plainly and keep reading; a difficulty noted is not a difficulty solved.',
        lines: [
          { form: 'הַחֲרֵשׁ תַּחֲרִישִׁי', sound: 'ha-kha-resh ta-kha-ri-shi', gloss: 'you will surely keep silent' },
          { form: 'וְכַאֲשֶׁר אָבַדְתִּי אָבָדְתִּי', sound: 've-kha-a-sher a-vad-ti a-va-de-ti', gloss: 'and as I have perished, I have perished' },
        ],
      },
    ],
    checks: [
      { prompt: 'In v13, what does Mordecai tell Esther not to imagine?', answer: 'That she will escape in the king\'s house more than all the Jews. The negative command is אַל תְּדַמִּי, do not imagine.' },
      { prompt: 'What does Esther ask the Jews of Susa to do in v16?', answer: 'To gather and fast for her three days, night and day, eating and drinking nothing. She and her maidens will fast likewise.' },
      { prompt: 'How does v16 end, and what does the repetition show?', answer: 'With וְכַאֲשֶׁר אָבַדְתִּי אָבָדְתִּי, and as I have perished, I have perished. The repeated verb states her resolve to go to the king whatever comes.' },
    ],
  },
  {
    slug: 'wb2-neh1-prayer',
    title: 'The great and awesome God',
    aim: 'Read Nehemiah\'s prayer as an open text: mark its verbs, sort its clauses, and learn to name what you cannot yet settle.',
    practices: ['Copy verses 4 and 5 by hand, then circle every form that carries a subject ending. Say aloud who is acting in each one.', 'Read verse 6 twice. First mark what describes God\'s hearing; then mark what describes Nehemiah\'s speaking.', 'Take one line you cannot fully explain and write down two possible readings of it. Keep both on the page.'],
    passage: { reference: 'Nehemiah 1:4–7', href: '/word/read?book=Nehemiah&chapter=1&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'One word, two directions', body: 'In verse 6 Nehemiah calls himself עַבְדְּךָ, your servant, and in the same breath calls Israel עֲבָדֶיךָ, your servants. The same noun carries both. That is worth sitting with. He does not set himself above the people he prays for; he stands with them and speaks as one of them. The confession that follows makes this plain: וַאֲנִי וּבֵית אָבִי חָטָאנוּ, I and my father\'s house have sinned. The plural verb joins him to the guilt he names. Notice also that the prayer opens with God\'s greatness in verse 5 and only then turns to human failure. The order is part of the argument.' },
    ],
    steps: [
      {
        title: 'Mark the verbs of verse 4',
        body: 'Start with the verbs. They carry the story of Nehemiah\'s reaction, and their endings tell you who acts.',
        lines: [
          { form: 'יָשַׁבְתִּי', sound: 'ya-shav-ti', gloss: 'I sat', note: 'A qal perfect first person. Nehemiah reports a settled action, not a passing mood.' },
          { form: 'וָאֶבְכֶּה', sound: 'va-ev-ke', gloss: 'and I wept' },
          { form: 'וָאֶתְאַבְּלָה', sound: 'va-et-ab-la', gloss: 'and I mourned' },
        ],
      },
      {
        title: 'Watch the participles in verse 4',
        body: 'Two forms in this verse are participles, not narrative verbs. They describe Nehemiah\'s condition over a stretch of days.',
        lines: [
          { form: 'צָם', sound: 'tsam', gloss: 'fasting', note: 'A qal active participle. It sits beside a form of \'to be\', so the fasting is a state Nehemiah entered and stayed in.', href: '/lexicon/H6684' },
          { form: 'וּמִתְפַּלֵּל', sound: 'u-mit-pal-lel', gloss: 'and praying' },
        ],
      },
      {
        title: 'Hear the titles of verse 5',
        body: 'Nehemiah piles up descriptions of God before he asks for anything. Read them slowly and let each one stand.',
        lines: [
          { form: 'הָאֵל הַגָּדוֹל', sound: 'ha-el ha-ga-dol', gloss: 'the great God' },
          { form: 'וְהַנּוֹרָא', sound: 've-ha-no-ra', gloss: 'and the awesome one', href: '/lexicon/H3372' },
          { form: 'שֹׁמֵר הַבְּרִית וָחֶסֶד', sound: 'sho-mer hab-rit va-khe-sed', gloss: 'keeping the covenant and steadfast love' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 4, which forms tell you that Nehemiah\'s fasting and praying lasted over time rather than happening once?', answer: 'צָם and וּמִתְפַּלֵּל are participles, and they follow וָאֱהִי, so they describe a continuing state across יָמִים, days.' },
      { prompt: 'In verse 5, what two things does Nehemiah say God keeps?', answer: 'הַבְּרִית, the covenant, and וָחֶסֶד, steadfast love, and he names them as kept toward those who love him and keep his commandments.' },
      { prompt: 'In verse 6, whose sin does Nehemiah confess, and how does the grammar show it?', answer: 'He confesses the sin of Israel and also his own: וַאֲנִי וּבֵית אָבִי חָטָאנוּ uses a first person plural verb, so he includes himself.' },
    ],
  },
  {
    slug: 'wb2-ezra3-praise',
    title: 'A house founded, a voice heard far off',
    aim: 'Read Ezra 3:10–13 as an open text: mark the verbs, sort the clauses, and name what stays uncertain, so you can carry the method to any passage.',
    practices: ['Read the four verses aloud once. Then circle every form that carries a verb idea, whether finite, infinitive, or participle.', 'Draw a line between each clause and label it in one word: action, praise, or report. Leave a clause unlabeled if you are not sure.'],
    passage: { reference: 'Ezra 3:10–13', href: '/word/read?book=Ezra&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Two sounds, one report', body: 'Verse 13 says the people were not recognizing the sound of the joyful shout because of the sound of the people\'s weeping, and then adds that the people were shouting a great shout and the sound was heard far off. The verse does not choose between the two sounds; it holds them together. Notice the evidence: the same noun for shout appears in the praise of verse 11 and in the confusion of verse 13. The text reports both the joy and the grief, and lets the far-off hearing stand as the last word. What the distant hearers made of it, the verse does not say.' },
    ],
    steps: [
      {
        title: 'Mark the verbs first',
        body: 'Start with the forms that move the account forward. In verse 10 the founding and the appointing are the spine; everything else hangs on them.',
        lines: [
          { form: 'וְיִסְּדוּ', sound: 've-yis-du', gloss: 'and they founded, laid the foundation' },
          { form: 'וַיַּעֲמִידוּ', sound: 'va-ya-a-mi-du', gloss: 'and they caused to stand, set in place' },
          { form: 'מְלֻבָּשִׁים', sound: 'me-lu-ba-shim', gloss: 'clothed, dressed in their garments' },
        ],
      },
      {
        title: 'Sort the clauses by what they do',
        body: 'Some clauses report an action, some give the words of praise, and some describe the sound. Keep the three apart as you read.',
        lines: [
          { form: 'כִּי לְעוֹלָם חַסְדּוֹ', sound: 'ki le-o-lam khas-do', gloss: 'for his steadfast love is forever', note: 'This is the heart of the thanksgiving. The praise does not rest on the size of the building but on a love that does not end.' },
          { form: 'הֵרִיעוּ תְרוּעָה גְדוֹלָה', sound: 'he-ri-oo te-ru-a ge-do-la', gloss: 'they shouted a great shout' },
          { form: 'בֹּכִים בְּקוֹל גָּדוֹל', sound: 'bo-khim be-kol ga-dol', gloss: 'weeping with a loud voice' },
        ],
      },
      {
        title: 'Name what remains uncertain',
        body: 'Not every question closes. Verse 13 sets two sounds side by side and tells you the people could not tell them apart. Sit with that before you decide what it means.',
        lines: [
          { form: 'מַכִּירִים', sound: 'ma-ki-rim', gloss: 'recognizing, distinguishing' },
          { form: 'נִשְׁמַע', sound: 'nish-ma', gloss: 'was heard' },
          { form: 'עַד לְמֵרָחוֹק', sound: 'ad le-me-ra-khok', gloss: 'as far as a distant place' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 11, what reason does the praise give for giving thanks to the LORD?', answer: 'That he is good, that his steadfast love is forever toward Israel.' },
      { prompt: 'What two responses does verse 12 record when the foundation was laid?', answer: 'Many wept with a loud voice, and many raised a shout with joy.' },
      { prompt: 'What does verse 13 say the people could not do, and what was the result for the sound?', answer: 'They could not distinguish the sound of the joyful shout from the sound of the weeping, and the sound was heard as far as a distant place.' },
    ],
  },
  {
    slug: 'wb2-dan9-prayer',
    title: 'Opening the prayer of Daniel',
    aim: 'Read Daniel 9:3–6 as an open text: mark the verbs, sort the clauses, and name what stays uncertain.',
    practices: ['Copy verses 3 and 4 by hand and underline every verb form you can identify.', 'Read verse 5 aloud twice, then list the four verbs of confession in order.'],
    passage: { reference: 'Daniel 9:3–6', href: '/word/read?book=Daniel&chapter=9&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'One address, many verbs', body: 'In verse 4 Daniel piles up participles to describe the God he addresses: שֹׁמֵר, then לְאֹהֲבָיו and וּלְשֹׁמְרֵי. These are not new actions but standing character. The confession of verse 5 answers with a run of first-person plural perfects: חָטָאנוּ, וְעָוִינוּ, וּמָרָדְנוּ. Set the two lists side by side and the shape of the prayer appears: who God is, then who we are. Notice also that the description of God ends with those who keep his commandments, while the confession begins with departure from them.' },
    ],
    steps: [
      {
        title: 'Mark the verbs first',
        body: 'Begin with the verbs. They carry the movement of the passage from Daniel\'s resolve to his confession.',
        lines: [
          { form: 'וָאֶתְּנָה', sound: 'va-et-na', gloss: 'I set (my face)', note: 'A first-person wayyiqtol opens the account. Watch for this form again in verse 4.' },
          { form: 'לְבַקֵּשׁ', sound: 'le-vak-kesh', gloss: 'to seek' },
          { form: 'וָאֶתְפַּלְלָה', sound: 'va-et-pal-la', gloss: 'and I prayed' },
          { form: 'וָאֶתְוַדֶּה', sound: 'va-et-va-de', gloss: 'and I confessed' },
        ],
      },
      {
        title: 'Sort the clauses',
        body: 'Divide the prayer into address and confession. Verse 4 addresses God; verse 5 turns to the people\'s sin.',
        lines: [
          { form: 'אָנָּא', sound: 'an-na', gloss: 'please' },
          { form: 'הָאֵל הַגָּדוֹל', sound: 'ha-el ha-ga-dol', gloss: 'the great God' },
          { form: 'חָטָאנוּ', sound: 'kha-ta-nu', gloss: 'we have sinned', href: '/lexicon/H2398' },
          { form: 'וְלֹא שָׁמַעְנוּ', sound: 've-lo sha-ma-nu', gloss: 'and we have not listened' },
        ],
      },
      {
        title: 'Name what remains open',
        body: 'Some forms resist a quick label. Leave them marked and carry them forward rather than forcing a decision.',
        lines: [
          { form: 'וְסוֹר', sound: 've-sor', gloss: 'and turning aside', note: 'This form sits oddly among the perfects around it. Note it and read on.', href: '/lexicon/H5493' },
          { form: 'וּמָרָדְנוּ', sound: 'u-ma-ra-de-nu', gloss: 'and we have rebelled', href: '/lexicon/H4775' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verse turns from addressing God to confessing sin?', answer: 'Verse 5, where the first-person plural confession begins with חָטָאנוּ.' },
      { prompt: 'What purpose does לְבַקֵּשׁ name in verse 3?', answer: 'It names what Daniel set his face toward: to seek prayer and supplication.' },
      { prompt: 'In verse 6, whom does the confession name as not having been heard?', answer: 'The servants, the prophets who spoke in God\'s name.' },
    ],
  },
  {
    slug: 'wb2-hos6-return',
    title: 'Come, let us return',
    aim: 'Read Hosea 6:1–3 as an open text: mark the verbs, sort the clauses, and name what stays uncertain.',
    practices: ['Read the three verses aloud once without stopping. Then read again and circle every form that carries a person marker.', 'Write the verses out with a wide margin. Mark each line where the speaker or subject is unclear.'],
    passage: { reference: 'Hosea 6:1–3', href: '/word/read?book=Hosea&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'Who speaks in verse 1', body: 'The first words are plural imperative and first person cohortative together: לְכוּ and וְנָשׁוּבָה. The speaker includes himself in the return, so the voice is not a lone prophet commanding strangers but a group urging one another. The same pairing returns in verse 3 with וְנֵדְעָה, where knowing is likewise something the speakers pursue together. Watch how the plural carries through the passage: the suffixes on וְיִרְפָּאֵנוּ and יְקִמֵנוּ keep a “us” in view, while the singular verbs טָרָף and יַךְ keep the LORD as the one acting. The interplay of plural and singular is the passage\'s grammar of relationship.' },
    ],
    steps: [
      {
        title: 'Mark the verbs first',
        body: 'Begin with the forms that carry action. Note the person and number of each, because the passage moves between speakers and subjects.',
        lines: [
          { form: 'לְכוּ', sound: 'le-khoo', gloss: 'go, you plural', note: 'An imperative opens the speech. The plural address tells you a group is being summoned, not one person.', href: '/lexicon/H3212' },
          { form: 'וְנָשׁוּבָה', sound: 've-na-shu-va', gloss: 'and let us return', href: '/lexicon/H7725' },
          { form: 'וְנֵדְעָה', sound: 've-ne-de-a', gloss: 'and let us know', href: '/lexicon/H3045' },
        ],
      },
      {
        title: 'Sort the clauses',
        body: 'Set the summons beside the reasons. The particle כִּי introduces grounds for the summons, and the following clauses name what the LORD has done and will do.',
        lines: [
          { form: 'כִּי הוּא טָרָף', sound: 'ki hu ta-raf', gloss: 'for he has torn', note: 'The pronoun stands first for emphasis. The perfect presents the tearing as a completed act.' },
          { form: 'וְיִרְפָּאֵנוּ', sound: 've-yir-pa-e-nu', gloss: 'and he will heal us' },
          { form: 'יַךְ וְיַחְבְּשֵׁנוּ', sound: 'yakh ve-yakh-be-she-nu', gloss: 'he strikes and he binds us up' },
        ],
      },
      {
        title: 'List the difficulties',
        body: 'Some lines resist a quick decision. Write them down as questions rather than forcing a reading.',
        lines: [
          { form: 'מִיֹּמָיִם', sound: 'miy-yo-ma-yim', gloss: 'from days, a pair of days' },
          { form: 'נָכוֹן', sound: 'na-khon', gloss: 'established, made firm', href: '/lexicon/H3559' },
          { form: 'כְּמַלְקוֹשׁ', sound: 'ke-mal-kosh', gloss: 'as the spring rain' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 1, who is told to go and return?', answer: 'A plural group is addressed with לְכוּ, and the speaker joins them in וְנָשׁוּבָה, so the call is mutual urging within a community.' },
      { prompt: 'What does the LORD do in verse 1, according to the verbs?', answer: 'He has torn and struck, and he will heal and bind up. The completed acts and the promised acts stand side by side.' },
      { prompt: 'Which form in verse 2 names a span of two days?', answer: 'מִיֹּמָיִם, a dual noun with the preposition, literally “from days” in a pair.' },
    ],
  },
  {
    slug: 'wb2-amos5-justice',
    title: 'Let justice roll down',
    aim: 'Read Amos 5:21–24 as an open text: mark the verbs, sort the clauses, and name what stays uncertain.',
    practices: ['Copy the four verses by hand and put a small circle over every verb form you can identify.', 'Read the passage aloud once without stopping, then list every word you cannot yet gloss.'],
    passage: { reference: 'Amos 5:21–24', href: '/word/read?book=Amos&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The one verb that is a wish', body: 'Most verbs here are first-person statements about what the speaker will not do. The last clause changes direction. The form וְיִגַּל is third person and follows a conjunction, and in this position it reads as a wish or a prayer rather than a report: let justice roll. That single shift turns the passage from refusal into appeal. Notice also that מִשְׁפָּט is the subject that rolls, and the water image is carried by כַּמַּיִם. The verse does not say justice will roll; it asks for it. Read the whole line as a request, and the weight of verses 21–23 falls into place behind it.' },
    ],
    steps: [
      {
        title: 'Mark the verbs first',
        body: 'Start with the verbs. They carry the argument. In these verses the speaker is the one acting, and the verbs tell you what he refuses and what he commands.',
        lines: [
          { form: 'שָׂנֵאתִי', sound: 'sa-ne-ti', gloss: 'I have hated', note: 'A first-person perfect: a settled stance, not a passing mood.' },
          { form: 'אֶרְצֶה', sound: 'er-tse', gloss: 'I will not accept', href: '/lexicon/H7521' },
          { form: 'הָסֵר', sound: 'ha-ser', gloss: 'remove', href: '/lexicon/H5493' },
        ],
      },
      {
        title: 'Sort the clauses',
        body: 'Divide the speech into what is rejected and what is demanded. Verses 21–23 pile up refusals. Verse 24 turns to a wish.',
        lines: [
          { form: 'וְלֹא אָרִיחַ', sound: 've-lo a-ri-akh', gloss: 'and I will not smell' },
          { form: 'לֹא אֶשְׁמָע', sound: 'lo esh-ma', gloss: 'I will not hear' },
          { form: 'וְיִגַּל', sound: 've-yi-gal', gloss: 'and let it roll' },
        ],
      },
      {
        title: 'Name what stays open',
        body: 'Some forms you can label with confidence. Others need a decision you should write down and keep.',
        lines: [
          { form: 'מִשְׁפָּט', sound: 'mish-pat', gloss: 'justice' },
          { form: 'כְּנַחַל', sound: 'ke-na-khal', gloss: 'like a stream' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 24, who is asked for justice to roll, and how does the verb form show it?', answer: 'The form וְיִגַּל is third person with a conjunction, read here as a wish: let it roll. The line is an appeal, not a prediction.' },
      { prompt: 'What does the speaker say about the offerings in verse 22?', answer: 'Even if burnt offerings and grain offerings are brought up, he will not accept them, and he will not look at the peace offerings of fatlings.' },
      { prompt: 'Which verses are refusals and which is the turn?', answer: 'Verses 21–23 are refusals: hate, reject, not smell, not accept, not look, not hear. Verse 24 is the turn, asking for justice and righteousness to roll like water.' },
    ],
  },
  {
    slug: 'wb2-zeph3-sing',
    title: 'The LORD in your midst',
    aim: 'Read Zephaniah 3:14–17 as an open text: mark the verbs, sort the clauses, and name what you cannot yet settle.',
    practices: ['Read the four verses aloud once, then read them again with a pencil in hand. Mark every verb you can find.', 'Write each clause on its own line. Label who is spoken to, who is spoken about, and what is said. Mark anything unclear.'],
    passage: { reference: 'Zephaniah 3:14–17', href: '/word/read?book=Zephaniah&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The one who is in your midst', body: 'The phrase בְּקִרְבֵּךְ appears in verse 15 and again in verse 17, and the two occurrences frame the section. In verse 15 it follows the report that the LORD has removed your judgments and cleared away your enemy; in verse 17 it stands beside אֱלֹהַיִךְ and the promise יוֹשִׁיעַ. The repetition is the hinge of the passage. Notice also that the same feminine singular suffix runs through both verses, so the one addressed in verse 15 is still the one addressed in verse 17. Read the two lines side by side and let the second one interpret the first.' },
    ],
    steps: [
      {
        title: 'Start with the commands',
        body: 'The passage opens with a cluster of commands. Mark them first, because they set the tone for everything that follows.',
        lines: [
          { form: 'רָנִּי', sound: 'ran-ni', gloss: 'sing out' },
          { form: 'הָרִיעוּ', sound: 'ha-ri-u', gloss: 'shout aloud', href: '/lexicon/H7321' },
          { form: 'שִׂמְחִי', sound: 'sim-khi', gloss: 'rejoice' },
          { form: 'וְעָלְזִי', sound: 've-a-le-zi', gloss: 'and exult', href: '/lexicon/H5937' },
        ],
      },
      {
        title: 'Find who acts and who is addressed',
        body: 'In verse 15 the speaker names the LORD as subject, then turns to address a feminine singular hearer. Sort the clauses by who does what.',
        lines: [
          { form: 'הֵסִיר', sound: 'he-sir', gloss: 'he has removed', href: '/lexicon/H5493' },
          { form: 'מִשְׁפָּטַיִךְ', sound: 'mish-pa-ta-yikh', gloss: 'your judgments' },
          { form: 'בְּקִרְבֵּךְ', sound: 'be-kir-bekh', gloss: 'in your midst' },
          { form: 'לֹא תִירְאִי', sound: 'lo ti-re-i', gloss: 'you shall not fear' },
        ],
      },
      {
        title: 'Mark the repeated words',
        body: 'Verse 17 repeats a phrase from verse 15 and piles up verbs about the LORD\'s own rejoicing. List the repetitions before you interpret them.',
        lines: [
          { form: 'אֱלֹהַיִךְ', sound: 'e-lo-ha-yikh', gloss: 'your God', href: '/lexicon/H430' },
          { form: 'יוֹשִׁיעַ', sound: 'yo-shi-a', gloss: 'he will save' },
          { form: 'יָשִׂישׂ', sound: 'ya-sis', gloss: 'he will exult' },
          { form: 'בְּאַהֲבָתוֹ', sound: 'be-a-ha-va-to', gloss: 'in his love' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 15, what has the LORD already done before the command not to fear?', answer: 'He has removed your judgments and cleared away your enemy, and he is in your midst.' },
      { prompt: 'Which phrase in verse 17 repeats a phrase from verse 15?', answer: 'בְּקִרְבֵּךְ, in your midst.' },
      { prompt: 'In verse 16, who is told not to fear, and who is told not to let their hands go slack?', answer: 'Jerusalem is told not to fear; Zion is told not to let her hands go slack.' },
    ],
  },
  {
    slug: 'wb2-hag1-build',
    title: 'Consider your ways',
    aim: 'Read Haggai 1:5–8 as an open text: mark its verbs, sort its clauses, and learn to sit with what the passage leaves unresolved.',
    practices: ['Read the four verses aloud once, then read them again and circle every verb form you can identify.', 'Write out the repeated command and its two occurrences side by side, and note what stands between them.'],
    passage: { reference: 'Haggai 1:5–8', href: '/word/read?book=Haggai&chapter=1&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The difficult word at the end', body: 'The final clause of verse 8 is a genuine difficulty, and you should not smooth it over. The text itself sets a variant reading beside the main form, and the two do not read alike. Both readings, however, put the same speaker in the same position: the LORD states what he will do in response to the building. Notice that the verse closes with אָמַר יְהוָה, the plain report that the LORD has spoken. Whatever you decide about the variant, the clause is a divine commitment, not a human promise. Leave the textual question open and carry it with you; the grammar of the surrounding imperatives is clear even where the final verb is debated.' },
    ],
    steps: [
      {
        title: 'Start with the repeated command',
        body: 'The passage is framed by a command that appears twice, word for word. Find it first, because it sets the posture the whole oracle asks of you.',
        lines: [
          { form: 'שִׂימוּ', sound: 'si-mu', gloss: 'set, place — a plural command to the whole community', note: 'This is a qal imperative, second person masculine plural. The prophet addresses a group, not an individual.' },
          { form: 'לְבַבְכֶם', sound: 'le-vav-khem', gloss: 'your heart — the inner self where intention is formed', href: '/lexicon/H3824' },
          { form: 'עַל דַּרְכֵיכֶם', sound: 'al dar-khey-khem', gloss: 'on your ways — the courses of life you have been pursuing' },
        ],
      },
      {
        title: 'Watch what the verbs report',
        body: 'In verse 6 the people\'s activity is described in a run of verb forms, and each is met by a lack. Let the forms carry the weight before you interpret.',
        lines: [
          { form: 'זְרַעְתֶּם', sound: 'ze-ra-e-tem', gloss: 'you have sown — a completed act, stated plainly' },
          { form: 'אָכוֹל וְאֵין לְשָׂבְעָה', sound: 'a-khol ve-eyn le-sa-ve-a', gloss: 'eating, but there is no satisfaction — the act is named, the result is denied' },
          { form: 'וְהַמִּשְׂתַּכֵּר מִשְׂתַּכֵּר', sound: 've-ham-mis-tak-ker mis-tak-ker', gloss: 'the one who earns wages earns — the same participle twice, wages into a pierced purse' },
        ],
      },
      {
        title: 'Hear the turn in verse 8',
        body: 'The command shifts from looking inward to acting outward. Mark the imperatives and the promise that follows them.',
        lines: [
          { form: 'עֲלוּ הָהָר', sound: 'a-lu ha-har', gloss: 'go up the mountain — a plural command, the first move of obedience' },
          { form: 'וּבְנוּ הַבָּיִת', sound: 'u-vnu ha-ba-yit', gloss: 'and build the house — the goal of going up' },
          { form: 'וְאֶרְצֶה', sound: 've-er-tse', gloss: 'and I will be pleased — the speaker\'s own response, first person', href: '/lexicon/H7521' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does the command to set the heart appear, and what does its repetition suggest about the passage\'s structure?', answer: 'It appears in verse 5 and again in verse 7, identical in wording, bracketing the description of failed labor in verse 6.' },
      { prompt: 'In verse 6, what happens to the one who earns wages?', answer: 'The participle is repeated: the earner earns, but the wages go into a pierced purse, so nothing is kept.' },
      { prompt: 'What does the LORD say he will do after the house is built?', answer: 'He says he will be pleased, and the verse ends with the report that the LORD has spoken.' },
    ],
  },
  {
    slug: 'wb2-mal3-refine',
    title: 'The refiner at work',
    aim: 'Read Malachi 3:1–4 as an open text: mark the verbs, sort the clauses, and name what stays uncertain.',
    practices: ['Read the four verses aloud once. Then circle every form that carries a verb idea, participles included.', 'Write the clauses of verse 2 on separate lines. Mark which are questions and which give a reason.'],
    passage: { reference: 'Malachi 3:1–4', href: '/word/read?book=Malachi&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The refiner who sits', body: 'In verse 3 the refiner is also the one who sits. The sitting is not rest after the work; it is the posture of the craftsman who stays with the metal until the dross is gone. The same verse names the silver and then names the sons of Levi. Read the two together: the object being purified is a people, and the fire is the process, not the punishment. The verse ends with them becoming bringers of an offering in righteousness, so the refining has a purpose beyond itself. Hold that purpose in view as you read verse 4.' },
    ],
    steps: [
      {
        title: 'Mark the verbs first',
        body: 'Start with the forms that do something. In verse 1 the speaker sends, turns, and comes.',
        lines: [
          { form: 'שֹׁלֵחַ', sound: 'sho-le-akh', gloss: 'sending', note: 'A participle keeps the action open, so the sending stands before you as ongoing.' },
          { form: 'וּפִנָּה', sound: 'u-fin-na', gloss: 'and he will clear' },
          { form: 'יָבוֹא', sound: 'ya-vo', gloss: 'he will come', href: '/lexicon/H935' },
        ],
      },
      {
        title: 'Sort the clauses',
        body: 'Verse 2 opens with two questions, then gives the reason for them. Keep the questions and the reason apart.',
        lines: [
          { form: 'וּמִי מְכַלְכֵּל', sound: 'u-mi me-khal-kel', gloss: 'and who can endure' },
          { form: 'כִּי הוּא כְּאֵשׁ מְצָרֵף', sound: 'ki hu ke-esh me-tsa-ref', gloss: 'for he is like a refiner\'s fire' },
        ],
      },
      {
        title: 'List what is difficult',
        body: 'Some forms carry more than one possible sense. Write them down and leave the question open for now.',
        lines: [
          { form: 'מְכַלְכֵּל', sound: 'me-khal-kel', gloss: 'enduring, holding up' },
          { form: 'וְיָשַׁב', sound: 've-ya-shav', gloss: 'and he will sit' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 2, what two images describe the coming one?', answer: 'A refiner\'s fire and a washer\'s lye.' },
      { prompt: 'Whom does verse 3 name as the object of the purifying?', answer: 'The sons of Levi.' },
      { prompt: 'What does verse 4 say the offering of Judah and Jerusalem will be like?', answer: 'Like the days of old and like former years.' },
    ],
  },
  {
    slug: 'wb2-joel2-return',
    title: 'Return with all your heart',
    aim: 'Read Joel 2:12–14 as an open text: mark the verbs, sort the clauses, and carry one unresolved question about what God\'s return means here.',
    practices: ['Read the three verses aloud twice. First, mark every imperative you hear. Then mark every form that names the heart.', 'Write the three verses out by hand, one clause per line, with a wide margin for questions.'],
    passage: { reference: 'Joel 2:12–14', href: '/word/read?book=Joel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'workbench',
    notes: [
      { title: 'The heart, not the garment', body: 'The passage sets two objects side by side: לְבַבְכֶם in verse 13 and בִּגְדֵיכֶם in the same verse. The first is commanded to be torn; the second is forbidden. The outer act is not rejected in itself, but it is not the thing asked for here. The heart is named again in verse 12 with בְּכָל, so the demand is total rather than partial. Read the two verses together and ask what changes when the visible sign is set aside and the inner one required.' },
    ],
    steps: [
      {
        title: 'Mark the commands first',
        body: 'The passage opens with speech from the LORD, and the first thing he says is a command. Find the imperatives before you sort anything else.',
        lines: [
          { form: 'שֻׁבוּ', sound: 'shu-vu', gloss: 'return (plural, to the whole community)', note: 'This is the command the whole passage hangs on. It is addressed to many hearers at once, not to one person.' },
          { form: 'וְקִרְעוּ', sound: 've-ki-ru', gloss: 'and tear', href: '/lexicon/H7167' },
          { form: 'וְשׁוּבוּ', sound: 've-shu-vu', gloss: 'and return', href: '/lexicon/H7725' },
        ],
      },
      {
        title: 'Sort the clauses',
        body: 'Once the commands are marked, group the clauses by what they do. Some tell you what to do; one tells you why.',
        lines: [
          { form: 'כִּי חַנּוּן וְרַחוּם הוּא', sound: 'ki kha-nun ve-ra-khum hu', gloss: 'for he is gracious and compassionate', note: 'This clause gives the reason for the return. It describes the LORD, not the people.' },
          { form: 'וְאַל בִּגְדֵיכֶם', sound: 've-al big-dey-khem', gloss: 'and not your garments' },
        ],
      },
      {
        title: 'Name what stays uncertain',
        body: 'The last verse does not close with a promise. It opens with a question word and leaves the outcome with the LORD.',
        lines: [
          { form: 'מִי יוֹדֵעַ', sound: 'mi yo-de-a', gloss: 'who knows?' },
          { form: 'יָשׁוּב וְנִחָם', sound: 'ya-shuv ve-ni-kham', gloss: 'he may turn and be sorry' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two things does verse 13 set against each other, and which one is commanded?', answer: 'The heart and the garments. The heart is to be torn; the garments are not.' },
      { prompt: 'In verse 14, who is the subject of יָשׁוּב?', answer: 'The LORD. The verb that was a command to the people in verse 12 now describes a possible action of God.' },
      { prompt: 'What question does the passage leave you with?', answer: 'Whether the LORD will turn and leave a blessing is stated as open: מִי יוֹדֵעַ. The text does not answer it for you.' },
    ],
  },
]
