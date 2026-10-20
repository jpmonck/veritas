import type { CourseLesson } from './types'

export const aramaicSyntaxMore2Lessons: CourseLesson[] = [
  {
    slug: 'syn-more2-if-you-show-the-dream',
    title: 'A condition with two imperfects',
    aim: 'Recognize a conditional sentence framed by הֵן and closed by an imperative.',
    practices: ['Find the word that opens the condition.', 'Notice which verbs carry the condition and its result.'],
    passage: { reference: 'Daniel 2:6', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Condition and consequence', body: 'הֵן opens a condition, and the imperfects תְּהַחֲוֺן and תְּקַבְּלוּן state what happens if it holds. The verse then repeats the demand with the imperative הַחֲוֺנִי. Kautzsch notes that such clauses keep the imperfect in both halves.' },
    ],
    steps: [
      {
        title: 'The opening particle',
        body: 'The verse begins with וְהֵן, joining a condition to what precedes.',
        lines: [
          { form: 'וְהֵן', sound: 've-hen', gloss: 'and if', href: '/lexicon/H2006?language=aramaic' },
          { form: 'חֶלְמָא', sound: 'khel-ma', gloss: 'the dream', href: '/lexicon/H2493?language=aramaic' },
        ],
      },
      {
        title: 'Two imperfects',
        body: 'The first imperfect gives the condition, the second the reward that follows.',
        lines: [
          { form: 'תְּהַחֲוֺן', sound: 'te-ha-kha-von', gloss: 'you will show', href: '/lexicon/H2324?language=aramaic' },
          { form: 'תְּקַבְּלוּן', sound: 'te-kab-be-loon', gloss: 'you will receive', href: '/lexicon/H6902?language=aramaic' },
        ],
      },
      {
        title: 'The closing imperative',
        body: 'After the second לָהֵן the demand is restated as a command.',
        lines: [
          { form: 'לָהֵן', sound: 'la-hen', gloss: 'but if', href: '/lexicon/H2006?language=aramaic' },
          { form: 'הַחֲוֺנִי', sound: 'ha-kha-vo-nee', gloss: 'show me', href: '/lexicon/H2324?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word opens the condition in this verse?', answer: 'הֵן, prefixed with waw as וְהֵן.' },
      { prompt: 'What form does the verb take in the second half of the condition?', answer: 'An imperfect, תְּקַבְּלוּן, stating what the hearers will receive.' },
    ],
  },
  {
    slug: 'syn-more2-he-reveals-deep-things',
    title: 'A participle standing as the predicate',
    aim: 'See how an active participle can carry the main statement without a finite verb.',
    practices: ['Locate the participle at the start of the clause.', 'Compare it with the finite verb that follows.'],
    passage: { reference: 'Daniel 2:22', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Two participles in a row', body: 'גָּלֵא is an active participle, and it serves as the predicate of the opening clause with no form of "to be". The next word, יָדַע, is also a participle, and it adds a second statement about what he knows. Marti treats such a participle as a full predicate.' },
    ],
    steps: [
      {
        title: 'The subject and its predicate',
        body: 'הוּא names the subject, and the participle follows it directly.',
        lines: [
          { form: 'הוּא', sound: 'hoo', gloss: 'he', href: '/lexicon/H1932?language=aramaic' },
          { form: 'גָּלֵא', sound: 'gal-e', gloss: 'revealing', href: '/lexicon/H1541?language=aramaic' },
        ],
      },
      {
        title: 'What is revealed',
        body: 'The participle takes two coordinated objects.',
        lines: [
          { form: 'עַמִּיקָתָא', sound: 'a-mee-qa-ta', gloss: 'the deep things', href: '/lexicon/H5994?language=aramaic' },
          { form: 'וּמְסַתְּרָתָא', sound: 'oo-me-sat-te-ra-ta', gloss: 'and the hidden things', href: '/lexicon/H5642?language=aramaic' },
        ],
      },
      {
        title: 'A second participle',
        body: 'The next word is another participle, not a finite verb, and it adds what he knows.',
        lines: [
          { form: 'יָדַע', sound: 'ya-da', gloss: 'he knows', href: '/lexicon/H3046?language=aramaic' },
          { form: 'מָה', sound: 'ma', gloss: 'what', href: '/lexicon/H4101?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the participle that acts as the predicate?', answer: 'גָּלֵא, glossed \'revealing\'.' },
      { prompt: 'Does the opening clause use a finite verb?', answer: 'No; the participle גָּלֵא carries the statement on its own.' },
    ],
  },
  {
    slug: 'syn-more2-to-destroy-the-wise-men',
    title: 'Purpose and prohibition with the same verb',
    aim: 'Distinguish an infinitive of purpose from a negated jussive.',
    practices: ['Find the prefixed infinitive that states a purpose.', 'Find the negated verb that forbids the act.'],
    passage: { reference: 'Daniel 2:24', href: '/word/read?book=Daniel&chapter=2&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Infinitive and negated jussive', body: 'The prefixed לְהוֹבָדָה is an infinitive naming the purpose of the order. Later אַל with תְּהוֹבֵד forbids that same act. The shared root shows the two constructions side by side.' },
    ],
    steps: [
      {
        title: 'The purpose clause',
        body: 'The infinitive is prefixed with לְ and depends on the appointment.',
        lines: [
          { form: 'מַנִּי', sound: 'man-nee', gloss: 'was appointed', href: '/lexicon/H4483?language=aramaic' },
          { form: 'לְהוֹבָדָה', sound: 'le-ho-va-da', gloss: 'to destroy', href: '/lexicon/H7?language=aramaic' },
        ],
      },
      {
        title: 'The prohibition',
        body: 'אַל with an imperfect forbids the action.',
        lines: [
          { form: 'אַל', sound: 'al', gloss: 'do not', href: '/lexicon/H409?language=aramaic' },
          { form: 'תְּהוֹבֵד', sound: 'te-ho-ved', gloss: 'destroy', href: '/lexicon/H7?language=aramaic' },
        ],
      },
      {
        title: 'The request that follows',
        body: 'The speaker then asks to be brought before the king.',
        lines: [
          { form: 'הַעֵלְנִי', sound: 'ha-el-nee', gloss: 'bring me up', href: '/lexicon/H5954?language=aramaic' },
          { form: 'קֳדָם', sound: 'qo-dam', gloss: 'before', href: '/lexicon/H6925?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form states the purpose of the appointment?', answer: 'The infinitive לְהוֹבָדָה, \'to destroy\'.' },
      { prompt: 'How is the command not to destroy expressed?', answer: 'With אַל and the imperfect תְּהוֹבֵד.' },
    ],
  },
  {
    slug: 'syn-more2-who-is-the-god',
    title: 'A question built with a relative clause',
    aim: 'Read a question in which a relative clause supplies the content.',
    practices: ['Find the interrogative that opens the question.', 'See where the relative particle introduces the clause.'],
    passage: { reference: 'Daniel 3:15', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Interrogative plus relative', body: 'מַן הוּא דִּי forms a question, and the relative particle דִּי attaches the clause that answers what is asked. The verb יְשֵׁיזְבִנְכוֹן sits inside that relative clause.' },
    ],
    steps: [
      {
        title: 'The question words',
        body: 'The interrogative comes first, then the pronoun.',
        lines: [
          { form: 'וּמַן', sound: 'oo-man', gloss: 'and who', href: '/lexicon/H4479?language=aramaic' },
          { form: 'הוּא', sound: 'hoo', gloss: 'is he', href: '/lexicon/H1932?language=aramaic' },
        ],
      },
      {
        title: 'The relative clause',
        body: 'דִּי links the question to the clause describing the rescuer.',
        lines: [
          { form: 'דֵּי', sound: 'dee', gloss: 'who', href: '/lexicon/H1768?language=aramaic' },
          { form: 'יְשֵׁיזְבִנְכוֹן', sound: 'ye-sheiz-ve-khon', gloss: 'will rescue you', href: '/lexicon/H7804?language=aramaic' },
        ],
      },
      {
        title: 'From what',
        body: 'The clause ends with the source of danger.',
        lines: [
          { form: 'מִן', sound: 'min', gloss: 'from', href: '/lexicon/H4481?language=aramaic' },
          { form: 'יְדָי', sound: 'ye-dai', gloss: 'my hands', href: '/lexicon/H3028?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which words open the question in this verse?', answer: 'מַן הוּא, \'who is he\'.' },
      { prompt: 'What does the particle דִּי do here?', answer: 'It introduces the relative clause containing the verb יְשֵׁיזְבִנְכוֹן.' },
    ],
  },
  {
    slug: 'syn-more2-they-were-bound',
    title: 'They were bound and cast',
    aim: 'See how passive perfect forms report what was done to the men.',
    practices: ['Find the two passive verbs in the verse.', 'Say who receives the action in each clause.'],
    passage: { reference: 'Daniel 3:21', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Passive verbs in sequence', body: 'כְּפִתוּ and וּרְמִיו are passive perfects. The men are the subject, but they do not act; the clothing phrases tell what they were bound in, and לְגוֹא names where they were cast. Marti notes that such passives keep the narrative moving without naming an agent.' },
    ],
    steps: [
      {
        title: 'The binding',
        body: 'כְּפִתוּ is passive: the men did not bind, they were bound. The prefixed בְּ marks the garments they were bound in.',
        lines: [
          { form: 'גֻּבְרַיָּא', sound: 'goov-rai-ya', gloss: 'the men', href: '/lexicon/H1400?language=aramaic' },
          { form: 'כְּפִתוּ', sound: 'ke-fi-too', gloss: 'they were bound', href: '/lexicon/H3729?language=aramaic' },
        ],
      },
      {
        title: 'The casting',
        body: 'וּרְמִיו continues the same passive report. לְגוֹא with the furnace phrase tells the destination.',
        lines: [
          { form: 'וּרְמִיו', sound: 'oo-re-meev', gloss: 'and they were cast', href: '/lexicon/H7412?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who performs the action of כְּפִתוּ?', answer: 'No agent is named; the men are the ones who were bound.' },
      { prompt: 'What does וּרְמִיו report?', answer: 'That they were cast, with לְגוֹא naming where.' },
    ],
  },
  {
    slug: 'syn-more2-come-out-and-come',
    title: 'Two plural imperatives and the participle that follows',
    aim: 'Read the command to the servants and the participle that reports what happened next.',
    practices: ['Find the two plural imperatives in the verse.', 'Notice how the participle after בֵּאדַיִן reports the result.'],
    passage: { reference: 'Daniel 3:26', href: '/word/read?book=Daniel&chapter=3&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Command, then result', body: 'The king\'s servants are addressed with two plural imperatives, פֻּקוּ and וֶאֱתוֹ. After בֵּאדַיִן the same root appears again as the participle נָפְקִין, which reports what the servants did. The command and its outcome use the same verb, so the narrative closes the loop.' },
    ],
    steps: [
      {
        title: 'The two imperatives',
        body: 'Both forms are plural, addressed to the servants of the Most High.',
        lines: [
          { form: 'פֻּקוּ', sound: 'puk-oo', gloss: 'go out (plural imperative)', href: '/lexicon/H5312?language=aramaic' },
          { form: 'וֶאֱתוֹ', sound: 've-e-to', gloss: 'and come (plural imperative)', href: '/lexicon/H858?language=aramaic' },
        ],
      },
      {
        title: 'The participle of result',
        body: 'After בֵּאדַיִן the participle נָפְקִין names the action that followed the command.',
        lines: [
          { form: 'נָפְקִין', sound: 'naf-keen', gloss: 'going out (plural participle)', href: '/lexicon/H5312?language=aramaic' },
          { form: 'מִן גּוֹא נוּרָא', sound: 'min go noo-ra', gloss: 'from the midst of the fire' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is פֻּקוּ?', answer: 'It is a plural imperative meaning go out.' },
      { prompt: 'What does the participle נָפְקִין report?', answer: 'It reports that the servants came out of the fire.' },
    ],
  },
  {
    slug: 'syn-more2-the-dream-made-me-afraid',
    title: 'The dream and the fear it brought',
    aim: 'Notice how a perfect verb is followed by imperfect verbs with object suffixes.',
    practices: ['Identify the first verb and the two that follow.', 'Read the suffixes on the second and third verbs.'],
    passage: { reference: 'Daniel 4:5', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Perfect then imperfect', body: 'חֲזֵית is a perfect, \'I saw\'. The two verbs that follow are imperfects, וִידַחֲלִנַּנִּי and יְבַהֲלֻנַּנִּי, and each carries a suffix ending in נִּי that points back to the speaker. The dream is seen first, then its effects are described.' },
    ],
    steps: [
      {
        title: 'The seeing',
        body: 'חֲזֵית is a perfect and reports the act as done. Its object, חֵלֶם, comes first in the verse.',
        lines: [
          { form: 'חֵלֶם', sound: 'khe-lem', gloss: 'a dream', href: '/lexicon/H2493?language=aramaic' },
          { form: 'חֲזֵית', sound: 'kha-zeit', gloss: 'I saw', href: '/lexicon/H2370?language=aramaic' },
        ],
      },
      {
        title: 'The effects on the speaker',
        body: 'The imperfects describe what the dream did to him. The suffix נִּי on each verb means \'me\'.',
        lines: [
          { form: 'וִידַחֲלִנַּנִי', sound: 'vee-da-kha-lin-na-nee', gloss: 'and it made me afraid', href: '/lexicon/H1763?language=aramaic' },
          { form: 'יְבַהֲלֻנַּנִי', sound: 'ye-va-ha-lun-na-nee', gloss: 'they dismayed me', href: '/lexicon/H927?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb reports the act of seeing, and in what form?', answer: 'חֲזֵית, a perfect meaning \'I saw\'.' },
      { prompt: 'What does the ending נִּי on the following verbs mark?', answer: 'It marks the speaker as the one affected: \'me\'.' },
    ],
  },
  {
    slug: 'syn-more2-the-tree-grew',
    title: 'The tree grew and its height reached',
    aim: 'See how narrative perfects are followed by an imperfect that looks ahead.',
    practices: ['Find the two perfect verbs at the start.', 'Find the imperfect and say what it describes.'],
    passage: { reference: 'Daniel 4:11', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Perfects then a forward-looking imperfect', body: 'רְבָה and וּתְקִף are perfects that report the tree\'s growth as accomplished. Then יִמְטֵא, an imperfect, describes the height reaching the heavens. The perfects set the scene; the imperfect extends it toward what the height does.' },
    ],
    steps: [
      {
        title: 'The growth reported',
        body: 'Two perfects open the verse. רְבָה means the tree grew great, and וּתְקִף means it grew strong.',
        lines: [
          { form: 'רְבָה', sound: 're-va', gloss: 'it grew great', href: '/lexicon/H7236?language=aramaic' },
          { form: 'וּתְקִף', sound: 'oo-te-kif', gloss: 'and it grew strong', href: '/lexicon/H8631?language=aramaic' },
        ],
      },
      {
        title: 'The height reaching',
        body: 'יִמְטֵא is an imperfect and follows the subject וְרוּמֵהּ, \'its height\'. It looks ahead to the heavens as the point reached.',
        lines: [
          { form: 'וְרוּמֵהּ', sound: 've-roo-meh', gloss: 'and its height', href: '/lexicon/H7314?language=aramaic' },
          { form: 'יִמְטֵא', sound: 'yim-te', gloss: 'it reached', href: '/lexicon/H4291?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verbs report the tree\'s growth as accomplished?', answer: 'The perfects רְבָה and וּתְקִף.' },
      { prompt: 'What does the imperfect יִמְטֵא describe?', answer: 'The height reaching as far as the heavens.' },
    ],
  },
  {
    slug: 'syn-more2-a-watcher-came-down',
    title: 'A participle closes the sentence',
    aim: 'See how a participle at the end of a clause describes the action of the subject.',
    practices: ['Read the clause aloud and stop at the participle.', 'Ask which word the participle describes.'],
    passage: { reference: 'Daniel 4:13', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Participle at the end', body: 'In this verse the last word is a participle, and it tells what the watcher does. The clause names the watcher and its source, then the participle carries the descent. A participle can stand where an English finite verb would, and here it closes the sentence.' },
    ],
    steps: [
      {
        title: 'Find the subject',
        body: 'The words before the participle name what was seen and where it came from.',
        lines: [
          { form: 'וַאֲלוּ', sound: 'va-a-loo', gloss: 'behold', note: 'presents what was seen', href: '/lexicon/H431?language=aramaic' },
          { form: 'עִיר', sound: 'ir', gloss: 'watcher', href: '/lexicon/H5894?language=aramaic' },
          { form: 'מִן שְׁמַיָּא', sound: 'min she-ma-ya', gloss: 'from heaven' },
        ],
      },
      {
        title: 'The closing participle',
        body: 'The participle comes last and gives the action of the watcher.',
        lines: [
          { form: 'נָחִת', sound: 'na-khit', gloss: 'coming down', note: 'participle, closing the clause', href: '/lexicon/H5182?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the final participle נָחִת tell us about the watcher?', answer: 'It describes the watcher as coming down from heaven.' },
      { prompt: 'Where does the participle stand in the clause?', answer: 'It stands at the end, after the watcher and its source are named.' },
    ],
  },
  {
    slug: 'syn-more2-it-is-you-o-king',
    title: 'A pronoun and a vocative',
    aim: 'See how a pronoun carries the predicate and a noun addresses the king.',
    practices: ['Find the pronoun that carries the predicate.', 'Find the noun used as a direct address.'],
    passage: { reference: 'Daniel 4:22', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Pronoun and address', body: 'The verse names the king with the pronoun הוּא, he, and then with the noun מַלְכָּא, O king. The pronoun carries the predicate and no verb is needed. The relative דִּי then attaches the verbs that describe him.' },
    ],
    steps: [
      {
        title: 'The predicate pronoun',
        body: 'הוּא stands as the predicate pronoun, and מַלְכָּא addresses the one meant.',
        lines: [
          { form: 'הוּא', sound: 'hoo', gloss: 'he, it', note: 'independent pronoun', href: '/lexicon/H1932?language=aramaic' },
          { form: 'מַלְכָּא', sound: 'mal-ka', gloss: 'the king', href: '/lexicon/H4430?language=aramaic' },
        ],
      },
      {
        title: 'The relative clause',
        body: 'The relative clause adds the verbs that describe the king.',
        lines: [
          { form: 'דִּי', sound: 'dee', gloss: 'that, which', note: 'introduces the relative clause', href: '/lexicon/H1768?language=aramaic' },
          { form: 'רְבַית', sound: 're-vayt', gloss: 'you grew great', href: '/lexicon/H7236?language=aramaic' },
          { form: 'וּתְקֵפְתְּ', sound: 'oo-te-kef', gloss: 'and you grew strong', href: '/lexicon/H8631?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does הוּא do in the clause?', answer: 'It is the predicate pronoun, "he", and no verb is needed.' },
      { prompt: 'How is מַלְכָּא used?', answer: 'As a direct address, "O king".' },
    ],
  },
  {
    slug: 'syn-more2-this-is-the-interpretation',
    title: 'A verbless clause with a determined predicate',
    aim: 'Recognise a clause that has no verb and a predicate marked with the article-like ending.',
    practices: ['Read the first two words and ask where the verb is.', 'Notice the ending on the predicate noun.'],
    passage: { reference: 'Daniel 4:24', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'No verb needed', body: 'The opening words pair a demonstrative with a noun, and no verb stands between them. The noun carries the determined ending, so it serves as the predicate: this is the interpretation. A later pronoun resumes the clause before the relative דִּי.' },
    ],
    steps: [
      {
        title: 'The verbless pair',
        body: 'A demonstrative and a determined noun make a complete statement.',
        lines: [
          { form: 'דְּנָה', sound: 'de-na', gloss: 'this', note: 'demonstrative pronoun', href: '/lexicon/H1836?language=aramaic' },
          { form: 'פִשְׁרָא', sound: 'fish-ra', gloss: 'the interpretation', note: 'determined noun, the predicate', href: '/lexicon/H6591?language=aramaic' },
        ],
      },
      {
        title: 'The resuming pronoun',
        body: 'A pronoun picks the clause up again before the relative.',
        lines: [
          { form: 'הִיא', sound: 'hee', gloss: 'it', note: 'resumes the clause', href: '/lexicon/H1932?language=aramaic' },
          { form: 'דִּי', sound: 'dee', gloss: 'that, which', href: '/lexicon/H1768?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is there no verb in דְּנָה פִשְׁרָא?', answer: 'The demonstrative and the determined noun form a verbless clause on their own.' },
      { prompt: 'What does הִיא do after that pair?', answer: 'It resumes the clause before the relative דִּי.' },
    ],
  },
  {
    slug: 'syn-more2-while-the-word-was',
    title: 'A noun phrase sets the time',
    aim: 'See how a phrase without a verb can set the scene before the main verb.',
    practices: ['Read the opening phrase and then the verb that follows.', 'Ask what the phrase adds to the sentence.'],
    passage: { reference: 'Daniel 4:31', href: '/word/read?book=Daniel&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Scene-setting phrase', body: 'The verse begins with a phrase that has no verb: still the word in the king\'s mouth. It sets the time and situation. The next word is the verb, and the action follows the scene. A phrase like this can stand before the main clause without a connecting verb.' },
    ],
    steps: [
      {
        title: 'The phrase before the verb',
        body: 'These words set the scene and contain no verb.',
        lines: [
          { form: 'עוֹד', sound: 'od', gloss: 'still', note: 'marks the phrase as ongoing', href: '/lexicon/H5751?language=aramaic' },
          { form: 'מִלְּתָא', sound: 'mil-le-ta', gloss: 'the word', href: '/lexicon/H4406?language=aramaic' },
          { form: 'בְּפֻם מַלְכָּא', sound: 'be-foom mal-ka', gloss: 'in the mouth of the king' },
        ],
      },
      {
        title: 'The verb that follows',
        body: 'After the scene is set, the verb comes.',
        lines: [
          { form: 'נְפַל', sound: 'ne-fal', gloss: 'fell', note: 'the main verb', href: '/lexicon/H5308?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the opening phrase עוֹד מִלְּתָא בְּפֻם מַלְכָּא do?', answer: 'It sets the time and situation before the main verb.' },
      { prompt: 'Which word is the first verb after that phrase?', answer: 'נְפַל, meaning fell.' },
    ],
  },
  {
    slug: 'syn-more2-fingers-of-a-hand',
    title: 'A plural noun and its plural verb',
    aim: 'See how a feminine plural noun and its verb both carry the plural.',
    practices: ['Read אֶצְבְּעָן with the verb that follows it.', 'Note the plural ending on both the noun and the participle.'],
    passage: { reference: 'Daniel 5:5', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Subject and verb agree in number', body: 'אֶצְבְּעָן, fingers, is feminine plural. The verb that follows, נפקו, is plural too, and the participle וְכָתְבָן keeps the same plural subject. Aramaic marks the plural on the noun and on the verb, and the participle agrees with the noun as well.' },
    ],
    steps: [
      {
        title: 'The noun',
        body: 'The noun ends in the feminine plural ending.',
        lines: [
          { form: 'אֶצְבְּעָן', sound: 'ets-be-an', gloss: 'fingers', href: '/lexicon/H677?language=aramaic' },
        ],
      },
      {
        title: 'The verb and the participle',
        body: 'The verb and the participle that follow share the plural subject.',
        lines: [
          { form: 'נפקו', sound: 'ne-fa-qu', gloss: 'came out', href: '/lexicon/H5312?language=aramaic' },
          { form: 'וְכָתְבָן', sound: 've-khat-van', gloss: 'and writing', href: '/lexicon/H3790?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb follows אֶצְבְּעָן?', answer: 'נפקו, came out.' },
      { prompt: 'What number is אֶצְבְּעָן, and does the verb match it?', answer: 'It is feminine plural, and נפקו is plural.' },
    ],
  },
  {
    slug: 'syn-more2-he-gave-the-kingdom',
    title: 'One verb, two objects',
    aim: 'Notice how a verb of giving carries both the gift and its receiver.',
    practices: ['Find the verb of giving and the one who receives.', 'Name the thing given and the giver named earlier.'],
    passage: { reference: 'Daniel 5:18', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Giving with two objects', body: 'The verb יְהַב, he gave, takes two objects: the thing given and the one who receives it. The thing given is מַלְכוּתָא, the kingdom, with וּרְבוּתָא, וִיקָרָא, and וְהַדְרָה added to it. The receiver is אֲבוּךְ, your father. The giver is עִלָּאָה, the Most High, named earlier in the verse.' },
    ],
    steps: [
      {
        title: 'The verb and the receiver',
        body: 'The verb of giving comes first. אֲבוּךְ names the one who receives; the giver, עִלָּאָה, stands earlier in the verse.',
        lines: [
          { form: 'יְהַב', sound: 'ye-hav', gloss: 'he gave', href: '/lexicon/H3052?language=aramaic' },
          { form: 'אֲבוּךְ', sound: 'a-vookh', gloss: 'your father', href: '/lexicon/H2?language=aramaic' },
        ],
      },
      {
        title: 'The thing given',
        body: 'מַלְכוּתָא is the first thing given. The nouns that follow add greatness, honor, and splendor to it.',
        lines: [
          { form: 'מַלְכוּתָא', sound: 'mal-khoo-ta', gloss: 'the kingdom', href: '/lexicon/H4437?language=aramaic' },
          { form: 'וִיקָרָא', sound: 'vee-qa-ra', gloss: 'and honor', href: '/lexicon/H3367?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who receives what יְהַב gives?', answer: 'אֲבוּךְ, your father, receives it; the giver is the Most High.' },
      { prompt: 'What two objects does יְהַב govern?', answer: 'The kingdom that is given and your father who receives it.' },
    ],
  },
  {
    slug: 'syn-more2-you-exalted-yourself',
    title: 'A verb turned back on its subject',
    aim: 'See how one verb form makes the subject act on itself.',
    practices: ['Compare the reflexive verb with the simple verb later in the verse.', 'Note who receives the action in each case.'],
    passage: { reference: 'Daniel 5:23', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Acting on oneself', body: 'The first verb in this verse has a form that turns the action back on the doer: you raised yourself against the Lord of heaven. Later the same verse uses a simple verb form, you praised, where the action goes out to another object. The two forms sit side by side and show the difference.' },
    ],
    steps: [
      {
        title: 'The reflexive verb',
        body: 'This form carries the sense of acting on oneself. Its sound is hit-ro-mam-ta.',
        lines: [
          { form: 'הִתְרוֹמַמְתָּ', sound: 'hit-ro-mam-ta', gloss: 'you exalted yourself', href: '/lexicon/H7313?language=aramaic' },
        ],
      },
      {
        title: 'The simple verb beside it',
        body: 'Later the verse uses a plain form of praise, with an object outside the doer.',
        lines: [
          { form: 'שַׁבַּחְתָּ', sound: 'shab-bakh-ta', gloss: 'you praised', href: '/lexicon/H7624?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the form הִתְרוֹמַמְתָּ add to the meaning of the verb?', answer: 'It turns the action back on the subject, so the king exalted himself.' },
      { prompt: 'How does שַׁבַּחְתָּ differ in force from the first verb?', answer: 'It is a simple form whose action goes out to an object, not back on the doer.' },
    ],
  },
  {
    slug: 'syn-more2-this-is-the-writing',
    title: 'A participle describing a noun',
    aim: 'See how a passive participle stands after a noun and describes it.',
    practices: ['Find the noun and the participle that follows it.', 'Read the four words that spell out the writing.'],
    passage: { reference: 'Daniel 5:25', href: '/word/read?book=Daniel&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'A participle after its noun', body: 'The clause opens with a word for this and a noun for the writing. A participle follows and describes that noun: the writing that was written. The participle is passive, so the noun receives the action rather than doing it. The four nouns at the end are the words of the writing itself.' },
    ],
    steps: [
      {
        title: 'The noun and its participle',
        body: 'The noun comes first, then the describing participle. The sound of the participle is re-sheem.',
        lines: [
          { form: 'כְתָבָא', sound: 'khe-ta-va', gloss: 'the writing', href: '/lexicon/H3792?language=aramaic' },
          { form: 'רְשִׁים', sound: 're-sheem', gloss: 'written', href: '/lexicon/H7560?language=aramaic' },
        ],
      },
      {
        title: 'The words written',
        body: 'The writing itself is then given as a short list of nouns.',
        lines: [
          { form: 'מְנֵא', sound: 'me-ne', gloss: 'mina', href: '/lexicon/H4484?language=aramaic' },
          { form: 'תְּקֵל', sound: 'te-qel', gloss: 'teqel', href: '/lexicon/H8625?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle רְשִׁים describe?', answer: 'It describes the writing, saying that it was written.' },
      { prompt: 'Is the participle active or passive here?', answer: 'Passive, since the writing receives the action of being written.' },
    ],
  },
  {
    slug: 'syn-more2-a-decree-for-all-peoples',
    title: 'A decree with a jussive and a predicate participle',
    aim: 'See how the decree formula works with a jussive verb and a following participle.',
    practices: ['Locate the decree formula at the start of the verse.', 'Identify the jussive and the participle that follows it.'],
    passage: { reference: 'Daniel 6:26', href: '/word/read?book=Daniel&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Setting a decree', body: 'The formula שִׂים טְעֵם introduces an official order. The verb לֶהֱוֺן is a jussive, expressing what is to be. The participle וְדָחֲלִין then supplies the predicate: the peoples are to be fearing. A jussive plus a participle is a common way to state what a decree requires.' },
    ],
    steps: [
      {
        title: 'The decree formula',
        body: 'The order is set before the king and applies to the whole kingdom.',
        lines: [
          { form: 'שִׂים טְעֵם', sound: 'seem tem', gloss: 'a decree is set' },
          { form: 'מִן קֳדָמַי', sound: 'min ko-da-mai', gloss: 'from before me' },
        ],
      },
      {
        title: 'Jussive and participle',
        body: 'The jussive states what is to be; the participle states what the subjects are to be doing.',
        lines: [
          { form: 'לֶהֱוֺן', sound: 'le-he-von', gloss: 'let them be (jussive)', href: '/lexicon/H1934?language=aramaic' },
          { form: 'וְדָחֲלִין', sound: 've-da-kha-leen', gloss: 'and fearing (plural participle)', href: '/lexicon/H1763?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the jussive לֶהֱוֺן express?', answer: 'It expresses what is to be, namely that the peoples are to be fearing.' },
      { prompt: 'What role does וְדָחֲלִין play after the jussive?', answer: 'It is the predicate participle telling what the subjects are to be doing.' },
    ],
  },
  {
    slug: 'syn-more2-killed-and-given',
    title: 'Passive verbs with the agent left out',
    aim: 'See how the verse reports what happened to the beast with passive verb forms and no named agent.',
    practices: ['Read the clause from עַד דִּי to the end and mark each passive verb.', 'Say which noun the feminine forms agree with.'],
    passage: { reference: 'Daniel 7:11', href: '/word/read?book=Daniel&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Passives without an agent', body: 'The verbs קְטִילַת and וִיהִיבַת are passive perfect forms. The one who kills and the one who gives are not named. The feminine ending matches חֵיוְתָא, the beast, which is the subject acted upon. Kautzsch notes that the passive stem often leaves the agent unexpressed.' },
    ],
    steps: [
      {
        title: 'The beast is slain',
        body: 'קְטִילַת is a passive perfect, third feminine singular, agreeing with חֵיוְתָא. No killer is named.',
        lines: [
          { form: 'קְטִילַת', sound: 'ket-eel-at', gloss: 'she was slain', note: 'passive perfect, third feminine singular', href: '/lexicon/H6992?language=aramaic' },
          { form: 'חֵיוְתָא', sound: 'khay-ve-ta', gloss: 'the beast', note: 'feminine noun, the one acted upon', href: '/lexicon/H2423?language=aramaic' },
        ],
      },
      {
        title: 'Body destroyed, given to fire',
        body: 'Two more passive perfects follow. וְהוּבַד goes with גִּשְׁמַהּ, the body, and וִיהִיבַת is again feminine, matching the beast.',
        lines: [
          { form: 'וְהוּבַד', sound: 'veh-hoo-vad', gloss: 'and it was destroyed', note: 'passive perfect with conjunction', href: '/lexicon/H7?language=aramaic' },
          { form: 'גִּשְׁמַהּ', sound: 'gish-mah', gloss: 'its body', href: '/lexicon/H1655?language=aramaic' },
          { form: 'וִיהִיבַת', sound: 'vih-hee-vat', gloss: 'and she was given', note: 'passive perfect, third feminine singular', href: '/lexicon/H3052?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who kills the beast in this verse?', answer: 'No one is named; the passive verb קְטִילַת simply reports that it was slain.' },
      { prompt: 'Why is וִיהִיבַת feminine?', answer: 'It agrees with the feminine subject חֵיוְתָא, the beast that was given to the burning fire.' },
    ],
  },
  {
    slug: 'syn-more2-let-it-be-known',
    title: 'A participle with the verb to be',
    aim: 'See a passive participle joined to a form of to be to express \'let it be known\'.',
    practices: ['Find the participle and the verb of being side by side.', 'Read the pair as one statement.'],
    passage: { reference: 'Ezra 4:12', href: '/word/read?book=Ezra&chapter=4&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Participle plus to be', body: 'יְדִיעַ is a passive participle, \'known\', and לֶהֱוֵא is a form of the verb to be. Together they make the opening statement, \'let it be known to the king\'. The two words work as one predicate.' },
    ],
    steps: [
      {
        title: 'The pair',
        body: 'Participle first, then the verb of being.',
        lines: [
          { form: 'יְדִיעַ', sound: 'ye-dee-a', gloss: 'known', href: '/lexicon/H3046?language=aramaic' },
          { form: 'לֶהֱוֵא', sound: 'le-he-ve', gloss: 'let it be', href: '/lexicon/H1934?language=aramaic' },
        ],
      },
      {
        title: 'To whom',
        body: 'The statement is addressed to the king.',
        lines: [
          { form: 'לְמַלְכָּא', sound: 'le-mal-ka', gloss: 'to the king', href: '/lexicon/H4430?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'How do יְדִיעַ and לֶהֱוֵא work together?', answer: 'A passive participle with a form of to be makes the statement \'let it be known\'.' },
      { prompt: 'Who is addressed in this opening?', answer: 'The king, marked by לְמַלְכָּא, \'to the king\'.' },
    ],
  },
  {
    slug: 'syn-more2-the-house-is-being-built',
    title: 'Work still in progress',
    aim: 'See a participle describe ongoing work and a perfect deny its completion.',
    practices: ['Read the participle as work under way.', 'Note the closing perfect that says it is not finished.'],
    passage: { reference: 'Ezra 5:16', href: '/word/read?book=Ezra&chapter=5&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'Ongoing and unfinished', body: 'מִתְבְּנֵא is a participle describing building that goes on, \'is being built\'. The verse ends with וְלָא שְׁלִם, \'and it is not complete\'. The participle shows the work in progress; the perfect denies its finish.' },
    ],
    steps: [
      {
        title: 'The work under way',
        body: 'The participle names activity that continues.',
        lines: [
          { form: 'מִתְבְּנֵא', sound: 'mit-be-ne', gloss: 'is being built', href: '/lexicon/H1124?language=aramaic' },
          { form: 'כְּעַן', sound: 'ke-an', gloss: 'now', href: '/lexicon/H3705?language=aramaic' },
        ],
      },
      {
        title: 'Not finished',
        body: 'The closing words deny completion.',
        lines: [
          { form: 'וְלָא', sound: 've-la', gloss: 'and not', href: '/lexicon/H3809?language=aramaic' },
          { form: 'שְׁלִם', sound: 'she-lim', gloss: 'it is complete', href: '/lexicon/H8000?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle מִתְבְּנֵא tell us about the building?', answer: 'It describes work in progress, \'is being built\'.' },
      { prompt: 'What does וְלָא שְׁלִם add?', answer: 'It states that the work is not complete.' },
    ],
  },
  {
    slug: 'syn-more2-he-caused-his-name-to-dwell',
    title: 'He caused his name to dwell there',
    aim: 'See how the Pael perfect שַׁכִּן states that God caused his name to dwell, and how the imperfect יְמַגַּר names what he will do to any king or people who try to change that.',
    practices: ['Find the Pael perfect in the verse and say what it means.', 'Find the imperfect that follows and say what it predicts.'],
    passage: { reference: 'Ezra 6:12', href: '/word/read?book=Ezra&chapter=6&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'The Pael stem', body: 'The Pael is a causative stem here. The perfect שַׁכִּן means "he caused to dwell", not simply "he dwelt". The same verse then uses the imperfect יְמַגַּר, "he will overthrow", to say what God will do to any king or people who try to change this. Kautzsch notes that the Pael often carries a causative sense in Biblical Aramaic.' },
    ],
    steps: [
      {
        title: 'The causative perfect',
        body: 'The form שַׁכִּן is a Pael perfect. Its subject is God, and its object is שְׁמֵהּ, his name. So the clause means "he caused his name to dwell there".',
        lines: [
          { form: 'שַׁכִּן', sound: 'shak-kin', gloss: 'he caused to dwell', note: 'Pael perfect of שׁכן', href: '/lexicon/H7932?language=aramaic' },
          { form: 'שְׁמֵהּ', sound: 'she-meh', gloss: 'his name', href: '/lexicon/H8036?language=aramaic' },
          { form: 'תַּמָּה', sound: 'tam-mah', gloss: 'there', href: '/lexicon/H8536?language=aramaic' },
        ],
      },
      {
        title: 'The coming overthrow',
        body: 'The imperfect יְמַגַּר continues the sentence. It names what God will do to any king or people who stretch out a hand to change or destroy this house.',
        lines: [
          { form: 'יְמַגַּר', sound: 'yem-mag-gar', gloss: 'he will overthrow', note: 'Pael imperfect of מגר', href: '/lexicon/H4049?language=aramaic' },
          { form: 'כָּל', sound: 'kol', gloss: 'every', href: '/lexicon/H3606?language=aramaic' },
          { form: 'מֶלֶךְ', sound: 'me-lekh', gloss: 'king', href: '/lexicon/H4430?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the Pael perfect שַׁכִּן mean in this verse?', answer: 'It means "he caused to dwell", with God as subject and his name as object.' },
      { prompt: 'What does the imperfect יְמַגַּר predict?', answer: 'It predicts that God will overthrow any king or people who try to change or destroy the house.' },
    ],
  },
  {
    slug: 'syn-more2-whatever-seems-good',
    title: 'Whatever seems good',
    aim: 'See how מָה דִי introduces a free relative clause, \'whatever\', and how the imperfect יֵיטַב is followed by the infinitive לְמֶעְבַּד to express what is good to do.',
    practices: ['Identify the free relative clause and its verb.', 'Find the infinitive that follows the imperfect.'],
    passage: { reference: 'Ezra 7:18', href: '/word/read?book=Ezra&chapter=7&translation=ESV' },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      { title: 'A free relative with מָה דִי', body: 'The combination מָה דִי means \'whatever\'. It opens a clause that is the object of the following verb. The imperfect יֵיטַב, \'it seems good\', is then followed by the infinitive לְמֶעְבַּד, \'to do\'. Marti describes such relative clauses as common in Aramaic.' },
    ],
    steps: [
      {
        title: 'The free relative clause',
        body: 'The clause begins with מָה דִי and ends with the verb יֵיטַב. It names whatever seems good to the brothers, and the rest of the verse tells what to do with the silver and gold.',
        lines: [
          { form: 'וּמָה', sound: 'oo-mah', gloss: 'and whatever', href: '/lexicon/H4101?language=aramaic' },
          { form: 'דִי', sound: 'dee', gloss: 'that', href: '/lexicon/H1768?language=aramaic' },
          { form: 'יֵיטַב', sound: 'yei-tav', gloss: 'it seems good', note: 'P\'al imperfect of יטב', href: '/lexicon/H3191?language=aramaic' },
        ],
      },
      {
        title: 'The infinitive after the imperfect',
        body: 'The imperfect יֵיטַב is followed by the infinitive לְמֶעְבַּד, \'to do\'. Together they express what is good to do with the rest of the silver and gold.',
        lines: [
          { form: 'לְמֶעְבַּד', sound: 'le-mev-ad', gloss: 'to do', href: '/lexicon/H5648?language=aramaic' },
          { form: 'כִּרְעוּת', sound: 'kir-oot', gloss: 'according to the will of', href: '/lexicon/H7470?language=aramaic' },
          { form: 'תַּעַבְדוּן', sound: 'ta-av-doon', gloss: 'you shall do', href: '/lexicon/H5648?language=aramaic' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the combination מָה דִי introduce?', answer: 'It introduces a free relative clause meaning \'whatever\'.' },
      { prompt: 'What form follows the imperfect יֵיטַב?', answer: 'The infinitive לְמֶעְבַּד follows it, meaning \'to do\'.' },
    ],
  },
]
