import type { CourseLesson } from './types'

export const greekLukeMoreLessons: CourseLesson[] = [
  {
    slug: 'luke-more-5-1',
    title: 'An infinitive after a preposition',
    aim: 'See how a preposition plus an articular infinitive sets the time of the main verb.',
    practices: ['Read the phrase aloud and name the main verb.', 'Point to the article that turns the infinitive into a noun.'],
    passage: { reference: 'Luke 5:1–3', href: '/word/read?book=Luke&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'Preposition with the infinitive', body: 'Greek can put an article before an infinitive and treat the whole phrase like a noun. With ἐν the phrase marks the time: ἐν τῷ ἐπικεῖσθαι means "while the crowd was pressing on." The main verb of the sentence is ἐγένετο, and the infinitive clause hangs on the preposition rather than carrying the sentence. Machen treats this articular infinitive in his discussion of the infinitive.' },
    ],
    steps: [
      {
        title: 'The time phrase',
        body: 'The article τῷ with the infinitive ἐπικεῖσθαι forms one unit after ἐν. Read the phrase as a single block.',
        lines: [
          { form: 'ἐν τῷ τὸν ὄχλον ἐπικεῖσθαι', sound: 'en to ton OKH-lon e-pee-KEE-sthahee', gloss: 'while the crowd was pressing on', note: 'The article τῷ makes the infinitive a noun phrase.' },
          { form: 'ἐγένετο', sound: 'e-GHE-ne-to', gloss: 'it came to pass', note: 'This is the main verb of the sentence.', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'The main verb and its setting',
        body: 'The main verb ἐγένετο stands outside the prepositional phrase. The phrase tells when it happened.',
        lines: [
          { form: 'ἦν ἑστὼς παρὰ τὴν λίμνην', sound: 'ayn he-STOCE pa-RA tayn LIM-nayn', gloss: 'was standing by the lake' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the article τῷ do to the infinitive ἐπικεῖσθαι?', answer: 'It turns the infinitive into a noun phrase governed by ἐν, marking the time.' },
      { prompt: 'Which word is the main verb of Luke 5:1?', answer: 'ἐγένετο, since the infinitive ἐπικεῖσθαι depends on the preposition.' },
    ],
  },
  {
    slug: 'luke-more-5-4',
    title: 'Two commands in one sentence',
    aim: 'Notice how a singular and a plural imperative sit side by side.',
    practices: ['Read both imperatives and say who is addressed.', 'Find the future verb and compare it with the commands.'],
    passage: { reference: 'Luke 5:4–7', href: '/word/read?book=Luke&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'Imperative forms', body: 'A command can be given to one person or to several. ἐπανάγαγε is singular, spoken to Simon, while χαλάσατε is plural, spoken to the whole crew. The form of the verb shows the difference without any pronoun. Burton sets out the imperative in his treatment of mood.' },
    ],
    steps: [
      {
        title: 'Singular then plural',
        body: 'The first command addresses Simon alone; the second widens to those with him.',
        lines: [
          { form: 'ἐπανάγαγε', sound: 'e-pa-NA-ga-ghe', gloss: 'do put off', note: 'Singular imperative.', href: '/lexicon/G1877' },
          { form: 'χαλάσατε', sound: 'kha-LA-sa-te', gloss: 'do lower', note: 'Plural imperative.', href: '/lexicon/G5465' },
        ],
      },
      {
        title: 'A future answer',
        body: 'Simon answers with a future verb, not a command.',
        lines: [
          { form: 'χαλάσω', sound: 'kha-LA-so', gloss: 'I will let down', note: 'Future, first person singular.', href: '/lexicon/G5465' },
          { form: 'ἐπὶ δὲ τῷ ῥήματί σου', sound: 'e-PEE de to HRAY-ma-tee soo', gloss: 'but at your word' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which imperative is addressed to more than one person?', answer: 'χαλάσατε, the plural imperative, while ἐπανάγαγε is singular.' },
      { prompt: 'Is χαλάσω a command?', answer: 'No, it is a future verb in which Simon says what he will do.' },
    ],
  },
  {
    slug: 'luke-more-5-8',
    title: 'A participle before the main verb',
    aim: 'See how a participle sets the action that leads into the main verb.',
    practices: ['Read the participle and the main verb together.', 'Say what Simon did first and what he did next.'],
    passage: { reference: 'Luke 5:8–11', href: '/word/read?book=Luke&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'The aorist participle', body: 'The participle Ἰδὼν names an action done before the main verb. It agrees with Σίμων Πέτρος, the subject of προσέπεσεν. English often turns such a participle into a separate clause: "when Simon Peter saw, he fell at the knees of Jesus." Smyth describes the aorist participle in his section on participles.' },
    ],
    steps: [
      {
        title: 'The participle and its subject',
        body: 'The participle is nominative singular, matching Simon Peter.',
        lines: [
          { form: 'Ἰδὼν δὲ Σίμων Πέτρος', sound: 'ee-DON de SEE-mon PE-tros', gloss: 'when Simon Peter saw', note: 'The participle agrees with the subject that follows.' },
          { form: 'προσέπεσεν', sound: 'pro-SE-pe-sen', gloss: 'he fell at', note: 'The main verb of the sentence.', href: '/lexicon/G4363' },
        ],
      },
      {
        title: 'A second participle',
        body: 'A second participle, λέγων, introduces the words Simon speaks.',
        lines: [
          { form: 'λέγων', sound: 'LE-gon', gloss: 'saying', href: '/lexicon/G3004' },
          { form: 'ἀνὴρ ἁμαρτωλός εἰμι', sound: 'a-NAYR ha-mar-to-LOS ee-MEE', gloss: 'I am a sinful man' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle Ἰδὼν add to the sentence?', answer: 'It names the action Simon Peter did before he fell at Jesus\' knees.' },
      { prompt: 'Which word is the main verb?', answer: 'προσέπεσεν, since Ἰδὼν and λέγων are participles.' },
    ],
  },
  {
    slug: 'luke-more-5-12',
    title: 'A condition with ἐάν',
    aim: 'Learn how ἐάν with a subjunctive verb states an open condition.',
    practices: ['Read the condition and the conclusion it leads to.', 'Name the mood of the verb after ἐάν.'],
    passage: { reference: 'Luke 5:12–16', href: '/word/read?book=Luke&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'ἐάν with the subjunctive', body: 'The word ἐάν introduces a condition that is left open: "if you are willing." The verb that follows it, θέλῃς, is subjunctive. The main clause then states the result, δύνασαί με καθαρίσαι. Robertson discusses ἐάν with the subjunctive among conditional clauses.' },
    ],
    steps: [
      {
        title: 'The open condition',
        body: 'The condition is marked by ἐάν and a subjunctive verb.',
        lines: [
          { form: 'ἐὰν θέλῃς', sound: 'e-AN THE-lace', gloss: 'if you are willing', note: 'θέλῃς is subjunctive after ἐάν.' },
          { form: 'δύνασαί με καθαρίσαι', sound: 'DOO-na-sahee me ka-tha-REE-sahee', gloss: 'you are able to cleanse me', note: 'The main clause giving the result.' },
        ],
      },
      {
        title: 'The answer in the same pattern',
        body: 'Jesus answers with a command that matches the request.',
        lines: [
          { form: 'θέλω', sound: 'THE-lo', gloss: 'I am willing', href: '/lexicon/G2309' },
          { form: 'καθαρίσθητι', sound: 'ka-tha-RIS-thay-tee', gloss: 'do be cleansed', note: 'A command in the passive.', href: '/lexicon/G2511' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is θέλῃς after ἐάν?', answer: 'Subjunctive, which with ἐάν makes an open condition.' },
      { prompt: 'Where is the result of the condition stated?', answer: 'In the main clause δύνασαί με καθαρίσαι.' },
    ],
  },
  {
    slug: 'luke-more-5-17',
    title: 'A participle describes what someone was doing',
    aim: 'Read a present participle that tells what someone was doing alongside the main verb.',
    practices: ['Find the main verb in Luke 5:17 and say what the participle adds.', 'Say the sound of the participle for \'teaching\' syllable by syllable.'],
    passage: { reference: 'Luke 5:17–20', href: '/word/read?book=Luke&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'Participles that describe', body: 'A participle can describe what someone was doing at the time of the main verb. In this verse the main verb is ἦν, \'was\'. The participle διδάσκων tells what Jesus was doing: teaching. The same pattern appears with ἦσαν and καθήμενοι, where the participle describes the ones sitting there. Machen treats this descriptive use of the participle early on.' },
    ],
    steps: [
      {
        title: 'The main verb and its participle',
        body: 'The main verb ἦν carries the time. The participle adds the activity.',
        lines: [
          { form: 'ἦν', sound: 'AYN', gloss: 'was', href: '/lexicon/G1510' },
          { form: 'διδάσκων', sound: 'dee-DAS-kon', gloss: 'teaching', note: 'describes what he was doing', href: '/lexicon/G1321' },
        ],
      },
      {
        title: 'The ones sitting there',
        body: 'Here the participle follows the verb ἦσαν and names the people present.',
        lines: [
          { form: 'ἦσαν', sound: 'AY-san', gloss: 'there were', href: '/lexicon/G1510' },
          { form: 'καθήμενοι', sound: 'ka-THAY-me-noy', gloss: 'sitting by', href: '/lexicon/G2521' },
        ],
      },
    ],
    checks: [
      { prompt: 'In Luke 5:17, which word is the main verb, and what does διδάσκων add?', answer: 'The main verb is ἦν, and διδάσκων tells what he was doing, namely teaching.' },
      { prompt: 'What does the participle καθήμενοι describe in this verse?', answer: 'It describes the Pharisees and teachers of the law as sitting there.' },
    ],
  },
  {
    slug: 'luke-more-5-21',
    title: 'A purpose clause with ἵνα',
    aim: 'Recognize ἵνα with a subjunctive verb and find the main verb outside it.',
    practices: ['Name the main verb of Luke 5:24 and the verb inside the ἵνα clause.', 'Say the sound of εἰδῆτε and ἀφιέναι.'],
    passage: { reference: 'Luke 5:21–26', href: '/word/read?book=Luke&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'ἵνα with a subjunctive', body: 'In Luke 5:24 the clause begins with ἵνα and its verb εἰδῆτε is subjunctive. Here ἵνα means \'in order that\' or \'that\', giving the purpose of what follows. The main verb of the sentence is εἶπεν, \'he said\', which comes after the clause. Burton explains purpose clauses of this kind.' },
    ],
    steps: [
      {
        title: 'The clause and its verb',
        body: 'The ἵνα clause states the purpose; the main verb comes later in the sentence.',
        lines: [
          { form: 'ἵνα', sound: 'HEE-na', gloss: 'that', href: '/lexicon/G2443' },
          { form: 'εἰδῆτε', sound: 'ee-DAY-te', gloss: 'you may know', note: 'subjunctive verb inside the clause', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'The main verb outside the clause',
        body: 'After the purpose clause the sentence gives its main verb.',
        lines: [
          { form: 'εἶπεν', sound: 'EE-pen', gloss: 'He said', note: 'main verb of the sentence', href: '/lexicon/G2036' },
          { form: 'ἀφιέναι', sound: 'a-fee-E-nahee', gloss: 'to forgive', href: '/lexicon/G0863' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα introduce in Luke 5:24?', answer: 'It introduces a clause of purpose, \'that you may know\'.' },
      { prompt: 'Which verb is the main verb of the sentence, outside the ἵνα clause?', answer: 'The main verb is εἶπεν, \'he said\'.' },
    ],
  },
  {
    slug: 'luke-more-5-27',
    title: 'A present imperative gives a command',
    aim: 'Read a present imperative and see who is told to act.',
    practices: ['Find the imperative in Luke 5:27 and say who is commanded.', 'Say the sound of ἀκολούθει and μοι.'],
    passage: { reference: 'Luke 5:27–32', href: '/word/read?book=Luke&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'Commands in the present tense', body: 'In Luke 5:27 Jesus speaks to the tax collector and gives a command with a present imperative, ἀκολούθει, \'follow\'. The present imperative commonly calls for ongoing or habitual action. The word μοι names the one to be followed. Smyth sets out the imperative forms and their force.' },
    ],
    steps: [
      {
        title: 'The command',
        body: 'The imperative is the verb of the command; the main narrative verb εἶπεν introduces it.',
        lines: [
          { form: 'εἶπεν', sound: 'EE-pen', gloss: 'He said', href: '/lexicon/G2036' },
          { form: 'ἀκολούθει', sound: 'a-ko-LOO-thee', gloss: 'do follow', note: 'present imperative', href: '/lexicon/G0190' },
        ],
      },
      {
        title: 'The one to follow',
        body: 'The dative pronoun tells whom the command concerns.',
        lines: [
          { form: 'μοι', sound: 'moy', gloss: 'Me', href: '/lexicon/G3165' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is ἀκολούθει in Luke 5:27?', answer: 'It is a present imperative, a command to follow.' },
      { prompt: 'Who is told to follow, and whom?', answer: 'The tax collector Levi is told to follow Jesus.' },
    ],
  },
  {
    slug: 'luke-more-5-33',
    title: 'Fasting and prayers',
    aim: 'Learn to read a question about what people do, and to notice the present tense forms that describe their habits.',
    practices: ['Read the question in Luke 5:34 aloud and mark the main verb.', 'Find the two present passive forms in Luke 5:33 and 5:34.'],
    passage: { reference: 'Luke 5:33–36', href: '/word/read?book=Luke&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'Present passive forms', body: 'The form ποιοῦνται is present passive, \'they make for themselves\' or \'they make\'. The form δύνασθε is present middle/passive, \'you are able\'. The ending -νται or -σθε often marks this voice. Machen lists these endings.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'The main verb is δύνασθε, \'are you able\'. The infinitive ποιῆσαι completes it.',
        lines: [
          { form: 'μὴ δύνασθε', sound: 'may DOO-na-sthe', gloss: 'are you not able', note: 'The negative μὴ with a question expects a negative answer.' },
          { form: 'ποιῆσαι', sound: 'poy-AY-sahee', gloss: 'to make', note: 'Aorist infinitive.', href: '/lexicon/G4160' },
        ],
      },
      {
        title: 'What they do',
        body: 'The present forms describe regular practice.',
        lines: [
          { form: 'νηστεύουσιν', sound: 'nay-STEH-oo-sin', gloss: 'they fast', href: '/lexicon/G3522' },
          { form: 'ποιοῦνται', sound: 'poy-OON-tahee', gloss: 'they make', note: 'Present middle/passive.', href: '/lexicon/G4160' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb in the question of Luke 5:34?', answer: 'The main verb is δύνασθε, \'are you able\'.' },
      { prompt: 'What voice is ποιοῦνται?', answer: 'It is present middle/passive.' },
    ],
  },
  {
    slug: 'luke-more-5-37',
    title: 'New wine and old wineskins',
    aim: 'Learn to read a future passive verb and a verbal adjective of necessity in the parable of the wineskins.',
    practices: ['Say the future passive form ἐκχυθήσεται aloud, noting the -θησ- marker.', 'Find the verbal adjective βλητέον and state what it means.'],
    passage: { reference: 'Luke 5:37–39', href: '/word/read?book=Luke&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'Future passive and verbal adjective', body: 'The form ἐκχυθήσεται is future passive, \'will be spilled out\'. The ending -θησεται marks it. The form βλητέον is a verbal adjective ending in -τεον, meaning \'must be put\'. Machen treats these forms briefly.' },
    ],
    steps: [
      {
        title: 'The future passive',
        body: 'Look at the verb that tells what will happen to the wine.',
        lines: [
          { form: 'ἐκχυθήσεται', sound: 'ek-khoo-THAY-se-tahee', gloss: 'will be spilled out', note: 'Future passive, third singular.', href: '/lexicon/G1632' },
        ],
      },
      {
        title: 'The verbal adjective',
        body: 'Look at the word that says what must be done with the wine.',
        lines: [
          { form: 'βλητέον', sound: 'blay-TE-on', gloss: 'must be put', note: 'Verbal adjective of necessity.', href: '/lexicon/G0992' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἐκχυθήσεται mean?', answer: 'It means \'will be spilled out\'.' },
      { prompt: 'What does βλητέον mean?', answer: 'It means \'must be put\'.' },
    ],
  },
  {
    slug: 'luke-more-6-1',
    title: 'Plucking grain on the Sabbath',
    aim: 'Notice how a present participle describes the action of the main verb in the grainfield scene.',
    practices: ['Read the clause with ψώχοντες and say which verb it describes.', 'Say the participle ψώχοντες aloud and give its gloss.'],
    passage: { reference: 'Luke 6:1–5', href: '/word/read?book=Luke&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Present participle of manner', body: 'The form ψώχοντες is a present participle, nominative plural, \'rubbing\'. It tells how the disciples were eating the grain. Smyth describes such participles as expressing manner.' },
    ],
    steps: [
      {
        title: 'The main verbs',
        body: 'Two imperfect verbs carry the action of the disciples in the field.',
        lines: [
          { form: 'ἔτιλλον', sound: 'ET-il-lon', gloss: 'were plucking', note: 'Imperfect, third plural.', href: '/lexicon/G5089' },
          { form: 'ἤσθιον', sound: 'AY-sthee-on', gloss: 'were eating', note: 'Imperfect, third plural.', href: '/lexicon/G2068' },
        ],
      },
      {
        title: 'The participle',
        body: 'The participle says how they were eating.',
        lines: [
          { form: 'ψώχοντες', sound: 'PSO-khon-tes', gloss: 'rubbing [them]', note: 'Present participle, nominative plural.', href: '/lexicon/G5597' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle ψώχοντες describe?', answer: 'It describes how the disciples were eating, by rubbing the grain in their hands.' },
      { prompt: 'Which verbs are the main verbs of the clause with ψώχοντες?', answer: 'The main verbs are ἔτιλλον and ἤσθιον.' },
    ],
  },
  {
    slug: 'luke-more-6-6',
    title: 'A withered hand restored',
    aim: 'Learn to recognize an aorist passive verb and its ending in the healing of the hand.',
    practices: ['Say the aorist passive ἀπεκατεστάθη and name its tense.', 'Find the passive verb that tells what happened to the hand.'],
    passage: { reference: 'Luke 6:6–11', href: '/word/read?book=Luke&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Aorist passive', body: 'The form ἀπεκατεστάθη is aorist passive, \'was restored\'. The ending -θη marks the passive. Burton lists such forms among the aorist passives.' },
    ],
    steps: [
      {
        title: 'The command',
        body: 'Jesus gives a command before the hand is restored.',
        lines: [
          { form: 'ἔκτεινον', sound: 'EK-tee-non', gloss: 'do stretch out', note: 'Aorist imperative, second singular.', href: '/lexicon/G1614' },
        ],
      },
      {
        title: 'The passive verb',
        body: 'The hand is the subject of a passive verb.',
        lines: [
          { form: 'ἀπεκατεστάθη', sound: 'a-pe-ka-te-STA-thay', gloss: 'was restored', note: 'Aorist passive, third singular.', href: '/lexicon/G0600' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and voice is ἀπεκατεστάθη?', answer: 'It is aorist passive.' },
      { prompt: 'What does ἀπεκατεστάθη mean here?', answer: 'It means \'was restored\'.' },
    ],
  },
  {
    slug: 'luke-more-6-12',
    title: 'Choosing the twelve',
    aim: 'See how an aorist participle names an action that precedes the main verb.',
    practices: ['Read the clause with ἐκλεξάμενος and say which verb it precedes.', 'Say the participle ἐκλεξάμενος and give its gloss.'],
    passage: { reference: 'Luke 6:12–14', href: '/word/read?book=Luke&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Aorist participle of prior action', body: 'The form ἐκλεξάμενος is an aorist middle participle, \'having chosen out\'. It names an action done before the main verb ὠνόμασεν. Robertson notes that the aorist participle often expresses antecedent action.' },
    ],
    steps: [
      {
        title: 'The main verb',
        body: 'The main verb tells what Jesus did after choosing.',
        lines: [
          { form: 'ὠνόμασεν', sound: 'o-NO-ma-sen', gloss: 'He named', note: 'Aorist active, third singular.', href: '/lexicon/G3687' },
        ],
      },
      {
        title: 'The participle',
        body: 'The participle names the action that came first.',
        lines: [
          { form: 'ἐκλεξάμενος', sound: 'ek-lex-A-me-nos', gloss: 'having chosen out', note: 'Aorist middle participle, nominative singular.', href: '/lexicon/G1586' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle ἐκλεξάμενος mean?', answer: 'It means \'having chosen out\'.' },
      { prompt: 'Which action comes first, the choosing or the naming?', answer: 'The choosing comes first, and the naming follows.' },
    ],
  },
  {
    slug: 'luke-more-6-15',
    title: 'Simon who is called Zealot',
    aim: 'Learn to read a participle with the article as a descriptive title.',
    practices: ['Find the article before the participle.', 'Say the phrase aloud with the participle.'],
    passage: { reference: 'Luke 6:15–16', href: '/word/read?book=Luke&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Article with participle', body: 'The article can stand before a participle, making the participle act like a noun or a descriptive title. Here τὸν καλούμενον means \'the one being called\' and introduces the name that follows.' },
    ],
    steps: [
      {
        title: 'See the phrase',
        body: 'The phrase Σίμωνα τὸν καλούμενον ζηλωτὴν has an article, a participle, and a noun. The article ties the participle to Simon.',
        lines: [
          { form: 'Σίμωνα', sound: 'SEE-mo-na', gloss: 'Simon', href: '/lexicon/G4613' },
          { form: 'τὸν καλούμενον', sound: 'ton ka-LOO-me-non', gloss: 'the one being called' },
          { form: 'ζηλωτὴν', sound: 'dzay-lo-TAYN', gloss: 'Zealot', href: '/lexicon/G2208' },
        ],
      },
      {
        title: 'Read the whole title',
        body: 'The article and participle together describe Simon by the name that follows. Read the phrase as one unit.',
        lines: [
          { form: 'τὸν καλούμενον ζηλωτὴν', sound: 'ton ka-LOO-me-non dzay-lo-TAYN', gloss: 'the one called Zealot' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the article τόν do before the participle καλούμενον?', answer: 'It makes the participle act like a noun, \'the one being called\'.' },
      { prompt: 'Which word does the participle καλούμενον describe?', answer: 'It describes Simon, as the accusative form shows.' },
    ],
  },
  {
    slug: 'luke-more-6-17',
    title: 'A crowd from everywhere',
    aim: 'Notice how a genitive absolute phrase sets the scene before the main verb.',
    practices: ['Find the participle and its noun in the genitive.', 'Locate the main verb that follows.'],
    passage: { reference: 'Luke 6:17–19', href: '/word/read?book=Luke&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute', body: 'A participle in the nominative agrees with the subject of the main verb and can give the setting before it. Here καταβὰς μετ᾽ αὐτῶν gives the setting before the main verb ἔστη.' },
    ],
    steps: [
      {
        title: 'The setting phrase',
        body: 'The participle καταβὰς is nominative, agreeing with the subject of ἔστη. The phrase μετ᾽ αὐτῶν tells with whom he came down.',
        lines: [
          { form: 'καταβὰς', sound: 'ka-ta-BAS', gloss: 'having descended', href: '/lexicon/G2597' },
          { form: 'μετ᾽ αὐτῶν', sound: 'met ow-TON', gloss: 'with them' },
        ],
      },
      {
        title: 'The main verb',
        body: 'After the setting phrase, the main verb ἔστη tells what he did.',
        lines: [
          { form: 'ἔστη', sound: 'ES-tay', gloss: 'he stood', href: '/lexicon/G2476' },
          { form: 'ἐπὶ τόπου πεδινοῦ', sound: 'e-PEE TO-poo pe-dee-NOO', gloss: 'on a level place' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the main verb after the setting phrase?', answer: 'ἔστη, \'he stood\'.' },
      { prompt: 'What case is the participle καταβὰς?', answer: 'It is nominative, agreeing with the subject of the main verb.' },
    ],
  },
  {
    slug: 'luke-more-6-20',
    title: 'Blessed are the poor',
    aim: 'Learn to read a blessing saying with a participle and a future promise.',
    practices: ['Read Luke 6:20 aloud and find the participle.', 'Match each blessing with its future verb.'],
    passage: { reference: 'Luke 6:20–23', href: '/word/read?book=Luke&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Participles as nouns', body: 'The form πεινῶντες is a present participle used as a noun, \'those who are hungering\'. The article οἱ marks it as a group. Burton describes this use of the participle.' },
    ],
    steps: [
      {
        title: 'The blessing',
        body: 'μακάριοι is an adjective, \'blessed\', and the article οἱ with πτωχοί names the group.',
        lines: [
          { form: 'μακάριοι οἱ πτωχοί', sound: 'ma-KA-ree-oy hoy pto-KHOY', gloss: 'blessed are the poor' },
          { form: 'ὑμετέρα ἐστὶν ἡ βασιλεία', sound: 'hoo-me-TE-ra es-TIN hay ba-see-LEE-a', gloss: 'yours is the kingdom', note: 'The possessive adjective ὑμετέρα stands first for emphasis.' },
        ],
      },
      {
        title: 'The promise',
        body: 'The future verbs answer the blessing.',
        lines: [
          { form: 'χορτασθήσεσθε', sound: 'khor-ta-STHAY-ses-the', gloss: 'you will be filled', note: 'Future passive.', href: '/lexicon/G5526' },
          { form: 'γελάσετε', sound: 'ghe-LA-se-te', gloss: 'you will laugh', href: '/lexicon/G1070' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle πεινῶντες mean here?', answer: 'It means \'those who are hungering\'.' },
      { prompt: 'What tense is γελάσετε?', answer: 'It is future active.' },
    ],
  },
  {
    slug: 'luke-more-6-24',
    title: 'Woe to the rich',
    aim: 'Learn to read a woe saying with a dative of address and a ὅτι clause.',
    practices: ['Identify the dative phrase after οὐαί.', 'Read the ὅτι clause as the reason.'],
    passage: { reference: 'Luke 6:24–26', href: '/word/read?book=Luke&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Woe with dative', body: 'The word οὐαί can be followed by a dative phrase naming those addressed. Here ὑμῖν τοῖς πλουσίοις means \'to you who are rich\'. The ὅτι clause gives the reason for the woe.' },
    ],
    steps: [
      {
        title: 'The address',
        body: 'After οὐαί, the dative ὑμῖν and the article with the adjective τοῖς πλουσίοις name the people addressed.',
        lines: [
          { form: 'τοῖς πλουσίοις', sound: 'toice ploo-SEE-oice', gloss: 'who are rich' },
        ],
      },
      {
        title: 'The reason',
        body: 'The ὅτι clause states why the woe is spoken. The verb ἀπέχετε is present tense.',
        lines: [
          { form: 'ὅτι ἀπέχετε τὴν παράκλησιν ὑμῶν', sound: 'HO-tee a-PE-khe-te tayn pa-RA-klay-sin hoo-MON', gloss: 'for you are receiving your comfort' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are the words ὑμῖν and τοῖς πλουσίοις?', answer: 'They are dative, naming those addressed by the woe.' },
      { prompt: 'What does the ὅτι clause give?', answer: 'It gives the reason for the woe.' },
    ],
  },
  {
    slug: 'luke-more-6-27',
    title: 'Loving those who hate you',
    aim: 'Read a series of present imperatives addressed to hearers and match each command to the people it concerns.',
    practices: ['Say each imperative aloud and name the person it is spoken to.', 'Match each participle to the noun it describes.'],
    passage: { reference: 'Luke 6:27–31', href: '/word/read?book=Luke&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Present imperatives', body: 'The commands here are present imperatives: ἀγαπᾶτε, ποιεῖτε, εὐλογεῖτε, προσεύχεσθε, πάρεχε, δίδου. They direct ongoing action rather than a single act. Several are followed by a participle that names the people involved, as in τοὺς ἀγαπῶντας ὑμᾶς. Machen treats the present imperative as a command to keep doing something.' },
    ],
    steps: [
      {
        title: 'Commands to keep doing',
        body: 'Each imperative below is a present imperative, so it asks for continued action.',
        lines: [
          { form: 'ἀγαπᾶτε', sound: 'a-ga-PA-te', gloss: 'do love', href: '/lexicon/G0025' },
          { form: 'εὐλογεῖτε', sound: 'yoo-lo-GHEE-te', gloss: 'do bless', href: '/lexicon/G2127' },
          { form: 'προσεύχεσθε', sound: 'pro-SYOO-khe-sthe', gloss: 'do pray', href: '/lexicon/G4336' },
        ],
      },
      {
        title: 'Who is meant',
        body: 'A participle with the article names the people the command concerns.',
        lines: [
          { form: 'τοῖς μισοῦσιν ὑμᾶς', sound: 'mi-SOO-sin ew-MAS', gloss: 'to those hating you' },
          { form: 'τῷ τύπτοντί σε', sound: 'to TOO-pton-tee se', gloss: 'to the one striking you' },
          { form: 'Παντὶ αἰτοῦντί σε', sound: 'pan-TEE ahee-TOON-tee se', gloss: 'to everyone asking you' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of action does ἀγαπᾶτε ask for?', answer: 'It is a present imperative, asking for ongoing love.' },
      { prompt: 'Who are τοῖς μισοῦσιν ὑμᾶς?', answer: 'They are the people who hate the hearers.' },
    ],
  },
  {
    slug: 'luke-more-6-32',
    title: 'What credit is it',
    aim: 'Learn to read a conditional question with εἰ and ἐὰν and the word χάρις.',
    practices: ['Read Luke 6:32 and 6:33 aloud and compare εἰ and ἐὰν.', 'Find the repeated question ποία ὑμῖν χάρις ἐστίν.'],
    passage: { reference: 'Luke 6:32–36', href: '/word/read?book=Luke&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'εἰ and ἐὰν', body: 'εἰ with the present indicative states a condition as real. ἐὰν with the subjunctive states a condition as possible. Both appear in these verses. Robertson notes the difference.' },
    ],
    steps: [
      {
        title: 'The real condition',
        body: 'εἰ ἀγαπᾶτε is a present condition, \'if you love\'.',
        lines: [
          { form: 'εἰ ἀγαπᾶτε', sound: 'ee a-ga-PA-te', gloss: 'if you love' },
          { form: 'ποία ὑμῖν χάρις ἐστίν', sound: 'POY-a hoo-MIN KHA-ris es-TIN', gloss: 'what credit is it to you', note: 'χάρις here means credit or thanks.' },
        ],
      },
      {
        title: 'The possible condition',
        body: 'ἐὰν with the subjunctive names a possible case.',
        lines: [
          { form: 'ἐὰν ἀγαθοποιῆτε', sound: 'e-AN a-ga-tho-poy-AY-te', gloss: 'if you shall do good' },
          { form: 'τὸ αὐτὸ ποιοῦσιν', sound: 'to ow-TO poy-OO-sin', gloss: 'they perform the same', note: 'The phrase closes the comparison with sinners.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word introduces a possible condition with the subjunctive?', answer: 'ἐὰν introduces a possible condition with the subjunctive.' },
      { prompt: 'What does χάρις mean in the question ποία ὑμῖν χάρις ἐστίν;', answer: 'It means credit or thanks.' },
    ],
  },
  {
    slug: 'luke-more-6-37',
    title: 'Judging and being judged',
    aim: 'Notice how an active imperative is paired with a passive form of the same verb.',
    practices: ['Pair each command with the passive form that follows it.', 'Say the passive forms aloud.'],
    passage: { reference: 'Luke 6:37–38', href: '/word/read?book=Luke&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Active command, passive result', body: 'Each command is followed by a passive form of the same verb: κρίνετε with κριθῆτε, καταδικάζετε with καταδικασθῆτε, ἀπολύετε with ἀπολυθήσεσθε, δίδοτε with δοθήσεται. The passive shifts the hearer from doing to receiving. Burton describes the passive as representing the subject as acted upon.' },
    ],
    steps: [
      {
        title: 'The commands',
        body: 'These are present imperatives in the active voice.',
        lines: [
          { form: 'μὴ κρίνετε', sound: 'may KREE-ne-te', gloss: 'do not judge' },
          { form: 'μὴ καταδικάζετε', sound: 'may ka-ta-dee-KADZ-e-te', gloss: 'do not condemn' },
          { form: 'δίδοτε', sound: 'DEE-do-te', gloss: 'do give', href: '/lexicon/G1325' },
        ],
      },
      {
        title: 'The passive answers',
        body: 'The passive forms name what the hearers will receive.',
        lines: [
          { form: 'κριθῆτε', sound: 'kree-THAY-te', gloss: 'you may be judged', href: '/lexicon/G2919' },
          { form: 'ἀπολυθήσεσθε', sound: 'a-po-loo-THAY-se-sthe', gloss: 'you will be forgiven', href: '/lexicon/G0630' },
          { form: 'δοθήσεται', sound: 'do-THAY-se-tahee', gloss: 'it will be given', href: '/lexicon/G1325' },
        ],
      },
    ],
    checks: [
      { prompt: 'What voice are κριθῆτε and καταδικασθῆτε?', answer: 'They are passive, naming what the hearers receive.' },
      { prompt: 'Which command is answered by δοθήσεται?', answer: 'δίδοτε is answered by δοθήσεται.' },
    ],
  },
  {
    slug: 'luke-more-6-39',
    title: 'The splinter and the beam',
    aim: 'Read questions that use an infinitive after a verb of ability or saying.',
    practices: ['Find the infinitive in each question.', 'Say the question aloud with its main verb.'],
    passage: { reference: 'Luke 6:39–42', href: '/word/read?book=Luke&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Infinitives after another verb', body: 'An infinitive can complete the meaning of another verb. In δύναται τυφλὸς τυφλὸν ὁδηγεῖν the infinitive ὁδηγεῖν depends on δύναται, and in δύνασαι λέγειν it depends on δύνασαι. Smyth describes the infinitive as completing the sense of verbs of ability and effort.' },
    ],
    steps: [
      {
        title: 'Ability and its infinitive',
        body: 'The main verb states ability; the infinitive names the action.',
        lines: [
          { form: 'δύναται', sound: 'DOO-na-tahee', gloss: 'is able', href: '/lexicon/G1410' },
          { form: 'ὁδηγεῖν', sound: 'ho-day-GHIN', gloss: 'to lead', href: '/lexicon/G3594' },
          { form: 'δύνασαι λέγειν', sound: 'DOO-na-sahee LE-ghin', gloss: 'are you able to say' },
        ],
      },
      {
        title: 'The two objects',
        body: 'The question sets a splinter against a beam.',
        lines: [
          { form: 'τὸ κάρφος', sound: 'to KAR-fos', gloss: 'the splinter' },
          { form: 'τὴν δοκὸν', sound: 'tayn do-KON', gloss: 'the beam' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the infinitive ὁδηγεῖν depend on?', answer: 'It depends on δύναται, the verb of ability.' },
      { prompt: 'What two things does the question compare?', answer: 'It compares the splinter in the brother\'s eye with the beam in one\'s own eye.' },
    ],
  },
  {
    slug: 'luke-more-6-43',
    title: 'A tree and its fruit',
    aim: 'Learn to read a short clause built from a noun, an adjective, and a participle.',
    practices: ['Read δένδρον καλὸν ποιοῦν καρπὸν σαπρόν aloud, keeping the participle with the noun it describes.', 'Find the two clauses joined by οὐδέ and note how the adjectives swap places.'],
    passage: { reference: 'Luke 6:43–45', href: '/word/read?book=Luke&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Adjectives that agree', body: 'Greek adjectives match the noun they describe in gender, number, and case. In δένδρον καλὸν the adjective καλόν is neuter singular nominative, the same as δένδρον. In καρπὸν σαπρόν the adjective is masculine singular accusative, matching καρπόν. The participle ποιοῦν also agrees with δένδρον, so it is the tree that produces.' },
    ],
    steps: [
      {
        title: 'The first clause',
        body: 'Start with the subject and its adjective, then add the participle and its object.',
        lines: [
          { form: 'δένδρον καλὸν', sound: 'DEN-dron ka-LON', gloss: 'a good tree', note: 'Both words are neuter singular nominative.' },
          { form: 'ποιοῦν', sound: 'poy-OON', gloss: 'producing', note: 'A participle agreeing with δένδρον.', href: '/lexicon/G4160' },
          { form: 'καρπὸν σαπρόν', sound: 'kar-PON sa-PRON', gloss: 'bad fruit', note: 'Accusative object of ποιοῦν.' },
        ],
      },
      {
        title: 'The second clause',
        body: 'οὐδέ joins a matching clause with the adjectives reversed.',
        lines: [
          { form: 'οὐδὲ πάλιν δένδρον σαπρὸν', sound: 'oo-DE PA-lin DEN-dron sa-PRON', gloss: 'nor again a bad tree' },
        ],
      },
    ],
    checks: [
      { prompt: 'In δένδρον καλόν, why does καλόν end the way it does?', answer: 'It is neuter singular nominative to agree with δένδρον.' },
      { prompt: 'What does the participle ποιοῦν describe?', answer: 'It describes the tree, agreeing with δένδρον, as the one producing fruit.' },
    ],
  },
  {
    slug: 'luke-more-6-46',
    title: 'Calling and doing',
    aim: 'Notice how a present participle names the person who does something.',
    practices: ['Read the string of participles in verse 47 and say which noun each one describes.', 'Compare the two participles in verse 49, one positive and one negated.'],
    passage: { reference: 'Luke 6:46–49', href: '/word/read?book=Luke&chapter=6' },
    status: 'ready',
    notes: [
      { title: 'Participles with the article', body: 'A participle with the article can act like a noun. In ὁ ἐρχόμενος the article and participle together mean the one who is coming. In verse 49, ὁ ἀκούσας καὶ μὴ ποιήσας means the one who heard and did not do. The article carries the person; the participles describe him.' },
    ],
    steps: [
      {
        title: 'The one who comes',
        body: 'The article and the participles form a single description of a person.',
        lines: [
          { form: 'Πᾶς ὁ ἐρχόμενος', sound: 'pas ho er-KHO-me-nos', gloss: 'everyone who is coming', note: 'The article with a participle marks the person.' },
          { form: 'ποιῶν αὐτούς', sound: 'ow-TOOS', gloss: 'doing them' },
        ],
      },
      {
        title: 'The one who did not do',
        body: 'The same pattern appears with a negated participle.',
        lines: [
          { form: 'Ὁ δὲ ἀκούσας', sound: 'ho de a-KOO-sas', gloss: 'the one however having heard' },
          { form: 'καὶ μὴ ποιήσας', sound: 'poy-AY-sas', gloss: 'and not having done', note: 'μή negates the participle.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the article do in ὁ ἐρχόμενος?', answer: 'It makes the participle act like a noun, meaning the one who is coming.' },
      { prompt: 'Which word negates the participle in μὴ ποιήσας?', answer: 'The word μή, which negates the participle.' },
    ],
  },
  {
    slug: 'luke-more-7-1',
    title: 'A centurion sends elders',
    aim: 'Learn how a genitive absolute sets the scene apart from the main verb.',
    practices: ['Read ἀκούσας δὲ περὶ τοῦ Ἰησοῦ and name the main verb that follows.', 'Find the participle in verse 4 that agrees with the subject of παρεκάλουν.'],
    passage: { reference: 'Luke 7:1–5', href: '/word/read?book=Luke&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'A participle before the main verb', body: 'In verse 3 the participle ἀκούσας comes first and agrees with the subject of the main verb ἀπέστειλεν. It is not the main verb; it tells what happened first. The main verb is ἀπέστειλεν, he sent. A grammar such as Machen calls this use of the participle adverbial.' },
    ],
    steps: [
      {
        title: 'Hearing, then sending',
        body: 'The participle gives the circumstance; the finite verb gives the action.',
        lines: [
          { form: 'ἀκούσας δὲ περὶ τοῦ Ἰησοῦ', sound: 'a-KOO-sas de pe-REE too ee-SOO', gloss: 'having heard then about Jesus', note: 'The participle agrees with the one who acts in the main verb.' },
          { form: 'ἀπέστειλεν πρὸς αὐτὸν', sound: 'a-PES-tee-len pros ow-TON', gloss: 'he sent to him', note: 'This is the main verb of the sentence.' },
        ],
      },
      {
        title: 'Coming and begging',
        body: 'Two more participles describe the elders as they arrive.',
        lines: [
          { form: 'οἱ δὲ παραγενόμενοι', sound: 'hoy de pa-ra-ghe-NO-me-noy', gloss: 'and the ones having come' },
          { form: 'παρεκάλουν αὐτὸν σπουδαίως', sound: 'pa-re-KA-loon ow-TON spoo-DAHEE-oce', gloss: 'they were begging him earnestly', note: 'This is the main verb here.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb in verse 3?', answer: 'ἀπέστειλεν, he sent, is the main verb; ἀκούσας is a participle.' },
      { prompt: 'Who is the subject of ἀκούσας?', answer: 'The centurion, the same person who is the subject of ἀπέστειλεν.' },
    ],
  },
  {
    slug: 'luke-more-7-6',
    title: 'A word from the centurion',
    aim: 'Learn to read a purpose clause with ἵνα and a subjunctive verb.',
    practices: ['Read ἵνα ὑπὸ τὴν στέγην μου εἰσέλθῃς and name the main verb outside it.', 'Find the three imperatives in verse 8 and note their endings.'],
    passage: { reference: 'Luke 7:6–10', href: '/word/read?book=Luke&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'ἵνα with a subjunctive', body: 'In verse 6 the centurion says ἱκανός εἰμι ἵνα ... εἰσέλθῃς. The main verb is εἰμι, I am. The ἵνα clause with the subjunctive εἰσέλθῃς completes the thought after ἱκανός. Here ἵνα does not express purpose; it introduces what the speaker is not worthy for.' },
    ],
    steps: [
      {
        title: 'Not worthy for this',
        body: 'The main clause states the claim; the ἵνα clause states what it concerns.',
        lines: [
          { form: 'οὐ γὰρ ἱκανός εἰμι', sound: 'oo gar hee-ka-NOS EE-mee', gloss: 'for I am not worthy', note: 'εἰμι is the main verb.' },
        ],
      },
      {
        title: 'Commands and their answers',
        body: 'The centurion gives short commands, each answered by a present verb.',
        lines: [
          { form: 'πορεύθητι', sound: 'po-RYOO-thay-tee', gloss: 'do go', note: 'An aorist imperative.', href: '/lexicon/G4198' },
          { form: 'ἔρχου', sound: 'ER-khoo', gloss: 'do come', note: 'A present imperative.', href: '/lexicon/G2064' },
          { form: 'ποίησον τοῦτο', sound: 'POY-ay-son TOO-to', gloss: 'do enact this' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb in ἱκανός εἰμι ἵνα ... εἰσέλθῃς?', answer: 'εἰμι, I am, is the main verb; εἰσέλθῃς is subjunctive inside the ἵνα clause.' },
      { prompt: 'What mood is εἰσέλθῃς?', answer: 'It is subjunctive, following ἵνα.' },
    ],
  },
  {
    slug: 'luke-more-7-11',
    title: 'A participle describes a town',
    aim: 'Recognize a present passive participle used to describe a noun.',
    practices: ['Find the participle that describes the town.', 'Say what the crowd was doing with Jesus.'],
    passage: { reference: 'Luke 7:11–13', href: '/word/read?book=Luke&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Describing with a participle', body: 'The phrase εἰς πόλιν καλουμένην Ναΐν uses a participle to describe the town. The form καλουμένην is a present passive participle, accusative singular feminine, matching πόλιν. It means \'being called\'. A participle can act like an adjective and give more information about a noun.' },
    ],
    steps: [
      {
        title: 'The town described',
        body: 'The participle agrees with the noun it describes in gender, number, and case.',
        lines: [
          { form: 'πόλιν', sound: 'PO-lin', gloss: 'a town', href: '/lexicon/G4172' },
          { form: 'καλουμένην', sound: 'ka-loo-ME-nayn', gloss: 'being called', note: 'present passive participle, accusative singular feminine', href: '/lexicon/G2564' },
          { form: 'Ναΐν', sound: 'na-IN', gloss: 'Nain', href: '/lexicon/G3484' },
        ],
      },
      {
        title: 'The crowd with him',
        body: 'The imperfect verb συνεπορεύοντο tells what the crowd was doing as Jesus went.',
        lines: [
          { form: 'αὐτῷ', sound: 'ow-TO', gloss: 'with Him', href: '/lexicon/G0846' },
          { form: 'ὄχλος', sound: 'OKH-los', gloss: 'a crowd', href: '/lexicon/G3793' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle καλουμένην describe?', answer: 'It describes πόλιν, the town, and means \'being called\'.' },
      { prompt: 'What were the disciples and the crowd doing?', answer: 'They were going along with Jesus.' },
    ],
  },
  {
    slug: 'luke-more-7-14',
    title: 'A command to rise',
    aim: 'Recognize an aorist passive imperative and its force.',
    practices: ['Find the command spoken to the young man.', 'Note who is told to speak and to whom.'],
    passage: { reference: 'Luke 7:14–17', href: '/word/read?book=Luke&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'The imperative ἐγέρθητι', body: 'The word ἐγέρθητι is an aorist passive imperative, second person singular. It is a direct command: \'be raised\' or \'rise\'. The same form is used in the next verse\'s report, where the dead man sat up. The imperative gives the command; the narrative tells what happened.' },
    ],
    steps: [
      {
        title: 'The command',
        body: 'Jesus speaks directly to the young man with an imperative.',
        lines: [
          { form: 'νεανίσκε', sound: 'ne-a-NEE-ske', gloss: 'Young man', note: 'vocative', href: '/lexicon/G3495' },
          { form: 'σοὶ', sound: 'SOY', gloss: 'to you', href: '/lexicon/G4771' },
          { form: 'λέγω', sound: 'LE-go', gloss: 'I say', href: '/lexicon/G3004' },
        ],
      },
      {
        title: 'The result',
        body: 'The next verse reports that the dead man sat up and began to speak.',
        lines: [
          { form: 'ἀνεκάθισεν', sound: 'a-ne-KA-thee-sen', gloss: 'sat up', href: '/lexicon/G0339' },
          { form: 'ὁ νεκρὸς', sound: 'ho ne-KROS', gloss: 'the dead man' },
          { form: 'ἤρξατο λαλεῖν', sound: 'AYR-xa-to la-LIN', gloss: 'began to speak' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of verb is ἐγέρθητι?', answer: 'It is an aorist passive imperative, a direct command meaning \'rise\'.' },
      { prompt: 'What did the dead man do after the command?', answer: 'He sat up and began to speak.' },
    ],
  },
  {
    slug: 'luke-more-7-18',
    title: 'A participle as a title',
    aim: 'See how a present participle can name a person.',
    practices: ['Find the participle used as a title for the coming one.', 'Note the question asked about another.'],
    passage: { reference: 'Luke 7:18–23', href: '/word/read?book=Luke&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'ὁ ἐρχόμενος', body: 'The phrase ὁ ἐρχόμενος uses a present middle/passive participle with the article. Together they act like a noun: \'the coming one\'. The question asks whether Jesus is this expected figure or whether they should look for another. The participle is not a main verb here; it names the person.' },
    ],
    steps: [
      {
        title: 'The title',
        body: 'The article with a participle can make it a title.',
        lines: [
          { form: 'σὺ εἶ', sound: 'soo EE', gloss: 'You are' },
          { form: 'ὁ ἐρχόμενος', sound: 'ho er-KHO-me-nos', gloss: 'the coming One', note: 'present participle with the article' },
          { form: 'ἢ', sound: 'AY', gloss: 'or', href: '/lexicon/G2228' },
        ],
      },
      {
        title: 'Another',
        body: 'The same question is repeated with ἄλλον, \'another\'.',
        lines: [
          { form: 'ἄλλον', sound: 'AL-lon', gloss: 'another', href: '/lexicon/G0243' },
          { form: 'προσδοκῶμεν', sound: 'pros-do-KO-men', gloss: 'are we to look for', href: '/lexicon/G4328' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ὁ ἐρχόμενος mean?', answer: 'It means \'the coming One\', a title made from a participle with the article.' },
      { prompt: 'What two options does the question give?', answer: 'It asks whether Jesus is the coming One or whether they should look for another.' },
    ],
  },
  {
    slug: 'luke-more-7-24',
    title: 'A participle after a verb of beginning',
    aim: 'Recognize an infinitive that completes ἤρξατο.',
    practices: ['Find the verb that means \'began\'.', 'Note what verb follows it.'],
    passage: { reference: 'Luke 7:24–28', href: '/word/read?book=Luke&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'ἤρξατο λέγειν', body: 'The phrase ἤρξατο λέγειν means \'he began to speak\'. The verb ἤρξατο is followed by a present infinitive, λέγειν, which completes its meaning. The infinitive is not the main verb; the main verb is ἤρξατο.' },
    ],
    steps: [
      {
        title: 'Began to speak',
        body: 'A verb of beginning can take an infinitive to say what was begun.',
        lines: [
          { form: 'ἤρξατο', sound: 'AYR-xa-to', gloss: 'He began', note: 'aorist middle, third singular', href: '/lexicon/G0757' },
          { form: 'λέγειν', sound: 'LE-ghin', gloss: 'to speak', note: 'present infinitive', href: '/lexicon/G3004' },
          { form: 'πρὸς', sound: 'pros', gloss: 'to', href: '/lexicon/G4314' },
        ],
      },
      {
        title: 'About John',
        body: 'The topic is introduced with περὶ Ἰωάννου.',
        lines: [
          { form: 'περὶ', sound: 'pe-REE', gloss: 'concerning', href: '/lexicon/G4012' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἤρξατο λέγειν mean?', answer: 'It means \'he began to speak\', with λέγειν as an infinitive completing ἤρξατο.' },
      { prompt: 'Which word is the main verb in the phrase ἤρξατο λέγειν?', answer: 'The main verb is ἤρξατο; λέγειν is an infinitive.' },
    ],
  },
  {
    slug: 'luke-more-7-29',
    title: 'Aorist participles in a scene of response',
    aim: 'Read two aorist participles that describe how people responded, and see how they attach to the main verb.',
    practices: ['Find the main verb in each half of the sentence.', 'Say what the participle adds: the action that shows how the main verb happened.'],
    passage: { reference: 'Luke 7:29–30', href: '/word/read?book=Luke&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Aorist participle before the main verb', body: 'In καὶ πᾶς ὁ λαὸς ἀκούσας ... ἐδικαίωσαν, the participle ἀκούσας comes before the main verb ἐδικαίωσαν. It names an action done first, and the main verb reports the result. The participle is nominative singular because it agrees with ὁ λαός. In βαπτισθέντες τὸ βάπτισμα Ἰωάννου the participle is nominative plural and agrees with the subject that includes the tax collectors. A grammar such as Robertson describes this kind of participle as attendant circumstance.' },
    ],
    steps: [
      {
        title: 'The first participle',
        body: 'ἀκούσας is aorist and nominative singular. It agrees with ὁ λαός, the people who heard.',
        lines: [
          { form: 'ἀκούσας', sound: 'a-KOO-sas', gloss: 'having heard', note: 'aorist participle, nominative singular masculine', href: '/lexicon/G0191' },
          { form: 'ὁ λαὸς', sound: 'ho la-OS', gloss: 'the people', note: 'nominative singular, the subject of the main verb' },
        ],
      },
      {
        title: 'The main verb and the second participle',
        body: 'ἐδικαίωσαν is the main verb. βαπτισθέντες is another aorist participle, plural, agreeing with the same subject group.',
        lines: [
          { form: 'ἐδικαίωσαν', sound: 'e-dee-KAHEE-o-san', gloss: 'they declared as righteous', note: 'aorist indicative, third plural', href: '/lexicon/G1344' },
          { form: 'βαπτισθέντες', sound: 'ba-ptis-THEN-tes', gloss: 'having been baptized', note: 'aorist passive participle, nominative plural', href: '/lexicon/G0907' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the main verb of the first clause?', answer: 'ἐδικαίωσαν is the main verb; ἀκούσας is a participle.' },
      { prompt: 'What does βαπτισθέντες agree with?', answer: 'It is nominative plural and agrees with the subject group that includes the tax collectors.' },
    ],
  },
  {
    slug: 'luke-more-7-31',
    title: 'Questions with τίνι and the dative of comparison',
    aim: 'Read two questions that use τίνι and a dative, and see how the dative names the thing compared.',
    practices: ['Find the two questions in the verse.', 'Say what the dative after ὅμοιοι names.'],
    passage: { reference: 'Luke 7:31–35', href: '/word/read?book=Luke&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Dative after ὅμοιοι', body: 'The question τίνι ὁμοιώσω asks to what the speaker will liken the men. The answer uses ὅμοιοί εἰσιν παιδίοις, where the dative παιδίοις names the thing they are like. The dative marks the point of comparison, not the subject. A grammar such as Smyth treats this dative as the dative of likeness.' },
    ],
    steps: [
      {
        title: 'The two questions',
        body: 'τίνι is the same form in both questions. The first asks about likening; the second asks about being like.',
        lines: [
          { form: 'τίνι', sound: 'TEE-nee', gloss: 'to what', note: 'dative singular of the question word', href: '/lexicon/G5101' },
          { form: 'ὁμοιώσω', sound: 'ho-moy-O-so', gloss: 'will I liken', note: 'future indicative, first singular', href: '/lexicon/G3666' },
        ],
      },
      {
        title: 'The dative of likeness',
        body: 'ὅμοιοι is an adjective meaning like. παιδίοις is the dative that names what they are like.',
        lines: [
          { form: 'ὅμοιοί', sound: 'HO-moy-oy', gloss: 'like', note: 'nominative plural masculine adjective', href: '/lexicon/G3664' },
          { form: 'παιδίοις', sound: 'pahee-DEE-oice', gloss: 'to little children', note: 'dative plural, the point of comparison', href: '/lexicon/G3813' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is παιδίοις and what does it mark?', answer: 'It is dative and marks the thing to which the men are compared.' },
      { prompt: 'Which word asks the question in both halves of the verse?', answer: 'τίνι is the question word in both questions.' },
    ],
  },
  {
    slug: 'luke-more-7-36',
    title: 'ἵνα with a subjunctive after a verb of asking',
    aim: 'Read ἵνα φάγῃ after Ἠρώτα and see how the subjunctive fills out the request.',
    practices: ['Find the main verb of asking.', 'Say what the ἵνα clause adds to the request.'],
    passage: { reference: 'Luke 7:36–38', href: '/word/read?book=Luke&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'ἵνα after a verb of asking', body: 'Ἠρώτα is the main verb, an imperfect of asking. The clause ἵνα φάγῃ μετ᾽ αὐτοῦ states what was asked. Here ἵνα introduces the content of the request, not a purpose. φάγῃ is aorist subjunctive, third singular. A grammar such as Burton calls this use of ἵνα substantival, because the clause fills the place of the object.' },
    ],
    steps: [
      {
        title: 'The main verb',
        body: 'Ἠρώτα is the main verb and carries the asking. The ἵνα clause depends on it.',
        lines: [
          { form: 'Ἠρώτα', sound: 'ay-RO-ta', gloss: 'was asking', note: 'imperfect indicative, third singular', href: '/lexicon/G2065' },
          { form: 'ἵνα', sound: 'HEE-na', gloss: 'that', note: 'introduces the content of the request', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'The subjunctive',
        body: 'φάγῃ is aorist subjunctive. It states what the person asked to happen.',
        lines: [
          { form: 'φάγῃ', sound: 'FA-ghay', gloss: 'he may eat', note: 'aorist subjunctive, third singular', href: '/lexicon/G5315' },
          { form: 'μετ᾽ αὐτοῦ', sound: 'met ow-TOO', gloss: 'with him', note: 'preposition with genitive' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is ἵνα here purpose or content?', answer: 'It is content: it states what the Pharisee asked, not why he asked.' },
      { prompt: 'What mood is φάγῃ?', answer: 'It is aorist subjunctive.' },
    ],
  },
  {
    slug: 'luke-more-7-39',
    title: 'An unreal condition with εἰ and ἄν',
    aim: 'Read εἰ ἦν ... ἐγίνωσκεν ἂν and see how the two parts mark a condition contrary to fact.',
    practices: ['Find the εἰ clause and the clause with ἄν.', 'Say what tense each verb uses.'],
    passage: { reference: 'Luke 7:39–43', href: '/word/read?book=Luke&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'εἰ with imperfect and ἄν', body: 'The Pharisee says εἰ ἦν προφήτης, ἐγίνωσκεν ἂν. The εἰ clause has an imperfect ἦν, and the other clause has an imperfect ἐγίνωσκεν with ἄν. This pairing marks a condition that is not true: he is not treating Jesus as a prophet. A grammar such as Smyth describes this as a present contrary-to-fact condition.' },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'εἰ introduces the condition. ἦν is imperfect, and προφήτης is the predicate.',
        lines: [
          { form: 'εἰ', sound: 'ee', gloss: 'if', note: 'introduces the condition', href: '/lexicon/G1487' },
          { form: 'ἦν', sound: 'AYN', gloss: 'He was', note: 'imperfect indicative, third singular', href: '/lexicon/G1510' },
        ],
      },
      {
        title: 'The consequence with ἄν',
        body: 'ἐγίνωσκεν is imperfect and ἄν marks the consequence as unreal.',
        lines: [
          { form: 'ἐγίνωσκεν', sound: 'e-GHEE-no-sken', gloss: 'he would have known', note: 'imperfect indicative with ἄν', href: '/lexicon/G1097' },
          { form: 'ἂν', sound: 'an', gloss: 'then would', note: 'marks the consequence as contrary to fact', href: '/lexicon/G0302' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two tenses appear in the condition and the consequence?', answer: 'Both verbs are imperfect: ἦν in the εἰ clause and ἐγίνωσκεν with ἄν.' },
      { prompt: 'Does the speaker believe Jesus is a prophet?', answer: 'No; the contrary-to-fact form shows he is not treating Jesus as a prophet.' },
    ],
  },
  {
    slug: 'luke-more-7-44',
    title: 'The dative of means with tears and hair',
    aim: 'To recognize a dative noun without a preposition as the means by which an action is done.',
    practices: ['Find the two dative forms in verse 44 that name what the woman used.', 'Say what Simon did not give, and with what the woman wet Jesus\' feet.'],
    passage: { reference: 'Luke 7:44–47', href: '/word/read?book=Luke&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'Dative of means', body: 'A dative noun can name the instrument or means: τοῖς δάκρυσιν, with tears, and ταῖς θριξίν, with hair. No preposition is needed. The same case also marks the indirect object, as in μοι, to me.' },
    ],
    steps: [
      {
        title: 'Two instruments',
        body: 'In verse 44 the woman\'s action is described with two dative plurals. Read them with their verb.',
        lines: [
          { form: 'τοῖς δάκρυσιν', sound: 'toice DA-kroo-sin', gloss: 'with tears', note: 'Dative plural; the means by which she wet his feet.' },
          { form: 'ταῖς θριξὶν', sound: 'taheece three-XIN', gloss: 'with hair', note: 'Dative plural; the means by which she wiped them.' },
        ],
      },
      {
        title: 'The contrast',
        body: 'Simon gave no water; the woman used what she had. The dative forms answer the question, with what?',
        lines: [
          { form: 'ὕδωρ μοι ἐπὶ πόδας οὐκ ἔδωκας', sound: 'HOO-dor moy e-PEE PO-das ook E-do-kas', gloss: 'you did not give me water for my feet', note: 'ἔδωκας is the main verb; μοι is the indirect object.' },
          { form: 'ἔβρεξέν μου τοὺς πόδας', sound: 'E-bre-xen moo tooce PO-das', gloss: 'she wet my feet' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are δάκρυσιν and θριξίν, and what do they express here?', answer: 'They are dative plurals expressing the means: with tears and with hair.' },
      { prompt: 'Which word in ὕδωρ μοι ἐπὶ πόδας οὐκ ἔδωκας is the main verb?', answer: 'ἔδωκας, you gave.' },
    ],
  },
  {
    slug: 'luke-more-7-48',
    title: 'Your sins have been forgiven',
    aim: 'Learn to read a perfect passive form and a present imperative in a short saying.',
    practices: ['Read Luke 7:48 aloud and find the perfect form.', 'Read Luke 7:50 and find the imperative.'],
    passage: { reference: 'Luke 7:48–50', href: '/word/read?book=Luke&chapter=7' },
    status: 'ready',
    notes: [
      { title: 'The perfect passive', body: 'The form ἀφέωνταί is perfect passive, \'have been forgiven\'. The ending -νται marks the passive. Smyth describes the perfect as a completed state.' },
    ],
    steps: [
      {
        title: 'Forgiveness',
        body: 'The perfect states a result that stands.',
        lines: [
          { form: 'ἀφέωνταί σου αἱ ἁμαρτίαι', sound: 'a-FE-on-tahee soo hahee ha-mar-TEE-ahee', gloss: 'your sins have been forgiven' },
          { form: 'ἀφίησιν', sound: 'a-FEE-ay-sin', gloss: 'forgives', note: 'Present active, used in the question of 7:49.', href: '/lexicon/G0863' },
        ],
      },
      {
        title: 'Go in peace',
        body: 'The imperative πορεύου gives a command.',
        lines: [
          { form: 'ἡ πίστις σου σέσωκέν σε', sound: 'hay PIS-tis soo SE-so-ken se', gloss: 'your faith has saved you', note: 'σέσωκέν is perfect active.' },
          { form: 'πορεύου εἰς εἰρήνην', sound: 'po-REH-oo ays ay-RAY-nayn', gloss: 'go in peace' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and voice is ἀφέωνταί?', answer: 'It is perfect passive.' },
      { prompt: 'What does the imperative πορεύου command?', answer: 'It commands the woman to go in peace.' },
    ],
  },
]
