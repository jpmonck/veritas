import type { CourseLesson } from './types'

export const latinActsLessons: CourseLesson[] = [
  {
    slug: 'acts-1-1',
    title: 'Opening a book with primum quidem',
    aim: 'Read the opening words of Acts and notice how primum quidem introduces the first part of a two-part statement.',
    practices: ['Say primum quidem aloud, then add sermonem feci.', 'Point to quidem and say what it signals.'],
    passage: { reference: 'Acts 1:1–2', href: '/word/read?book=Acts&chapter=1&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A paired opener', body: 'Primum quidem means \'first indeed\' or \'to begin with\'. The quidem marks the first item and quietly looks ahead to a second one. Latin often pairs quidem with autem later; here the second part is not in these two verses. Read quidem as a small signpost, not a full word to translate heavily.' },
    ],
    steps: [
      {
        title: 'The first word',
        body: 'Primum is an adverb meaning \'first\'. It sets the order of the account.',
        lines: [
          { form: 'Primum quidem sermonem feci', sound: 'PREE-moom KWEE-dem ser-MOH-nem FEH-chee', gloss: 'First indeed I made a speech', note: 'feci is \'I made\' or \'I delivered\'.' },
        ],
      },
      {
        title: 'Naming the reader',
        body: 'Theophilus is addressed directly. The form o Theophile is a direct address.',
        lines: [
          { form: 'o Theophile', sound: 'oh teh-OH-fee-leh', gloss: 'O Theophilus', note: 'The name is Greek; the Latin keeps it.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quidem add to primum quidem?', answer: 'It marks the first item and points ahead to a second one.' },
      { prompt: 'Who is being addressed in o Theophile?', answer: 'Theophilus, named directly by the writer.' },
    ],
  },
  {
    slug: 'acts-1-3',
    title: 'Saying what was shown and given',
    aim: 'Notice how præbuit and præcepit take an object and how the writer stacks phrases of time and place.',
    practices: ['Read præbuit seipsum vivum and give the gloss.', 'Find the phrase per dies quadraginta and say what it marks.'],
    passage: { reference: 'Acts 1:3–5', href: '/word/read?book=Acts&chapter=1&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Verbs with a direct object', body: 'Præbuit means \'he presented\' or \'he showed\'; its object is seipsum, \'himself\'. Præcepit means \'he commanded\'; its object is eis, \'to them\'. The two verbs look alike at the start but work differently: one takes a direct object, the other takes a person commanded. Bennett\'s grammar treats such object patterns briefly under verb syntax.' },
    ],
    steps: [
      {
        title: 'Presenting himself alive',
        body: 'Seipsum is a compound meaning \'himself\'. Vivum agrees with it, \'alive\'.',
        lines: [
          { form: 'præbuit seipsum vivum', sound: 'PREH-boo-it seh-EEP-soom VEE-voom', gloss: 'he presented himself alive', note: 'vivum is the adjective matching seipsum.' },
        ],
      },
      {
        title: 'Time and place phrases',
        body: 'Per with the accusative marks duration; ab with the ablative marks starting point.',
        lines: [
          { form: 'per dies quadraginta', sound: 'per DEE-ehs kwah-drah-JEEN-tah', gloss: 'through forty days', note: 'quadraginta is \'forty\'.' },
          { form: 'ab Jerosolymis', sound: 'ahb yeh-roh-soh-LEE-mees', gloss: 'from Jerusalem', note: 'Jerosolymis is the Latin name for Jerusalem.' },
        ],
      },
      {
        title: 'The contrast with autem',
        body: 'Autem is a mild connector, \'but\' or \'now\'. Here it sets the disciples\' coming baptism against John\'s.',
        lines: [
          { form: 'vos autem baptizabimini Spiritu Sancto', sound: 'vohs OW-tem bahp-tee-dzah-BEE-mee-nee SPEE-ree-too SAHNK-toh', gloss: 'but you will be baptized with the Holy Spirit', note: 'autem turns from John\'s water to the Spirit.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the object of præbuit?', answer: 'Seipsum, meaning \'himself\'.' },
      { prompt: 'What does per dies quadraginta mark?', answer: 'A span of forty days.' },
      { prompt: 'How is autem glossed in vos autem baptizabimini?', answer: 'As a mild \'but\', turning from John\'s baptism to the Spirit.' },
    ],
  },
  {
    slug: 'acts-1-6',
    title: 'Asking with si and answering with autem',
    aim: 'See how a question is framed with si and how autem marks the reply.',
    practices: ['Read the question aloud and pause at the question mark.', 'Say dixit autem eis and give the gloss of autem.'],
    passage: { reference: 'Acts 1:6–8', href: '/word/read?book=Acts&chapter=1&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Si in a question', body: 'Here si does not mean \'if\' as a condition. In a direct question it introduces the matter being asked: \'will you restore...?\' The word order keeps the question open. Dixit autem eis begins the answer; autem is a mild connector, \'but\' or \'now\', turning from question to reply.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'Interrogabant eum dicentes introduces the speakers and their words.',
        lines: [
          { form: 'Domine, si in tempore hoc restitues regnum Israël', sound: 'DOH-mee-neh see een TEH-moh-reh hohk res-tee-TOO-ehs REH-nyoom ee-zrah-EL', gloss: 'Lord, will you at this time restore the kingdom of Israel?', note: 'regnum is \'kingdom\'; Israël keeps its Hebrew shape.' },
        ],
      },
      {
        title: 'The reply',
        body: 'Dixit autem eis turns to the answer. Autem is a light connector, not a strong contrast.',
        lines: [
          { form: 'Dixit autem eis', sound: 'DEEK-seet OW-tem EH-ees', gloss: 'But he said to them', note: 'eis is \'to them\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si do in this question?', answer: 'It introduces the matter being asked, not a condition.' },
      { prompt: 'How is autem best glossed here?', answer: 'As a mild \'but\' or \'now\' turning to the reply.' },
    ],
  },
  {
    slug: 'acts-1-9',
    title: 'Seeing and being lifted',
    aim: 'Notice how a participle in the ablative describes who was watching, and how elevatus est states what happened.',
    practices: ['Say videntibus illis and name who was watching.', 'Read elevatus est and give the gloss.'],
    passage: { reference: 'Acts 1:9–11', href: '/word/read?book=Acts&chapter=1&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'An ablative of the watchers', body: 'Videntibus illis is an ablative phrase: \'while they were watching\'. The participle videntibus agrees with illis. Elevatus est is a passive form, \'he was lifted up\'. The Latin does not say who lifted him; it states the event. This is Clementine Acts, and its Latin wording is its own; it is not the same text as the Gospel of Luke.' },
    ],
    steps: [
      {
        title: 'While they watched',
        body: 'The ablative phrase sets the scene for the lifting.',
        lines: [
          { form: 'videntibus illis', sound: 'vee-DEN-tee-boos EEL-lees', gloss: 'while they were watching', note: 'videntibus is a participle agreeing with illis.' },
        ],
      },
      {
        title: 'The lifting and the cloud',
        body: 'Elevatus est is passive; nubes suscepit eum names the cloud as the subject of the next clause.',
        lines: [
          { form: 'elevatus est', sound: 'eh-leh-VAH-toos est', gloss: 'he was lifted up', note: 'No agent is named.' },
          { form: 'nubes suscepit eum', sound: 'NOO-bes soo-SHEH-peet eh-oom', gloss: 'a cloud received him', note: 'suscepit is \'took up\' or \'received\'; sc before e is sh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is watching in videntibus illis?', answer: 'The people just mentioned, \'they\', in an ablative phrase.' },
      { prompt: 'Does elevatus est name who lifted him?', answer: 'No, it states the event without naming an agent.' },
    ],
  },
  {
    slug: 'acts-1-12',
    title: 'The disciples return to Jerusalem',
    aim: 'Learn to read the perfect of a deponent verb and a present participle.',
    practices: ['Identify the perfect passive participle in a short phrase.', 'Distinguish between a participle and a finite verb.'],
    passage: { reference: 'Acts 1:12–14', href: '/word/read?book=Acts&chapter=1&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Perfect passive participle', body: 'The perfect of the deponent revertor is passive in form but active in meaning: reversi sunt is \'they returned\'. The participle reversi agrees with the subject. In sabbati habens iter the present participle habens describes the mount as having a Sabbath day\'s journey. Allen and Greenough treats deponent verbs under passive forms with active force.' },
    ],
    steps: [
      {
        title: 'Find the participle',
        body: 'Look at the phrase \'reversi sunt\' from Acts 1:12. The word \'reversi\' is a perfect passive participle. It agrees with the subject in number and gender.',
        lines: [
          { form: 'reversi sunt', sound: 're-VEHR-see soont', gloss: 'they returned', note: 'reversi is the perfect passive participle, nominative plural masculine.' },
        ],
      },
      {
        title: 'Another participle',
        body: 'In \'sabbati habens iter\' the word \'habens\' is a present active participle. It describes the mountain as having a journey.',
        lines: [
          { form: 'sabbati habens iter', sound: 'SAH-bah-tee HAH-behns EE-tehr', gloss: 'having a Sabbath day\'s journey', note: 'habens is present active participle.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of participle is \'reversi\' in \'reversi sunt\'?', answer: 'It is a perfect passive participle.' },
      { prompt: 'What does \'habens\' mean in \'sabbati habens iter\'?', answer: 'It means \'having\' and is a present active participle.' },
    ],
  },
  {
    slug: 'acts-1-15',
    title: 'Peter stands among the brothers',
    aim: 'Learn the genitive fratrum with in medio and the partitive genitive with turba.',
    practices: ['Recognize the genitive plural form \'frater\'.', 'Understand the partitive genitive with \'in medio\'.'],
    passage: { reference: 'Acts 1:15–17', href: '/word/read?book=Acts&chapter=1&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Genitive with \'in medio\'', body: 'In in medio fratrum the preposition in governs medio in the ablative, and the genitive fratrum depends on the noun medio: \'in the middle of the brothers\'. In turba hominum the genitive hominum is partitive with turba, \'a crowd of men\'. Bennett explains that the genitive often names the whole of which a part is taken.' },
    ],
    steps: [
      {
        title: 'Genitive plural',
        body: 'The form \'fratrum\' is genitive plural of \'frater\'. It shows possession or part.',
        lines: [
          { form: 'in medio fratrum', sound: 'een MEH-dee-oh FRAH-troom', gloss: 'in the middle of the brothers', note: 'fratrum is genitive plural.' },
        ],
      },
      {
        title: 'Another genitive',
        body: 'In \'turba hominum\' the word \'hominum\' is genitive plural, meaning \'of men\'. It is a partitive genitive with \'turba\'.',
        lines: [
          { form: 'turba hominum', sound: 'TOOR-bah ho-MEE-noom', gloss: 'a crowd of men', note: 'hominum is genitive plural.' },
        ],
      },
      {
        title: 'The word autem',
        body: 'The word \'autem\' appears in Acts 1:15. It is a conjunction that often means \'however\' or \'moreover\' and is used to connect clauses.',
        lines: [
          { form: 'erat autem turba hominum', sound: 'EH-raht OW-tehm TOOR-bah ho-MEE-noom', gloss: 'there was however a crowd of men', note: 'autem is a postpositive conjunction meaning \'however\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is \'fratrum\' in \'in medio fratrum\'?', answer: 'It is genitive plural.' },
      { prompt: 'What does \'turba hominum\' mean?', answer: 'It means \'a crowd of men\'.' },
      { prompt: 'What does \'autem\' mean in \'erat autem turba hominum\'?', answer: 'It means \'however\' or \'moreover\'.' },
    ],
  },
  {
    slug: 'acts-1-18',
    title: 'The field of blood',
    aim: 'Learn the perfect passive factum est and the imperfect passive subjunctive appellaretur.',
    practices: ['Identify the passive periphrastic form.', 'Recognize the dative of agent.'],
    passage: { reference: 'Acts 1:18–20', href: '/word/read?book=Acts&chapter=1&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive periphrastic', body: 'The phrase \'notum factum est\' uses the perfect passive participle \'factum\' with \'est\' to express a completed action. This is not a passive periphrastic, which would use the gerundive. Here \'factum est\' is simply the perfect passive of \'facio\'.' },
    ],
    steps: [
      {
        title: 'Perfect passive',
        body: 'In \'notum factum est\' the participle \'factum\' agrees with \'notum\' and together with \'est\' forms the perfect passive.',
        lines: [
          { form: 'notum factum est', sound: 'NOH-toom FAHK-toom est', gloss: 'it was made known', note: 'factum est is perfect passive.' },
        ],
      },
      {
        title: 'Another passive',
        body: 'In \'appellaretur ager ille\' the verb \'appellaretur\' is imperfect passive subjunctive, meaning \'that field was called\'.',
        lines: [
          { form: 'appellaretur ager ille', sound: 'ahp-pel-la-REH-toor AH-jehr EEL-leh', gloss: 'that field was called', note: 'appellaretur is passive subjunctive.' },
        ],
      },
      {
        title: 'The word enim',
        body: 'The word \'enim\' appears in Acts 1:20. It is a conjunction that often means \'for\' and introduces a reason or explanation.',
        lines: [
          { form: 'Scriptum est enim', sound: 'SKREEP-toom est EH-neem', gloss: 'it is written for', note: 'enim is a postpositive conjunction meaning \'for\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the tense and voice of \'factum est\'?', answer: 'It is perfect passive.' },
      { prompt: 'What does \'appellaretur\' mean?', answer: 'It means \'was called\' or \'was being called\'.' },
      { prompt: 'What does \'enim\' mean in \'Scriptum est enim\'?', answer: 'It means \'for\'.' },
    ],
  },
  {
    slug: 'acts-1-21',
    title: 'A witness of the resurrection',
    aim: 'Learn the Latin accusative with the infinitive construction.',
    practices: ['Recognize the accusative subject of an infinitive.', 'Understand the infinitive \'fieri\'.'],
    passage: { reference: 'Acts 1:21–22', href: '/word/read?book=Acts&chapter=1&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Accusative with infinitive', body: 'The phrase \'testem resurrectionis ejus nobiscum fieri unum ex istis\' uses the accusative \'unum\' as the subject of the infinitive \'fieri\'. This is the accusative with infinitive construction, common after verbs of saying, thinking, and in this case after \'oportet\'.' },
    ],
    steps: [
      {
        title: 'Accusative subject',
        body: 'In \'unum ex istis fieri\' the word \'unum\' is accusative, subject of \'fieri\'.',
        lines: [
          { form: 'unum ex istis', sound: 'OO-noom eks EES-tees', gloss: 'one of these', note: 'unum is accusative, subject of fieri.' },
        ],
      },
      {
        title: 'Infinitive',
        body: 'The infinitive \'fieri\' means \'to become\'. It is the passive infinitive of \'facio\' used with active meaning.',
        lines: [
          { form: 'fieri', sound: 'FEE-eh-ree', gloss: 'to become', note: 'fieri is the infinitive.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is \'unum\' in \'unum ex istis fieri\'?', answer: 'It is accusative, subject of the infinitive \'fieri\'.' },
      { prompt: 'What does \'fieri\' mean?', answer: 'It means \'to become\' or \'to be made\'.' },
    ],
  },
  {
    slug: 'acts-1-23',
    title: 'Two men set before the Lord',
    aim: 'Learn to read a relative clause with qui and the verb voco.',
    practices: ['Find the two men named in the verse.', 'Notice how qui introduces a description.'],
    passage: { reference: 'Acts 1:23–26', href: '/word/read?book=Acts&chapter=1&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Relative qui', body: 'The form qui here means who and introduces a clause that describes a person. It agrees with its antecedent in number and gender, but its case depends on its role in the clause. In this verse, qui is nominative because it is the subject of vocabatur and cognominatus est.' },
    ],
    steps: [
      {
        title: 'Read the names',
        body: 'The verse names two men. Joseph is further identified by two relative clauses.',
        lines: [
          { form: 'Joseph, qui vocabatur Barsabas', sound: 'YOH-sef, kwee vo-kah-BAH-toor BAR-sah-bahs', gloss: 'Joseph, who was called Barsabas' },
          { form: 'qui cognominatus est Justus', sound: 'kwee koh-nyoh-mee-NAH-toos est YOOS-toos', gloss: 'who was surnamed Justus' },
        ],
      },
      {
        title: 'The second man',
        body: 'The second name is given without a relative clause.',
        lines: [
          { form: 'et Mathiam', sound: 'et mah-TEE-ahm', gloss: 'and Matthias' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does qui mean in this verse?', answer: 'It means who and introduces a description of Joseph.' },
      { prompt: 'Which verb in the relative clause tells us what Joseph was called?', answer: 'Vocabatur, meaning was called.' },
    ],
  },
  {
    slug: 'acts-2-1',
    title: 'A sound from heaven',
    aim: 'Notice how a passive verb is formed and used in a narrative.',
    practices: ['Find the passive verb that describes the sound.', 'See how the passive verb agrees with its subject.'],
    passage: { reference: 'Acts 2:1–4', href: '/word/read?book=Acts&chapter=2&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive voice', body: 'The passive voice shows that the subject receives the action. In this verse, factus est means was made or came about, and replevit is active, but the passive appears in repleti sunt in verse 4. The passive is often used in narrative to report events.' },
    ],
    steps: [
      {
        title: 'The sound',
        body: 'The subject sonus is described by a passive verb phrase.',
        lines: [
          { form: 'factus est repente de cælo sonus', sound: 'FAHK-toos est REH-pen-teh deh KEH-loh SOH-noos', gloss: 'suddenly a sound was made from heaven' },
        ],
      },
      {
        title: 'The house filled',
        body: 'The active verb replevit takes domum as its object.',
        lines: [
          { form: 'replevit totam domum', sound: 'reh-PLEH-veet TOH-tahm DOH-moom', gloss: 'it filled the whole house' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does factus est mean here?', answer: 'It means was made or came about.' },
      { prompt: 'Which word is the subject of factus est?', answer: 'Sonus, meaning sound.' },
    ],
  },
  {
    slug: 'acts-2-5',
    title: 'Each in his own language',
    aim: 'Learn the form and meaning of unusquisque.',
    practices: ['Find the word that means each one.', 'See how it is used with a noun.'],
    passage: { reference: 'Acts 2:5–13', href: '/word/read?book=Acts&chapter=2&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Unusquisque', body: 'Unusquisque is a compound meaning each one or every one. It is used here with lingua sua and linguam nostram to emphasize individuality. It is declined like a pronoun and agrees with the person it refers to.' },
    ],
    steps: [
      {
        title: 'Each one heard',
        body: 'The crowd heard the speakers in their own languages. The word autem marks a new development in the narrative.',
        lines: [
          { form: 'Erant autem in Jerusalem habitantes Judæi', sound: 'EH-rahnt OW-tem een yeh-ROO-sah-lem ah-bee-TAHN-tehs YOO-deh-ee', gloss: 'but there were Jews living in Jerusalem' },
          { form: 'audiebat unusquisque lingua sua', sound: 'ow-dee-EH-baht oo-noos-KWEES-kweh LEEN-gwah SOO-ah', gloss: 'each one was hearing in his own language' },
        ],
      },
      {
        title: 'We heard',
        body: 'The same idea is repeated with the first person plural.',
        lines: [
          { form: 'nos audivimus unusquisque linguam nostram', sound: 'nohs ow-dee-VEE-moos oo-noos-KWEES-kweh LEEN-gwahm NOHS-twahm', gloss: 'we each heard our own language' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does unusquisque mean?', answer: 'It means each one or every one.' },
      { prompt: 'With what noun is unusquisque used in verse 6?', answer: 'With lingua sua, meaning his own language.' },
    ],
  },
  {
    slug: 'acts-2-14',
    title: 'Peter stands and speaks',
    aim: 'Recognize the future tense in prophecy.',
    practices: ['Find the future verbs in the quotation.', 'See how the future is used to announce what will happen.'],
    passage: { reference: 'Acts 2:14–21', href: '/word/read?book=Acts&chapter=2&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future tense', body: 'The future tense announces what will happen. In this passage, forms like erit, effundam, and prophetabunt are future. They are used in a quotation from the prophet Joel to declare God\'s coming action.' },
    ],
    steps: [
      {
        title: 'Peter stands',
        body: 'The narrative begins with autem, marking a new scene. The participle stans describes Peter\'s posture.',
        lines: [
          { form: 'Stans autem Petrus cum undecim', sound: 'stahns OW-tem PEH-troos koom OON-deh-cheem', gloss: 'but Peter, standing with the eleven' },
        ],
      },
      {
        title: 'Not drunk',
        body: 'The word enim introduces a explanation: they are not drunk as some suppose.',
        lines: [
          { form: 'Non enim, sicut vos æstimatis, hi ebrii sunt', sound: 'nohn EH-neem, SEE-koot wohs es-TEE-mah-tees, hee EH-bree-ee soont', gloss: 'for these are not drunk, as you suppose' },
        ],
      },
      {
        title: 'It will be',
        body: 'The future of sum introduces the prophecy, and effundam is first person singular.',
        lines: [
          { form: 'Et erit in novissimis diebus', sound: 'et EH-reet een no-VEES-see-mees DEE-boos', gloss: 'and it will be in the last days' },
          { form: 'effundam de Spiritu meo', sound: 'ef-FOON-dahm deh SPEE-ree-too MEH-oh', gloss: 'I will pour out of my Spirit' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is effundam?', answer: 'It is future, meaning I will pour out.' },
      { prompt: 'Which word in the quotation means they will prophesy?', answer: 'Prophetabunt.' },
    ],
  },
  {
    slug: 'acts-2-22',
    title: 'Words spoken and deeds done',
    aim: 'Read a long Latin sentence by finding the verb that governs each phrase.',
    practices: ['Find the main verb in verse 22 and say who does it.', 'Match each ablative phrase to the noun it describes.'],
    passage: { reference: 'Acts 2:22–28', href: '/word/read?book=Acts&chapter=2&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablatives that name the means', body: 'In verse 22 the phrases virtutibus, prodigiis, and signis sit side by side with no preposition. Latin uses the bare ablative for the means by which something is done, so these name the mighty works, wonders, and signs. The same case also appears in per manus iniquorum in verse 23, but there a preposition carries it. Read the case ending first, then ask whether a preposition is present.' },
    ],
    steps: [
      {
        title: 'The main clause',
        body: 'Strip the address and the descriptions and the sentence stands: Deus fecit signa per illum. Everything else hangs on that.',
        lines: [
          { form: 'audite verba hæc', sound: 'ow-DEE-teh', gloss: 'hear these words', note: 'audite is the plural imperative of audio.' },
          { form: 'quæ fecit Deus', sound: 'kweh FEH-chit DEH-oos', gloss: 'which God did', note: 'quæ is the neuter plural relative pronoun, agreeing with signa.' },
        ],
      },
      {
        title: 'Bare ablatives of means',
        body: 'Three nouns in the same case, no preposition, name what God used.',
        lines: [
          { form: 'virtutibus, et prodigiis, et signis', sound: 'veer-TOO-tee-boos et pro-DEE-jee-ees et SEEN-yees', gloss: 'by powers, and wonders, and signs', note: 'gn in signis is ny.' },
          { form: 'in medio vestri', sound: 'een MEH-dee-oh VES-tree', gloss: 'in your midst', note: 'vestri is the genitive of vos.' },
        ],
      },
      {
        title: 'The word enim',
        body: 'In verse 25 David enim dicit introduces a quotation. enim is a postpositive particle meaning for or indeed, and it is never left untranslated.',
        lines: [
          { form: 'David enim dicit', sound: 'DAH-veed EH-neem DEE-cheet', gloss: 'For David says', note: 'enim is postpositive, so it stands second in its clause.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why are virtutibus, prodigiis, and signis in the ablative?', answer: 'They name the means by which God acted, and Latin marks means with the bare ablative.' },
      { prompt: 'What does the relative quæ refer back to?', answer: 'It refers to signa, the nearest neuter plural noun.' },
    ],
  },
  {
    slug: 'acts-2-29',
    title: 'A promise sworn and a seat set',
    aim: 'Recognise a causal cum clause and the subjunctives inside reported speech.',
    practices: ['Locate the two subjunctive verbs in verse 30 and name what each depends on.', 'Say what sedere depends on.'],
    passage: { reference: 'Acts 2:29–36', href: '/word/read?book=Acts&chapter=2&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Subjunctives inside reported speech', body: 'Verse 30 reports what David knew. Inside that report two subjunctives appear: jurasset, a pluperfect subjunctive in the quia clause, and sedere, which completes the oath about the fruit of his loin. Latin keeps the subjunctive in such dependent statements. Bennett treats this under the sequence of tenses in indirect discourse.' },
    ],
    steps: [
      {
        title: 'The oath',
        body: 'jurejurando jurasset illi Deus states that God had bound himself by oath to David.',
        lines: [
          { form: 'jurejurando jurasset illi Deus', sound: 'yoo-reh-yoo-RAN-doh yoo-RAS-set EEL-lee DEH-oos', gloss: 'God had sworn to him by an oath', note: 'jurejurando is the ablative of means: by an oath.' },
          { form: 'de fructu lumbi ejus', sound: 'deh FROOK-too LOOM-bee EH-yoos', gloss: 'from the fruit of his loin', note: 'ejus is the genitive of is, here meaning his.' },
        ],
      },
      {
        title: 'The seat',
        body: 'sedere super sedem ejus depends on the promise: someone from David\'s line is to sit.',
        lines: [
          { form: 'sedere super sedem ejus', sound: 'SEH-deh-reh SOO-per SEH-dem EH-yoos', gloss: 'to sit upon his seat', note: 'sedere is the infinitive of the oath\'s content: that one should sit.' },
          { form: 'Propheta igitur cum esset', sound: 'pro-FEH-tah EE-jee-toor koom ES-set', gloss: 'therefore since he was a prophet', note: 'igitur means therefore; cum with the subjunctive gives since.' },
        ],
      },
      {
        title: 'The particles autem and enim',
        body: 'Verse 29 opens with Viri fratres, and the sentence continues with quoniam. In verse 34 we meet both autem and enim: Non enim David ascendit in cælum: dixit autem ipse. enim means for, autem means but or moreover; both are postpositive and must be translated.',
        lines: [
          { form: 'Non enim David ascendit in cælum', sound: 'nohn EH-neem DAH-veed ah-SHEN-deet een CHEH-loom', gloss: 'For David did not ascend into heaven', note: 'enim is postpositive, so it stands after Non.' },
          { form: 'dixit autem ipse', sound: 'DEEK-seet OW-tem EEP-seh', gloss: 'but he himself said', note: 'autem marks a contrast or continuation.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the subjunctive jurasset express?', answer: 'It reports God\'s sworn promise as something already settled, inside David\'s knowledge.' },
      { prompt: 'What does sedere depend on in verse 30?', answer: 'It depends on the promise about the fruit of David\'s loin, so it names what that descendant would do.' },
    ],
  },
  {
    slug: 'acts-2-37',
    title: 'What shall we do',
    aim: 'Read a purpose clause and a future promise in one sentence.',
    practices: ['Find the two imperatives in verse 38.', 'Say what in remissionem peccatorum modifies.'],
    passage: { reference: 'Acts 2:37–41', href: '/word/read?book=Acts&chapter=2&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'in with the accusative for purpose', body: 'In verse 38 the phrase in remissionem peccatorum vestrorum uses in with the accusative. With a noun of result, this construction names the goal of the action. The same verse also has in nomine with the ablative, which names the sphere or name invoked. Compare the two cases before translating.' },
    ],
    steps: [
      {
        title: 'The question and the answer',
        body: 'The crowd asks Quid faciemus, and Peter answers with two commands and a promise.',
        lines: [
          { form: 'Quid faciemus, viri fratres?', sound: 'kweed fah-CHEH-moos VEE-ree FRAH-tres', gloss: 'What shall we do, brothers?', note: 'faciemus is future, used here as a deliberative question.' },
          { form: 'Pœnitentiam, inquit, agite', sound: 'peh-nee-TEN-tsee-ahm EEN-kweet AH-jee-teh', gloss: 'Do penance, he says', note: 'inquit marks a direct quotation; pœ is pronounced eh.' },
        ],
      },
      {
        title: 'Purpose and promise',
        body: 'The commands are followed by a stated goal and a future gift.',
        lines: [
          { form: 'in remissionem peccatorum vestrorum', sound: 'een reh-MEES-see-oh-nem pek-kah-TOH-room ves-TROH-room', gloss: 'for the forgiveness of your sins', note: 'in with the accusative names the goal.' },
          { form: 'et accipietis donum Spiritus Sancti', sound: 'et at-chee-pee-EH-tees DOH-noom SPEE-ree-toos SAHNK-tee', gloss: 'and you will receive the gift of the Holy Spirit', note: 'accipietis is future; Spiritus Sancti is genitive.' },
        ],
      },
      {
        title: 'The particles autem and enim',
        body: 'Verse 37 opens His autem auditis, and verse 39 has Vobis enim est repromissio. autem means but or moreover, enim means for; both are postpositive and must be translated.',
        lines: [
          { form: 'His autem auditis', sound: 'ees OW-tem ow-DEE-tees', gloss: 'But when these things were heard', note: 'autem is postpositive, so it stands after His.' },
          { form: 'Vobis enim est repromissio', sound: 'VOH-bees EH-neem est reh-proh-MEES-see-oh', gloss: 'For to you is the promise', note: 'enim is postpositive, so it stands after Vobis.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is remissionem accusative?', answer: 'It follows the preposition in, and with the accusative in names the purpose or goal.' },
      { prompt: 'What case is nomine in verse 38, and what does it mark?', answer: 'It is ablative after in, naming the name in which the action is done.' },
    ],
  },
  {
    slug: 'acts-2-42',
    title: 'Steady in the teaching',
    aim: 'Read a sentence built on a participle and a following imperfect.',
    practices: ['Find the participle that opens verse 42 and say what it describes.', 'Compare erant with fiebant and say what each tense shows.'],
    passage: { reference: 'Acts 2:42–47', href: '/word/read?book=Acts&chapter=2&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The imperfect for ongoing practice', body: 'Verses 42 to 47 describe a settled pattern, and the Latin keeps the imperfect: erant, fiebant, habebant, vendebant, dividebant, sumebant, augebat. The imperfect presents action as continuing in past time, not as a single event. Allen and Greenough calls this the imperfect of continued or habitual action.' },
    ],
    steps: [
      {
        title: 'The opening participle',
        body: 'Erant autem perseverantes opens the sentence: they were continuing. The participle carries the main idea.',
        lines: [
          { form: 'Erant autem perseverantes', sound: 'EH-rahnt OW-tem per-seh-veh-RAN-tes', gloss: 'But they were persevering', note: 'autem means but or moreover and is never left untranslated.' },
          { form: 'in doctrina Apostolorum', sound: 'een dok-TREE-nah ah-pos-toh-LOH-room', gloss: 'in the teaching of the Apostles', note: 'doctrina is ablative after in.' },
        ],
      },
      {
        title: 'Continued action',
        body: 'The same imperfect runs through the paragraph, marking habit rather than single acts.',
        lines: [
          { form: 'habebant omnia communia', sound: 'hah-BEH-bahnt OHM-nee-ah kom-MOO-nee-ah', gloss: 'they held all things in common', note: 'communia is neuter plural, agreeing with omnia.' },
          { form: 'dividebant illa omnibus', sound: 'dee-vee-DEH-bahnt EEL-lah OHM-nee-boos', gloss: 'they were dividing those things to all', note: 'omnibus is dative, the recipients.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the imperfect erant add here?', answer: 'It presents their persevering as a continuing state, not a single act.' },
      { prompt: 'What does autem do in verse 42?', answer: 'It marks a contrast or continuation and is translated but or moreover.' },
    ],
  },
  {
    slug: 'acts-3-1',
    title: 'A lame man at the temple gate',
    aim: 'Read the opening scene and notice how Latin marks a person who is being carried.',
    practices: ['Say bajulabatur aloud and name the voice.', 'Find the phrase that tells where the man was placed each day.'],
    passage: { reference: 'Acts 3:1–10', href: '/word/read?book=Acts&chapter=3&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive of carrying', body: 'Bajulabatur means he was being carried. The -ba- marks past time and the -ur marks the person as the one acted upon. Latin can say this in one word where English needs a phrase.' },
    ],
    steps: [
      {
        title: 'The man carried in',
        body: 'The verse describes the man before Peter speaks. Read the clause slowly and let the passive verb carry the sense.',
        lines: [
          { form: 'qui erat claudus ex utero matris suæ', sound: 'kwee EH-rat KLOW-doos eks OO-teh-roh MAH-trees SWEH', gloss: 'who was lame from his mother\'s womb' },
          { form: 'bajulabatur', sound: 'bah-yoo-lah-BAH-toor', gloss: 'he was being carried' },
        ],
      },
      {
        title: 'Placed each day',
        body: 'The next clause tells what people did with him. The imperfect ponebant describes a repeated action.',
        lines: [
          { form: 'quem ponebant quotidie', sound: 'kwem poh-NEH-bahnt kwoh-TEE-dee-eh', gloss: 'whom they used to place daily' },
          { form: 'ad portam templi', sound: 'ahd POR-tahm TEM-plee', gloss: 'at the gate of the temple' },
        ],
      },
      {
        title: 'Peter and John look at him',
        body: 'The word autem marks a new development in the story. It is often left untranslated, but here it signals a shift to Peter\'s action.',
        lines: [
          { form: 'Intuens autem in eum Petrus cum Joanne', sound: 'een-TOO-ens OW-tem een EH-oom PEH-troos koom yo-AHN-neh', gloss: 'But Peter, looking intently at him with John' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending -ur on bajulabatur show?', answer: 'It shows that the man is the one being carried, not the one carrying.' },
      { prompt: 'Why is ponebant imperfect rather than perfect?', answer: 'It describes what people did repeatedly, day after day.' },
    ],
  },
  {
    slug: 'acts-3-11',
    title: 'Peter answers the crowd',
    aim: 'See how a purpose question is framed and how a participle names the reason.',
    practices: ['Read the question aloud and mark the two words for our.', 'Note the participle stupentes and its gloss.'],
    passage: { reference: 'Acts 3:11–16', href: '/word/read?book=Acts&chapter=3&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Quasi with ablative', body: 'Quasi nostra virtute aut potestate means as if by our own power or authority. The words virtute and potestate are ablative after quasi, naming the means the crowd imagines.' },
    ],
    steps: [
      {
        title: 'The crowd runs',
        body: 'The scene opens with a crowd gathering at Solomon\'s portico. The participle stupentes describes them as they come.',
        lines: [
          { form: 'cucurrit omnis populus ad eos', sound: 'koo-KOOR-reet OM-nees POH-poo-loos ahd EH-ohs', gloss: 'all the people ran to them' },
          { form: 'stupentes', sound: 'stoo-PEN-tess', gloss: 'marveling' },
        ],
      },
      {
        title: 'Peter\'s question',
        body: 'Peter asks why they stare. The question offers two imagined causes, both in the ablative.',
        lines: [
          { form: 'quid miramini in hoc', sound: 'kweed mee-RAH-mee-nee een hohk', gloss: 'why do you wonder at this' },
          { form: 'quasi nostra virtute aut potestate', sound: 'KWAH-zee NOS-trah veer-TOO-teh owt poh-tess-TAH-teh', gloss: 'as if by our own power or authority' },
        ],
      },
      {
        title: 'The crowd\'s reaction',
        body: 'The word autem appears again, marking a contrast or development. Here it introduces the crowd\'s action.',
        lines: [
          { form: 'Cum teneret autem Petrum et Joannem', sound: 'koom teh-NEH-ret OW-tem PEH-troom et yo-AHN-nem', gloss: 'But as he held Peter and John' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case follows quasi here, and why?', answer: 'The ablative, because quasi introduces an imagined means: by our power.' },
      { prompt: 'Whom does stupentes describe?', answer: 'The people, who are marveling as they run to the apostles.' },
    ],
  },
  {
    slug: 'acts-3-17',
    title: 'Ignorance and turning',
    aim: 'Recognize a purpose clause with ut and a passive subjunctive.',
    practices: ['Say deleantur and name its voice and mood.', 'Find the two imperatives in the same sentence.'],
    passage: { reference: 'Acts 3:17–21', href: '/word/read?book=Acts&chapter=3&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ut with subjunctive', body: 'Pœnitemini igitur et convertimini, ut deleantur peccata vestra joins two commands to a purpose. The ut clause uses the subjunctive deleantur, and the passive shows the sins as the thing wiped out.' },
    ],
    steps: [
      {
        title: 'Two commands',
        body: 'Peter addresses the crowd with two imperatives, then states the purpose.',
        lines: [
          { form: 'Pœnitemini igitur et convertimini', sound: 'peh-nee-TEH-mee-nee EE-jee-toor et kon-VER-tee-mee-nee', gloss: 'repent therefore and turn' },
          { form: 'ut deleantur peccata vestra', sound: 'oot deh-leh-AHN-toor pek-KAH-tah VES-trah', gloss: 'so that your sins may be wiped away' },
        ],
      },
      {
        title: 'The times of refreshment',
        body: 'The next verse continues the purpose with another ut clause and a subjunctive verb.',
        lines: [
          { form: 'ut cum venerint tempora refrigerii', sound: 'oot koom veh-NEH-reent TEM-poh-rah reh-free-JEH-ree', gloss: 'so that when the times of refreshment come' },
          { form: 'a conspectu Domini', sound: 'ah kon-SPEK-too DOH-mee-nee', gloss: 'from the presence of the Lord' },
        ],
      },
      {
        title: 'God\'s foretelling',
        body: 'The word autem appears in verse 18, marking a contrast with human ignorance. It introduces God\'s action.',
        lines: [
          { form: 'Deus autem, quæ prænuntiavit per os omnium prophetarum', sound: 'DEH-oos OW-tem kweh preh-noon-tee-AH-veet per os OM-nee-oom proh-feh-TAH-room', gloss: 'But God, what he foretold through the mouth of all the prophets' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is deleantur, and why?', answer: 'Subjunctive, because it stands in a purpose clause introduced by ut.' },
      { prompt: 'Which two verbs are imperative in verse 19?', answer: 'Pœnitemini and convertimini.' },
    ],
  },
  {
    slug: 'acts-3-22',
    title: 'A prophet like Moses',
    aim: 'Notice a future active verb and a relative clause with a compound relative.',
    practices: ['Read the promise aloud and mark suscitabit.', 'Find quæcumque and give its gloss.'],
    passage: { reference: 'Acts 3:22–26', href: '/word/read?book=Acts&chapter=3&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future with -bi-', body: 'Suscitabit means he will raise up. The -bi- marks future time, and the -t marks the third person singular. The same verse has audietis, a future you will hear.' },
    ],
    steps: [
      {
        title: 'The promise',
        body: 'Moses is quoted. The future verbs point forward to the prophet to come.',
        lines: [
          { form: 'prophetam suscitabit vobis Dominus Deus vester', sound: 'proh-FEH-tahm soos-shee-TAH-beet VOH-bees DOH-mee-noos DEH-oos VES-ter', gloss: 'the Lord your God will raise up a prophet for you' },
          { form: 'ipsum audietis', sound: 'EEP-soom ow-dee-EH-tees', gloss: 'you will hear him' },
        ],
      },
      {
        title: 'Everything he speaks',
        body: 'The relative clause with quæcumque gathers all that the prophet will say.',
        lines: [
          { form: 'juxta omnia quæcumque locutus fuerit vobis', sound: 'YOOK-stah OM-nee-ah kweh-KOOM-kweh loh-KOO-toos FOO-eh-reet VOH-bees', gloss: 'according to all things whatever he has spoken to you' },
        ],
      },
      {
        title: 'A warning',
        body: 'The word autem appears in verse 23, introducing a solemn warning. It marks a new sentence that continues the thought.',
        lines: [
          { form: 'Erit autem: omnis anima quæ non audierit prophetam illum', sound: 'EH-reet OW-tem OM-nees AH-nee-mah kweh nohn ow-dee-EH-reet proh-FEH-tahm EEL-loom', gloss: 'But it will be: every soul that does not hear that prophet' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the -bi- in suscitabit signal?', answer: 'Future time: he will raise up.' },
      { prompt: 'What does quæcumque add to quæ?', answer: 'It generalizes: whatever things, all things that.' },
    ],
  },
  {
    slug: 'acts-4-1',
    title: 'The imperfect subjunctive in a purpose clause',
    aim: 'Recognize the imperfect subjunctive after quod and understand its force in reported speech.',
    practices: ['Identify the imperfect subjunctive forms docerent and annuntiarent.', 'Explain why the subjunctive is used after dolentes quod.'],
    passage: { reference: 'Acts 4:1–4', href: '/word/read?book=Acts&chapter=4&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Subjunctive after quod', body: 'In Acts 4:2, dolentes quod docerent populum et annuntiarent in Jesu resurrectionem ex mortuis, the verbs docerent and annuntiarent are imperfect subjunctive. After dolentes quod, the subjunctive expresses the content of their grief: they were grieved because (as they saw it) the apostles were teaching and announcing. The subjunctive marks the clause as reported or conceived rather than simply factual. Allen and Greenough notes that quod with the subjunctive gives the reason as stated by someone else.' },
    ],
    steps: [
      {
        title: 'The grieving and its cause',
        body: 'The participle dolentes introduces the reason for the priests\' distress. The quod clause tells what they objected to. The passage also uses autem and enim, which are small connectives that must not be skipped.',
        lines: [
          { form: 'dolentes', sound: 'do-LEN-tes', gloss: 'grieving' },
          { form: 'quod docerent', sound: 'kwod do-CHEH-rent', gloss: 'because they were teaching' },
          { form: 'annuntiarent', sound: 'an-noon-tsee-AH-rent', gloss: 'they were announcing' },
        ],
      },
      {
        title: 'The imperfect subjunctive form',
        body: 'The imperfect subjunctive is built on the present infinitive stem plus personal endings. Here docerent and annuntiarent are third person plural.',
        lines: [
          { form: 'docerent', sound: 'do-CHEH-rent', gloss: 'they were teaching' },
        ],
      },
      {
        title: 'The connectives',
        body: 'Two small connectives carry the flow: autem marks the new turn, and enim gives the reason.',
        lines: [
          { form: 'Loquentibus autem illis', sound: 'loh-KWEN-tee-boos OW-tehm EEL-lees', gloss: 'but while they were speaking' },
          { form: 'erat enim jam vespera', sound: 'EH-raht EH-neem yahm VES-peh-rah', gloss: 'for it was already evening' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood are docerent and annuntiarent?', answer: 'They are imperfect subjunctive.' },
      { prompt: 'Why is the subjunctive used after dolentes quod?', answer: 'It gives the reason as conceived by the subject, not as a simple fact.' },
    ],
  },
  {
    slug: 'acts-4-5',
    title: 'The ablative of means with in',
    aim: 'Understand how in with the ablative expresses means or instrument.',
    practices: ['Find the phrase in qua virtute and in quo nomine.', 'Explain why the ablative is used after in here.'],
    passage: { reference: 'Acts 4:5–12', href: '/word/read?book=Acts&chapter=4&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'In with the ablative', body: 'In Acts 4:7, the question is In qua virtute, aut in quo nomine fecistis hoc vos? The preposition in takes the ablative here, and the phrases mean \'by what power\' and \'by what name.\' The ablative marks the means or instrument. This is not the same as in with the accusative, which would express motion into. Bennett\'s grammar lists in with the ablative as expressing means or instrument in such questions.' },
    ],
    steps: [
      {
        title: 'The question of the council',
        body: 'The leaders ask by what power and by what name the apostles acted. The narrative opens with autem, and verse 12 adds enim; both are connectives to be glossed, not skipped.',
        lines: [
          { form: 'in qua virtute', sound: 'in KWA veer-TOO-teh', gloss: 'by what power' },
          { form: 'in quo nomine', sound: 'in KWO NOH-mee-neh', gloss: 'by what name' },
          { form: 'fecistis', sound: 'feh-CHEES-tees', gloss: 'you did' },
        ],
      },
      {
        title: 'The ablative case',
        body: 'The forms qua and quo are ablative singular. They agree with virtute and nomine, which are also ablative.',
        lines: [
          { form: 'qua', sound: 'KWA', gloss: 'by what' },
          { form: 'quo', sound: 'KWO', gloss: 'by what' },
        ],
      },
      {
        title: 'The connectives',
        body: 'Autem opens the new scene, and enim supplies the ground of the statement.',
        lines: [
          { form: 'Factum est autem', sound: 'FAHK-toom est OW-tehm', gloss: 'but it happened' },
          { form: 'Nec enim aliud nomen est', sound: 'nek EH-neem AH-lee-ood NOH-men est', gloss: 'for there is no other name' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case follows in in the phrase in qua virtute?', answer: 'The ablative case.' },
      { prompt: 'What does in with the ablative express here?', answer: 'It expresses means or instrument: \'by what power.\'' },
    ],
  },
  {
    slug: 'acts-4-13',
    title: 'The imperfect subjunctive in indirect commands',
    aim: 'Recognize the imperfect subjunctive after verbs of commanding and its use in indirect commands.',
    practices: ['Identify the imperfect subjunctive forms loquantur and loquerentur.', 'Explain how ne introduces a negative command.'],
    passage: { reference: 'Acts 4:13–18', href: '/word/read?book=Acts&chapter=4&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ne with the subjunctive', body: 'In Acts 4:17, comminemur eis ne ultra loquantur in nomine hoc ulli hominum, the verb loquantur is present subjunctive after ne. In Acts 4:18, denuntiaverunt ne omnino loquerentur neque docerent, the verbs loquerentur and docerent are imperfect subjunctive. After verbs of commanding or warning, ne with the subjunctive expresses a negative command. The subjunctive is required because the command is reported indirectly. Allen and Greenough describes ne with the subjunctive as the usual negative command.' },
    ],
    steps: [
      {
        title: 'The warning of the council',
        body: 'The council warns the apostles not to speak or teach in the name of Jesus. The scene begins with autem, a connective that should be glossed rather than dropped.',
        lines: [
          { form: 'ne ultra loquantur', sound: 'neh OOL-trah lo-KWAN-toor', gloss: 'that they should no longer speak' },
          { form: 'ne omnino loquerentur', sound: 'neh om-NEE-noh lo-kweh-REN-toor', gloss: 'that they should not speak at all' },
          { form: 'neque docerent', sound: 'NEH-kweh do-CHEH-rent', gloss: 'and not teach' },
        ],
      },
      {
        title: 'Subjunctive after ne',
        body: 'The subjunctive mood is used because the command is reported, not quoted directly. The negative particle ne introduces the prohibition.',
        lines: [
          { form: 'loquantur', sound: 'lo-KWAN-toor', gloss: 'they should speak' },
          { form: 'loquerentur', sound: 'lo-kweh-REN-toor', gloss: 'they should speak' },
        ],
      },
      {
        title: 'The connective autem',
        body: 'Autem marks the contrast as the council turns to what it sees.',
        lines: [
          { form: 'Videntes autem Petri constantiam', sound: 'vee-DEN-tes OW-tehm PEH-tree kon-STAN-tsee-ahm', gloss: 'but seeing the boldness of Peter' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood are loquantur and loquerentur?', answer: 'They are subjunctive.' },
      { prompt: 'What does ne introduce in these verses?', answer: 'It introduces a negative command in indirect speech.' },
    ],
  },
  {
    slug: 'acts-4-19',
    title: 'The comparative with quam',
    aim: 'Understand how quam introduces a comparison and how potius reinforces it.',
    practices: ['Find the phrase potius audire quam Deum.', 'Explain the role of quam in the comparison.'],
    passage: { reference: 'Acts 4:19–22', href: '/word/read?book=Acts&chapter=4&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Quam in comparisons', body: 'In Acts 4:19, Si justum est in conspectu Dei vos potius audire quam Deum, judicate, the word quam introduces the second element of a comparison. Potius means \'rather\' and strengthens the contrast. The phrase means \'to listen to you rather than to God.\' The comparative idea is expressed by potius and quam, not by a comparative adjective. Bennett\'s grammar notes that quam is used with comparatives to express \'than.\'' },
    ],
    steps: [
      {
        title: 'The apostles\' answer',
        body: 'Peter and John ask the council to judge whether it is right to listen to them rather than to God. Verse 20 adds enim, and verse 22 opens with it as well; give it its gloss.',
        lines: [
          { form: 'potius audire', sound: 'PO-tsee-oos ow-DEE-reh', gloss: 'to listen rather' },
          { form: 'quam Deum', sound: 'KWAM DEH-oom', gloss: 'than God' },
          { form: 'judicate', sound: 'yoo-dee-KAH-teh', gloss: 'judge' },
        ],
      },
      {
        title: 'The structure of comparison',
        body: 'Potius sets up a preference, and quam introduces the alternative. Together they express \'rather than.\'',
        lines: [
          { form: 'potius', sound: 'PO-tsee-oos', gloss: 'rather' },
          { form: 'quam', sound: 'KWAM', gloss: 'than' },
        ],
      },
      {
        title: 'The connective enim',
        body: 'Enim gives the reason the apostles cannot stop speaking.',
        lines: [
          { form: 'non enim possumus', sound: 'nohn EH-neem poh-SOO-moos', gloss: 'for we cannot' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quam mean in this sentence?', answer: 'It means \'than\' and introduces the second part of the comparison.' },
      { prompt: 'Which word reinforces the comparison with quam?', answer: 'Potius, meaning \'rather.\'' },
    ],
  },
  {
    slug: 'acts-4-23',
    title: 'They lifted their voice together',
    aim: 'Notice how ad with the accusative names the goal or direction of an action.',
    practices: ['Find the phrase with ad and say what goal it names.', 'Say the Latin for \'to God\' and \'to their own people\'.'],
    passage: { reference: 'Acts 4:23–31', href: '/word/read?book=Acts&chapter=4&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ad with the accusative for purpose', body: 'In Acts 4:24 the phrase ad Deum follows levaverunt vocem and names the direction of the lifting: they raised their voice to God. The preposition ad takes the accusative. Allen and Greenough notes that ad can express direction, and sometimes purpose.' },
    ],
    steps: [
      {
        title: 'The phrase in the verse',
        body: 'Read the clause from Acts 4:24 and see how ad Deum completes the verb.',
        lines: [
          { form: 'levaverunt vocem ad Deum', sound: 'leh-vah-VEH-roont VOH-chem ahd DEH-oom', gloss: 'they raised their voice to God' },
        ],
      },
      {
        title: 'A second ad phrase',
        body: 'The same preposition appears in verse 23 with a different noun.',
        lines: [
          { form: 'ad suos', sound: 'ahd SOO-ohs', gloss: 'to their own people' },
        ],
      },
      {
        title: 'The connectives autem and enim',
        body: 'Autem appears at the start of the verse, and enim appears in verse 27; both are postpositive particles.',
        lines: [
          { form: 'Dimissi autem venerunt ad suos', sound: 'dee-MEES-see OW-tehm veh-NEH-roont ahd SOO-ohs', gloss: 'but having been dismissed, they came to their own people' },
          { form: 'Convenerunt enim vere in civitate ista', sound: 'kon-veh-NEH-roont EH-neem VEH-reh een chee-vee-TAH-teh EES-tah', gloss: 'for they truly gathered together in this city' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case does ad take in ad Deum?', answer: 'Ad takes the accusative, here Deum.' },
      { prompt: 'What does ad suos mean in Acts 4:23?', answer: 'It means \'to their own people\' or \'to their companions\'.' },
    ],
  },
  {
    slug: 'acts-4-32',
    title: 'One heart and one soul',
    aim: 'See how Latin expresses \'one\' with a noun and how autem marks a contrast.',
    practices: ['Find the phrase with cor unum and anima una.', 'Say what autem does in the sentence.'],
    passage: { reference: 'Acts 4:32–37', href: '/word/read?book=Acts&chapter=4&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Unus, una, unum and autem', body: 'In Acts 4:32 the phrase cor unum et anima una uses the adjective unus, una, unum meaning \'one\'. The word autem is a common connective, often glossed \'but\' or \'however\', and it signals a slight turn in the narrative. Bennett treats autem as a postpositive particle.' },
    ],
    steps: [
      {
        title: 'The phrase with \'one\'',
        body: 'Notice the agreement of the adjective with its noun.',
        lines: [
          { form: 'cor unum et anima una', sound: 'kor OO-noom eht AH-nee-mah OO-nah', gloss: 'one heart and one soul' },
        ],
      },
      {
        title: 'The connective autem',
        body: 'Autem appears at the start of the verse in the Latin word order.',
        lines: [
          { form: 'Multitudinis autem credentium', sound: 'mool-tee-TOO-dee-nees OW-tehm kreh-DEN-tsee-oom', gloss: 'but of the multitude of believers' },
        ],
      },
      {
        title: 'The connective enim',
        body: 'Enim appears twice in Acts 4:34; here it gives a reason.',
        lines: [
          { form: 'Neque enim quisquam egens erat inter illos', sound: 'NEH-kweh EH-neem KWEES-kwahm EH-gens EH-raht EEN-tehr EEL-lohs', gloss: 'for neither was anyone needy among them' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does unum mean in cor unum?', answer: 'It means \'one\', agreeing with cor.' },
      { prompt: 'What is a common gloss for autem?', answer: 'Autem is often glossed \'but\' or \'however\'.' },
    ],
  },
  {
    slug: 'acts-5-1',
    title: 'He sold a field',
    aim: 'Recognize the perfect tense form vendidit and its meaning.',
    practices: ['Find the verb vendidit and say what tense it is.', 'Say the Latin for \'he sold\' and \'he brought\'.'],
    passage: { reference: 'Acts 5:1–6', href: '/word/read?book=Acts&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The perfect tense', body: 'In Acts 5:1 the verb vendidit is a perfect tense form meaning \'he sold\'. The perfect typically reports a completed action. Allen and Greenough describes the perfect as expressing a finished act.' },
    ],
    steps: [
      {
        title: 'The perfect verb',
        body: 'See how vendidit stands with its subject and object.',
        lines: [
          { form: 'vendidit agrum', sound: 'VEHN-dee-deet AH-groom', gloss: 'he sold a field' },
        ],
      },
      {
        title: 'Another perfect in the context',
        body: 'The same passage has another perfect verb.',
        lines: [
          { form: 'afferens partem quamdam', sound: 'AHF-feh-rens PAR-tehm KWAHM-dahm', gloss: 'bringing a certain part' },
        ],
      },
      {
        title: 'The connective autem',
        body: 'Autem appears at the start of the verse in the Latin word order.',
        lines: [
          { form: 'Vir autem quidam nomine Ananias', sound: 'veer OW-tehm KWEE-dahm NOH-mee-neh ah-NAH-nee-ahs', gloss: 'but a certain man named Ananias' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is vendidit?', answer: 'It is perfect tense.' },
      { prompt: 'What does afferens partem quamdam mean?', answer: 'It means \'bringing a certain part\'.' },
    ],
  },
  {
    slug: 'acts-5-7',
    title: 'A space of about three hours',
    aim: 'Notice the expression of time with quasi and the genitive horarum.',
    practices: ['Find the phrase with quasi horarum trium.', 'Say what quasi adds to the phrase.'],
    passage: { reference: 'Acts 5:7–11', href: '/word/read?book=Acts&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Quasi with a genitive of measure', body: 'In Acts 5:7 the phrase quasi horarum trium spatium means \'a space of about three hours\'. The word quasi softens the number, and horarum is genitive plural. Lewis and Short lists quasi as meaning \'as if\' or \'about\'.' },
    ],
    steps: [
      {
        title: 'The time phrase',
        body: 'Read the phrase as it appears in the verse.',
        lines: [
          { form: 'quasi horarum trium spatium', sound: 'KWAH-see oh-RAH-room TREE-oom SPAH-tsee-oom', gloss: 'a space of about three hours' },
        ],
      },
      {
        title: 'The genitive horarum',
        body: 'The genitive plural names the unit of measure.',
        lines: [
          { form: 'horarum trium', sound: 'oh-RAH-room TREE-oom', gloss: 'of three hours' },
        ],
      },
      {
        title: 'The connective autem',
        body: 'Autem appears at the start of the verse in the Latin word order.',
        lines: [
          { form: 'Factum est autem quasi horarum trium spatium', sound: 'FAHK-toom est OW-tehm KWAH-see oh-RAH-room TREE-oom SPAH-tsee-oom', gloss: 'but a space of about three hours passed' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quasi mean in this phrase?', answer: 'It means \'about\' or \'as if\'.' },
      { prompt: 'What case is horarum?', answer: 'It is genitive plural.' },
    ],
  },
  {
    slug: 'acts-5-12',
    title: 'Signs done through the apostles\' hands',
    aim: 'Read a passive-looking Latin verb phrase and see who performs the action.',
    practices: ['Say fiebant aloud with a soft c sound in the -ie- sequence.', 'Match signa and prodigia to their glosses.'],
    passage: { reference: 'Acts 5:12–16', href: '/word/read?book=Acts&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'fiebant and the agent', body: 'In fiebant signa the verb is plural and the subject is signa, so the clause reads \'signs were being done.\' Latin can add per manus to name the means or channel. The Latin is a bridge, not the original wording of Acts; read what the Latin says.' },
    ],
    steps: [
      {
        title: 'Hear the phrase',
        body: 'The verb comes before its subject here. Keep the phrase together.',
        lines: [
          { form: 'fiebant signa', sound: 'fee-EH-bahnt SEE-nyah', gloss: 'signs were being done', note: 'fiebant is plural, so its subject is plural.' },
        ],
      },
      {
        title: 'Name the channel',
        body: 'per manus names the means by which the signs happened.',
        lines: [
          { form: 'Per manus autem Apostolorum', sound: 'pehr MAH-noos OW-tehm ah-poh-stoh-LOH-room', gloss: 'but through the hands of the apostles', note: 'autem is a mild connective, \'but\' or \'now\'.' },
          { form: 'in plebe', sound: 'een PLEH-beh', gloss: 'among the people' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of fiebant?', answer: 'The plural subject is signa, so the signs are what were being done.' },
      { prompt: 'What does per manus add to the clause?', answer: 'It names the apostles as the channel through whom the signs happened.' },
    ],
  },
  {
    slug: 'acts-5-17',
    title: 'They laid hands on the apostles',
    aim: 'Notice a compound verb and the case it takes.',
    practices: ['Say injecerunt with a soft g before e.', 'Read the phrase injecerunt manus in Apostolos as one unit.'],
    passage: { reference: 'Acts 5:17–23', href: '/word/read?book=Acts&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'in with a person', body: 'injecerunt manus in Apostolos uses in with the accusative Apostolos. Here in marks the person toward whom the action is directed. The verb injecerunt is a compound of in and a form of iacere, \'to throw.\' The Latin is a bridge, not the original of Acts.' },
    ],
    steps: [
      {
        title: 'The verb and its object',
        body: 'manus is the object; in Apostolos tells where the hands were directed.',
        lines: [
          { form: 'Exsurgens autem princeps sacerdotum', sound: 'ehk-SOOR-jens OW-tehm PREEN-cheps sah-cher-DOH-toom', gloss: 'but the chief of the priests rose up', note: 'autem is a mild connective, \'but\' or \'now\'.' },
          { form: 'injecerunt manus in Apostolos', sound: 'een-yeh-CHEH-roont MAH-noos een ah-POH-stoh-lohs', gloss: 'they laid hands on the apostles', note: 'g before e is pronounced j.' },
        ],
      },
      {
        title: 'The result',
        body: 'A second verb states what followed.',
        lines: [
          { form: 'posuerunt eos in custodia publica', sound: 'poh-soo-EH-roont EH-ohs een koos-TOH-dee-ah POO-blee-kah', gloss: 'they put them in public custody', note: 'in custodia publica is a place phrase.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is Apostolos after in?', answer: 'It is accusative, the case that in takes here for the person targeted.' },
      { prompt: 'What does manus mean in this clause?', answer: 'It means \'hands,\' the object of injecerunt.' },
    ],
  },
  {
    slug: 'acts-5-24',
    title: 'Obedire oportet Deo',
    aim: 'Read an impersonal oportet with an infinitive.',
    practices: ['Say oportet with a clear hard t.', 'Read obedire oportet Deo magis quam hominibus as one sentence.'],
    passage: { reference: 'Acts 5:24–32', href: '/word/read?book=Acts&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'oportet plus infinitive', body: 'oportet is an impersonal verb meaning \'it is necessary.\' It is completed by an infinitive, here obedire, \'to obey.\' The person obeyed stands in the dative: Deo and hominibus. The Latin is a bridge, not the original of Acts.' },
    ],
    steps: [
      {
        title: 'The impersonal frame',
        body: 'oportet does not change for person; the infinitive carries the action.',
        lines: [
          { form: 'Ut autem audierunt hos sermones', sound: 'oot OW-tehm ow-dee-EH-roont hohs SEHR-moh-nehs', gloss: 'but when they heard these words', note: 'autem is a mild connective, \'but\' or \'now\'.' },
          { form: 'Obedire oportet', sound: 'oh-beh-DEE-reh oh-POHR-teht', gloss: 'it is necessary to obey', note: 'oportet is third person singular and impersonal.' },
        ],
      },
      {
        title: 'The datives compared',
        body: 'magis quam sets up a comparison between two datives.',
        lines: [
          { form: 'Deo magis quam hominibus', sound: 'DEH-oh MAH-jees kwahm hoh-MEE-nee-boos', gloss: 'God more than men', note: 'Deo and hominibus are both dative.' },
          { form: 'timebant enim populum', sound: 'tee-MEH-bahnt EH-neem POH-poo-loom', gloss: 'for they feared the people', note: 'enim is a connective, \'for\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form does oportet take?', answer: 'It is an impersonal third person singular completed by the infinitive obedire.' },
      { prompt: 'What case are Deo and hominibus?', answer: 'Both are dative, the case of the person obeyed.' },
    ],
  },
  {
    slug: 'acts-5-33',
    title: 'They were being cut to the heart',
    aim: 'Recognize an imperfect passive and a purpose clause.',
    practices: ['Say dissecabantur with a hard c before a.', 'Read cogitabant interficere illos as verb plus infinitive.'],
    passage: { reference: 'Acts 5:33–42', href: '/word/read?book=Acts&chapter=5&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperfect passive in -bantur', body: 'dissecabantur is imperfect passive, \'they were being cut.\' The ending -ntur marks third person plural passive. A following infinitive, interficere, completes cogitabant, \'they were planning to kill.\' The Latin is a bridge, not the original of Acts.' },
    ],
    steps: [
      {
        title: 'The passive verb',
        body: 'The -ntur ending shows a plural passive subject carried over from the previous clause.',
        lines: [
          { form: 'Hæc cum audissent, dissecabantur', sound: 'ehk koom ow-DEES-sehnt dees-seh-kah-BAHN-toor', gloss: 'when they heard these things, they were being cut', note: 'sc before a is pronounced sk.' },
        ],
      },
      {
        title: 'The plan',
        body: 'cogitabant takes an infinitive for what they intended.',
        lines: [
          { form: 'Surgens autem quidam in concilio', sound: 'SOOR-gehns OW-tehm KWEE-dahm een kohn-CHEE-lee-oh', gloss: 'but a certain man rose up in the council', note: 'autem is a mild connective, \'but\' or \'now\'.' },
          { form: 'cogitabant interficere illos', sound: 'koh-jee-TAH-bahnt een-tehr-FEE-cheh-reh EEL-lohs', gloss: 'they were planning to kill them', note: 'g before i is pronounced j.' },
          { form: 'Ante hos enim dies', sound: 'AHN-teh hohs EH-neem DEE-ehs', gloss: 'for before these days', note: 'enim is a connective, \'for\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending -ntur show on dissecabantur?', answer: 'It marks a third person plural passive, so \'they were being cut.\'' },
      { prompt: 'What form is interficere after cogitabant?', answer: 'It is an infinitive expressing what they intended to do.' },
    ],
  },
]
