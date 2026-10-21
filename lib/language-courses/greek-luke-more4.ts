import type { CourseLesson } from './types'

export const greekLukeMore4Lessons: CourseLesson[] = [
  {
    slug: 'luke-more4-14-1',
    title: 'Asking whether it is lawful on the sabbath',
    aim: 'Learn to read a yes-or-no question built on ἔξεστιν with a dative of time.',
    practices: ['Say the question aloud with the stress on EX-es-tin.', 'Point to the dative σαββάτῳ and say what it marks.'],
    passage: { reference: 'Luke 14:1–6', href: '/word/read?book=Luke&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'A question with ἔξεστιν', body: 'ἔξεστιν means "it is lawful." With a dative it names the one for whom or the time at which something is lawful. Here τῷ σαββάτῳ is the time: on the sabbath. The question has no interrogative word; the verb itself carries the question, so English supplies "Is it." Machen treats such dative uses briefly.' },
    ],
    steps: [
      {
        title: 'Hear the question',
        body: 'The sentence opens with the participle ἀποκριθεὶς and its main verb εἶπεν. The question itself is short.',
        lines: [
          { form: 'ἀποκριθεὶς', sound: 'a-po-kree-THICE', gloss: 'answering', note: 'a participle, not the main verb', href: '/lexicon/G611' },
          { form: 'εἶπεν', sound: 'EE-pen', gloss: 'he said', note: 'the main verb', href: '/lexicon/G2036' },
        ],
      },
      {
        title: 'The question and its dative',
        body: 'ἔξεστιν stands first. τῷ σαββάτῳ tells when.',
        lines: [
          { form: 'ἔξεστιν', sound: 'EX-es-tin', gloss: 'is it lawful', href: '/lexicon/G1832' },
          { form: 'τῷ σαββάτῳ', sound: 'to sa-BBA-to', gloss: 'on the sabbath', note: 'dative of time' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the dative τῷ σαββάτῳ add to the question?', answer: 'It names the time: on the sabbath.' },
      { prompt: 'Which word makes the sentence a question?', answer: 'ἔξεστιν, "is it lawful," carries the question without a separate interrogative word.' },
    ],
  },
  {
    slug: 'luke-more4-14-7',
    title: 'When you are invited, take the last place',
    aim: 'Learn how ὅταν with a subjunctive verb states an indefinite future time.',
    practices: ['Read ὅταν κληθῇς aloud and name the mood of κληθῇς.', 'Find the imperative that answers the ὅταν clause.'],
    passage: { reference: 'Luke 14:7–11', href: '/word/read?book=Luke&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'ὅταν with the subjunctive', body: 'ὅταν means "whenever" or "when" and takes a subjunctive verb. The clause does not name a past event; it sets a possible future occasion. In ὅταν κληθῇς the verb is aorist passive subjunctive, "when you may be invited." The command that follows is a prohibition, μὴ κατακλιθῇς. Burton describes ὅταν with the subjunctive in this way.' },
    ],
    steps: [
      {
        title: 'The time clause',
        body: 'The clause begins with ὅταν and ends with the subjunctive verb.',
        lines: [
          { form: 'ὅταν', sound: 'HO-tan', gloss: 'when', href: '/lexicon/G3752' },
          { form: 'κληθῇς', sound: 'klay-THACE', gloss: 'you may be invited', note: 'aorist passive subjunctive', href: '/lexicon/G2564' },
        ],
      },
      {
        title: 'The command',
        body: 'The main clause is a prohibition with μή and an aorist passive subjunctive, then a reason with μήποτε.',
        lines: [
          { form: 'μὴ κατακλιθῇς', sound: 'may ka-ta-klee-THACE', gloss: 'do not recline' },
          { form: 'εἰς τὴν πρωτοκλισίαν', sound: 'ice tayn pro-to-klee-SEE-an', gloss: 'in the first place' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood follows ὅταν here?', answer: 'The subjunctive, as in κληθῇς.' },
      { prompt: 'Does ὅταν κληθῇς describe a past event?', answer: 'No, it sets a possible future occasion, "when you may be invited."' },
    ],
  },
  {
    slug: 'luke-more4-14-12',
    title: 'Whom to call to a feast',
    aim: 'Learn to read a μή prohibition with present imperative and the μηδέ series that continues it.',
    practices: ['Read μὴ φώνει and name the mood of φώνει.', 'List the four groups joined by μηδέ.'],
    passage: { reference: 'Luke 14:12–14', href: '/word/read?book=Luke&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Prohibition and the μηδέ series', body: 'μή with a present imperative forbids an ongoing practice: μὴ φώνει, "do not call." The same prohibition is carried on by μηδέ, "nor," before each further object. The objects are all accusative plurals: φίλους, ἀδελφούς, συγγενεῖς, γείτονας. The positive command comes in the next verse with κάλει.' },
    ],
    steps: [
      {
        title: 'The prohibition',
        body: 'The ὅταν clause sets the occasion; the prohibition is the main clause.',
        lines: [
          { form: 'ὅταν ποιῇς', sound: 'HO-tan po-YAYS', gloss: 'when you may make', note: 'subjunctive after ὅταν' },
          { form: 'μὴ φώνει', sound: 'may FO-nee', gloss: 'do not call', note: 'present imperative with μή' },
        ],
      },
      {
        title: 'The μηδέ series',
        body: 'Each μηδέ adds another group not to be called.',
        lines: [
          { form: 'τοὺς φίλους σου', sound: 'tooce FEE-looce soo', gloss: 'your friends' },
          { form: 'μηδὲ τοὺς ἀδελφούς σου', sound: 'may-DE tooce a-del-FOOCE soo', gloss: 'nor your brothers' },
          { form: 'μηδὲ γείτονας πλουσίους', sound: 'may-DE GHEE-to-nas ploo-SEE-ooce', gloss: 'nor rich neighbours' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does μή with the present imperative φώνει forbid?', answer: 'It forbids the practice of calling these guests.' },
      { prompt: 'What word carries the prohibition forward to each new group?', answer: 'μηδέ, "nor."' },
    ],
  },
  {
    slug: 'luke-more4-14-15',
    title: 'Blessed is the one who will eat bread in the kingdom',
    aim: 'Learn to read a future verb inside a relative clause and find the main verb outside it.',
    practices: ['Read the whole sentence and name the main verb.', 'Say what φάγεται means and who its subject is.'],
    passage: { reference: 'Luke 14:15–20', href: '/word/read?book=Luke&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'A verb inside a relative clause', body: 'The sentence begins with the participle Ἀκούσας and its main verb εἶπεν. In the quoted words μακάριος is the predicate and φάγεται is its verb, future middle, "will eat." Smyth notes that a predicate adjective can stand without an expressed copula in this way.' },
    ],
    steps: [
      {
        title: 'The main clause',
        body: 'The participle sets the occasion; εἶπεν is the main verb.',
        lines: [
          { form: 'Ἀκούσας', sound: 'a-KOO-sas', gloss: 'having heard', note: 'a participle', href: '/lexicon/G191' },
          { form: 'εἶπεν', sound: 'EE-pen', gloss: 'he said', note: 'the main verb', href: '/lexicon/G2036' },
        ],
      },
      {
        title: 'The blessing and its verb',
        body: 'μακάριος is the predicate and φάγεται is its verb.',
        lines: [
          { form: 'μακάριος', sound: 'ma-KA-ree-os', gloss: 'blessed', href: '/lexicon/G3107' },
          { form: 'φάγεται', sound: 'FA-ghe-tahee', gloss: 'will eat', note: 'future middle', href: '/lexicon/G5315' },
          { form: 'ἐν τῇ βασιλείᾳ τοῦ θεοῦ', sound: 'en tay ba-see-LEE-a too the-OO', gloss: 'in the kingdom of God' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of the sentence?', answer: 'εἶπεν, "he said."' },
      { prompt: 'What is the verb of the blessing μακάριος?', answer: 'φάγεται, "will eat," is the verb of the blessing.' },
    ],
  },
  {
    slug: 'luke-more4-14-21',
    title: 'A command to bring in the poor',
    aim: 'Learn to recognize and use the aorist imperative for a direct command.',
    practices: ['Identify the aorist imperative forms in the verse.', 'Practice giving a simple command using an aorist imperative.'],
    passage: { reference: 'Luke 14:21–24', href: '/word/read?book=Luke&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'The aorist imperative', body: 'The aorist imperative gives a direct command to do something. In this verse, the master tells his servant, \'ἔξελθε\' (go out) and \'εἰσάγαγε\' (bring in). Both are aorist imperatives. The aorist tense here views the action as a whole, without focusing on its duration. Machen notes that the aorist imperative is common for specific commands.' },
    ],
    steps: [
      {
        title: 'Hear the command',
        body: 'The master gives two clear commands to his servant.',
        lines: [
          { form: 'ἔξελθε', sound: 'EX-el-the', gloss: 'go out', note: 'Aorist imperative, 2nd person singular.', href: '/lexicon/G1831' },
          { form: 'εἰσάγαγε', sound: 'is-A-ga-ghe', gloss: 'bring in', note: 'Aorist imperative, 2nd person singular.', href: '/lexicon/G1521' },
        ],
      },
      {
        title: 'The command\'s purpose',
        body: 'The servant is told to bring in the poor, crippled, blind, and lame.',
        lines: [
          { form: 'τοὺς πτωχοὺς', sound: 'tooce pto-KHOOCE', gloss: 'the poor', note: 'Accusative plural, direct object of εἰσάγαγε.' },
          { form: 'καὶ ἀναπείρους καὶ τυφλοὺς καὶ χωλοὺς', sound: 'kahee a-na-PEE-rooce kahee toof-LOOCE kahee kho-LOOCE', gloss: 'and crippled and blind and lame', note: 'All accusative plural adjectives.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is the verb ἔξελθε?', answer: 'It is an aorist imperative, used for a direct command.' },
      { prompt: 'Which word is the direct object of εἰσάγαγε?', answer: 'τοὺς πτωχοὺς καὶ ἀναπείρους καὶ τυφλοὺς καὶ χωλούς.' },
    ],
  },
  {
    slug: 'luke-more4-14-25',
    title: 'Conditions for discipleship',
    aim: 'Learn to recognize and use the present general condition with εἰ and the indicative.',
    practices: ['Identify the condition in the verse.', 'Practice forming a present general condition.'],
    passage: { reference: 'Luke 14:25–27', href: '/word/read?book=Luke&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Present general condition', body: 'A present general condition uses εἰ with the present indicative in both the protasis (if clause) and apodosis (then clause). It states a general truth. In this verse, \'εἴ τις ἔρχεται πρός με\' (if anyone comes to me) is the protasis, and \'οὐ δύναται εἶναί μου μαθητής\' (he is not able to be my disciple) is the apodosis. Burton describes this as a condition of fact or general truth.' },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'Jesus states a general condition about coming to him.',
        lines: [
          { form: 'εἴ τις ἔρχεται', sound: 'ay ER-khe-tahee', gloss: 'if anyone comes', note: 'Protasis of a present general condition.' },
          { form: 'οὐ δύναται εἶναί μου μαθητής', sound: 'oo DOO-na-tahee EE-nahee moo ma-thay-TACE', gloss: 'he is not able to be my disciple', note: 'Apodosis, present indicative.' },
        ],
      },
      {
        title: 'The requirement',
        body: 'The condition includes hating one\'s family and even one\'s own life.',
        lines: [
          { form: 'οὐ μισεῖ τὸν πατέρα ἑαυτοῦ καὶ τὴν μητέρα', sound: 'oo mee-SEE ton pa-TE-ra he-ow-TOO kahee tayn may-TE-ra', gloss: 'he does not hate his own father and mother', note: 'Present indicative in the protasis.' },
          { form: 'ἔτι τε καὶ τὴν ψυχὴν ἑαυτοῦ', sound: 'ET-ee te kahee tayn psoo-KHAYN he-owt-OO', gloss: 'yes, and even his own life', note: 'Accusative object of μισεῖ.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of condition is εἴ τις ἔρχεται πρός με?', answer: 'It is a present general condition, using εἰ with the present indicative.' },
      { prompt: 'What is the apodosis of the condition?', answer: 'οὐ δύναται εἶναί μου μαθητής.' },
    ],
  },
  {
    slug: 'luke-more4-14-28',
    title: 'Counting the cost',
    aim: 'Learn to recognize and use the aorist participle for antecedent action.',
    practices: ['Identify the aorist participle in the verse.', 'Practice using an aorist participle to show prior action.'],
    passage: { reference: 'Luke 14:28–33', href: '/word/read?book=Luke&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Aorist participle', body: 'The aorist participle often indicates action that precedes the main verb. In this verse, \'καθίσας\' (having sat down) is an aorist participle that describes action done before the main verb \'ψηφίζει\' (he counts). Robertson notes that the aorist participle is commonly used for antecedent action.' },
    ],
    steps: [
      {
        title: 'The participle',
        body: 'The builder first sits down, then counts the cost.',
        lines: [
          { form: 'καθίσας', sound: 'ka-THEE-sas', gloss: 'having sat down', note: 'Aorist participle, nominative singular masculine.', href: '/lexicon/G2523' },
          { form: 'ψηφίζει', sound: 'psay-FEE-dzee', gloss: 'he counts', note: 'Main verb, present indicative.', href: '/lexicon/G5585' },
        ],
      },
      {
        title: 'The purpose',
        body: 'The counting is to see if he has enough to finish.',
        lines: [
          { form: 'εἰ ἔχει τὰ εἰς ἀπαρτισμόν', sound: 'ee EKH-ee ta ice a-par-tis-MON', gloss: 'whether he has enough to complete it', note: 'Indirect question with εἰ.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the aorist participle καθίσας indicate?', answer: 'It indicates action that precedes the main verb ψηφίζει.' },
      { prompt: 'What is the main verb in the clause with καθίσας?', answer: 'ψηφίζει.' },
    ],
  },
  {
    slug: 'luke-more4-14-34',
    title: 'Salt that loses its taste',
    aim: 'Learn to recognize and use the future passive indicative.',
    practices: ['Identify the future passive forms in the verse.', 'Practice forming a future passive indicative.'],
    passage: { reference: 'Luke 14:34–35', href: '/word/read?book=Luke&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Future passive indicative', body: 'The future passive indicative describes an action that will be done to the subject in the future. In this verse, \'ἀρτυθήσεται\' (will it be seasoned?) is a future passive indicative. The passive voice means the subject receives the action. Smyth notes that the future passive is formed with the passive suffix -θησ-.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'Jesus asks how salt can be seasoned if it loses its taste.',
        lines: [
          { form: 'ἐν τίνι ἀρτυθήσεται', sound: 'en TEE-nee ar-too-THAY-se-tahee', gloss: 'with what will it be seasoned?', note: 'Future passive indicative, 3rd person singular.' },
        ],
      },
      {
        title: 'The condition',
        body: 'The condition is that salt becomes tasteless.',
        lines: [
          { form: 'τὸ ἅλας μωρανθῇ', sound: 'to HA-las mo-ran-THAY', gloss: 'the salt becomes tasteless', note: 'Aorist passive subjunctive in a conditional clause.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and voice is ἀρτυθήσεται?', answer: 'It is future passive indicative.' },
      { prompt: 'What does the passive voice indicate here?', answer: 'It indicates that the salt would receive the action of being seasoned.' },
    ],
  },
  {
    slug: 'luke-more4-15-1',
    title: 'Were drawing near to him',
    aim: 'Read a Greek imperfect and see who was coming to Jesus.',
    practices: ['Say the imperfect Ἦσαν aloud and give its gloss.', 'Find the two groups named with the article.'],
    passage: { reference: 'Luke 15:1–3', href: '/word/read?book=Luke&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'The imperfect', body: 'Ἦσαν is imperfect of εἰμί, here glossed \'Were\'. The imperfect describes action going on in past time. The main verb of verse 1 is Ἦσαν; the participle ἐγγίζοντες and the infinitive ἀκούειν depend on it.' },
    ],
    steps: [
      {
        title: 'Hear the opening verb',
        body: 'The sentence begins with the verb. Its sound is AY-san.',
        lines: [
          { form: 'Ἦσαν', sound: 'AY-san', gloss: 'Were', note: 'Imperfect of εἰμί, third person plural.', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'Who was drawing near',
        body: 'The participle ἐγγίζοντες agrees with the subject, the tax collectors and sinners.',
        lines: [
          { form: 'ἐγγίζοντες', sound: 'eng-GHIDZ-on-tes', gloss: 'drawing near', href: '/lexicon/G1448' },
          { form: 'οἱ τελῶναι', sound: 'hoy te-LO-nahee', gloss: 'the tax collectors' },
          { form: 'οἱ ἁμαρτωλοὶ', sound: 'hoy ha-mar-to-LOY', gloss: 'the sinners' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is Ἦσαν, and what does it add to the sentence?', answer: 'It is imperfect, describing the past action as ongoing: they were drawing near.' },
      { prompt: 'Which word is the main verb of verse 1?', answer: 'Ἦσαν, \'Were\', with the participle and infinitive depending on it.' },
    ],
  },
  {
    slug: 'luke-more4-15-4',
    title: 'Until he may find it',
    aim: 'Notice a purpose clause with ἕως and a subjunctive verb.',
    practices: ['Read the clause ἕως εὕρῃ αὐτό aloud.', 'Name the main verb that the clause depends on.'],
    passage: { reference: 'Luke 15:4–7', href: '/word/read?book=Luke&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'ἕως with the subjunctive', body: 'ἕως means \'until\'. With a subjunctive verb it marks the goal toward which the action moves. Here εὕρῃ is aorist subjunctive, \'he may find\'. The main verb is πορεύεται, \'goes\'; the ἕως clause tells how far the going goes.' },
    ],
    steps: [
      {
        title: 'The main verb',
        body: 'The shepherd\'s action is stated first; the search clause follows.',
        lines: [
          { form: 'πορεύεται', sound: 'po-REH-oo-tai', gloss: 'goes', href: '/lexicon/G4198' },
          { form: 'ἐπὶ τὸ ἀπολωλὸς', sound: 'e-PEE to a-po-lo-LOS', gloss: 'after the one having been lost' },
        ],
      },
      {
        title: 'The goal clause',
        body: 'ἕως introduces the point at which the going stops.',
        lines: [
          { form: 'ἕως', sound: 'HE-os', gloss: 'until', href: '/lexicon/G2193' },
          { form: 'εὕρῃ', sound: 'HYOO-ray', gloss: 'he may find', note: 'Aorist subjunctive after ἕως.', href: '/lexicon/G2147' },
          { form: 'αὐτό', sound: 'ow-TO', gloss: 'it', href: '/lexicon/G846' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἕως with εὕρῃ express here?', answer: 'It marks the goal of the going: he goes until he finds it.' },
      { prompt: 'Which verb is the main verb, and which is subordinate?', answer: 'πορεύεται is main; εὕρῃ is subjunctive inside the ἕως clause.' },
    ],
  },
  {
    slug: 'luke-more4-15-8',
    title: 'If she may lose one drachma',
    aim: 'Meet ἐάν with a subjunctive verb in a conditional clause.',
    practices: ['Say ἐὰν ἀπολέσῃ and give its gloss.', 'Point to the main verb that follows the condition.'],
    passage: { reference: 'Luke 15:8–10', href: '/word/read?book=Luke&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'ἐάν with the subjunctive', body: 'ἐάν means \'if\' and takes a subjunctive verb. ἀπολέσῃ is aorist subjunctive, \'she may lose\'. The condition is stated, then the main verb ἅπτει, \'she lights\', follows. Machen treats ἐάν clauses of this kind under conditional sentences.' },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'The woman\'s possible loss is put as a subjunctive clause.',
        lines: [
          { form: 'ἐὰν', sound: 'e-AN', gloss: 'if', href: '/lexicon/G1437' },
          { form: 'ἀπολέσῃ', sound: 'a-po-LE-say', gloss: 'she may lose', note: 'Aorist subjunctive after ἐάν.', href: '/lexicon/G622' },
          { form: 'δραχμὴν μίαν', sound: 'dra-KHMAYN MEE-an', gloss: 'one drachma' },
        ],
      },
      {
        title: 'The main verb',
        body: 'After the condition the question\'s main verb appears.',
        lines: [
          { form: 'ἅπτει', sound: 'HAP-tee', gloss: 'she lights', href: '/lexicon/G681' },
          { form: 'λύχνον', sound: 'LOO-khnon', gloss: 'a lamp', href: '/lexicon/G3088' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood follows ἐάν here, and what is the verb?', answer: 'The subjunctive: ἀπολέσῃ, \'she may lose\'.' },
      { prompt: 'What is the main verb of the question?', answer: 'ἅπτει, \'she lights\', which follows the conditional clause.' },
    ],
  },
  {
    slug: 'luke-more4-15-11',
    title: 'A certain man had two sons',
    aim: 'See an indefinite τις and an imperfect of ἔχω.',
    practices: ['Read ἄνθρωπός τις εἶχεν aloud.', 'Give the gloss of the imperfect εἶχεν.'],
    passage: { reference: 'Luke 15:11–13', href: '/word/read?book=Luke&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Indefinite τις', body: 'τις makes a noun indefinite: ἄνθρωπός τις is \'a certain man\'. The verb εἶχεν is imperfect of ἔχω, \'had\', describing a state in past time. The main verb of the sentence is εἶχεν.' },
    ],
    steps: [
      {
        title: 'The opening phrase',
        body: 'The subject is introduced with an indefinite pronoun.',
        lines: [
          { form: 'ἄνθρωπός τις', sound: 'AN-thro-pos tis', gloss: 'a certain man' },
          { form: 'εἶχεν', sound: 'EE-khen', gloss: 'had', note: 'Imperfect of ἔχω.', href: '/lexicon/G2192' },
        ],
      },
      {
        title: 'The object',
        body: 'The number and noun complete the clause.',
        lines: [
          { form: 'δύο υἱούς', sound: 'hwee-OOS', gloss: 'two sons' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does τις add to ἄνθρωπος?', answer: 'It makes the noun indefinite: \'a certain man\'.' },
      { prompt: 'What tense is εἶχεν and what does it mean?', answer: 'It is imperfect of ἔχω, meaning \'had\' as an ongoing past state.' },
    ],
  },
  {
    slug: 'luke-more4-15-14',
    title: 'A famine and a beginning',
    aim: 'Read two aorist verbs and one infinitive in a short narrative sentence.',
    practices: ['Say the syllables of ἤρξατο aloud with stress on the first syllable.', 'Match each verb form to its gloss.'],
    passage: { reference: 'Luke 15:14–16', href: '/word/read?book=Luke&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Aorist verbs in sequence', body: 'ἐγένετο and ἤρξατο are both aorist forms. They report events in order: a famine arose, then he began. The infinitive ὑστερεῖσθαι completes ἤρξατο.' },
    ],
    steps: [
      {
        title: 'Hear the famine clause',
        body: 'The subject λιμὸς follows its verb. Read the phrase as one unit.',
        lines: [
          { form: 'ἐγένετο', sound: 'e-GHE-ne-to', gloss: 'there arose', href: '/lexicon/G1096' },
          { form: 'λιμὸς', sound: 'lee-MOS', gloss: 'a famine', href: '/lexicon/G3042' },
          { form: 'κατὰ τὴν χώραν ἐκείνην', sound: 'ka-TA tayn KHO-ran e-KEE-nayn', gloss: 'throughout that country' },
        ],
      },
      {
        title: 'Hear the beginning',
        body: 'ἤρξατο takes a complementary infinitive.',
        lines: [
          { form: 'ἤρξατο', sound: 'AYR-xa-to', gloss: 'began', href: '/lexicon/G757' },
          { form: 'ὑστερεῖσθαι', sound: 'hoo-ste-REE-sthahee', gloss: 'to be in need', href: '/lexicon/G5302' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἤρξατο mean here?', answer: 'It means began and is followed by the infinitive to be in need.' },
      { prompt: 'Which word is the subject of ἐγένετο?', answer: 'λιμὸς, a famine, is the subject.' },
    ],
  },
  {
    slug: 'luke-more4-15-17',
    title: 'Coming to himself',
    aim: 'Notice a participle that sets the scene before the main verb.',
    practices: ['Read ἐλθὼν and ἀναστὰς as scene-setting words.', 'Find the main verb in each clause.'],
    passage: { reference: 'Luke 15:17–20', href: '/word/read?book=Luke&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Aorist participle before the main verb', body: 'ἐλθὼν and ἀναστὰς are aorist participles. They describe an action done first, before the main verb that follows. The main verbs here are ἀπόλλυμαι and πορεύσομαι.' },
    ],
    steps: [
      {
        title: 'The scene set',
        body: 'The participle agrees with the subject of the main clause.',
        lines: [
          { form: 'εἰς ἑαυτὸν δὲ ἐλθὼν', sound: 'ice he-ow-TON de el-THON', gloss: 'having come to himself' },
          { form: 'ἀπόλλυμαι', sound: 'a-POL-loo-mahee', gloss: 'I am perishing', href: '/lexicon/G622' },
        ],
      },
      {
        title: 'Rising to go',
        body: 'ἀναστὰς comes before the future verb πορεύσομαι.',
        lines: [
          { form: 'ἀναστὰς', sound: 'a-na-STAS', gloss: 'having risen up', href: '/lexicon/G450' },
          { form: 'πορεύσομαι', sound: 'po-RYOO-so-mahee', gloss: 'I will go', href: '/lexicon/G4198' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle ἐλθὼν add to the sentence?', answer: 'It tells what happened first, before the main verb am perishing.' },
      { prompt: 'Which verb is the main verb after ἀναστὰς?', answer: 'πορεύσομαι, I will go.' },
    ],
  },
  {
    slug: 'luke-more4-15-21',
    title: 'Commands to the servants',
    aim: 'Read three aorist imperatives in a row.',
    practices: ['Say each imperative with stress marked.', 'Note that all three are plural commands.'],
    passage: { reference: 'Luke 15:21–24', href: '/word/read?book=Luke&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Aorist imperatives', body: 'ἐξενέγκατε, ἐνδύσατε, and δότε are aorist imperatives, all plural. They give direct orders to the servants. Machen treats this form as a simple command.' },
    ],
    steps: [
      {
        title: 'Three orders',
        body: 'Each verb is a single command addressed to more than one servant.',
        lines: [
          { form: 'ἐξενέγκατε', sound: 'ex-e-NENG-ka-te', gloss: 'do bring out', href: '/lexicon/G1627' },
          { form: 'ἐνδύσατε', sound: 'en-DOO-sa-te', gloss: 'do clothe', href: '/lexicon/G1746' },
          { form: 'δότε', sound: 'DO-te', gloss: 'do give', href: '/lexicon/G1325' },
        ],
      },
      {
        title: 'What is brought',
        body: 'The objects follow the commands.',
        lines: [
          { form: 'στολὴν τὴν πρώτην', sound: 'sto-LAYN tayn PRO-tayn', gloss: 'the best robe' },
          { form: 'δακτύλιον', sound: 'dak-TOO-lee-on', gloss: 'a ring', href: '/lexicon/G1146' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of verb is δότε?', answer: 'It is an aorist imperative, a direct plural command meaning do give.' },
      { prompt: 'Who is told to bring out the robe?', answer: 'The servants, τοὺς δούλους, are addressed.' },
    ],
  },
  {
    slug: 'luke-more4-15-25',
    title: 'The elder son returns',
    aim: 'See how a present participle describes accompanying action.',
    practices: ['Read ἐρχόμενος with its main verb ἤγγισεν.', 'Say the syllables of ἤγγισεν aloud.'],
    passage: { reference: 'Luke 15:25–28', href: '/word/read?book=Luke&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Present participle with the main verb', body: 'ἐρχόμενος is a present participle agreeing with the subject. It describes what the subject was doing when the main verb ἤγγισεν happened.' },
    ],
    steps: [
      {
        title: 'While coming',
        body: 'The participle and the main verb share the same subject.',
        lines: [
          { form: 'ὡς ἐρχόμενος', sound: 'hos er-KHO-me-nos', gloss: 'while coming' },
          { form: 'ἤγγισεν', sound: 'AYNG-ghee-sen', gloss: 'he drew near', href: '/lexicon/G1448' },
        ],
      },
      {
        title: 'What he heard',
        body: 'The main verb ἤκουσεν takes a genitive object.',
        lines: [
          { form: 'ἤκουσεν', sound: 'AY-koo-sen', gloss: 'he heard', href: '/lexicon/G191' },
          { form: 'συμφωνίας καὶ χορῶν', sound: 'soom-fo-NEE-as kahee kho-RON', gloss: 'music and dancing' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἐρχόμενος describe?', answer: 'It describes the son while he was coming, alongside the main verb he drew near.' },
      { prompt: 'Which word is the main verb of the clause with ἐρχόμενος?', answer: 'ἤγγισεν, he drew near.' },
    ],
  },
  {
    slug: 'luke-more4-15-29',
    title: 'A purpose clause with ἵνα',
    aim: 'Read a purpose clause introduced by ἵνα and find the main verb outside it.',
    practices: ['Find the main verb that ἵνα depends on.', 'Say what the speaker wanted to happen.'],
    passage: { reference: 'Luke 15:29–32', href: '/word/read?book=Luke&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'ἵνα with a subjunctive', body: 'In this verse ἵνα introduces what the speaker wanted: ἔδωκας ἔριφον ἵνα ... εὐφρανθῶ, \'you gave a young goat that I might make merry.\' The verb εὐφρανθῶ is subjunctive and is not the main verb; the main verb is ἔδωκας. Here ἵνα means \'in order that,\' so it marks purpose. Machen treats ἵνα with the subjunctive as a common purpose construction.' },
    ],
    steps: [
      {
        title: 'The main verb',
        body: 'The clause begins with the father\'s action toward the son.',
        lines: [
          { form: 'ἔδωκας', sound: 'E-do-kas', gloss: 'you gave', note: 'Main verb, aorist indicative.', href: '/lexicon/G1325' },
        ],
      },
      {
        title: 'The purpose clause',
        body: 'ἵνα points to the result the speaker wanted.',
        lines: [
          { form: 'ἵνα', sound: 'HEE-na', gloss: 'that, in order that', href: '/lexicon/G2443' },
          { form: 'εὐφρανθῶ', sound: 'yoo-fran-THO', gloss: 'I may make merry', note: 'Subjunctive; not the main verb.', href: '/lexicon/G2165' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb that ἵνα depends on in this verse?', answer: 'ἔδωκας, \'you gave.\'' },
      { prompt: 'Does ἵνα here mean \'in order that\' or \'because\'?', answer: 'It means \'in order that,\' marking the purpose the speaker had in mind.' },
    ],
  },
  {
    slug: 'luke-more4-16-1',
    title: 'A relative clause with ὅς',
    aim: 'Recognize a relative pronoun and the clause it opens.',
    practices: ['Locate the relative pronoun and its antecedent.', 'Read the clause it introduces.'],
    passage: { reference: 'Luke 16:1–4', href: '/word/read?book=Luke&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'ὅς referring back', body: 'The pronoun ὃς opens a clause that describes the man just mentioned: ἄνθρωπός τις ἦν πλούσιος ὃς εἶχεν οἰκονόμον, \'a certain man was rich who had a manager.\' The relative pronoun agrees with its antecedent in gender and number and has its own case in the clause. Smyth describes the relative pronoun this way.' },
    ],
    steps: [
      {
        title: 'The antecedent',
        body: 'First the man is named, then described.',
        lines: [
          { form: 'ἄνθρωπός τις', sound: 'AN-thro-pos tis', gloss: 'a certain man' },
          { form: 'πλούσιος', sound: 'PLOO-see-os', gloss: 'rich', href: '/lexicon/G4145' },
        ],
      },
      {
        title: 'The relative clause',
        body: 'ὅς ties the description to the man.',
        lines: [
          { form: 'ὃς', sound: 'HOS', gloss: 'who', note: 'Relative pronoun, nominative singular.', href: '/lexicon/G3739' },
          { form: 'εἶχεν', sound: 'EE-khen', gloss: 'he had', note: 'Verb of the relative clause.', href: '/lexicon/G2192' },
        ],
      },
    ],
    checks: [
      { prompt: 'What noun does ὃς refer back to?', answer: 'It refers back to ἄνθρωπός τις, the certain man.' },
      { prompt: 'Is εἶχεν the main verb of the sentence?', answer: 'No, it is the verb inside the relative clause; ἦν is the main verb.' },
    ],
  },
  {
    slug: 'luke-more4-16-5',
    title: 'Questions with πόσον',
    aim: 'Ask and read an amount with the interrogative πόσον.',
    practices: ['Find the question word and the verb it goes with.', 'Match the answer to the amount asked.'],
    passage: { reference: 'Luke 16:5–7', href: '/word/read?book=Luke&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'πόσον asking an amount', body: 'The manager asks each debtor the same question: πόσον ὀφείλεις; \'how much do you owe?\' The word πόσον is an interrogative asking for a quantity, and ὀφείλεις is the verb of the question. The answers give amounts, ἑκατὸν βάτους and ἑκατὸν κόρους.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'The manager turns to the first debtor.',
        lines: [
          { form: 'πόσον', sound: 'PO-son', gloss: 'how much', note: 'Interrogative of quantity.', href: '/lexicon/G4214' },
          { form: 'ὀφείλεις', sound: 'o-FEE-lice', gloss: 'do you owe', href: '/lexicon/G3784' },
        ],
      },
      {
        title: 'The answer',
        body: 'The debtor names an amount of oil.',
        lines: [
          { form: 'ἑκατὸν', sound: 'he-ka-TON', gloss: 'a hundred', href: '/lexicon/G1540' },
          { form: 'βάτους', sound: 'BA-tooce', gloss: 'baths', note: 'A measure of liquid.', href: '/lexicon/G943' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does πόσον ask for in this question?', answer: 'It asks for a quantity, \'how much.\'' },
      { prompt: 'Which verb goes with πόσον in the question?', answer: 'ὀφείλεις, \'you owe.\'' },
    ],
  },
  {
    slug: 'luke-more4-16-8',
    title: 'A comparative with the genitive of comparison',
    aim: 'Read a comparative adjective and the phrase that follows it.',
    practices: ['Find the comparative form.', 'See what it is compared with.'],
    passage: { reference: 'Luke 16:8–9', href: '/word/read?book=Luke&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'φρονιμώτεροι ὑπέρ', body: 'The master says the sons of this age are φρονιμώτεροι ὑπὲρ τοὺς υἱοὺς τοῦ φωτός, \'more shrewd than the sons of light.\' The adjective φρονιμώτεροι is a comparative, and ὑπέρ with the accusative marks the standard of comparison here. Burton notes that Greek can express comparison with a preposition as well as with the genitive.' },
    ],
    steps: [
      {
        title: 'The comparative',
        body: 'The subject is the sons of this age.',
        lines: [
          { form: 'οἱ υἱοὶ τοῦ αἰῶνος τούτου', sound: 'hoy hwee-OY too ahee-O-nos TOO-too', gloss: 'the sons of this age' },
          { form: 'φρονιμώτεροι', sound: 'fro-nee-MO-te-roy', gloss: 'more shrewd', note: 'Comparative adjective.', href: '/lexicon/G5429' },
        ],
      },
      {
        title: 'The standard',
        body: 'ὑπέρ introduces what they are compared with.',
        lines: [
          { form: 'ὑπὲρ', sound: 'hoo-PER', gloss: 'than', href: '/lexicon/G5228' },
          { form: 'τοὺς υἱοὺς τοῦ φωτὸς', sound: 'tooce hwee-OOCE too fo-TOS', gloss: 'the sons of light' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the comparative adjective?', answer: 'φρονιμώτεροι, \'more shrewd.\'' },
      { prompt: 'What word marks the standard of comparison here?', answer: 'ὑπέρ, \'than.\'' },
    ],
  },
  {
    slug: 'luke-more4-16-10',
    title: 'Faithful in little and in much',
    aim: 'Learn to read the adjective πιστός with ἐν phrases and to see how the same pattern repeats in a sentence.',
    practices: ['Read the first clause aloud and mark the two ἐν phrases.', 'Find the second half of the verse and note how it mirrors the first.'],
    passage: { reference: 'Luke 16:10–12', href: '/word/read?book=Luke&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'The adjective πιστός', body: 'πιστός is an adjective meaning faithful. Here it is the predicate of ἐστιν, so the clause says the faithful one is faithful. The phrase ἐν ἐλαχίστῳ adds the sphere: with very little. The same adjective appears with ἐν πολλῷ, with much. The verse sets the two halves side by side, and the second half uses ἄδικος in the same frame.' },
    ],
    steps: [
      {
        title: 'Read the first clause',
        body: 'The subject is ὁ πιστός, the faithful one. The verb ἐστιν stands at the end.',
        lines: [
          { form: 'Ὁ πιστὸς', sound: 'ho pis-TOS', gloss: 'the faithful [one]' },
          { form: 'ἐν ἐλαχίστῳ', sound: 'en e-la-KHIS-to', gloss: 'with very little' },
          { form: 'πιστός ἐστιν', sound: 'pis-TOS ES-tin', gloss: 'is faithful' },
        ],
      },
      {
        title: 'Read the second half',
        body: 'The same frame returns with ἄδικος, unrighteous. The καί joins the two halves.',
        lines: [
          { form: 'ὁ ἐν ἐλαχίστῳ ἄδικος', sound: 'ho en e-la-KHIS-to A-di-kos', gloss: 'the one unrighteous with very little' },
          { form: 'ἐν πολλῷ ἄδικός ἐστιν', sound: 'en pol-LO A-dee-kos ES-tin', gloss: 'is unrighteous with much' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does πιστός mean in this verse?', answer: 'It means faithful, and it is the predicate of ἐστιν.' },
      { prompt: 'What does the phrase ἐν ἐλαχίστῳ add?', answer: 'It names the sphere, with very little.' },
    ],
  },
  {
    slug: 'luke-more4-16-13',
    title: 'Two masters and a divided service',
    aim: 'Learn to read the infinitive δουλεύειν with δύναται and to follow the paired clauses that follow.',
    practices: ['Read the first sentence and find the infinitive.', 'Note the two ἤ clauses that explain the choice.'],
    passage: { reference: 'Luke 16:13–15', href: '/word/read?book=Luke&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'δύναται with an infinitive', body: 'δύναται means is able. The infinitive δουλεύειν, to serve, completes it: is able to serve. The dative δυσὶν κυρίοις names the masters. The clauses with ἤ set out the two outcomes, and the verse closes with the same verb pair, οὐ δύνασθε θεῷ δουλεύειν καὶ μαμωνᾷ.' },
    ],
    steps: [
      {
        title: 'The first sentence',
        body: 'Find the main verb δύναται and the infinitive that completes it.',
        lines: [
          { form: 'Οὐδεὶς οἰκέτης', sound: 'oo-DICE oy-KE-tace', gloss: 'no servant' },
          { form: 'δύναται', sound: 'DOO-na-tahee', gloss: 'is able', href: '/lexicon/G1410' },
          { form: 'δυσὶν κυρίοις δουλεύειν', sound: 'doo-SIN koo-REE-oice doo-LYOO-in', gloss: 'to serve two masters' },
        ],
      },
      {
        title: 'The closing clause',
        body: 'The same infinitive returns with the plural verb.',
        lines: [
          { form: 'οὐ δύνασθε', sound: 'oo DOO-nas-the', gloss: 'you are not able' },
          { form: 'θεῷ δουλεύειν', sound: 'the-O doo-LYOO-in', gloss: 'to serve God' },
          { form: 'καὶ μαμωνᾷ', sound: 'kahee ma-mo-NA', gloss: 'and money' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word completes δύναται in the first sentence?', answer: 'The infinitive δουλεύειν, to serve.' },
      { prompt: 'What two datives follow δουλεύειν in the first sentence?', answer: 'δυσὶν κυρίοις, two masters.' },
    ],
  },
  {
    slug: 'luke-more4-16-16',
    title: 'The law and the kingdom proclaimed',
    aim: 'Learn to read a passive verb with its subject and to see the genitive Ἰωάννου at the start of the sentence.',
    practices: ['Read the verse and find the passive verb.', 'Note the genitive Ἰωάννου and what it marks.'],
    passage: { reference: 'Luke 16:16–18', href: '/word/read?book=Luke&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'The passive εὐαγγελίζεται', body: 'εὐαγγελίζεται is passive here: is evangelised, that is, is proclaimed as good news. Its subject is ἡ βασιλεία τοῦ θεοῦ, the kingdom of God. The genitive Ἰωάννου at the start marks the point from which the sentence counts, and ἀπὸ τότε, from that time, carries it forward. The second half adds a second verb, βιάζεται, with πᾶς as its subject.' },
    ],
    steps: [
      {
        title: 'The first half',
        body: 'Find the subject and the passive verb.',
        lines: [
          { form: 'Ὁ νόμος καὶ οἱ προφῆται', sound: 'ho NO-mos kahee hoy pro-FAY-tahee', gloss: 'the law and the prophets' },
          { form: 'Ἰωάννου', sound: 'ee-o-AN-noo', gloss: 'of John', href: '/lexicon/G2491' },
          { form: 'ἡ βασιλεία τοῦ θεοῦ εὐαγγελίζεται', sound: 'hay ba-see-LEE-a too the-OO yoo-ang-ghe-LEE-dze-tahee', gloss: 'the kingdom of God is proclaimed' },
        ],
      },
      {
        title: 'The second half',
        body: 'A new subject, πᾶς, everyone, takes the verb βιάζεται.',
        lines: [
          { form: 'ἀπὸ τότε', sound: 'a-PO TO-te', gloss: 'from that time' },
          { form: 'πᾶς εἰς αὐτὴν βιάζεται', sound: 'pas ice ow-TAYN bee-A-dze-tahee', gloss: 'everyone forces his way into it' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of εὐαγγελίζεται?', answer: 'ἡ βασιλεία τοῦ θεοῦ, the kingdom of God.' },
      { prompt: 'What case is Ἰωάννου and what does it mark?', answer: 'It is genitive, marking the point from which the sentence counts.' },
    ],
  },
  {
    slug: 'luke-more4-16-19',
    title: 'A rich man and a poor man',
    aim: 'Learn to read imperfect verbs that describe ongoing scenes and to notice the participle that adds detail.',
    practices: ['Read the verse and find the two imperfect verbs.', 'Note the participle εὐφραινόμενος and what it adds.'],
    passage: { reference: 'Luke 16:19–21', href: '/word/read?book=Luke&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'Imperfect verbs in a scene', body: 'The imperfect ἐνεδιδύσκετο describes ongoing action: he was clothed in. The participle εὐφραινόμενος, making good cheer, adds a second ongoing action to the same subject. The phrase καθ᾽ ἡμέραν, every day, marks the repetition. The next verse opens a new scene with ἐβέβλητο, had been laid, and the participle εἱλκωμένος, full of sores.' },
    ],
    steps: [
      {
        title: 'The rich man',
        body: 'Find the imperfect verb and the participle that goes with it.',
        lines: [
          { form: 'Ἄνθρωπος δέ τις ἦν πλούσιος', sound: 'AN-thro-pos de tis ayn PLOO-see-os', gloss: 'a certain man was rich' },
          { form: 'ἐνεδιδύσκετο', sound: 'e-ne-dee-DOOS-ke-to', gloss: 'he was clothed in', href: '/lexicon/G1737' },
          { form: 'εὐφραινόμενος καθ᾽ ἡμέραν', sound: 'yoo-frahee-NO-me-nos kath hay-ME-ran', gloss: 'making good cheer every day' },
        ],
      },
      {
        title: 'The poor man',
        body: 'A new scene begins with a passive verb and a participle.',
        lines: [
          { form: 'πτωχὸς δέ τις', sound: 'pto-KHOS de tis', gloss: 'a certain poor man' },
          { form: 'ἐβέβλητο', sound: 'e-BEB-lay-to', gloss: 'had been laid', href: '/lexicon/G906' },
          { form: 'εἱλκωμένος', sound: 'hil-ko-ME-nos', gloss: 'full of sores', href: '/lexicon/G1669' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of action does ἐνεδιδύσκετο describe?', answer: 'Ongoing action in past time, he was clothed in.' },
      { prompt: 'What does the participle εὐφραινόμενος add?', answer: 'It adds a second ongoing action, making good cheer, to the same subject.' },
    ],
  },
  {
    slug: 'luke-more4-16-22',
    title: 'A poor man carried by angels',
    aim: 'Learn to read a passive infinitive and a passive verb in the aorist.',
    practices: ['Identify the passive ending in ἀπενεχθῆναι.', 'Match ἐτάφη with its subject.'],
    passage: { reference: 'Luke 16:22–24', href: '/word/read?book=Luke&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'Passive forms', body: 'The aorist passive often uses -θη- before the ending. ἀπενεχθῆναι is an infinitive meaning \'to be carried away\'. ἐτάφη is a third singular passive meaning \'he was buried\'. Machen notes that the agent of a passive may be expressed with ὑπό and the genitive.' },
    ],
    steps: [
      {
        title: 'The poor man is carried',
        body: 'The infinitive depends on ἐγένετο. The passive form shows what happened to the poor man.',
        lines: [
          { form: 'ἀπενεχθῆναι', sound: 'a-pen-ekh-THAY-nahee', gloss: 'to be carried away', href: '/lexicon/G667' },
          { form: 'ὑπὸ τῶν ἀγγέλων', sound: 'hoo-PO ton ang-GHE-lon', gloss: 'by the angels', note: 'ὑπό with the genitive names the agent.' },
        ],
      },
      {
        title: 'The rich man is buried',
        body: 'The same verse gives a passive main verb for the rich man.',
        lines: [
          { form: 'ἐτάφη', sound: 'e-TA-fay', gloss: 'was buried', href: '/lexicon/G2290' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἀπενεχθῆναι mean?', answer: 'It is a passive infinitive meaning \'to be carried away\'.' },
      { prompt: 'Who is the subject of ἐτάφη?', answer: 'The rich man, ὁ πλούσιος.' },
    ],
  },
  {
    slug: 'luke-more4-16-25',
    title: 'A great chasm fixed',
    aim: 'Learn to read a perfect passive verb and a purpose clause with ὅπως.',
    practices: ['Find the perfect passive form ἐστήρικται.', 'See how ὅπως introduces a purpose.'],
    passage: { reference: 'Luke 16:25–31', href: '/word/read?book=Luke&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'Perfect passive and purpose', body: 'The perfect passive ἐστήρικται means \'has been fixed\' and stands as the main verb of its clause. The conjunction ὅπως introduces a purpose clause; the verb inside it, δύνανται, is not the main verb. Burton describes ὅπως as a conjunction that can introduce a purpose clause.' },
    ],
    steps: [
      {
        title: 'The chasm stands fixed',
        body: 'The perfect passive describes a state that now exists.',
        lines: [
          { form: 'χάσμα μέγα ἐστήρικται', sound: 'KHAS-ma ME-ga es-TAY-rik-tahee', gloss: 'a great chasm has been fixed' },
        ],
      },
      {
        title: 'So that they may not pass',
        body: 'ὅπως introduces the purpose of the fixed chasm.',
        lines: [
          { form: 'ὅπως', sound: 'HO-poce', gloss: 'so that', href: '/lexicon/G3704' },
          { form: 'μὴ δύνωνται', sound: 'may DOO-non-tahee', gloss: 'they may not be able', note: 'The verb is subjunctive and depends on ὅπως.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the clause with ἐστήρικται?', answer: 'ἐστήρικται itself is the main verb, meaning \'has been fixed\'.' },
      { prompt: 'What does ὅπως introduce here?', answer: 'It introduces a purpose clause, \'so that\'.' },
    ],
  },
  {
    slug: 'luke-more4-17-1',
    title: 'If your brother sins',
    aim: 'Learn to read a conditional clause with ἐάν and the subjunctive.',
    practices: ['Spot ἐάν with a subjunctive verb.', 'Distinguish the imperative from the conditional verb.'],
    passage: { reference: 'Luke 17:1–4', href: '/word/read?book=Luke&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'ἐάν with the subjunctive', body: 'ἐάν means \'if\' and is followed by a subjunctive verb. In ἐὰν ἁμάρτῃ the verb ἁμάρτῃ is aorist subjunctive. The imperative ἐπιτίμησον gives the command that follows. Robertson notes that ἐάν with the subjunctive is a common conditional construction.' },
    ],
    steps: [
      {
        title: 'If he sins',
        body: 'The condition is stated with ἐάν and a subjunctive verb.',
        lines: [
          { form: 'ἐὰν ἁμάρτῃ', sound: 'e-AN ha-MAR-tay', gloss: 'if he shall sin' },
          { form: 'ὁ ἀδελφός σου', sound: 'ho a-del-FOS soo', gloss: 'your brother' },
        ],
      },
      {
        title: 'Then rebuke',
        body: 'The command is an aorist imperative, not part of the condition.',
        lines: [
          { form: 'ἐπιτίμησον', sound: 'e-pee-TEE-may-son', gloss: 'do rebuke', href: '/lexicon/G2008' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is ἁμάρτῃ after ἐάν?', answer: 'It is subjunctive, as is usual after ἐάν.' },
      { prompt: 'Which word gives the command in verse 3?', answer: 'ἐπιτίμησον, an aorist imperative.' },
    ],
  },
  {
    slug: 'luke-more4-17-5',
    title: 'Faith like a mustard seed',
    aim: 'Learn to read an unreal condition with εἰ and the imperfect.',
    practices: ['Recognize εἰ with the present ἔχετε.', 'See the particle ἄν with the imperfect ἐλέγετε in the result.'],
    passage: { reference: 'Luke 17:5–6', href: '/word/read?book=Luke&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'Unreal condition', body: 'εἰ with the present ἔχετε states the condition; the imperfect ἐλέγετε with ἄν marks the unreal result, what you would say. Smyth describes this pattern as a present unreal condition.' },
    ],
    steps: [
      {
        title: 'If you had faith',
        body: 'The present ἔχετε states the condition; the imperfect ἐλέγετε with ἄν shows the situation is contrary to fact.',
        lines: [
          { form: 'εἰ ἔχετε πίστιν ὡς κόκκον σινάπεως ἐλέγετε ἄν', sound: 'ee EKHE-te PIS-tin hos KOK-kon see-NA-pe-oce e-LE-ghe-te an', gloss: 'if you had faith like a grain of mustard, you would say' },
        ],
      },
      {
        title: 'It would have obeyed',
        body: 'The particle ἄν marks the unreal result.',
        lines: [
          { form: 'ὑπήκουσεν ἂν', sound: 'hoo-PAY-koo-sen an', gloss: 'it would have obeyed' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does εἰ with ἔχετε, followed by ἐλέγετε ἄν, show?', answer: 'It shows an unreal condition, contrary to fact.' },
      { prompt: 'What is the function of ἄν in this sentence?', answer: 'It marks the unreal result, \'would have\'.' },
    ],
  },
  {
    slug: 'luke-more4-17-7',
    title: 'A servant who comes in from the field',
    aim: 'Read a present participle that describes the servant, and see how the master speaks to him.',
    practices: ['Find the participle that tells what the servant is doing.', 'Say what the master will say to him.'],
    passage: { reference: 'Luke 17:7–10', href: '/word/read?book=Luke&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'Participles that describe', body: 'In this verse the master is said to have a servant, and two participles tell what that servant does: ἀροτριῶντα, plowing, and ποιμαίνοντα, shepherding. Both are accusative singular masculine, matching δοῦλον, the servant. A participle like this adds a description to the noun it agrees with. Machen treats such agreement as the basic rule for participles.' },
    ],
    steps: [
      {
        title: 'The servant described',
        body: 'The participle agrees with its noun in case, number, and gender. Here the noun is δοῦλον, accusative singular masculine.',
        lines: [
          { form: 'δοῦλον ἔχων', sound: 'DOO-lon E-khon', gloss: 'having a servant', note: 'ἔχων is nominative, agreeing with the one who has.' },
          { form: 'ἀροτριῶντα', sound: 'a-ro-tree-ON-ta', gloss: 'plowing', note: 'Accusative singular masculine, agreeing with δοῦλον.', href: '/lexicon/G722' },
          { form: 'ποιμαίνοντα', sound: 'poy-MAHEE-non-ta', gloss: 'shepherding', note: 'Same case and number as ἀροτριῶντα.', href: '/lexicon/G4165' },
        ],
      },
      {
        title: 'What the master says',
        body: 'The main verb of the sentence is ἐρεῖ, will say. The words that follow give the master\'s words.',
        lines: [
          { form: 'ἐρεῖ αὐτῷ', sound: 'e-REE ow-TO', gloss: 'he will say to him' },
          { form: 'εὐθέως παρελθὼν', sound: 'yoo-THE-oce pa-rel-THON', gloss: 'having come immediately', note: 'παρελθὼν is a participle of the same kind, telling what the servant does.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle ἀροτριῶντα agree with?', answer: 'It agrees with δοῦλον, accusative singular masculine.' },
      { prompt: 'Which word is the main verb of the sentence?', answer: 'ἐρεῖ, will say.' },
    ],
  },
  {
    slug: 'luke-more4-17-11',
    title: 'Ten men met him as he entered a village',
    aim: 'Notice a genitive absolute and read the request of the ten men.',
    practices: ['Find the two words that stand apart in the genitive.', 'Say what the men call Jesus.'],
    passage: { reference: 'Luke 17:11–14', href: '/word/read?book=Luke&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'A genitive absolute', body: 'The clause εἰσερχομένου αὐτοῦ, when he was entering, has a participle and a pronoun both in the genitive, and neither is the subject of the main verb ἀπήντησαν, they met. A participle and noun in the genitive that stand apart from the main clause like this are called a genitive absolute. Robertson describes the construction as a clause grammatically independent of the main sentence.' },
    ],
    steps: [
      {
        title: 'The clause set apart',
        body: 'Both words are genitive, and the main verb has its own subject.',
        lines: [
          { form: 'εἰσερχομένου αὐτοῦ', sound: 'is-er-kho-ME-noo ow-TOO', gloss: 'when he was entering', note: 'Participle and pronoun, both genitive.' },
          { form: 'ἀπήντησαν αὐτῷ', sound: 'a-PAYN-tay-san ow-TO', gloss: 'they met him', note: 'This is the main verb of the sentence.' },
        ],
      },
      {
        title: 'The men cry out',
        body: 'The men lift their voice and call on Jesus by name and title.',
        lines: [
          { form: 'ἦραν φωνὴν', sound: 'AY-ran fo-NAYN', gloss: 'they lifted up their voice' },
          { form: 'ἐπιστάτα', sound: 'e-pee-STA-ta', gloss: 'Master', note: 'Vocative, the case of direct address.', href: '/lexicon/G1988' },
          { form: 'ἐλέησον ἡμᾶς', sound: 'e-LE-ay-son hay-MAS', gloss: 'have compassion on us' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is εἰσερχομένου αὐτοῦ called a genitive absolute?', answer: 'Because the participle and pronoun are genitive and stand apart from the main clause.' },
      { prompt: 'What title do the men use for Jesus?', answer: 'They call him ἐπιστάτα, Master.' },
    ],
  },
  {
    slug: 'luke-more4-17-15',
    title: 'One of them turned back to give thanks',
    aim: 'See how a participle in the nominative describes what the healed man does.',
    practices: ['Find the participle that tells what the man was doing.', 'Say what he did when he saw he was healed.'],
    passage: { reference: 'Luke 17:15–19', href: '/word/read?book=Luke&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'Participles that tell how', body: 'The man turned back and fell at Jesus\' feet, and two nominative participles tell what he was doing as he did it: δοξάζων, glorifying, and εὐχαριστῶν, giving thanks. Both are nominative singular masculine, agreeing with the subject εἷς, one. A participle like this adds an accompanying action to the main verb ὑπέστρεψεν, he turned back. Smyth treats such participles as describing the manner or circumstance of the main action.' },
    ],
    steps: [
      {
        title: 'The man and his actions',
        body: 'The main verb is ὑπέστρεψεν. The participles agree with the subject and describe what he was doing.',
        lines: [
          { form: 'ὑπέστρεψεν', sound: 'hoo-PES-treps-en', gloss: 'he turned back', note: 'This is the main verb.', href: '/lexicon/G5290' },
          { form: 'δοξάζων τὸν θεόν', sound: 'do-XA-dzon ton the-ON', gloss: 'glorifying God', note: 'Nominative singular masculine, agreeing with εἷς.' },
          { form: 'εὐχαριστῶν αὐτῷ', sound: 'yoo-kha-ris-TON ow-TO', gloss: 'giving thanks to him' },
        ],
      },
      {
        title: 'What he saw',
        body: 'The clause with ὅτι gives the reason for his turning back. The verb inside it is not the main verb.',
        lines: [
          { form: 'ἰδὼν ὅτι ἰάθη', sound: 'ee-DON HO-tee ee-A-thay', gloss: 'having seen that he was healed', note: 'ἰάθη is passive, he was healed.' },
          { form: 'ἔπεσεν ἐπὶ πρόσωπον', sound: 'E-pe-sen e-PEE PRO-so-pon', gloss: 'he fell on his face' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the participles δοξάζων and εὐχαριστῶν agree with?', answer: 'They agree with εἷς, the one who turned back, in the nominative singular masculine.' },
      { prompt: 'Which word is the main verb of the sentence?', answer: 'ὑπέστρεψεν, he turned back.' },
    ],
  },
  {
    slug: 'luke-more4-17-20',
    title: 'The kingdom is not coming with observation',
    aim: 'Read a present tense verb and a prepositional phrase that tells how the kingdom comes.',
    practices: ['Find the verb that says how the kingdom does not come.', 'Say where the kingdom is said to be.'],
    passage: { reference: 'Luke 17:20–21', href: '/word/read?book=Luke&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'Present tense and manner', body: 'The verb ἔρχεται is present tense, is coming, and it is used twice in this verse. The phrase μετὰ παρατηρήσεως, with careful observation, tells the manner in which the kingdom does not come. The preposition μετὰ with the genitive marks accompaniment or manner. Burton notes that the present tense may describe an action as it is happening.' },
    ],
    steps: [
      {
        title: 'How the kingdom comes',
        body: 'The same verb appears in the question and in the answer. The phrase with μετὰ tells how it does not come.',
        lines: [
          { form: 'πότε ἔρχεται', sound: 'PO-te ER-khe-tahee', gloss: 'when is it coming' },
          { form: 'οὐκ ἔρχεται', sound: 'ook ER-khe-tahee', gloss: 'it does not come', note: 'The negative οὐκ stands before the verb.' },
          { form: 'μετὰ παρατηρήσεως', sound: 'me-TA pa-ra-tay-RAY-se-oce', gloss: 'with careful observation', note: 'μετὰ takes the genitive here.' },
        ],
      },
      {
        title: 'Where it is',
        body: 'The second verse answers with a statement about the kingdom\'s place.',
        lines: [
          { form: 'ἐντὸς ὑμῶν ἐστιν', sound: 'en-TOS hoo-MON ES-tin', gloss: 'it is in the midst of you', note: 'ἐστιν is the main verb.' },
          { form: 'ἰδοὺ γὰρ', sound: 'ee-DOO gar', gloss: 'for behold' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἔρχεται, and what does it mean here?', answer: 'It is present tense and means is coming.' },
      { prompt: 'What does the phrase μετὰ παρατηρήσεως tell you?', answer: 'It tells the manner, that the kingdom does not come with careful observation.' },
    ],
  },
  {
    slug: 'luke-more4-17-22',
    title: 'Future verbs in a saying about the days',
    aim: 'Recognize future indicative forms and read them as prediction.',
    practices: ['Find each future verb in the verse and say its person and number.', 'Read the clause about the days of the Son of Man aloud with correct stress.'],
    passage: { reference: 'Luke 17:22–24', href: '/word/read?book=Luke&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'The future indicative', body: 'The future tense points to what will happen. ἐλεύσονται is third plural, \'they will come.\' ὄψεσθε is second plural, \'you will see.\' The future is built on the verb stem with a sigma marker, so the ending carries both time and person.' },
    ],
    steps: [
      {
        title: 'Hear the prediction',
        body: 'The first verb announces coming days; the second tells what the disciples will want and will not get.',
        lines: [
          { form: 'ἐλεύσονται', sound: 'e-LYOO-son-tahee', gloss: 'they will come', href: '/lexicon/G2064' },
          { form: 'ἐπιθυμήσετε', sound: 'e-pee-thoo-MAY-se-te', gloss: 'you will desire', href: '/lexicon/G1937' },
          { form: 'ὄψεσθε', sound: 'OPS-es-the', gloss: 'you will see', href: '/lexicon/G3700' },
        ],
      },
      {
        title: 'The infinitive after desire',
        body: 'ἰδεῖν is an infinitive, \'to see.\' It completes the idea of desiring.',
        lines: [
          { form: 'ἰδεῖν', sound: 'ee-DIN', gloss: 'to see', href: '/lexicon/G1492' },
          { form: 'μίαν τῶν ἡμερῶν', sound: 'MEE-an ton hay-me-RON', gloss: 'one of the days' },
        ],
      },
    ],
    checks: [
      { prompt: 'What person and number is ὄψεσθε?', answer: 'Second person plural, \'you will see.\'' },
      { prompt: 'Which verb states that days will come?', answer: 'ἐλεύσονται, third person plural future.' },
    ],
  },
  {
    slug: 'luke-more4-17-25',
    title: 'Imperfect verbs describing repeated action',
    aim: 'Read imperfect forms as ongoing or repeated past action.',
    practices: ['List the imperfect verbs in the verse and give a simple past gloss for each.', 'Contrast the imperfect verbs with the aorist verbs in the same sentence.'],
    passage: { reference: 'Luke 17:25–27', href: '/word/read?book=Luke&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'The imperfect', body: 'The imperfect describes past action as ongoing or habitual. ἤσθιον, ἔπινον, and ἐγάμουν all end in -ον, the third plural imperfect ending, and mean \'they were eating,\' \'they were drinking,\' \'they were marrying.\' The aorist εἰσῆλθεν and ἦλθεν report single events.' },
    ],
    steps: [
      {
        title: 'Ongoing activity',
        body: 'The scene shows ordinary life continuing day after day before the flood came.',
        lines: [
          { form: 'ἤσθιον', sound: 'AY-sthee-on', gloss: 'they were eating', href: '/lexicon/G2068' },
          { form: 'ἔπινον', sound: 'E-pee-non', gloss: 'they were drinking', href: '/lexicon/G4095' },
          { form: 'ἐγάμουν', sound: 'e-GA-moon', gloss: 'they were marrying', href: '/lexicon/G1060' },
        ],
      },
      {
        title: 'Single events',
        body: 'Against that background, two aorist verbs mark the turning point.',
        lines: [
          { form: 'εἰσῆλθεν', sound: 'ee-SAYL-then', gloss: 'he entered', href: '/lexicon/G1525' },
          { form: 'ἦλθεν', sound: 'AYL-then', gloss: 'it came', href: '/lexicon/G2064' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of action does ἤσθιον describe?', answer: 'Ongoing or repeated past action, \'they were eating.\'' },
      { prompt: 'Which verbs report single past events?', answer: 'εἰσῆλθεν and ἦλθεν, both aorist.' },
    ],
  },
  {
    slug: 'luke-more4-17-28',
    title: 'A string of imperfects in a comparison',
    aim: 'Read a series of imperfect verbs and see how they build a picture.',
    practices: ['Read the six imperfect verbs in a row and give each gloss.', 'Point out the relative phrase that introduces the day of Lot\'s departure.'],
    passage: { reference: 'Luke 17:28–33', href: '/word/read?book=Luke&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'Imperfects in sequence', body: 'Six verbs in a row share the same imperfect ending -ον: ἤσθιον, ἔπινον, ἠγόραζον, ἐπώλουν, ἐφύτευον, ᾠκοδόμουν. Each names an activity that went on in the days of Lot. The series paints habitual life, not one event.' },
    ],
    steps: [
      {
        title: 'Daily life in Lot\'s days',
        body: 'The verbs come in pairs of ordinary commerce and labor.',
        lines: [
          { form: 'ἠγόραζον', sound: 'ay-GO-ra-dzon', gloss: 'they were buying', href: '/lexicon/G59' },
          { form: 'ἐπώλουν', sound: 'e-PO-loon', gloss: 'they were selling', href: '/lexicon/G4453' },
          { form: 'ἐφύτευον', sound: 'e-FOO-tyoo-on', gloss: 'they were planting', href: '/lexicon/G5452' },
        ],
      },
      {
        title: 'The day it changed',
        body: 'A relative phrase marks the single day when Lot went out and fire fell.',
        lines: [
          { form: 'ᾗ δὲ ἡμέρᾳ', sound: 'hay de hay-ME-ra', gloss: 'and in the day when' },
          { form: 'ἐξῆλθεν', sound: 'ex-AYL-then', gloss: 'he went out', href: '/lexicon/G1831' },
          { form: 'ἔβρεξεν', sound: 'EB-rex-en', gloss: 'it rained', href: '/lexicon/G1026' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the six verbs ending in -ον have in common?', answer: 'They are all third plural imperfects describing ongoing past activity.' },
      { prompt: 'Which verb reports the single event of Lot leaving?', answer: 'ἐξῆλθεν, aorist, \'he went out.\'' },
    ],
  },
  {
    slug: 'luke-more4-17-34',
    title: 'Future passive forms in a saying about two',
    aim: 'Recognize future passive verbs and read them as what will be done to someone.',
    practices: ['Find the two future passive verbs and give their glosses.', 'Say what the subject of each passive verb receives.'],
    passage: { reference: 'Luke 17:34–37', href: '/word/read?book=Luke&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'The future passive', body: 'παραλημφθήσεται and ἀφεθήσεται both contain the passive marker -θησ- with a future ending. The one on the bed is the one acted upon: \'will be taken,\' \'will be left.\' The subject does not act; something happens to it.' },
    ],
    steps: [
      {
        title: 'Two outcomes',
        body: 'The same pair of verbs appears with two men and then with two women.',
        lines: [
          { form: 'παραλημφθήσεται', sound: 'pa-ra-laym-FTHAY-se-tahee', gloss: 'will be taken', href: '/lexicon/G3880' },
          { form: 'ἀφεθήσεται', sound: 'a-fe-THAY-se-tahee', gloss: 'will be left' },
        ],
      },
      {
        title: 'The setting',
        body: 'A time phrase and a number set the scene for the two outcomes.',
        lines: [
          { form: 'ταύτῃ τῇ νυκτὶ', sound: 'TOW-tay tay noo-KTEE', gloss: 'in that night' },
          { form: 'δύο', sound: 'DOO-o', gloss: 'two', href: '/lexicon/G1417' },
        ],
      },
    ],
    checks: [
      { prompt: 'What voice are παραλημφθήσεται and ἀφεθήσεται?', answer: 'Passive, since the subject is acted upon.' },
      { prompt: 'How would you gloss ἀφεθήσεται?', answer: '\'Will be left.\'' },
    ],
  },
]
