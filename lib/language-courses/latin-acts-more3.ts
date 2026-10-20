import type { CourseLesson } from './types'

export const latinActsMore3Lessons: CourseLesson[] = [
  {
    slug: 'acts-21-1',
    title: 'Sailing with cum and the ablative absolute',
    aim: 'Read voyage clauses built with cum and with a participle plus noun in the ablative.',
    practices: ['Say each line aloud with the stress marked.', 'Match each cum clause to its main verb.'],
    passage: { reference: 'Acts 21:1–6', href: '/word/read?book=Acts&chapter=21&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Cum plus subjunctive, and the bare ablative', body: 'In these verses cum introduces clauses: cum autem factum esset ut navigaremus, cum invenissemus navem, cum apparuissemus autem Cypro, cum valefecissemus invicem. The verb after cum here is subjunctive in form (esset, invenissemus, apparuissemus, valefecissemus). A different pattern appears in positis genibus in littore: a noun and participle in the ablative with no preposition, setting the circumstances. Allen and Greenough treats both patterns under clause and ablative syntax.' },
    ],
    steps: [
      {
        title: 'Hear the cum clauses',
        body: 'Each cum clause sets the time or circumstance of the main verb. Read the clause first, then the main verb.',
        lines: [
          { form: 'Cum autem factum esset', sound: 'koom OW-tehm FAHK-toom EHS-seht', gloss: 'when it had come about (autem: moreover)', note: 'factum esset is subjunctive after cum.' },
          { form: 'cum invenissemus navem', sound: 'koom een-veh-nees-SEH-moos NAH-vehm', gloss: 'when we had found a ship' },
          { form: 'cum apparuissemus autem Cypro', sound: 'koom ahp-pah-roo-ees-SEH-moos OW-tehm KEE-proh', gloss: 'when we had come in sight of Cyprus (autem: however)' },
        ],
      },
      {
        title: 'Hear the ablative phrase',
        body: 'A noun and participle in the ablative can stand alone as a circumstance. There is no preposition.',
        lines: [
          { form: 'positis genibus in littore', sound: 'POH-see-tees GEH-nee-boos een LEET-toh-reh', gloss: 'with knees placed on the shore, that is, kneeling on the beach' },
          { form: 'recto cursu', sound: 'REHK-toh KOOR-soo', gloss: 'by a straight course' },
          { form: 'navem transfretantem in Phœnicen', sound: 'NAH-vehm trahns-freh-TAHN-tehm een FOH-nee-chem', gloss: 'a ship crossing over to Phoenicia', note: 'Phœnicen is spelled with œ, sounded eh.' },
        ],
      },
      {
        title: 'The reason for the stop',
        body: 'The particle enim links the statement to what precedes it, giving the reason for the landing at Tyre.',
        lines: [
          { form: 'ibi enim navis expositura erat onus', sound: 'EE-bee EH-neem NAH-wees ek-spo-see-TOO-rah EH-raht OH-noos', gloss: 'for there the ship was about to unload its cargo', note: 'enim gives the reason' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is esset in cum autem factum esset?', answer: 'It is the subjunctive of sum, required after cum in this clause.' },
      { prompt: 'What case are positis and genibus, and is there a preposition?', answer: 'Both are ablative, and the phrase stands without a preposition.' },
    ],
  },
  {
    slug: 'acts-21-7',
    title: 'A negative clause of urging',
    aim: 'Recognise ne with the imperfect subjunctive after verbs of speaking and urging.',
    practices: ['Read each ne clause and name the verb it depends on.', 'Say the clause aloud and note what Paul is urged not to do.'],
    passage: { reference: 'Acts 21:7–14', href: '/word/read?book=Acts&chapter=21&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ne with the imperfect subjunctive', body: 'A negative clause of urging uses ne with a verb in the subjunctive. In 21:12 the brethren urge Paul ne ascenderet Jerosolymam, \'that he should not go up to Jerusalem\': the subjunctive gives what they urged, not what happened. The positive counterpart would use ut with the same imperfect subjunctive. Bennett sets out ne with the subjunctive among clause types.' },
    ],
    steps: [
      {
        title: 'Hear the clauses',
        body: 'The first line is a negative clause of urging with ne; the other two carry the narrative with autem and enim.',
        lines: [
          { form: 'ne ascenderet Jerosolymam', sound: 'neh ahs-KEHN-deh-reht yeh-roh-soh-LEE-mahm', gloss: 'that he should not go up to Jerusalem', note: 'ne introduces a negative wish or command clause.' },
          { form: 'Alia autem die profecti', sound: 'AH-lee-ah OW-tehm DEE-eh proh-FEHK-tee', gloss: 'but on another day, having set out (autem: but)' },
          { form: 'Ego enim non solum alligari', sound: 'EH-goh EH-neem nohn SOH-loom ahl-lee-GAH-ree', gloss: 'for I am ready not only to be bound (enim: for)' },
        ],
      },
      {
        title: 'Hear reported speech',
        body: 'After verbs of saying, the words spoken may be given as a clause with a finite verb.',
        lines: [
          { form: 'Hæc dicit Spiritus Sanctus', sound: 'ehk DEE-cheet SPEE-ree-toos SAHNK-toos', gloss: 'the Holy Spirit says this' },
          { form: 'sic alligabunt in Jerusalem Judæi', sound: 'seek ahl-lee-GAH-boon een yeh-roo-SAH-lehm yoo-DEH-ee', gloss: 'so the Jews will bind him in Jerusalem' },
          { form: 'et tradent in manus gentium', sound: 'eht TRAH-dehnt een MAH-noos GEHN-tsee-oom', gloss: 'and they will hand him over into the hands of the nations' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is ascenderet in ne ascenderet Jerosolymam?', answer: 'It is imperfect subjunctive, the mood required after ne in a clause of urging.' },
      { prompt: 'What tense is alligabunt in the Spirit\'s words?', answer: 'It is future, a plain prediction.' },
    ],
  },
  {
    slug: 'acts-21-15',
    title: 'Participles in apposition and ablative of means',
    aim: 'Read present participles agreeing with a noun and phrases of means without a preposition.',
    practices: ['Link each participle to the noun it agrees with.', 'Say the ablative phrases without adding a preposition.'],
    passage: { reference: 'Acts 21:15–25', href: '/word/read?book=Acts&chapter=21&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Agreeing participles', body: 'A participle takes the case, number, and gender of the noun it describes. In adducentes secum the participle agrees with the subject we; in votum habentes super se it agrees with viri quatuor; in custodiens legem it agrees with the understood you. The ablative without a preposition can name the means, as in sanguine, suffocato, fornicatione. Lewis and Short is useful for the sense of individual words here.' },
    ],
    steps: [
      {
        title: 'Hear the participles',
        body: 'Find the noun first, then check the participle\'s ending against it.',
        lines: [
          { form: 'adducentes secum', sound: 'ahd-doo-KEHN-tees SEH-koom', gloss: 'bringing with them' },
          { form: 'votum habentes super se', sound: 'VOH-toom hah-BEHN-tees SOO-pehr seh', gloss: 'having a vow upon themselves' },
          { form: 'ambulas et ipse custodiens legem', sound: 'AHM-boo-lahs eht EEP-seh koos-TOH-dee-ehns LEH-gem', gloss: 'you yourself also walk keeping the law' },
        ],
      },
      {
        title: 'Hear phrases of means',
        body: 'These ablatives name what one keeps away from; no preposition is used.',
        lines: [
          { form: 'abstineant se ab idolis immolato', sound: 'ahb-STEE-neh-ahnt seh ahb EE-doh-lees eem-moh-LAH-toh', gloss: 'they should keep themselves from what is sacrificed to idols' },
          { form: 'et sanguine, et suffocato', sound: 'eht SAHN-gwee-neh eht soof-foh-KAH-toh', gloss: 'and from blood, and from what is strangled' },
          { form: 'et fornicatione', sound: 'eht fohr-nee-kah-tsee-OH-neh', gloss: 'and from fornication', note: 'ti before a vowel is ts here, unstressed.' },
        ],
      },
      {
        title: 'The narrative connectives',
        body: 'Clementine keeps autem and enim as links between clauses; read them as connectives, not as new information.',
        lines: [
          { form: 'Post dies autem istos', sound: 'POHST DEE-ays OW-tem EES-tohs', gloss: 'after these days', note: 'autem marks the next step' },
          { form: 'audient enim te supervenisse', sound: 'ow-DEE-ent EH-neem teh soo-per-veh-NEES-seh', gloss: 'for they will hear that you have come', note: 'enim gives the reason' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does habentes agree with in votum habentes super se?', answer: 'It agrees with the men who have the vow, the plural noun just before the phrase.' },
      { prompt: 'Is there a preposition before sanguine?', answer: 'No, the ablative stands on its own in this list.' },
    ],
  },
  {
    slug: 'acts-21-26',
    title: 'Passive forms and dum with the subjunctive',
    aim: 'Read passive verbs and a dum clause whose verb is subjunctive.',
    practices: ['Name the tense and voice of each passive verb.', 'Read the dum clause and its main clause together.'],
    passage: { reference: 'Acts 21:26–32', href: '/word/read?book=Acts&chapter=21&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive endings and dum', body: 'Several verbs here are passive: consummarentur, commotaque est, facta est, clausæ sunt, nuntiatum est, confunditur. The ending -tur or -ntur marks passive in the present, and est or sunt with a participle marks it in the perfect. In dum autem septem dies consummarentur the verb is subjunctive, and the main clause follows. Allen and Greenough covers the passive system and dum clauses.' },
    ],
    steps: [
      {
        title: 'Hear the passive verbs',
        body: 'Check the ending and any form of sum beside the participle.',
        lines: [
          { form: 'Dum autem septem dies consummarentur', sound: 'doom OW-tehm SEHP-tehm DEE-ehs kon-soom-mah-REHN-toor', gloss: 'while the seven days were being completed (autem: now)' },
          { form: 'Commotaque est civitas tota', sound: 'kom-MOH-tah-kweh est CHEE-wee-tahs TOH-tah', gloss: 'and the whole city was stirred up' },
          { form: 'statim clausæ sunt januæ', sound: 'STAH-teem KLOW-seh soont YAH-noo-eh', gloss: 'at once the doors were shut' },
        ],
      },
      {
        title: 'Hear the report and the crowd',
        body: 'Note the perfect passive nuntiatum est and the present passive confunditur.',
        lines: [
          { form: 'nuntiatum est tribuno cohortis', sound: 'noon-tsee-AH-toom est tree-BOO-noh koh-HOR-tees', gloss: 'it was reported to the tribune of the cohort' },
          { form: 'tota confunditur Jerusalem', sound: 'TOH-tah kon-FOON-dee-toor yeh-roo-SAH-lehm', gloss: 'all Jerusalem is thrown into confusion' },
          { form: 'apprehendentes Paulum, trahebant eum extra templum', sound: 'ahp-preh-HEHN-dehn-tees POW-loom trah-HEH-bahnt EH-oom EHK-strah TEHM-ploom', gloss: 'seizing Paul, they were dragging him outside the temple' },
        ],
      },
      {
        title: 'The reason the crowd acted',
        body: 'The particle enim explains the assumption that follows in the narrative.',
        lines: [
          { form: 'Viderant enim Trophimum Ephesium', sound: 'VEE-deh-rahnt EH-neem TROH-fee-moom eh-FEH-zee-oom', gloss: 'for they had seen Trophimus the Ephesian', note: 'enim gives the reason' },
        ],
      },
    ],
    checks: [
      { prompt: 'What voice and tense is consummarentur in the dum clause?', answer: 'It is passive and subjunctive, imperfect in sense.' },
      { prompt: 'What marks clausæ sunt as passive?', answer: 'The participle clausæ with sunt forms a perfect passive.' },
    ],
  },
  {
    slug: 'acts-21-33',
    title: 'The tribune seizes Paul',
    aim: 'Recognize the accusative with infinitive after jussit and the ablative of means with catenis.',
    practices: ['Find the two accusatives after jussit in verse 33.', 'Explain why catenis is ablative.'],
    passage: { reference: 'Acts 21:33–40', href: '/word/read?book=Acts&chapter=21&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Accusative with infinitive after jussit', body: 'After jussit, the person ordered is in the accusative and the action is an infinitive. In jussit eum alligari, eum is the accusative subject of alligari. The same pattern appears in jussit duci eum in castra.' },
    ],
    steps: [
      {
        title: 'The order to bind',
        body: 'The tribune orders Paul to be bound with two chains. The person ordered is eum, and the infinitive is alligari.',
        lines: [
          { form: 'jussit eum alligari catenis duabus', sound: 'YOOS-sit EH-oom ah-lee-GAH-ree kah-TEH-nees doo-AH-boos', gloss: 'he ordered him to be bound with two chains', note: 'catenis is ablative of means; duabus agrees with it.' },
        ],
      },
      {
        title: 'The order to lead',
        body: 'Because of the uproar, the tribune orders Paul to be led into the barracks. Again eum is the accusative subject of the infinitive duci.',
        lines: [
          { form: 'jussit duci eum in castra', sound: 'YOOS-sit DOO-chee EH-oom een KAH-strah', gloss: 'he ordered him to be led into the camp', note: 'duci is the passive infinitive of duco.' },
        ],
      },
      {
        title: 'The crowd\'s shout',
        body: 'The crowd follows, shouting. The conjunction enim gives the reason, and autem marks a development in the narrative.',
        lines: [
          { form: 'Sequebatur enim multitudo populi', sound: 'seh-kweh-BAH-toor EH-neem mool-tee-TOO-doh POH-poo-lee', gloss: 'for the crowd of people was following', note: 'enim is a postpositive conjunction meaning \'for\'.' },
          { form: 'Alii autem aliud clamabant in turba', sound: 'AH-lee-ee OW-tem AH-lee-ood klah-MAH-bahnt een TOOR-bah', gloss: 'but others were shouting something else in the crowd', note: 'autem is a postpositive conjunction meaning \'but\' or \'however\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is eum in jussit eum alligari?', answer: 'It is accusative, the subject of the infinitive alligari.' },
      { prompt: 'What does catenis express in jussit eum alligari catenis duabus?', answer: 'It is ablative of means, \'with chains.\'' },
      { prompt: 'What does enim mean in Sequebatur enim multitudo populi?', answer: 'It means \'for\', giving the reason.' },
    ],
  },
  {
    slug: 'acts-22-1',
    title: 'Paul speaks to the crowd',
    aim: 'Notice the ablative absolute and read an imperfect passive-form verb in a relative clause.',
    practices: ['Identify the ablative absolute in verse 6.', 'Explain the form loqueretur in verse 2.'],
    passage: { reference: 'Acts 22:1–11', href: '/word/read?book=Acts&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative absolute', body: 'An ablative absolute sets the circumstances for the main clause. In eunte me et appropinquante Damasco, the participle eunte and the noun me are ablative, and appropinquante agrees with Damasco. The main clause follows: subito de cælo circumfulsit me lux copiosa.' },
    ],
    steps: [
      {
        title: 'On the way to Damascus',
        body: 'The ablative absolute marks the time and action: while Paul was going and approaching Damascus, a light shone.',
        lines: [
          { form: 'eunte me, et appropinquante Damasco', sound: 'eh-OON-teh meh, et ah-proh-peen-KWAHN-teh dah-MAHS-koh', gloss: 'while I was going and approaching Damascus', note: 'eunte agrees with me; appropinquante agrees with Damasco.' },
        ],
      },
      {
        title: 'The voice speaking',
        body: 'The crowd heard the voice of the one speaking. loquebatur is imperfect indicative, passive in form but active in meaning, in a relative clause after ejus qui.',
        lines: [
          { form: 'ejus qui loquebatur mecum', sound: 'EH-yoos kwee loh-kweh-BAH-toor MEH-koom', gloss: 'of the one who was speaking with me', note: 'loquebatur is imperfect indicative passive in form but active in meaning.' },
        ],
      },
      {
        title: 'The crowd\'s silence',
        body: 'When they heard that he was speaking in Hebrew, they became even more silent. The conjunction autem marks a contrast or development.',
        lines: [
          { form: 'Cum audissent autem', sound: 'koom ow-DEES-sent OW-tem', gloss: 'but when they had heard', note: 'autem is a postpositive conjunction meaning \'but\' or \'however\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What construction is eunte me et appropinquante Damasco?', answer: 'It is an ablative absolute.' },
      { prompt: 'What tense and mood is loquebatur?', answer: 'It is imperfect indicative, passive in form but active in meaning.' },
      { prompt: 'What does autem mean in Cum audissent autem?', answer: 'It means \'but\' or \'however\'.' },
    ],
  },
  {
    slug: 'acts-22-12',
    title: 'Passive imperative baptizare',
    aim: 'Recognize the passive imperative form baptizare and contrast it with the active imperative ablue.',
    practices: ['Identify the form baptizare and its gloss.', 'Distinguish passive baptizare from active ablue.'],
    passage: { reference: 'Acts 22:12–21', href: '/word/read?book=Acts&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive imperative', body: 'The form baptizare here is a passive imperative: \'get baptized.\' It is paired with the active imperative ablue, \'wash away.\' The passive tells the person to receive the action, not to perform it.' },
    ],
    steps: [
      {
        title: 'The passive imperative',
        body: 'In Acts 22:16, baptizare is a passive imperative. It directs the hearer to undergo baptism.',
        lines: [
          { form: 'baptizare', sound: 'bahp-tee-DZAH-reh', gloss: 'get baptized' },
        ],
      },
      {
        title: 'Active beside passive',
        body: 'The same verse has the active imperative ablue, \'wash away.\' The passive baptizare and the active ablue stand side by side.',
        lines: [
          { form: 'ablue', sound: 'AHB-loo-eh', gloss: 'wash away' },
        ],
      },
      {
        title: 'Autem in the narrative',
        body: 'The word autem, \'but\' or \'now,\' appears in Acts 22:12 to mark a new development in the story.',
        lines: [
          { form: 'Ananias autem quidam vir secundum legem', sound: 'ah-nah-NEE-ahs OW-tehm KWEE-dahm veer seh-KOON-doos LEH-gehm', gloss: 'but a certain man Ananias according to the law' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the form baptizare mean in Acts 22:16?', answer: 'It is a passive imperative meaning \'get baptized.\'' },
      { prompt: 'Which form in Acts 22:16 is an active imperative?', answer: 'ablue, meaning \'wash away.\'' },
    ],
  },
  {
    slug: 'acts-22-22',
    title: 'The Roman citizenship',
    aim: 'Notice the passive periphrastic and the use of the ablative with summa.',
    practices: ['Find the passive periphrastic in verse 26.', 'Explain multa summa in verse 28.'],
    passage: { reference: 'Acts 22:22–30', href: '/word/read?book=Acts&chapter=22&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Passive periphrastic', body: 'The passive periphrastic is a future passive participle with a form of sum. In Quid acturus es? acturus is the future participle of ago, and es is the verb: \'What are you about to do?\'' },
    ],
    steps: [
      {
        title: 'What are you about to do?',
        body: 'The centurion asks the tribune what he is going to do. The participle acturus with es forms the passive periphrastic.',
        lines: [
          { form: 'Quid acturus es?', sound: 'kweed ahk-TOO-roos es', gloss: 'What are you about to do?', note: 'acturus is the future active participle of ago.' },
        ],
      },
      {
        title: 'At great cost',
        body: 'The tribune says he obtained citizenship with a large sum. multa summa is ablative of means or price.',
        lines: [
          { form: 'Ego multa summa civilitatem hanc consecutus sum', sound: 'EH-goh MOOL-tah SOOM-mah chee-vee-lee-TAH-tem hahnk kohn-seh-KOO-toos soom', gloss: 'I obtained this citizenship with a large sum', note: 'consecutus sum is a perfect passive form with active meaning.' },
        ],
      },
      {
        title: 'The crowd\'s demand',
        body: 'The crowd shouts for Paul to be removed. The conjunction enim gives the reason, and autem marks a development in the narrative.',
        lines: [
          { form: 'non enim fas est eum vivere', sound: 'nohn EH-neem fahs est EH-oom VEE-veh-reh', gloss: 'for it is not right for him to live', note: 'enim is a postpositive conjunction meaning \'for\'.' },
          { form: 'Audiebant autem eum usque ad hoc verbum', sound: 'ow-dee-EH-bahnt OW-tem ehoom OOS-kweh ahd hohk VEHR-boom', gloss: 'but they were listening to him up to this word', note: 'autem is a postpositive conjunction meaning \'but\' or \'however\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What construction is acturus es in verse 26?', answer: 'It is a passive periphrastic, expressing what is about to be done.' },
      { prompt: 'What case is multa summa in verse 28?', answer: 'It is ablative, expressing means or price.' },
      { prompt: 'What does enim mean in non enim fas est eum vivere?', answer: 'It means \'for\', giving the reason.' },
    ],
  },
  {
    slug: 'acts-23-1',
    title: 'Saying what Paul did and what was commanded',
    aim: 'Read a report of past action and a command in reported speech.',
    practices: ['Notice how the participle and the finite verb work together in a sentence.', 'Find the infinitive that depends on a verb of commanding.'],
    passage: { reference: 'Acts 23:1–11', href: '/word/read?book=Acts&chapter=23&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Participles carrying the action forward', body: 'Latin narrative often opens a sentence with a participle and lets the finite verb carry the main statement. In conversatus sum the participle and the auxiliary together make one past statement. The participle agrees with its subject, so the ending tells you who acted.' },
    ],
    steps: [
      {
        title: 'A participle with sum',
        body: 'The form conversatus sum joins a participle to the verb sum. Together they report something done in the past.',
        lines: [
          { form: 'conversatus sum', sound: 'kon-ver-SAH-toos soom', gloss: 'I have lived, I lived' },
          { form: 'ego omni conscientia bona', sound: 'EH-goh OHM-nee kon-shee-EHN-tsee-ah BOH-nah', gloss: 'I, with every good conscience' },
        ],
      },
      {
        title: 'An infinitive after a verb of ordering',
        body: 'After præcepit the action ordered is put in the infinitive, while the person ordered stands in the dative.',
        lines: [
          { form: 'præcepit astantibus sibi', sound: 'PREH-cheh-peet ah-STAHN-tee-boos SEE-bee', gloss: 'he ordered those standing by him' },
          { form: 'percutere os ejus', sound: 'per-KOO-teh-reh os EH-yoos', gloss: 'to strike his mouth' },
        ],
      },
      {
        title: 'The connectives autem and enim',
        body: 'Autem marks a turn or contrast, and enim gives a reason. Both are common in narrative and should be glossed, not skipped.',
        lines: [
          { form: 'Intendens autem in concilium Paulus', sound: 'een-TEHN-dehns OW-tehm een kon-CHEE-lee-oom POW-loos', gloss: 'But Paul, looking intently at the council' },
          { form: 'Scriptum est enim', sound: 'SKREEP-toom est EH-neem', gloss: 'For it is written' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending of conversatus tell you?', answer: 'It is masculine singular, agreeing with Paul, the subject who lived that way.' },
      { prompt: 'What form follows præcepit for the action ordered?', answer: 'The infinitive percutere, while astantibus sibi names those ordered in the dative.' },
      { prompt: 'What does autem do in Intendens autem in concilium Paulus?', answer: 'It marks a slight contrast or transition, glossed as \'but\' or \'now\'.' },
    ],
  },
  {
    slug: 'acts-23-12',
    title: 'A vow and a warning',
    aim: 'Read a purpose clause and a reported promise.',
    practices: ['Look for the conjunction that introduces a purpose.', 'See how a future participle states what someone intends.'],
    passage: { reference: 'Acts 23:12–22', href: '/word/read?book=Acts&chapter=23&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Purpose with ut', body: 'A purpose clause uses ut with a verb in the subjunctive. The subjunctive verb shows what the main actors wanted to happen, not what did happen.' },
    ],
    steps: [
      {
        title: 'ut with the subjunctive',
        body: 'Here ut introduces what the tribune was asked to do. The verb producat is subjunctive.',
        lines: [
          { form: 'ut producat illum ad vos', sound: 'oot PROH-doo-kaht EEL-loom ahd wohs', gloss: 'that he bring him out to you' },
          { form: 'tamquam aliquid certius cognituri', sound: 'TAHM-kwahm AH-lee-kweed KEHR-tsee-oos koh-nyee-TOO-ree', gloss: 'as if about to learn something more certain' },
        ],
      },
      {
        title: 'A future participle of intention',
        body: 'The participle cognituri states what the speakers meant to do next. Its ending agrees with the ones intending.',
        lines: [
          { form: 'cognituri de eo', sound: 'koh-nyee-TOO-ree deh EH-oh', gloss: 'about to learn about him' },
          { form: 'parati sumus interficere illum', sound: 'pah-RAH-tee SOO-moos een-tehr-FEE-cheh-reh EEL-loom', gloss: 'we are ready to kill him' },
        ],
      },
      {
        title: 'The connectives autem and enim',
        body: 'Autem marks a turn or contrast, and enim gives a reason. Both are common in narrative and should be glossed, not skipped.',
        lines: [
          { form: 'Facta autem die', sound: 'FAHK-tah OW-tehm DEE-eh', gloss: 'But when day came' },
          { form: 'insidiantur enim ei', sound: 'TEE-moo-eet EH-neem neh FOR-teh rah-PEH-rent ehoom yoo-DEH-ee', gloss: 'for they are lying in wait for him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is producat, and why?', answer: 'Subjunctive, because it stands in a purpose clause with ut.' },
      { prompt: 'What does the participle cognituri add to the sentence?', answer: 'It shows the intended future action, that they were about to learn more.' },
      { prompt: 'What does enim do in insidiantur enim ei?', answer: 'It gives the reason for the warning, glossed as \'for\'.' },
    ],
  },
  {
    slug: 'acts-23-23',
    title: 'Orders for the journey and a letter',
    aim: 'Read a command with an imperative and a purpose clause of escort.',
    practices: ['Find the imperative forms in the tribune\'s orders.', 'See how ut states the purpose of the soldiers.'],
    passage: { reference: 'Acts 23:23–35', href: '/word/read?book=Acts&chapter=23&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperative and purpose together', body: 'A commander gives a direct order with the imperative, then states the goal with ut and a subjunctive verb. The imperative drives the action; the ut clause explains why.' },
    ],
    steps: [
      {
        title: 'Direct orders',
        body: 'Parate and præparate are plural imperatives addressed to the centurions.',
        lines: [
          { form: 'Parate milites ducentos', sound: 'pah-RAH-teh MEE-lee-tehs doo-KEHN-tohs', gloss: 'prepare two hundred soldiers' },
          { form: 'jumenta præparate', sound: 'yoo-MEHN-tah preh-pah-RAH-teh', gloss: 'prepare the pack animals' },
        ],
      },
      {
        title: 'Purpose of the escort',
        body: 'The ut clause with perducerent states what the soldiers were for.',
        lines: [
          { form: 'ut imponentes Paulum', sound: 'oot eem-poh-NEHN-tehs POW-loom', gloss: 'so that, putting Paul on' },
          { form: 'salvum perducerent ad Felicem præsidem', sound: 'SAHL-woom per-DOO-keh-rent ahd feh-LEE-chem PREH-see-dem', gloss: 'they might bring him safe to Felix the governor' },
        ],
      },
      {
        title: 'The connectives autem and enim',
        body: 'Autem marks a turn or contrast, and enim gives a reason. Both are common in narrative and should be glossed, not skipped.',
        lines: [
          { form: 'Cum legisset autem', sound: 'koom leh-JEES-set OW-tehm', gloss: 'But when he had read' },
          { form: 'Timuit enim ne forte raperent eum Judæi', sound: 'TEE-moo-eet EH-neem neh FOR-teh rah-PEH-rent ehoom yoo-DEH-ee', gloss: 'For he feared that the Jews might seize him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is Parate, and to whom is it addressed?', answer: 'A plural imperative, addressed to the two centurions.' },
      { prompt: 'What does the ut clause with perducerent express?', answer: 'The purpose of preparing the soldiers and animals, namely to bring Paul safely.' },
      { prompt: 'What does autem do in Cum legisset autem?', answer: 'It marks a slight contrast or transition, glossed as \'but\' or \'now\'.' },
    ],
  },
  {
    slug: 'acts-24-1',
    title: 'The ablative absolute citato Paulo',
    aim: 'Read an ablative absolute that sets the scene for Tertullus\'s accusation.',
    practices: ['Find the ut clause that states the request.', 'Notice the ablative absolute that sets the scene.'],
    passage: { reference: 'Acts 24:1–9', href: '/word/read?book=Acts&chapter=24&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative absolute setting the scene', body: 'A noun and a participle in the ablative, grammatically separate from the main clause, set the time or circumstance. Here citato Paulo tells when Tertullus began to accuse.' },
    ],
    steps: [
      {
        title: 'Scene set in the ablative',
        body: 'The noun and participle agree in the ablative and stand apart from the main verb cœpit.',
        lines: [
          { form: 'citato Paulo', sound: 'chee-TAH-toh POW-loh', gloss: 'Paul having been summoned' },
          { form: 'cœpit accusare Tertullus', sound: 'CHEH-peet ah-koo-SAH-reh tehr-TOOL-loos', gloss: 'Tertullus began to accuse' },
        ],
      },
      {
        title: 'A request with ut',
        body: 'The speaker asks politely, putting the request in a subjunctive clause with ut.',
        lines: [
          { form: 'oro, breviter audias nos', sound: 'OH-roh BREH-wee-tehr OW-dee-ahs nohs', gloss: 'I beg that you hear us briefly' },
          { form: 'pro tua clementia', sound: 'proh TOO-ah kleh-MEHN-tsee-ah', gloss: 'in keeping with your mercy' },
        ],
      },
      {
        title: 'The connective autem',
        body: 'Autem marks a turn or contrast. It is common in narrative and should be glossed, not skipped.',
        lines: [
          { form: 'Post quinque autem dies', sound: 'pohst KEEN-kweh OW-tehm DEE-ehs', gloss: 'But after five days' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are citato and Paulo, and what do they do?', answer: 'Both are ablative, forming an ablative absolute that tells when Tertullus began.' },
      { prompt: 'What mood is audias, and what introduces it?', answer: 'Subjunctive, introduced by ut within the polite request after oro.' },
      { prompt: 'What does autem do in Post quinque autem dies?', answer: 'It marks a slight contrast or transition, glossed as \'but\' or \'now\'.' },
    ],
  },
  {
    slug: 'acts-24-10',
    title: 'Saying what one does and does not do',
    aim: 'Read Paul\'s defence and notice how a plain present verb states habitual conduct.',
    practices: ['Name the subject of deservio and its object.', 'Find the verb that governs the infinitive cognoscere.'],
    passage: { reference: 'Acts 24:10–21', href: '/word/read?book=Acts&chapter=24&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Present verbs in a defence', body: 'Paul\'s speech runs on present-tense verbs: confiteor, deservio, studeo. These state what he does as a settled practice, not a single act. The dative Patri et Deo meo marks the one served. Allen and Greenough treats the present as the tense of customary action.' },
    ],
    steps: [
      {
        title: 'Confession and service',
        body: 'Two present verbs open the defence. Confiteor is first person; deservio names the one served with a dative.',
        lines: [
          { form: 'Confiteor autem hoc tibi', sound: 'kon-FEE-teh-or OW-tem hohk TEE-bee', gloss: 'But I confess this to you', note: 'autem marks a turn: but, moreover.' },
          { form: 'sic deservio Patri et Deo meo', sound: 'seek deh-SEHR-wee-oh PAH-tree et DEH-oh MEH-oh', gloss: 'so I serve the Father and my God', note: 'deservio takes a dative of the one served.' },
        ],
      },
      {
        title: 'Aim and hope',
        body: 'Studeo and habens spem state purpose and possession in the present.',
        lines: [
          { form: 'In hoc et ipse studeo', sound: 'een hohk et EEP-seh STOO-deh-oh', gloss: 'In this I also take pains' },
          { form: 'spem habens in Deum', sound: 'spem HAH-bens een DEH-oom', gloss: 'having hope in God', note: 'habens is a participle agreeing with the speaker.' },
        ],
      },
      {
        title: 'A reason given',
        body: 'Enim introduces the ground for what was just said.',
        lines: [
          { form: 'Potes enim cognoscere', sound: 'PO-tehs EH-neem koh-nyoh-SKEH-reh', gloss: 'For you can know', note: 'enim is glossed for, giving the reason.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is Patri in the phrase deservio Patri?', answer: 'Dative, marking the one served.' },
      { prompt: 'What does enim add in Potes enim cognoscere?', answer: 'It gives the reason, glossed for.' },
    ],
  },
  {
    slug: 'acts-24-22',
    title: 'Future indicative in a postponed hearing',
    aim: 'Recognise a future indicative verb in Felix\'s decision and the cum clause that sets its time.',
    practices: ['Identify the tense of descenderit and audiam.', 'Note what facturus agrees with.'],
    passage: { reference: 'Acts 24:22–27', href: '/word/read?book=Acts&chapter=24&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future indicative with a cum clause', body: 'Felix postpones the case with a future indicative: cum tribunus Lysias descenderit, audiam vos, \'when the tribune Lysias comes down, I will hear you\'. The cum clause has a perfect subjunctive descenderit; the main verb audiam is future indicative and names what Felix will do. Bennett sets out the future indicative and cum clauses in brief.' },
    ],
    steps: [
      {
        title: 'Waiting for the tribune',
        body: 'The clause cum tribunus Lysias descenderit names a future event; audiam is the main future verb.',
        lines: [
          { form: 'Cum tribunus Lysias descenderit', sound: 'koom tree-BOO-noos LEE-see-ahs deh-SKEN-deh-reet', gloss: 'When the tribune Lysias has come down', note: 'descenderit here looks to a future arrival.' },
          { form: 'audiam vos', sound: 'ow-DEE-ahm wohs', gloss: 'I will hear you', note: 'Future, first person.' },
        ],
      },
      {
        title: 'The visit that follows',
        body: 'A later visit is introduced with post aliquot autem dies; veniens is a present participle agreeing with Felix.',
        lines: [
          { form: 'Post aliquot autem dies', sound: 'pohst AHL-kwot OW-tem DEE-ehs', gloss: 'But after some days', note: 'autem marks a turn: but.' },
          { form: 'veniens Felix cum Drusilla uxore sua', sound: 'WEH-nee-ehns FEH-leeks koom droo-SEEL-lah ook-SOH-reh SOO-ah', gloss: 'Felix coming with his wife Drusilla', note: 'Future participle veniens agreeing with Felix.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is audiam in audiam vos?', answer: 'Future, I will hear.' },
      { prompt: 'What does the present participle veniens agree with?', answer: 'With Felix, naming him as he comes.' },
    ],
  },
  {
    slug: 'acts-25-1',
    title: 'Accusative of extent of time',
    aim: 'Use the accusative to express how long an action lasts.',
    practices: ['Identify the accusative phrase dies non amplius quam octo aut decem.', 'Recognize that the accusative answers \'how long?\''],
    passage: { reference: 'Acts 25:1–12', href: '/word/read?book=Acts&chapter=25&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Extent of time', body: 'The phrase dies non amplius quam octo aut decem is in the accusative. With demoratus, it tells how long Festus stayed: \'not more than eight or ten days.\' The accusative marks duration.' },
    ],
    steps: [
      {
        title: 'The time phrase',
        body: 'In Acts 25:6, the accusative phrase dies non amplius quam octo aut decem gives the length of the stay.',
        lines: [
          { form: 'dies non amplius quam octo aut decem', sound: 'DEE-ehs nohn AHM-plee-oos kwahm OHK-toh owt DEH-kehm', gloss: 'not more than eight or ten days' },
        ],
      },
      {
        title: 'With demoratus',
        body: 'The participle demoratus, \'having stayed,\' takes the accusative phrase to show duration.',
        lines: [
          { form: 'Demoratus', sound: 'deh-moh-RAH-toos', gloss: 'having stayed' },
        ],
      },
      {
        title: 'Autem and enim in the passage',
        body: 'The words autem, \'but\' or \'now,\' and enim, \'for,\' appear in Acts 25 to mark contrast and reason.',
        lines: [
          { form: 'Festus autem respondit', sound: 'FEHS-toos OW-tehm reh-SPOHN-deet', gloss: 'but Festus answered' },
          { form: 'Si enim nocui', sound: 'see EH-neem NOH-koo-ee', gloss: 'for if I have harmed' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is the phrase dies non amplius quam octo aut decem in Acts 25:6?', answer: 'It is accusative, expressing extent of time.' },
      { prompt: 'What does demoratus mean in Acts 25:6?', answer: 'It means \'having stayed.\'' },
    ],
  },
  {
    slug: 'acts-25-13',
    title: 'Imperfects in Festus\'s report',
    aim: 'Read the imperfect verbs with which Festus recounts his handling of the case.',
    practices: ['Identify the tense of dicebam and its subject.', 'Note what appellante agrees with.'],
    passage: { reference: 'Acts 25:13–22', href: '/word/read?book=Acts&chapter=25&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperfect in a report', body: 'Festus recounts his handling of the case with imperfect verbs: dicebam, habebant. The imperfect presents the action as ongoing in past time, the background to the decision. Bennett treats the imperfect as describing continued or repeated past action.' },
    ],
    steps: [
      {
        title: 'What Festus kept saying',
        body: 'Dicebam is first person imperfect, reporting words Festus was saying.',
        lines: [
          { form: 'Hæsitans autem ego', sound: 'heh-SEE-tahns OW-tem EH-goh', gloss: 'But I, hesitating', note: 'autem marks a turn: but.' },
          { form: 'dicebam si vellet ire Jerosolymam', sound: 'dee-CHEH-bahm see WEHL-let EE-reh yeh-ROH-soo-lee-mahm', gloss: 'I was saying whether he wished to go to Jerusalem' },
        ],
      },
      {
        title: 'Paul\'s appeal',
        body: 'Appellante agrees with Paul and names the act that decided the matter.',
        lines: [
          { form: 'Paulo autem appellante', sound: 'POW-loh OW-tem ahp-pehl-LAHN-teh', gloss: 'But when Paul appealed', note: 'Present participle in an ablative phrase.' },
          { form: 'jussi servari eum', sound: 'YOOS-see sehr-WAH-ree EH-oom', gloss: 'I ordered him kept' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is dicebam, and what does it show?', answer: 'Imperfect, showing what Festus was saying over time.' },
      { prompt: 'With what does the participle appellante agree?', answer: 'With Paulo, Paul, naming his act of appeal.' },
    ],
  },
  {
    slug: 'acts-25-23',
    title: 'Without reason: sine with the ablative',
    aim: 'See how sine takes an ablative noun to say what is missing, and read enim as the reason being given.',
    practices: ['Say the phrase sine ratione aloud and give its sense.', 'Find the noun that follows sine and name its case.'],
    passage: { reference: 'Acts 25:23–27', href: '/word/read?book=Acts&chapter=25&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'sine with its noun', body: 'The preposition sine means without and takes an ablative noun. In sine ratione the noun ratione is ablative, so the phrase means without reason. Allen and Greenough lists sine among prepositions with the ablative. The same sentence uses enim, which means for, to mark the reason being given.' },
    ],
    steps: [
      {
        title: 'The phrase without reason',
        body: 'Festus closes his report by saying it seems pointless to send a prisoner without stating the charges.',
        lines: [
          { form: 'Sine ratione', sound: 'SEE-neh rah-tsee-OH-neh', gloss: 'without reason', note: 'sine takes an ablative noun; ratione is ablative.' },
          { form: 'enim', sound: 'EH-neem', gloss: 'for', note: 'marks the reason for what is said.' },
          { form: 'mihi videtur', sound: 'MEE-kee vee-DEH-toor', gloss: 'it seems to me' },
        ],
      },
      {
        title: 'The prisoner and the charges',
        body: 'The rest of the clause names what is being sent and what is not being stated.',
        lines: [
          { form: 'mittere vinctum', sound: 'MEET-teh-reh VEENK-toom', gloss: 'to send a prisoner' },
          { form: 'causas ejus non significare', sound: 'KOW-sahs EH-yoos nohn seen-yee-fee-KAH-reh', gloss: 'not to state his charges' },
        ],
      },
      {
        title: 'The day and the assembly',
        body: 'The scene opens with a time phrase and a description of those gathered.',
        lines: [
          { form: 'Altera autem die', sound: 'AHL-teh-rah OW-tehm DEE-eh', gloss: 'on the next day, however', note: 'autem means however.' },
          { form: 'introissent in auditorium', sound: 'een-troh-EES-sehnt een ow-dee-TOH-ree-oom', gloss: 'they had entered the audience hall' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is ratione after sine, and what does the phrase mean?', answer: 'It is ablative, and sine ratione means without reason.' },
      { prompt: 'What does enim signal in this sentence?', answer: 'It gives the reason for Festus\'s remark, glossed as for.' },
      { prompt: 'What does autem mean in the phrase Altera autem die?', answer: 'It means however, marking a slight contrast or transition.' },
    ],
  },
  {
    slug: 'acts-26-1',
    title: 'Future active participle with sim',
    aim: 'Recognize the future active participle defensurus with sim to express intention.',
    practices: ['Identify the form defensurus and its gloss.', 'See how sim with the participle forms a periphrastic expression.'],
    passage: { reference: 'Acts 26:1–11', href: '/word/read?book=Acts&chapter=26&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Future participle with sim', body: 'The future active participle defensurus, \'about to defend,\' combines with sim, \'I am,\' to express what Paul is about to do. The participle carries the future idea; sim supplies the person and mood.' },
    ],
    steps: [
      {
        title: 'The participle',
        body: 'In Acts 26:2, defensurus is a future active participle meaning \'about to defend.\'',
        lines: [
          { form: 'defensurus', sound: 'deh-fehn-SOO-roos', gloss: 'about to defend' },
        ],
      },
      {
        title: 'With sim',
        body: 'The form sim, \'I am,\' together with defensurus makes the expression \'I am about to defend.\'',
        lines: [
          { form: 'sim', sound: 'SEEM', gloss: 'I am' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does defensurus mean in Acts 26:2?', answer: 'It is a future active participle meaning \'about to defend.\'' },
      { prompt: 'What does sim mean in Acts 26:2?', answer: 'It means \'I am.\'' },
    ],
  },
  {
    slug: 'acts-26-12',
    title: 'A question with quid and a present verb',
    aim: 'Read a direct question formed with quid and a present-tense verb.',
    practices: ['Identify the verb in the question and its tense.', 'Say the question aloud with its gloss.'],
    passage: { reference: 'Acts 26:12–18', href: '/word/read?book=Acts&chapter=26&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'quid with a present verb', body: 'The interrogative quid asks what or why. With a present verb it forms a direct question, as in quid me persequeris, why are you persecuting me. The pronoun me is the object of the verb. Lewis and Short treats quid as the neuter of quis used in questions.' },
    ],
    steps: [
      {
        title: 'The question from the voice',
        body: 'A voice speaks in Hebrew and asks Saul why he keeps pursuing.',
        lines: [
          { form: 'quid me persequeris', sound: 'kweed meh pehr-seh-KWEH-rees', gloss: 'why are you persecuting me', note: 'quid asks why; persequeris is present.' },
          { form: 'durum est tibi', sound: 'DOO-room ehst TEE-bee', gloss: 'it is hard for you' },
          { form: 'contra stimulum calcitrare', sound: 'KOHN-trah STEE-moo-loom kahl-kee-TRAH-reh', gloss: 'to kick against the goad' },
        ],
      },
      {
        title: 'The answer given',
        body: 'Saul replies with a question of his own, and the answer names the one speaking.',
        lines: [
          { form: 'Quis es, domine', sound: 'kwees ehs DOH-mee-neh', gloss: 'who are you, lord' },
          { form: 'Ego autem dixi', sound: 'EH-goh OW-tehm DEE-ksee', gloss: 'I however said', note: 'autem means however.' },
          { form: 'ad hoc enim apparui tibi', sound: 'ahd hohk EH-neem ahp-PAH-roo-ee TEE-bee', gloss: 'for this purpose I appeared to you', note: 'enim means for.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quid ask in quid me persequeris, and what tense is persequeris?', answer: 'Quid asks why, and persequeris is present tense.' },
      { prompt: 'What case is me in this question?', answer: 'It is accusative, the object of persequeris.' },
    ],
  },
  {
    slug: 'acts-26-19',
    title: 'Saying what was done with a present participle',
    aim: 'See how a present participle in the ablative names the means by which something happens.',
    practices: ['Find the participle and the noun it agrees with.', 'Give the sense of the ablative phrase.'],
    passage: { reference: 'Acts 26:19–23', href: '/word/read?book=Acts&chapter=26&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'An ablative of means', body: 'In auxilio adjutus Dei the participle adjutus agrees with auxilio, and the phrase names the help by which Paul stands firm. The ablative here expresses means. Allen and Greenough sets out the ablative of means as a bare ablative without a preposition. The adverb autem means however and marks a contrast.' },
    ],
    steps: [
      {
        title: 'Help that keeps him standing',
        body: 'Paul says that with God\'s help he continues to testify to small and great alike.',
        lines: [
          { form: 'Auxilio autem adjutus Dei', sound: 'ow-KSEE-lee-oh OW-tehm ah-DYOO-toos DEH-ee', gloss: 'helped however by the help of God', note: 'auxilio is ablative of means; autem means however.' },
          { form: 'usque in hodiernum diem', sound: 'OOS-kweh een hoh-dee-EHR-noom DEE-ehm', gloss: 'until this very day' },
          { form: 'sto, testificans', sound: 'stoh tehs-tee-FEE-kahns', gloss: 'I stand, testifying' },
        ],
      },
      {
        title: 'Nothing beyond what was spoken',
        body: 'He adds that he says nothing beyond what the prophets and Moses said would come.',
        lines: [
          { form: 'nihil extra dicens', sound: 'NEE-heel EHK-strah DEE-kehns', gloss: 'saying nothing beyond' },
          { form: 'quæ prophetæ locuti sunt futura esse', sound: 'kweh proh-FEH-teh loh-KOO-tee soont foo-TOO-rah EHS-seh', gloss: 'what the prophets said would be' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ablative phrase Auxilio adjutus Dei express?', answer: 'It expresses means, the help by which Paul stands.' },
      { prompt: 'What does autem add to the sentence?', answer: 'It marks a contrast, glossed as however.' },
    ],
  },
  {
    slug: 'acts-26-24',
    title: 'Festus calls Paul mad',
    aim: 'Read the exchange before Agrippa and notice how a direct question is answered with a plain negative.',
    practices: ['Say the question and the answer aloud together.', 'Point to the word that carries the negation.'],
    passage: { reference: 'Acts 26:24–32', href: '/word/read?book=Acts&chapter=26&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A plain no', body: 'Latin answers a question by repeating the verb with a negative word in front. Here the question is Credis, and the reply begins Non insanio, where non stands first and the verb follows. The negative belongs to the verb, not to the whole sentence.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'Festus asks with a single verb and a name in the vocative.',
        lines: [
          { form: 'Credis, rex Agrippa, prophetis?', sound: 'KREH-dees reks ah-GREEP-pah proh-FEH-tees', gloss: 'Do you believe the prophets, King Agrippa?', note: 'The name stands in apposition to rex.' },
        ],
      },
      {
        title: 'The answer',
        body: 'Paul denies with non before the verb, then states what he does say.',
        lines: [
          { form: 'Non insanio', sound: 'nohn een-SAH-nee-oh', gloss: 'I am not mad', note: 'non negates the verb directly.' },
          { form: 'veritatis et sobrietatis verba loquor', sound: 'veh-ree-TAH-tees et soh-bree-eh-TAH-tees VEHR-bah LOH-kwor', gloss: 'I speak words of truth and sobriety' },
        ],
      },
      {
        title: 'The reason given',
        body: 'Paul adds a clause with enim to explain why he speaks as he does, and a clause with autem marks the shift to Agrippa.',
        lines: [
          { form: 'Scit enim de his rex', sound: 'sheet EH-neem deh hees reks', gloss: 'For the king knows about these things', note: 'enim is glossed \'for\'.' },
          { form: 'Agrippa autem ad Paulum', sound: 'ah-GREEP-pah OW-tehm ahd POW-loom', gloss: 'But Agrippa said to Paul', note: 'autem is glossed \'but\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does non do in Non insanio?', answer: 'It negates the verb insanio, giving a plain denial.' },
      { prompt: 'What case is prophetis after Credis?', answer: 'Dative, the person or thing believed.' },
      { prompt: 'What does autem mean in Agrippa autem ad Paulum?', answer: 'It is glossed \'but\' and marks the shift to Agrippa.' },
    ],
  },
  {
    slug: 'acts-27-1',
    title: 'The infinitive after judicatum est',
    aim: 'Follow the opening of the voyage and see how an infinitive states what was decided.',
    practices: ['Read the clause with navigare twice, slowly.', 'Name the verb that the supine depends on.'],
    passage: { reference: 'Acts 27:1–8', href: '/word/read?book=Acts&chapter=27&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The infinitive after judicatum est', body: 'A passive verb of deciding can take an infinitive naming the action decided: judicatum est navigare eum in Italiam, \'it was decided that he should sail to Italy\'. The infinitive navigare is present active, and its subject eum stands in the accusative. Bennett describes the infinitive as the complement of such verbs.' },
    ],
    steps: [
      {
        title: 'The decision',
        body: 'The main clause reports a judgment, and the infinitive states what was decided.',
        lines: [
          { form: 'judicatum est navigare eum in Italiam', sound: 'yoo-dee-KAH-toom est nah-vee-GAH-reh ehoom een ee-TAH-lee-ahm', gloss: 'it was judged that he should sail to Italy', note: 'navigare here states the purpose of the judgment.' },
        ],
      },
      {
        title: 'Setting out',
        body: 'The party boards a ship and begins the voyage.',
        lines: [
          { form: 'ascendentes navem Adrumetinam', sound: 'ah-sken-DEHN-tees NAH-vehm ah-droo-meh-TEE-nahm', gloss: 'boarding the ship of Adramyttium' },
          { form: 'incipientes navigare circa Asiæ loca', sound: 'een-chee-PEE-ehn-tees nah-vee-GAH-reh SEER-kah AH-see-eh LOH-kah', gloss: 'beginning to sail around the regions of Asia' },
        ],
      },
      {
        title: 'The transition',
        body: 'A clause with autem moves the narrative forward.',
        lines: [
          { form: 'Ut autem judicatum est navigare eum in Italiam', sound: 'oot OW-tehm yoo-dee-KAH-toom est nah-vee-GAH-reh ehoom een ee-TAH-lee-ahm', gloss: 'But when it was judged that he should sail to Italy', note: 'autem is glossed \'but\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does navigare express in judicatum est navigare eum in Italiam?', answer: 'The action decided, that he was to sail.' },
      { prompt: 'What case is navem in ascendentes navem?', answer: 'Accusative, the object of the participle.' },
      { prompt: 'What does autem mean in Ut autem judicatum est?', answer: 'It is glossed \'but\' and marks a transition.' },
    ],
  },
  {
    slug: 'acts-27-9',
    title: 'The storm rises',
    aim: 'Read the account of the worsening weather and notice a comparison with quam.',
    practices: ['Read the comparison aloud and mark the two things compared.', 'Find the verb that governs each case.'],
    passage: { reference: 'Acts 27:9–20', href: '/word/read?book=Acts&chapter=27&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Comparison with quam', body: 'When two things are compared, Latin may put quam before the second item and keep both in the same case. In magis credebat quam his the centurion trusts the pilot more than he trusts the words reported from Paul.' },
    ],
    steps: [
      {
        title: 'Who is trusted',
        body: 'The centurion weighs the crew against the prisoner.',
        lines: [
          { form: 'Centurio autem gubernatori et nauclero magis credebat', sound: 'chen-TOO-ree-oh OW-tehm goo-behr-nah-TOH-ree et now-KLEH-roh MAH-gees kreh-DEH-baht', gloss: 'But the centurion trusted the pilot and the shipmaster more', note: 'autem marks the contrast and is glossed \'but\'.' },
          { form: 'quam his quæ a Paulo dicebantur', sound: 'kwahm ees kweh ah POW-loh dee-cheh-BAHN-toor', gloss: 'than those things which were being said by Paul' },
        ],
      },
      {
        title: 'The wind',
        body: 'A sudden wind strikes the ship.',
        lines: [
          { form: 'misit se contra ipsam ventus typhonicus', sound: 'MEE-seet seh KOHN-trah EEP-sahm VEHN-toos tee-foh-NEE-koos', gloss: 'a stormy wind drove itself against it' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quam introduce in quam his?', answer: 'The second item of a comparison, in the same case as the first.' },
      { prompt: 'What case are gubernatori and nauclero?', answer: 'Dative, the persons trusted.' },
    ],
  },
  {
    slug: 'acts-27-21',
    title: 'Paul speaks to the crew',
    aim: 'Read Paul\'s speech in the storm and notice a verb of necessity with an infinitive.',
    practices: ['Say the clause with oportebat and its infinitive.', 'Identify the person who ought to have acted.'],
    passage: { reference: 'Acts 27:21–32', href: '/word/read?book=Acts&chapter=27&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Oportet with an infinitive', body: 'Oportet states what is necessary or right, and the action follows as an infinitive: non tollere a Creta, \'not to sail from Crete\'. The phrase audito me is an ablative absolute, \'when I had been heard\', and me is ablative; it is not the subject of the infinitive. Bennett treats oportet with the infinitive.' },
    ],
    steps: [
      {
        title: 'What should have been done',
        body: 'Paul recalls the advice that was not taken.',
        lines: [
          { form: 'Oportebat quidem, o viri, audito me, non tollere a Creta', sound: 'oh-por-TEH-baht KWEE-dehm oh VEE-ree ow-DEE-toh meh nohn TOHL-leh-reh ah KREH-tah', gloss: 'It was necessary, men, that when I was heard you should not set sail from Crete', note: 'quidem is glossed \'indeed\'.' },
        ],
      },
      {
        title: 'Encouragement',
        body: 'He then urges them to take heart.',
        lines: [
          { form: 'suadeo vobis bono animo esse', sound: 'SWAH-deh-oh VOH-bees BOH-noh AH-nee-moh EHS-seh', gloss: 'I urge you to be of good courage' },
          { form: 'amissio enim nullius animæ erit ex vobis', sound: 'ah-MEES-see-oh EH-neem nool-LEE-oos AH-nee-meh EH-reet eks VOH-bees', gloss: 'for there will be no loss of life among you', note: 'enim is glossed \'for\'.' },
        ],
      },
      {
        title: 'A further promise',
        body: 'Paul adds another assurance with autem.',
        lines: [
          { form: 'In insulam autem quamdam oportet nos devenire', sound: 'een EEN-soo-lahm OW-tehm KWAHM-dahm oh-POR-teht nohs deh-veh-NEE-reh', gloss: 'But we must reach a certain island', note: 'autem is glossed \'but\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form follows oportebat in this speech?', answer: 'An infinitive, tollere, stating what was necessary.' },
      { prompt: 'What does enim mean in amissio enim nullius animæ erit?', answer: 'It is glossed \'for\' and gives the reason.' },
      { prompt: 'What does autem mean in In insulam autem quamdam oportet nos devenire?', answer: 'It is glossed \'but\' and adds a contrasting statement.' },
    ],
  },
  {
    slug: 'acts-27-33',
    title: 'Cum with the pluperfect subjunctive',
    aim: 'Read cum clauses that set the time of the main verb.',
    practices: ['Notice how cum hæc dixisset frames what follows.', 'Say the sound of the cum clause aloud before the main clause.'],
    passage: { reference: 'Acts 27:33–44', href: '/word/read?book=Acts&chapter=27&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Cum and the pluperfect subjunctive', body: 'In narrative, cum with a past tense in the subjunctive marks the time of the main action. The pluperfect subjunctive, as in cum fregisset, names what had already happened. Read the clause first, then the main verb. Allen and Greenough treats this use of cum briefly.' },
    ],
    steps: [
      {
        title: 'Hear the clause',
        body: 'The cum clause comes first and the main verb follows.',
        lines: [
          { form: 'cum hæc dixisset', sound: 'koom hehk deek-SEES-set', gloss: 'when he had said these things', note: 'dixisset is pluperfect subjunctive.' },
          { form: 'cœpit manducare', sound: 'CHEH-peet mahn-doo-KAH-reh', gloss: 'he began to eat' },
        ],
      },
      {
        title: 'Another cum clause',
        body: 'The same shape appears again with fregisset.',
        lines: [
          { form: 'cum fregisset', sound: 'koom freh-JEES-set', gloss: 'when he had broken it', note: 'fregisset is pluperfect subjunctive of frangere.' },
          { form: 'gratias egit Deo', sound: 'GRAH-tsee-ahs EH-jeet DEH-oh', gloss: 'he gave thanks to God' },
        ],
      },
      {
        title: 'A turn with autem',
        body: 'Autem moves the account on to the result of the meal.',
        lines: [
          { form: 'Animæquiores autem facti omnes', sound: 'ah-nee-meh-kwee-OH-rehs OW-tehm FAHK-tee OHM-nehs', gloss: 'but all, having become more cheerful', note: 'autem is glossed but.' },
          { form: 'et ipsi sumpserunt cibum', sound: 'eht EEP-see soomp-SEH-roont CHEE-boom', gloss: 'they themselves also took food' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and mood is dixisset in cum hæc dixisset?', answer: 'It is pluperfect subjunctive, marking what had already happened when he spoke.' },
      { prompt: 'How is autem glossed in Animæquiores autem facti omnes?', answer: 'It is glossed but, marking a turn to the result of the meal.' },
    ],
  },
  {
    slug: 'acts-28-1',
    title: 'Enim and autem in narrative',
    aim: 'Give enim and autem their plain force in a sentence.',
    practices: ['Find enim and autem in each verse and gloss them.', 'Read the clause with the particle in its second position.'],
    passage: { reference: 'Acts 28:1–10', href: '/word/read?book=Acts&chapter=28&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Two common connectives', body: 'Enim gives a reason and is glossed for. Autem marks a turn or contrast and is glossed however or but. Both usually stand second in their clause. Do not skip them; they carry the flow of the narrative.' },
    ],
    steps: [
      {
        title: 'A reason with enim',
        body: 'Enim explains why the barbarians did what they did.',
        lines: [
          { form: 'Accensa enim pyra', sound: 'aht-CHEN-sah EH-neem PEE-rah', gloss: 'for a fire having been kindled', note: 'enim is glossed for.' },
          { form: 'reficiebant nos omnes', sound: 'reh-fee-CHEE-eh-bahnt nohs OHM-nehs', gloss: 'they refreshed us all' },
        ],
      },
      {
        title: 'A turn with autem',
        body: 'Autem moves the account on to a new detail.',
        lines: [
          { form: 'In locis autem illis', sound: 'een LOH-chees OW-tehm EEL-lees', gloss: 'in those places, however', note: 'autem is glossed however.' },
          { form: 'erant prædia principis insulæ', sound: 'EH-rahnt PREH-dee-ah PREEN-chee-pees EEN-soo-leh', gloss: 'there were lands of the chief of the island' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is enim glossed in Accensa enim pyra?', answer: 'It is glossed for, giving the reason for the fire.' },
      { prompt: 'How is autem glossed in In locis autem illis?', answer: 'It is glossed however, marking a turn to a new detail.' },
    ],
  },
  {
    slug: 'acts-28-11',
    title: 'Place names as written',
    aim: 'Read Latin place names with their own sounds.',
    practices: ['Say each place name with its Latin sound.', 'Keep the final -am in Samothraciam long.'],
    passage: { reference: 'Acts 28:11–16', href: '/word/read?book=Acts&chapter=28&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Latin sounds in names', body: 'Place names keep their Latin sound. Syracusam ends in -am, sounded ahm. Rhegium has g before i, sounded j. Do not anglicise a name; read what the Latin shows.' },
    ],
    steps: [
      {
        title: 'A name with ch',
        body: 'The name begins with the soft ch sound.',
        lines: [
          { form: 'Syracusam', sound: 'see-rah-KOO-sahm', gloss: 'Syracuse, accusative', note: 'The final -am is sounded ahm.' },
          { form: 'Rhegium', sound: 'REH-jee-oom', gloss: 'Rhegium' },
        ],
      },
      {
        title: 'A name with a long ending',
        body: 'Keep the final syllable as written.',
        lines: [
          { form: 'Puteolos', sound: 'poo-TEH-oh-lohs', gloss: 'Puteoli, accusative' },
          { form: 'Romam', sound: 'ROH-mahm', gloss: 'Rome, accusative', note: 'The final -am is sounded ahm.' },
        ],
      },
      {
        title: 'A turn with autem',
        body: 'Autem opens the verse and moves the account to the next stage of the voyage.',
        lines: [
          { form: 'Post menses autem tres', sound: 'pohst MEHN-sehs OW-tehm trehs', gloss: 'but after three months', note: 'autem is glossed but.' },
          { form: 'navigavimus in navi Alexandrina', sound: 'nah-vee-GAH-vee-moos een NAH-vee ah-lehk-SAHN-dree-nah', gloss: 'we sailed in an Alexandrian ship' },
        ],
      },
    ],
    checks: [
      { prompt: 'How does Syracusam end in sound?', answer: 'It ends -ahm, keeping the final -am as written.' },
      { prompt: 'How is autem glossed in Post menses autem tres?', answer: 'It is glossed but, marking a turn to the next stage of the voyage.' },
    ],
  },
  {
    slug: 'acts-28-17',
    title: 'Nihil with a participle',
    aim: 'Read nihil with a following participle in a defence speech.',
    practices: ['Find nihil and the participle that follows it.', 'Gloss the phrase as a whole before the main verb.'],
    passage: { reference: 'Acts 28:17–22', href: '/word/read?book=Acts&chapter=28&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Nihil and a participle', body: 'Nihil can stand with a participle to describe what someone did not do. In nihil adversus plebem faciens, the participle faciens carries the sense doing. Read the phrase as a unit before the main verb traditus sum.' },
    ],
    steps: [
      {
        title: 'A phrase with nihil',
        body: 'The participle follows nihil and describes the speaker.',
        lines: [
          { form: 'nihil adversus plebem faciens', sound: 'NEE-heel ahd-WEHR-soos PLEH-behm FAH-chee-ehns', gloss: 'doing nothing against the people', note: 'faciens is a present participle.' },
          { form: 'traditus sum', sound: 'trah-DEE-toos soom', gloss: 'I was handed over' },
        ],
      },
      {
        title: 'A second phrase',
        body: 'The same shape returns with a different participle.',
        lines: [
          { form: 'non quasi gentem meam habens aliquid accusare', sound: 'nohn KWAH-see JEN-tehm MEH-ahm HAH-behns AH-lee-kweed ah-koo-SAH-reh', gloss: 'not as if having anything to accuse my nation of', note: 'habens is a present participle.' },
          { form: 'coactus sum appellare', sound: 'koh-AHK-toos soom ahp-pehl-LAH-reh', gloss: 'I was forced to appeal' },
        ],
      },
      {
        title: 'Autem and enim in the speech',
        body: 'Both connectives stand second in their clause and carry the argument forward.',
        lines: [
          { form: 'Post tertium autem diem', sound: 'pohst TEHR-tee-oom OW-tehm DEE-ehm', gloss: 'but after the third day', note: 'autem is glossed but.' },
          { form: 'Propter spem enim Israël', sound: 'PROHP-tehr spehm EH-neem EES-rah-ehl', gloss: 'for on account of hope, Israel\'s', note: 'enim is glossed for.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does faciens do in nihil adversus plebem faciens?', answer: 'It is a present participle describing the speaker as doing nothing against the people.' },
      { prompt: 'How is enim glossed in Propter spem enim Israël?', answer: 'It is glossed for, giving the reason for his chains.' },
    ],
  },
  {
    slug: 'acts-28-23',
    title: 'Time phrase with usque ad',
    aim: 'Use usque ad with the accusative to mark the end point of a time span.',
    practices: ['Identify the phrase a mane usque ad vesperam.', 'Recognize that usque ad takes the accusative.'],
    passage: { reference: 'Acts 28:23–28', href: '/word/read?book=Acts&chapter=28&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Usque ad with the accusative', body: 'The phrase a mane usque ad vesperam means \'from morning until evening.\' The preposition usque ad takes the accusative vesperam to mark the end point.' },
    ],
    steps: [
      {
        title: 'The time span',
        body: 'In Acts 28:23, a mane usque ad vesperam gives the full span of Paul\'s speaking.',
        lines: [
          { form: 'a mane usque ad vesperam', sound: 'ah MAH-neh OOS-kweh ahd veh-SPEH-rahm', gloss: 'from morning until evening' },
        ],
      },
      {
        title: 'The accusative after ad',
        body: 'The form vesperam is accusative after usque ad, showing the end point.',
        lines: [
          { form: 'vesperam', sound: 'veh-SPEH-rahm', gloss: 'evening' },
        ],
      },
      {
        title: 'Autem and enim in the passage',
        body: 'The words autem, \'but\' or \'now,\' and enim, \'for,\' appear in Acts 28 to mark development and reason.',
        lines: [
          { form: 'Cum constituissent autem illi diem', sound: 'koom kohn-stee-too-EES-sehnt OW-tehm EEL-lee DEE-ehm', gloss: 'but when they had appointed a day' },
          { form: 'Incrassatum est enim cor populi hujus', sound: 'een-krahs-SAH-toom ehst EH-neem kohr POH-poo-lee HOO-yoos', gloss: 'for the heart of this people has grown dull' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the phrase a mane usque ad vesperam mean in Acts 28:23?', answer: 'It means \'from morning until evening.\'' },
      { prompt: 'What case is vesperam in Acts 28:23?', answer: 'It is accusative after usque ad.' },
    ],
  },
  {
    slug: 'acts-28-29',
    title: 'Ablative of manner with sine',
    aim: 'Recognise an ablative of manner introduced by sine and read it as a description of how an action is done.',
    practices: ['Say the phrase sine prohibitione aloud and name the case of prohibitione.', 'Find the two words that together mean \'with all confidence\' and say which is the preposition.'],
    passage: { reference: 'Acts 28:29–31', href: '/word/read?book=Acts&chapter=28&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Manner with sine', body: 'A noun in the ablative can tell how something is done. When the manner is a lack, Latin often puts sine before the ablative: sine prohibitione, \'without hindrance\'. The same pattern appears in cum omni fiducia, where cum marks the manner positively. The ablative noun carries the meaning; the preposition only signals the relation. Bennett describes the ablative of manner in brief compass.' },
    ],
    steps: [
      {
        title: 'The phrase in the last clause',
        body: 'The final words of the sentence describe the manner of the preaching and teaching. Read the preposition first, then the ablative noun it governs.',
        lines: [
          { form: 'sine prohibitione', sound: 'SEE-neh proh-hee-BEE-tsee-oh-neh', gloss: 'without hindrance', note: 'sine takes the ablative; prohibitione is the ablative of prohibition.' },
        ],
      },
      {
        title: 'Manner with cum',
        body: 'Earlier in the same sentence another phrase names the manner positively. Here the preposition is cum, and the ablative noun follows it.',
        lines: [
          { form: 'cum omni fiducia', sound: 'koom OHM-nee fee-DOO-tsee-ah', gloss: 'with all confidence', note: 'cum with the ablative marks manner.' },
          { form: 'prædicans regnum Dei', sound: 'preh-DEE-kahns REH-gnoom DEH-ee', gloss: 'preaching the kingdom of God', note: 'regnum Dei is the object of the participle.' },
        ],
      },
      {
        title: 'The setting of the phrase',
        body: 'The manner phrase closes a sentence about preaching and teaching. Notice the two participles that carry the action, then the manner phrases that qualify it.',
        lines: [
          { form: 'docens quæ sunt de Domino Jesu Christo', sound: 'DOH-tsehnss kweh soont deh DOH-mee-noh YEH-soo KREES-toh', gloss: 'teaching the things that are about the Lord Jesus Christ', note: 'quæ sunt is a short relative clause.' },
          { form: 'Mansit autem biennio toto', sound: 'MAHN-seet OW-tehm bee-EHN-nee-oh TOH-toh', gloss: 'but he remained the whole two years', note: 'autem is a connective, glossed \'but\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is prohibitione, and what word governs it?', answer: 'It is ablative, governed by the preposition sine.' },
      { prompt: 'In cum omni fiducia, what does the preposition cum signal?', answer: 'It signals manner, so the phrase means \'with all confidence\'.' },
      { prompt: 'What does autem mean in Mansit autem biennio toto?', answer: 'It is a connective glossed \'but\', marking a contrast or continuation.' },
    ],
  },
]
