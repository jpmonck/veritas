import type { CourseLesson } from './types'

export const greekActsMore3Lessons: CourseLesson[] = [
  {
    slug: 'acts-21-1',
    title: 'Aorist participles on the voyage',
    aim: 'Recognise aorist participles that describe action done before the main verb.',
    practices: ['Find the main verb in a clause that begins with a participle.', 'Say what the participle adds to the main verb.'],
    passage: { reference: 'Acts 21:1–6', href: '/word/read?book=Acts&chapter=21' },
    status: 'ready',
    notes: [
      { title: 'Participles before the main verb', body: 'An aorist participle often names action that happens before the main verb. In εὐθυδρομήσαντες ἤλθομεν the participle εὐθυδρομήσαντες comes first and ἤλθομεν is the main verb. The participle is not the main verb, so read the clause around it. Machen treats this order as common in narrative.' },
    ],
    steps: [
      {
        title: 'Sailing first, then arriving',
        body: 'The participle describes the run; the main verb reports the arrival.',
        lines: [
          { form: 'εὐθυδρομήσαντες', sound: 'yoo-thoo-dro-MAY-san-tes', gloss: 'having run directly', note: 'aorist participle, nominative plural', href: '/lexicon/G2113' },
          { form: 'ἤλθομεν', sound: 'AYL-tho-men', gloss: 'we came', note: 'main verb, aorist', href: '/lexicon/G2064' },
        ],
      },
      {
        title: 'Finding the boat',
        body: 'Two participles frame the main verb ἀνήχθημεν.',
        lines: [
          { form: 'εὑρόντες', sound: 'hyoo-RON-tes', gloss: 'having found', href: '/lexicon/G2147' },
          { form: 'ἐπιβάντες', sound: 'e-pee-BAN-tes', gloss: 'having gone on board', href: '/lexicon/G1910' },
          { form: 'ἀνήχθημεν', sound: 'a-NAYKH-thay-men', gloss: 'we set sail', note: 'main verb, aorist passive', href: '/lexicon/G321' },
        ],
      },
    ],
    checks: [
      { prompt: 'In εὐθυδρομήσαντες ἤλθομεν, which form is the main verb?', answer: 'ἤλθομεν is the main verb, and εὐθυδρομήσαντες is a participle.' },
      { prompt: 'What does the participle ἐπιβάντες describe?', answer: 'It describes going on board, done before the main verb ἀνήχθημεν.' },
    ],
  },
  {
    slug: 'acts-21-7',
    title: 'Genitive absolute in the stay',
    aim: 'Read a genitive absolute as a clause separate from the main verb.',
    practices: ['Spot the two genitive forms that open the clause.', 'Name the main verb outside the genitive absolute.'],
    passage: { reference: 'Acts 21:7–14', href: '/word/read?book=Acts&chapter=21' },
    status: 'ready',
    notes: [
      { title: 'A clause standing apart', body: 'A genitive absolute pairs a genitive noun or pronoun with a genitive participle. It forms its own clause and does not supply the main verb. In Ἐπιμενόντων δὲ ἡμῶν the participle Ἐπιμενόντων and the pronoun ἡμῶν are both genitive; the main verb is κατῆλθέν. Smyth describes this construction as common in narrative.' },
    ],
    steps: [
      {
        title: 'While we were staying',
        body: 'The genitive pair sets the time; the aorist verb reports what happened.',
        lines: [
          { form: 'Ἐπιμενόντων', sound: 'e-pee-me-NON-ton', gloss: 'remaining', note: 'genitive plural participle', href: '/lexicon/G1961' },
          { form: 'ἡμῶν', sound: 'hay-MON', gloss: 'of us', note: 'genitive pronoun', href: '/lexicon/G3165' },
          { form: 'κατῆλθέν', sound: 'ka-TAYL-then', gloss: 'came down', note: 'main verb, aorist', href: '/lexicon/G2718' },
        ],
      },
      {
        title: 'Many days',
        body: 'The genitive absolute can carry its own object phrase.',
        lines: [
          { form: 'ἡμέρας', sound: 'hay-ME-ras', gloss: 'days', href: '/lexicon/G2250' },
          { form: 'πλείους', sound: 'PLEE-ooce', gloss: 'many', href: '/lexicon/G4183' },
        ],
      },
    ],
    checks: [
      { prompt: 'In Ἐπιμενόντων δὲ ἡμῶν, why is the clause called a genitive absolute?', answer: 'Because both Ἐπιμενόντων and ἡμῶν are genitive and the clause stands apart from the main verb.' },
      { prompt: 'Which form is the main verb of that sentence?', answer: 'κατῆλθέν is the main verb.' },
    ],
  },
  {
    slug: 'acts-21-15',
    title: 'A purpose clause with ἵνα',
    aim: 'Read ἵνα with a future verb as a purpose clause meaning in order that.',
    practices: ['Find the ἵνα clause and its verb.', 'Say what the main verb commands.'],
    passage: { reference: 'Acts 21:15–25', href: '/word/read?book=Acts&chapter=21' },
    status: 'ready',
    notes: [
      { title: 'In order that', body: 'When ἵνα means in order that, it introduces a purpose clause. Here the main verbs are imperatives, ἁγνίσθητι and δαπάνησον, and the ἵνα clause states the intended result. The verb inside the ἵνα clause, ξυρήσονται, is not the main verb. Burton treats ἵνα with a future verb as purpose.' },
    ],
    steps: [
      {
        title: 'Commands and their purpose',
        body: 'The imperatives tell Paul what to do; the ἵνα clause gives the aim.',
        lines: [
          { form: 'ἁγνίσθητι', sound: 'ha-GNEE-sthay-tee', gloss: 'do be purified', note: 'aorist imperative', href: '/lexicon/G48' },
          { form: 'δαπάνησον', sound: 'da-PA-nay-son', gloss: 'do bear expense', note: 'aorist imperative', href: '/lexicon/G1159' },
          { form: 'ἵνα', sound: 'HEE-na', gloss: 'so that', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'What they will do',
        body: 'The future verb sits inside the purpose clause.',
        lines: [
          { form: 'ξυρήσονται', sound: 'xoo-RAY-son-tahee', gloss: 'they will shave', note: 'future, inside the ἵνα clause', href: '/lexicon/G3587' },
          { form: 'γνώσονται', sound: 'GNO-son-tahee', gloss: 'will know', href: '/lexicon/G1097' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα mean in this sentence?', answer: 'It means in order that and introduces a purpose clause.' },
      { prompt: 'Is ξυρήσονται the main verb of the sentence?', answer: 'No, it stands inside the ἵνα clause; the main verbs are the imperatives ἁγνίσθητι and δαπάνησον.' },
    ],
  },
  {
    slug: 'acts-21-26',
    title: 'A relative clause with ἕως οὗ',
    aim: 'Read ἕως οὗ with a relative pronoun as until the time when.',
    practices: ['Locate the relative pronoun οὗ and its clause.', 'Name the main verb outside the ἕως clause.'],
    passage: { reference: 'Acts 21:26–32', href: '/word/read?book=Acts&chapter=21' },
    status: 'ready',
    notes: [
      { title: 'Until that', body: 'The phrase ἕως οὗ joins a relative pronoun to the preposition ἕως and means until the time when. The verb that follows, προσηνέχθη, belongs to that clause and is not the main verb. The main verb of the sentence is εἰσῄει. Robertson notes that ἕως with the relative is common in this sense.' },
    ],
    steps: [
      {
        title: 'Entering until the offering',
        body: 'The main verb reports the entering; the ἕως clause marks the endpoint.',
        lines: [
          { form: 'εἰσῄει', sound: 'ee-SAY-ee', gloss: 'was entering', note: 'main verb, imperfect', href: '/lexicon/G1524' },
          { form: 'ἕως', sound: 'HE-os', gloss: 'until', href: '/lexicon/G2193' },
          { form: 'οὗ', sound: 'HOO', gloss: 'that', note: 'relative pronoun, genitive', href: '/lexicon/G3739' },
        ],
      },
      {
        title: 'The offering is brought',
        body: 'The passive verb sits inside the ἕως clause.',
        lines: [
          { form: 'προσηνέχθη', sound: 'pro-say-NEKH-thay', gloss: 'was offered', note: 'aorist passive, inside the clause', href: '/lexicon/G4374' },
          { form: 'προσφορά', sound: 'pros-fo-RA', gloss: 'sacrifice', href: '/lexicon/G4376' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἕως οὗ mean here?', answer: 'It means until the time when and introduces a clause with its own verb.' },
      { prompt: 'Which form is the main verb of the sentence?', answer: 'εἰσῄει is the main verb; προσηνέχθη belongs to the ἕως clause.' },
    ],
  },
  {
    slug: 'acts-21-33',
    title: 'The commander seizes Paul',
    aim: 'Recognize a purpose infinitive after a verb of commanding and read the surrounding narrative.',
    practices: ['Read the clause ἐκέλευσεν δεθῆναι ἁλύσεσιν δυσίν aloud.', 'Find the main verb in ἐπυνθάνετο τίς ἂν εἴη.'],
    passage: { reference: 'Acts 21:33–40', href: '/word/read?book=Acts&chapter=21' },
    status: 'ready',
    notes: [
      { title: 'Infinitive after κελεύω', body: 'A verb of ordering can take a bare infinitive for what is ordered. Here ἐκέλευσεν δεθῆναι means \'he commanded to be bound\'. The infinitive δεθῆναι is passive, so the person bound is the object αὐτοῦ earlier in the clause.' },
    ],
    steps: [
      {
        title: 'The order to bind',
        body: 'The commander\'s command is expressed with an infinitive, not a finite subordinate verb.',
        lines: [
          { form: 'ἐκέλευσεν', sound: 'e-KE-lyoo-sen', gloss: 'he commanded', href: '/lexicon/G2753' },
          { form: 'δεθῆναι', sound: 'de-THAY-nahee', gloss: 'to be bound', href: '/lexicon/G1210' },
          { form: 'ἁλύσεσιν', sound: 'ha-LOO-se-sin', gloss: 'with chains', href: '/lexicon/G254' },
        ],
      },
      {
        title: 'The inquiry',
        body: 'The commander asks who Paul might be. The verb ἐπυνθάνετο is the main verb; εἴη sits inside the indirect question.',
        lines: [
          { form: 'ἐπυνθάνετο', sound: 'e-poon-THA-ne-to', gloss: 'he was inquiring', href: '/lexicon/G4441' },
          { form: 'τίς', sound: 'TIS', gloss: 'who', href: '/lexicon/G5101' },
          { form: 'εἴη', sound: 'EE-ay', gloss: 'he would be', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form follows ἐκέλευσεν in verse 33, and what does it express?', answer: 'The passive infinitive δεθῆναι, expressing what the commander ordered to be done.' },
      { prompt: 'In ἐπυνθάνετο τίς ἂν εἴη, which verb is the main verb?', answer: 'ἐπυνθάνετο, with εἴη inside the indirect question.' },
    ],
  },
  {
    slug: 'acts-22-1',
    title: 'The dative of means',
    aim: 'Learn to recognize a dative that names the means by which an action is done, without a preposition.',
    practices: ['Find the dative noun that tells how Paul was speaking.', 'Identify the main verb that the dative modifies.'],
    passage: { reference: 'Acts 22:1–11', href: '/word/read?book=Acts&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Dative of means', body: 'A dative noun can name the means or instrument by which an action is carried out, with no preposition. In Acts 22:2 the dative phrase τῇ Ἑβραΐδι διαλέκτῳ tells how Paul was addressing the crowd. The main verb is προσεφώνει, \'he was addressing\'. The dative answers the question \'by what means?\'' },
    ],
    steps: [
      {
        title: 'Find the dative phrase',
        body: 'In Acts 22:2, the phrase τῇ Ἑβραΐδι διαλέκτῳ is dative. It names the language by which Paul spoke.',
        lines: [
          { form: 'τῇ Ἑβραΐδι διαλέκτῳ', sound: 'tay he-BRA-ee-dee dee-a-LEK-to', gloss: 'in the Hebrew language', note: 'Dative of means: the language by which he spoke.' },
          { form: 'προσεφώνει', sound: 'pro-se-FO-nee', gloss: 'he was addressing', note: 'Main verb, imperfect.', href: '/lexicon/G4377' },
        ],
      },
      {
        title: 'The dative without a preposition',
        body: 'The dative phrase has no preposition before it. The case alone marks it as the means. Compare the accusative with πρός in the same verse, which marks direction.',
        lines: [
          { form: 'ἀκούσαντες', sound: 'a-KOO-san-tes', gloss: 'having heard', note: 'Aorist participle, nominative plural.', href: '/lexicon/G191' },
          { form: 'ἡσυχίαν', sound: 'hay-soo-KHEE-an', gloss: 'quiet', note: 'Accusative object of παρέσχον.', href: '/lexicon/G2271' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is the phrase τῇ Ἑβραΐδι διαλέκτῳ, and what does it express?', answer: 'It is dative and expresses the means by which Paul was speaking.' },
      { prompt: 'Which verb is the main verb that the dative phrase modifies?', answer: 'The main verb is προσεφώνει, \'he was addressing\'.' },
    ],
  },
  {
    slug: 'acts-22-12',
    title: 'Ananias and the command to be baptized',
    aim: 'Recognize a middle imperative and read it in its clause.',
    practices: ['Read the clause βάπτισαι καὶ ἀπόλουσαι aloud.', 'Note the participle ἐπικαλεσάμενος that follows.'],
    passage: { reference: 'Acts 22:12–21', href: '/word/read?book=Acts&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Middle imperatives', body: 'The forms βάπτισαι and ἀπόλουσαι are aorist middle imperatives, second person singular. The middle form is used here for an action done on oneself. The participle ἐπικαλεσάμενος, \'calling on\', accompanies the commands.' },
    ],
    steps: [
      {
        title: 'The two commands',
        body: 'Both imperatives are middle in form and are followed by the participle.',
        lines: [
          { form: 'βάπτισαι', sound: 'BAP-tee-sahee', gloss: 'do yourself be baptized', href: '/lexicon/G907' },
          { form: 'ἀπόλουσαι', sound: 'a-PO-loo-sahee', gloss: 'do yourself wash away', href: '/lexicon/G628' },
        ],
      },
      {
        title: 'The accompanying participle',
        body: 'The aorist middle participle ἐπικαλεσάμενος names the action that accompanies the commands.',
        lines: [
          { form: 'ἐπικαλεσάμενος', sound: 'e-pee-ka-le-SA-me-nos', gloss: 'calling on', href: '/lexicon/G1941' },
          { form: 'ὄνομα', sound: 'O-no-ma', gloss: 'name', href: '/lexicon/G3686' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of imperative is βάπτισαι?', answer: 'It is an aorist middle imperative, second person singular.' },
      { prompt: 'Which participle accompanies the commands in verse 16?', answer: 'ἐπικαλεσάμενος, \'calling on\'.' },
    ],
  },
  {
    slug: 'acts-22-22',
    title: 'The genitive of price',
    aim: 'Learn to recognize a genitive that names the price paid for something.',
    practices: ['Find the genitive phrase that tells the cost of the citizenship.', 'Identify the verb that the genitive phrase modifies.'],
    passage: { reference: 'Acts 22:22–30', href: '/word/read?book=Acts&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Genitive of price', body: 'A genitive noun can name the price paid for something. In Acts 22:28 the phrase πολλοῦ κεφαλαίου, \'with a great sum\', is genitive and tells the price of the citizenship. It modifies ἐκτησάμην, \'I bought\'. The genitive answers the question \'for how much?\'' },
    ],
    steps: [
      {
        title: 'Find the genitive phrase',
        body: 'In Acts 22:28, πολλοῦ κεφαλαίου is genitive. It names the price paid for τὴν πολιτείαν ταύτην.',
        lines: [
          { form: 'πολλοῦ κεφαλαίου', sound: 'pol-LOO ke-fa-LAHEE-oo', gloss: 'with a great sum', note: 'Genitive of price: the amount paid.' },
          { form: 'ἐκτησάμην', sound: 'ek-TAY-sa-mayn', gloss: 'I bought', note: 'Aorist middle, first person singular.', href: '/lexicon/G2932' },
        ],
      },
      {
        title: 'The genitive with a verb of buying',
        body: 'The verb ἐκτησάμην takes an accusative object, τὴν πολιτείαν ταύτην, and a genitive of price. The genitive is not the object but the cost.',
        lines: [
          { form: 'τὴν πολιτείαν ταύτην', sound: 'tayn po-lee-TEE-an TOW-tayn', gloss: 'this citizenship', note: 'Accusative object of ἐκτησάμην.' },
          { form: 'γεγέννημαι', sound: 'ghe-GHEN-nay-mahee', gloss: 'I have been born', note: 'Perfect passive, first person singular.', href: '/lexicon/G1080' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is πολλοῦ κεφαλαίου, and what does it express?', answer: 'It is genitive and expresses the price paid for the citizenship.' },
      { prompt: 'Which verb does the genitive phrase πολλοῦ κεφαλαίου modify?', answer: 'It modifies ἐκτησάμην, \'I bought\'.' },
    ],
  },
  {
    slug: 'acts-23-1',
    title: 'Paul before the council',
    aim: 'Recognize a perfect middle/passive indicative and read its force in Paul\'s opening statement.',
    practices: ['Find the perfect form πεπολίτευμαι and say what it means.', 'Note how the perfect differs from a simple past.'],
    passage: { reference: 'Acts 23:1–11', href: '/word/read?book=Acts&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'The perfect middle/passive', body: 'πεπολίτευμαι is a perfect middle/passive indicative, first person singular. The reduplication πε- marks the perfect, and the ending -μαι marks the middle/passive. The form means \'I have lived as a citizen\' and points to a settled state. Machen treats the perfect as completed action with a present result.' },
    ],
    steps: [
      {
        title: 'Read the opening claim',
        body: 'Paul speaks to the council and describes his conduct up to that day.',
        lines: [
          { form: 'πεπολίτευμαι', sound: 'pe-po-LEH-oo-tai', gloss: 'I have lived as a citizen', note: 'Perfect middle/passive, first person singular.', href: '/lexicon/G4176' },
          { form: 'ἄχρι ταύτης τῆς ἡμέρας', sound: 'AKH-ree TOW-tace tays hay-ME-ras', gloss: 'unto this day' },
        ],
      },
      {
        title: 'The command to strike',
        body: 'The high priest orders those standing by to strike Paul on the mouth.',
        lines: [
          { form: 'ἐπέταξεν', sound: 'e-PE-tax-en', gloss: 'he commanded', href: '/lexicon/G2004' },
          { form: 'τύπτειν αὐτοῦ τὸ στόμα', sound: 'TOOP-tin ow-TOO to STO-ma', gloss: 'to strike his mouth' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and voice is πεπολίτευμαι?', answer: 'It is perfect middle/passive, first person singular.' },
      { prompt: 'What does ἐπέταξεν mean here?', answer: 'It means \'he commanded\' and introduces the order to strike Paul.' },
    ],
  },
  {
    slug: 'acts-23-12',
    title: 'The oath to kill Paul',
    aim: 'Read a purpose clause with ὅπως and a subjunctive verb.',
    practices: ['Locate ὅπως and the verb that follows it.', 'Say which verb is the main verb outside the clause.'],
    passage: { reference: 'Acts 23:12–22', href: '/word/read?book=Acts&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'ὅπως with the subjunctive', body: 'In Acts 23:15 the men say ἐμφανίσατε τῷ χιλιάρχῳ ... ὅπως αὔριον καταγάγῃ αὐτὸν εἰς ὑμᾶς. The main verb is the imperative ἐμφανίσατε. The clause introduced by ὅπως has the subjunctive καταγάγῃ and states the purpose: \'so that he may bring him down.\' Smyth lists ὅπως with the subjunctive among purpose constructions.' },
    ],
    steps: [
      {
        title: 'The request to the commander',
        body: 'The conspirators tell the council to report to the commander.',
        lines: [
          { form: 'ἐμφανίσατε', sound: 'em-fa-NEE-sa-te', gloss: 'do make a report', note: 'Aorist imperative, the main verb.', href: '/lexicon/G1718' },
          { form: 'ὅπως αὔριον καταγάγῃ αὐτὸν εἰς ὑμᾶς', sound: 'HO-poce OW-ree-on ka-ta-GA-ghay ow-TON ice hoo-MAS', gloss: 'so that tomorrow he may bring him down to you', note: 'ὅπως with the subjunctive καταγάγῃ states the purpose.' },
        ],
      },
      {
        title: 'The plot reported',
        body: 'Paul\'s nephew hears of the ambush and reports it.',
        lines: [
          { form: 'τὴν ἐνέδραν', sound: 'tayn e-NE-dran', gloss: 'the ambush' },
          { form: 'ἀπήγγειλεν τῷ Παύλῳ', sound: 'a-PAYNG-ghee-len to POW-lo', gloss: 'he reported it to Paul' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb in the sentence with ὅπως in Acts 23:15?', answer: 'The imperative ἐμφανίσατε is the main verb.' },
      { prompt: 'What does the clause ὅπως ... καταγάγῃ express?', answer: 'It expresses purpose: \'so that he may bring him down.\'' },
    ],
  },
  {
    slug: 'acts-23-23',
    title: 'The future middle indicative',
    aim: 'Learn to recognize a future middle indicative form and its meaning.',
    practices: ['Find the future middle verb that means \'I will hear\'.', 'Identify the person and number of that verb.'],
    passage: { reference: 'Acts 23:23–35', href: '/word/read?book=Acts&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'Future middle indicative', body: 'The future middle indicative often has middle endings and a future tense marker. In Acts 23:35 διακούσομαί σου means \'I will hear you\'. The form is first person singular, future middle indicative of διακούω. The genitive σου is the object of hearing.' },
    ],
    steps: [
      {
        title: 'Find the future middle form',
        body: 'In Acts 23:35, διακούσομαί is future middle indicative, first person singular. It is the main verb of the governor\'s statement.',
        lines: [
          { form: 'διακούσομαί', sound: 'dee-a-KOO-so-mahee', gloss: 'I will hear fully', note: 'Future middle indicative, first person singular.', href: '/lexicon/G1251' },
          { form: 'σου', sound: 'SOO', gloss: 'you', note: 'Genitive object of hearing.', href: '/lexicon/G4771' },
        ],
      },
      {
        title: 'The future middle in a sentence',
        body: 'The verb διακούσομαί is followed by σου, the person heard. The clause ὅταν καὶ οἱ κατήγοροί σου παραγένωνται gives the time. The main verb is διακούσομαί, not παραγένωνται.',
        lines: [
          { form: 'ὅταν', sound: 'HO-tan', gloss: 'when', note: 'Introduces a temporal clause with the subjunctive.', href: '/lexicon/G3752' },
          { form: 'παραγένωνται', sound: 'pa-ra-GHE-non-tahee', gloss: 'may have arrived', note: 'Aorist subjunctive, third person plural.', href: '/lexicon/G3854' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the tense, voice, and person of διακούσομαί?', answer: 'It is future middle indicative, first person singular.' },
      { prompt: 'Which word in Acts 23:35 is the main verb of the governor\'s statement?', answer: 'The main verb is διακούσομαί, \'I will hear fully\'.' },
    ],
  },
  {
    slug: 'acts-24-1',
    title: 'Tertullus accuses Paul',
    aim: 'Read an accusative and infinitive after a verb of saying or thinking.',
    practices: ['Find the accusative subject and the infinitive in the clause.', 'Say which verb introduces the clause.'],
    passage: { reference: 'Acts 24:1–9', href: '/word/read?book=Acts&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Accusative and infinitive', body: 'In Acts 24:9 the Jews agree with Tertullus, φάσκοντες ταῦτα οὕτως ἔχειν, \'declaring that these things were so.\' The participle φάσκοντες introduces the clause; ταῦτα is the accusative subject and ἔχειν the infinitive. Burton treats this accusative-and-infinitive construction as the usual way to report what someone says or thinks.' },
    ],
    steps: [
      {
        title: 'The charge of profaning the temple',
        body: 'Tertullus names the accusation against Paul.',
        lines: [
          { form: 'ὃς καὶ τὸ ἱερὸν ἐπείρασεν βεβηλῶσαι', sound: 'hos kahee to hee-e-RON e-PEE-ra-sen be-bay-LO-sahee', gloss: 'who even attempted to profane the temple', note: 'The relative ὃς refers to Paul.' },
          { form: 'ἐκρατήσαμεν', sound: 'e-kra-TAY-sa-men', gloss: 'we seized', href: '/lexicon/G2902' },
        ],
      },
      {
        title: 'The Jews agree',
        body: 'The Jews join in, declaring that the charges are true.',
        lines: [
          { form: 'φάσκοντες', sound: 'FAS-kon-tes', gloss: 'declaring', note: 'The participle introduces the reported clause.', href: '/lexicon/G5335' },
          { form: 'ταῦτα οὕτως ἔχειν', sound: 'TOW-ta HOO-toce E-khin', gloss: 'that these things were so', note: 'Accusative ταῦτα with the infinitive ἔχειν.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the accusative subject in the clause ταῦτα οὕτως ἔχειν?', answer: 'ταῦτα is the accusative subject.' },
      { prompt: 'Which participle introduces the reported clause in Acts 24:9?', answer: 'φάσκοντες introduces it.' },
    ],
  },
  {
    slug: 'acts-24-10',
    title: 'The participle in indirect discourse',
    aim: 'Recognize a present participle inside an accusative and infinitive construction and give its force.',
    practices: ['Find the participle in the clause after ὅτι.', 'Say what the participle adds to the main verb.'],
    passage: { reference: 'Acts 24:10–21', href: '/word/read?book=Acts&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Participles inside indirect discourse', body: 'In Acts 24:11 the clause after ὅτι has an accusative and infinitive, and a participle can sit inside it. δυναμένου σου ἐπιγνῶναι ὅτι ... describes the addressee as being able to know. The participle agrees with σου and carries its own time. Machen treats such participles as part of the reported clause.' },
    ],
    steps: [
      {
        title: 'Locate the participle',
        body: 'The participle δυναμένου agrees with σου and stands before the infinitive ἐπιγνῶναι.',
        lines: [
          { form: 'δυναμένου', sound: 'doo-na-ME-noo', gloss: 'being able', note: 'present middle/passive participle, genitive singular', href: '/lexicon/G1410' },
          { form: 'σου', sound: 'SOO', gloss: 'you', note: 'genitive singular', href: '/lexicon/G4771' },
        ],
      },
      {
        title: 'The infinitive it governs',
        body: 'ἐπιγνῶναι is the infinitive that the participle governs.',
        lines: [
          { form: 'ἐπιγνῶναι', sound: 'e-pee-GNO-nahee', gloss: 'to know', note: 'second aorist active infinitive', href: '/lexicon/G1921' },
          { form: 'ὅτι', sound: 'HO-tee', gloss: 'that', note: 'introduces the reported clause', href: '/lexicon/G3754' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is δυναμένου and with what does it agree?', answer: 'It is a present middle/passive participle genitive singular agreeing with σου.' },
      { prompt: 'What does the infinitive ἐπιγνῶναι depend on?', answer: 'It depends on the participle δυναμένου.' },
    ],
  },
  {
    slug: 'acts-24-22',
    title: 'The aorist active participle',
    aim: 'Identify an aorist active participle and read its temporal force.',
    practices: ['Find the aorist passive participle in the verse.', 'State whether it is antecedent or subsequent to the main verb.'],
    passage: { reference: 'Acts 24:22–27', href: '/word/read?book=Acts&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Aorist active participle', body: 'In Acts 24:22 the form Ἀκούσας is an aorist active participle, and the same verse has another participle in εἰδὼς. An aorist passive participle would be built on the passive stem with -θείς, but the form here is active. Robertson notes that such participles usually express action before the main verb.' },
    ],
    steps: [
      {
        title: 'The participle before the main verb',
        body: 'Ἀκούσας ταῦτα sets the action before Ἀνεβάλετο.',
        lines: [
          { form: 'Ἀκούσας', sound: 'a-KOO-sas', gloss: 'having heard', note: 'aorist active participle, nominative singular', href: '/lexicon/G191' },
          { form: 'ταῦτα', sound: 'TOW-ta', gloss: 'these things', note: 'accusative plural', href: '/lexicon/G3778' },
        ],
      },
      {
        title: 'The main verb',
        body: 'Ἀνεβάλετο is the main verb of the clause.',
        lines: [
          { form: 'Ἀνεβάλετο', sound: 'a-ne-BA-le-to', gloss: 'deferred', note: 'second aorist middle indicative, third singular', href: '/lexicon/G306' },
          { form: 'αὐτοὺς', sound: 'ow-TOOCE', gloss: 'them', note: 'accusative plural', href: '/lexicon/G846' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is Ἀκούσας and what does it modify?', answer: 'It is an aorist active participle nominative singular modifying the subject of Ἀνεβάλετο.' },
      { prompt: 'Which verb is the main verb of the clause?', answer: 'Ἀνεβάλετο is the main verb.' },
    ],
  },
  {
    slug: 'acts-25-1',
    title: 'The aorist participle of attendant circumstance',
    aim: 'Read an aorist participle that stands alongside a finite verb and shares its subject.',
    practices: ['Find the aorist participle and its subject.', 'Name the finite verb it accompanies.'],
    passage: { reference: 'Acts 25:1–12', href: '/word/read?book=Acts&chapter=25' },
    status: 'ready',
    notes: [
      { title: 'Attendant circumstance', body: 'In Acts 25:1 ἐπιβὰς τῇ ἐπαρχείᾳ stands beside the finite verb ἀνέβη. The participle shares the subject Φῆστος and describes an action that accompanies the main verb. Burton calls this the attendant circumstance participle.' },
    ],
    steps: [
      {
        title: 'The participle and its object',
        body: 'ἐπιβὰς takes the dative τῇ ἐπαρχείᾳ.',
        lines: [
          { form: 'ἐπιβὰς', sound: 'e-pee-BAS', gloss: 'having arrived in', note: 'second aorist active participle, nominative singular', href: '/lexicon/G1910' },
          { form: 'τῇ ἐπαρχείᾳ', sound: 'tay e-par-KHEE-a', gloss: 'the province', note: 'dative singular' },
        ],
      },
      {
        title: 'The finite verb',
        body: 'ἀνέβη is the main verb that the participle accompanies.',
        lines: [
          { form: 'ἀνέβη', sound: 'a-NE-bay', gloss: 'he went up', note: 'second aorist active indicative, third singular', href: '/lexicon/G305' },
          { form: 'Φῆστος', sound: 'FAYS-tos', gloss: 'Festus', note: 'nominative singular', href: '/lexicon/G5347' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is ἐπιβὰς and what case does it take?', answer: 'It is a second aorist active participle nominative singular taking the dative.' },
      { prompt: 'Which verb does the participle ἐπιβὰς accompany?', answer: 'It accompanies the finite verb ἀνέβη.' },
    ],
  },
  {
    slug: 'acts-25-13',
    title: 'The accusative of extent of time',
    aim: 'Learn to recognize an accusative that tells how long an action lasted.',
    practices: ['Find the accusative phrase that tells how many days they stayed.', 'Identify the verb that the accusative phrase modifies.'],
    passage: { reference: 'Acts 25:13–22', href: '/word/read?book=Acts&chapter=25' },
    status: 'ready',
    notes: [
      { title: 'Accusative of extent of time', body: 'An accusative noun can tell how long an action lasted. In Acts 25:14 the phrase πλείους ἡμέρας, \'many days\', is accusative and tells the length of the stay. It modifies διέτριβον, \'they were staying\'. The accusative answers the question \'how long?\'' },
    ],
    steps: [
      {
        title: 'Find the accusative phrase',
        body: 'In Acts 25:14, πλείους ἡμέρας is accusative. It names the length of time Festus and the others were staying there.',
        lines: [
          { form: 'πλείους ἡμέρας', sound: 'PLEE-ooce hay-ME-ras', gloss: 'many days', note: 'Accusative of extent of time.' },
          { form: 'διέτριβον', sound: 'dee-E-tree-bon', gloss: 'they were staying', note: 'Imperfect, third person plural.', href: '/lexicon/G1304' },
        ],
      },
      {
        title: 'The accusative with a verb of staying',
        body: 'The verb διέτριβον is intransitive, but it takes an accusative of extent of time. The phrase πλείους ἡμέρας is not a direct object but a measure of duration.',
        lines: [
          { form: 'ἐκεῖ', sound: 'e-KEE', gloss: 'there', note: 'Adverb of place.', href: '/lexicon/G1563' },
          { form: 'ἀνέθετο', sound: 'a-NE-the-to', gloss: 'laid before', note: 'Aorist middle, third person singular.', href: '/lexicon/G394' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is πλείους ἡμέρας, and what does it express?', answer: 'It is accusative and expresses the length of time they stayed.' },
      { prompt: 'Which verb does the phrase πλείους ἡμέρας modify?', answer: 'It modifies διέτριβον, \'they were staying\'.' },
    ],
  },
  {
    slug: 'acts-25-23',
    title: 'With much pomp',
    aim: 'Learn to read a genitive of manner with μετά.',
    practices: ['Say the phrase μετὰ πολλῆς φαντασίας aloud and name the case of φαντασίας.', 'Find the main verb of the long opening clause.'],
    passage: { reference: 'Acts 25:23–27', href: '/word/read?book=Acts&chapter=25' },
    status: 'ready',
    notes: [
      { title: 'Genitive of manner', body: 'With μετά the genitive names the manner or accompanying circumstance: μετὰ πολλῆς φαντασίας means \'with much pomp\'. The adjective πολλῆς agrees with φαντασίας in gender, number, and case. Machen treats this use of the genitive under manner.' },
    ],
    steps: [
      {
        title: 'The phrase',
        body: 'Agrippa and Bernice enter with great display. The preposition governs a genitive phrase.',
        lines: [
          { form: 'μετὰ πολλῆς φαντασίας', sound: 'me-TA pol-LACE fan-ta-SEE-as', gloss: 'with much pomp', note: 'μετά takes the genitive here; πολλῆς agrees with φαντασίας.' },
          { form: 'εἰσελθόντων', sound: 'ee-sel-THON-ton', gloss: 'having entered', note: 'A genitive plural participle, part of the same opening clause.', href: '/lexicon/G1525' },
        ],
      },
      {
        title: 'The main verb',
        body: 'After the long series of genitive phrases, the sentence reaches its main verb.',
        lines: [
          { form: 'ἤχθη ὁ Παῦλος', sound: 'AYKH-thay ho POW-los', gloss: 'Paul was brought in', note: 'Aorist passive indicative; this is the main verb of the sentence.' },
          { form: 'κελεύσαντος τοῦ Φήστου', sound: 'ke-LYOO-san-tos too FAYS-too', gloss: 'when Festus was commanding', note: 'Another genitive phrase in the same series.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is φαντασίας after μετά, and what does the phrase mean?', answer: 'It is genitive, and the phrase means \'with much pomp\'.' },
      { prompt: 'Which form is the main verb of the sentence in verse 23?', answer: 'ἤχθη, \'was brought in\'.' },
    ],
  },
  {
    slug: 'acts-26-1',
    title: 'Present passive in a legal setting',
    aim: 'Read a present passive verb and its dative of person.',
    practices: ['Identify the present passive verb in Acts 26:1.', 'Name the person who is permitted.'],
    passage: { reference: 'Acts 26:1–11', href: '/word/read?book=Acts&chapter=26' },
    status: 'ready',
    notes: [
      { title: 'Present passive', body: 'ἐπιτρέπεταί σοι λέγειν uses a present passive verb with a dative of person. The verb means \'it is permitted\'; σοι names the one allowed. The infinitive λέγειν completes the sense.' },
    ],
    steps: [
      {
        title: 'The passive verb',
        body: 'ἐπιτρέπεταί is present passive indicative, third singular. The dative σοι marks the person concerned.',
        lines: [
          { form: 'ἐπιτρέπεταί', sound: 'e-pee-TRE-pe-tahee', gloss: 'it is permitted', note: 'present passive indicative, third singular', href: '/lexicon/G2010' },
          { form: 'σοι', sound: 'SOY', gloss: 'to you', note: 'dative of person', href: '/lexicon/G4771' },
        ],
      },
      {
        title: 'The infinitive',
        body: 'λέγειν is a present infinitive. It states what is permitted.',
        lines: [
          { form: 'λέγειν', sound: 'LE-ghin', gloss: 'to speak', note: 'present infinitive', href: '/lexicon/G3004' },
          { form: 'περὶ σεαυτοῦ', sound: 'pe-REE se-ow-TOO', gloss: 'for yourself', note: 'preposition with genitive' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and voice is ἐπιτρέπεταί?', answer: 'It is present passive.' },
      { prompt: 'What case is σοι in Acts 26:1?', answer: 'σοι is dative.' },
    ],
  },
  {
    slug: 'acts-26-12',
    title: 'At midday',
    aim: 'Learn to read a genitive of time.',
    practices: ['Say ἡμέρας μέσης aloud and name the case of both words.', 'Locate the main verb of the clause that follows.'],
    passage: { reference: 'Acts 26:12–18', href: '/word/read?book=Acts&chapter=26' },
    status: 'ready',
    notes: [
      { title: 'Genitive of time', body: 'The genitive can say when something happens: ἡμέρας μέσης means \'at midday\'. Both words are genitive and agree. Smyth lists this genitive of time within which an event falls.' },
    ],
    steps: [
      {
        title: 'The time phrase',
        body: 'Paul names the hour of the light he saw on the road.',
        lines: [
          { form: 'ἡμέρας μέσης', sound: 'hay-ME-ras ME-sace', gloss: 'at midday', note: 'Both words are genitive singular feminine.' },
          { form: 'κατὰ τὴν ὁδὸν', sound: 'ka-TA tayn ho-DON', gloss: 'on the road', note: 'κατά with the accusative here.' },
        ],
      },
      {
        title: 'What he saw',
        body: 'The main verb follows the time phrase.',
        lines: [
          { form: 'εἶδον', sound: 'EE-don', gloss: 'I saw', note: 'Aorist indicative, first person singular: the main verb.', href: '/lexicon/G1492' },
          { form: 'περιλάμψαν με φῶς', sound: 'pe-ree-LAMPS-an me fos', gloss: 'a light having shone around me', note: 'φῶς is the object; the participle agrees with it.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are ἡμέρας and μέσης, and what does the pair mean?', answer: 'Both are genitive, and together they mean \'at midday\'.' },
      { prompt: 'Which form in the steps is the main verb of the sentence?', answer: 'εἶδον, \'I saw\'.' },
    ],
  },
  {
    slug: 'acts-26-19',
    title: 'Not disobedient',
    aim: 'Learn to read a predicate adjective with γίνομαι.',
    practices: ['Say οὐκ ἐγενόμην ἀπειθής aloud and name the case of ἀπειθής.', 'Note which dative the adjective belongs with.'],
    passage: { reference: 'Acts 26:19–23', href: '/word/read?book=Acts&chapter=26' },
    status: 'ready',
    notes: [
      { title: 'Predicate adjective with γίνομαι', body: 'γίνομαι can take a predicate adjective in the nominative to describe the subject: οὐκ ἐγενόμην ἀπειθής means \'I was not disobedient\'. The adjective agrees with the subject in gender, number, and case. Robertson notes this predicative use of γίνομαι.' },
    ],
    steps: [
      {
        title: 'The clause',
        body: 'Paul answers the king directly, with a negated verb and an adjective.',
        lines: [
          { form: 'οὐκ ἐγενόμην ἀπειθής', sound: 'ook e-ghe-NO-mayn a-pee-THACE', gloss: 'I was not disobedient', note: 'ἀπειθής is nominative singular masculine, agreeing with the subject.' },
          { form: 'βασιλεῦ Ἀγρίππα', sound: 'ba-see-LYOO a-GRIP-pa', gloss: 'O king Agrippa', note: 'Vocative address.' },
        ],
      },
      {
        title: 'What he was not disobedient to',
        body: 'A dative phrase names the vision.',
        lines: [
          { form: 'τῇ οὐρανίῳ ὀπτασίᾳ', sound: 'tay oo-ra-NEE-o op-ta-SEE-a', gloss: 'to the heavenly vision', note: 'Dative singular feminine; the adjective agrees with ὀπτασίᾳ.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is ἀπειθής, and why?', answer: 'It is nominative singular masculine because it is a predicate adjective agreeing with the subject of ἐγενόμην.' },
      { prompt: 'What case is ὀπτασίᾳ in the steps?', answer: 'Dative singular feminine, the case governed by the adjective.' },
    ],
  },
  {
    slug: 'acts-26-24',
    title: 'Festus calls Paul insane',
    aim: 'Recognize the present optative with ἄν and the aorist infinitive after a verb of wishing.',
    practices: ['Parse εὐξαίμην as a present optative middle.', 'Identify the infinitive γενέσθαι after εὐξαίμην.'],
    passage: { reference: 'Acts 26:24–32', href: '/word/read?book=Acts&chapter=26' },
    status: 'ready',
    notes: [
      { title: 'Optative with ἄν', body: 'The optative with ἄν expresses a wish or a potential action. Here εὐξαίμην ἂν means \'I would wish\' or \'I could wish\'. The optative is a mood of possibility, not a statement of fact.' },
    ],
    steps: [
      {
        title: 'The wish',
        body: 'Paul answers Agrippa with a wish introduced by the optative.',
        lines: [
          { form: 'εὐξαίμην', sound: 'yoox-AHEE-mayn', gloss: 'I would wish', note: 'Present optative middle, first person singular.', href: '/lexicon/G2172' },
          { form: 'ἂν', sound: 'AN', gloss: 'may', note: 'The particle that marks the optative as a wish or potential.', href: '/lexicon/G302' },
        ],
      },
      {
        title: 'The infinitive after the wish',
        body: 'The content of the wish is expressed by an aorist infinitive.',
        lines: [
          { form: 'γενέσθαι', sound: 'ghe-NES-thahee', gloss: 'to become', note: 'Aorist infinitive, completing the wish.', href: '/lexicon/G1096' },
          { form: 'τοιούτους', sound: 'toy-OO-tooce', gloss: 'such', note: 'Accusative plural, predicate of γενέσθαι.', href: '/lexicon/G5108' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is εὐξαίμην?', answer: 'It is a present optative, used here with ἄν to express a wish.' },
      { prompt: 'What form is γενέσθαι?', answer: 'It is an aorist infinitive, the complement of the wish.' },
    ],
  },
  {
    slug: 'acts-27-1',
    title: 'It was decided to sail',
    aim: 'Learn to read an articular infinitive in the genitive.',
    practices: ['Say τοῦ ἀποπλεῖν aloud and name the case of the article.', 'Find the verb that the infinitive depends on.'],
    passage: { reference: 'Acts 27:1–8', href: '/word/read?book=Acts&chapter=27' },
    status: 'ready',
    notes: [
      { title: 'Articular infinitive in the genitive', body: 'An infinitive with the article τοῦ in the genitive can complete a verb or express purpose: ἐκρίθη τοῦ ἀποπλεῖν means \'it was decided that we should sail\'. The article makes the infinitive a noun-like phrase. Burton treats this construction under the infinitive with the article.' },
    ],
    steps: [
      {
        title: 'The decision',
        body: 'The voyage begins with a decision and a delivery of prisoners.',
        lines: [
          { form: 'ἐκρίθη', sound: 'e-KREE-thay', gloss: 'it was determined', note: 'Aorist passive indicative, the main verb.', href: '/lexicon/G2919' },
          { form: 'τοῦ ἀποπλεῖν ἡμᾶς', sound: 'too a-po-PLIN hay-MAS', gloss: 'that we should sail', note: 'The genitive article with the infinitive; ἡμᾶς is its subject.' },
        ],
      },
      {
        title: 'The prisoners handed over',
        body: 'The main clause names who was delivered and to whom.',
        lines: [
          { form: 'παρεδίδουν', sound: 'pa-re-DEE-doon', gloss: 'they were delivering', note: 'Imperfect indicative, the main verb of the clause.', href: '/lexicon/G3860' },
          { form: 'ἑκατοντάρχῃ ὀνόματι Ἰουλίῳ', sound: 'he-ka-ton-TAR-khay o-NO-ma-tee ee-OO-lee-o', gloss: 'to a centurion named Julius', note: 'Dative of the person receiving.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is the article τοῦ before ἀποπλεῖν, and what does the phrase mean?', answer: 'It is genitive, and the phrase means \'that we should sail\'.' },
      { prompt: 'Which form is the main verb of the first clause?', answer: 'ἐκρίθη, \'it was determined\'.' },
    ],
  },
  {
    slug: 'acts-27-9',
    title: 'The dative of time in the voyage narrative',
    aim: 'Learn how a dative noun marks the time when something happens.',
    practices: ['Find the dative noun that tells when the cargo was thrown out.', 'Say the phrase for \'on the next day\' from the text.'],
    passage: { reference: 'Acts 27:9–20', href: '/word/read?book=Acts&chapter=27' },
    status: 'ready',
    notes: [
      { title: 'Dative of time', body: 'A noun in the dative can answer the question \'when?\'. In τῇ ἑξῆς the article and adjective are dative feminine singular, and the phrase means \'on the next day\'. The same pattern appears in τῇ τρίτῃ, \'on the third day\'. Machen lists this use briefly.' },
    ],
    steps: [
      {
        title: 'Spot the time phrase',
        body: 'The phrase τῇ ἑξῆς is dative because it names the day on which the jettison happened.',
        lines: [
          { form: 'τῇ ἑξῆς', sound: 'tay he-XACE', gloss: 'on the next day', note: 'Dative feminine singular with the article.' },
          { form: 'ἐκβολὴν ἐποιοῦντο', sound: 'ek-bo-LAYN e-poy-OON-to', gloss: 'they were making a jettison of cargo', note: 'The main verb is ἐποιοῦντο.' },
        ],
      },
      {
        title: 'A second time phrase',
        body: 'The phrase τῇ τρίτῃ works the same way: a dative feminine singular names the day.',
        lines: [
          { form: 'τῇ τρίτῃ', sound: 'tay TREE-tay', gloss: 'on the third day', note: 'Dative feminine singular of τρίτος.' },
          { form: 'ἔρριψαν', sound: 'ER-ree-psan', gloss: 'they cast away', note: 'Aorist active indicative, third plural.', href: '/lexicon/G4496' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is τῇ ἑξῆς, and what does the phrase mean?', answer: 'It is dative feminine singular and means \'on the next day\'.' },
      { prompt: 'Which word in τῇ τρίτῃ shows the case?', answer: 'The article τῇ and the adjective τρίτῃ are both dative feminine singular.' },
    ],
  },
  {
    slug: 'acts-27-21',
    title: 'Paul encourages the crew',
    aim: 'Recognize the present imperative and the perfect passive indicative in a speech of encouragement.',
    practices: ['Parse εὐθυμεῖτε as a present imperative.', 'Identify the perfect passive λελάληταί.'],
    passage: { reference: 'Acts 27:21–32', href: '/word/read?book=Acts&chapter=27' },
    status: 'ready',
    notes: [
      { title: 'Present imperative', body: 'The present imperative commands continued or repeated action. In verse 25, εὐθυμεῖτε means \'keep up your courage\'.' },
    ],
    steps: [
      {
        title: 'The command',
        body: 'Paul gives a present imperative to the men.',
        lines: [
          { form: 'εὐθυμεῖτε', sound: 'yoo-thoo-MEE-te', gloss: 'take courage', note: 'Present imperative active, second person plural.', href: '/lexicon/G2114' },
          { form: 'ἄνδρες', sound: 'AN-dres', gloss: 'men', note: 'Vocative plural, the addressees.', href: '/lexicon/G435' },
        ],
      },
      {
        title: 'The perfect passive',
        body: 'The perfect passive states a completed action with present result.',
        lines: [
          { form: 'λελάληταί', sound: 'le-LA-lay-tahee', gloss: 'it has been said', note: 'Perfect passive indicative, third person singular.', href: '/lexicon/G2980' },
          { form: 'μοι', sound: 'MOY', gloss: 'to me', note: 'Dative of indirect object.', href: '/lexicon/G3165' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is εὐθυμεῖτε?', answer: 'It is a present imperative, commanding continued courage.' },
      { prompt: 'What tense and voice is λελάληταί?', answer: 'It is perfect passive indicative, \'it has been said\'.' },
    ],
  },
  {
    slug: 'acts-27-33',
    title: 'The infinitive after a verb of beginning',
    aim: 'Recognize an infinitive that completes the verb ἤρξατο.',
    practices: ['Find the infinitive that follows ἤρξατο.', 'Say what action the infinitive names.'],
    passage: { reference: 'Acts 27:33–44', href: '/word/read?book=Acts&chapter=27' },
    status: 'ready',
    notes: [
      { title: 'Infinitive after a verb of beginning', body: 'When a verb of beginning is followed by an infinitive, the infinitive names the action that begins. In this verse ἤρξατο is followed by ἐσθίειν, so the clause means he began to eat. The infinitive is not the main verb; the main verb is ἤρξατο.' },
    ],
    steps: [
      {
        title: 'Find the main verb',
        body: 'The main verb of the clause is ἤρξατο, a finite verb. The infinitive ἐσθίειν depends on it.',
        lines: [
          { form: 'ἤρξατο', sound: 'AY-rxa-to', gloss: 'he began', href: '/lexicon/G757' },
          { form: 'ἐσθίειν', sound: 'es-THEE-in', gloss: 'to eat', href: '/lexicon/G2068' },
        ],
      },
      {
        title: 'Read the whole clause',
        body: 'The participle κλάσας comes before the main verb, and the infinitive completes it.',
        lines: [
          { form: 'κλάσας', sound: 'KLA-sas', gloss: 'having broken [it]', href: '/lexicon/G2806' },
          { form: 'ἤρξατο ἐσθίειν', sound: 'AYR-xa-to es-THEE-in', gloss: 'he began to eat' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb in the clause with ἤρξατο and ἐσθίειν?', answer: 'The main verb is ἤρξατο, and ἐσθίειν is the infinitive that completes it.' },
      { prompt: 'What does the infinitive ἐσθίειν name after ἤρξατο?', answer: 'It names the action that began, so the clause means he began to eat.' },
    ],
  },
  {
    slug: 'acts-28-1',
    title: 'An attributive participle with a negative',
    aim: 'See how a participle with the article and οὐ describes a noun.',
    practices: ['Identify the noun that the participle phrase modifies.', 'Explain why οὐ stands before the participle.'],
    passage: { reference: 'Acts 28:1–10', href: '/word/read?book=Acts&chapter=28' },
    status: 'ready',
    notes: [
      { title: 'Article, negative, participle', body: 'In οὐ τὴν τυχοῦσαν φιλανθρωπίαν the participle τυχοῦσαν has the article τήν and the negative οὐ. Together they describe φιλανθρωπίαν: \'not the ordinary kindness\' or \'no ordinary kindness\'. The negative belongs with the participle, not with the main verb. Robertson notes this attributive use of the participle.' },
    ],
    steps: [
      {
        title: 'The phrase in context',
        body: 'The participle τυχοῦσαν is feminine accusative singular, agreeing with φιλανθρωπίαν.',
        lines: [
          { form: 'οὐ τὴν τυχοῦσαν φιλανθρωπίαν', sound: 'oo tayn too-KHOO-san fee-lan-thro-PEE-an', gloss: 'no ordinary kindness', note: 'The negative οὐ goes with the participle.' },
          { form: 'παρεῖχον', sound: 'pa-REE-khon', gloss: 'they were showing', note: 'Imperfect active indicative, third plural.', href: '/lexicon/G3930' },
        ],
      },
      {
        title: 'The same pattern again',
        body: 'In the phrase τὸν ἐφεστῶτα the article and participle describe ὑετόν, \'the rain that was already coming on\'.',
        lines: [
          { form: 'τὸν ἐφεστῶτα', sound: 'ton e-fe-STO-ta', gloss: 'which was already coming on', note: 'Perfect active participle, accusative singular.' },
          { form: 'διὰ τὸν ὑετὸν', sound: 'dee-a ton hoo-e-TON', gloss: 'because of the rain', note: 'διά with the accusative.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does οὐ τὴν τυχοῦσαν φιλανθρωπίαν mean, and which noun does the participle modify?', answer: 'It means \'no ordinary kindness\', and the participle modifies φιλανθρωπίαν.' },
      { prompt: 'What case and number is τὸν ἐφεστῶτα, and what does it describe?', answer: 'It is accusative singular and describes ὑετόν, the rain.' },
    ],
  },
  {
    slug: 'acts-28-11',
    title: 'The perfect participle describing a completed state',
    aim: 'Read a perfect participle that describes a ship after its wintering was complete.',
    practices: ['Find the perfect participle that modifies πλοίῳ.', 'Say what completed action it describes.'],
    passage: { reference: 'Acts 28:11–16', href: '/word/read?book=Acts&chapter=28' },
    status: 'ready',
    notes: [
      { title: 'Perfect participle', body: 'The perfect participle παρακεχειμακότι is formed from the perfect stem and describes a completed action whose result continues. It agrees with πλοίῳ, so the ship is described as one that had already wintered on the island.' },
    ],
    steps: [
      {
        title: 'The participle and its noun',
        body: 'The participle παρακεχειμακότι is dative singular and agrees with the dative noun πλοίῳ.',
        lines: [
          { form: 'πλοίῳ', sound: 'PLOY-o', gloss: 'a ship', href: '/lexicon/G4143' },
          { form: 'παρακεχειμακότι', sound: 'pa-ra-ke-khee-ma-KO-tee', gloss: 'having wintered', href: '/lexicon/G3914' },
        ],
      },
      {
        title: 'The completed action',
        body: 'The perfect form points to a wintering already finished when the voyage resumed.',
        lines: [
          { form: 'ἐν τῇ νήσῳ', sound: 'en tay NAY-so', gloss: 'on the island' },
          { form: 'ἀνήχθημεν', sound: 'a-NAYKH-thay-men', gloss: 'we set out', href: '/lexicon/G321' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun does the perfect participle παρακεχειμακότι modify?', answer: 'It modifies πλοίῳ, the ship that had wintered on the island.' },
      { prompt: 'What completed action does παρακεχειμακότι describe?', answer: 'It describes the ship as having already wintered before the voyage resumed.' },
    ],
  },
  {
    slug: 'acts-28-17',
    title: 'The accusative of respect',
    aim: 'Learn how an accusative can state the respect in which a statement holds.',
    practices: ['Find the accusative that tells in what respect Paul did nothing wrong.', 'Say the phrase for \'nothing contrary\' from the text.'],
    passage: { reference: 'Acts 28:17–22', href: '/word/read?book=Acts&chapter=28' },
    status: 'ready',
    notes: [
      { title: 'Accusative of respect', body: 'In οὐδὲν ἐναντίον ποιήσας the accusative οὐδὲν ἐναντίον tells in what respect Paul acted: \'having done nothing contrary\'. The accusative limits the verb rather than serving as its direct object. Smyth treats this as an accusative of respect.' },
    ],
    steps: [
      {
        title: 'The phrase in Paul\'s speech',
        body: 'The participle ποιήσας is aorist active, and the accusative phrase stands before it.',
        lines: [
          { form: 'οὐδὲν ἐναντίον ποιήσας', sound: 'oo-DEN e-nan-TEE-on poy-AY-sas', gloss: 'having done nothing contrary', note: 'The accusative states the respect.' },
          { form: 'τῷ λαῷ', sound: 'to la-O', gloss: 'against the people', note: 'Dative with ἐναντίον implied.' },
        ],
      },
      {
        title: 'A second accusative phrase',
        body: 'In τὴν ἅλυσιν ταύτην περὶκειμαι the accusative phrase is the object of the verb, not an accusative of respect.',
        lines: [
          { form: 'τὴν ἅλυσιν ταύτην', sound: 'tayn HA-loo-sin TOW-tayn', gloss: 'this chain', note: 'Accusative feminine singular.' },
          { form: 'περίκειμαι', sound: 'pe-REE-kee-mahee', gloss: 'I have around me', note: 'Present middle/passive indicative, first singular.', href: '/lexicon/G4029' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does οὐδὲν ἐναντίον ποιήσας mean, and what case is οὐδὲν ἐναντίον?', answer: 'It means \'having done nothing contrary\', and the phrase is accusative of respect.' },
      { prompt: 'In τὴν ἅλυσιν ταύτην περίκειμαι, what is the function of τὴν ἅλυσιν ταύτην?', answer: 'It is the direct object of περίκειμαι, \'I have this chain around me\'.' },
    ],
  },
  {
    slug: 'acts-28-23',
    title: 'Participles describing how Paul testified',
    aim: 'Recognize present participles that describe the manner of the main verb.',
    practices: ['Find the main verb and the participles that describe how it was done.', 'Match each participle to the noun it agrees with.'],
    passage: { reference: 'Acts 28:23–28', href: '/word/read?book=Acts&chapter=28' },
    status: 'ready',
    notes: [
      { title: 'Participles of manner', body: 'In Acts 28:23 the main verb is ἐξετίθετο, \'he was expounding\'. Two present participles, διαμαρτυρόμενος and πείθων, agree with the subject and describe how he expounded: testifying and persuading. They do not add a separate main action.' },
    ],
    steps: [
      {
        title: 'The main verb',
        body: 'Locate the finite verb that carries the main statement.',
        lines: [
          { form: 'ἐξετίθετο', sound: 'e-XE-tee-the-to', gloss: 'he was expounding', note: 'Imperfect middle, third singular.', href: '/lexicon/G1620' },
        ],
      },
      {
        title: 'Participles that describe the manner',
        body: 'These participles agree with the subject of ἐξετίθετο and tell how he expounded.',
        lines: [
          { form: 'διαμαρτυρόμενος', sound: 'dee-a-mar-too-RO-me-nos', gloss: 'fully testifying', note: 'Present participle, nominative singular masculine.', href: '/lexicon/G1263' },
          { form: 'πείθων', sound: 'PEE-thon', gloss: 'persuading', note: 'Present participle, nominative singular masculine.', href: '/lexicon/G3982' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb in the clause with ἐξετίθετο?', answer: 'ἐξετίθετο is the main verb, and the participles describe how he expounded.' },
      { prompt: 'What case and number is διαμαρτυρόμενος?', answer: 'It is nominative singular masculine, agreeing with the subject.' },
    ],
  },
  {
    slug: 'acts-28-29',
    title: 'The dative of place',
    aim: 'Learn how a dative with ἐν names the place where something happens.',
    practices: ['Find the dative phrase that tells where Paul stayed.', 'Say the phrase for \'in his own rented dwelling\' from the text.'],
    passage: { reference: 'Acts 28:29–31', href: '/word/read?book=Acts&chapter=28' },
    status: 'ready',
    notes: [
      { title: 'Dative of place', body: 'In ἐν ἰδίῳ μισθώματι the noun μισθώματι is dative singular after the preposition ἐν. The phrase names the place where Paul remained for two years. Machen notes that ἐν with the dative marks place.' },
    ],
    steps: [
      {
        title: 'The place phrase',
        body: 'The dative μισθώματι is modified by the adjective ἰδίῳ, \'his own\'.',
        lines: [
          { form: 'ἐν ἰδίῳ μισθώματι', sound: 'en ee-DEE-o mis-THO-ma-tee', gloss: 'in his own rented dwelling', note: 'Dative singular after ἐν.' },
          { form: 'Ἐνέμεινεν', sound: 'e-NE-mee-nen', gloss: 'he remained', note: 'Aorist active indicative, third singular.', href: '/lexicon/G1696' },
        ],
      },
      {
        title: 'A second place phrase',
        body: 'In ἐν ἑαυτοῖς the dative plural is reflexive, \'among themselves\'.',
        lines: [
          { form: 'ἐν ἑαυτοῖς', sound: 'en he-ow-TOICE', gloss: 'among themselves', note: 'Dative plural of the reflexive pronoun.' },
          { form: 'ἀπῆλθον', sound: 'a-PAYL-thon', gloss: 'they went away', note: 'Aorist active indicative, third plural.', href: '/lexicon/G565' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is μισθώματι, and what does ἐν ἰδίῳ μισθώματι mean?', answer: 'It is dative singular, and the phrase means \'in his own rented dwelling\'.' },
      { prompt: 'What does ἐν ἑαυτοῖς mean, and what case is ἑαυτοῖς?', answer: 'It means \'among themselves\', and ἑαυτοῖς is dative plural.' },
    ],
  },
]
