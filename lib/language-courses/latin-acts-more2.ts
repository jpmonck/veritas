import type { CourseLesson } from './types'

export const latinActsMore2Lessons: CourseLesson[] = [
  {
    slug: 'acts-13-1',
    title: 'Prophets and teachers in the church at Antioch',
    aim: 'Recognize the Latin imperfect of the verb sum and see how it describes a continuing state.',
    practices: ['Say the imperfect forms erant and erat aloud.', 'Find the subject of erant in the verse.'],
    passage: { reference: 'Acts 13:1–3', href: '/word/read?book=Acts&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The imperfect of sum', body: 'The form erant means \'they were\' and erat means \'he was\'. Both are imperfect forms of sum, the verb \'to be\'. The imperfect describes a state or a repeated action in past time. Here erant introduces a list of people who were in the church.' },
    ],
    steps: [
      {
        title: 'Hear the imperfect',
        body: 'Read the opening words and notice the verb.',
        lines: [
          { form: 'Erant autem in ecclesia', sound: 'EH-rahnt OW-tehm in eh-KLEH-see-ah', gloss: 'But they were in the church', note: 'autem is a mild connective, \'but\' or \'now\'.' },
        ],
      },
      {
        title: 'A singular imperfect',
        body: 'The same verb appears in the singular later in the verse.',
        lines: [
          { form: 'qui erat Herodis Tetrarchæ collactaneus', sound: 'kwee EH-raht heh-ROH-dees teh-TRAR-kheh kol-lahk-TAH-neh-oos', gloss: 'who was a foster-brother of Herod the tetrarch' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is erant?', answer: 'It is imperfect, describing a past state: \'they were\'.' },
      { prompt: 'Which word is the subject of erant?', answer: 'The subject is implied in the verb and is specified by prophetæ et doctores, \'prophets and teachers\'.' },
    ],
  },
  {
    slug: 'acts-13-4',
    title: 'The proconsul believes',
    aim: 'Notice the ablative absolute and how it sets the time for the main verb.',
    practices: ['Identify the two words of the ablative absolute.', 'Say the main verb that follows it.'],
    passage: { reference: 'Acts 13:4–12', href: '/word/read?book=Acts&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative absolute', body: 'The phrase cum vidisset factum uses a cum clause with the pluperfect subjunctive, \'when he had seen the deed\'. Latin often uses such a clause to set the time for the main action. The main verb credidit, \'he believed\', follows.' },
    ],
    steps: [
      {
        title: 'The cum clause',
        body: 'Read the clause that sets the time.',
        lines: [
          { form: 'cum vidisset factum', sound: 'koom vee-DEES-seht FAHK-toom', gloss: 'when he had seen the deed', note: 'vidisset is pluperfect subjunctive.' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The main clause follows the cum clause.',
        lines: [
          { form: 'credidit admirans super doctrina Domini', sound: 'KREH-dee-deet ahd-mee-RAHNS SOO-pehr dohk-TREE-nah DOH-mee-nee', gloss: 'he believed, marveling at the teaching of the Lord' },
        ],
      },
      {
        title: 'Connectives in the passage',
        body: 'The passage also uses autem and enim. Notice them in context.',
        lines: [
          { form: 'Habebant autem et Joannem in ministerio', sound: 'hah-BEH-bahnt OW-tehm eht yoh-AHN-nehm in mee-nees-TEH-ree-oh', gloss: 'But they also had John in ministry', note: 'autem is a mild connective, \'but\' or \'now\'.' },
          { form: 'sic enim interpretatur nomen ejus', sound: 'seek EH-neem in-tehr-preh-TAH-toor NOH-mehn EH-yoos', gloss: 'for thus his name is interpreted', note: 'enim is a causal particle, \'for\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the cum clause describe?', answer: 'It describes the time when the proconsul believed: after he had seen the deed.' },
      { prompt: 'What is the main verb of the sentence?', answer: 'The main verb is credidit, \'he believed\'.' },
    ],
  },
  {
    slug: 'acts-13-13',
    title: 'Paul speaks in the synagogue',
    aim: 'See how a present participle describes an accompanying action.',
    practices: ['Find the participle that modifies Paul.', 'Say the main verb it accompanies.'],
    passage: { reference: 'Acts 13:13–25', href: '/word/read?book=Acts&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Present participle', body: 'The form surgens is a present participle meaning \'rising\' or \'standing up\'. It agrees with Paulus and describes an action that accompanies the main verb ait, \'he said\'. Latin often uses such a participle where English might use a separate clause.' },
    ],
    steps: [
      {
        title: 'The participle',
        body: 'Read the phrase with the participle.',
        lines: [
          { form: 'Surgens autem Paulus', sound: 'SOOR-jehns OW-tehm POW-loos', gloss: 'But Paul, standing up', note: 'autem is a mild connective, \'but\' or \'now\'.' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The participle is followed by the main verb.',
        lines: [
          { form: 'ait: Viri Israëlitæ', sound: 'AH-eet VEE-ree ees-rah-eh-LEE-teh', gloss: 'said: Men of Israel' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does surgens describe?', answer: 'It describes Paul standing up as he begins to speak.' },
      { prompt: 'Which word is the main verb?', answer: 'The main verb is ait, \'he said\'.' },
    ],
  },
  {
    slug: 'acts-13-26',
    title: 'The word of salvation is sent',
    aim: 'Recognize the perfect passive participle and its use with est.',
    practices: ['Find the participle and the form of sum.', 'Say the phrase in English.'],
    passage: { reference: 'Acts 13:26–37', href: '/word/read?book=Acts&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Perfect passive with est', body: 'The phrase missum est uses the perfect passive participle missum with the present tense of sum, est. Together they form a perfect passive: \'has been sent\' or simply \'was sent\'. The participle agrees with the subject verbum, \'word\'.' },
    ],
    steps: [
      {
        title: 'The participle',
        body: 'Read the phrase with the participle.',
        lines: [
          { form: 'verbum salutis hujus missum est', sound: 'VEHR-boom sah-LOO-tees HOO-yoos MEES-soom ehst', gloss: 'the word of this salvation has been sent' },
        ],
      },
      {
        title: 'The recipients',
        body: 'The phrase is addressed to the hearers.',
        lines: [
          { form: 'vobis verbum salutis hujus missum est', sound: 'VOH-bees VEHR-boom sah-LOO-tees HOO-yoos MEES-soom ehst', gloss: 'to you the word of this salvation has been sent' },
        ],
      },
      {
        title: 'Connectives in the passage',
        body: 'The passage also uses autem and enim. Notice them in context.',
        lines: [
          { form: 'Quod autem suscitavit eum a mortuis', sound: 'kwod OW-tehm soo-shee-TAH-veet ehoom ah MOHR-too-ees', gloss: 'But that he raised him from the dead', note: 'autem is a mild connective, \'but\' or \'now\'.' },
          { form: 'David enim in sua generatione', sound: 'DAH-veed EH-neem in SOO-ah geh-neh-rah-TSEE-oh-neh', gloss: 'For David in his generation', note: 'enim is a causal particle, \'for\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does missum est mean?', answer: 'It means \'has been sent\' or \'was sent\', a perfect passive.' },
      { prompt: 'With what noun does missum agree?', answer: 'It agrees with verbum, \'word\', which is neuter singular.' },
    ],
  },
  {
    slug: 'acts-13-38',
    title: 'The passive verb annuntiatur',
    aim: 'Recognize a present passive verb and read its clause.',
    practices: ['Find the verb annuntiatur and say whether the subject acts or is acted upon.', 'Match the form to its gloss in the clause.'],
    passage: { reference: 'Acts 13:38–43', href: '/word/read?book=Acts&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Present passive in -tur', body: 'The ending -tur marks a present passive verb. In annuntiatur the subject receives the action: the forgiveness is announced. The same ending appears in justificatur. Allen and Greenough lists these personal endings.' },
    ],
    steps: [
      {
        title: 'Locate the passive verb',
        body: 'In the clause quia per hunc vobis remissio peccatorum annuntiatur, the verb annuntiatur is present passive.',
        lines: [
          { form: 'annuntiatur', sound: 'an-noon-tee-AH-toor', gloss: 'is announced' },
          { form: 'remissio peccatorum', sound: 'reh-MEES-see-oh pek-kah-TOH-room', gloss: 'forgiveness of sins' },
        ],
      },
      {
        title: 'A second passive',
        body: 'In the next verse justificatur has the same passive ending.',
        lines: [
          { form: 'justificatur', sound: 'yoos-tee-fee-KAH-toor', gloss: 'is justified' },
          { form: 'omnis qui credit', sound: 'OHM-nees kwee KREH-deet', gloss: 'everyone who believes' },
        ],
      },
      {
        title: 'The word autem',
        body: 'The word autem appears in verse 42 and is a common connective.',
        lines: [
          { form: 'Exeuntibus autem illis', sound: 'ek-seh-OON-tee-boos OW-tehm EEL-lees', gloss: 'but as they were going out' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending -tur show on annuntiatur?', answer: 'It shows a present passive verb, so the forgiveness is announced rather than announcing.' },
      { prompt: 'Which word in the clause is the subject of annuntiatur?', answer: 'Remissio, the forgiveness, is the subject.' },
    ],
  },
  {
    slug: 'acts-13-44',
    title: 'The verb convenit and its subject',
    aim: 'Read a verb with a compound subject and its gloss.',
    practices: ['Identify the subject of convenit in the verse.', 'Say what the verb means in this clause.'],
    passage: { reference: 'Acts 13:44–52', href: '/word/read?book=Acts&chapter=13&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A verb with a compound subject', body: 'In pene universa civitas convenit audire verbum Dei, the verb convenit agrees with civitas. The phrase universa civitas is the subject. The infinitive audire gives the purpose.' },
    ],
    steps: [
      {
        title: 'Find the subject and verb',
        body: 'The clause begins with pene universa civitas, then the verb convenit.',
        lines: [
          { form: 'universa civitas', sound: 'oo-nee-VEHR-sah CHEE-vee-tahs', gloss: 'the whole city' },
          { form: 'convenit', sound: 'kohn-VEH-neet', gloss: 'came together' },
        ],
      },
      {
        title: 'Purpose with audire',
        body: 'The infinitive audire states why they came together.',
        lines: [
          { form: 'audire verbum Dei', sound: 'ow-DEE-reh VEHR-boom DEH-ee', gloss: 'to hear the word of God' },
        ],
      },
      {
        title: 'The words autem and enim',
        body: 'Autem and enim appear in this passage as connectives.',
        lines: [
          { form: 'Videntes autem turbas', sound: 'vee-DEHN-tehs OW-tehm TOOR-bahs', gloss: 'but seeing the crowds' },
          { form: 'Sic enim præcepit', sound: 'seek EH-neem preh-CHEH-peet', gloss: 'for so he commanded' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of convenit?', answer: 'Universa civitas, the whole city, is the subject.' },
      { prompt: 'What does audire express in this clause?', answer: 'It expresses purpose: they came together to hear.' },
    ],
  },
  {
    slug: 'acts-14-1',
    title: 'The imperfect loquerentur',
    aim: 'Recognize an imperfect deponent verb and its clause.',
    practices: ['Find loquerentur and say what tense it is.', 'Read the result clause with ita ut.'],
    passage: { reference: 'Acts 14:1–7', href: '/word/read?book=Acts&chapter=14&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperfect deponent in -rentur', body: 'The ending -rentur marks a third-person plural imperfect passive form. loquerentur is deponent: passive in form but active in meaning, \'they were speaking\'. The clause ita ut crederet gives the result. Bennett treats these endings in his syntax.' },
    ],
    steps: [
      {
        title: 'The verb loquerentur',
        body: 'In ut simul introirent in synagogam Judæorum, et loquerentur, the verb loquerentur is imperfect passive in form.',
        lines: [
          { form: 'loquerentur', sound: 'loh-kweh-REHN-toor', gloss: 'they were speaking' },
          { form: 'in synagogam Judæorum', sound: 'een see-nah-GOH-gahm yoo-DEH-oh-room', gloss: 'into the synagogue of the Jews' },
        ],
      },
      {
        title: 'Result with ita ut',
        body: 'The phrase ita ut introduces the result of their speaking.',
        lines: [
          { form: 'ita ut crederet', sound: 'EE-tah oot kreh-DEH-reht', gloss: 'so that there believed' },
          { form: 'copiosa multitudo', sound: 'koh-pee-OH-sah mool-tee-TOO-doh', gloss: 'a large crowd' },
        ],
      },
      {
        title: 'The word autem',
        body: 'Autem appears in this passage as a connective.',
        lines: [
          { form: 'Factum est autem', sound: 'FAHK-toom est OW-tehm', gloss: 'but it happened' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is loquerentur?', answer: 'It is imperfect, formed with the -rentur ending.' },
      { prompt: 'What does ita ut introduce?', answer: 'It introduces a result clause: so that a large crowd believed.' },
    ],
  },
  {
    slug: 'acts-14-8',
    title: 'The imperative surge',
    aim: 'Read a singular imperative and its phrase.',
    practices: ['Find the imperative surge and say whom it addresses.', 'Read the phrase super pedes tuos with it.'],
    passage: { reference: 'Acts 14:8–18', href: '/word/read?book=Acts&chapter=14&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Singular imperative', body: 'The form surge is a singular imperative. It addresses one person, here the man who was listening. The phrase super pedes tuos gives the direction. Allen and Greenough describes the imperative mood.' },
    ],
    steps: [
      {
        title: 'The command',
        body: 'In dixit magna voce: Surge super pedes tuos rectus, the verb surge is the command.',
        lines: [
          { form: 'Surge', sound: 'SOOR-jeh', gloss: 'stand up' },
          { form: 'super pedes tuos', sound: 'SOO-pehr PEH-dehs TOO-ohs', gloss: 'on your feet' },
        ],
      },
      {
        title: 'The result',
        body: 'The next sentence reports what happened after the command.',
        lines: [
          { form: 'exilivit', sound: 'ek-see-LEE-veet', gloss: 'he leaped up' },
          { form: 'ambulabat', sound: 'ahm-boo-LAH-baht', gloss: 'he was walking' },
        ],
      },
      {
        title: 'The word autem',
        body: 'Autem appears in this passage as a connective.',
        lines: [
          { form: 'Turbæ autem', sound: 'TOOR-beh OW-tehm', gloss: 'but the crowds' },
        ],
      },
    ],
    checks: [
      { prompt: 'Whom does surge address?', answer: 'It addresses one person, the man who was listening to Paul.' },
      { prompt: 'What does super pedes tuos mean with surge?', answer: 'It means on your feet, the position the man is told to take.' },
    ],
  },
  {
    slug: 'acts-14-19',
    title: 'Purpose clauses with ut and the imperfect subjunctive',
    aim: 'Read a purpose clause built with ut plus a subjunctive verb.',
    practices: ['Find the ut clause in verse 21 and say what it expresses.', 'Say what tense the verb after ut is in and why.'],
    passage: { reference: 'Acts 14:19–23', href: '/word/read?book=Acts&chapter=14&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ut with the imperfect subjunctive', body: 'In verse 21 the participle exhortantes is followed by ut permanerent, \'urging them to remain\'. The word ut introduces the purpose or content of the urging, and permanerent is imperfect subjunctive. Latin marks purpose this way; Bennett describes ut with the subjunctive as the common purpose construction.' },
    ],
    steps: [
      {
        title: 'The clause in verse 21',
        body: 'Read the phrase as a unit: the urging and its content.',
        lines: [
          { form: 'exhortantesque ut permanerent in fide', sound: 'ek-sor-TAN-tes-kweh oot per-ma-NEH-rent in FEE-deh', gloss: 'and urging them to remain in the faith', note: 'que is attached to exhortantes and means \'and\'.' },
        ],
      },
      {
        title: 'The purpose clause in verse 22',
        body: 'Here ut follows statuerunt-type wording in the surrounding narrative; read the clause as stating what was intended.',
        lines: [
          { form: 'ut permanerent in fide', sound: 'oot per-ma-NEH-rent in FEE-deh', gloss: 'that they should remain in the faith', note: 'permanerent is imperfect subjunctive.' },
        ],
      },
      {
        title: 'Autem in verse 19',
        body: 'The passage opens with autem, which is often left untranslated but here means \'but\' or \'now\'.',
        lines: [
          { form: 'Circumdantibus autem eum discipulis', sound: 'cheer-koom-DAN-tee-boos OW-tem EH-oom di-SHEE-poo-lees', gloss: 'but when the disciples were standing around him', note: 'autem is a postpositive particle meaning \'but\' or \'now\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is permanerent, and what does ut with it express?', answer: 'It is imperfect subjunctive, and ut with it expresses purpose or content.' },
      { prompt: 'What does the enclitic -que on exhortantesque add?', answer: 'It adds \'and\', joining the participle to what precedes.' },
    ],
  },
  {
    slug: 'acts-14-24',
    title: 'The cum clause with the pluperfect subjunctive',
    aim: 'Recognize a cum clause whose verb is pluperfect subjunctive.',
    practices: ['Locate cum in verse 26 and name the verb that follows.', 'Say what the pluperfect subjunctive adds to the clause.'],
    passage: { reference: 'Acts 14:24–28', href: '/word/read?book=Acts&chapter=14&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Cum with the pluperfect subjunctive', body: 'In verse 26 the clause cum autem venissent, et congregassent ecclesiam tells what happened before the main verb retulerunt. The verbs venissent and congregassent are pluperfect subjunctive. Allen and Greenough treats cum with the subjunctive as a common way to mark circumstance or time.' },
    ],
    steps: [
      {
        title: 'The opening clause of verse 26',
        body: 'Read the two verbs together before the main clause.',
        lines: [
          { form: 'Cum autem venissent, et congregassent ecclesiam', sound: 'koom OW-tem ve-NEES-sent et kon-gre-GAS-sent ek-KLEH-shee-am', gloss: 'but when they had come and gathered the church', note: 'autem is \'but\' or \'now\'; venissent and congregassent are pluperfect subjunctive.' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The main clause reports what they did after gathering.',
        lines: [
          { form: 'retulerunt quanta fecisset Deus cum illis', sound: 're-too-LEH-roont KWAN-tah feh-CHEES-set DEH-oos koom EEL-lees', gloss: 'they reported how great things God had done with them', note: 'fecisset is pluperfect subjunctive inside reported content.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and mood are venissent and congregassent?', answer: 'They are pluperfect subjunctive.' },
      { prompt: 'What does the cum clause in verse 26 mark?', answer: 'It marks the time or circumstance before the main verb retulerunt.' },
    ],
  },
  {
    slug: 'acts-15-1',
    title: 'Conditions with nisi and the perfect passive',
    aim: 'Read a negative condition with nisi and a passive verb form.',
    practices: ['Find nisi in verse 1 and say what it negates.', 'Name the form circumcidamini and its ending.'],
    passage: { reference: 'Acts 15:1–5', href: '/word/read?book=Acts&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Nisi with a passive subjunctive', body: 'In verse 1 the speakers say nisi circumcidamini ... non potestis salvari. The word nisi means \'unless\', and circumcidamini is a passive form in the subjunctive. The clause states a condition; the lesson names the form and its gloss, not a doctrinal claim.' },
    ],
    steps: [
      {
        title: 'The condition in verse 1',
        body: 'Read the nisi clause with the main clause that follows.',
        lines: [
          { form: 'nisi circumcidamini secundum morem Moysi, non potestis salvari', sound: 'NEE-see cheer-koom-chee-DAH-mee-nee se-KOON-doom MO-rem MOY-zee non po-TES-tees sal-VAH-ree', gloss: 'unless you are circumcised according to the custom of Moses, you cannot be saved', note: 'circumcidamini is passive subjunctive; potestis is present indicative.' },
        ],
      },
      {
        title: 'The speakers in verse 5',
        body: 'The same demand is restated with oportet and an infinitive.',
        lines: [
          { form: 'oportet circumcidi eos', sound: 'op-POR-tet cheer-koom-CHEE-dee EH-os', gloss: 'it is necessary that they be circumcised', note: 'circumcidi is a passive infinitive after oportet.' },
        ],
      },
      {
        title: 'Autem in verse 4',
        body: 'The narrative uses autem to mark a new step: \'but when they had come\'.',
        lines: [
          { form: 'Cum autem venissent Jerosolymam', sound: 'koom OW-tem ve-NEES-sent yeh-ro-so-LEE-mam', gloss: 'but when they had come to Jerusalem', note: 'autem is \'but\' or \'now\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nisi mean in verse 1?', answer: 'It means \'unless\' and introduces the negative condition.' },
      { prompt: 'What form is circumcidamini?', answer: 'It is a passive subjunctive form.' },
    ],
  },
  {
    slug: 'acts-15-6',
    title: 'Questions with quid and the infinitive after imponere',
    aim: 'Read a reproachful question and an infinitive complement.',
    practices: ['Find quid in verse 10 and say what kind of question it begins.', 'Name the infinitive that follows imponere.'],
    passage: { reference: 'Acts 15:6–11', href: '/word/read?book=Acts&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Quid with a present verb', body: 'In verse 10 Peter asks quid tentatis Deum, \'why do you test God?\'. The word quid here asks \'why\' or \'for what\', and tentatis is present indicative. The infinitive imponere then completes the sense: \'to lay a yoke\'. Lewis and Short lists quid among the interrogative uses of the pronoun.' },
    ],
    steps: [
      {
        title: 'The question in verse 10',
        body: 'Read the question and the infinitive phrase that follows.',
        lines: [
          { form: 'quid tentatis Deum, imponere jugum super cervices discipulorum', sound: 'kweed ten-TAH-tees DEH-oom im-PO-neh-re YOO-goom SOO-per KER-vee-ches di-shee-poo-LO-room', gloss: 'why do you test God by laying a yoke on the necks of the disciples', note: 'imponere is a present infinitive; cervices is the plural of cervix.' },
        ],
      },
      {
        title: 'The relative clause',
        body: 'The yoke is described by a relative clause with potuimus.',
        lines: [
          { form: 'quod neque patres nostri, neque nos portare potuimus', sound: 'kwod NEH-kweh PAH-tres NOS-tree NEH-kweh nos por-TAH-reh po-TSEE-moos', gloss: 'which neither our fathers nor we were able to bear', note: 'potuimus is perfect indicative.' },
        ],
      },
      {
        title: 'Autem in verse 7',
        body: 'The speech begins with cum autem, marking the circumstance.',
        lines: [
          { form: 'Cum autem magna conquisitio fieret', sound: 'koom OW-tem MAH-nyah kon-kwee-SEE-tsee-oh FEE-eh-ret', gloss: 'but when a great inquiry was taking place', note: 'autem is \'but\' or \'now\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quid ask in verse 10?', answer: 'It asks \'why\' or \'for what reason\'.' },
      { prompt: 'What form is imponere?', answer: 'It is a present infinitive.' },
    ],
  },
  {
    slug: 'acts-15-12',
    title: 'Listening and reporting in the assembly',
    aim: 'Recognize the imperfect and perfect forms that report speech and action in the council.',
    practices: ['Read the verse aloud and mark the verb endings.', 'Match each verb to its subject in the clause.'],
    passage: { reference: 'Acts 15:12–21', href: '/word/read?book=Acts&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Tense in reported speech', body: 'Latin often uses a past tense to report what was said or done. The imperfect audiebant describes ongoing listening, while fecisset is a past perfect in a reported clause. Bennett notes that sequence of tenses keeps the subordinate verb in the past after a past main verb.' },
    ],
    steps: [
      {
        title: 'Hear the imperfect',
        body: 'The imperfect audiebant shows continued action: they were listening. The passage also opens with autem, a common connective meaning \'but\' or \'now\'.',
        lines: [
          { form: 'audiebant', sound: 'ow-dee-EH-bahnt', gloss: 'they were listening' },
          { form: 'Tacuit autem', sound: 'TAH-koo-eet OW-tehm', gloss: 'but he fell silent' },
        ],
      },
      {
        title: 'See the past perfect in a report',
        body: 'After narrantes, the verb fecisset reports what God had done. The passage also contains enim in verse 21, meaning \'for\'.',
        lines: [
          { form: 'fecisset', sound: 'feh-CHEES-seht', gloss: 'he had done' },
          { form: 'Moyses enim', sound: 'MOY-sehss EH-neem', gloss: 'for Moses' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is audiebant and what does it mean?', answer: 'It is imperfect and means \'they were listening\'.' },
      { prompt: 'Why is fecisset in the past perfect?', answer: 'It reports a completed action from a past point of view.' },
    ],
  },
  {
    slug: 'acts-15-22',
    title: 'Purpose and result in the letter',
    aim: 'Notice how ut with the subjunctive expresses purpose or result in the council\'s decision.',
    practices: ['Find each ut clause and identify its verb.', 'Say whether the clause shows purpose or result.'],
    passage: { reference: 'Acts 15:22–29', href: '/word/read?book=Acts&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ut with the subjunctive', body: 'The conjunction ut introduces a subordinate clause whose verb is subjunctive. It can express purpose (\'in order that\') or result (\'so that\'). Allen and Greenough treats this as a standard use of the subjunctive in subordinate clauses.' },
    ],
    steps: [
      {
        title: 'Purpose clause',
        body: 'In verse 29, ut abstineatis vos gives the content of the request, a result to be observed.',
        lines: [
          { form: 'ut abstineatis vos', sound: 'ahb-stee-neh-AH-tees wohs', gloss: 'that you keep yourselves' },
        ],
      },
      {
        title: 'Result clause',
        body: 'The passage also contains enim in verse 28, meaning \'for\'.',
        lines: [
          { form: 'Visum est enim', sound: 'VEE-soom ehst EH-neem', gloss: 'for it seemed good' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood follows ut in these clauses?', answer: 'The subjunctive.' },
      { prompt: 'What does ut abstineatis vos express in verse 29?', answer: 'It expresses result or content: \'that you keep yourselves\'.' },
    ],
  },
  {
    slug: 'acts-15-30',
    title: 'Ablative absolute in the narrative',
    aim: 'Recognize the ablative absolute construction in the travel narrative.',
    practices: ['Find pairs of words in the ablative that stand apart from the main clause.', 'Translate the absolute phrase with \'after\' or \'when\'.'],
    passage: { reference: 'Acts 15:30–41', href: '/word/read?book=Acts&chapter=15&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative absolute', body: 'A noun and a participle in the ablative, grammatically separate from the main sentence, form an ablative absolute. It often gives the time or circumstance of the action. Bennett describes it as a concise way to set the scene.' },
    ],
    steps: [
      {
        title: 'With a perfect participle',
        body: 'Facto tempore uses the ablative of factus with tempore: \'when time had passed\'.',
        lines: [
          { form: 'Facto autem ibi aliquanto tempore', sound: 'FAHK-toh OW-tehm EE-bee ah-lee-KWAHN-toh TEHM-poh-reh', gloss: 'but after some time had been spent there' },
        ],
      },
      {
        title: 'With a present participle',
        body: 'In verse 36, Revertentes agrees with the subject and is not absolute, but the phrase shows participial style.',
        lines: [
          { form: 'Revertentes visitemus', sound: 'reh-vehr-TEHN-tehs vee-zee-TEH-moos', gloss: 'let us return and visit' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two elements make up an ablative absolute?', answer: 'A noun and a participle in the ablative case.' },
      { prompt: 'How is Facto tempore best translated?', answer: 'As \'when time had passed\' or \'after time had been spent\'.' },
    ],
  },
  {
    slug: 'acts-16-1',
    title: 'Purpose and result with ut',
    aim: 'See how ut with the subjunctive states purpose in the mission narrative.',
    practices: ['Locate each ut clause and its verb.', 'Decide whether it gives purpose or result.'],
    passage: { reference: 'Acts 16:1–10', href: '/word/read?book=Acts&chapter=16&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ut clauses again', body: 'The same pattern of ut with the subjunctive appears here. In verse 10, certi facti quod vocasset nos Deus uses quod with the subjunctive in a reported reason. Allen and Greenough notes that quod can introduce a clause of fact or reason.' },
    ],
    steps: [
      {
        title: 'Purpose in a vision',
        body: 'The Macedonian says Transiens adjuva nos, a direct request rather than a ut clause. The passage also contains autem, meaning \'but\' or \'now\'.',
        lines: [
          { form: 'Transiens in Macedoniam, adjuva nos', sound: 'TRAHN-see-ehns een mah-cheh-doh-NEE-ahm AHD-yoo-vah nohs', gloss: 'come over to Macedonia and help us' },
          { form: 'Pervenit autem', sound: 'pehr-VEH-neet OW-tehm', gloss: 'but he came' },
        ],
      },
      {
        title: 'Reported reason',
        body: 'Certi facti quod vocasset nos Deus gives the reason for their confidence. The passage also contains enim in verse 3, meaning \'for\'.',
        lines: [
          { form: 'certi facti quod vocasset nos Deus', sound: 'CHEHR-tee FAHK-tee kwod voh-KAHS-seht nohs DEH-oos', gloss: 'convinced that God had called us' },
          { form: 'Sciebant enim', sound: 'shee-EH-bahnt EH-neem', gloss: 'for they knew' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is vocasset?', answer: 'It is subjunctive, in a quod clause of reported reason.' },
      { prompt: 'What does adjuva nos mean?', answer: 'It means \'help us\'.' },
    ],
  },
  {
    slug: 'acts-16-11',
    title: 'Coming to Philippi and a woman named Lydia',
    aim: 'Read the travel and arrival clauses of Acts 16:11–15 and notice how a relative clause describes Lydia.',
    practices: ['Say the opening travel words aloud with correct stress.', 'Point out the relative pronoun that begins the clause about Lydia.'],
    passage: { reference: 'Acts 16:11–15', href: '/word/read?book=Acts&chapter=16&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Relative clauses with quæ and cujus', body: 'A relative pronoun links a clause to a noun already named. In this passage quæ follows mulieribus and civitatis, and cujus opens the clause about Lydia. Read each relative with its antecedent and give it a plain gloss such as who or whose. Bennett treats the relative pronoun in a short clause.' },
    ],
    steps: [
      {
        title: 'The journey',
        body: 'The opening words move the travelers from Troas to Samothrace and Neapolis. Read them as a chain of place names.',
        lines: [
          { form: 'Navigantes autem a Troade', sound: 'nah-vee-GAHN-tehs OW-tehm ah troh-AH-deh', gloss: 'But sailing from Troas', note: 'autem is a mild connective, here but or now.' },
          { form: 'recto cursu venimus Samothraciam', sound: 'REHK-toh KOOR-soo veh-NEE-moos sah-moh-TRAH-chee-ahm', gloss: 'by a straight course we came to Samothrace' },
          { form: 'et sequenti die Neapolim', sound: 'eht seh-KWEHN-tee DEE-eh neh-AH-poh-leem', gloss: 'and on the following day to Neapolis' },
        ],
      },
      {
        title: 'Lydia described',
        body: 'A relative clause adds detail about Lydia. Read quæ with its noun and cujus with the thing possessed.',
        lines: [
          { form: 'quædam mulier nomine Lydia', sound: 'KWEH-dahm MOO-lee-ehr NOH-mee-neh LEE-dee-ah', gloss: 'a certain woman by name Lydia' },
          { form: 'civitatis Thyatirenorum', sound: 'tchee-vee-TAH-tsees tee-ah-tee-reh-NOH-room', gloss: 'of the city of the Thyatirans' },
          { form: 'cujus Dominus aperuit cor', sound: 'KOO-yoos DOH-mee-noos ah-PEH-roo-eet kor', gloss: 'whose heart the Lord opened', note: 'cujus is the relative pronoun in the genitive, whose.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the relative pronoun cujus mean in this passage?', answer: 'It means whose, linking the opened heart to Lydia.' },
      { prompt: 'Which word introduces the clause describing Lydia as a worshiper of God?', answer: 'The form colens begins that description.' },
    ],
  },
  {
    slug: 'acts-16-16',
    title: 'A slave girl and an accusation before the magistrates',
    aim: 'Read the clauses of Acts 16:16–24 and see how a cum clause states the grounds of the accusation.',
    practices: ['Read the accusation aloud, stressing the cum clause.', 'Identify the participle that describes the masters seeing their hope gone.'],
    passage: { reference: 'Acts 16:16–24', href: '/word/read?book=Acts&chapter=16&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Cum with a subjunctive', body: 'In this passage cum introduces clauses that give a circumstance or a stated reason: cum sint Judæi and cum simus Romani. The verb in each is subjunctive. Read the clause as a unit and gloss cum as since or although according to context. Allen and Greenough describes cum clauses briefly.' },
    ],
    steps: [
      {
        title: 'The girl and the cry',
        body: 'The girl is described with a relative clause, and her cry is given in direct speech.',
        lines: [
          { form: 'Factum est autem euntibus nobis ad orationem', sound: 'FAHK-toom eht OW-tehm eh-OON-tee-boos NOH-bees ahd oh-rah-tsee-OH-nehm', gloss: 'But it happened as we were going to prayer', note: 'autem is a mild connective, here but or now.' },
          { form: 'puellam quamdam habentem spiritum pythonem', sound: 'poo-EHL-lahm KWAHM-dahm hah-BEHN-tehm SPEE-ree-toom pee-TOH-nehm', gloss: 'a certain girl having a spirit of divination' },
          { form: 'Isti homines servi Dei excelsi sunt', sound: 'EES-tee HOH-mee-nehs SEHR-vee DEH-ee ehk-SHEHL-see soont', gloss: 'These men are servants of the most high God' },
        ],
      },
      {
        title: 'The accusation',
        body: 'The masters state their charge with a cum clause. Read the clause as the reason they give.',
        lines: [
          { form: 'Hi homines conturbant civitatem nostram', sound: 'hee HOH-mee-nehs kon-TOOR-bahnt tchee-vee-TAH-tehm NOHS-tram', gloss: 'These men disturb our city' },
          { form: 'cum sint Judæi', sound: 'koom seent yoo-DEH-ee', gloss: 'since they are Jews', note: 'cum with the subjunctive sint states a ground.' },
          { form: 'cum simus Romani', sound: 'koom SEE-moos roh-MAH-nee', gloss: 'since we are Romans' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood follows cum in the two clauses of this passage?', answer: 'The subjunctive, as in sint and simus.' },
      { prompt: 'What does the clause cum simus Romani give?', answer: 'It gives the stated ground of the speakers\' objection.' },
    ],
  },
  {
    slug: 'acts-16-25',
    title: 'A question in prison and a reply',
    aim: 'Read Acts 16:25–40 and notice the imperative forms in the speech of Paul and the jailer.',
    practices: ['Read the jailer\'s question and Paul\'s reply aloud.', 'Find the imperative forms in the direct speech.'],
    passage: { reference: 'Acts 16:25–40', href: '/word/read?book=Acts&chapter=16&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperatives in direct speech', body: 'Commands in this passage use the imperative: Crede in Dominum Jesum, Dimitte homines illos, ite in pace. Some are singular and some plural. Read each command with its addressee and give a plain gloss. Bennett lists the imperative forms in a short clause.' },
    ],
    steps: [
      {
        title: 'The jailer\'s question',
        body: 'The jailer asks a question with oportet and a subjunctive verb. Read the question as a whole.',
        lines: [
          { form: 'Media autem nocte Paulus et Silas orantes, laudabant Deum', sound: 'MEH-dee-ah OW-tehm NOHK-teh POW-loos eht SEE-lahs oh-RAHN-tehs low-DAH-bahnt DEH-oom', gloss: 'But at midnight Paul and Silas, praying, were praising God', note: 'autem is a mild connective, here but or now.' },
          { form: 'quid me oportet facere', sound: 'kweed meh oh-POR-teht FAH-cheh-reh', gloss: 'what must I do' },
          { form: 'ut salvus fiam', sound: 'oot SAHL-voos FEE-ahm', gloss: 'so that I may be saved', note: 'ut with the subjunctive states the purpose.' },
        ],
      },
      {
        title: 'Commands given',
        body: 'Paul answers with an imperative, and the magistrates send a command through the jailer.',
        lines: [
          { form: 'universi enim hic sumus', sound: 'oo-nee-VEHR-see EH-neem heek SOO-moos', gloss: 'for we are all here', note: 'enim is a causal particle, for.' },
          { form: 'Crede in Dominum Jesum', sound: 'KREH-deh een DOH-mee-noom YEH-soom', gloss: 'Believe in the Lord Jesus', note: 'Crede is singular imperative.' },
          { form: 'Dimitte homines illos', sound: 'dee-MEET-teh HOH-mee-nehs EEL-lohs', gloss: 'Release those men' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which form is the singular imperative in Paul\'s reply?', answer: 'Crede, meaning believe.' },
      { prompt: 'What does the plural imperative ite tell the addressees to do?', answer: 'It tells them to go.' },
    ],
  },
  {
    slug: 'acts-17-1',
    title: 'Reasoning in the synagogue at Thessalonica',
    aim: 'Read Acts 17:1–9 and notice how purpose and result are expressed with ut and the subjunctive.',
    practices: ['Read the synagogue scene aloud with correct stress.', 'Point out the ut clause and say what it expresses.'],
    passage: { reference: 'Acts 17:1–9', href: '/word/read?book=Acts&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ut with the subjunctive', body: 'In this passage ut introduces a clause of purpose or result, as in quærebant eos producere in populum. Read the ut clause with its main verb and gloss ut as to or so that. Allen and Greenough treats ut clauses in a short clause.' },
    ],
    steps: [
      {
        title: 'Paul in the synagogue',
        body: 'The opening words give the route and the custom Paul follows.',
        lines: [
          { form: 'venerunt Thessalonicam', sound: 'veh-NEH-roont thehs-sah-loh-NEE-kahm', gloss: 'they came to Thessalonica' },
          { form: 'Secundum consuetudinem autem Paulus introivit ad eos', sound: 'seh-KOON-doo-eh-too-DEE-nehm OW-tehm POW-loos een-troh-EE-veet ahd EH-ohs', gloss: 'But Paul, according to his custom, went in to them' },
          { form: 'per sabbata tria disserebat eis de Scripturis', sound: 'pehr SAHB-bah-tah TREE-ah dees-seh-REH-baht EH-ees deh skreep-TOO-rees', gloss: 'for three sabbaths he reasoned with them from the Scriptures' },
        ],
      },
      {
        title: 'The charge before the city rulers',
        body: 'The accusers state their complaint with a relative clause and a participle.',
        lines: [
          { form: 'hi qui urbem concitant', sound: 'hee kwee OOR-behm KON-chee-tahnt', gloss: 'these men who stir up the city' },
          { form: 'contra decreta Cæsaris faciunt', sound: 'KON-trah deh-KREH-tah KEH-sah-rees FAH-chee-oont', gloss: 'they act against the decrees of Caesar' },
          { form: 'regem alium dicentes esse, Jesum', sound: 'REH-gehm AH-lee-oom dee-CHEHN-tehs EHS-seh YEH-soom', gloss: 'saying that another is king, Jesus', note: 'dicentes is a participle introducing indirect statement.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ut clause in this passage express?', answer: 'It expresses purpose or result, glossed as to or so that.' },
      { prompt: 'What does the participle dicentes introduce?', answer: 'It introduces an indirect statement about another king.' },
    ],
  },
  {
    slug: 'acts-17-10',
    title: 'The brothers send Paul and Silas away by night',
    aim: 'Learn to read a purpose clause introduced by ut with a subjunctive verb.',
    practices: ['Find the ut clause in verse 14 and name its verb.', 'Say what the subjunctive signals in that clause.'],
    passage: { reference: 'Acts 17:10–15', href: '/word/read?book=Acts&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Purpose with ut', body: 'A purpose clause tells why something was done. Latin often marks it with ut and a subjunctive verb. In verse 14 the brothers send Paul away, and the ut clause gives the purpose. The subjunctive verb is iret. Read the clause as a unit and let the ut introduce the aim.' },
    ],
    steps: [
      {
        title: 'The sending',
        body: 'Start with the main verb and its objects.',
        lines: [
          { form: 'dimiserunt', sound: 'dee-MEE-seh-roont', gloss: 'they sent away' },
          { form: 'Paulum', sound: 'POW-loom', gloss: 'Paul' },
          { form: 'et Silam', sound: 'et SEE-lahm', gloss: 'and Silas' },
        ],
      },
      {
        title: 'The purpose clause',
        body: 'The ut clause states the purpose of the sending.',
        lines: [
          { form: 'ut iret', sound: 'EE-ret', gloss: 'that he might go', note: 'ut introduces the purpose; iret is subjunctive.' },
          { form: 'usque ad mare', sound: 'OOS-kweh ahd MAH-reh', gloss: 'as far as the sea' },
          { form: 'Silas autem et Timotheus remanserunt ibi', sound: 'SEE-lahs OW-tem et tee-MOH-teh-oos reh-mahn-SEH-roont EE-bee', gloss: 'but Silas and Timothy remained there', note: 'autem is a contrastive particle, here glossed \'but\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What word introduces the purpose clause in verse 14?', answer: 'The word ut introduces the purpose clause.' },
      { prompt: 'What mood is the verb iret?', answer: 'Iret is subjunctive.' },
    ],
  },
  {
    slug: 'acts-17-16',
    title: 'Paul waits in Athens and disputes in the synagogue',
    aim: 'Notice how a present participle describes the subject\'s action.',
    practices: ['Find the participle in verse 16 and say what Paul was doing.', 'Connect the participle to the main verb.'],
    passage: { reference: 'Acts 17:16–21', href: '/word/read?book=Acts&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Present participle in agreement', body: 'A present participle names an action happening alongside the main verb. It agrees with the noun it describes. In verse 16 the participle videns agrees with Paul and tells what he saw while he was waiting. Read the participle with its noun and then with the main clause.' },
    ],
    steps: [
      {
        title: 'The waiting',
        body: 'The main clause sets the scene.',
        lines: [
          { form: 'cum Athenis eos exspectaret', sound: 'AH-theh-nees', gloss: 'while he was waiting for them in Athens' },
          { form: 'incitabatur spiritus ejus', sound: 'een-chee-tah-BAH-toor SPEE-ree-toos EH-yoos', gloss: 'his spirit was stirred' },
          { form: 'Paulus autem', sound: 'POW-loos OW-tem', gloss: 'but Paul', note: 'autem is a contrastive particle, here glossed \'but\'.' },
        ],
      },
      {
        title: 'The participle',
        body: 'The participle tells what Paul saw as he waited.',
        lines: [
          { form: 'videns', sound: 'VEE-dens', gloss: 'seeing', note: 'present participle agreeing with Paul.' },
          { form: 'idololatriæ deditam civitatem', sound: 'ee-doh-loh-LAH-tree-eh DEH-dee-tahm chee-vee-TAH-tem', gloss: 'the city given over to idolatry' },
          { form: 'nova enim quædam infers auribus nostris', sound: 'NOH-wah EH-neem KWEH-dahm EEN-fers OW-ree-boos NOHS-trees', gloss: 'for you bring some new things to our ears', note: 'enim is a causal particle, here glossed \'for\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle videns describe?', answer: 'It describes Paul seeing the city as he waited.' },
      { prompt: 'With what noun does videns agree?', answer: 'It agrees with Paul, the subject of the main clause.' },
    ],
  },
  {
    slug: 'acts-17-22',
    title: 'Paul speaks in the Areopagus about the unknown God',
    aim: 'Learn to read a relative clause with qui and its verb.',
    practices: ['Find the relative clause in verse 24 and name its verb.', 'Say what the relative pronoun refers to.'],
    passage: { reference: 'Acts 17:22–34', href: '/word/read?book=Acts&chapter=17&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Relative clause with qui', body: 'A relative clause gives more information about a noun. It is introduced by a relative pronoun such as qui. In verse 24 the clause qui fecit mundum describes Deus. The verb fecit is indicative. Read the relative pronoun with its antecedent and then the clause.' },
    ],
    steps: [
      {
        title: 'The antecedent',
        body: 'The main noun is named first.',
        lines: [
          { form: 'Deus', sound: 'DEH-oos', gloss: 'God' },
          { form: 'hic cæli et terræ cum sit Dominus', sound: 'heek CHEH-lee et TEH-reh koom seet DOH-mee-noos', gloss: 'since he is Lord of heaven and earth' },
          { form: 'Stans autem Paulus', sound: 'stahns OW-tem POW-loos', gloss: 'but Paul, standing', note: 'autem is a contrastive particle, here glossed \'but\'.' },
        ],
      },
      {
        title: 'The relative clause',
        body: 'The clause tells what God did.',
        lines: [
          { form: 'qui fecit mundum', sound: 'kwee FEH-cheet MOON-doom', gloss: 'who made the world', note: 'qui refers to Deus; fecit is indicative.' },
          { form: 'et omnia quæ in eo sunt', sound: 'et OHM-nee-ah kweh een EH-oh soont', gloss: 'and all things that are in it' },
          { form: 'In ipso enim vivimus', sound: 'een EEP-soh EH-neem VEE-vee-moos', gloss: 'for in him we live', note: 'enim is a causal particle, here glossed \'for\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'To what noun does the relative pronoun qui refer in verse 24?', answer: 'It refers to Deus, God.' },
      { prompt: 'What is the verb of the relative clause qui fecit mundum?', answer: 'The verb is fecit, he made.' },
    ],
  },
  {
    slug: 'acts-18-1',
    title: 'Paul stays with Aquila and Priscilla in Corinth',
    aim: 'Notice how a causal clause with quia gives a reason.',
    practices: ['Find the quia clause in verse 3 and name its verb.', 'Say what reason the clause gives.'],
    passage: { reference: 'Acts 18:1–11', href: '/word/read?book=Acts&chapter=18&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Reason with quia', body: 'A causal clause gives the reason for the main statement. Latin often uses quia with an indicative verb. In verse 3 the main clause says Paul stayed and worked, and the quia clause gives the reason. Read the quia clause as the cause.' },
    ],
    steps: [
      {
        title: 'The main clause',
        body: 'The main statement comes first.',
        lines: [
          { form: 'manebat apud eos', sound: 'mah-NEH-baht AH-pood EH-ohs', gloss: 'he was staying with them' },
          { form: 'et operabatur', sound: 'et oh-peh-rah-BAH-toor', gloss: 'and he was working' },
          { form: 'Erant autem scenofactoriæ artis', sound: 'EH-rahnt OW-tem sheh-noh-fahk-toh-REE-eh AR-tees', gloss: 'but they were of the tentmaker\'s trade', note: 'autem is a contrastive particle, here glossed \'but\'.' },
        ],
      },
      {
        title: 'The reason',
        body: 'The quia clause gives the cause.',
        lines: [
          { form: 'quia ejusdem erat artis', sound: 'KWEE-ah eh-YOOS-dem EH-raht AR-tees', gloss: 'because he was of the same trade', note: 'quia introduces the reason; erat is indicative.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What word introduces the reason in verse 3?', answer: 'The word quia introduces the reason.' },
      { prompt: 'What reason is given for Paul staying with them?', answer: 'He stayed because he was of the same trade.' },
    ],
  },
  {
    slug: 'acts-18-12',
    title: 'The proconsul\'s refusal',
    aim: 'Recognize the Latin imperfect subjunctive in a conditional clause and see how a Roman official declines jurisdiction.',
    practices: ['Read Acts 18:14 aloud and mark the two subjunctive verbs.', 'Say why Gallio says he would not be judge.'],
    passage: { reference: 'Acts 18:12–17', href: '/word/read?book=Acts&chapter=18&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'A condition contrary to fact', body: 'In Acts 18:14 Gallio says, Si quidem esset iniquum aliquid aut facinus pessimum, recte vos sustinerem. The forms esset and sustinerem are imperfect subjunctive. Latin uses this pair for a condition that is not true in the present: \'if there were... I would...\'. Here Gallio means there is no such wrong, so he will not hear the case. The same pattern appears in 18:15 with videritis, a perfect subjunctive in a future condition.' },
    ],
    steps: [
      {
        title: 'The opening condition',
        body: 'Read the clause in order. Notice that the protasis (the si clause) comes first, then the apodosis.',
        lines: [
          { form: 'Si quidem esset', sound: 'see KWEE-dem EHS-set', gloss: 'if indeed there were', note: 'esset is imperfect subjunctive of sum.' },
          { form: 'iniquum aliquid', sound: 'ee-NEE-kwoom AH-lee-kwid', gloss: 'something unjust' },
          { form: 'recte vos sustinerem', sound: 'REHK-teh wohs soos-TEE-neh-rem', gloss: 'I would rightly bear with you', note: 'sustinerem is imperfect subjunctive.' },
        ],
      },
      {
        title: 'The refusal',
        body: 'Gallio turns from the hypothetical to the actual charge and declines it.',
        lines: [
          { form: 'Si vero quæstiones sunt de verbo', sound: 'see WEH-roh kwehs-tee-OH-nehs soont deh WEHR-boh', gloss: 'but if the questions are about a word' },
          { form: 'judex ego horum nolo esse', sound: 'YOO-dehks EH-goh HOH-room NOH-loh EHS-seh', gloss: 'I do not wish to be judge of these things' },
        ],
      },
      {
        title: 'The transition with autem',
        body: 'The narrator uses autem to move from the accusation to the scene before Gallio.',
        lines: [
          { form: 'Gallione autem proconsule Achaiæ', sound: 'gahl-lee-OH-neh OW-tehm proh-KOHN-soo-leh ah-KAH-ee-eh', gloss: 'but when Gallio was proconsul of Achaia', note: 'autem is a connective particle, here \'but\' or \'now\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood are esset and sustinerem in Acts 18:14?', answer: 'They are imperfect subjunctive, forming a condition contrary to fact.' },
      { prompt: 'What does Gallio say he does not want to be?', answer: 'He says judex ego horum nolo esse, \'I do not wish to be judge of these things.\'' },
    ],
  },
  {
    slug: 'acts-18-18',
    title: 'A vow and a departure',
    aim: 'Notice the ablative absolute and the participle that describes Paul\'s companions.',
    practices: ['Find the ablative absolute in Acts 18:18 and 18:23.', 'Read the clause about Priscilla and Aquila and say who had shaved his head.'],
    passage: { reference: 'Acts 18:18–28', href: '/word/read?book=Acts&chapter=18&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The ablative absolute', body: 'Latin often sets a circumstance apart with a noun and a participle in the ablative, grammatically independent of the main sentence. In Acts 18:18 Paulus vero cum adhuc sustinuisset dies multos fratribus valefaciens, navigavit in Syriam. The phrase fratribus valefaciens is a present participle with a dative object, \'saying farewell to the brothers\'. In 18:23 the phrase facto ibi aliquanto tempore is a true ablative absolute: \'when some time had been spent there\'. Allen and Greenough treats this construction under ablative absolute.' },
    ],
    steps: [
      {
        title: 'The farewell and the voyage',
        body: 'Read the main clause first, then the circumstances attached to it.',
        lines: [
          { form: 'fratribus valefaciens', sound: 'FRAH-tree-boos wah-leh-FAH-chee-ehns', gloss: 'saying farewell to the brothers', note: 'valefaciens is a present participle; fratribus is dative.' },
          { form: 'navigavit in Syriam', sound: 'nah-wee-GAH-wit in SEE-ree-ahm', gloss: 'he sailed to Syria' },
          { form: 'qui sibi totonderat in Cenchris caput', sound: 'kwee SEE-bee toh-TOHN-deh-raht in CHEN-krees KAH-poot', gloss: 'who had shaved his own head at Cenchreae', note: 'totonderat is pluperfect.' },
        ],
      },
      {
        title: 'Time spent and departure',
        body: 'In 18:23 the ablative absolute marks the interval before the next journey.',
        lines: [
          { form: 'facto ibi aliquanto tempore', sound: 'FAHK-toh EE-bee ah-lee-KWAHN-toh TEHM-poh-reh', gloss: 'when some time had been spent there', note: 'facto and tempore are ablative; aliquanto agrees with tempore.' },
          { form: 'profectus est', sound: 'proh-FEHK-toos ehst', gloss: 'he set out' },
        ],
      },
      {
        title: 'The reason for the vow',
        body: 'The narrator adds a reason with enim and a transition with autem.',
        lines: [
          { form: 'habebat enim votum', sound: 'hah-BEH-baht EH-neem WOH-toom', gloss: 'for he had a vow', note: 'enim is a causal particle, \'for\'.' },
          { form: 'Rogantibus autem eis', sound: 'roh-GAHN-tee-boos OW-tehm EH-ees', gloss: 'but when they asked', note: 'autem is a connective particle, here \'but\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What construction is facto ibi aliquanto tempore in Acts 18:23?', answer: 'It is an ablative absolute, giving the circumstance of time.' },
      { prompt: 'Who had shaved his head at Cenchreae?', answer: 'The relative clause qui sibi totonderat refers to Paul, who had a vow.' },
    ],
  },
  {
    slug: 'acts-19-1',
    title: 'A question about baptism',
    aim: 'See how Latin asks a direct question and how the disciples answer with a negative clause.',
    practices: ['Read Acts 19:2 aloud and mark the question.', 'Say what the disciples had not heard.'],
    passage: { reference: 'Acts 19:1–7', href: '/word/read?book=Acts&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Direct questions', body: 'A direct question in Latin may be introduced by a question word or by the verb alone. In Acts 19:2 Paul asks, Si Spiritum Sanctum accepistis credentes? The particle si here introduces a question, not a condition: \'Did you receive the Holy Spirit when you believed?\' The answer uses neque... audivimus, \'we have not even heard\'. The same chapter later uses quo in In quo ergo baptizati estis? \'In what then were you baptized?\'' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'Notice the order: the question word or particle comes first, then the verb.',
        lines: [
          { form: 'Si Spiritum Sanctum accepistis', sound: 'see SPEE-ree-toom SAHNK-toom aht-CHEH-pees-tees', gloss: 'Did you receive the Holy Spirit', note: 'si introduces a question here.' },
          { form: 'credentes', sound: 'kreh-DEHN-tehs', gloss: 'when you believed', note: 'present participle used adverbially.' },
        ],
      },
      {
        title: 'The answer',
        body: 'The disciples reply with a negative clause and a comparative force.',
        lines: [
          { form: 'Sed neque si Spiritus Sanctus est, audivimus', sound: 'sehd NEH-kweh see SPEE-ree-toos SAHNK-toos ehst, ow-DEE-wee-moos', gloss: 'But we have not even heard whether there is a Holy Spirit' },
        ],
      },
      {
        title: 'The narrative transition',
        body: 'The scene opens with autem, marking a new step in the story.',
        lines: [
          { form: 'Factum est autem cum Apollo esset Corinthi', sound: 'FAHK-toom ehst OW-tehm koom ah-POHL-loh EHS-set koh-REEN-thee', gloss: 'but it happened that while Apollos was at Corinth', note: 'autem is a connective particle, here \'but\' or \'now\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si do in Acts 19:2?', answer: 'It introduces a direct question, not a condition.' },
      { prompt: 'What had the disciples not heard?', answer: 'They had not heard whether there is a Holy Spirit.' },
    ],
  },
  {
    slug: 'acts-19-8',
    title: 'Bold speech in the synagogue',
    aim: 'Recognize the present participle in -ans and -ens and see how it describes manner.',
    practices: ['Find the two present participles in Acts 19:8.', 'Say what Paul was doing daily in the school of Tyrannus.'],
    passage: { reference: 'Acts 19:8–20', href: '/word/read?book=Acts&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The present participle', body: 'The present participle in Latin ends in -ans or -ens in the nominative and describes an action going on at the same time as the main verb. In Acts 19:8 we read disputans et suadens de regno Dei, \'arguing and persuading about the kingdom of God\'. These participles agree with the subject Paulus and tell how he spoke. In 19:9 the same pattern appears with discedens and segregavit.' },
    ],
    steps: [
      {
        title: 'Manner of speaking',
        body: 'The main verb is loquebatur; the participles add the manner.',
        lines: [
          { form: 'cum fiducia loquebatur', sound: 'koom fee-DOO-chee-ah loh-KWEH-bah-toor', gloss: 'he was speaking with boldness' },
          { form: 'disputans et suadens', sound: 'dees-POO-tahns eht swah-DEHNS', gloss: 'arguing and persuading', note: 'both are present participles agreeing with Paulus.' },
        ],
      },
      {
        title: 'Daily teaching',
        body: 'In 19:9 the participle discedens marks a change, and the main verb follows.',
        lines: [
          { form: 'discedens ab eis', sound: 'dees-SHEH-dehns ahb EH-ees', gloss: 'departing from them' },
          { form: 'quotidie disputans in schola tyranni cujusdam', sound: 'kwoh-TEE-dee-eh dees-POO-tahns in SKOH-lah tee-RAHN-nee koo-YOOS-dahm', gloss: 'arguing daily in the school of a certain Tyrannus' },
        ],
      },
      {
        title: 'The opening transition',
        body: 'The scene begins with autem, linking it to what precedes.',
        lines: [
          { form: 'Introgressus autem synagogam', sound: 'een-troh-GREHS-soos OW-tehm see-NAH-gahm', gloss: 'but having entered the synagogue', note: 'autem is a connective particle, here \'but\' or \'now\'.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form are disputans and suadens in Acts 19:8?', answer: 'They are present participles agreeing with Paulus.' },
      { prompt: 'Where did Paul argue daily after leaving the synagogue?', answer: 'In the school of a certain Tyrannus.' },
    ],
  },
  {
    slug: 'acts-19-21',
    title: 'A plan and a riot in Ephesus',
    aim: 'Read the infinitive after a verb of deciding and the genitive in the crowd\'s shout.',
    practices: ['Find the infinitive that depends on proposuit.', 'Say what the crowd shouts in Latin.'],
    passage: { reference: 'Acts 19:21–29', href: '/word/read?book=Acts&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Infinitive after a verb of deciding', body: 'Latin often uses a plain infinitive after verbs like proposuit (he decided) to say what was decided. Here ire (to go) and videre (to see) are infinitives. The subject of the infinitive is the same as the main verb, so no separate subject is given. Allen and Greenough notes this use of the infinitive.' },
    ],
    steps: [
      {
        title: 'The plan',
        body: 'Paulus proposuit ire Jerosolymam. The infinitive ire completes the meaning of proposuit.',
        lines: [
          { form: 'proposuit Paulus', sound: 'pro-PO-soo-it POW-loos', gloss: 'Paul decided' },
          { form: 'ire Jerosolymam', sound: 'EE-reh yeh-ro-so-LEEM-am', gloss: 'to go to Jerusalem' },
        ],
      },
      {
        title: 'The shout',
        body: 'The crowd cries out with an accusative and a genitive: Magna Diana Ephesiorum, great is Diana of the Ephesians.',
        lines: [
          { form: 'exclamaverunt dicentes', sound: 'ek-sklah-mah-VEH-roont dee-CHEN-tes', gloss: 'they cried out saying' },
          { form: 'Magna Diana Ephesiorum', sound: 'MAH-nyah dee-AH-nah eh-feh-see-OH-room', gloss: 'Great is Diana of the Ephesians' },
        ],
      },
      {
        title: 'Autem and enim',
        body: 'Autem and enim are common connectors. Autem marks a turn or contrast and is often glossed however or moreover. Enim gives a reason and is glossed for. Both appear in this passage.',
        lines: [
          { form: 'His autem expletis', sound: 'ees OW-tem ek-SPLEH-tees', gloss: 'when these things were completed, however' },
          { form: 'Demetrius enim quidam nomine', sound: 'deh-MEH-tree-oos EH-neem KWEE-dahm NO-mee-neh', gloss: 'for a certain man named Demetrius' },
        ],
      },
    ],
    checks: [
      { prompt: 'What infinitive depends on proposuit in verse 21?', answer: 'The infinitive is ire, meaning to go.' },
      { prompt: 'What case is Ephesiorum in the shout?', answer: 'Ephesiorum is genitive plural, meaning of the Ephesians.' },
      { prompt: 'What does enim mean in Demetrius enim?', answer: 'Enim means for, giving a reason.' },
    ],
  },
  {
    slug: 'acts-19-30',
    title: 'Ablative absolute with a present participle',
    aim: 'Recognize an ablative absolute formed by a noun and a present participle.',
    practices: ['Identify the two words of the ablative absolute.', 'See how the clause sets the time for the main verb.'],
    passage: { reference: 'Acts 19:30–40', href: '/word/read?book=Acts&chapter=19&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative absolute', body: 'In Acts 19:33 the phrase propellentibus eum Judæis is an ablative absolute: a noun and a participle in the ablative, grammatically separate from the main clause. It gives the circumstance under which Alexander was put forward. The participle propellentibus is present active, agreeing with Judæis.' },
    ],
    steps: [
      {
        title: 'The ablative absolute',
        body: 'The phrase has a participle and a noun, both ablative.',
        lines: [
          { form: 'propellentibus eum Judæis', sound: 'proh-pehl-LEN-tee-boos EH-oom yoo-DEH-ees', gloss: 'with the Jews pushing him forward' },
          { form: 'Erat enim ecclesia confusa', sound: 'EH-raht EH-neem eh-KLEH-see-ah kon-FOO-zah', gloss: 'For the assembly was confused' },
        ],
      },
      {
        title: 'The main clause',
        body: 'The main verb follows the absolute phrase.',
        lines: [
          { form: 'detraxerunt Alexandrum', sound: 'deh-trahk-SEH-roont ah-lehk-SAHN-droom', gloss: 'they brought Alexander out' },
        ],
      },
      {
        title: 'The connective autem',
        body: 'The word autem marks a transition and is not omitted in reading.',
        lines: [
          { form: 'Paulo autem volente intrare in populum', sound: 'POW-loh OW-tehm woh-LEN-teh een-TRAH-reh in POH-poo-loom', gloss: 'but when Paul wanted to enter the assembly' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two elements make up the ablative absolute in Acts 19:33?', answer: 'The present participle propellentibus and the noun Judæis, both ablative.' },
      { prompt: 'Does the ablative absolute give the main action or the circumstance?', answer: 'It gives the circumstance under which the main action took place.' },
    ],
  },
  {
    slug: 'acts-20-1',
    title: 'Ablative of means with a passive verb',
    aim: 'Recognize an ablative of means used with a passive verb.',
    practices: ['Find the passive verb and its ablative.', 'Note how the ablative answers \'by what means\'.'],
    passage: { reference: 'Acts 20:1–6', href: '/word/read?book=Acts&chapter=20&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative of means', body: 'In Acts 20:2 the phrase multo sermone is ablative. With the passive verb exhortatus eos fuisset, it names the means by which the exhortation was given: with much speaking. Latin uses the ablative without a preposition for means or instrument.' },
    ],
    steps: [
      {
        title: 'The ablative phrase',
        body: 'The phrase multo sermone is in the ablative case.',
        lines: [
          { form: 'multo sermone', sound: 'MOOL-toh sehr-MOH-neh', gloss: 'with much speaking' },
        ],
      },
      {
        title: 'The passive verb',
        body: 'The verb is passive and takes the ablative of means.',
        lines: [
          { form: 'exhortatus eos fuisset', sound: 'eks-hohr-TAH-toos EH-ohs foo-EES-seht', gloss: 'he had exhorted them' },
        ],
      },
      {
        title: 'The connective autem',
        body: 'The word autem marks a transition and is not omitted in reading.',
        lines: [
          { form: 'Cum autem perambulasset partes illas', sound: 'koom OW-tehm peh-rahm-boo-LAHS-seht PAR-tehs EEL-lahs', gloss: 'but when he had gone through those parts' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is multo sermone and why?', answer: 'It is ablative of means, answering by what means the exhortation was given.' },
      { prompt: 'Does the ablative of means use a preposition here?', answer: 'No, the ablative of means stands without a preposition.' },
    ],
  },
  {
    slug: 'acts-20-7',
    title: 'Ablative absolute with a perfect participle',
    aim: 'Recognize an ablative absolute formed by a noun and a perfect passive participle.',
    practices: ['Identify the participle and noun in the ablative.', 'See how the phrase sets the time for the main clause.'],
    passage: { reference: 'Acts 20:7–12', href: '/word/read?book=Acts&chapter=20&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Ablative absolute with a perfect participle', body: 'In Acts 20:7 the phrase una autem sabbati is not an ablative absolute but a time expression meaning \'on the first day of the week.\' The ablative absolute appears in Acts 20:11: satisque allocutus usque in lucem, where the perfect participle allocutus with the implied subject (Paul) is in the ablative, giving the circumstance before sic profectus est. The perfect passive participle in the ablative absolute often denotes an action completed before the main verb.' },
    ],
    steps: [
      {
        title: 'The ablative absolute',
        body: 'The participle allocutus is in the ablative, agreeing with the subject.',
        lines: [
          { form: 'satisque allocutus usque in lucem', sound: 'SAH-tees-kweh ahl-loh-KOO-toos OOS-kweh in LOO-chem', gloss: 'and having spoken enough until daylight' },
          { form: 'anima enim ipsius in ipso est', sound: 'AH-nee-mah EH-neem EEP-see-oos in EEP-soh eht', gloss: 'for his life is in him' },
        ],
      },
      {
        title: 'The main clause',
        body: 'The main verb follows the absolute phrase.',
        lines: [
          { form: 'sic profectus est', sound: 'seek proh-FEHK-toos ehst', gloss: 'so he set out' },
        ],
      },
      {
        title: 'The connective autem',
        body: 'The word autem marks a transition and is not omitted in reading.',
        lines: [
          { form: 'Una autem sabbati', sound: 'OO-nah OW-tehm SAHB-bah-tee', gloss: 'but on the first day of the week' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two elements make up the ablative absolute in Acts 20:11?', answer: 'The perfect participle allocutus and the implied subject Paul, both in the ablative.' },
      { prompt: 'What time does the perfect participle in an ablative absolute usually show?', answer: 'It usually shows an action completed before the main verb.' },
    ],
  },
  {
    slug: 'acts-20-13',
    title: 'Purpose clauses with the future participle',
    aim: 'Recognise how a future participle in -urus expresses purpose or intention.',
    practices: ['Find the future participle that states what the travellers meant to do.', 'Say what the participle agrees with.'],
    passage: { reference: 'Acts 20:13–24', href: '/word/read?book=Acts&chapter=20&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'The -urus participle', body: 'Latin can express purpose with a participle in -urus, the future active participle. It agrees with its noun in case, number, and gender. In this chapter the travellers board a ship \'about to take Paul on\' (suscepturi Paulum), and Paul had \'decided to sail past Ephesus\' (transnavigare). The form points forward to what the subject intends. Allen and Greenough treats this among participle uses.' },
    ],
    steps: [
      {
        title: 'Hear the intention',
        body: 'The participle suscepturi is nominative plural, matching the speakers \'we\'. It names the plan, not a completed act.',
        lines: [
          { form: 'suscepturi', sound: 'soos-shehp-TOO-ree', gloss: 'about to take up (him)', note: 'future active participle, nominative plural' },
          { form: 'navigavimus', sound: 'nah-vee-GAH-vee-moos', gloss: 'we sailed' },
          { form: 'disposuerat', sound: 'dees-poh-soo-EH-raht', gloss: 'he had arranged', note: 'pluperfect' },
        ],
      },
      {
        title: 'A stated plan',
        body: 'Paul\'s own intention is given with the same kind of forward-looking form, here agreeing with Paul.',
        lines: [
          { form: 'iter facturus', sound: 'EE-tehr fahk-TOO-roos', gloss: 'about to make the journey', note: 'facturus agrees with the subject' },
          { form: 'per terram', sound: 'per TEHR-rahm', gloss: 'by land' },
          { form: 'enim', sound: 'EH-neem', gloss: 'for' },
        ],
      },
      {
        title: 'The ship',
        body: 'Not autem',
        lines: [
          { form: 'Nos autem ascendentes navem', sound: 'nohs OW-tehm ah-shehn-DEHN-tehs NAH-wehm', gloss: 'But we, going on board the ship' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does suscepturi agree with, and what does it express?', answer: 'It is nominative plural, agreeing with \'we\', and expresses the intention to take Paul aboard.' },
      { prompt: 'Does suscepturi describe a completed action?', answer: 'No; as a future participle it points to what the subject was about to do.' },
    ],
  },
  {
    slug: 'acts-20-25',
    title: 'Commands in the farewell speech',
    aim: 'Read the imperative forms Paul uses when he addresses the elders.',
    practices: ['Identify the plural imperatives in the speech.', 'Match each imperative to the group addressed.'],
    passage: { reference: 'Acts 20:25–38', href: '/word/read?book=Acts&chapter=20&translation=VUL' },
    status: 'ready',
    notes: [
      { title: 'Imperative mood', body: 'An imperative gives a direct command. Plural forms address several people. Here Paul says \'watch\' (vigilate) and \'take heed to yourselves\' (attendite vobis), both plural imperatives to the assembled elders. Bennett sets out the imperative among the moods. The Latin is a bridge text, not the original wording of Acts.' },
    ],
    steps: [
      {
        title: 'Two plural commands',
        body: 'Both verbs are second person plural, so the whole group is addressed.',
        lines: [
          { form: 'Attendite vobis', sound: 'aht-TEHN-dee-teh VOH-bees', gloss: 'pay attention to yourselves', note: 'plural imperative plus dative' },
          { form: 'vigilate', sound: 'vee-jee-LAH-teh', gloss: 'be watchful', note: 'plural imperative' },
          { form: 'gregi', sound: 'GREH-jee', gloss: 'to the flock', note: 'dative singular' },
        ],
      },
      {
        title: 'A command with a reason',
        body: 'The command is followed by grounds for it: fierce wolves will come.',
        lines: [
          { form: 'intrabunt', sound: 'een-TRAH-boon', gloss: 'they will enter', note: 'future' },
          { form: 'lupi rapaces', sound: 'LOO-pee rah-PAH-ches', gloss: 'greedy wolves', note: 'soft c in rapaces' },
          { form: 'non parcentes', sound: 'nohn par-CHEN-tehs', gloss: 'not sparing', note: 'soft c before e' },
          { form: 'Non enim subterfugi', sound: 'nohn EH-neem soob-tehr-FOO-jee', gloss: 'For I did not shrink back' },
          { form: 'Magnus autem fletus factus est omnium', sound: 'MAH-nyoos OW-tehm FLEH-toos FAHK-toos eht OM-nee-oom', gloss: 'But a great weeping arose from all' },
        ],
      },
    ],
    checks: [
      { prompt: 'What number are attendite and vigilate, and whom do they address?', answer: 'They are second person plural, addressing the group of elders.' },
      { prompt: 'What follows the command vigilate in the speech?', answer: 'A statement that fierce wolves will enter after his departure.' },
    ],
  },
]
