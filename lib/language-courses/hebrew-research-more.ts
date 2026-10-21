import type { CourseLesson } from './types'

export const hebrewResearchMoreLessons: CourseLesson[] = [
  {
    slug: 'res2-1kgs18-chain',
    title: 'Where the wayyiqtol chain runs on Carmel',
    aim: 'Does the narrator\'s wayyiqtol chain run evenly through 1 Kings 18:17–24, or does it pause where speech begins?',
    practices: ['Read verses 17–21 aloud and mark every wayyiqtol form you meet. Notice which subject each one takes.', 'Copy the two imperatives in verse 19 and the two jussives in verse 23. Say what each pair asks.'],
    passage: { reference: '1 Kings 18:17–24', href: '/word/read?book=1%20Kings&chapter=18&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Who moves the action', body: 'The evidence for a broken chain is real: in verse 21 the people\'s failure to answer is a qal perfect, and the surrounding speech is carried by wayyiqtol of saying rather than by fresh narrative steps. The counter-evidence is verse 24, where the narrator returns to wayyiqtol and makes the whole people its subject, so the chain does not simply stop at Elijah\'s speech. The judgement is that the chain runs on throughout, but its subject shifts: Ahab sends, Elijah approaches and speaks, and at the last the people themselves answer. The narrator lets the crowd close the scene that the king opened.' },
    ],
    steps: [
      {
        title: 'The chain gathers the scene',
        body: 'The narrator moves the scene with wayyiqtol forms that take a new subject each time. The chain is what carries you from the king\'s question to the mountain.',
        lines: [
          { form: 'וַיְהִי', sound: 'va-ye-hi', gloss: 'and it happened', note: 'This opens the scene as a temporal frame: the wayyiqtol of to be sets the time of Ahab\'s seeing before any speech begins.', href: '/lexicon/H1961' },
          { form: 'וַיִּשְׁלַח', sound: 'va-yish-lakh', gloss: 'and he sent' },
          { form: 'וַיִּקְבֹּץ', sound: 'va-yik-bots', gloss: 'and he gathered' },
        ],
      },
      {
        title: 'Speech interrupts the chain',
        body: 'Inside the scene the wayyiqtol of saying introduces direct speech, and the chain pauses while a speaker holds the floor. Elijah\'s words in verse 21 end not with a wayyiqtol but with a qal perfect, and the people give no answer.',
        lines: [
          { form: 'וַיִּגַּשׁ', sound: 'va-yi-gash', gloss: 'and he approached' },
          { form: 'עָנוּ', sound: 'a-nu', gloss: 'they answered', note: 'A qal perfect, not a wayyiqtol: the non-answer is stated as a settled fact rather than as a new step in the action.', href: '/lexicon/H6030' },
        ],
      },
      {
        title: 'The chain resumes at the assent',
        body: 'After Elijah\'s proposal the narrator picks the chain up again, and this time the people are the subject. The scene closes on their word, and the wayyiqtol carries it.',
        lines: [
          { form: 'וַיַּעַן', sound: 'va-ya-an', gloss: 'and he answered' },
          { form: 'וַיֹּאמְרוּ', sound: 'va-yo-me-ru', gloss: 'and they said' },
          { form: 'טוֹב הַדָּבָר', sound: 'tov ha-da-var', gloss: 'the matter is good' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 21, what form states that the people did not answer, and why does that matter for the chain?', answer: 'The qal perfect עָנוּ. It presents the silence as a fact rather than as a new wayyiqtol step, so the forward chain pauses there.' },
      { prompt: 'Who is the subject of the last wayyiqtol in verse 24, and what does that show?', answer: 'The people, in וַיֹּאמְרוּ. The chain that Ahab began ends with the crowd\'s assent, so the narrator hands the closing move to them.' },
      { prompt: 'Does the wayyiqtol chain break at Elijah\'s speech, or only pause?', answer: 'It pauses while he speaks and resumes in verse 24. The chain is continuous in the narrator\'s frame even where direct speech fills the middle.' },
    ],
  },
  {
    slug: 'res2-1kgs18-prayer',
    title: 'Where the chain breaks: the jussive in Elijah\'s prayer',
    aim: 'Where does the wayyiqtol chain break in Elijah\'s speech, and what does the break mark?',
    practices: ['Read 1 Kings 18:36 aloud and mark every verb that begins with a waw.', 'Read 18:37 and note which verbs do not begin with a waw.'],
    passage: { reference: '1 Kings 18:36–39', href: '/word/read?book=1%20Kings&chapter=18&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'What the break marks', body: 'The petition of verse 37 is bounded by wayyiqtol on either side: the narrative reports that Elijah drew near and spoke, and it reports what fire did and what the people said. Inside those bounds the imperative and the waw-imperfect stand out. The judgement is that the break is deliberate: the narrator\'s chain carries the event, and Elijah\'s volitional forms carry the request that the event answers. The niphal jussive in verse 36 shows the same volitional force can appear within speech, so the distinguishing feature of verse 37 is not volition as such but the shift from reported action to direct petition.' },
    ],
    steps: [
      {
        title: 'The narrative frame holds until the prayer',
        body: 'Verses 36 and 38–39 run on wayyiqtol, the ordinary narrative form. Verse 36 opens the scene this way, and the fire and the people\'s response close it the same way.',
        lines: [
          { form: 'וַיְהִי', sound: 'va-ye-hi', gloss: 'and it happened', href: '/lexicon/H1961' },
          { form: 'וַיִּגַּשׁ', sound: 'va-yi-gash', gloss: 'and he drew near' },
          { form: 'וַיֹּאמַר', sound: 'va-yo-mar', gloss: 'and he said' },
        ],
      },
      {
        title: 'Inside the speech the chain stops',
        body: 'When Elijah addresses God, the wayyiqtol stops. The first verb of the petition is an imperative, and the purpose clause that follows uses a simple imperfect with waw, not a wayyiqtol.',
        lines: [
          { form: 'עֲנֵנִי', sound: 'a-ne-ni', gloss: 'answer me', note: 'The imperative is repeated, and the repetition carries the urgency of the moment.', href: '/lexicon/H6030' },
          { form: 'וְיֵדְעוּ', sound: 've-ye-de-u', gloss: 'and let them know', href: '/lexicon/H3045' },
          { form: 'יִוָּדַע', sound: 'yiv-va-da', gloss: 'let it be known' },
        ],
      },
      {
        title: 'The counter-evidence: a wish inside the frame',
        body: 'One form in verse 36 is volitional without leaving the narrative frame: the niphal jussive. It shows that a volitional form can sit inside reported speech, so the break in verse 37 is not merely a change of speaker.',
        lines: [
          { form: 'הַיּוֹם', sound: 'ha-yom', gloss: 'today', href: '/lexicon/H3117' },
          { form: 'יִוָּדַע', sound: 'yiv-va-da', gloss: 'let it be known' },
          { form: 'כִּי', sound: 'ki', gloss: 'that' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb in verse 37 carries the petition itself, and what form is it?', answer: 'The imperative עֲנֵנִי, \'answer me\', repeated for urgency.' },
      { prompt: 'Why is the niphal jussive in verse 36 important for reading verse 37?', answer: 'It shows that a volitional form can stand inside reported speech, so the shift in verse 37 must be judged by the surrounding wayyiqtol frame, not by volition alone.' },
      { prompt: 'What returns after the prayer, and what does that return mark?', answer: 'The wayyiqtol returns in verses 38–39, marking the resumption of narrated event: fire falls and the people fall and speak.' },
    ],
  },
  {
    slug: 'res2-ps1-tenses',
    title: 'qatal and yiqtol in the two ways',
    aim: 'This lesson asks one question of the forms: does the switch from qatal in verse 1 to yiqtol in verse 2 mark a change of time, or a change in what kind of action is being described?',
    practices: ['Read verse 1 aloud and mark each of the three negated verbs. Say what the man is said never to have done.', 'Read verses 2 and 3 aloud. Notice where the verbs stop reporting a single past act.'],
    passage: { reference: 'Psalms 1:1–3', href: '/word/read?book=Psalms&chapter=1&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Why the forms change', body: 'The change from perfect to imperfect in these verses is best read as a change in aspect, not in tense. Verse 1 gathers three negated perfects, each presenting an act as a whole: הָלַךְ, עָמָד, יָשָׁב. Verse 2 answers with a single imperfect, יֶהְגֶּה, and adds יוֹמָם וָלָיְלָה, which fixes the action as recurring. Verse 3 continues in the imperfect with יִתֵּן and יַצְלִיחַ, and the sequential perfect וְהָיָה links the comparison to what precedes. The forms do not say the man once walked and now studies; they contrast a settled refusal with a sustained practice. Read the perfects as the whole shape of the life avoided, and the imperfects as the ongoing shape of the life commended.' },
    ],
    steps: [
      {
        title: 'Three settled acts in verse 1',
        body: 'The first verse describes the blessed man by what he did not do. Each of the three verbs is a qal perfect, the form that presents an action as a whole.',
        lines: [
          { form: 'הָלַךְ', sound: 'ha-lakh', gloss: 'he walked', note: 'A qal perfect, negated by לֹא. The line presents the walking as a completed whole, not as a habit in progress.', href: '/lexicon/H1980' },
          { form: 'עָמָד', sound: 'a-mad', gloss: 'he stood', href: '/lexicon/H5975' },
          { form: 'יָשָׁב', sound: 'ya-shav', gloss: 'he sat' },
        ],
      },
      {
        title: 'A habit in verse 2',
        body: 'Verse 2 turns from what the man avoided to what he does. The verb here is a qal imperfect, the form that presents an action as ongoing or repeated.',
        lines: [
          { form: 'יֶהְגֶּה', sound: 'ye-he-ge', gloss: 'he mutters, he recites', note: 'A qal imperfect. Paired with יוֹמָם וָלָיְלָה, it describes a practice that recurs, not one finished act.' },
          { form: 'יוֹמָם', sound: 'yo-mam', gloss: 'by day', href: '/lexicon/H3119' },
          { form: 'וָלָיְלָה', sound: 'va-la-ye-la', gloss: 'and night', href: '/lexicon/H3915' },
        ],
      },
      {
        title: 'The tree in verse 3',
        body: 'Verse 3 opens with a sequential perfect and then continues in the imperfect. The picture is a tree whose giving keeps happening in its season.',
        lines: [
          { form: 'וְהָיָה', sound: 've-ha-ya', gloss: 'and he will be', href: '/lexicon/H1961' },
          { form: 'יִתֵּן', sound: 'yi-ten', gloss: 'it gives' },
          { form: 'יַצְלִיחַ', sound: 'yats-li-akh', gloss: 'he makes prosper', href: '/lexicon/H6743' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the three negated verbs in verse 1 have in common in their form, and what does that form contribute?', answer: 'All three are qal perfects. They present each refused act as a complete whole rather than as an ongoing habit.' },
      { prompt: 'Why is יֶהְגֶּה in verse 2 an imperfect rather than a perfect?', answer: 'Because the line describes a repeated practice, reinforced by יוֹמָם וָלָיְלָה. The imperfect presents the action as ongoing.' },
      { prompt: 'Does the shift from perfect to imperfect in these verses require a shift from past to future time?', answer: 'No. The shift is one of aspect: settled acts viewed as wholes in verse 1, sustained and recurring action in verses 2 and 3.' },
    ],
  },
  {
    slug: 'res2-ps23-yiqtol',
    title: 'The yiqtol sequence of the shepherd psalm',
    aim: 'Answer one question from the forms of Psalm 23:1–4: do the imperfect verbs of verses 2–4 present habitual, repeated care, or a single projected future, and what in the forms decides it?',
    practices: ['Read verses 1–4 aloud and mark every imperfect verb. Note which ones carry a suffix for \'me\'.', 'In verses 2–3, note who acts and who receives the action.'],
    passage: { reference: 'Psalms 23:1–4', href: '/word/read?book=Psalms&chapter=23&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Why the sequence reads as ongoing care', body: 'The question is whether these imperfects promise a single future act or describe care that keeps happening. The forms themselves do not settle it, since the same imperfect shape serves both. What tips the reading is the company they keep. The verbs of verses 2–3 follow the noun רֹעִי, a participle describing the LORD as shepherd, and a participle names an ongoing role. Each of those verbs also carries the suffix for \'me\', so the care is directed at the speaker again and again. Verse 4 then places two first-person imperfects, אֵלֵךְ and אִירָא, inside that same care, and the comfort of יְנַחֲמֻנִי answers them. The sequence holds together as sustained care, not a single event.' },
    ],
    steps: [
      {
        title: 'The verbs that carry the speaker',
        body: 'In verses 2–3 the shepherding verbs are third person and each ends with a suffix for \'me\'. The shepherd acts, and the speaker is the object of the acting.',
        lines: [
          { form: 'יַרְבִּיצֵנִי', sound: 'yar-bi-tse-ni', gloss: 'he causes me to lie down', note: 'The form is hiphil, so the shepherd is the cause and the speaker the one made to rest.' },
          { form: 'יְנַהֲלֵנִי', sound: 'ye-na-ha-le-ni', gloss: 'he leads me', href: '/lexicon/H5095' },
          { form: 'יַנְחֵנִי', sound: 'yan-khe-ni', gloss: 'he leads me', href: '/lexicon/H5148' },
        ],
      },
      {
        title: 'The verbs the speaker owns',
        body: 'Two imperfects in the passage are first person singular, and both sit in verse 4. There the speaker is the one who walks and the one who does not fear.',
        lines: [
          { form: 'אֵלֵךְ', sound: 'e-lekh', gloss: 'I walk', href: '/lexicon/H3212' },
          { form: 'אִירָא', sound: 'i-ra', gloss: 'I fear', note: 'The negative לֹא stands before it, so the line denies fear rather than naming it.', href: '/lexicon/H3372' },
        ],
      },
      {
        title: 'The closing comfort',
        body: 'The last verb of the passage is third person plural, and its subject is the pair named just before it: staff and support.',
        lines: [
          { form: 'הֵמָּה', sound: 'hem-ma', gloss: 'they' },
          { form: 'יְנַחֲמֻנִי', sound: 'ye-na-kha-mu-ni', gloss: 'they comfort me', href: '/lexicon/H5162' },
        ],
      },
    ],
    checks: [
      { prompt: 'What decides whether the imperfects of verses 2–3 describe repeated care or one future act?', answer: 'The forms alone do not decide it. The participle רֹעִי for the LORD\'s ongoing role, and the suffix for \'me\' on each shepherding verb, point to sustained care.' },
      { prompt: 'Who is the subject of יְנַחֲמֻנִי, and what in the verse shows it?', answer: 'Staff and support, named immediately before the pronoun הֵמָּה, which the verb then takes up.' },
      { prompt: 'Which imperfects in the passage have the speaker as subject, and where do they stand?', answer: 'אֵלֵךְ and אִירָא, both in verse 4.' },
    ],
  },
  {
    slug: 'res2-isa6-call',
    title: 'Seeing and speaking in Isaiah\'s call vision',
    aim: 'Does the Hebrew mark the shift from seeing to speaking in Isaiah 6:1–5, and how?',
    practices: ['Read verses 1 and 5 aloud and mark every first-person form. Note which are wayyiqtol and which are perfect.', 'List the participles in verses 1–2 and say what each one holds in view: a posture, a rank, or an action.'],
    passage: { reference: 'Isaiah 6:1–5', href: '/word/read?book=Isaiah&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Why the frame matters', body: 'The passage opens with וָאֶרְאֶה and closes with וָאֹמַר, both first-person wayyiqtol. Between them the throne room is held in participles: יֹשֵׁב, עֹמְדִים, מְלֵאִים. The effect is a contrast between a world that simply is and a prophet who is moved through time. Isaiah does not describe a static tableau and then comment on it. He is carried from sight to speech, and the grammar carries him. The judgement the forms support is this: the shift from participle to wayyiqtol is the passage\'s way of marking the moment the vision becomes a word addressed to the prophet.' },
    ],
    steps: [
      {
        title: 'The seer\'s own verbs',
        body: 'Isaiah\'s account of his experience is carried by first-person wayyiqtol forms, the narrative backbone of the passage. They report events in sequence.',
        lines: [
          { form: 'וָאֶרְאֶה', sound: 'va-er-e', gloss: 'and I saw', note: 'The opening verb of the vision. It sets the scene as a report of what happened to the prophet.', href: '/lexicon/H7200' },
          { form: 'וָאֹמַר', sound: 'va-o-mar', gloss: 'and I said', note: 'The same wayyiqtol pattern returns when Isaiah finally speaks, closing the frame opened in verse 1.', href: '/lexicon/H559' },
        ],
      },
      {
        title: 'What stands around the throne',
        body: 'The scene itself is painted with participles, forms that hold a figure steady rather than move it forward.',
        lines: [
          { form: 'יֹשֵׁב', sound: 'yo-shev', gloss: 'seated' },
          { form: 'עֹמְדִים', sound: 'o-me-dim', gloss: 'standing', href: '/lexicon/H5975' },
          { form: 'רָאוּ', sound: 'ra-u', gloss: 'have seen', href: '/lexicon/H7200' },
        ],
      },
      {
        title: 'The counter-evidence',
        body: 'Not every verb in the scene is a participle or a wayyiqtol. The seraphim\'s cry and the shaking of the doorposts use other forms, and they must be weighed before any judgement.',
        lines: [
          { form: 'וְקָרָא', sound: 've-ka-ra', gloss: 'and one called', href: '/lexicon/H7121' },
          { form: 'וַיָּנֻעוּ', sound: 'va-ya-nuu', gloss: 'and they shook' },
          { form: 'יִמָּלֵא', sound: 'yim-ma-le', gloss: 'it was filling' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the judgement about the verb forms in verses 1 and 5, and what is the reason?', answer: 'The vision is framed by first-person wayyiqtol (וָאֶרְאֶה, וָאֹמַר), while the throne scene is held in participles. The change marks the movement from seeing to speaking.' },
      { prompt: 'Which form shows that Isaiah\'s confession rests on a completed sight?', answer: 'רָאוּ, a qal perfect, \'have seen.\'' },
      { prompt: 'Name one form in the passage that is neither a participle nor a first-person wayyiqtol, and say what it does.', answer: 'וַיָּנֻעוּ is a third-person wayyiqtol; it reports the shaking of the doorposts as an event in the scene.' },
    ],
  },
  {
    slug: 'res2-isa40-comfort',
    title: 'Imperative and qatal in the comfort oracle',
    aim: 'Does the shift from plural imperatives to qatal and weqatal forms mark a move from commanded speech to assured outcome, and where does it fall?',
    practices: ['Read verses 1–2 aloud and mark each imperative with your voice.', 'List every verb in verses 3–5 in order and label each one imperative, perfect, or sequential perfect before you read the notes.'],
    passage: { reference: 'Isaiah 40:1–5', href: '/word/read?book=Isaiah&chapter=40&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Where the shift falls', body: 'The move from command to assurance is not a single hinge but a graded one. In verse 2 the imperatives stand, yet everything they are told to say is already perfect: מָלְאָה, נִרְצָה, לָקְחָה. The comforters command nothing new; they announce a finished state. In verses 3–4 the imperatives פַּנּוּ and יַשְּׁרוּ still direct a human task, but the terrain answers with יִנָּשֵׂא and יִשְׁפָּלוּ, and the levelling is sealed by וְהָיָה. Verse 5 then gives the goal in וְנִגְלָה and וְרָאוּ, closed by דִּבֵּר. The judgement: the imperatives govern the announcing, the perfects and sequential perfects carry the announced reality, and the final perfect of speech guarantees it.' },
    ],
    steps: [
      {
        title: 'The commands are addressed to a plural body',
        body: 'The oracle opens with imperatives in the second person plural. They are not addressed to Jerusalem but to a group told to act on her behalf.',
        lines: [
          { form: 'נַחֲמוּ', sound: 'na-kha-mu', gloss: 'comfort (plural, said twice for emphasis)', note: 'The doubling is the first thing the ear meets: the same form stands twice at the head of the book\'s comfort section.', href: '/lexicon/H5162' },
          { form: 'דַּבְּרוּ', sound: 'dab-ru', gloss: 'speak' },
          { form: 'וְקִרְאוּ', sound: 've-ki-ru', gloss: 'and call out', href: '/lexicon/H7121' },
        ],
      },
      {
        title: 'The grounds are stated as completed fact',
        body: 'Each reason for comfort is introduced by כִּי and carried by a perfect. The speakers are told to announce what is already true, not what should become true.',
        lines: [
          { form: 'מָלְאָה', sound: 'ma-le-a', gloss: 'she has been filled (her term of service is complete)', href: '/lexicon/H4390' },
          { form: 'נִרְצָה', sound: 'nir-tsa', gloss: 'it has been accepted (her guilt is paid)', href: '/lexicon/H7521' },
          { form: 'לָקְחָה', sound: 'la-ke-kha', gloss: 'she has received (from the hand of the LORD)', href: '/lexicon/H3947' },
        ],
      },
      {
        title: 'The highway scene turns on sequential perfects',
        body: 'Verses 3–4 begin with imperatives about clearing a road, then switch to forms that report what will happen to the terrain. Verse 5 completes the sequence with two more sequential perfects and grounds the whole in a perfect of speech.',
        lines: [
          { form: 'פַּנּוּ', sound: 'pa-nu', gloss: 'clear (the road)' },
          { form: 'יִנָּשֵׂא', sound: 'yin-na-se', gloss: 'will be raised (every valley)' },
          { form: 'וְנִגְלָה', sound: 've-nig-la', gloss: 'and there will be revealed (the glory of the LORD)', note: 'The same waw-plus-perfect pattern carries the outcome: the glory is revealed and all flesh sees, and the reason given is that the mouth of the LORD has spoken.', href: '/lexicon/H1540' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 2, are the comforters commanded to bring about the forgiveness or to report it?', answer: 'To report it. The three כִּי clauses use perfects (מָלְאָה, נִרְצָה, לָקְחָה), so the state is already accomplished and the imperatives only send messengers to say so.' },
      { prompt: 'What do the sequential perfects in verse 5 add that the imperatives of verse 3 do not?', answer: 'They state the outcome rather than the task. פַּנּוּ and יַשְּׁרוּ direct the road to be cleared, while וְנִגְלָה and וְרָאוּ report that the glory is revealed and all flesh sees it.' },
      { prompt: 'What grounds the certainty of the whole oracle?', answer: 'The closing perfect דִּבֵּר with פִּי יְהוָה: the LORD\'s own mouth has spoken, so the commands and the outcomes rest on a word already uttered.' },
    ],
  },
  {
    slug: 'res2-deut11-layup',
    title: 'the imperative chain that puts the words on the heart',
    aim: 'Does the chain of verbs in verses 18–20 command the people, or only describe what they will do?',
    practices: ['Read verses 18–20 aloud and mark each verb that carries a prefixed conjunction.', 'For each marked verb, decide whether the form addresses the people as a command or reports an action.'],
    passage: { reference: 'Deuteronomy 11:18–21', href: '/word/read?book=Deuteronomy&chapter=11&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'why the chain matters', body: 'The verbs of verses 18–20 are sequential perfects with prefixed conjunction, and each is second person. Hebrew uses this form to carry a command forward from an earlier imperative or directive. Here the chain begins with וְשַׂמְתֶּם and runs through וּקְשַׁרְתֶּם, וְהָיוּ, וְלִמַּדְתֶּם, and וּכְתַבְתָּם. The purpose clause of verse 21, introduced by לְמַעַן with the imperfect יִרְבּוּ, names the outcome of obedience. The forms themselves do not settle the question; the opening directive and the purpose clause together do. Read the series as one act of obedience with several parts, not as a list of separate duties.' },
    ],
    steps: [
      {
        title: 'the forms that carry the chain',
        body: 'Every main verb in verses 18–20 is built the same way: a prefixed conjunction joined to a perfect form. Each is second person plural, and verse 20 turns to second person singular.',
        lines: [
          { form: 'וְשַׂמְתֶּם', sound: 've-sam-tem', gloss: 'and you shall set', note: 'Second person plural, so the address is to the whole community.' },
          { form: 'וּקְשַׁרְתֶּם', sound: 'u-kshar-tem', gloss: 'and you shall bind' },
          { form: 'וְלִמַּדְתֶּם', sound: 've-lim-mad-tem', gloss: 'and you shall teach' },
          { form: 'וּכְתַבְתָּם', sound: 'u-khtav-tam', gloss: 'and you shall write them', note: 'The switch to second person singular narrows the address to the individual household.' },
        ],
      },
      {
        title: 'the evidence against a plain command',
        body: 'A sequential perfect is not the same shape as an imperative. Hebrew can use this form to continue a command, but the form itself does not carry imperative force on its own. The force comes from what stands before it.',
        lines: [
          { form: 'לְדַבֵּר', sound: 'le-da-ber', gloss: 'to speak' },
          { form: 'בְּשִׁבְתְּךָ', sound: 'be-shiv-te-kha', gloss: 'when you sit' },
          { form: 'וּבְקוּמֶךָ', sound: 'u-vku-me-kha', gloss: 'and when you rise', href: '/lexicon/H6965' },
        ],
      },
      {
        title: 'the judgement',
        body: 'The chain hangs on the opening verb of verse 18, which the passage presents as the first act the people are to perform. Read that way, the whole series is directive: set, bind, teach, write. The purpose clause in verse 21 confirms it, since a promise of long days is given to those who do these things.',
        lines: [
          { form: 'לְמַעַן', sound: 'le-ma-an', gloss: 'so that', href: '/lexicon/H4616' },
          { form: 'יִרְבּוּ', sound: 'yir-bu', gloss: 'they may multiply', href: '/lexicon/H7235' },
          { form: 'יְמֵיכֶם', sound: 'ye-mey-khem', gloss: 'your days', href: '/lexicon/H3117' },
        ],
      },
    ],
    checks: [
      { prompt: 'Are the verbs of verses 18–20 imperatives in form?', answer: 'No. They are sequential perfects with a prefixed conjunction, second person plural, and second person singular at verse 20.' },
      { prompt: 'What in the passage shows the chain is directive rather than merely descriptive?', answer: 'The chain opens with the directive וְשַׂמְתֶּם, and verse 21 attaches a purpose and promise to the doing of these things.' },
      { prompt: 'Where does the address shift from plural to singular, and what does that shift do?', answer: 'At וּכְתַבְתָּם in verse 20. The command moves from the community to the individual household and its doorposts and gates.' },
    ],
  },
  {
    slug: 'res2-prov3-chain',
    title: 'Jussive and imperative in the instruction',
    aim: 'Why does the sage forbid with a jussive after אַל but command with a plain imperative, and what does that show about how the instruction works?',
    practices: ['Read verses 1–8 and mark every verb addressed to the student. Sort them into those preceded by אַל and those standing alone.', 'For each verb after אַל, note whether it is second person or third person, and who the subject is.'],
    passage: { reference: 'Proverbs 3:1–8', href: '/word/read?book=Proverbs&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Why the jussive and not the imperative after אַל', body: 'Biblical Hebrew does not put a plain imperative after אַל; the negative particle takes a jussive. That is why the prohibitions here read תִּשְׁכָּח and תְּהִי and not the imperative forms you meet in the positive commands. The jussive is also the mood that can carry a third-person subject, which is how the sage can say יִצֹּר of the heart and אַל יַעַזְבֻךָ of loyalty and truth without addressing those subjects directly. The positive commands, by contrast, are all second-person imperatives: קָשְׁרֵם, כָּתְבֵם, בְּטַח, דָעֵהוּ, יְרָא, וְסוּר. The grammar itself marks the difference between what the student must do and what must not happen to or around the student.' },
    ],
    steps: [
      {
        title: 'The prohibitions use jussive forms',
        body: 'The particle אַל governs a jussive, and in this passage those jussives carry the sage\'s prohibitions. The verb after אַל is not always second person.',
        lines: [
          { form: 'אַל תִּשְׁכָּח', sound: 'al tish-kakh', gloss: 'do not forget', note: 'A second-person jussive after אַל, addressed to the son. The student is the one who must not forget.' },
          { form: 'יִצֹּר', sound: 'yi-tsor', gloss: 'let it watch' },
          { form: 'אַל יַעַזְבֻךָ', sound: 'al ya-az-vu-kha', gloss: 'do not let them forsake you' },
        ],
      },
      {
        title: 'The positive commands stand without a particle',
        body: 'Where the sage wants action rather than restraint, the verb is a plain imperative with no negative particle in front of it. These imperatives carry the weight of the instruction.',
        lines: [
          { form: 'קָשְׁרֵם', sound: 'ka-she-rem', gloss: 'bind them' },
          { form: 'כָּתְבֵם', sound: 'ka-te-vem', gloss: 'write them' },
          { form: 'בְּטַח', sound: 'be-takh', gloss: 'trust' },
        ],
      },
      {
        title: 'A jussive that forbids a state',
        body: 'One line resists the simple division. A jussive after אַל can forbid a condition rather than an act, and the passage uses it that way.',
        lines: [
          { form: 'אַל תְּהִי חָכָם', sound: 'al te-hi kha-kham', gloss: 'do not be wise' },
          { form: 'יְרָא', sound: 'ye-ra', gloss: 'fear', href: '/lexicon/H3372' },
          { form: 'וְסוּר', sound: 've-sur', gloss: 'and turn aside', href: '/lexicon/H5493' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why does the sage write תִּשְׁכָּח after אַל rather than an imperative form of the same verb?', answer: 'Because אַל takes the jussive, not the imperative. The prohibition is expressed with the mood of prohibition, while the positive commands of the passage use second-person imperatives.' },
      { prompt: 'What does the third-person jussive יִצֹּר allow the sage to say that a second-person command would not?', answer: 'It names the heart as the one that is to watch, so the instruction describes what must happen within the student rather than issuing a direct command to the student.' },
      { prompt: 'In verse 7, how do the two halves of the line divide between jussive and imperative?', answer: 'The first half forbids a standing estimate of oneself with אַל תְּהִי חָכָם, and the second half commands action with the imperatives יְרָא and וְסוּר.' },
    ],
  },
  {
    slug: 'res2-mic6-require',
    title: 'What the LORD asks, and what he does not',
    aim: 'Does Micah 6:8 reject sacrifice itself, or sacrifice offered instead of justice and loyalty? Answer from the forms.',
    practices: ['Read verses 6 and 7 and mark every first-person form the speaker uses of himself.', 'Read verse 8 and count the items the LORD is said to seek. Compare that count with the offers in verses 6 and 7.'],
    passage: { reference: 'Micah 6:6–8', href: '/word/read?book=Micah&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Does verse 8 cancel the offerings?', body: 'The counter-evidence for reading verse 8 as abolishing sacrifice is real: the offerings of verses 6–7 are piled up as questions, and none of them is answered with approval. But the answer is introduced by כִּי אִם, which sets the requirement over against the offers rather than adding to them, and the three items it names are justice, covenant loyalty, and a humble walk. The passage nowhere says the altar is wrong; it says the LORD is seeking something else from the one who asks. The evidence of the forms supports a contrast of priority, not a repeal. The questioner wanted to know what would satisfy; the answer tells him what the LORD is actually seeking.' },
    ],
    steps: [
      {
        title: 'The speaker escalates',
        body: 'The questioner begins with a modest proposal and climbs. Each line raises the price, and the verbs stay in the first person.',
        lines: [
          { form: 'אֲקַדֵּם', sound: 'a-ka-dem', gloss: 'shall I meet, come before him' },
          { form: 'אִכַּף', sound: 'i-kaf', gloss: 'shall I bow myself' },
          { form: 'הַאֲקַדְּמֶנּוּ', sound: 'ha-a-kad-me-nu', gloss: 'shall I meet him' },
          { form: 'הַאֶתֵּן', sound: 'ha-e-ten', gloss: 'shall I give' },
        ],
      },
      {
        title: 'The escalation reaches its limit',
        body: 'The final offer is not more animals but a child, and the speaker names it with two heavy nouns. This is the point where the rhetoric has to break.',
        lines: [
          { form: 'בְּכוֹרִי', sound: 'be-kho-ri', gloss: 'my firstborn' },
          { form: 'פִּשְׁעִי', sound: 'pish-i', gloss: 'for my transgression' },
          { form: 'חַטַּאת', sound: 'khat-tat', gloss: 'for the sin of' },
          { form: 'נַפְשִׁי', sound: 'naf-shi', gloss: 'my soul, my life' },
        ],
      },
      {
        title: 'The answer names what is sought',
        body: 'The reply is not a fourth and larger offering. It is a different kind of thing, and the verb that introduces it is a perfect, a finished announcement.',
        lines: [
          { form: 'הִגִּיד', sound: 'hi-geed', gloss: 'he has told, declared' },
          { form: 'דּוֹרֵשׁ', sound: 'do-resh', gloss: 'is seeking, requiring', href: '/lexicon/H1875' },
          { form: 'מִשְׁפָּט', sound: 'mish-pat', gloss: 'justice' },
          { form: 'חֶסֶד', sound: 'khe-sed', gloss: 'covenant loyalty, steadfast kindness', href: '/lexicon/H2617' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the speaker offer last, and what does he call it?', answer: 'His firstborn, named as his transgression and the sin of his soul.' },
      { prompt: 'What three things does the LORD seek in verse 8?', answer: 'To do justice, to love covenant loyalty, and to walk humbly with God.' },
      { prompt: 'Does the passage abolish sacrifice, or subordinate it? Give the reason from the text.', answer: 'It subordinates it. The offerings are posed as unanswered questions, and the answer is set over against them with כִּי אִם, naming justice, loyalty, and a humble walk rather than condemning the altar.' },
    ],
  },
  {
    slug: 'res2-hab3-ki',
    title: 'The ki clause and the yiqtol resolution',
    aim: 'Does the כִּי clause of verse 17 set a condition, or a circumstance that verse 18 answers with resolve?',
    practices: ['Read verse 17 and count the negatives before any positive word appears.', 'Name the two cohortative verbs of verse 18 and say what וַאֲנִי adds to them.'],
    passage: { reference: 'Habakkuk 3:17–19', href: '/word/read?book=Habakkuk&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Why the cohortative settles the question', body: 'The two verbs of verse 18, אֶעְלוֹזָה and אָגִילָה, are both cohortative first person singular. A cohortative expresses the speaker\'s own will, so the verse does not predict a future change of fortune; it commits the speaker to joy in the midst of the ruin that verse 17 describes. The perfects of verse 17 (כִּחֵשׁ, עָשָׂה, גָּזַר) report losses already real, and the negatives וְאֵין close the list twice. Against that closed account stands וַאֲנִי with its two cohortatives. The כִּי clause is therefore circumstance, not condition: it names what is true, and verse 18 answers it with resolve rather than with a promise that the fields will yield again.' },
    ],
    steps: [
      {
        title: 'The shape of the כִּי clause',
        body: 'Verse 17 opens with כִּי and then piles up negatives. Nothing in the clause is marked as a question or a wish. It reads as a list of circumstances held before the reader.',
        lines: [
          { form: 'כִּי', sound: 'ki', gloss: 'for, introducing the circumstance that follows' },
          { form: 'לֹא תִפְרָח', sound: 'lo tif-rakh', gloss: 'it will not sprout — the fig tree fails' },
          { form: 'וְאֵין יְבוּל', sound: 've-eyn ye-vul', gloss: 'and there is no produce' },
        ],
      },
      {
        title: 'Perfects that report, not predict',
        body: 'The verbs of verse 17 are perfects. They report what has happened to the vine, the field, the fold, and the stall. The one imperfect in the verse, תִפְרָח, sits under לֹא and describes the fig tree\'s failure.',
        lines: [
          { form: 'כִּחֵשׁ', sound: 'ki-khesh', gloss: 'has dealt falsely — the work of the olive gives nothing' },
          { form: 'עָשָׂה', sound: 'a-sa', gloss: 'has made — the fields have produced no food' },
          { form: 'גָּזַר', sound: 'ga-zar', gloss: 'has been cut off — the flock is gone from the fold' },
        ],
      },
      {
        title: 'The resolution in the cohortatives',
        body: 'Verse 18 turns on וַאֲנִי, which sets the speaker over against the losses just listed. The two verbs that follow are cohortatives, forms of self-commitment. The answer to the כִּי clause is not a new circumstance but a resolve.',
        lines: [
          { form: 'וַאֲנִי', sound: 'wa-a-nee', gloss: 'but I — the speaker set against the ruin', href: '/lexicon/H589' },
          { form: 'אֶעְלוֹזָה', sound: 'e-e-lo-za', gloss: 'let me exult in the LORD', href: '/lexicon/H5937' },
          { form: 'אָגִילָה', sound: 'a-gi-la', gloss: 'let me rejoice in the God of my salvation', href: '/lexicon/H1523' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is the כִּי of verse 17 conditional or circumstantial, and which forms decide it?', answer: 'Circumstantial. The perfects of verse 17 report losses as fact, and the cohortatives of verse 18 answer them with the speaker\'s own resolve rather than with a condition and its consequence.' },
      { prompt: 'What do the two cohortatives of verse 18 commit the speaker to?', answer: 'To exult in the LORD and to rejoice in the God of his salvation, spoken as his own resolve while the ruin of verse 17 still stands.' },
      { prompt: 'How does וַאֲנִי function after the list of losses?', answer: 'It sets the speaker over against the circumstances just named and introduces the resolution that the rest of verse 18 carries.' },
    ],
  },
  {
    slug: 'res2-lam3-qatal',
    title: 'Qatal in the acrostic and the new morning',
    aim: 'Do the perfect forms in Lamentations 3:22–24 report finished events, or a present state the acrostic line requires?',
    practices: ['Read verses 22–24 aloud twice. Mark every verb, then note which verbs name a subject.', 'Copy the three verses by hand. Beside each verb, write whether its action is finished or still going on.'],
    passage: { reference: 'Lamentations 3:22–24', href: '/word/read?book=Lamentations&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Why the perfects here are not past tense', body: 'Hebrew perfect forms can report a completed act, but they can also state a condition that holds. In verse 22 the two negated perfects, תָמְנוּ and כָלוּ, deny that the LORD\'s steadfast love and compassion have run out. The denial is not about a moment in the past; it is about a state that continues. Verse 24 confirms the reading: after אָמְרָה reports the settled resolve of the poet\'s life, the imperfect אוֹחִיל shows that the waiting is still to come. The perfect grounds the hope; the imperfect carries it forward. Read the perfects as present realities, and the acrostic\'s movement from line to line makes sense.' },
    ],
    steps: [
      {
        title: 'The evidence of the perfect forms',
        body: 'Three verbs here are qal perfect, and each names a completed state or act. Read them in order and watch what each adds to the sentence.',
        lines: [
          { form: 'תָמְנוּ', sound: 'ta-me-nu', gloss: 'they have not come to an end', href: '/lexicon/H8552' },
          { form: 'כָלוּ', sound: 'kha-lu', gloss: 'they have not been finished', href: '/lexicon/H3615' },
          { form: 'אָמְרָה', sound: 'a-me-ra', gloss: 'she has said', href: '/lexicon/H559' },
        ],
      },
      {
        title: 'The counter-evidence: a present that will not close',
        body: 'The same verses carry a form that points forward, and an adjective describing something arriving fresh. These pull against reading the whole passage as finished history.',
        lines: [
          { form: 'אוֹחִיל', sound: 'o-khil', gloss: 'I will wait', note: 'An imperfect, not a perfect. Whatever the perfects have settled, the poet\'s response to it still lies ahead of him.', href: '/lexicon/H3176' },
          { form: 'חֲדָשִׁים', sound: 'kha-da-shim', gloss: 'new' },
          { form: 'לַבְּקָרִים', sound: 'lab-ka-rim', gloss: 'for the mornings' },
        ],
      },
      {
        title: 'The judgement',
        body: 'The perfects do not report events that ended in the past. They state what is settled and true, and the imperfect in verse 24 shows the poet still living toward it. The acrostic supports this: each line is a fresh start, and the grammar moves with it.',
        lines: [
          { form: 'רַבָּה אֱמוּנָתֶךָ', sound: 'ra-ba e-mu-na-te-kha', gloss: 'great is your faithfulness' },
          { form: 'חֶלְקִי יְהוָה', sound: 'khel-ki a-do-nai', gloss: 'the LORD is my portion', note: 'A verbless clause. The poet names what he has, and the naming itself is the assertion.' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 22, does תָמְנוּ describe an event that ended, or a state that continues? Give your reason from the form.', answer: 'A state that continues. The verb is negated, and what is denied is that the LORD\'s steadfast love has come to an end. The denial holds now, not only at some past moment.' },
      { prompt: 'What does אוֹחִיל in verse 24 add to the argument of the passage?', answer: 'It is an imperfect, so it points to waiting still ahead. The perfects in verses 22 and 24 establish what is settled; the imperfect shows the poet\'s response is ongoing.' },
      { prompt: 'Why does the acrostic shape of Lamentations 3 suit this reading of the verbs?', answer: 'Each line begins a new letter and a fresh start. The perfects state what holds, and the imperfect in verse 24 shows the poet still waiting within that settled hope.' },
    ],
  },
  {
    slug: 'res2-1sam17-nominal',
    title: 'The verbless clause of the duel speech',
    aim: 'Does 1 Samuel 17:45–47 carry its central claim in verbless clauses or in clauses with finite verbs?',
    practices: ['Read 17:45 aloud and mark every clause that has no finite verb.', 'List the pronouns in 17:45 and note what each one points to.'],
    passage: { reference: '1 Samuel 17:45–47', href: '/word/read?book=1%20Samuel&chapter=17&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Why the verbless clauses carry the argument', body: 'The speech is framed by clauses that have no finite verb: the opening contrast of the two participles in 17:45, and the closing statement that the battle belongs to the LORD in 17:47. Between them stand the finite forms that announce what the LORD will do. The effect is that the middle of the speech is the action, while the frame is the identity of the parties and the ownership of the outcome. The negative clause in 17:47 is the pivot: it denies that sword and spear are the means of saving, and the verbless clause that follows gives the reason. Read this way, the grammar enacts the claim the speech makes.' },
    ],
    steps: [
      {
        title: 'The opening contrast',
        body: 'David\'s first sentence sets the Philistine and himself side by side. Each side is named by a pronoun and described by a participle, so neither half needs a finite verb to stand.',
        lines: [
          { form: 'אַתָּה בָּא', sound: 'a-ta ba', gloss: 'you are coming', note: 'A pronoun plus a participle: the pronoun carries the subject and the participle carries the action.' },
          { form: 'וְאָנֹכִי בָא', sound: 've-a-no-khi va', gloss: 'and I am coming' },
          { form: 'בְּשֵׁם יְהוָה צְבָאוֹת', sound: 'be-shem a-do-nai tse-va-ot', gloss: 'in the name of the LORD of armies' },
        ],
      },
      {
        title: 'The finite verbs that follow',
        body: 'From the middle of 17:45 the speech changes gear. A relative clause with a perfect verb names what the Philistine has done, and 17:46 opens with a run of finite forms that announce what will happen.',
        lines: [
          { form: 'אֲשֶׁר חֵרַפְתָּ', sound: 'a-sher khe-raf-ta', gloss: 'whom you have taunted', note: 'The perfect verb looks back on an act already done.' },
          { form: 'יְסַגֶּרְךָ יְהוָה בְּיָדִי', sound: 'ye-sa-ger-kha a-do-nai be-ya-di', gloss: 'the LORD will shut you up into my hand' },
          { form: 'וְיֵדְעוּ', sound: 've-ye-de-u', gloss: 'so that they may know', href: '/lexicon/H3045' },
        ],
      },
      {
        title: 'The closing verbless clauses',
        body: 'The speech ends by naming what the outcome does not rest on and what it does. Both statements are built without a finite verb, and the second is the ground of the first.',
        lines: [
          { form: 'כִּי לֹא בְּחֶרֶב וּבַחֲנִית יְהוֹשִׁיעַ יְהוָה', sound: 'ki lo be-khe-rev u-va-kha-nit ye-ho-shi-a a-do-nai', gloss: 'for not by sword and spear does the LORD save' },
          { form: 'כִּי לַיהוָה הַמִּלְחָמָה', sound: 'ki la-do-nai ham-mil-kha-ma', gloss: 'for the battle belongs to the LORD' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 17:45, what carries the contrast between the Philistine and David, and why does that matter for the argument of the speech?', answer: 'Two pronouns with two participles: אַתָּה בָּא against וְאָנֹכִי בָא. The contrast is stated as identity and approach before any finite verb of action appears, so the speech begins by positioning the two parties.' },
      { prompt: 'What does the verbless clause כִּי לַיהוָה הַמִּלְחָמָה add to the negative clause before it?', answer: 'The negative clause denies that sword and spear are the means of saving; the verbless clause gives the reason, that the battle belongs to the LORD. The two together ground the coming victory in ownership rather than in weapons.' },
      { prompt: 'Where does the speech move from verbless clauses to finite verbs, and what changes at that point?', answer: 'At אֲשֶׁר חֵרַפְתָּ and then the run of forms in 17:46. The speech turns from naming who stands against whom to announcing what the LORD will do.' },
    ],
  },
  {
    slug: 'res2-ps121-keeper',
    title: 'Participle and yiqtol for the keeper of Israel',
    aim: 'Does Psalm 121 use the participle and the yiqtol of the keeper for one function, or for two?',
    practices: ['Read verses 1–4 and mark each form that names the keeper. Note whether it is a participle or a yiqtol.', 'Read verses 5–8 and list each yiqtol of the keeper with its suffix. Ask what each one promises you.'],
    passage: { reference: 'Psalms 121:1–8', href: '/word/read?book=Psalms&chapter=121&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'One keeper, two forms', body: 'The evidence for a single function is the constant subject: יְהוָה stands before the participle in verse 5 and before the yiqtol in verses 7 and 8, and the second-person suffix stays fixed on you. The counter-evidence is the aspectual difference: the participle in verse 4 presents the keeper as one whose guarding is characteristic, while the yiqtol יִשְׁמָרְךָ in verse 7 presents the guarding as what he will do. The judgement most forms support is that the psalm names the same keeper twice over, first by his character and then by his act, so the yiqtol completes the participle rather than replacing it. The negated imperfects יָנוּם and יִישָׁן in verse 4 show the same interplay, denying of the keeper what the participle might suggest.' },
    ],
    steps: [
      {
        title: 'The participle names the keeper',
        body: 'Verses 3–5 use the active participle three times. A participle presents its subject as one who is, by nature, doing the action.',
        lines: [
          { form: 'שֹׁמְרֶךָ', sound: 'sho-me-re-kha', gloss: 'the one keeping you' },
          { form: 'שׁוֹמֵר', sound: 'sho-mer', gloss: 'the keeper of', note: 'Verse 4 pairs this participle with יִשְׂרָאֵל, so the keeper is named by what he is.', href: '/lexicon/H8104' },
          { form: 'שֹׁמְרֶךָ', sound: 'sho-me-re-kha', gloss: 'the one keeping you' },
        ],
      },
      {
        title: 'The yiqtol states the act',
        body: 'Verses 7–8 turn to the yiqtol. Where the participle described the keeper, the yiqtol tells what he will do for you.',
        lines: [
          { form: 'יִשְׁמָרְךָ', sound: 'yish-ma-re-kha', gloss: 'he will keep you', note: 'The suffix makes the object explicit: you are the one kept.' },
          { form: 'יִשְׁמֹר', sound: 'yish-mor', gloss: 'he will keep' },
          { form: 'יִשְׁמָר', sound: 'yish-mar', gloss: 'he will keep' },
        ],
      },
      {
        title: 'Weighing the two forms',
        body: 'The psalm moves from participle to yiqtol without changing subject. The question is whether that shift marks a change of function or only a change of aspect.',
        lines: [
          { form: 'יָנוּם', sound: 'ya-num', gloss: 'he will slumber', href: '/lexicon/H5123' },
          { form: 'יִתֵּן', sound: 'yi-ten', gloss: 'he will give' },
          { form: 'יַכֶּכָּה', sound: 'ya-ke-ka', gloss: 'it will strike you' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 5, is שֹׁמְרֶךָ a participle or a yiqtol, and what does that tell you about the LORD here?', answer: 'It is a qal active participle with your as its suffix, so the LORD is named as the one who is keeping you, described by what he characteristically does.' },
      { prompt: 'What does the yiqtol יִשְׁמָרְךָ in verse 7 add to the participle of verse 5?', answer: 'It states the act the keeper will perform for you, so the character named in verse 5 becomes a promise in verse 7.' },
      { prompt: 'What is your judgement on the question of the aim, and on what evidence does it rest?', answer: 'The participle and the yiqtol serve one function with one subject, the LORD, and one object, you. The participle names his character and the yiqtol states his act, so the two forms complete each other.' },
    ],
  },
  {
    slug: 'res2-jer31-qatal',
    title: 'The qatal of the new covenant',
    aim: 'Does the perfect in v33 make the new covenant already accomplished, or does the passage keep covenant-making in the imperfect?',
    practices: ['Read v31 and v32 and mark every form that names an act of covenant-making.', 'In v33, set the perfect and the imperfect forms side by side and note which one names the covenant itself.'],
    passage: { reference: 'Jeremiah 31:31–34', href: '/word/read?book=Jeremiah&chapter=31&translation=ESV' },
    status: 'ready',
    stageId: 'research',
    notes: [
      { title: 'Perfect and imperfect in one sentence', body: 'Verse 33 holds both: אֶכְרֹת is qal imperfect, while נָתַתִּי and וְהָיִיתִי are qal perfect. The sentence does not use one tense throughout, so the choice is meaningful. The covenant-making stays imperfect, and the giving of the instruction, the writing on the heart, and the being their God are perfects. The passage presents the covenant as something God will cut, and its contents as settled. The judgement is that the perfects do not make the covenant itself already accomplished.' },
    ],
    steps: [
      {
        title: 'The perfect that looks back',
        body: 'The first covenant is named with a perfect, and the same perfect stands in the clause describing it.',
        lines: [
          { form: 'כָּרַתִּי', sound: 'ka-ra-ti', gloss: 'I cut (the covenant with the fathers)' },
          { form: 'הֵפֵרוּ', sound: 'he-fe-ru', gloss: 'they broke (my covenant)', href: '/lexicon/H6565' },
          { form: 'בָּעַלְתִּי', sound: 'ba-al-ti', gloss: 'I was husband to them' },
        ],
      },
      {
        title: 'The imperfect that names the new covenant',
        body: 'When the new covenant is introduced, the verb for cutting it is imperfect. The perfects that follow describe what happens inside that covenant.',
        lines: [
          { form: 'אֶכְרֹת', sound: 'ekh-rot', gloss: 'I will cut (the covenant with the house of Israel)', href: '/lexicon/H3772' },
          { form: 'נָתַתִּי', sound: 'na-ta-ti', gloss: 'I have given (my instruction within them)', note: 'This perfect sits inside a clause whose covenant-making verb is imperfect. Read it as the content of the covenant, not as a report that the covenant is already cut.' },
          { form: 'אֶכְתֲּבֶנָּה', sound: 'ekh-ta-ven-na', gloss: 'I will write it (on their heart)' },
        ],
      },
      {
        title: 'Weighing the evidence',
        body: 'The perfects of v33 are real and carry weight. But the verb that names the covenant act is imperfect, and the promises of v34 are imperfect as well.',
        lines: [
          { form: 'יֵדְעוּ', sound: 'ye-de-u', gloss: 'they will know (me)', href: '/lexicon/H3045' },
          { form: 'אֶסְלַח', sound: 'es-lakh', gloss: 'I will forgive (their iniquity)', href: '/lexicon/H5545' },
          { form: 'לֹא אֶזְכָּר', sound: 'lo ez-kar', gloss: 'I will not remember (their sin) any more' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form names the cutting of the new covenant, and what is its conjugation?', answer: 'אֶכְרֹת, a qal imperfect first person singular.' },
      { prompt: 'Does the perfect נָתַתִּי make the new covenant already cut?', answer: 'No. It states what God gives within the covenant; the covenant-making verb remains imperfect.' },
      { prompt: 'What in the forms supports reading the promises of v34 as future?', answer: 'יֵדְעוּ, אֶסְלַח, and לֹא אֶזְכָּר are all qal imperfect, matching the imperfect of אֶכְרֹת.' },
    ],
  },
]
