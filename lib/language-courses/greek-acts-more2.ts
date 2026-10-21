import type { CourseLesson } from './types'

export const greekActsMore2Lessons: CourseLesson[] = [
  {
    slug: 'acts-13-1',
    title: 'Prophets and teachers at Antioch',
    aim: 'Recognise a genitive absolute and see how it sets the scene for the main verb.',
    practices: ['Find the genitive absolute in Acts 13:2 and name its two parts.', 'Say which verb is the main verb of Acts 13:2.'],
    passage: { reference: 'Acts 13:1–3', href: '/word/read?book=Acts&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute', body: 'A participle in the genitive with a noun or pronoun also in the genitive, grammatically separate from the main clause, is a genitive absolute. It gives the circumstances. In Acts 13:2 λειτουργούντων δὲ αὐτῶν τῷ κυρίῳ καὶ νηστευόντων sets the scene; the main verb is εἶπεν.' },
    ],
    steps: [
      {
        title: 'The setting clause',
        body: 'Two genitive participles share the pronoun αὐτῶν. Neither is the main verb.',
        lines: [
          { form: 'λειτουργούντων', sound: 'lee-toor-GOON-ton', gloss: 'as they were ministering', note: 'present participle, genitive plural', href: '/lexicon/G3008' },
          { form: 'αὐτῶν', sound: 'ow-TON', gloss: 'they', note: 'genitive plural pronoun', href: '/lexicon/G846' },
          { form: 'νηστευόντων', sound: 'nay-steh-OON-ton', gloss: 'fasting', note: 'present participle, genitive plural', href: '/lexicon/G3522' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The main verb is outside the genitive clause.',
        lines: [
          { form: 'εἶπεν', sound: 'EE-pen', gloss: 'said', note: 'aorist indicative, third singular', href: '/lexicon/G2036' },
          { form: 'τὸ πνεῦμα τὸ ἅγιον', sound: 'to PNYOO-ma to HA-ghee-on', gloss: 'the Holy Spirit', note: 'subject of εἶπεν' },
        ],
      },
    ],
    checks: [
      { prompt: 'What are the two parts of the genitive absolute in Acts 13:2?', answer: 'The participles λειτουργούντων and νηστευόντων with the pronoun αὐτῶν.' },
      { prompt: 'Which verb is the main verb of Acts 13:2?', answer: 'εἶπεν, the aorist indicative.' },
    ],
  },
  {
    slug: 'acts-13-4',
    title: 'Sent out and opposed',
    aim: 'Notice a passive participle with ὑπό and see how it names the agent.',
    practices: ['Find the passive participle in Acts 13:4 and its agent.', 'Say what the participle modifies.'],
    passage: { reference: 'Acts 13:4–12', href: '/word/read?book=Acts&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'Passive participle with ὑπό', body: 'In Acts 13:4 ἐκπεμφθέντες is an aorist passive participle. With ὑπὸ τοῦ ἁγίου τοῦ πνεύματος it names the agent: they had been sent forth by the Holy Spirit. The participle agrees with the subject Αὐτοὶ and is not the main verb; the main verb is κατῆλθον.' },
    ],
    steps: [
      {
        title: 'The participle and its agent',
        body: 'The passive participle is followed by ὑπό with the genitive.',
        lines: [
          { form: 'ἐκπεμφθέντες', sound: 'ek-pemf-THEN-tes', gloss: 'having been sent forth', note: 'aorist passive participle, nominative plural', href: '/lexicon/G1599' },
          { form: 'ὑπὸ', sound: 'hoo-PO', gloss: 'by', note: 'with the genitive', href: '/lexicon/G5259' },
          { form: 'τοῦ ἁγίου τοῦ πνεύματος', sound: 'too ha-GHEE-oo too PNYOO-ma-tos', gloss: 'the Holy Spirit', note: 'genitive of agent' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The main verb follows the participle.',
        lines: [
          { form: 'κατῆλθον', sound: 'ka-TAYL-thon', gloss: 'went down', note: 'aorist indicative, third plural', href: '/lexicon/G2718' },
          { form: 'εἰς τὴν Σελεύκειαν', sound: 'ice tayn se-LYOO-kee-an', gloss: 'to Seleucia', note: 'εἰς with the accusative' },
        ],
      },
    ],
    checks: [
      { prompt: 'What agent does ὑπό name in Acts 13:4?', answer: 'The Holy Spirit, in the genitive phrase ὑπὸ τοῦ ἁγίου τοῦ πνεύματος.' },
      { prompt: 'Which word is the main verb of Acts 13:4?', answer: 'κατῆλθον, the aorist indicative.' },
    ],
  },
  {
    slug: 'acts-13-13',
    title: 'From Paphos to Pisidian Antioch',
    aim: 'Read two nominative participles, each with its own subject and its own finite verb.',
    practices: ['Find the genitive absolute in Acts 13:13 and name its parts.', 'Say which verb is the main verb of that clause.'],
    passage: { reference: 'Acts 13:13–25', href: '/word/read?book=Acts&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute with a new subject', body: 'In Acts 13:13 both participles are nominative, so neither is a genitive absolute. Ἀναχθέντες agrees with οἱ περὶ τὸν Παῦλον, and the finite verb of that clause is ἦλθον. ἀποχωρήσας agrees with Ἰωάννης, and the finite verb of that clause is ὑπέστρεψεν. The second clause changes subject, and the participle changes with it. Machen treats a nominative participle as agreeing with the subject of its own clause.' },
    ],
    steps: [
      {
        title: 'John\'s clause',
        body: 'The participle agrees with the subject, and the main verb follows.',
        lines: [
          { form: 'Ἰωάννης', sound: 'ee-o-AN-nace', gloss: 'John', note: 'nominative subject', href: '/lexicon/G2491' },
          { form: 'ἀποχωρήσας', sound: 'a-po-kho-RAY-sas', gloss: 'having departed', note: 'aorist participle, nominative singular', href: '/lexicon/G672' },
          { form: 'ὑπέστρεψεν', sound: 'hoo-PES-treps-en', gloss: 'he returned', note: 'aorist indicative, third singular', href: '/lexicon/G5290' },
        ],
      },
      {
        title: 'The opening clause',
        body: 'The opening participle is nominative too, and it agrees with its own subject.',
        lines: [
          { form: 'Ἀναχθέντες', sound: 'a-nakh-THEN-tes', gloss: 'having sailed', note: 'aorist passive participle, nominative plural', href: '/lexicon/G321' },
          { form: 'οἱ περὶ τὸν Παῦλον', sound: 'hoy pe-REE ton POW-lon', gloss: 'those with Paul', note: 'subject of the participle' },
          { form: 'ἦλθον', sound: 'AYL-thon', gloss: 'came', note: 'aorist indicative, third plural', href: '/lexicon/G2064' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which participle agrees with Ἰωάννης, and which finite verb carries that clause?', answer: 'ἀποχωρήσας agrees with Ἰωάννης, and the finite verb is ὑπέστρεψεν.' },
      { prompt: 'What case is Ἀναχθέντες, and with what does it agree?', answer: 'Nominative plural, agreeing with οἱ περὶ τὸν Παῦλον.' },
    ],
  },
  {
    slug: 'acts-13-26',
    title: 'The message sent out',
    aim: 'Notice a passive verb and its dative of interest.',
    practices: ['Find the passive verb in Acts 13:26 and its subject.', 'Say what the dative ἡμῖν marks.'],
    passage: { reference: 'Acts 13:26–37', href: '/word/read?book=Acts&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'Passive verb with dative', body: 'In Acts 13:26 ἐξαπεστάλη is an aorist passive indicative. Its subject is ὁ λόγος τῆς σωτηρίας ταύτης. The dative ἡμῖν marks those to whom the message was sent. The passive does not name an agent in this clause.' },
    ],
    steps: [
      {
        title: 'The passive verb and subject',
        body: 'The verb is passive, and the subject is the message.',
        lines: [
          { form: 'ὁ λόγος τῆς σωτηρίας ταύτης', sound: 'ho LO-gos tays so-tay-REE-as TOW-tace', gloss: 'the message of this salvation', note: 'subject of the passive verb' },
          { form: 'ἐξαπεστάλη', sound: 'ex-a-pes-TA-lay', gloss: 'was sent out', note: 'aorist passive indicative, third singular', href: '/lexicon/G1821' },
        ],
      },
      {
        title: 'The dative',
        body: 'The dative names those concerned.',
        lines: [
          { form: 'ἡμῖν', sound: 'hay-MIN', gloss: 'to us', note: 'dative plural pronoun', href: '/lexicon/G3165' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of ἐξαπεστάλη in Acts 13:26?', answer: 'ὁ λόγος τῆς σωτηρίας ταύτης, the message of this salvation.' },
      { prompt: 'What does the dative ἡμῖν mark in Acts 13:26?', answer: 'Those to whom the message was sent, \'to us\'.' },
    ],
  },
  {
    slug: 'acts-13-38',
    title: 'A known proclamation in the passive',
    aim: 'Read the passive present καταγγέλλεται and name the main verb of the clause.',
    practices: ['Find the main verb of verse 38 and say why the ὅτι clause does not supply it.', 'Say what is proclaimed and to whom, using the dative ὑμῖν.'],
    passage: { reference: 'Acts 13:38–43', href: '/word/read?book=Acts&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'The main verb and the passive', body: 'In verse 38 the imperative ἔστω is the main verb, and the ὅτι clause reports what is to be known. Inside that clause καταγγέλλεται is a present passive: the forgiveness is proclaimed, not proclaiming. The dative ὑμῖν marks the people addressed. Machen treats such present passives as ongoing action received by the subject.' },
    ],
    steps: [
      {
        title: 'The main verb',
        body: 'ἔστω is an imperative, third person singular: let it be. It stands outside the ὅτι clause and carries the sentence.',
        lines: [
          { form: 'Γνωστὸν οὖν ἔστω ὑμῖν', sound: 'gno-STON oon ES-to hoo-MIN', gloss: 'Let it therefore be known to you', note: 'ἔστω is the main verb; the ὅτι clause depends on it.' },
        ],
      },
      {
        title: 'The passive inside the clause',
        body: 'καταγγέλλεται has a passive ending, so the subject ἄφεσις ἁμαρτιῶν receives the action.',
        lines: [
          { form: 'ἄφεσις ἁμαρτιῶν καταγγέλλεται', sound: 'A-fe-sis ha-mar-tee-ON ka-tang-GHEL-le-tahee', gloss: 'forgiveness of sins is proclaimed', note: 'Present passive: the proclamation is being made.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the main verb of verse 38, and why?', answer: 'ἔστω, because the verb inside the ὅτι clause does not carry the main clause.' },
      { prompt: 'Is καταγγέλλεται active or passive?', answer: 'Passive: the forgiveness of sins is what is proclaimed.' },
    ],
  },
  {
    slug: 'acts-13-44',
    title: 'A purpose infinitive after a gathering',
    aim: 'Read the infinitive ἀκοῦσαι as expressing purpose after συνήχθη.',
    practices: ['Name the main verb of verse 44 and the infinitive that follows it.', 'Say who gathered and what they came to hear.'],
    passage: { reference: 'Acts 13:44–52', href: '/word/read?book=Acts&chapter=13' },
    status: 'ready',
    notes: [
      { title: 'Infinitive of purpose', body: 'Verse 44 has the aorist passive συνήχθη as its main verb, with πᾶσα ἡ πόλις as subject. The infinitive ἀκοῦσαι follows and states the purpose of the gathering: to hear. Robertson notes that the simple infinitive can express purpose without a preposition.' },
    ],
    steps: [
      {
        title: 'The main clause',
        body: 'συνήχθη is aorist passive: the city was gathered together. The dative τῷ ἐρχομένῳ σαββάτῳ fixes the time.',
        lines: [
          { form: 'πᾶσα ἡ πόλις συνήχθη', sound: 'PA-sa hay PO-lis soo-NAYKH-thay', gloss: 'the whole city was gathered together', note: 'Aorist passive, third singular.' },
        ],
      },
      {
        title: 'The infinitive',
        body: 'ἀκοῦσαι is an aorist infinitive and gives the purpose of the gathering.',
        lines: [
          { form: 'ἀκοῦσαι τὸν λόγον τοῦ κυρίου', sound: 'a-KOO-sahee ton LO-gon too koo-REE-oo', gloss: 'to hear the word of the Lord', note: 'The infinitive states why they gathered.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of verse 44?', answer: 'συνήχθη, the aorist passive meaning was gathered together.' },
      { prompt: 'What work does ἀκοῦσαι do in the sentence?', answer: 'It is an infinitive expressing the purpose of the gathering.' },
    ],
  },
  {
    slug: 'acts-14-1',
    title: 'An infinitive after it came to pass',
    aim: 'Read the infinitives εἰσελθεῖν and λαλῆσαι after the main verb ἐγένετο.',
    practices: ['Name the main verb of verse 1 and the two infinitives that follow.', 'Say what the ὥστε clause reports.'],
    passage: { reference: 'Acts 14:1–7', href: '/word/read?book=Acts&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Infinitives after ἐγένετο', body: 'Ἐγένετο is the aorist main verb of verse 1. The infinitives εἰσελθεῖν and λαλῆσαι follow and spell out what happened: they entered and spoke. The ὥστε clause then states the result. Smyth describes ὥστε with the infinitive as marking result.' },
    ],
    steps: [
      {
        title: 'The main verb and its infinitives',
        body: 'ἐγένετο stands first; the two aorist infinitives depend on it and narrate the event.',
        lines: [
          { form: 'Ἐγένετο δὲ ἐν Ἰκονίῳ', sound: 'e-GHE-ne-to de en ee-ko-NEE-o', gloss: 'It came to pass now in Iconium', note: 'Aorist middle, third singular.' },
          { form: 'εἰσελθεῖν αὐτοὺς εἰς τὴν συναγωγὴν', sound: 'ee-sel-THIN ow-TOOCE ice tayn soo-na-go-GHAYN', gloss: 'that they entered the synagogue', note: 'Aorist infinitive with its accusative subject.' },
        ],
      },
      {
        title: 'The result clause',
        body: 'ὥστε with the infinitive πιστεῦσαι gives the outcome of the speaking.',
        lines: [
          { form: 'ὥστε πιστεῦσαι Ἰουδαίων τε καὶ Ἑλλήνων πολὺ πλῆθος', sound: 'HOS-te pis-TYOO-sahee ee-oo-DAHEE-on te kahee hel-LAY-non po-LOO PLAY-thos', gloss: 'so that a great number of Jews and Greeks believed', note: 'ὥστε marks the result.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of verse 1?', answer: 'ἐγένετο, with the infinitives εἰσελθεῖν and λαλῆσαι depending on it.' },
      { prompt: 'What does ὥστε introduce here?', answer: 'A result clause with the infinitive πιστεῦσαι.' },
    ],
  },
  {
    slug: 'acts-14-8',
    title: 'Participles around a main verb',
    aim: 'Read the present participle ὑπάρχων and the aorist participle ἀτενίσας in relation to their main verbs.',
    practices: ['Find the main verb of verse 8 and the participle that describes the man.', 'Say what ἀτενίσας modifies in verse 9.'],
    passage: { reference: 'Acts 14:8–18', href: '/word/read?book=Acts&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Participles and their main verbs', body: 'In verse 8 ἐκάθητο is the main verb, and the present participle ὑπάρχων describes the man as he sat. In verse 9 the aorist participle ἀτενίσας attaches to the relative pronoun ὃς, and the finite verb of that relative clause is εἶπεν in verse 10; ἤκουσεν belongs to the clause before it. Burton treats such participles as adding circumstance to the main verb.' },
    ],
    steps: [
      {
        title: 'The main verb with a participle',
        body: 'ἐκάθητο is imperfect: he was sitting. ὑπάρχων agrees with the subject and adds description.',
        lines: [
          { form: 'ἐκάθητο χωλὸς ἐκ κοιλίας μητρὸς αὐτοῦ ὑπάρχων', sound: 'e-KA-thay-to kho-LOS ek koy-LEE-as may-TROS ow-TOO hoo-PAR-khon', gloss: 'he was sitting lame, being so from his mother\'s womb', note: 'Present participle agreeing with the subject.' },
        ],
      },
      {
        title: 'A participle on a relative pronoun',
        body: 'ἀτενίσας is aorist and agrees with ὃς; the finite verb of that relative clause is εἶπεν in verse 10.',
        lines: [
          { form: 'ὃς ἀτενίσας αὐτῷ', sound: 'hos a-te-NEE-sas ow-TO', gloss: 'who, having looked intently at him', note: 'The participle precedes the action of the clause.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of verse 8?', answer: 'ἐκάθητο, with ὑπάρχων as a participle describing the man.' },
      { prompt: 'To what does ἀτενίσας attach in verse 9?', answer: 'It agrees with the relative pronoun ὃς.' },
    ],
  },
  {
    slug: 'acts-14-19',
    title: 'Aorist participles describing what happened first',
    aim: 'Read a string of aorist participles that set the scene before the main verb.',
    practices: ['Find the main verb in verse 19 and name the participles that lead up to it.', 'Say what the crowd did before Paul was dragged outside the city.'],
    passage: { reference: 'Acts 14:19–23', href: '/word/read?book=Acts&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Participles before the main verb', body: 'In Acts 14:19 the sentence piles up aorist participles before the main verb ἔσυρον, \'they were dragging\'. The participles πείσαντες, λιθάσαντες and νομίζοντες describe accompanying action. The finite verb ἔσυρον carries the main line. Machen treats such participles as adverbial, telling how or when the action happened.' },
    ],
    steps: [
      {
        title: 'Locate the main verb',
        body: 'The main verb is ἔσυρον, imperfect, \'they were dragging\'. Everything before it is a participle.',
        lines: [
          { form: 'ἔσυρον', sound: 'E-soo-ron', gloss: 'they were dragging [him]', note: 'imperfect, third plural', href: '/lexicon/G4951' },
          { form: 'πείσαντες', sound: 'PEE-san-tes', gloss: 'having persuaded', note: 'aorist participle', href: '/lexicon/G3982' },
          { form: 'λιθάσαντες', sound: 'lee-THA-san-tes', gloss: 'having stoned', note: 'aorist participle', href: '/lexicon/G3034' },
        ],
      },
      {
        title: 'The participle of supposing',
        body: 'νομίζοντες is a present participle, \'supposing\'. It gives the reason for the dragging.',
        lines: [
          { form: 'νομίζοντες', sound: 'no-MIDZ-on-tes', gloss: 'supposing', note: 'present participle', href: '/lexicon/G3543' },
          { form: 'τεθνηκέναι', sound: 'te-thnay-KE-nahee', gloss: 'to have died', note: 'perfect infinitive', href: '/lexicon/G2348' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the main verb of Acts 14:19?', answer: 'ἔσυρον, \'they were dragging\', is the finite verb.' },
      { prompt: 'What does νομίζοντες add to the sentence?', answer: 'It is a present participle meaning \'supposing\', giving the reason for the action.' },
    ],
  },
  {
    slug: 'acts-14-24',
    title: 'A relative clause and a passive participle',
    aim: 'See how a relative pronoun and a perfect passive participle fill out a report sentence.',
    practices: ['Find the relative pronoun in verse 26 and name its antecedent.', 'Say what the disciples were committed to.'],
    passage: { reference: 'Acts 14:24–28', href: '/word/read?book=Acts&chapter=14' },
    status: 'ready',
    notes: [
      { title: 'Relative clauses', body: 'In Acts 14:26 the clause ὃ ἐπλήρωσαν is introduced by the relative pronoun ὃ, neuter accusative singular, agreeing with ἔργον. The relative clause describes the work. Robertson notes that the relative pronoun takes its gender from its antecedent and its case from its own clause.' },
    ],
    steps: [
      {
        title: 'The relative pronoun',
        body: 'ὃ points back to τὸ ἔργον, \'the work\'. Inside its own clause it is the object of ἐπλήρωσαν.',
        lines: [
          { form: 'τὸ ἔργον', sound: 'to ER-gon', gloss: 'the work', note: 'neuter accusative' },
          { form: 'ὃ', sound: 'HO', gloss: 'that', note: 'relative pronoun, neuter accusative', href: '/lexicon/G3739' },
          { form: 'ἐπλήρωσαν', sound: 'e-PLAY-ro-san', gloss: 'they had fulfilled', note: 'aorist', href: '/lexicon/G4137' },
        ],
      },
      {
        title: 'The perfect passive participle',
        body: 'παραδεδομένοι is a perfect passive participle, \'having been committed\'. With ἦσαν it forms a periphrastic construction.',
        lines: [
          { form: 'ἦσαν', sound: 'AY-san', gloss: 'they had', note: 'imperfect of the verb \'to be\'', href: '/lexicon/G1510' },
          { form: 'παραδεδομένοι', sound: 'pa-ra-de-do-ME-noy', gloss: 'committed', note: 'perfect passive participle', href: '/lexicon/G3860' },
          { form: 'τῇ χάριτι', sound: 'tay KHA-ree-tee', gloss: 'to the grace', note: 'dative' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the relative pronoun ὃ refer to in verse 26?', answer: 'It refers to τὸ ἔργον, \'the work\'.' },
      { prompt: 'What kind of participle is παραδεδομένοι?', answer: 'It is a perfect passive participle meaning \'having been committed\'.' },
    ],
  },
  {
    slug: 'acts-15-1',
    title: 'A conditional clause with ἐὰν μή',
    aim: 'Read a third-class conditional clause and find the main verb outside it.',
    practices: ['Identify the condition and the conclusion in verse 1.', 'Say which verb is the main verb of the reported speech.'],
    passage: { reference: 'Acts 15:1–5', href: '/word/read?book=Acts&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'ἐὰν μή with the subjunctive', body: 'In Acts 15:1 the reported speech has a condition: ἐὰν μὴ περιτμηθῆτε, \'unless you are circumcised\'. The verb περιτμηθῆτε is aorist passive subjunctive. The conclusion is οὐ δύνασθε σωθῆναι. The main verb of the whole sentence is ἐδίδασκον, \'they were teaching\', outside the ὅτι clause. Smyth describes ἐάν with the subjunctive as the ordinary conditional construction.' },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'ἐὰν μή introduces the condition, and the verb after it is subjunctive.',
        lines: [
          { form: 'ἐδίδασκον', sound: 'e-DEE-das-kon', gloss: 'were teaching', note: 'main verb, imperfect', href: '/lexicon/G1321' },
          { form: 'ἐὰν μὴ περιτμηθῆτε', sound: 'e-AN may pe-ree-tmay-THAY-te', gloss: 'unless you are circumcised', note: 'aorist passive subjunctive' },
        ],
      },
      {
        title: 'The conclusion',
        body: 'The conclusion uses οὐ δύνασθε with an infinitive.',
        lines: [
          { form: 'οὐ δύνασθε', sound: 'oo DOO-na-sthe', gloss: 'you are not able', note: 'present middle/passive' },
          { form: 'σωθῆναι', sound: 'so-THAY-nahee', gloss: 'to be saved', note: 'aorist passive infinitive', href: '/lexicon/G4982' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of Acts 15:1?', answer: 'ἐδίδασκον, \'they were teaching\', is the main verb; the verbs inside the ὅτι clause are subordinate.' },
      { prompt: 'What mood is περιτμηθῆτε?', answer: 'It is aorist passive subjunctive, in the conditional clause.' },
    ],
  },
  {
    slug: 'acts-15-6',
    title: 'Genitive absolute and an infinitive of purpose',
    aim: 'Read a genitive absolute clause and an infinitive that states purpose.',
    practices: ['Find the genitive absolute in verse 7.', 'Say what the apostles and elders gathered to do.'],
    passage: { reference: 'Acts 15:6–11', href: '/word/read?book=Acts&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute', body: 'In Acts 15:7 the clause πολλῆς δὲ ζητήσεως γενομένης is a genitive absolute: a participle with a noun in the genitive, grammatically separate from the main clause. The main verb is εἶπεν, \'said\'. Machen explains that the genitive absolute stands apart from the rest of the sentence.' },
    ],
    steps: [
      {
        title: 'The genitive absolute',
        body: 'The noun and participle are both genitive and do not depend on the main verb.',
        lines: [
          { form: 'πολλῆς δὲ ζητήσεως γενομένης', sound: 'ge-no-ME-nays', gloss: 'when much controversy had arisen', note: 'genitive absolute' },
          { form: 'εἶπεν', sound: 'EE-pen', gloss: 'said', note: 'main verb, aorist', href: '/lexicon/G2036' },
        ],
      },
      {
        title: 'The infinitive of purpose',
        body: 'In verse 6 the infinitive ἰδεῖν states the purpose of the gathering.',
        lines: [
          { form: 'Συνήχθησάν', sound: 'soo-NAYKH-thay-san', gloss: 'were gathered together', note: 'aorist passive', href: '/lexicon/G4863' },
          { form: 'ἰδεῖν', sound: 'ee-DIN', gloss: 'to understand', note: 'aorist infinitive', href: '/lexicon/G1492' },
        ],
      },
    ],
    checks: [
      { prompt: 'What makes πολλῆς ζητήσεως γενομένης a genitive absolute?', answer: 'The noun and participle are both genitive and stand apart from the main clause.' },
      { prompt: 'What is the main verb of verse 7?', answer: 'εἶπεν, \'said\', is the main verb.' },
    ],
  },
  {
    slug: 'acts-15-12',
    title: 'A genitive absolute in the council speech',
    aim: 'Recognise a genitive absolute and read the main verb outside it.',
    practices: ['Find the genitive participle and its noun.', 'Name the main verb of the clause.'],
    passage: { reference: 'Acts 15:12–21', href: '/word/read?book=Acts&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute', body: 'A participle in the genitive with a noun or pronoun in the genitive, grammatically separate from the main clause, is a genitive absolute. In ἐξηγουμένων ὅσα ἐποίησεν ὁ θεός the participle ἐξηγουμένων agrees with Βαρναβᾶ καὶ Παύλου in the genitive, while the main verb is ἤκουον. The genitive phrase gives the circumstances; the main clause stands on its own.' },
    ],
    steps: [
      {
        title: 'The genitive phrase',
        body: 'The participle ἐξηγουμένων is genitive plural and agrees with Βαρναβᾶ καὶ Παύλου. Together they form a genitive absolute.',
        lines: [
          { form: 'ἐξηγουμένων', sound: 'ex-ay-goo-ME-non', gloss: 'relating', note: 'present middle/passive participle, genitive plural', href: '/lexicon/G1834' },
          { form: 'Βαρναβᾶ καὶ Παύλου', sound: 'bar-na-BA kahee POW-loo', gloss: 'Barnabas and Paul', note: 'genitive, agreeing with the participle' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The main verb of the sentence is ἤκουον, outside the genitive phrase. The clause ὅσα ἐποίησεν ὁ θεός is the content of their relating.',
        lines: [
          { form: 'ἤκουον', sound: 'AY-koo-on', gloss: 'were listening to', note: 'imperfect, third plural', href: '/lexicon/G191' },
          { form: 'ὅσα ἐποίησεν ὁ θεὸς', sound: 'HO-sa e-POY-ay-sen ho the-OS', gloss: 'how much God did', note: 'ὅσα introduces the clause; ἐποίησεν is its verb' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the main verb of the sentence in Acts 15:12?', answer: 'ἤκουον is the main verb; ἐξηγουμένων belongs to the genitive absolute.' },
      { prompt: 'What case are Βαρναβᾶ καὶ Παύλου, and why?', answer: 'They are genitive because they stand with the genitive participle ἐξηγουμένων in a genitive absolute.' },
    ],
  },
  {
    slug: 'acts-15-22',
    title: 'An aorist participle before the infinitive',
    aim: 'Read an aorist participle that agrees with the subject of an infinitive.',
    practices: ['Match the participle to the noun it modifies.', 'Find the infinitive it accompanies.'],
    passage: { reference: 'Acts 15:22–29', href: '/word/read?book=Acts&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Aorist participle with infinitive', body: 'In ἐκλεξαμένους ἄνδρας ἐξ αὐτῶν πέμψαι the participle ἐκλεξαμένους is aorist middle, accusative plural, and agrees with the understood subject of the infinitive πέμψαι. The participle names an action done before the sending. Machen notes that the aorist participle commonly precedes the action of the main verb.' },
    ],
    steps: [
      {
        title: 'The participle',
        body: 'ἐκλεξαμένους is accusative plural, matching the subject of the infinitive. It describes choosing before sending.',
        lines: [
          { form: 'ἐκλεξαμένους', sound: 'ek-lex-a-ME-nooce', gloss: 'having chosen', note: 'aorist middle participle, accusative plural', href: '/lexicon/G1586' },
          { form: 'ἄνδρας ἐξ αὐτῶν', sound: 'AN-dras ex ow-TON', gloss: 'men out from them', note: 'accusative object of the participle' },
        ],
      },
      {
        title: 'The infinitive',
        body: 'πέμψαι is the aorist infinitive. Its subject is the same group named by the participle.',
        lines: [
          { form: 'πέμψαι', sound: 'PEMPS-ahee', gloss: 'to send', note: 'aorist infinitive', href: '/lexicon/G3992' },
          { form: 'εἰς Ἀντιόχειαν', sound: 'ice an-tee-O-khee-an', gloss: 'to Antioch', note: 'destination phrase' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle ἐκλεξαμένους agree with?', answer: 'It agrees with the understood subject of the infinitive πέμψαι, the ones who send.' },
      { prompt: 'What tense is ἐκλεξαμένους, and what does that show?', answer: 'It is aorist, showing the choosing as done before the sending.' },
    ],
  },
  {
    slug: 'acts-15-30',
    title: 'Aorist passive participle in a travel clause',
    aim: 'Read an aorist passive participle that describes the main subject.',
    practices: ['Identify the passive participle and its case.', 'Connect it to the main verb.'],
    passage: { reference: 'Acts 15:30–41', href: '/word/read?book=Acts&chapter=15' },
    status: 'ready',
    notes: [
      { title: 'Aorist passive participle', body: 'In ἀπολυθέντες κατῆλθον the participle ἀπολυθέντες is aorist passive, nominative plural, and agrees with the subject of κατῆλθον. It names what happened to them before they went down. The main verb is κατῆλθον.' },
    ],
    steps: [
      {
        title: 'The participle',
        body: 'ἀπολυθέντες is nominative plural and passive. It agrees with the subject of the sentence.',
        lines: [
          { form: 'ἀπολυθέντες', sound: 'a-po-loo-THEN-tes', gloss: 'having been sent off', note: 'aorist passive participle, nominative plural', href: '/lexicon/G630' },
          { form: 'Οἱ μὲν οὖν', sound: 'hoy men OON', gloss: 'They therefore', note: 'the subject the participle agrees with' },
        ],
      },
      {
        title: 'The main verb',
        body: 'κατῆλθον is the main verb. The participle does not replace it.',
        lines: [
          { form: 'κατῆλθον', sound: 'ka-TAYL-thon', gloss: 'went down', note: 'aorist, third plural', href: '/lexicon/G2718' },
          { form: 'εἰς Ἀντιόχειαν', sound: 'ice an-tee-O-khee-an', gloss: 'to Antioch', note: 'destination phrase' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is ἀπολυθέντες, and with what does it agree?', answer: 'It is nominative plural and agrees with the subject of κατῆλθον.' },
      { prompt: 'Is ἀπολυθέντες the main verb?', answer: 'No, the main verb is κατῆλθον; the participle describes the circumstances.' },
    ],
  },
  {
    slug: 'acts-16-1',
    title: 'A relative clause inside a report',
    aim: 'Find the main verb when a relative clause interrupts.',
    practices: ['Locate the relative pronoun and its clause.', 'Name the main verb outside it.'],
    passage: { reference: 'Acts 16:1–10', href: '/word/read?book=Acts&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'Relative clause', body: 'In ὃς ἐμαρτυρεῖτο ὑπὸ τῶν ἐν Λύστροις καὶ Ἰκονίῳ ἀδελφῶν the pronoun ὃς introduces a relative clause. The verb ἐμαρτυρεῖτο belongs inside that clause. The main clause of the sentence is τοῦτον ἠθέλησεν ὁ Παῦλος σὺν αὐτῷ ἐξελθεῖν, whose verb is ἠθέλησεν.' },
    ],
    steps: [
      {
        title: 'The relative clause',
        body: 'ὃς is nominative and refers back to Timothy. ἐμαρτυρεῖτο is passive and stands inside the relative clause.',
        lines: [
          { form: 'ὃς ἐμαρτυρεῖτο', sound: 'hos e-mar-too-REE-to', gloss: 'who was well spoken of', note: 'relative pronoun with imperfect passive verb' },
          { form: 'ὑπὸ τῶν ἐν Λύστροις καὶ Ἰκονίῳ ἀδελφῶν', sound: 'hoo-PO ton en LOOS-troice kahee ee-ko-NEE-o a-del-FON', gloss: 'by the brothers in Lystra and Iconium', note: 'agent phrase' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The main verb is ἠθέλησεν. The relative clause sits between it and its object.',
        lines: [
          { form: 'τοῦτον ἠθέλησεν ὁ Παῦλος', sound: 'TOO-ton ay-THE-lay-sen ho POW-los', gloss: 'Paul wanted this one', note: 'main clause' },
          { form: 'σὺν αὐτῷ ἐξελθεῖν', sound: 'soon ow-TO ex-el-THIN', gloss: 'to go forth with him', note: 'infinitive phrase' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of Acts 16:2?', answer: 'ἐμαρτυρεῖτο is the verb of the relative clause, not the main verb of the sentence.' },
      { prompt: 'What does the relative pronoun ὃς refer to?', answer: 'It refers to Timothy, named in the previous verse.' },
    ],
  },
  {
    slug: 'acts-16-11',
    title: 'Aorist participles in travel narrative',
    aim: 'Recognize aorist participles that set the scene before the main verb.',
    practices: ['Find the aorist participle that opens verse 11 and name its main verb.', 'Say what the participle in verse 13 adds to the main verb.'],
    passage: { reference: 'Acts 16:11–15', href: '/word/read?book=Acts&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'Participle before the main verb', body: 'In these verses the aorist participle often names an action that comes first, and the main verb carries the story forward. Ἀναχθέντες is such a participle; the main verb is εὐθυδρομήσαμεν. The participle agrees with the subject of that verb.' },
    ],
    steps: [
      {
        title: 'Opening the journey',
        body: 'The participle Ἀναχθέντες agrees with the subject of εὐθυδρομήσαμεν. It describes the departure before the sailing.',
        lines: [
          { form: 'Ἀναχθέντες', sound: 'a-nakh-THEN-tes', gloss: 'having sailed', note: 'aorist participle, nominative plural', href: '/lexicon/G321' },
          { form: 'εὐθυδρομήσαμεν', sound: 'yoo-thoo-dro-MAY-sa-men', gloss: 'we made a straight course', note: 'main verb, aorist', href: '/lexicon/G2113' },
        ],
      },
      {
        title: 'Sitting down to speak',
        body: 'Καθίσαντες is another aorist participle; the main verb ἐλαλοῦμεν follows it. The participle marks the action done first.',
        lines: [
          { form: 'καθίσαντες', sound: 'ka-THEE-san-tes', gloss: 'having sat down', href: '/lexicon/G2523' },
          { form: 'ἐλαλοῦμεν', sound: 'e-la-LOO-men', gloss: 'we were speaking', note: 'main verb, imperfect', href: '/lexicon/G2980' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 11, which word is the main verb, and which is the participle?', answer: 'εὐθυδρομήσαμεν is the main verb and Ἀναχθέντες is the aorist participle.' },
      { prompt: 'What does the participle καθίσαντες in verse 13 describe?', answer: 'It describes the sitting down that happened before the speaking.' },
    ],
  },
  {
    slug: 'acts-16-16',
    title: 'Participles describing attendant action',
    aim: 'See how a present participle describes accompanying action beside a main verb.',
    practices: ['Name the main verb in verse 16 and the participle that goes with it.', 'Explain what the participle in verse 19 adds.'],
    passage: { reference: 'Acts 16:16–24', href: '/word/read?book=Acts&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'Present participle alongside a verb', body: 'A present participle can describe action that goes along with the main verb. In verse 16 the participle ἔχουσαν describes the girl, and the infinitive ὑπαντῆσαι carries the event. In verse 19 the participle ἐπιλαβόμενοι describes what the masters did as they dragged the men.' },
    ],
    steps: [
      {
        title: 'The girl who had a spirit',
        body: 'Ἔχουσαν agrees with παιδίσκην and describes her. The main event is ὑπαντῆσαι, an infinitive after Ἐγένετο.',
        lines: [
          { form: 'παιδίσκην', sound: 'pahee-DIS-kayn', gloss: 'a girl', href: '/lexicon/G3814' },
          { form: 'ἔχουσαν', sound: 'E-khoo-san', gloss: 'having', note: 'present participle, accusative singular', href: '/lexicon/G2192' },
          { form: 'ὑπαντῆσαι', sound: 'hoo-pan-TAY-sahee', gloss: 'meeting by', note: 'aorist infinitive', href: '/lexicon/G5221' },
        ],
      },
      {
        title: 'Taking hold before dragging',
        body: 'The participle ἐπιλαβόμενοι comes before the main verb εἵλκυσαν and describes the action that precedes it.',
        lines: [
          { form: 'ἐπιλαβόμενοι', sound: 'e-pee-la-BO-me-noy', gloss: 'having taken hold of', href: '/lexicon/G1949' },
          { form: 'εἵλκυσαν', sound: 'HIL-koo-san', gloss: 'they dragged [them]', note: 'main verb, aorist', href: '/lexicon/G1670' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 16, what does ἔχουσαν describe?', answer: 'It describes the girl, agreeing with παιδίσκην.' },
      { prompt: 'In verse 19, which word is the main verb?', answer: 'εἵλκυσαν is the main verb; ἐπιλαβόμενοι is a participle.' },
    ],
  },
  {
    slug: 'acts-16-25',
    title: 'Imperfect verbs in a night scene',
    aim: 'Notice imperfect verbs that describe ongoing action in the past.',
    practices: ['Find two imperfect verbs in verse 25 and say what they show.', 'Compare the aorist verb in verse 28 with the imperfect in verse 25.'],
    passage: { reference: 'Acts 16:25–40', href: '/word/read?book=Acts&chapter=16' },
    status: 'ready',
    notes: [
      { title: 'Imperfect for ongoing action', body: 'The imperfect tense presents past action as continuing. In verse 25 ὕμνουν and ἐπηκροῶντο are imperfects: the singing and the listening went on. The aorist ἐφώνησεν in verse 28 reports a single act.' },
    ],
    steps: [
      {
        title: 'Singing and listening',
        body: 'Both main verbs in verse 25 are imperfect, and the participle προσευχόμενοι describes accompanying action.',
        lines: [
          { form: 'προσευχόμενοι', sound: 'pro-syoo-KHO-me-noy', gloss: 'praying', href: '/lexicon/G4336' },
          { form: 'ὕμνουν', sound: 'HOOM-noon', gloss: 'they were singing praises to', note: 'imperfect', href: '/lexicon/G5214' },
          { form: 'ἐπηκροῶντο', sound: 'e-pay-kro-ON-to', gloss: 'were listening', note: 'imperfect', href: '/lexicon/G1874' },
        ],
      },
      {
        title: 'A single call',
        body: 'Ἐφώνησεν is aorist, one act, in contrast with the ongoing imperfects of verse 25.',
        lines: [
          { form: 'Ἐφώνησεν', sound: 'e-FO-nay-sen', gloss: 'called out', note: 'aorist', href: '/lexicon/G5455' },
          { form: 'λέγων', sound: 'LE-gon', gloss: 'saying', href: '/lexicon/G3004' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do the imperfect verbs in verse 25 show about the action?', answer: 'They show the singing and listening as ongoing in past time.' },
      { prompt: 'How does ἐφώνησεν in verse 28 differ in aspect from ὕμνουν?', answer: 'ἐφώνησεν is aorist, a single act, while ὕμνουν is imperfect, continuing action.' },
    ],
  },
  {
    slug: 'acts-17-1',
    title: 'Participles and the verb they depend on',
    aim: 'Identify the main verb when a sentence opens with a participle.',
    practices: ['Find the main verb after the opening participle in verse 1.', 'Explain what the participle in verse 6 depends on.'],
    passage: { reference: 'Acts 17:1–9', href: '/word/read?book=Acts&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'Main verb after a participle', body: 'When a sentence begins with a participle, the main verb comes later and carries the story. In verse 1 Διοδεύσαντες is a participle and ἦλθον is the main verb. In verse 6 the participle εὑρόντες is negated by μή and the main verb is ἔσυρον.' },
    ],
    steps: [
      {
        title: 'Passing through to Thessalonica',
        body: 'Διοδεύσαντες agrees with the subject of ἦλθον. The participle names the earlier travel; the main verb names the arrival.',
        lines: [
          { form: 'Διοδεύσαντες', sound: 'dee-o-DYOO-san-tes', gloss: 'having passed through', href: '/lexicon/G1353' },
          { form: 'ἦλθον', sound: 'AYL-thon', gloss: 'they came', note: 'main verb, aorist', href: '/lexicon/G2064' },
        ],
      },
      {
        title: 'Not finding, they dragged',
        body: 'Μὴ εὑρόντες is a negated participle; the main verb ἔσυρον follows it.',
        lines: [
          { form: 'εὑρόντες', sound: 'hyoo-RON-tes', gloss: 'having found', note: 'negated by μή', href: '/lexicon/G2147' },
          { form: 'ἔσυρον', sound: 'E-soo-ron', gloss: 'they were dragging', note: 'main verb, imperfect', href: '/lexicon/G4951' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 1, which word is the main verb?', answer: 'ἦλθον is the main verb; Διοδεύσαντες is a participle.' },
      { prompt: 'In verse 6, what is the main verb of the clause with εὑρόντες?', answer: 'ἔσυρον is the main verb.' },
    ],
  },
  {
    slug: 'acts-17-10',
    title: 'A relative clause and an imperfect of repeated action',
    aim: 'Read the relative clause οἵτινες and the imperfect ἀπῄεσαν in the Berea sentence.',
    practices: ['Find the relative pronoun and say what noun it points back to.', 'Say why ἀπῄεσαν is imperfect rather than aorist.'],
    passage: { reference: 'Acts 17:10–15', href: '/word/read?book=Acts&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'Relative clauses', body: 'οἵτινες is a relative pronoun, nominative plural. It points back to the group just named and introduces a clause that describes them. The main verb of the sentence is ἐξέπεμψαν, outside the relative clause. The participle παραγενόμενοι sits inside the clause and is not the main verb either.' },
    ],
    steps: [
      {
        title: 'The main verb',
        body: 'The sentence opens with the subject and an adverb, then the main verb.',
        lines: [
          { form: 'Οἱ δὲ ἀδελφοὶ', sound: 'hoy de a-del-FOY', gloss: 'and the brothers' },
          { form: 'ἐξέπεμψαν', sound: 'ex-E-pemps-an', gloss: 'sent away', href: '/lexicon/G1599' },
        ],
      },
      {
        title: 'Inside the relative clause',
        body: 'The relative pronoun introduces a clause with a participle and an imperfect verb.',
        lines: [
          { form: 'οἵτινες', sound: 'HOY-tee-nes', gloss: 'who', href: '/lexicon/G3748' },
          { form: 'ἀπῄεσαν', sound: 'a-PAY-e-san', gloss: 'were going', note: 'Imperfect: ongoing or repeated going.', href: '/lexicon/G549' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of Acts 17:10?', answer: 'ἐξέπεμψαν, the aorist verb outside the relative clause.' },
      { prompt: 'What does the imperfect ἀπῄεσαν suggest about the going?', answer: 'It presents the going as ongoing or repeated rather than as one completed act.' },
    ],
  },
  {
    slug: 'acts-17-16',
    title: 'Genitive absolute and a present participle',
    aim: 'See how a genitive absolute sets the scene while the main verb carries the action.',
    practices: ['Name the two words that form the genitive absolute.', 'Identify the main verb and its tense.'],
    passage: { reference: 'Acts 17:16–21', href: '/word/read?book=Acts&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute', body: 'A participle and a noun in the genitive can stand apart from the main clause, giving background. Here ἐκδεχομένου with τοῦ Παύλου does that: while Paul was waiting. The main verb παρωξύνετο is outside it. Machen describes this construction briefly.' },
    ],
    steps: [
      {
        title: 'The background clause',
        body: 'Two genitive words set the time and circumstance.',
        lines: [
          { form: 'ἐκδεχομένου', sound: 'ek-de-kho-ME-noo', gloss: 'while he was waiting for', href: '/lexicon/G1551' },
          { form: 'τοῦ Παύλου', sound: 'too POW-loo', gloss: 'Paul' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The main clause follows with an imperfect passive.',
        lines: [
          { form: 'παρωξύνετο', sound: 'pa-rox-OO-ne-to', gloss: 'was provoked', href: '/lexicon/G3947' },
          { form: 'τὸ πνεῦμα αὐτοῦ', sound: 'to PNYOO-ma ow-TOO', gloss: 'his spirit' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which words make up the genitive absolute in Acts 17:16?', answer: 'ἐκδεχομένου with τοῦ Παύλου, a genitive participle with a genitive noun.' },
      { prompt: 'Is παρωξύνετο inside the genitive absolute?', answer: 'No, it is the main verb of the sentence.' },
    ],
  },
  {
    slug: 'acts-17-22',
    title: 'A participle and a relative clause in the address',
    aim: 'Read the opening of the Areopagus address, noting a participle and a relative pronoun.',
    practices: ['Find the participle that opens the sentence.', 'Say what the relative pronoun ᾧ refers to.'],
    passage: { reference: 'Acts 17:22–34', href: '/word/read?book=Acts&chapter=17' },
    status: 'ready',
    notes: [
      { title: 'Participles and relatives', body: 'Σταθείς is an aorist participle, nominative singular, agreeing with Paul. It sets the circumstance before the main verb ἔφη. Later, ἐν ᾧ is a relative pronoun in the dative after a preposition, pointing back to the altar. Neither the participle nor the relative clause carries the main verb.' },
    ],
    steps: [
      {
        title: 'Opening the speech',
        body: 'A participle, then the subject, then the main verb.',
        lines: [
          { form: 'Σταθεὶς', sound: 'sta-THICE', gloss: 'having stood', href: '/lexicon/G2476' },
          { form: 'ἔφη', sound: 'E-fay', gloss: 'he was saying', href: '/lexicon/G5346' },
        ],
      },
      {
        title: 'The inscription',
        body: 'The relative pronoun points back to the altar.',
        lines: [
          { form: 'βωμὸν', sound: 'bo-MON', gloss: 'an altar', href: '/lexicon/G1041' },
          { form: 'ἐν ᾧ', sound: 'en HO', gloss: 'on which' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the main verb of Acts 17:22?', answer: 'ἔφη, the imperfect verb after the participle Σταθείς.' },
      { prompt: 'What does the relative pronoun ᾧ refer back to?', answer: 'The altar, βωμόν, mentioned just before it.' },
    ],
  },
  {
    slug: 'acts-18-1',
    title: 'A genitive absolute and an aorist main verb',
    aim: 'Read the opening of the Corinth arrival, separating a genitive absolute from the main verb.',
    practices: ['Name the participle and noun in the genitive.', 'Say what the aorist ἦλθεν reports.'],
    passage: { reference: 'Acts 18:1–11', href: '/word/read?book=Acts&chapter=18' },
    status: 'ready',
    notes: [
      { title: 'Setting and action', body: 'χωρισθεὶς is an aorist participle agreeing with Paul, and it stands with the subject rather than in a genitive absolute. The main verb is ἦλθεν, aorist, reporting the arrival as a single event. The prepositional phrases before and after it give the route.' },
    ],
    steps: [
      {
        title: 'The participle',
        body: 'The participle agrees with the subject and precedes the main verb.',
        lines: [
          { form: 'χωρισθεὶς', sound: 'kho-ris-THICE', gloss: 'having departed', href: '/lexicon/G5563' },
          { form: 'ὁ Παῦλος', sound: 'ho POW-los', gloss: 'Paul' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The aorist verb reports the arrival.',
        lines: [
          { form: 'ἦλθεν', sound: 'AYL-then', gloss: 'he came', href: '/lexicon/G2064' },
          { form: 'εἰς Κόρινθον', sound: 'ice KO-rin-thon', gloss: 'to Corinth' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the main verb of Acts 18:1?', answer: 'ἦλθεν, the aorist verb at the end of the sentence.' },
      { prompt: 'With what does the participle χωρισθείς agree?', answer: 'It agrees with Paul, the subject of the sentence.' },
    ],
  },
  {
    slug: 'acts-18-12',
    title: 'A genitive absolute and an infinitive of purpose',
    aim: 'Recognize a genitive absolute and an accusative infinitive after a verb of urging.',
    practices: ['Find the genitive absolute in Acts 18:12.', 'Identify the infinitive in Acts 18:13 and its function.'],
    passage: { reference: 'Acts 18:12–17', href: '/word/read?book=Acts&chapter=18' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute', body: 'A genitive absolute is a participial phrase whose subject is not the subject of the main clause. In Acts 18:12, Γαλλίωνος δὲ ἀνθυπάτου ὄντος τῆς Ἀχαΐας sets the scene: \'while Gallio was proconsul of Achaia.\' The main verb is κατεπέστησαν, \'rose up.\' The participle ὄντος is genitive because its subject Γαλλίωνος is genitive and is not the subject of κατεπέστησαν.' },
    ],
    steps: [
      {
        title: 'The genitive absolute',
        body: 'The phrase Γαλλίωνος δὲ ἀνθυπάτου ὄντος τῆς Ἀχαΐας has a genitive subject and a genitive participle. It is not the main clause.',
        lines: [
          { form: 'Γαλλίωνος', sound: 'gal-LEE-o-nos', gloss: 'of Gallio', note: 'genitive subject of the participle', href: '/lexicon/G1058' },
          { form: 'ὄντος', sound: 'ON-tos', gloss: 'being', note: 'present participle, genitive', href: '/lexicon/G1510' },
          { form: 'κατεπέστησαν', sound: 'ka-te-PES-tay-san', gloss: 'rose up', note: 'main verb, aorist', href: '/lexicon/G2721' },
        ],
      },
      {
        title: 'Infinitive after a verb of urging',
        body: 'In Acts 18:13, ἀναπείθει is the main verb, \'persuades.\' The infinitive σέβεσθαι, \'to worship,\' completes the idea of persuading.',
        lines: [
          { form: 'ἀναπείθει', sound: 'a-na-PEE-thee', gloss: 'persuades', note: 'main verb, present', href: '/lexicon/G374' },
          { form: 'σέβεσθαι', sound: 'SE-be-sthahee', gloss: 'to worship', note: 'present infinitive', href: '/lexicon/G4576' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb in Acts 18:12, and what is the genitive absolute?', answer: 'The main verb is κατεπέστησαν, and the genitive absolute is Γαλλίωνος δὲ ἀνθυπάτου ὄντος τῆς Ἀχαΐας.' },
      { prompt: 'What does the infinitive σέβεσθαι depend on in Acts 18:13?', answer: 'It depends on ἀναπείθει, \'persuades,\' and means \'to worship.\'' },
    ],
  },
  {
    slug: 'acts-18-18',
    title: 'Aorist participles and a genitive absolute of circumstance',
    aim: 'Read aorist participles that describe preceding action and a genitive absolute with a participle.',
    practices: ['Find the aorist participle in Acts 18:18 that describes action before the main verb.', 'Identify the genitive absolute in Acts 18:20.'],
    passage: { reference: 'Acts 18:18–28', href: '/word/read?book=Acts&chapter=18' },
    status: 'ready',
    notes: [
      { title: 'Aorist participle before the main verb', body: 'An aorist participle often names an action that happens before the main verb. In Acts 18:18, ἀποταξάμενος, \'having taken leave,\' comes before ἐξέπλει, \'he was sailing away.\' The participle is nominative because it shares the subject, Paul. A genitive absolute, by contrast, has its own subject in the genitive, as in Acts 18:20: ἐρωτώντων δὲ αὐτῶν, \'while they were asking.\' The main verb there is ἐπένευσεν, \'he did consent.\'' },
    ],
    steps: [
      {
        title: 'Aorist participle of preceding action',
        body: 'The participle ἀποταξάμενος agrees with the subject of ἐξέπλει and names action done before the sailing.',
        lines: [
          { form: 'ἀποταξάμενος', sound: 'a-po-ta-XA-me-nos', gloss: 'having taken leave', note: 'aorist middle participle, nominative', href: '/lexicon/G657' },
          { form: 'ἐξέπλει', sound: 'ex-E-plee', gloss: 'he was sailing away', note: 'main verb, imperfect', href: '/lexicon/G1602' },
        ],
      },
      {
        title: 'Genitive absolute',
        body: 'In Acts 18:20, ἐρωτώντων δὲ αὐτῶν is a genitive absolute: \'while they were asking.\' It is not the main clause; the main verb is ἐπένευσεν.',
        lines: [
          { form: 'ἐρωτώντων', sound: 'e-ro-TON-ton', gloss: 'while they were asking', note: 'present participle, genitive', href: '/lexicon/G2065' },
          { form: 'ἐπένευσεν', sound: 'e-PE-nyoo-sen', gloss: 'he did consent', note: 'main verb, aorist', href: '/lexicon/G1962' },
        ],
      },
    ],
    checks: [
      { prompt: 'In Acts 18:18, what does the participle ἀποταξάμενος describe?', answer: 'It describes Paul having taken leave of the brothers before he sailed away.' },
      { prompt: 'What is the genitive absolute in Acts 18:20, and what is the main verb?', answer: 'The genitive absolute is ἐρωτώντων δὲ αὐτῶν, and the main verb is ἐπένευσεν.' },
    ],
  },
  {
    slug: 'acts-19-1',
    title: 'An articular infinitive and a purpose clause with ἵνα',
    aim: 'Recognize an articular infinitive in a temporal phrase and a ἵνα clause that states purpose.',
    practices: ['Find the articular infinitive in Acts 19:1.', 'Identify the ἵνα clause in Acts 19:4 and its verb.'],
    passage: { reference: 'Acts 19:1–7', href: '/word/read?book=Acts&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'Articular infinitive and ἵνα', body: 'In Acts 19:1, the phrase ἐν τῷ τὸν Ἀπολλῶ εἶναι ἐν Κορίνθῳ uses an articular infinitive, \'while Apollos was in Corinth.\' The main verb is Ἐγένετο, \'it came to pass.\' In Acts 19:4, ἵνα πιστεύσωσιν means \'that they may believe\'; here ἵνα introduces the content of what John told the people to believe, not a separate purpose clause. The main verb of the sentence is ἐβάπτισεν, \'baptized.\'' },
    ],
    steps: [
      {
        title: 'Articular infinitive',
        body: 'The infinitive εἶναι with the article τῷ forms a temporal phrase: \'while Apollos was in Corinth.\'',
        lines: [
          { form: 'ἐν τῷ τὸν Ἀπολλῶ εἶναι', sound: 'en to ton a-pol-LO EE-nahee', gloss: 'while Apollos was', note: 'articular infinitive' },
          { form: 'Ἐγένετο', sound: 'e-GHE-ne-to', gloss: 'It came to pass', note: 'main verb', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'ἵνα with a subjunctive',
        body: 'In Acts 19:4, ἵνα πιστεύσωσιν gives the content of John\'s telling: that they should believe in the coming one.',
        lines: [
          { form: 'ἵνα', sound: 'HEE-na', gloss: 'that', note: 'introduces the clause', href: '/lexicon/G2443' },
          { form: 'πιστεύσωσιν', sound: 'pis-TYOO-so-sin', gloss: 'they may believe', note: 'aorist subjunctive', href: '/lexicon/G4100' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the articular infinitive in Acts 19:1, and what does it mean?', answer: 'It is ἐν τῷ τὸν Ἀπολλῶ εἶναι, meaning \'while Apollos was.\'' },
      { prompt: 'In Acts 19:4, what does the ἵνα clause state?', answer: 'It states the content of John\'s telling, that they should believe in the one coming after him.' },
    ],
  },
  {
    slug: 'acts-19-8',
    title: 'Result with ὥστε and an infinitive',
    aim: 'Read a result clause introduced by ὥστε, and the infinitive that completes it.',
    practices: ['Find the ὥστε clause in Acts 19:10.', 'Identify the periphrastic construction in Acts 18:25.'],
    passage: { reference: 'Acts 19:8–20', href: '/word/read?book=Acts&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'ὥστε and periphrasis', body: 'In Acts 19:10, ὥστε introduces a result, not a purpose: \'so that all who lived in Asia heard the word of the Lord.\' The main verb before it is ἐγένετο. The result is carried by the infinitive ἀκοῦσαι with its accusative subject πάντας τοὺς κατοικοῦντας τὴν Ἀσίαν. Smyth treats ὥστε with the accusative and infinitive as a result construction.' },
    ],
    steps: [
      {
        title: 'Result with ὥστε',
        body: 'The clause ὥστε πάντας τοὺς κατοικοῦντας τὴν Ἀσίαν ἀκοῦσαι states the result of the two years of teaching.',
        lines: [
          { form: 'ὥστε', sound: 'HOS-te', gloss: 'so that', note: 'introduces result', href: '/lexicon/G5620' },
          { form: 'ἀκοῦσαι', sound: 'a-KOO-sahee', gloss: 'hearing', note: 'aorist infinitive', href: '/lexicon/G191' },
        ],
      },
      {
        title: 'The subject of the infinitive',
        body: 'The accusative phrase before ἀκοῦσαι is the subject of that infinitive, not the object of a preposition.',
        lines: [
          { form: 'πάντας τοὺς κατοικοῦντας τὴν Ἀσίαν', sound: 'PAN-tas tooce ka-toy-KOON-tas tayn a-SEE-an', gloss: 'all those who lived in Asia' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ὥστε clause in Acts 19:10 express?', answer: 'It expresses the result that all who lived in Asia heard the word of the Lord.' },
      { prompt: 'What case is πάντας τοὺς κατοικοῦντας, and why?', answer: 'Accusative, the subject of the infinitive ἀκοῦσαι in the ὥστε clause.' },
    ],
  },
  {
    slug: 'acts-19-21',
    title: 'A purpose clause with τοῦ and an infinitive',
    aim: 'Recognize the genitive article with an infinitive and read it as a purpose or result phrase.',
    practices: ['Find the article τοῦ before an infinitive in verse 21.', 'Read the phrase τοῦ κλάσαι in verse 7 of the next lesson and say what it introduces.'],
    passage: { reference: 'Acts 19:21–29', href: '/word/read?book=Acts&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'The genitive article with an infinitive', body: 'In Acts 19:21 Paul says ἔθετο ἐν τῷ πνεύματι διελθὼν τὴν Μακεδονίαν. The participle διελθών is an aorist participle and describes action that precedes the main verb ἔθετο. The main verb is ἔθετο, not the participle. Robertson notes that the aorist participle often marks action prior to the main verb.' },
    ],
    steps: [
      {
        title: 'Locate the main verb',
        body: 'The clause begins with Ὡς δέ. The main verb is ἔθετο, an aorist middle indicative. The participle διελθών is subordinate to it.',
        lines: [
          { form: 'ἔθετο', sound: 'E-the-to', gloss: 'he purposed', note: 'Aorist middle indicative, third singular.', href: '/lexicon/G5087' },
          { form: 'διελθὼν', sound: 'dee-el-THON', gloss: 'having passed through', note: 'Aorist participle, nominative singular masculine.', href: '/lexicon/G1330' },
        ],
      },
      {
        title: 'Read the purpose phrase',
        body: 'The phrase πορεύεσθαι εἰς Ἱεροσόλυμα depends on ἔθετο. The infinitive πορεύεσθαι states what Paul purposed to do.',
        lines: [
          { form: 'πορεύεσθαι', sound: 'po-RYOO-esth-ahee', gloss: 'to go', note: 'Present infinitive.', href: '/lexicon/G4198' },
          { form: 'εἰς Ἱεροσόλυμα', sound: 'hee-e-ro-SO-loo-ma', gloss: 'to Jerusalem', note: 'Preposition with the accusative.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the clause in Acts 19:21?', answer: 'The main verb is ἔθετο, and the participle διελθών is subordinate to it.' },
      { prompt: 'What does the infinitive πορεύεσθαι express after ἔθετο?', answer: 'It states the journey Paul purposed to make.' },
    ],
  },
  {
    slug: 'acts-19-30',
    title: 'A genitive absolute with a participle',
    aim: 'Read a genitive absolute and name the main clause that stands outside it.',
    practices: ['Find the genitive absolute in verse 30.', 'Say which verb is the main verb of verse 30.'],
    passage: { reference: 'Acts 19:30–40', href: '/word/read?book=Acts&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'The genitive absolute', body: 'In Acts 19:30 the phrase Τοῦ Παύλου δὲ βουλομένου εἰσελθεῖν εἰς τὸν δῆμον stands apart from the main clause. The participle βουλομένου is genitive and its subject Παύλου is also genitive. The main verb is εἴων, which has οἱ μαθηταί as its subject. Smyth describes this construction as a genitive absolute.' },
    ],
    steps: [
      {
        title: 'Identify the genitive absolute',
        body: 'The participle and its noun are both genitive. They form a phrase that is grammatically separate from the main clause.',
        lines: [
          { form: 'Τοῦ Παύλου', sound: 'too POW-loo', gloss: 'Paul', note: 'Genitive of the article with the name.' },
          { form: 'βουλομένου', sound: 'boo-lo-ME-noo', gloss: 'intending', note: 'Present participle, genitive singular masculine.', href: '/lexicon/G1014' },
        ],
      },
      {
        title: 'Find the main clause',
        body: 'The main clause is οὐκ εἴων αὐτὸν οἱ μαθηταί. The verb εἴων is imperfect and the subject is οἱ μαθηταί.',
        lines: [
          { form: 'εἴων', sound: 'EE-on', gloss: 'were allowing', note: 'Imperfect indicative, third plural.', href: '/lexicon/G1439' },
          { form: 'οἱ μαθηταί', sound: 'ma-thay-TAHEE', gloss: 'the disciples', note: 'Nominative plural, subject of εἴων.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which words form the genitive absolute in Acts 19:30?', answer: 'Τοῦ Παύλου βουλομένου forms the genitive absolute.' },
      { prompt: 'What is the main verb of Acts 19:30?', answer: 'The main verb is εἴων, with οἱ μαθηταί as its subject.' },
    ],
  },
  {
    slug: 'acts-19-41',
    title: 'An aorist participle that governs the main verb',
    aim: 'Read εἰπὼν as an aorist active participle that governs ἀπέλυσεν, with ταῦτα as its object.',
    practices: ['Find the participle that stands before the main verb in verse 41.', 'Name the object of εἰπὼν.'],
    passage: { reference: 'Acts 19:41', href: '/word/read?book=Acts&chapter=19' },
    status: 'ready',
    notes: [
      { title: 'A participial clause of attendant circumstance', body: 'In Acts 19:41 the clause καὶ ταῦτα εἰπὼν ἀπέλυσεν τὴν ἐκκλησίαν opens with the aorist active participle εἰπὼν, nominative singular masculine, which agrees with the subject of the main verb ἀπέλυσεν. The participle governs the clause: ταῦτα is its accusative plural object, not the object of ἀπέλυσεν, and the main verb follows with τὴν ἐκκλησίαν as its own object. This is a participial clause of attendant circumstance. It is not a genitive absolute, because the participle is nominative and shares the subject of the main verb, and it is not a subordinate ὅτι clause, because no conjunction introduces it and the participle itself carries the dependent statement. Smyth notes that the aorist participle commonly marks action prior to the main verb, and that the same form may instead describe the circumstances that attend the main action.' },
    ],
    steps: [
      {
        title: 'The participle before the main verb',
        body: 'The clause opens with the conjunction καὶ, then the participle, then the main verb. εἰπὼν is aorist active, nominative singular masculine, and its subject is the same as the subject of ἀπέλυσεν.',
        lines: [
          { form: 'καὶ', sound: 'kahee', gloss: 'and', note: 'Conjunction joining this clause to the speech that precedes it.', href: '/lexicon/G2532' },
          { form: 'εἰπὼν', sound: 'ee-PON', gloss: 'having said', note: 'Aorist active participle, nominative singular masculine.', href: '/lexicon/G2036' },
        ],
      },
      {
        title: 'The object of the participle',
        body: 'ταῦτα is accusative plural and depends on εἰπὼν. What was said is the speech of verse 40, so the participle, not the main verb, takes ταῦτα as its object.',
        lines: [
          { form: 'ταῦτα', sound: 'TOW-ta', gloss: 'these things', note: 'Accusative plural neuter, object of εἰπὼν.', href: '/lexicon/G3778' },
        ],
      },
      {
        title: 'The main verb and its object',
        body: 'ἀπέλυσεν is the main verb of the verse, aorist active indicative third singular. The article and noun that follow it are its direct object, accusative singular feminine.',
        lines: [
          { form: 'ἀπέλυσεν', sound: 'a-PE-loo-sen', gloss: 'he dismissed', note: 'Aorist active indicative, third singular.', href: '/lexicon/G630' },
          { form: 'τὴν', sound: 'tayn', gloss: 'the', note: 'Accusative singular feminine article.', href: '/lexicon/G3588' },
          { form: 'ἐκκλησίαν', sound: 'ek-klay-SEE-an', gloss: 'assembly', note: 'Accusative singular feminine, object of ἀπέλυσεν.', href: '/lexicon/G1577' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word in Acts 19:41 is the aorist active participle that governs ἀπέλυσεν?', answer: 'εἰπὼν, nominative singular masculine, agreeing with the subject of ἀπέλυσεν.' },
      { prompt: 'What is the object of εἰπὼν in Acts 19:41?', answer: 'ταῦτα, accusative plural; it belongs to the participle, not to ἀπέλυσεν.' },
      { prompt: 'What case is ἐκκλησίαν, and what is its function?', answer: 'Accusative singular feminine, the direct object of ἀπέλυσεν.' },
    ],
  },
  {
    slug: 'acts-20-1',
    title: 'An aorist participle before the main verb',
    aim: 'Read a string of aorist participles and find the main verb they lead up to.',
    practices: ['List the participles in verse 1.', 'Name the main verb of verse 1.'],
    passage: { reference: 'Acts 20:1–6', href: '/word/read?book=Acts&chapter=20' },
    status: 'ready',
    notes: [
      { title: 'Participles before the main verb', body: 'In Acts 20:1 the participles μεταπεμψάμενος, παρακαλέσας, and ἀσπασάμενος all precede the main verb ἐξῆλθεν. Each participle is aorist and nominative singular, agreeing with ὁ Παῦλος. Burton notes that the aorist participle commonly denotes action prior to the main verb.' },
    ],
    steps: [
      {
        title: 'Read the participles',
        body: 'Three aorist participles describe what Paul did before he departed.',
        lines: [
          { form: 'μεταπεμψάμενος', sound: 'me-ta-pemps-A-me-nos', gloss: 'having summoned', note: 'Aorist middle participle, nominative singular.', href: '/lexicon/G3343' },
          { form: 'παρακαλέσας', sound: 'pa-ra-ka-LE-sas', gloss: 'having encouraged', note: 'Aorist active participle, nominative singular.', href: '/lexicon/G3870' },
          { form: 'ἀσπασάμενος', sound: 'a-spa-SA-me-nos', gloss: 'having said farewell', note: 'Aorist middle participle, nominative singular.', href: '/lexicon/G782' },
        ],
      },
      {
        title: 'Find the main verb',
        body: 'The main verb is ἐξῆλθεν. The infinitive πορεύεσθαι follows it and states the journey.',
        lines: [
          { form: 'ἐξῆλθεν', sound: 'ex-AY-lthen', gloss: 'he departed', note: 'Aorist indicative, third singular.', href: '/lexicon/G1831' },
          { form: 'πορεύεσθαι', sound: 'po-RYOO-esth-ahee', gloss: 'to go', note: 'Present infinitive.', href: '/lexicon/G4198' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which participles precede the main verb in Acts 20:1?', answer: 'μεταπεμψάμενος, παρακαλέσας, and ἀσπασάμενος precede ἐξῆλθεν.' },
      { prompt: 'What is the main verb of Acts 20:1?', answer: 'The main verb is ἐξῆλθεν.' },
    ],
  },
  {
    slug: 'acts-20-7',
    title: 'A genitive absolute with ἡμῶν',
    aim: 'Read the genitive absolute συνηγμένων ἡμῶν and find the main verb of the sentence.',
    practices: ['Find the genitive absolute in verse 7.', 'Name the main verb of verse 7.'],
    passage: { reference: 'Acts 20:7–12', href: '/word/read?book=Acts&chapter=20' },
    status: 'ready',
    notes: [
      { title: 'The genitive absolute with a pronoun', body: 'In Acts 20:7 the phrase συνηγμένων ἡμῶν μαθητῶν is a genitive absolute. The participle συνηγμένων is perfect passive and genitive plural, and ἡμῶν is genitive. The main verb is διελέγετο, which has ὁ Παῦλος as its subject. Smyth lists this construction among genitive absolutes.' },
    ],
    steps: [
      {
        title: 'Identify the genitive absolute',
        body: 'The participle and the pronoun are both genitive and stand apart from the main clause.',
        lines: [
          { form: 'συνηγμένων', sound: 'soo-nayg-ME-non', gloss: 'come together', note: 'Perfect passive participle, genitive plural.', href: '/lexicon/G4863' },
          { form: 'ἡμῶν', sound: 'hay-MON', gloss: 'we', note: 'Genitive plural of the first person pronoun.', href: '/lexicon/G3165' },
        ],
      },
      {
        title: 'Find the main clause',
        body: 'The main verb is διελέγετο. The participle μέλλων and the infinitive ἐξιέναι follow it.',
        lines: [
          { form: 'διελέγετο', sound: 'dee-e-LE-ghe-to', gloss: 'was talking', note: 'Imperfect middle indicative, third singular.', href: '/lexicon/G1256' },
          { form: 'ὁ Παῦλος', sound: 'ho POW-los', gloss: 'Paul', note: 'Nominative, subject of διελέγετο.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which words form the genitive absolute in Acts 20:7?', answer: 'συνηγμένων ἡμῶν forms the genitive absolute.' },
      { prompt: 'What is the main verb of Acts 20:7?', answer: 'The main verb is διελέγετο, with ὁ Παῦλος as its subject.' },
    ],
  },
  {
    slug: 'acts-20-13',
    title: 'Aorist passive participle in travel narrative',
    aim: 'Recognize the aorist active participle and its circumstantial use.',
    practices: ['Find the aorist passive participle in verse 13.', 'Identify the main verb in verse 13.'],
    passage: { reference: 'Acts 20:13–24', href: '/word/read?book=Acts&chapter=20' },
    status: 'ready',
    notes: [
      { title: 'Aorist passive participle', body: 'The form προελθόντες is an aorist active participle, not passive. It means \'having gone ahead\' and describes action prior to the main verb ἀνήχθημεν. Participles like this often set the circumstance for the main clause.' },
    ],
    steps: [
      {
        title: 'Locate the participle',
        body: 'In verse 13, προελθόντες is an aorist active participle nominative plural. It agrees with the subject of the main verb.',
        lines: [
          { form: 'προελθόντες', sound: 'pro-el-THON-tes', gloss: 'having gone ahead', note: 'aorist active participle, nominative plural', href: '/lexicon/G4281' },
        ],
      },
      {
        title: 'Find the main verb',
        body: 'The main verb of the clause is ἀνήχθημεν, \'we sailed\'. The participle προελθόντες precedes it in time.',
        lines: [
          { form: 'ἀνήχθημεν', sound: 'a-NAYKH-thay-men', gloss: 'we sailed', note: 'aorist passive indicative, first plural', href: '/lexicon/G321' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb in Acts 20:13?', answer: 'ἀνήχθημεν, \'we sailed\'.' },
      { prompt: 'What does the participle προελθόντες modify?', answer: 'It modifies the subject \'we\', describing prior action.' },
    ],
  },
  {
    slug: 'acts-20-25',
    title: 'Future indicative in a direct statement',
    aim: 'Identify the future indicative and its function in a prediction.',
    practices: ['Find the future indicative verb in verse 25.', 'Note the main verb of the clause.'],
    passage: { reference: 'Acts 20:25–38', href: '/word/read?book=Acts&chapter=20' },
    status: 'ready',
    notes: [
      { title: 'Future indicative', body: 'The form ὄψεσθε is future indicative middle, second plural, from ὁράω. It states what will happen: \'you will see\'. The main verb of the clause is οἶδα, \'I know\', which governs the ὅτι clause.' },
    ],
    steps: [
      {
        title: 'Locate the future verb',
        body: 'In verse 25, ὄψεσθε is future indicative. It is inside the ὅτι clause, so it is not the main verb of the sentence.',
        lines: [
          { form: 'ὄψεσθε', sound: 'OPS-es-the', gloss: 'you will see', note: 'future indicative middle, second plural', href: '/lexicon/G3700' },
        ],
      },
      {
        title: 'Find the main verb',
        body: 'The main verb outside the ὅτι clause is οἶδα, \'I know\'. It introduces the content of the prediction.',
        lines: [
          { form: 'οἶδα', sound: 'OY-da', gloss: 'I know', note: 'perfect with present sense, first singular', href: '/lexicon/G1492' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Acts 20:25?', answer: 'οἶδα, \'I know\'.' },
      { prompt: 'What tense is ὄψεσθε?', answer: 'Future indicative.' },
    ],
  },
]
