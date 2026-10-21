import type { CourseLesson } from './types'

export const greekActsMoreLessons: CourseLesson[] = [
  {
    slug: 'acts-6-1',
    title: 'A grumbling and a choosing',
    aim: 'See how a genitive absolute sets the time and how a passive verb names the ones acted on.',
    practices: ['Find the genitive absolute in verse 1 and say what it frames.', 'Identify the passive verb and its subject in verse 1.'],
    passage: { reference: 'Acts 6:1–7', href: '/word/read?book=Acts&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute and passive', body: 'In Acts 6:1 the phrase πληθυνόντων τῶν μαθητῶν is a genitive absolute: a participle and its noun in the genitive, standing apart from the main clause. It sets the time: while the disciples were multiplying. The main verb is ἐγένετο, \'there arose.\' The verb παρεθεωροῦντο is passive, \'were being overlooked,\' and its subject is αἱ χῆραι, \'the widows.\'' },
    ],
    steps: [
      {
        title: 'The genitive absolute',
        body: 'The participle πληθυνόντων agrees with τῶν μαθητῶν in the genitive plural. Together they frame the main clause.',
        lines: [
          { form: 'πληθυνόντων', sound: 'play-thoo-NON-ton', gloss: 'when are multiplying', note: 'present participle, genitive plural', href: '/lexicon/G4129' },
          { form: 'τῶν μαθητῶν', sound: 'ton ma-thay-TON', gloss: 'the disciples', note: 'genitive plural' },
        ],
      },
      {
        title: 'The passive verb',
        body: 'παρεθεωροῦντο is imperfect passive, third plural. The widows are the ones overlooked.',
        lines: [
          { form: 'παρεθεωροῦντο', sound: 'pa-re-the-o-ROON-to', gloss: 'were being overlooked', note: 'imperfect passive', href: '/lexicon/G3865' },
          { form: 'αἱ χῆραι', sound: 'KHAY-rahee', gloss: 'the widows', note: 'nominative plural, subject of the passive verb' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the genitive absolute πληθυνόντων τῶν μαθητῶν do in verse 1?', answer: 'It sets the time: while the disciples were multiplying.' },
      { prompt: 'Who is the subject of the passive verb παρεθεωροῦντο?', answer: 'The widows, αἱ χῆραι.' },
    ],
  },
  {
    slug: 'acts-6-8',
    title: 'Stephen and the disputing',
    aim: 'Notice how a relative clause and a present participle describe the opponents and their speech.',
    practices: ['Find the relative clause in verse 10 and name its antecedent.', 'Identify the participle that describes the disputing in verse 9.'],
    passage: { reference: 'Acts 6:8–15', href: '/word/read?book=Acts&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Relative clause and participle', body: 'In Acts 6:10 the relative pronoun ᾧ refers back to τῷ πνεύματι, \'the Spirit,\' and introduces the clause ᾧ ἐλάλει, \'by whom he was speaking.\' The main verb is ἴσχυον, \'they were able,\' negated by οὐκ. In verse 9 the present participle συζητοῦντες, nominative plural, describes the ones who arose and disputed with Stephen.' },
    ],
    steps: [
      {
        title: 'The relative clause',
        body: 'ᾧ is dative singular, matching τῷ πνεύματι. The verb ἐλάλει is imperfect, \'he was speaking.\'',
        lines: [
          { form: 'τῷ πνεύματι', sound: 'to PNYOO-ma-tee', gloss: 'against the Spirit', note: 'dative singular' },
          { form: 'ᾧ ἐλάλει', sound: 'ho e-LA-lee', gloss: 'by whom he was speaking', note: 'relative pronoun with imperfect verb' },
        ],
      },
      {
        title: 'The participle',
        body: 'συζητοῦντες agrees with τινες, \'certain ones,\' and tells what they were doing.',
        lines: [
          { form: 'συζητοῦντες', sound: 'soo-dzay-TOON-tes', gloss: 'disputing', note: 'present participle, nominative plural', href: '/lexicon/G4802' },
          { form: 'τῷ Στεφάνῳ', sound: 'to ste-FA-no', gloss: 'with Stephen', note: 'dative of the person disputed with' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the relative pronoun ᾧ refer to in verse 10?', answer: 'It refers to τῷ πνεύματι, the Spirit.' },
      { prompt: 'What does the participle συζητοῦντες describe?', answer: 'It describes the certain ones from the synagogue who were disputing with Stephen.' },
    ],
  },
  {
    slug: 'acts-7-1',
    title: 'The God of glory appeared',
    aim: 'See how a participle in the dative and an infinitive with πρίν frame the appearance to Abraham.',
    practices: ['Find the dative participle in verse 2 and say whom it describes.', 'Identify the infinitive after πρὶν ἢ in verse 2.'],
    passage: { reference: 'Acts 7:1–8', href: '/word/read?book=Acts&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Dative participle and πρὶν infinitive', body: 'In Acts 7:2 the participle ὄντι is dative singular, agreeing with τῷ πατρὶ ἡμῶν Ἀβραὰμ, \'to our father Abraham, being in Mesopotamia.\' The main verb is ὤφθη, \'appeared.\' The phrase πρὶν ἢ κατοικῆσαι αὐτὸν ἐν Χαρράν uses an infinitive after πρίν, \'before he dwelt in Haran.\'' },
    ],
    steps: [
      {
        title: 'The dative participle',
        body: 'ὄντι agrees with Ἀβραάμ in case and number. It describes Abraham\'s situation when God appeared.',
        lines: [
          { form: 'ὄντι ἐν τῇ Μεσοποταμίᾳ', sound: 'ON-tee en tay me-so-po-ta-MEE-a', gloss: 'being in Mesopotamia', note: 'present participle, dative singular' },
          { form: 'ὤφθη', sound: 'O-fthay', gloss: 'appeared', note: 'aorist passive, third singular', href: '/lexicon/G3700' },
        ],
      },
      {
        title: 'The infinitive after πρίν',
        body: 'κατοικῆσαι is an aorist infinitive. With πρὶν ἢ it means \'before dwelling.\'',
        lines: [
          { form: 'πρὶν ἢ κατοικῆσαι', sound: 'prin ay ka-toy-KAY-sahee', gloss: 'before dwelling', note: 'πρίν with infinitive' },
          { form: 'αὐτὸν ἐν Χαρράν', sound: 'owt-ON en khar-RAN', gloss: 'he in Haran', note: 'accusative subject of the infinitive' },
        ],
      },
    ],
    checks: [
      { prompt: 'Whom does the dative participle ὄντι describe in verse 2?', answer: 'It describes Abraham, τῷ πατρὶ ἡμῶν Ἀβραάμ.' },
      { prompt: 'What does the infinitive κατοικῆσαι express after πρὶν ἢ?', answer: 'It expresses the action that had not yet happened: before he dwelt in Haran.' },
    ],
  },
  {
    slug: 'acts-7-9',
    title: 'God was with Joseph',
    aim: 'Notice how a participle of cause and an imperfect verb describe the patriarchs\' envy and God\'s presence.',
    practices: ['Find the participle in verse 9 and say what it explains.', 'Identify the imperfect verb in verse 9 and its subject.'],
    passage: { reference: 'Acts 7:9–16', href: '/word/read?book=Acts&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Participle of cause and imperfect', body: 'In Acts 7:9 the aorist participle ζηλώσαντες, nominative plural, agrees with οἱ πατριάρχαι and gives the reason: \'having envied Joseph.\' The main verb is ἀπέδοντο, \'they sold him.\' The imperfect ἦν, \'was,\' with ὁ θεὸς and μετ᾽ αὐτοῦ states God\'s presence with Joseph.' },
    ],
    steps: [
      {
        title: 'The participle of cause',
        body: 'ζηλώσαντες tells why the patriarchs sold Joseph. It is not the main verb.',
        lines: [
          { form: 'ζηλώσαντες', sound: 'dzay-LO-san-tes', gloss: 'having envied', note: 'aorist participle, nominative plural', href: '/lexicon/G2206' },
          { form: 'ἀπέδοντο', sound: 'a-PE-don-to', gloss: 'sold [him]', note: 'aorist middle, third plural', href: '/lexicon/G591' },
        ],
      },
      {
        title: 'The imperfect of presence',
        body: 'ἦν is imperfect, \'was.\' With μετ᾽ αὐτοῦ it states that God was with Joseph.',
        lines: [
          { form: 'ἦν ὁ θεὸς', sound: 'ayn ho the-OS', gloss: 'God was', note: 'imperfect with nominative subject' },
          { form: 'μετ᾽ αὐτοῦ', sound: 'met owt-OO', gloss: 'with him', note: 'preposition with genitive' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle ζηλώσαντες explain in verse 9?', answer: 'It gives the reason the patriarchs sold Joseph: they envied him.' },
      { prompt: 'What does the imperfect ἦν state in verse 9?', answer: 'It states that God was with Joseph.' },
    ],
  },
  {
    slug: 'acts-7-17',
    title: 'The time of the promise drew near',
    aim: 'Recognize the aorist passive participle in a genitive absolute and see how it sets the time for the main verb.',
    practices: ['Find the aorist passive participle in Acts 7:21 and note its ending.', 'Say what the main verb is in that verse.'],
    passage: { reference: 'Acts 7:17–29', href: '/word/read?book=Acts&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute with an aorist passive participle', body: 'In Acts 7:21 the phrase ἐκτεθέντος δὲ αὐτοῦ uses a genitive participle (ἐκτεθέντος) with a genitive pronoun (αὐτοῦ) that is not the subject of the main verb. This is a genitive absolute. The participle is aorist passive, so it describes an action done to the subject before the main action. The main verb is ἀνείλατο, \'she took up.\' Machen notes that the genitive absolute often gives the circumstances for the main clause.' },
    ],
    steps: [
      {
        title: 'Identify the participle',
        body: 'The form ἐκτεθέντος is an aorist passive participle in the genitive singular masculine. Its gloss is \'when he was exposed.\'',
        lines: [
          { form: 'ἐκτεθέντος', sound: 'ek-te-THEN-tos', gloss: 'when he was exposed', note: 'aorist passive participle, genitive singular masculine', href: '/lexicon/G1620' },
        ],
      },
      {
        title: 'Find the main verb',
        body: 'The main verb of the sentence is ἀνείλατο, \'she took up.\' The genitive absolute ἐκτεθέντος δὲ αὐτοῦ gives the time: \'when he was exposed.\'',
        lines: [
          { form: 'ἀνείλατο', sound: 'a-NEE-la-to', gloss: 'she took up', note: 'aorist middle indicative, third singular', href: '/lexicon/G337' },
          { form: 'ἐκτεθέντος δὲ αὐτοῦ', sound: 'ek-te-THEN-tos de ow-TOO', gloss: 'when he was exposed', note: 'genitive absolute' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb in Acts 7:21?', answer: 'ἀνείλατο, \'she took up.\'' },
      { prompt: 'What kind of participle is ἐκτεθέντος?', answer: 'It is an aorist passive participle in the genitive singular.' },
    ],
  },
  {
    slug: 'acts-7-30',
    title: 'The angel in the flame of fire',
    aim: 'Notice the aorist passive participle in a genitive absolute and how it relates to the main verb.',
    practices: ['Locate the genitive absolute in Acts 7:30.', 'Identify the main verb of the sentence.'],
    passage: { reference: 'Acts 7:30–36', href: '/word/read?book=Acts&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute with aorist passive participle', body: 'In Acts 7:30 the phrase πληρωθέντων ἐτῶν τεσσεράκοντα is a genitive absolute. The participle πληρωθέντων is aorist passive, genitive plural neuter, and ἐτῶν is its genitive noun. The phrase means \'when forty years were fulfilled.\' The main verb is ὤφθη, \'appeared.\' Smyth describes the genitive absolute as a participial clause grammatically independent of the main sentence.' },
    ],
    steps: [
      {
        title: 'The participle and its noun',
        body: 'πληρωθέντων is an aorist passive participle, genitive plural neuter. It agrees with ἐτῶν, \'years.\' Together they mean \'when the years were fulfilled.\'',
        lines: [
          { form: 'πληρωθέντων', sound: 'play-ro-THEN-ton', gloss: 'when were fulfilled', note: 'aorist passive participle, genitive plural neuter', href: '/lexicon/G4137' },
          { form: 'ἐτῶν', sound: 'e-TON', gloss: 'years', note: 'genitive plural neuter', href: '/lexicon/G2094' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The main verb is ὤφθη, \'appeared.\' The genitive absolute gives the time: \'when forty years were fulfilled, an angel appeared.\'',
        lines: [
          { form: 'ὤφθη', sound: 'O-fthay', gloss: 'appeared', note: 'aorist passive indicative, third singular', href: '/lexicon/G3700' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb in Acts 7:30?', answer: 'ὤφθη, \'appeared.\'' },
      { prompt: 'What case and number is πληρωθέντων?', answer: 'Genitive plural neuter.' },
    ],
  },
  {
    slug: 'acts-7-37',
    title: 'A prophet like me',
    aim: 'See how the future indicative is used in a quotation from the Old Testament.',
    practices: ['Find the future indicative verb in Acts 7:37.', 'Note the quotation formula that introduces it.'],
    passage: { reference: 'Acts 7:37–43', href: '/word/read?book=Acts&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Future indicative in quoted speech', body: 'In Acts 7:37 Stephen quotes Moses: προφήτην ὑμῖν ἀναστήσει κύριος ὁ θεὸς ὑμῶν. The verb ἀναστήσει is future indicative, third singular, \'will raise up.\' The quotation is introduced by εἴπας, \'having said.\' Robertson notes that the future indicative often appears in quotations of promise.' },
    ],
    steps: [
      {
        title: 'The future verb',
        body: 'ἀναστήσει is future indicative active, third singular, from ἀνίστημι. Its gloss is \'will raise up.\'',
        lines: [
          { form: 'ἀναστήσει', sound: 'a-na-STAY-see', gloss: 'will raise up', note: 'future indicative active, third singular', href: '/lexicon/G450' },
        ],
      },
      {
        title: 'The quotation formula',
        body: 'The participle εἴπας introduces the words of Moses. It is aorist active, nominative singular masculine, \'having said.\'',
        lines: [
          { form: 'εἴπας', sound: 'EE-pas', gloss: 'having said', note: 'aorist active participle, nominative singular masculine', href: '/lexicon/G2036' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and mood is ἀναστήσει?', answer: 'Future indicative.' },
      { prompt: 'Who is the subject of ἀναστήσει?', answer: 'κύριος ὁ θεὸς ὑμῶν, \'the Lord your God.\'' },
    ],
  },
  {
    slug: 'acts-7-44',
    title: 'The tabernacle of testimony',
    aim: 'Recognize the pluperfect indicative and its meaning in a relative clause.',
    practices: ['Find the pluperfect verb in Acts 7:44.', 'Note what it refers to in the sentence.'],
    passage: { reference: 'Acts 7:44–50', href: '/word/read?book=Acts&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Pluperfect indicative', body: 'In Acts 7:44 the form ἑωράκει is a pluperfect indicative, third singular, from ὁράω. Its gloss is \'he had seen.\' The pluperfect describes an action completed before another past action. Here it is in the relative clause ὃν ἑωράκει, \'which he had seen.\' Burton notes that the pluperfect is rare in the New Testament but retains its force of prior completion.' },
    ],
    steps: [
      {
        title: 'The pluperfect form',
        body: 'ἑωράκει is pluperfect indicative active, third singular. The augment and reduplication mark it as past and completed.',
        lines: [
          { form: 'ἑωράκει', sound: 'he-o-RA-kee', gloss: 'he had seen', note: 'pluperfect indicative active, third singular', href: '/lexicon/G3708' },
        ],
      },
      {
        title: 'The relative clause',
        body: 'The relative pronoun ὃν refers back to τὸν τύπον, \'the pattern.\' The pluperfect ἑωράκει tells that Moses had seen the pattern before he made the tabernacle.',
        lines: [
          { form: 'ὃν', sound: 'HON', gloss: 'which', note: 'relative pronoun, accusative singular masculine', href: '/lexicon/G3739' },
          { form: 'τὸν τύπον', sound: 'ton TOO-pon', gloss: 'the pattern', note: 'accusative singular masculine' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and mood is ἑωράκει?', answer: 'Pluperfect indicative.' },
      { prompt: 'What does the pluperfect ἑωράκει indicate about the seeing?', answer: 'It was completed before the making of the tabernacle.' },
    ],
  },
  {
    slug: 'acts-7-51',
    title: 'Stiff-necked and uncircumcised in heart',
    aim: 'Learn to read a dative of respect and a present participle in a rebuke.',
    practices: ['Identify the dative nouns that tell in what respect the people are uncircumcised.', 'Find the main verb outside the relative clause.'],
    passage: { reference: 'Acts 7:51–60', href: '/word/read?book=Acts&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Dative of respect', body: 'The phrase καρδίαις καὶ τοῖς ὠσίν uses dative forms to say in what respect the description holds: in hearts and in ears. Machen calls this a dative of respect.' },
    ],
    steps: [
      {
        title: 'The rebuke',
        body: 'The address opens with two adjectives and then names the area of failure with dative nouns.',
        lines: [
          { form: 'σκληροτράχηλοι', sound: 'sklay-ro-TRA-khay-loy', gloss: 'stiff-necked', href: '/lexicon/G4644' },
          { form: 'ἀπερίτμητοι', sound: 'a-pe-REE-tmay-toy', gloss: 'uncircumcised', href: '/lexicon/G564' },
          { form: 'καρδίαις καὶ τοῖς ὠσίν', sound: 'kar-DEE-aheece kahee toice o-SEEN', gloss: 'in hearts and ears', note: 'Dative of respect.' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The relative clause ὡς οἱ πατέρες ὑμῶν is a comparison, not the main clause. The main verb is ἀντιπίπτετε, present active indicative second plural.',
        lines: [
          { form: 'ἀντιπίπτετε', sound: 'an-tee-PIP-te-te', gloss: 'you resist', href: '/lexicon/G496' },
          { form: 'τῷ πνεύματι τῷ ἁγίῳ', sound: 'to PNYOO-ma-tee to ha-GHEE-o', gloss: 'the Holy Spirit', note: 'Dative object of ἀντιπίπτετε.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are καρδίαις and ὠσίν, and what do they express?', answer: 'They are datives of respect: in hearts and in ears.' },
      { prompt: 'Which verb is the main verb of the sentence?', answer: 'ἀντιπίπτετε, \'you resist\'.' },
      { prompt: 'How does the passage end in verse 60?', answer: 'They stone Stephen, and he dies; the text says he fell asleep.' },
    ],
  },
  {
    slug: 'acts-8-1',
    title: 'Saul consenting and the church scattered',
    aim: 'Learn to read a periphrastic imperfect and a passive participle.',
    practices: ['Find the two parts of the periphrastic construction.', 'Identify the participle that describes the scattered believers.'],
    passage: { reference: 'Acts 8:1–4', href: '/word/read?book=Acts&chapter=8' },
    status: 'ready',
    notes: [
      { title: 'Periphrastic imperfect', body: 'The clause Σαῦλος δὲ ἦν συνευδοκῶν combines the imperfect ἦν with the present participle συνευδοκῶν. This is a periphrastic imperfect, describing ongoing state. Robertson notes that such combinations are common in Acts.' },
    ],
    steps: [
      {
        title: 'Saul\'s state',
        body: 'The imperfect of εἰμί with a present participle gives a continuous sense.',
        lines: [
          { form: 'ἦν συνευδοκῶν', sound: 'ayn soon-yoo-do-KON', gloss: 'was consenting', note: 'Periphrastic imperfect.' },
          { form: 'τῇ ἀναιρέσει αὐτοῦ', sound: 'a-nahee-RE-say aw-TOO', gloss: 'to his killing' },
        ],
      },
      {
        title: 'The scattering',
        body: 'The aorist passive participle διασπαρέντες describes those who were scattered; it agrees with the subject of διῆλθον in verse 4.',
        lines: [
          { form: 'διεσπάρησαν', sound: 'dee-es-PA-ray-san', gloss: 'they were scattered', href: '/lexicon/G1289' },
          { form: 'διασπαρέντες', sound: 'dee-a-spa-REN-tes', gloss: 'having been scattered', href: '/lexicon/G1289' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two forms make up the periphrastic imperfect in verse 1?', answer: 'ἦν and συνευδοκῶν.' },
      { prompt: 'What does the participle διασπαρέντες describe?', answer: 'Those who had been scattered.' },
    ],
  },
  {
    slug: 'acts-8-5',
    title: 'Philip proclaiming in Samaria',
    aim: 'Learn to read an aorist participle of attendant circumstance and an imperfect verb.',
    practices: ['Identify the participle that precedes the main verb.', 'Note the imperfect that describes ongoing proclamation.'],
    passage: { reference: 'Acts 8:5–13', href: '/word/read?book=Acts&chapter=8' },
    status: 'ready',
    notes: [
      { title: 'Aorist participle before the main verb', body: 'The aorist participle κατελθών comes before the main verb ἐκήρυσσεν. It describes an action that precedes or accompanies the main verb. Burton calls this an aorist participle of antecedent action.' },
    ],
    steps: [
      {
        title: 'Coming down and proclaiming',
        body: 'The participle states the prior action; the imperfect main verb states what Philip was doing.',
        lines: [
          { form: 'κατελθὼν', sound: 'ka-tel-THON', gloss: 'having gone down', href: '/lexicon/G2718' },
          { form: 'ἐκήρυσσεν', sound: 'e-KAY-roos-sen', gloss: 'was proclaiming', href: '/lexicon/G2784' },
          { form: 'τὸν Χριστόν', sound: 'ton khris-TON', gloss: 'the Christ' },
        ],
      },
      {
        title: 'The crowds giving heed',
        body: 'The imperfect προσεῖχον in verse 6 describes the crowd\'s ongoing attention.',
        lines: [
          { form: 'προσεῖχον', sound: 'pro-SEE-khon', gloss: 'were giving heed', href: '/lexicon/G4337' },
          { form: 'τοῖς λεγομένοις', sound: 'toice le-go-MEN-oice', gloss: 'to the things being spoken' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb in verse 5, and what tense is it?', answer: 'ἐκήρυσσεν, imperfect.' },
      { prompt: 'What does the participle κατελθών describe?', answer: 'Philip\'s having gone down to the city.' },
    ],
  },
  {
    slug: 'acts-8-14',
    title: 'The apostles sending and the laying on of hands',
    aim: 'Learn to read a purpose clause with ὅπως and a present passive participle.',
    practices: ['Identify the purpose clause and its verb.', 'Find the passive participle that describes the Spirit\'s coming.'],
    passage: { reference: 'Acts 8:14–25', href: '/word/read?book=Acts&chapter=8' },
    status: 'ready',
    notes: [
      { title: 'Purpose with ὅπως', body: 'The clause ὅπως λάβωσιν πνεῦμα ἅγιον states the purpose of the prayer: that they might receive the Holy Spirit. The verb λάβωσιν is aorist subjunctive. Smyth lists ὅπως with the subjunctive as a purpose construction.' },
    ],
    steps: [
      {
        title: 'Prayer and purpose',
        body: 'The main verb προσηύξαντο is followed by a purpose clause introduced by ὅπως.',
        lines: [
          { form: 'προσηύξαντο', sound: 'pro-say-AYOOK-san-to', gloss: 'they prayed', href: '/lexicon/G4336' },
          { form: 'ὅπως λάβωσιν', sound: 'HO-poce LA-bo-sin', gloss: 'that they might receive', note: 'Purpose clause with aorist subjunctive.' },
          { form: 'πνεῦμα ἅγιον', sound: 'PNYOO-ma HA-ghee-on', gloss: 'the Holy Spirit' },
        ],
      },
      {
        title: 'Laying on hands',
        body: 'The imperfect ἐπετίθεσαν describes the laying on of hands, and ἐλάμβανον the receiving.',
        lines: [
          { form: 'ἐπετίθεσαν τὰς χεῖρας', sound: 'e-pe-TEE-the-san tas KHEE-ras', gloss: 'they were laying hands' },
          { form: 'ἐλάμβανον', sound: 'e-LAM-ba-non', gloss: 'they were receiving', href: '/lexicon/G2983' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the clause ὅπως λάβωσιν express?', answer: 'Purpose: that they might receive the Holy Spirit.' },
      { prompt: 'What tense is ἐπετίθεσαν, and what does it describe?', answer: 'Imperfect, describing the ongoing laying on of hands.' },
    ],
  },
  {
    slug: 'acts-8-26',
    title: 'An angel speaks to Philip',
    aim: 'Read the angel\'s command to Philip and notice two present imperatives.',
    practices: ['Say the command ἀνάστηθι καὶ πορεύου aloud.', 'Find the participle that describes the road.'],
    passage: { reference: 'Acts 8:26–35', href: '/word/read?book=Acts&chapter=8' },
    status: 'ready',
    notes: [
      { title: 'Two present imperatives', body: 'ἀνάστηθι and πορεύου are both present imperatives, telling Philip to rise and to go. The participle καταβαίνουσαν describes the road, not a new command.' },
    ],
    steps: [
      {
        title: 'The command',
        body: 'The angel gives two commands in a row.',
        lines: [
          { form: 'ἀνάστηθι', sound: 'a-NA-stay-thee', gloss: 'do rise up', href: '/lexicon/G450' },
          { form: 'πορεύου', sound: 'po-RYOO-oo', gloss: 'do go', href: '/lexicon/G4198' },
        ],
      },
      {
        title: 'The road',
        body: 'A participle tells which road is meant.',
        lines: [
          { form: 'τὴν ὁδὸν τὴν καταβαίνουσαν', sound: 'tayn ho-DON tayn ka-ta-BAHEE-noo-san', gloss: 'the road which is going down' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood are ἀνάστηθι and πορεύου?', answer: 'Both are present imperatives.' },
      { prompt: 'Does καταβαίνουσαν give a command?', answer: 'No, it is a participle describing the road.' },
    ],
  },
  {
    slug: 'acts-8-36',
    title: 'Water on the road',
    aim: 'Notice the aorist passive infinitive after κωλύει and the aorist verbs that follow.',
    practices: ['Read the eunuch\'s question aloud.', 'Find the two aorist verbs of verse 38.'],
    passage: { reference: 'Acts 8:36–40', href: '/word/read?book=Acts&chapter=8' },
    status: 'ready',
    notes: [
      { title: 'An infinitive after κωλύει', body: 'κωλύει takes the infinitive βαπτισθῆναι, an aorist passive form meaning \'to be baptized\'. The main verb is κωλύει; the infinitive supplies the action that is prevented.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'The eunuch asks what prevents the action.',
        lines: [
          { form: 'τί κωλύει με βαπτισθῆναι', sound: 'TEE ko-LOO-ee me bap-tis-THAY-nahee', gloss: 'what prevents me from being baptized' },
        ],
      },
      {
        title: 'Down and up',
        body: 'Two aorist verbs mark the movement into and out of the water.',
        lines: [
          { form: 'κατέβησαν', sound: 'ka-TE-bay-san', gloss: 'they went down', href: '/lexicon/G2597' },
          { form: 'ἀνέβησαν', sound: 'a-NE-bay-san', gloss: 'they came up', href: '/lexicon/G305' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is βαπτισθῆναι?', answer: 'It is an aorist passive infinitive.' },
      { prompt: 'Which verb is the main verb in the eunuch\'s question?', answer: 'κωλύει is the main verb.' },
    ],
  },
  {
    slug: 'acts-9-1',
    title: 'Light and voice on the road',
    aim: 'Notice the aorist passive participle ἀνεῳγμένων and the main verbs around it.',
    practices: ['Read verse 8 aloud.', 'Find the main verb of verse 8.'],
    passage: { reference: 'Acts 9:1–9', href: '/word/read?book=Acts&chapter=9' },
    status: 'ready',
    notes: [
      { title: 'A participle and its main verb', body: 'ἀνεῳγμένων is a perfect passive participle, \'having been opened\'. It sits in a genitive absolute with τῶν ὀφθαλμῶν. The main verb of the clause is ἔβλεπεν.' },
    ],
    steps: [
      {
        title: 'Eyes opened',
        body: 'The participle states the condition; the main verb states what Saul saw.',
        lines: [
          { form: 'ἀνεῳγμένων δὲ τῶν ὀφθαλμῶν αὐτοῦ', sound: 'a-ne-og-ME-non de ton o-fthal-MON ow-TOO', gloss: 'and his eyes having been opened' },
          { form: 'οὐδὲν ἔβλεπεν', sound: 'oo-DEN E-ble-pen', gloss: 'he was seeing nothing' },
        ],
      },
      {
        title: 'The voice',
        body: 'Saul hears a voice and a question.',
        lines: [
          { form: 'ἤκουσεν φωνὴν', sound: 'AY-koo-sen fo-NAYN', gloss: 'he heard a voice' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the clause with ἀνεῳγμένων?', answer: 'ἔβλεπεν is the main verb.' },
      { prompt: 'What kind of form is ἀνεῳγμένων?', answer: 'It is a perfect passive participle.' },
    ],
  },
  {
    slug: 'acts-9-10',
    title: 'Ananias is sent',
    aim: 'Notice the aorist passive imperative πορεύθητι and the purpose clause with ὅπως.',
    practices: ['Read the Lord\'s command to Ananias aloud.', 'Find the verb inside the ὅπως clause.'],
    passage: { reference: 'Acts 9:10–19', href: '/word/read?book=Acts&chapter=9' },
    status: 'ready',
    notes: [
      { title: 'An aorist passive imperative', body: 'πορεύθητι is an aorist passive imperative, \'do go\'. It is the command; the following verbs ζήτησον and the purpose clause tell what follows. Robertson notes that the passive form here carries active force.' },
    ],
    steps: [
      {
        title: 'The command',
        body: 'The Lord gives Ananias a command and a task.',
        lines: [
          { form: 'πορεύθητι', sound: 'po-RYOO-thay-tee', gloss: 'do go', href: '/lexicon/G4198' },
          { form: 'ζήτησον', sound: 'DZAY-tay-son', gloss: 'do seek', href: '/lexicon/G2212' },
        ],
      },
      {
        title: 'The purpose clause',
        body: 'ὅπως introduces the intended result; the verb inside it is not the main verb.',
        lines: [
          { form: 'ὅπως ἀναβλέψῃ', sound: 'HO-poce a-na-BLE-psay', gloss: 'so that he may see again' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is πορεύθητι?', answer: 'It is an aorist passive imperative.' },
      { prompt: 'Is ἀναβλέψῃ the main verb of the sentence?', answer: 'No, it stands inside the ὅπως clause.' },
    ],
  },
  {
    slug: 'acts-9-20',
    title: 'Proclaiming Jesus as the Son of God',
    aim: 'Recognize a ὅτι clause that gives the content of proclamation, and find the main verb outside it.',
    practices: ['Find the main verb of Acts 9:20 and then the verb inside the ὅτι clause.', 'Read the clause ὅτι οὗτός ἐστιν ὁ υἱὸς τοῦ θεοῦ and say what it states.'],
    passage: { reference: 'Acts 9:20–25', href: '/word/read?book=Acts&chapter=9' },
    status: 'ready',
    notes: [
      { title: 'Content with ὅτι', body: 'In Acts 9:20 the verb ἐκήρυσσεν is the main verb. The clause introduced by ὅτι gives the content of the proclamation: that this one is the Son of God. The verb ἐστιν inside the clause is not the main verb of the sentence. Machen treats ὅτι clauses of this kind as content clauses.' },
    ],
    steps: [
      {
        title: 'The main verb',
        body: 'The sentence begins with καὶ εὐθέως ἐν ταῖς συναγωγαῖς. The verb that carries the sentence is ἐκήρυσσεν, imperfect: he was proclaiming.',
        lines: [
          { form: 'ἐκήρυσσεν', sound: 'e-KAY-roos-sen', gloss: 'he was proclaiming', href: '/lexicon/G2784' },
          { form: 'ἐν ταῖς συναγωγαῖς', sound: 'en taheece soo-na-go-GAHEECE', gloss: 'in the synagogues' },
        ],
      },
      {
        title: 'The content clause',
        body: 'The ὅτι clause tells what was proclaimed. Inside it, οὗτός ἐστιν ὁ υἱὸς τοῦ θεοῦ has its own subject and verb.',
        lines: [
          { form: 'ὅτι', sound: 'HO-tee', gloss: 'that', href: '/lexicon/G3754' },
          { form: 'οὗτός ἐστιν ὁ υἱὸς τοῦ θεοῦ', sound: 'HOO-tos ES-tin ho hwee-OS too the-OO', gloss: 'this one is the Son of God' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of Acts 9:20?', answer: 'ἐκήρυσσεν is the main verb; ἐστιν stands inside the ὅτι clause.' },
      { prompt: 'What does the ὅτι clause give?', answer: 'It gives the content of the proclamation: that this one is the Son of God.' },
    ],
  },
  {
    slug: 'acts-9-26',
    title: 'Saul Trying to Join the Disciples',
    aim: 'Notice an infinitive that completes a verb of trying, and a participle that gives the reason for fear.',
    practices: ['Find the infinitive after ἐπείραζεν and say what action it names.', 'Read μὴ πιστεύοντες and say how it relates to ἐφοβοῦντο.'],
    passage: { reference: 'Acts 9:26–31', href: '/word/read?book=Acts&chapter=9' },
    status: 'ready',
    notes: [
      { title: 'Infinitive and participle', body: 'In Acts 9:26 ἐπείραζεν is followed by the infinitive κολλᾶσθαι, which names what Saul was trying to do. The participle πιστεύοντες, negated by μή, gives the reason the people were afraid. The main verb of that clause is ἐφοβοῦντο.' },
    ],
    steps: [
      {
        title: 'Trying to join',
        body: 'The imperfect ἐπείραζεν takes the present infinitive κολλᾶσθαι as its complement.',
        lines: [
          { form: 'ἐπείραζεν', sound: 'e-PEE-radz-en', gloss: 'he was trying', href: '/lexicon/G3985' },
          { form: 'κολλᾶσθαι', sound: 'kol-LAS-thahee', gloss: 'to join', href: '/lexicon/G2853' },
          { form: 'τοῖς μαθηταῖς', sound: 'toice ma-thay-TAHEECE', gloss: 'the disciples' },
        ],
      },
      {
        title: 'Afraid because not believing',
        body: 'The main verb ἐφοβοῦντο is followed by the negated participle πιστεύοντες, which states the reason.',
        lines: [
          { form: 'ἐφοβοῦντο', sound: 'e-fo-BOON-to', gloss: 'they were afraid of', href: '/lexicon/G5399' },
          { form: 'μὴ πιστεύοντες', sound: 'may pis-TYOO-on-tes', gloss: 'not believing' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the infinitive κολλᾶσθαι depend on?', answer: 'It depends on ἐπείραζεν and names what Saul was trying to do.' },
      { prompt: 'What is the main verb of the clause with πιστεύοντες?', answer: 'ἐφοβοῦντο is the main verb; πιστεύοντες is a participle giving the reason.' },
    ],
  },
  {
    slug: 'acts-9-32',
    title: 'Peter Heals Aeneas',
    aim: 'Recognize an aorist passive participle used as an adjective and an aorist imperative in a command.',
    practices: ['Find the participle παραλελυμένος and say what it describes.', 'Read ἀνάστηθι and στρῶσον and identify their mood.'],
    passage: { reference: 'Acts 9:32–35', href: '/word/read?book=Acts&chapter=9' },
    status: 'ready',
    notes: [
      { title: 'Participle and imperative', body: 'In Acts 9:33 the participle παραλελυμένος, from a passive form, describes the man: he was paralyzed. In Acts 9:34 the commands ἀνάστηθι and στρῶσον are aorist imperatives. Smyth describes the aorist imperative as naming a single act.' },
    ],
    steps: [
      {
        title: 'The paralyzed man',
        body: 'The relative clause ὃς ἦν παραλελυμένος has ἦν as its main verb; the participle adds the description.',
        lines: [
          { form: 'ὃς ἦν παραλελυμένος', sound: 'hos ayn pa-ra-le-loo-ME-nos', gloss: 'who was paralyzed' },
          { form: 'κατακείμενον ἐπὶ κραβάττου', sound: 'ka-ta-KEE-me-non e-PEE kra-BAT-too', gloss: 'lying on a bed' },
        ],
      },
      {
        title: 'The commands',
        body: 'Peter speaks two aorist imperatives, then the narrative reports the result with the aorist ἀνέστη.',
        lines: [
          { form: 'ἀνάστηθι', sound: 'a-NA-stay-thee', gloss: 'do rise up', href: '/lexicon/G450' },
          { form: 'στρῶσον σεαυτῷ', sound: 'STRO-son se-ow-TO', gloss: 'do make the bed for yourself' },
          { form: 'ἀνέστη', sound: 'a-NES-tay', gloss: 'he rose up', href: '/lexicon/G450' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does παραλελυμένος describe?', answer: 'It describes the man Aeneas as paralyzed.' },
      { prompt: 'What mood are ἀνάστηθι and στρῶσον?', answer: 'They are aorist imperatives, giving commands.' },
    ],
  },
  {
    slug: 'acts-9-36',
    title: 'Two relatives in Joppa',
    aim: 'Notice the relative clause ὧν ἐποίει and the second relative ὅσα ἐποίει.',
    practices: ['Find the relative pronoun ὧν and say what it refers to.', 'Read the phrase ἐν ταῖς ἡμέραις ἐκείναις and then the genitive νυκτός in 9:25.'],
    passage: { reference: 'Acts 9:36–43', href: '/word/read?book=Acts&chapter=9' },
    status: 'ready',
    notes: [
      { title: 'The case of the relative', body: 'In Acts 9:36 the relative pronoun ὧν is genitive plural by attraction to the genitive antecedents ἔργων and ἐλεημοσυνῶν; as the object of ἐποίει it would be accusative. In verse 39 the same verb returns in ὅσα ἐποίει, where the relative is accusative plural, the object of ἐποίει. Burton notes that a relative normally takes its case from its own clause, and attraction is the exception here.' },
    ],
    steps: [
      {
        title: 'The works she was doing',
        body: 'The relative ὧν is genitive plural, matching the nouns it depends on.',
        lines: [
          { form: 'ἔργων ἀγαθῶν καὶ ἐλεημοσυνῶν', sound: 'ER-gon a-ga-THON kahee e-le-ay-mo-soo-NON', gloss: 'of good works and alms' },
          { form: 'ὧν ἐποίει', sound: 'HON e-POY-ee', gloss: 'which she was doing' },
        ],
      },
      {
        title: 'The same verb, another case',
        body: 'In verse 39 the relative is accusative plural and is the object of the same verb.',
        lines: [
          { form: 'ὅσα ἐποίει', sound: 'HO-sa e-POY-ee', gloss: 'as many as she was doing' },
          { form: 'χιτῶνας καὶ ἱμάτια', sound: 'khee-TO-nas kahee hee-MA-tee-a', gloss: 'tunics and garments' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is ὧν genitive plural in verse 36?', answer: 'It is genitive by attraction to ἔργων and ἐλεημοσυνῶν; as the object of ἐποίει it would be accusative.' },
      { prompt: 'What case is ὅσα in verse 39, and why?', answer: 'Accusative plural, the object of ἐποίει.' },
    ],
  },
  {
    slug: 'acts-10-1',
    title: 'A man named Cornelius in Caesarea',
    aim: 'Read the opening description of Cornelius and notice how a participle adds information about a person.',
    practices: ['Identify the main verb of Acts 10:1 and the words that describe the man.', 'Say what the participle καλουμένης tells you about the cohort.'],
    passage: { reference: 'Acts 10:1–8', href: '/word/read?book=Acts&chapter=10' },
    status: 'ready',
    notes: [
      { title: 'Participles that describe', body: 'In Acts 10:1 the main verb is ἦν, and the words around it describe the man. The form καλουμένης is a participle; it agrees with σπείρης and tells what the cohort is called. A participle like this adds a description without making a new main clause.' },
    ],
    steps: [
      {
        title: 'The main clause',
        body: 'Find the verb that carries the sentence. Everything else hangs on it.',
        lines: [
          { form: 'Ἀνὴρ δέ τις ἦν', sound: 'a-NAYR de tis AYN', gloss: 'Now a certain man was', note: 'ἦν is the main verb.' },
          { form: 'ἐν Καισαρείᾳ', sound: 'kahee-sa-RAY-a', gloss: 'in Caesarea' },
          { form: 'ὀνόματι Κορνήλιος', sound: 'o-NO-ma-tee kor-NAY-lee-os', gloss: 'named Cornelius' },
        ],
      },
      {
        title: 'The describing participle',
        body: 'The participle καλουμένης agrees with the noun it describes and gives its name.',
        lines: [
          { form: 'ἑκατοντάρχης', sound: 'he-ka-ton-TAR-khace', gloss: 'a centurion', href: '/lexicon/G1543' },
          { form: 'ἐκ σπείρης τῆς καλουμένης Ἰταλικῆς', sound: 'ek SPEE-race tays ka-loo-ME-nace ee-ta-lee-KACE', gloss: 'of the cohort called Italian', note: 'καλουμένης is a participle agreeing with σπείρης.' },
        ],
      },
      {
        title: 'What he did',
        body: 'Participles in verse 2 describe his habit; the finite verbs carry the account.',
        lines: [
          { form: 'φοβούμενος τὸν θεὸν', sound: 'fo-BOO-me-nos ton the-ON', gloss: 'fearing God' },
          { form: 'ποιῶν τε ἐλεημοσύνας πολλὰς', sound: 'poy-ON te e-le-ay-mo-SOO-nas pol-LAS', gloss: 'and doing many alms' },
          { form: 'εἶδεν ἐν ὁράματι φανερῶς', sound: 'EE-den en ho-RA-ma-tee fa-ner-OCE', gloss: 'he saw clearly in a vision', note: 'εἶδεν is the main verb of verse 3.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Acts 10:1?', answer: 'ἦν, the verb \'was\', carries the main clause.' },
      { prompt: 'What does the participle καλουμένης describe?', answer: 'It agrees with σπείρης and gives the name of the cohort.' },
    ],
  },
  {
    slug: 'acts-10-9',
    title: 'Peter on the housetop and the voice',
    aim: 'Notice how a genitive absolute sets the scene while the main verb reports what Peter did.',
    practices: ['Find the main verb of Acts 10:9 and the words that set the time.', 'Say what the voice commands with the imperative forms.'],
    passage: { reference: 'Acts 10:9–16', href: '/word/read?book=Acts&chapter=10' },
    status: 'ready',
    notes: [
      { title: 'Setting the scene with a genitive absolute', body: 'In Acts 10:9 the phrase ὁδοιπορούντων ἐκείνων καὶ τῇ πόλει ἐγγιζόντων gives the circumstances: while those men were traveling and approaching the city. The main verb is ἀνέβη, \'he went up\'. The participle clause is not the main statement.' },
    ],
    steps: [
      {
        title: 'Circumstances and main verb',
        body: 'The participle clause tells what was happening; the finite verb tells what Peter did.',
        lines: [
          { form: 'ὁδοιπορούντων ἐκείνων', sound: 'ho-doy-po-ROON-ton e-KEE-non', gloss: 'while those men were traveling', note: 'A genitive participle with a genitive subject.' },
          { form: 'τῇ πόλει ἐγγιζόντων', sound: 'tay PO-lee eng-ghee-DZON-ton', gloss: 'and they were approaching the city' },
          { form: 'ἀνέβη Πέτρος ἐπὶ τὸ δῶμα', sound: 'a-NE-bay PE-tros e-PEE to DO-ma', gloss: 'Peter went up on the housetop', note: 'ἀνέβη is the main verb.' },
        ],
      },
      {
        title: 'The command and the answer',
        body: 'The voice uses imperatives; Peter answers with a refusal and a reason.',
        lines: [
          { form: 'ἀναστὰς Πέτρε θῦσον καὶ φάγε', sound: 'a-na-STAS PE-tre THOO-son kahee FA-ghe', gloss: 'Having risen, Peter, kill and eat', note: 'θῦσον and φάγε are imperatives.' },
          { form: 'μηδαμῶς κύριε', sound: 'may-da-MOCE KOO-ree-e', gloss: 'In no way, Lord' },
          { form: 'οὐδέποτε ἔφαγον πᾶν κοινὸν καὶ ἀκάθαρτον', sound: 'oo-DE-po-te E-fa-gon pan koy-NON kahee a-KA-thar-ton', gloss: 'I never ate anything common or unclean', note: 'ἔφαγον is the main verb of Peter\'s reply.' },
        ],
      },
      {
        title: 'The second voice',
        body: 'The relative clause ἃ ὁ θεὸς ἐκαθάρισεν is the object of the command μὴ κοίνου.',
        lines: [
          { form: 'ἃ ὁ θεὸς ἐκαθάρισεν', sound: 'ha ho the-OS e-ka-THA-ree-sen', gloss: 'what God has cleansed', note: 'ἐκαθάρισεν is inside the relative clause.' },
          { form: 'σὺ μὴ κοίνου', sound: 'soo may KOY-noo', gloss: 'you must not call common', note: 'κοίνου is the imperative; it is the main verb of the reply.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Acts 10:9?', answer: 'ἀνέβη, \'he went up\', is the main verb; the participle clause gives the circumstances.' },
      { prompt: 'Which forms in verse 13 are commands?', answer: 'θῦσον and φάγε are imperative forms.' },
    ],
  },
  {
    slug: 'acts-10-17',
    title: 'The men at the gate and the Spirit\'s word',
    aim: 'See how a purpose clause with an infinitive and a participle clause work together in the narrative.',
    practices: ['Find the main verb of Acts 10:17 and the participle that describes the men.', 'Say what the Spirit tells Peter to do in verse 20.'],
    passage: { reference: 'Acts 10:17–23', href: '/word/read?book=Acts&chapter=10' },
    status: 'ready',
    notes: [
      { title: 'Participles and the main verb', body: 'In Acts 10:17 the main verb is ἐπέστησαν, \'they stood\'. The participle ἀπεσταλμένοι describes the men, and διερωτήσαντες tells what they had done first. These participles support the main verb rather than replacing it.' },
    ],
    steps: [
      {
        title: 'Who the men were',
        body: 'The article with the participle marks the men by what had been done to them.',
        lines: [
          { form: 'οἱ ἄνδρες οἱ ἀπεσταλμένοι ὑπὸ τοῦ Κορνηλίου', sound: 'hoy AN-dres hoy a-pe-stal-ME-noy hoo-PO too kor-nay-LEE-oo', gloss: 'the men sent by Cornelius', note: 'ἀπεσταλμένοι is a participle agreeing with ἄνδρες.' },
          { form: 'διερωτήσαντες τὴν οἰκίαν τοῦ Σίμωνος', sound: 'dee-e-ro-TAY-san-tes tayn oy-KEE-an too SEE-mo-nos', gloss: 'having inquired for the house of Simon' },
          { form: 'ἐπέστησαν ἐπὶ τὸν πυλῶνα', sound: 'e-PE-stay-san e-PEE ton poo-LO-na', gloss: 'they stood at the gate', note: 'ἐπέστησαν is the main verb.' },
        ],
      },
      {
        title: 'The Spirit\'s command',
        body: 'The Spirit gives a series of imperatives and a reason introduced by ὅτι.',
        lines: [
          { form: 'ἀναστὰς κατάβηθι', sound: 'a-na-STAS ka-TA-bay-thee', gloss: 'having risen, go down', note: 'κατάβηθι is an imperative.' },
          { form: 'πορεύου σὺν αὐτοῖς μηδὲν διακρινόμενος', sound: 'po-REH-oo soon ow-TOIS may-DEN di-a-kri-NO-me-nos', gloss: 'go with them, doubting nothing' },
          { form: 'ὅτι ἐγὼ ἀπέσταλκα αὐτούς', sound: 'HO-tee e-GO a-PE-stal-ka ow-TOOCE', gloss: 'because I have sent them', note: 'ἀπέσταλκα is the verb inside the ὅτι clause; the main verbs are the imperatives.' },
        ],
      },
      {
        title: 'Peter\'s question',
        body: 'Peter identifies himself with a relative clause and asks the reason.',
        lines: [
          { form: 'ἰδοὺ ἐγώ εἰμι ὃν ζητεῖτε', sound: 'ee-DOO e-GO EE-mee hon dzay-TEE-te', gloss: 'Behold, I am the one you seek', note: 'ζητεῖτε is inside the relative clause.' },
          { form: 'τίς ἡ αἰτία δι᾽ ἣν πάρεστε', sound: 'tis hay ahee-TEE-a dee HAYN PA-res-te', gloss: 'what is the reason for which you are here', note: 'πάρεστε is the main verb of the question.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Acts 10:17?', answer: 'ἐπέστησαν, \'they stood\', is the main verb.' },
      { prompt: 'What does the Spirit tell Peter to do in verse 20?', answer: 'The Spirit commands κατάβηθι and πορεύου, \'go down\' and \'go\', with no doubting.' },
    ],
  },
  {
    slug: 'acts-10-24',
    title: 'Cornelius meets Peter at Caesarea',
    aim: 'Notice how a periphrastic imperfect and a participle clause describe what Cornelius was doing.',
    practices: ['Find the main verb of Acts 10:24 and the participle that goes with it.', 'Say what Peter says about himself in verse 26.'],
    passage: { reference: 'Acts 10:24–33', href: '/word/read?book=Acts&chapter=10' },
    status: 'ready',
    notes: [
      { title: 'A participle with ἦν', body: 'In Acts 10:24 the form ἦν with the participle προσδοκῶν describes Cornelius as expecting them. The main verb of the sentence is εἰσῆλθεν, \'he entered\'. The participle clause συγκαλεσάμενος tells what Cornelius had done.' },
    ],
    steps: [
      {
        title: 'Arrival and expectation',
        body: 'The finite verb reports the arrival; the participle with ἦν reports the waiting.',
        lines: [
          { form: 'εἰσῆλθεν εἰς τὴν Καισάρειαν', sound: 'is-AYL-then ice tayn kahee-SAR-ee-an', gloss: 'he entered into Caesarea', note: 'εἰσῆλθεν is the main verb.' },
          { form: 'ἦν προσδοκῶν αὐτοὺς', sound: 'ayn pros-do-KON ow-TOOCE', gloss: 'was expecting them', note: 'ἦν with the participle describes his state.' },
          { form: 'συγκαλεσάμενος τοὺς συγγενεῖς αὐτοῦ', sound: 'soong-ka-le-SA-me-nos tooce soong-ghe-NICE ow-TOO', gloss: 'having called together his relatives' },
        ],
      },
      {
        title: 'The meeting',
        body: 'Participles report the actions that lead up to the main verb προσεκύνησεν.',
        lines: [
          { form: 'συναντήσας αὐτῷ ὁ Κορνήλιος', sound: 'soo-nan-TAY-sas ow-TO ho kor-NAY-lee-os', gloss: 'Cornelius, having met him' },
          { form: 'πεσὼν ἐπὶ τοὺς πόδας', sound: 'pe-SON e-PEE tooce PO-das', gloss: 'having fallen at the feet' },
          { form: 'προσεκύνησεν', sound: 'pro-se-KOO-nay-sen', gloss: 'he worshiped', note: 'προσεκύνησεν is the main verb.', href: '/lexicon/G4352' },
        ],
      },
      {
        title: 'Peter\'s answer',
        body: 'Peter lifts him and speaks with an imperative and a statement about himself.',
        lines: [
          { form: 'ἤγειρεν αὐτὸν λέγων', sound: 'AY-ghee-ren ow-TON LE-gon', gloss: 'he lifted him up, saying' },
          { form: 'ἀνάστηθι', sound: 'a-NA-stay-thee', gloss: 'rise up', note: 'ἀνάστηθι is an imperative.', href: '/lexicon/G450' },
          { form: 'καὶ ἐγὼ αὐτὸς ἄνθρωπός εἰμι', sound: 'kahee e-GO ow-TOS AN-thro-pos EE-mee', gloss: 'I too am myself a man', note: 'εἰμι is the main verb of the statement.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Acts 10:24?', answer: 'εἰσῆλθεν, \'he entered\', is the main verb.' },
      { prompt: 'How does Peter describe himself in verse 26?', answer: 'He says ἐγὼ αὐτὸς ἄνθρωπός εἰμι, \'I am myself a man\'.' },
    ],
  },
  {
    slug: 'acts-10-34',
    title: 'Peter opens his mouth and speaks of God\'s impartiality',
    aim: 'Recognise a genitive phrase with ἐπί and read the main verb outside ὅτι.',
    practices: ['Say ἐπ᾽ ἀληθείας aloud and give its sense.', 'Find the main verb in 10:34 and the verb inside ὅτι.'],
    passage: { reference: 'Acts 10:34–43', href: '/word/read?book=Acts&chapter=10' },
    status: 'ready',
    notes: [
      { title: 'A phrase with ἐπί and the genitive', body: 'ἐπ᾽ ἀληθείας is ἐπί with a genitive noun, here meaning \'of a truth\'. The main verb of the sentence is εἶπεν, \'said\'; καταλαμβάνομαι, \'I grasp\', is the verb of the ὅτι clause. Machen treats ἐπί with the genitive as a common phrase marker.' },
    ],
    steps: [
      {
        title: 'The opening phrase',
        body: 'Read the phrase that begins Peter\'s speech.',
        lines: [
          { form: 'ἐπ᾽ ἀληθείας', sound: 'ep a-lay-THEE-as', gloss: 'of a truth', note: 'ἐπί with the genitive' },
          { form: 'καταλαμβάνομαι', sound: 'ka-ta-lam-BA-no-mahee', gloss: 'I grasp', note: 'verb of the ὅτι clause', href: '/lexicon/G2638' },
        ],
      },
      {
        title: 'Inside the ὅτι clause',
        body: 'The clause after ὅτι has its own verb.',
        lines: [
          { form: 'ὅτι οὐκ ἔστιν προσωπολήμπτης ὁ θεός', sound: 'HO-tee ook ES-tin pro-so-po-LAYM-ptace ho the-OS', gloss: 'that God is not one who shows partiality', note: 'ἔστιν is the verb of the ὅτι clause' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Acts 10:34?', answer: 'εἶπεν, \'said\'. καταλαμβάνομαι, \'I grasp\', is the verb of the ὅτι clause.' },
      { prompt: 'What case does ἀληθείας have after ἐπί?', answer: 'The genitive, giving the phrase the sense \'of a truth\'.' },
    ],
  },
  {
    slug: 'acts-10-44',
    title: 'While Peter was still speaking',
    aim: 'Read a genitive absolute and name the main verb that follows it.',
    practices: ['Say λαλοῦντος τοῦ Πέτρου and identify its subject.', 'Point to the main verb ἐπέπεσεν.'],
    passage: { reference: 'Acts 10:44–48', href: '/word/read?book=Acts&chapter=10' },
    status: 'ready',
    notes: [
      { title: 'The genitive absolute', body: 'λαλοῦντος τοῦ Πέτρου is a genitive absolute: a participle and its noun in the genitive, grammatically separate from the main clause. The main verb is ἐπέπεσεν, \'fell\'. Robertson describes this construction as common in narrative.' },
    ],
    steps: [
      {
        title: 'The absolute phrase',
        body: 'The participle and its noun stand in the genitive.',
        lines: [
          { form: 'λαλοῦντος τοῦ Πέτρου', sound: 'la-LOON-tos too PE-troo', gloss: 'while Peter was speaking', note: 'genitive absolute' },
          { form: 'ἐπέπεσεν', sound: 'e-PE-pe-sen', gloss: 'fell', note: 'main verb', href: '/lexicon/G1968' },
        ],
      },
      {
        title: 'Who heard',
        body: 'The participle ἀκούοντας describes the people the Spirit fell upon.',
        lines: [
          { form: 'τοὺς ἀκούοντας τὸν λόγον', sound: 'tooce a-KOO-on-tas ton LO-gon', gloss: 'those hearing the word' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which words form the genitive absolute in 10:44?', answer: 'λαλοῦντος τοῦ Πέτρου, \'while Peter was speaking\'.' },
      { prompt: 'What is the main verb of the sentence?', answer: 'ἐπέπεσεν, \'fell\'.' },
    ],
  },
  {
    slug: 'acts-11-1',
    title: 'The apostles and brothers hear',
    aim: 'Read a participle phrase that describes the brothers and find the verb of the ὅτι clause.',
    practices: ['Say οἱ ὄντες κατὰ τὴν Ἰουδαίαν and give its sense.', 'Name the verb inside the ὅτι clause.'],
    passage: { reference: 'Acts 11:1–8', href: '/word/read?book=Acts&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'A participle as a description', body: 'οἱ ὄντες κατὰ τὴν Ἰουδαίαν uses the participle of εἰμί to describe the brothers: \'those being in Judea\'. The main verb of the sentence is Ἤκουσαν, \'they heard\'; the verb ἐδέξαντο stands inside the ὅτι clause. Burton notes that the participle here functions like a relative description.' },
    ],
    steps: [
      {
        title: 'The main verb and its subject',
        body: 'The sentence opens with the verb and names who heard.',
        lines: [
          { form: 'Ἤκουσαν', sound: 'AY-koo-san', gloss: 'they heard', note: 'main verb', href: '/lexicon/G191' },
          { form: 'οἱ ἀπόστολοι καὶ οἱ ἀδελφοὶ', sound: 'hoy a-PO-sto-loy kahee hoy a-del-FOY', gloss: 'the apostles and the brothers' },
        ],
      },
      {
        title: 'The describing phrase',
        body: 'The participle ὄντες with κατά marks where the brothers were.',
        lines: [
          { form: 'οἱ ὄντες κατὰ τὴν Ἰουδαίαν', sound: 'hoy ON-tes ka-TA tayn ee-oo-DAHEE-an', gloss: 'those being in Judea', note: 'participle of εἰμί' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle ὄντες do in 11:1?', answer: 'It describes the brothers as those being in Judea.' },
      { prompt: 'Which verb is inside the ὅτι clause?', answer: 'ἐδέξαντο, \'they received\'.' },
    ],
  },
  {
    slug: 'acts-11-9',
    title: 'What God has cleansed',
    aim: 'Read a relative clause with a neuter plural relative pronoun and an imperative with μή.',
    practices: ['Say ἃ ὁ θεὸς ἐκαθάρισεν and give its sense.', 'Note the force of μὴ κοίνου.'],
    passage: { reference: 'Acts 11:9–18', href: '/word/read?book=Acts&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'The relative ἅ and the prohibition', body: 'ἅ is a neuter plural relative pronoun, \'what things\', and its clause ἃ ὁ θεὸς ἐκαθάρισεν is the object of the imperative. The prohibition σὺ μὴ κοίνου uses μή with a present imperative. Smyth treats μή with the imperative as the usual way to forbid.' },
    ],
    steps: [
      {
        title: 'The relative clause',
        body: 'The relative pronoun is plural and neuter.',
        lines: [
          { form: 'ἃ ὁ θεὸς ἐκαθάρισεν', sound: 'ha ho the-OS e-ka-THA-ree-sen', gloss: 'what God has cleansed', note: 'neuter plural relative' },
        ],
      },
      {
        title: 'The prohibition',
        body: 'The command is negative and addressed to Peter.',
        lines: [
          { form: 'σὺ μὴ κοίνου', sound: 'soo may KOY-noo', gloss: 'you yourself do not call unholy', note: 'μή with present imperative' },
        ],
      },
    ],
    checks: [
      { prompt: 'What number and gender is the relative pronoun ἅ?', answer: 'Neuter plural, \'what things\'.' },
      { prompt: 'Which word makes the command in 11:9 a prohibition?', answer: 'μή, used with the imperative κοίνου.' },
    ],
  },
  {
    slug: 'acts-11-19',
    title: 'A participle describing those who were scattered',
    aim: 'Read a substantival aorist passive participle and find the main verb of its clause.',
    practices: ['Find the participle that names the people in Acts 11:19.', 'Say which verb carries the main statement of that clause.'],
    passage: { reference: 'Acts 11:19–24', href: '/word/read?book=Acts&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'Participle as a noun', body: 'In Acts 11:19 the form διασπαρέντες is an aorist passive participle. It has no article, yet it names the group: those who had been scattered. The main verb of the clause is διῆλθον, passed through. The participle describes the people; the finite verb tells what they did.' },
    ],
    steps: [
      {
        title: 'Identify the participle',
        body: 'The participle agrees with the implied subject of the main verb. Its passive form points back to the scattering.',
        lines: [
          { form: 'διασπαρέντες', sound: 'dee-a-spa-REN-tes', gloss: 'having been scattered', note: 'aorist passive participle, nominative plural', href: '/lexicon/G1289' },
          { form: 'διῆλθον', sound: 'dee-AYL-thon', gloss: 'they passed through', note: 'main verb of the clause', href: '/lexicon/G1330' },
        ],
      },
      {
        title: 'The limiting phrase',
        body: 'The clause narrows the group with a phrase meaning except Jews only.',
        lines: [
          { form: 'Ἰουδαίοις', sound: 'ee-oo-DAHEE-oice', gloss: 'to Jews', href: '/lexicon/G2453' },
          { form: 'μόνον', sound: 'MO-non', gloss: 'only', href: '/lexicon/G3441' },
        ],
      },
    ],
    checks: [
      { prompt: 'In Acts 11:19, which form is the main verb?', answer: 'διῆλθον, passed through, is the finite verb of the clause.' },
      { prompt: 'What does the participle διασπαρέντες do in the sentence?', answer: 'It names the people as those who had been scattered.' },
    ],
  },
  {
    slug: 'acts-11-25',
    title: 'An infinitive of purpose after a verb of motion',
    aim: 'Recognise an aorist infinitive that states the purpose of going out.',
    practices: ['Find the infinitive in Acts 11:25 and say what action it names.', 'Say which finite verb the infinitive depends on.'],
    passage: { reference: 'Acts 11:25–30', href: '/word/read?book=Acts&chapter=11' },
    status: 'ready',
    notes: [
      { title: 'Infinitive expressing purpose', body: 'In Acts 11:25 the verb ἐξῆλθεν, he went out, is followed by the infinitive ἀναζητῆσαι, to seek. The infinitive states the purpose of the going out. It is an aorist infinitive and takes an object in the accusative.' },
    ],
    steps: [
      {
        title: 'The main verb and the infinitive',
        body: 'The finite verb reports the journey; the infinitive reports its aim.',
        lines: [
          { form: 'ἐξῆλθεν', sound: 'ex-AYL-then', gloss: 'he went out', note: 'finite verb', href: '/lexicon/G1831' },
          { form: 'ἀναζητῆσαι', sound: 'a-na-dzay-TAY-sahee', gloss: 'to seek', note: 'aorist infinitive', href: '/lexicon/G327' },
        ],
      },
      {
        title: 'The object of the seeking',
        body: 'The infinitive takes a personal object in the accusative case.',
        lines: [
          { form: 'Σαῦλον', sound: 'SOW-lon', gloss: 'Saul', href: '/lexicon/G4569' },
          { form: 'εἰς Ταρσὸν', sound: 'ice tar-SON', gloss: 'to Tarsus' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the infinitive ἀναζητῆσαι express in Acts 11:25?', answer: 'It states the purpose of Barnabas going out, namely to seek Saul.' },
      { prompt: 'Which verb does the infinitive depend on?', answer: 'It depends on ἐξῆλθεν, he went out.' },
    ],
  },
  {
    slug: 'acts-12-1',
    title: 'An infinitive after a verb of taking in hand',
    aim: 'See how an aorist infinitive completes the sense of a finite verb.',
    practices: ['Find the two verbs in Acts 12:1 that belong together.', 'Say what the infinitive adds to the main verb.'],
    passage: { reference: 'Acts 12:1–5', href: '/word/read?book=Acts&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'Infinitive completing a verb', body: 'In Acts 12:1 the verb ἐπέβαλεν, he put forth, is followed by the infinitive κακῶσαί, to mistreat. The infinitive supplies the action that the main verb points toward. The phrase τὰς χεῖρας stands between them as the object of the main verb.' },
    ],
    steps: [
      {
        title: 'Main verb and its object',
        body: 'The finite verb takes a direct object in the accusative.',
        lines: [
          { form: 'ἐπέβαλεν', sound: 'e-PE-ba-len', gloss: 'he put forth', note: 'finite verb', href: '/lexicon/G1911' },
          { form: 'τὰς χεῖρας', sound: 'tas KHEE-ras', gloss: 'the hands' },
        ],
      },
      {
        title: 'The infinitive',
        body: 'The infinitive names what the putting forth of hands was for.',
        lines: [
          { form: 'κακῶσαί', sound: 'ka-KO-sahee', gloss: 'to mistreat', note: 'aorist infinitive', href: '/lexicon/G2559' },
          { form: 'τινας', sound: 'TEE-nas', gloss: 'some', href: '/lexicon/G5100' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which infinitive follows ἐπέβαλεν in Acts 12:1?', answer: 'κακῶσαί, to mistreat, follows it.' },
      { prompt: 'What is the object of ἐπέβαλεν?', answer: 'τὰς χεῖρας, the hands, is its object.' },
    ],
  },
  {
    slug: 'acts-12-6',
    title: 'A perfect participle describing Peter\'s state',
    aim: 'Read a perfect passive participle and see how it describes a condition at the time of the main verb.',
    practices: ['Find the participle in Acts 12:6 that describes Peter\'s condition.', 'Say which main verb it accompanies.'],
    passage: { reference: 'Acts 12:6–11', href: '/word/read?book=Acts&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'Perfect participle of condition', body: 'In Acts 12:6 the form δεδεμένος is a perfect passive participle, bound. It describes Peter\'s state during the night, alongside the present participle κοιμώμενος, sleeping. The main verb of the clause is ἦν, he was. The participles tell how he was.' },
    ],
    steps: [
      {
        title: 'The main verb and the participles',
        body: 'The finite verb ἦν carries the statement; the participles describe the subject.',
        lines: [
          { form: 'ἦν', sound: 'AYN', gloss: 'he was', note: 'main verb', href: '/lexicon/G1510' },
          { form: 'κοιμώμενος', sound: 'koy-MO-me-nos', gloss: 'sleeping', note: 'present participle', href: '/lexicon/G2837' },
          { form: 'δεδεμένος', sound: 'de-de-ME-nos', gloss: 'bound', note: 'perfect passive participle', href: '/lexicon/G1210' },
        ],
      },
      {
        title: 'The instrument of binding',
        body: 'A dative phrase names the chains.',
        lines: [
          { form: 'ἁλύσεσιν', sound: 'ha-LOO-se-sin', gloss: 'with chains', href: '/lexicon/G254' },
          { form: 'δυσίν', sound: 'doo-SIN', gloss: 'two', href: '/lexicon/G1417' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of participle is δεδεμένος in Acts 12:6?', answer: 'It is a perfect passive participle meaning bound.' },
      { prompt: 'Which form is the main verb of the clause?', answer: 'ἦν, he was, is the main verb.' },
    ],
  },
  {
    slug: 'acts-12-12',
    title: 'A house where many were gathered',
    aim: 'Recognize the aorist active participle and how it relates an action to the main verb.',
    practices: ['Find the participle and its main verb in a short clause.', 'Say the participle\'s action before the main verb.'],
    passage: { reference: 'Acts 12:12–19', href: '/word/read?book=Acts&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'The aorist participle', body: 'An aorist participle names an action that is typically prior to the main verb. In συνιδών τε ἦλθεν the participle συνιδών comes before the main verb ἦλθεν. The participle agrees with its subject in case, number, and gender. Machen treats the aorist participle as prior action.' },
    ],
    steps: [
      {
        title: 'See the participle',
        body: 'The form συνιδών is an aorist active participle, nominative singular masculine. It agrees with the subject of ἦλθεν.',
        lines: [
          { form: 'συνιδών', sound: 'soo-nee-DON', gloss: 'having considered [it]', note: 'aorist active participle, nominative singular masculine', href: '/lexicon/G4894' },
          { form: 'ἦλθεν', sound: 'AYL-then', gloss: 'he came', note: 'main verb, aorist active indicative', href: '/lexicon/G2064' },
        ],
      },
      {
        title: 'See the gathered group',
        body: 'The phrase ἱκανοὶ συνηθροισμένοι καὶ προσευχόμενοι describes the people in the house. The participle συνηθροισμένοι is perfect passive, and προσευχόμενοι is present middle.',
        lines: [
          { form: 'ἱκανοὶ', sound: 'hee-ka-NOY', gloss: 'many', href: '/lexicon/G2425' },
          { form: 'συνηθροισμένοι', sound: 'soo-nay-throy-SME-noy', gloss: 'gathered together', note: 'perfect passive participle', href: '/lexicon/G4867' },
          { form: 'προσευχόμενοι', sound: 'pro-syoo-KHO-me-noy', gloss: 'praying', note: 'present middle participle', href: '/lexicon/G4336' },
        ],
      },
    ],
    checks: [
      { prompt: 'In συνιδών τε ἦλθεν, which form is the main verb?', answer: 'ἦλθεν is the main verb, and συνιδών is the participle that comes before it.' },
      { prompt: 'What does the participle συνηθροισμένοι describe?', answer: 'It describes the many people as gathered together in the house.' },
    ],
  },
  {
    slug: 'acts-12-20',
    title: 'Herod speaks and the word grows',
    aim: 'Notice two imperfect verbs in a row and how they describe continuing action.',
    practices: ['Identify the imperfect tense by its endings.', 'Contrast continuing action with a single event.'],
    passage: { reference: 'Acts 12:20–25', href: '/word/read?book=Acts&chapter=12' },
    status: 'ready',
    notes: [
      { title: 'The imperfect for continuing action', body: 'The imperfect tense often presents an action as ongoing or repeated in past time. In ὁ δὲ δῆμος ἐπεφώνει the imperfect ἐπεφώνει presents the crowd\'s cry as continuing. In ὁ λόγος τοῦ θεοῦ ηὔξανεν καὶ ἐπληθύνετο both imperfects present the word as continuing to grow and multiply. Robertson notes that the imperfect views the action as in progress.' },
    ],
    steps: [
      {
        title: 'Hear the crowd\'s continuing cry',
        body: 'The imperfect ἐπεφώνει is third singular and agrees with ὁ δῆμος. The cry is presented as ongoing.',
        lines: [
          { form: 'ὁ δὲ δῆμος ἐπεφώνει', sound: 'ho de DAY-mos e-pe-FO-nee', gloss: 'and the people were crying out', note: 'ἐπεφώνει is imperfect active indicative' },
          { form: 'θεοῦ φωνὴ καὶ οὐκ ἀνθρώπου', sound: 'the-OO fo-NAY kahee ook an-THRO-poo', gloss: 'of a god is the voice, and not of a man', note: 'the genitives θεοῦ and ἀνθρώπου depend on φωνή' },
        ],
      },
      {
        title: 'Hear the word growing',
        body: 'Two imperfect verbs follow one another: ηὔξανεν and ἐπληθύνετο. Both are third singular and agree with ὁ λόγος.',
        lines: [
          { form: 'καὶ ἐπληθύνετο', sound: 'kahee e-play-THOO-ne-to', gloss: 'and was being multiplied', note: 'ἐπληθύνετο is imperfect passive indicative' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense are ἐπεφώνει, ηὔξανεν, and ἐπληθύνετο?', answer: 'All three are imperfect, presenting continuing action in past time.' },
      { prompt: 'Which two verbs describe the word of God in verse 24?', answer: 'ηὔξανεν and ἐπληθύνετο, both imperfect and both agreeing with ὁ λόγος.' },
    ],
  },
]
