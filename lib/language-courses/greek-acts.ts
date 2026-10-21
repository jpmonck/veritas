import type { CourseLesson } from './types'

export const greekActsLessons: CourseLesson[] = [
  {
    slug: 'acts-1-1',
    title: 'An account about all that Jesus began to do',
    aim: 'Read the opening sentence of Acts and see how a relative clause and an infinitive pair carry the sense.',
    practices: ['Find the main verb of verse 1 and say what its subject is.', 'Point out the two infinitives joined by τε καί.'],
    passage: { reference: 'Acts 1:1–2', href: '/word/read?book=Acts&chapter=1' },
    status: 'ready',
    notes: [
      { title: 'The shape of the sentence', body: 'The main verb is ἐποιησάμην, first person singular: the writer speaks of himself. The relative ὧν introduces the things Jesus began, and ἤρξατο is followed by two infinitives, ποιεῖν and διδάσκειν, joined by τε καί. Machen notes that the infinitive names an activity without marking person or number.' },
    ],
    steps: [
      {
        title: 'The main verb',
        body: 'ἐποιησάμην is aorist middle, first singular, and it carries the sentence. Everything from ὧν onward describes what the account concerns.',
        lines: [
          { form: 'ἐποιησάμην', sound: 'e-poy-ay-SA-mayn', gloss: 'I composed', note: 'aorist middle, first singular', href: '/lexicon/G4160' },
          { form: 'λόγον', sound: 'LO-gon', gloss: 'account', href: '/lexicon/G3056' },
        ],
      },
      {
        title: 'Two infinitives after ἤρξατο',
        body: 'ἤρξατο is followed by infinitives that say what Jesus began. The pair ποιεῖν τε καὶ διδάσκειν is held together by τε … καί, meaning both … and.',
        lines: [
          { form: 'ἤρξατο', sound: 'AYR-xa-to', gloss: 'began', href: '/lexicon/G757' },
          { form: 'ποιεῖν', sound: 'poy-IN', gloss: 'to do', href: '/lexicon/G4160' },
          { form: 'διδάσκειν', sound: 'dee-DAS-kin', gloss: 'to teach', href: '/lexicon/G1321' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the main verb of verse 1, and in what person is it?', answer: 'ἐποιησάμην, first person singular, so the writer is the subject.' },
      { prompt: 'What do the two infinitives after ἤρξατο tell us?', answer: 'They name what Jesus began, namely to do and to teach.' },
    ],
  },
  {
    slug: 'acts-1-3',
    title: 'Proofs and a promise to wait',
    aim: 'Notice how an articular infinitive and an accompanying participle set the time and circumstances of the main verb.',
    practices: ['Locate the main verb of verse 4 and its indirect object.', 'Identify the infinitive with τό in verse 3 and say what it marks.'],
    passage: { reference: 'Acts 1:3–5', href: '/word/read?book=Acts&chapter=1' },
    status: 'ready',
    notes: [
      { title: 'Time and circumstance', body: 'In verse 3 the phrase μετὰ τὸ παθεῖν αὐτόν uses the article with an infinitive to mark a point of time, here after his suffering. The participle ὀπτανόμενος agrees with the subject and describes accompanying action. Robertson treats the article with the infinitive as a common way to give an infinitive a nominal, temporal force.' },
    ],
    steps: [
      {
        title: 'The articular infinitive',
        body: 'τό with παθεῖν makes the infinitive a noun-like phrase, and μετά marks it as after. The accusative αὐτόν names who suffered.',
        lines: [
          { form: 'μετὰ τὸ παθεῖν αὐτὸν', sound: 'me-TA to pa-THIN ow-TON', gloss: 'after his suffering', note: 'article with infinitive after μετά' },
          { form: 'τεκμηρίοις', sound: 'tek-may-REE-oice', gloss: 'proofs', href: '/lexicon/G5039' },
        ],
      },
      {
        title: 'The main verb of verse 4',
        body: 'παρήγγειλεν is the main verb, with αὐτοῖς as indirect object. The infinitives χωρίζεσθαι and περιμένειν depend on it and give the content of the instruction.',
        lines: [
          { form: 'παρήγγειλεν', sound: 'pa-RAYNG-ghee-len', gloss: 'He instructed', href: '/lexicon/G3853' },
          { form: 'περιμένειν', sound: 'pe-ree-ME-nin', gloss: 'to await', href: '/lexicon/G4037' },
          { form: 'ἐπαγγελίαν', sound: 'e-pang-ghe-LEE-an', gloss: 'promise', href: '/lexicon/G1860' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the phrase μετὰ τὸ παθεῖν αὐτόν mark?', answer: 'It marks a point of time, after his suffering, by putting the article with the infinitive.' },
      { prompt: 'Which verb is the main verb of verse 4?', answer: 'παρήγγειλεν, with the infinitives depending on it for the content of the instruction.' },
    ],
  },
  {
    slug: 'acts-1-6',
    title: 'Times the Father set in his own authority',
    aim: 'See how a relative clause and a genitive of possession answer the question about the kingdom.',
    practices: ['Find the main verb of verse 7 and its subject.', 'Explain what the relative pronoun οὕς refers to.'],
    passage: { reference: 'Acts 1:6–8', href: '/word/read?book=Acts&chapter=1' },
    status: 'ready',
    notes: [
      { title: 'A relative clause and possession', body: 'In verse 7 the main verb is ἐστιν, and the phrase οὐχ ὑμῶν is a genitive that says whose business it is not. The relative οὕς points back to χρόνους ἢ καιρούς, and ἔθετο is the verb inside that clause. Smyth describes the genitive of possession as naming the person to whom something belongs.' },
    ],
    steps: [
      {
        title: 'Whose business it is not',
        body: 'οὐχ ὑμῶν ἐστιν γνῶναι puts the genitive ὑμῶν before ἐστιν to say the knowing does not belong to the hearers. γνῶναι is an infinitive serving as the subject.',
        lines: [
          { form: 'οὐχ ὑμῶν ἐστιν γνῶναι', sound: 'ookh hoo-MON ES-tin GNO-nahee', gloss: 'it is not yours to know', note: 'genitive of possession with infinitive as subject' },
          { form: 'ἐξουσίᾳ', sound: 'ex-oo-SEE-a', gloss: 'authority', href: '/lexicon/G1849' },
        ],
      },
      {
        title: 'The relative clause',
        body: 'οὕς is accusative plural and refers to the times and seasons just named. ἔθετο is the verb of the clause, and ὁ πατήρ is its subject.',
        lines: [
          { form: 'οὓς', sound: 'HOOS', gloss: 'which', href: '/lexicon/G3739' },
          { form: 'ἔθετο', sound: 'E-the-to', gloss: 'put in place', href: '/lexicon/G5087' },
          { form: 'χρόνους', sound: 'KHRO-nooce', gloss: 'times', href: '/lexicon/G5550' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the genitive ὑμῶν in verse 7 express?', answer: 'It expresses possession: the knowing of times and seasons does not belong to the hearers.' },
      { prompt: 'To what does the relative οὕς refer?', answer: 'It refers to the times and seasons that the Father set in his own authority.' },
    ],
  },
  {
    slug: 'acts-1-9',
    title: 'A cloud and two men in white',
    aim: 'Read the narrative of the ascent and notice how genitive absolutes and a future verb carry the scene.',
    practices: ['Find the two genitive absolutes in verses 9 and 10.', 'Identify the future verb in verse 11 and its subject.'],
    passage: { reference: 'Acts 1:9–11', href: '/word/read?book=Acts&chapter=1' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolutes in narrative', body: 'In verse 9 βλεπόντων αὐτῶν is a genitive absolute: a participle and its subject stand in the genitive apart from the main clause, here while they were looking. Verse 10 has πορευομένου αὐτοῦ in the same construction. Burton describes the genitive absolute as a circumstantial phrase grammatically independent of the main sentence.' },
    ],
    steps: [
      {
        title: 'While they were looking',
        body: 'βλεπόντων αὐτῶν stands in the genitive and is not the subject of ἐπήρθη. It sets the circumstance: the lifting happened while they watched.',
        lines: [
          { form: 'βλεπόντων αὐτῶν', sound: 'ble-PON-ton ow-TON', gloss: 'while they were looking', note: 'genitive absolute' },
          { form: 'ἐπήρθη', sound: 'e-PAYR-thay', gloss: 'He was taken up', href: '/lexicon/G1869' },
          { form: 'νεφέλη', sound: 'ne-FE-lay', gloss: 'a cloud', href: '/lexicon/G3507' },
        ],
      },
      {
        title: 'The promise of his coming',
        body: 'ἐλεύσεται is future, third singular, and its subject is οὗτος ὁ Ἰησοῦς. The participle ἀναλημφθείς describes him as the one taken up.',
        lines: [
          { form: 'ἐλεύσεται', sound: 'e-LYOO-se-tahee', gloss: 'will come', href: '/lexicon/G2064' },
          { form: 'ἀναλημφθεὶς', sound: 'a-na-laym-FTHICE', gloss: 'having been taken up', href: '/lexicon/G353' },
          { form: 'πορευομένου αὐτοῦ', sound: 'po-ryoo-o-ME-noo ow-TOO', gloss: 'as He was going', note: 'genitive absolute' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of construction is βλεπόντων αὐτῶν in verse 9?', answer: 'It is a genitive absolute, a circumstantial phrase separate from the main clause.' },
      { prompt: 'Which verb in verse 11 is future, and who is its subject?', answer: 'ἐλεύσεται, whose subject is οὗτος ὁ Ἰησοῦς.' },
    ],
  },
  {
    slug: 'acts-1-12',
    title: 'A relative clause with ὅ and a participle of circumstance',
    aim: 'Read a relative clause that describes a place, and notice a present participle that adds a detail about it.',
    practices: ['Find the relative pronoun and say what noun it points back to.', 'Say the case of the relative pronoun and why.'],
    passage: { reference: 'Acts 1:12–14', href: '/word/read?book=Acts&chapter=1' },
    status: 'ready',
    notes: [
      { title: 'Relative clauses in this verse', body: 'The form ὅ is a relative pronoun, neuter singular, and it agrees with ὄρους, the mount just named. The clause ὅ ἐστιν ἐγγὺς Ἰερουσαλήμ tells what the mount is. Inside that clause the verb is ἐστιν, so the main verb of the sentence stays ὑπέστρεψαν, they returned. A second descriptive word, ἔχον, is a present participle agreeing with ὄρους and adds the detail of a Sabbath day\'s journey.' },
    ],
    steps: [
      {
        title: 'The main verb',
        body: 'The sentence opens with Τότε and the main verb ὑπέστρεψαν. Everything after εἰς Ἰερουσαλήμ modifies the place they came from.',
        lines: [
          { form: 'Τότε ὑπέστρεψαν', sound: 'TO-te hoo-PES-treps-an', gloss: 'Then they returned' },
          { form: 'εἰς Ἰερουσαλὴμ', sound: 'ice ee-e-roo-sa-LAYM', gloss: 'to Jerusalem' },
        ],
      },
      {
        title: 'The relative clause',
        body: 'ὅ is neuter singular to match ὄρους. The verb inside the clause, ἐστιν, is not the main verb of the sentence.',
        lines: [
          { form: 'ὅ ἐστιν ἐγγὺς Ἰερουσαλὴμ', sound: 'HO ES-tin eng-GOOS ee-e-roo-sa-LAYM', gloss: 'which is near Jerusalem' },
          { form: 'ὄρους τοῦ καλουμένου Ἐλαιῶνος', sound: 'O-rooce too ka-loo-ME-noo e-lahee-O-nos', gloss: 'the mount called Olivet' },
        ],
      },
      {
        title: 'A participle adding detail',
        body: 'ἔχον agrees with ὄρους and describes the mount further. It is not a second main verb.',
        lines: [
          { form: 'σαββάτου ἔχον ὁδόν', sound: 'sab-BA-too E-khon ho-DON', gloss: 'having a Sabbath day\'s journey' },
        ],
      },
    ],
    checks: [
      { prompt: 'What noun does the relative pronoun ὅ point back to?', answer: 'It points back to ὄρους, the mount, and agrees with it in neuter singular.' },
      { prompt: 'Which verb is the main verb of the sentence?', answer: 'ὑπέστρεψαν, they returned, is the main verb; ἐστιν sits inside the relative clause.' },
    ],
  },
  {
    slug: 'acts-1-15',
    title: 'A genitive of content and a participle of attendant action',
    aim: 'See how a genitive noun limits a collective noun, and how an aorist participle marks an action done before the main verb.',
    practices: ['Name the case of ὀνομάτων and the noun it depends on.', 'Say which action comes first, the standing up or the speaking.'],
    passage: { reference: 'Acts 1:15–17', href: '/word/read?book=Acts&chapter=1' },
    status: 'ready',
    notes: [
      { title: 'Genitive after a noun of number', body: 'ὄχλος here means a number or crowd, and ὀνομάτων, of names, stands in the genitive to say what the number is made of. The phrase ἐπὶ τὸ αὐτό means together, at the same place. The aorist participle ἀναστάς, having stood up, names an action that precedes the main verb εἶπεν, he said.' },
    ],
    steps: [
      {
        title: 'The main verb and its subject',
        body: 'Πέτρος is the subject and εἶπεν is the main verb. The participle ἀναστάς comes before it in time.',
        lines: [
          { form: 'ἀναστὰς Πέτρος', sound: 'a-na-STAS PE-tros', gloss: 'Peter, having stood up' },
          { form: 'ἐν μέσῳ τῶν ἀδελφῶν εἶπεν', sound: 'en ME-so ton a-del-FON EE-pen', gloss: 'said in the midst of the brothers' },
        ],
      },
      {
        title: 'The genitive of content',
        body: 'ὀνομάτων depends on ὄχλος and tells what the crowd consisted of.',
        lines: [
          { form: 'ὄχλος ὀνομάτων', sound: 'O-khlos o-no-MA-ton', gloss: 'a number of names' },
          { form: 'ὡσεὶ ἑκατὸν εἴκοσι', sound: 'ho-SEE he-ka-TON EE-ko-see', gloss: 'about a hundred twenty' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is ὀνομάτων in the genitive?', answer: 'It depends on ὄχλος and names what the number consists of.' },
      { prompt: 'Does Peter stand up before or after he speaks?', answer: 'Before: the aorist participle ἀναστάς names the earlier action, and εἶπεν is the main verb.' },
    ],
  },
  {
    slug: 'acts-1-18',
    title: 'A genitive of source and an infinitive after ὥστε',
    aim: 'Read a genitive that names the source of a purchase, and an infinitive clause introduced by ὥστε.',
    practices: ['Say what ἐκ τοῦ μισθοῦ names as the source.', 'Find the infinitive that follows ὥστε.'],
    passage: { reference: 'Acts 1:18–20', href: '/word/read?book=Acts&chapter=1' },
    status: 'ready',
    notes: [
      { title: 'Source and result', body: 'The preposition ἐκ with the genitive τοῦ μισθοῦ names the source from which the field was acquired. The word ὥστε introduces a result clause, and the verb in it is the aorist passive infinitive κληθῆναι, to be called. The main verb of the sentence is ἐκτήσατο, he acquired.' },
    ],
    steps: [
      {
        title: 'The main clause',
        body: 'οὗτος is the subject and ἐκτήσατο the main verb. The phrase ἐκ τοῦ μισθοῦ τῆς ἀδικίας gives the price and its source.',
        lines: [
          { form: 'οὗτος μὲν οὖν ἐκτήσατο χωρίον', sound: 'HOO-tos men oon ek-TAY-sa-to kho-REE-on', gloss: 'This man then acquired a field' },
          { form: 'ἐκ τοῦ μισθοῦ τῆς ἀδικίας', sound: 'ek too mis-THOO tays a-dee-KEE-as', gloss: 'out of the reward of unrighteousness' },
        ],
      },
      {
        title: 'Result with ὥστε',
        body: 'ὥστε is followed by an infinitive, κληθῆναι, which states what came about.',
        lines: [
          { form: 'ὥστε κληθῆναι τὸ χωρίον ἐκεῖνο', sound: 'HOS-te klay-THAY-nahee to kho-REE-on e-KEE-no', gloss: 'so that that field was called' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἐκ τοῦ μισθοῦ τῆς ἀδικίας tell you?', answer: 'It names the source of the money with which the field was acquired.' },
      { prompt: 'Which word is the infinitive after ὥστε?', answer: 'κληθῆναι, to be called, is the infinitive in the result clause.' },
    ],
  },
  {
    slug: 'acts-1-21',
    title: 'A relative clause with ἐν ᾧ and an infinitive of obligation',
    aim: 'Read a relative clause that marks a period of time, and an infinitive that completes δεῖ.',
    practices: ['Say what the relative pronoun ᾧ refers to.', 'Find the infinitive that depends on δεῖ.'],
    passage: { reference: 'Acts 1:21–22', href: '/word/read?book=Acts&chapter=1' },
    status: 'ready',
    notes: [
      { title: 'Time marked by a relative pronoun', body: 'The dative relative ᾧ agrees with χρόνῳ, time, and the phrase ἐν ᾧ means during which. Inside that clause the verbs εἰσῆλθεν and ἐξῆλθεν are not the main verb of the sentence. The main verb is δεῖ, it is necessary, and the infinitive γενέσθαι in the next verse completes it.' },
    ],
    steps: [
      {
        title: 'The main verb δεῖ',
        body: 'δεῖ opens the sentence and governs an infinitive that comes later. The genitive phrase τῶν συνελθόντων ἡμῖν ἀνδρῶν names the group from which one must be chosen.',
        lines: [
          { form: 'δεῖ οὖν τῶν συνελθόντων ἡμῖν ἀνδρῶν', sound: 'dee oon ton soon-el-THON-ton hay-MIN an-DRON', gloss: 'It is necessary, then, of the men who accompanied us' },
          { form: 'ἐν παντὶ χρόνῳ', sound: 'en pan-TEE KHRO-no', gloss: 'during all the time' },
        ],
      },
      {
        title: 'The relative clause',
        body: 'ᾧ is dative singular and points back to χρόνῳ. The two aorist verbs inside the clause describe the period.',
        lines: [
          { form: 'ἐν ᾧ εἰσῆλθεν καὶ ἐξῆλθεν', sound: 'en HO ee-SAYL-then kahee ex-AYL-then', gloss: 'in which he came in and went out' },
          { form: 'ἐφ᾽ ἡμᾶς ὁ κύριος Ἰησοῦς', sound: 'ef hay-MAS ho KOO-ree-os ee-ay-SOOS', gloss: 'among us, the Lord Jesus' },
        ],
      },
      {
        title: 'The infinitive after δεῖ',
        body: 'γενέσθαι is an aorist infinitive and completes δεῖ. ἕνα τούτων is its predicate.',
        lines: [
          { form: 'μάρτυρα τῆς ἀναστάσεως αὐτοῦ', sound: 'MAR-too-ra tays a-na-STA-se-oce ow-TOO', gloss: 'a witness of His resurrection' },
          { form: 'σὺν ἡμῖν γενέσθαι ἕνα τούτων', sound: 'soon hay-MIN ghe-NES-thahee HE-na TOO-ton', gloss: 'to become with us one of these' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the relative pronoun ᾧ refer to?', answer: 'It refers to χρόνῳ, time, and agrees with it in the dative singular.' },
      { prompt: 'Which verb is the main verb, and which infinitive completes it?', answer: 'δεῖ is the main verb, and the infinitive γενέσθαι completes it.' },
    ],
  },
  {
    slug: 'acts-1-23',
    title: 'Two men put forward',
    aim: 'Read the aorist passive participle and the passive verb in Acts 1:23.',
    practices: ['Say the phrase ὁ κλῆρος ἔπεσεν ἐπὶ Μαθθίαν aloud.', 'Find the passive verb in verse 26.'],
    passage: { reference: 'Acts 1:23–26', href: '/word/read?book=Acts&chapter=1' },
    status: 'ready',
    notes: [
      { title: 'Passive forms in the choosing of Matthias', body: 'The text uses a passive participle and a passive verb. καλούμενον describes Joseph as \'being called\' Barsabbas. ἐπεκλήθη and συγκατεψηφίσθη are aorist passive forms: \'was called\' and \'was numbered\'. The passive shows what was done to the person, not what he did.' },
    ],
    steps: [
      {
        title: 'The participle καλούμενον',
        body: 'This present passive participle agrees with Ἰωσήφ. It means \'being called\'.',
        lines: [
          { form: 'Ἰωσὴφ τὸν καλούμενον Βαρσαββᾶν', sound: 'ee-o-SAYF ton ka-LOO-me-non bar-sab-BAN', gloss: 'Joseph, the one being called Barsabbas', note: 'καλούμενον is present passive participle, accusative singular masculine.' },
        ],
      },
      {
        title: 'The passive verb ἐπεκλήθη',
        body: 'This aorist passive verb means \'was called\'. The same man had the name Justus.',
        lines: [
          { form: 'ὃς ἐπεκλήθη Ἰοῦστος', sound: 'hos e-pe-KLAY-thay ee-OOS-tos', gloss: 'who was called Justus', note: 'ἐπεκλήθη is aorist passive, third singular.' },
        ],
      },
      {
        title: 'The passive verb συγκατεψηφίσθη',
        body: 'This aorist passive verb means \'he was numbered\'. It closes the account.',
        lines: [
          { form: 'συγκατεψηφίσθη μετὰ τῶν ἕνδεκα ἀποστόλων', sound: 'soong-ka-te-psay-FEE-sthay me-TA ton HEN-de-ka a-po-STO-lon', gloss: 'he was numbered with the eleven apostles', note: 'συγκατεψηφίσθη is aorist passive, third singular.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What voice is ἐπεκλήθη?', answer: 'It is passive, meaning \'was called\'.' },
      { prompt: 'What does the participle καλούμενον modify?', answer: 'It modifies Ἰωσήφ, describing him as \'being called\' Barsabbas.' },
    ],
  },
  {
    slug: 'acts-2-1',
    title: 'Filled and speaking',
    aim: 'Notice the aorist passive verb and the infinitive after ἤρξαντο in Acts 2:4.',
    practices: ['Read the clause ἐπλήσθησαν πάντες πνεύματος ἁγίου aloud.', 'Point out the infinitive λαλεῖν.'],
    passage: { reference: 'Acts 2:1–4', href: '/word/read?book=Acts&chapter=2' },
    status: 'ready',
    notes: [
      { title: 'A passive filling and a beginning', body: 'ἐπλήσθησαν is an aorist passive verb: \'they were filled\'. The genitive πνεύματος ἁγίου names what filled them. ἤρξαντο is followed by the infinitive λαλεῖν, \'they began to speak\'. The dative ἑτέραις γλώσσαις names the languages. ἑτέραις γλώσσαις are other languages: the real languages the crowd goes on to name.' },
    ],
    steps: [
      {
        title: 'The passive verb ἐπλήσθησαν',
        body: 'This aorist passive verb takes a genitive of content.',
        lines: [
          { form: 'ἐπλήσθησαν πάντες πνεύματος ἁγίου', sound: 'e-PLAY-sthay-san PAN-tes PNYOO-ma-tos ha-GHEE-oo', gloss: 'they were all filled with the Holy Spirit', note: 'ἐπλήσθησαν is aorist passive, third plural.' },
        ],
      },
      {
        title: 'ἤρξαντο with an infinitive',
        body: 'The verb ἤρξαντο means \'they began\'. The infinitive λαλεῖν completes it.',
        lines: [
          { form: 'ἤρξαντο λαλεῖν ἑτέραις γλώσσαις', sound: 'AYR-xan-to la-LIN he-TE-raheece GLO-ssaheece', gloss: 'they began to speak in other tongues', note: 'λαλεῖν is present infinitive.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What voice is ἐπλήσθησαν?', answer: 'It is passive, meaning \'they were filled\'.' },
      { prompt: 'What form follows ἤρξαντο?', answer: 'The present infinitive λαλεῖν, \'to speak\'.' },
    ],
  },
  {
    slug: 'acts-2-5',
    title: 'Each in his own language',
    aim: 'Read the dative phrase τῇ ἰδίᾳ διαλέκτῳ and the relative clause in Acts 2:8.',
    practices: ['Say the phrase τῇ ἰδίᾳ διαλέκτῳ ἡμῶν aloud.', 'Find the relative pronoun ᾗ in verse 8.'],
    passage: { reference: 'Acts 2:5–13', href: '/word/read?book=Acts&chapter=2' },
    status: 'ready',
    notes: [
      { title: 'Dative of language', body: 'The phrase τῇ ἰδίᾳ διαλέκτῳ is dative: \'in his own language\'. The relative pronoun ᾗ is dative singular feminine and refers back to διαλέκτῳ. The verb ἐγεννήθημεν is aorist passive, \'we were born\'. The tongues are real languages, not ecstatic speech: the crowd names the nations, and each hears τῇ ἰδίᾳ διαλέκτῳ, \'in his own dialect.\'' },
    ],
    steps: [
      {
        title: 'The dative phrase',
        body: 'The dative names the language in which each one hears.',
        lines: [
          { form: 'τῇ ἰδίᾳ διαλέκτῳ ἡμῶν', sound: 'tay ee-DEE-a dee-a-LEK-to hay-MON', gloss: 'in our own language', note: 'διαλέκτῳ is dative singular feminine.' },
        ],
      },
      {
        title: 'The relative ᾗ',
        body: 'The relative pronoun agrees with διαλέκτῳ in gender, number, and case.',
        lines: [
          { form: 'ἐν ᾗ ἐγεννήθημεν', sound: 'en hay e-ghen-NAY-thay-men', gloss: 'in which we were born', note: 'ᾗ is dative singular feminine relative pronoun.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is διαλέκτῳ?', answer: 'It is dative singular, used here for the language in which one hears.' },
      { prompt: 'What does the relative pronoun ᾗ refer to?', answer: 'It refers back to διαλέκτῳ, \'the language\'.' },
    ],
  },
  {
    slug: 'acts-2-14',
    title: 'Peter\'s command to listen',
    aim: 'Read the third person imperative ἔστω and the aorist imperative ἐνωτίσασθε in Acts 2:14.',
    practices: ['Say the clause γνωστὸν ἔστω aloud.', 'Find the aorist imperative ἐνωτίσασθε.'],
    passage: { reference: 'Acts 2:14–21', href: '/word/read?book=Acts&chapter=2' },
    status: 'ready',
    notes: [
      { title: 'Two imperatives', body: 'ἔστω is a third person imperative: \'let it be\' or \'it should be\'. ἐνωτίσασθε is a second person aorist imperative: \'give heed\'. The first states what should be true; the second commands the hearers to act.' },
    ],
    steps: [
      {
        title: 'The third person imperative ἔστω',
        body: 'This imperative is third singular, so it speaks of \'it\' rather than addressing someone directly.',
        lines: [
          { form: 'τοῦτο ὑμῖν γνωστὸν ἔστω', sound: 'TOO-to hoo-MIN gno-STON ES-to', gloss: 'let this be known to you', note: 'ἔστω is present imperative, third singular.' },
        ],
      },
      {
        title: 'The aorist imperative ἐνωτίσασθε',
        body: 'This aorist imperative addresses the crowd directly.',
        lines: [
          { form: 'ἐνωτίσασθε τὰ ῥήματά μου', sound: 'e-no-TEE-sas-the ta HRAY-ma-ta moo', gloss: 'give heed to my words', note: 'ἐνωτίσασθε is aorist imperative, second plural.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What person is the imperative ἔστω?', answer: 'It is third person singular, \'let it be\'.' },
      { prompt: 'What does ἐνωτίσασθε command the hearers to do?', answer: 'It commands them to give heed to Peter\'s words.' },
    ],
  },
  {
    slug: 'acts-2-22',
    title: 'A man set forth by God',
    aim: 'Read the main clause of Peter\'s opening sentence and see how the dative plurals name the means.',
    practices: ['Find the main verb ἀκούσατε and its object.', 'Name the case and use of δυνάμεσιν and σημείοις.'],
    passage: { reference: 'Acts 2:22–28', href: '/word/read?book=Acts&chapter=2' },
    status: 'ready',
    notes: [
      { title: 'Datives of means', body: 'The phrase δυνάμεσιν καὶ τέρασιν καὶ σημείοις uses three dative plurals. They answer the question by what God did these things through Jesus. The participle ἀποδεδειγμένον agrees with ἄνδρα and describes Jesus as set forth. The main verb of the sentence is the imperative ἀκούσατε.' },
    ],
    steps: [
      {
        title: 'The imperative',
        body: 'The sentence opens with a direct command.',
        lines: [
          { form: 'ἀκούσατε', sound: 'a-KOO-sa-te', gloss: 'do hear', note: 'aorist imperative, second person plural', href: '/lexicon/G191' },
          { form: 'τοὺς λόγους τούτους', sound: 'tooce LO-gooce TOO-tooce', gloss: 'these words' },
        ],
      },
      {
        title: 'The datives',
        body: 'Three dative plurals sit together and name the means.',
        lines: [
          { form: 'δυνάμεσιν', sound: 'doo-NA-me-sin', gloss: 'by miracles', href: '/lexicon/G1411' },
          { form: 'τέρασιν', sound: 'TE-ra-sin', gloss: 'by wonders', href: '/lexicon/G5059' },
          { form: 'σημείοις', sound: 'say-MEE-oice', gloss: 'by signs', href: '/lexicon/G4592' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are δυνάμεσιν, τέρασιν, and σημείοις?', answer: 'They are dative plurals, used here for the means by which God acted.' },
      { prompt: 'Which word is the main verb of the sentence?', answer: 'ἀκούσατε, the imperative that opens the sentence.' },
    ],
  },
  {
    slug: 'acts-2-29',
    title: 'David spoke as a prophet',
    aim: 'See how a participle phrase frames the main verb.',
    practices: ['Identify the main verb of verse 31.', 'Explain what προϊδὼν and ἐλάλησεν do together.'],
    passage: { reference: 'Acts 2:29–36', href: '/word/read?book=Acts&chapter=2' },
    status: 'ready',
    notes: [
      { title: 'Participles before the main verb', body: 'In verse 31 the participle προϊδὼν comes first and ἐλάλησεν is the main verb. The participle states what David did first, and the main verb states what followed. The ὅτι clause after it gives the content of his speech, so the verb inside that clause is not the main verb. Machen treats participle plus main verb as a common Greek pattern.' },
    ],
    steps: [
      {
        title: 'The leading participle',
        body: 'The aorist participle names the prior action.',
        lines: [
          { form: 'προϊδὼν', sound: 'pro-ee-DON', gloss: 'having foreseen', note: 'aorist participle, nominative singular masculine', href: '/lexicon/G4308' },
          { form: 'ἐλάλησεν', sound: 'e-LA-lay-sen', gloss: 'he spoke', note: 'aorist indicative, third person singular', href: '/lexicon/G2980' },
        ],
      },
      {
        title: 'The content clause',
        body: 'The ὅτι clause holds a verb that is not the main verb.',
        lines: [
          { form: 'ὅτι οὔτε ἐγκατελείφθη ἡ ψυχὴ αὐτοῦ εἰς ᾅδην', sound: 'HOT-ee OO-te eng-ka-te-LIF-thay ice HA-dayn', gloss: 'that his soul was not abandoned to Hades' },
          { form: 'οὔτε ἡ σὰρξ αὐτοῦ εἶδεν διαφθοράν', sound: 'OO-te hay SARX ow-TOO EE-den dee-af-tho-RAN', gloss: 'nor did his flesh see decay' },
        ],
      },
      {
        title: 'The main verb again',
        body: 'The main verb stands outside the ὅτι clause.',
        lines: [
          { form: 'περὶ τῆς ἀναστάσεως τοῦ Χριστοῦ', sound: 'pe-REE tays a-na-STA-se-os', gloss: 'concerning the resurrection of Christ' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of verse 31?', answer: 'ἐλάλησεν, with προϊδὼν as the participle that precedes it.' },
      { prompt: 'What does the ὅτι clause do in verse 31?', answer: 'It gives the content of what David spoke, so its verb is not the main verb.' },
    ],
  },
  {
    slug: 'acts-2-37',
    title: 'What shall we do',
    aim: 'Read the deliberative question and the two imperatives that answer it.',
    practices: ['Name the mood of ποιήσωμεν and explain its force.', 'Compare μετανοήσατε and βαπτισθήτω.'],
    passage: { reference: 'Acts 2:37–41', href: '/word/read?book=Acts&chapter=2' },
    status: 'ready',
    notes: [
      { title: 'Deliberative subjunctive and two imperatives', body: 'The question τί ποιήσωμεν uses the aorist subjunctive in a deliberative question, asking what the hearers should do. The answer has two imperatives: μετανοήσατε is second person plural, addressed to all, and βαπτισθήτω is third person singular with ἕκαστος as its subject. The future λήμψεσθε then states what follows.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'The subjunctive here asks for a decision, not a fact.',
        lines: [
          { form: 'τί ποιήσωμεν', sound: 'TEE poy-AY-so-men', gloss: 'What shall we do', note: 'aorist subjunctive, first person plural' },
          { form: 'κατενύγησαν', sound: 'ka-te-NOO-ghay-san', gloss: 'they were pierced', href: '/lexicon/G2660' },
        ],
      },
      {
        title: 'The two imperatives',
        body: 'One command is plural, the other singular with ἕκαστος.',
        lines: [
          { form: 'μετανοήσατε', sound: 'me-ta-no-AY-sa-te', gloss: 'do repent', note: 'aorist imperative, second person plural', href: '/lexicon/G3340' },
          { form: 'βαπτισθήτω ἕκαστος ὑμῶν', sound: 'ba-ptis-THAY-to HE-kas-tos hoo-MON', gloss: 'every one of you should be baptized', note: 'aorist passive imperative, third person singular' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of question is τί ποιήσωμεν?', answer: 'A deliberative question using the aorist subjunctive, asking what they should do.' },
      { prompt: 'How do the two imperatives in verse 38 differ in person?', answer: 'μετανοήσατε is second person plural, while βαπτισθήτω is third person singular with ἕκαστος as subject.' },
    ],
  },
  {
    slug: 'acts-2-42',
    title: 'They were continuing',
    aim: 'Notice how the imperfect with a present participle describes ongoing activity.',
    practices: ['Identify the tense of Ἦσαν and προσκαρτεροῦντες.', 'List the four dative phrases that follow.'],
    passage: { reference: 'Acts 2:42–47', href: '/word/read?book=Acts&chapter=2' },
    status: 'ready',
    notes: [
      { title: 'Imperfect with a present participle', body: 'The clause Ἦσαν δὲ προσκαρτεροῦντες joins the imperfect of εἰμί with a present participle. Together they describe activity that was going on. Four dative phrases follow and name what they continued in: the teaching, the fellowship, the breaking of bread, and the prayers. Burton notes that this periphrastic pattern keeps the ongoing sense of the participle.' },
    ],
    steps: [
      {
        title: 'The periphrastic clause',
        body: 'The imperfect and the participle work as one verb.',
        lines: [
          { form: 'Ἦσαν', sound: 'AY-san', gloss: 'They were', note: 'imperfect, third person plural', href: '/lexicon/G1510' },
          { form: 'προσκαρτεροῦντες', sound: 'pro-skar-te-ROON-tes', gloss: 'steadfastly continuing', note: 'present participle, nominative plural', href: '/lexicon/G4342' },
        ],
      },
      {
        title: 'The four datives',
        body: 'Each dative phrase names what they continued in.',
        lines: [
          { form: 'τῇ διδαχῇ τῶν ἀποστόλων', sound: 'tay dee-da-KHAY ton a-po-STO-lon', gloss: 'in the teaching of the apostles' },
          { form: 'τῇ κοινωνίᾳ', sound: 'koi-no-NEE-a', gloss: 'in fellowship' },
          { form: 'ταῖς προσευχαῖς', sound: 'taheece pro-syoo-KHAHEECE', gloss: 'in the prayers' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the pairing of Ἦσαν with προσκαρτεροῦντες express?', answer: 'Ongoing activity, since the imperfect of εἰμί with a present participle describes what was continuing.' },
      { prompt: 'What case are the phrases that follow προσκαρτεροῦντες?', answer: 'They are datives, naming what the believers continued in.' },
    ],
  },
  {
    slug: 'acts-3-1',
    title: 'Two men going up at the hour of prayer',
    aim: 'Read the opening scene and learn to recognize an imperfect verb that reports ongoing action.',
    practices: ['Find the imperfect verb that tells what Peter and John were doing.', 'Say what hour the text names and what it is called.'],
    passage: { reference: 'Acts 3:1–10', href: '/word/read?book=Acts&chapter=3' },
    status: 'ready',
    notes: [
      { title: 'Imperfect: action in progress', body: 'The form ἀνέβαινον means \'they were going up\'. Its ending marks past time, and its stem marks continued or repeated action. The same ending appears in ἐβαστάζετο (\'he was being carried\') and ἐτίθουν (\'they were placing\'). Machen treats this ongoing past action as the imperfect\'s usual force.' },
    ],
    steps: [
      {
        title: 'The main verb of the scene',
        body: 'The sentence opens with a phrase about being \'at the same\', then names Peter and John. The verb that carries the scene is ἀνέβαινον.',
        lines: [
          { form: 'Ἐπὶ τὸ αὐτὸ', sound: 'e-PEE to ow-TO', gloss: 'at the same [place]' },
          { form: 'ἀνέβαινον', sound: 'a-NE-bahee-non', gloss: 'they were going up', note: 'imperfect, ongoing past action', href: '/lexicon/G305' },
          { form: 'εἰς τὸ ἱερὸν', sound: 'ice to hee-e-RON', gloss: 'into the temple' },
        ],
      },
      {
        title: 'The hour named',
        body: 'The phrase ἐπὶ τὴν ὥραν τῆς προσευχῆς names the hour of the going up. The adjective τὴν ἐνάτην names which hour.',
        lines: [
          { form: 'ἐπὶ τὴν ὥραν', sound: 'e-PEE tayn HO-ran', gloss: 'at the hour' },
          { form: 'τῆς προσευχῆς', sound: 'tays pro-syoo-KHACE', gloss: 'of prayer' },
          { form: 'τὴν ἐνάτην', sound: 'e-NA-tayn', gloss: 'the ninth' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἀνέβαινον tell you about the action?', answer: 'It is imperfect, so it presents going up as ongoing or in progress in past time.' },
      { prompt: 'Which word tells the hour of prayer?', answer: 'The adjective ἐνάτην, \'ninth\', modifies ὥραν.' },
    ],
  },
  {
    slug: 'acts-3-11',
    title: 'The crowd runs together at the porch',
    aim: 'See how a genitive absolute sets the scene before the main verb.',
    practices: ['Find the two words in the genitive that open the sentence.', 'Name the main verb that the crowd performs.'],
    passage: { reference: 'Acts 3:11–16', href: '/word/read?book=Acts&chapter=3' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute', body: 'The opening κρατοῦντος δὲ αὐτοῦ pairs a participle and a pronoun, both genitive, and neither is the subject of the main verb. This is a genitive absolute: it gives circumstances apart from the main clause. Robertson describes such clauses as setting the scene independently.' },
    ],
    steps: [
      {
        title: 'The circumstances',
        body: 'The genitive participle κρατοῦντος and the genitive pronoun αὐτοῦ stand outside the main clause. They tell what was happening while the crowd acted.',
        lines: [
          { form: 'κρατοῦντος δὲ αὐτοῦ', sound: 'kra-TOON-tos de ow-TOO', gloss: 'while he was clinging', note: 'genitive absolute' },
          { form: 'ἰαθέντος χωλοῦ', sound: 'ee-a-THEN-tos kho-LOO', gloss: 'the lame man having been healed' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The subject πᾶς ὁ λαός takes the verb συνέδραμεν, \'ran together\'. That is the main action of the sentence.',
        lines: [
          { form: 'συνέδραμεν', sound: 'soon-E-dra-men', gloss: 'ran together', href: '/lexicon/G4936' },
          { form: 'πᾶς ὁ λαὸς', sound: 'pas ho la-OS', gloss: 'all the people' },
          { form: 'ἐπὶ τῇ στοᾷ', sound: 'e-PEE tay sto-A', gloss: 'in the porch' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is κρατοῦντος δὲ αὐτοῦ called a genitive absolute?', answer: 'Because the participle and pronoun are genitive and stand apart from the subject of the main verb.' },
      { prompt: 'What is the main verb of the sentence?', answer: 'συνέδραμεν, \'ran together\', with πᾶς ὁ λαός as its subject.' },
    ],
  },
  {
    slug: 'acts-3-17',
    title: 'Repent and turn, that sins may be blotted out',
    aim: 'Learn how an articular infinitive with εἰς expresses purpose or result.',
    practices: ['Find the infinitive that follows the article τό.', 'Say what the two imperatives ask the hearers to do.'],
    passage: { reference: 'Acts 3:17–21', href: '/word/read?book=Acts&chapter=3' },
    status: 'ready',
    notes: [
      { title: 'Articular infinitive with εἰς', body: 'The phrase εἰς τὸ ἐξαλειφθῆναι uses the article τό with an infinitive. The whole phrase states the goal of repenting and turning. Burton calls this use of the article with an infinitive a way of naming an action as a noun.' },
    ],
    steps: [
      {
        title: 'Two imperatives',
        body: 'The main verbs are μετανοήσατε and ἐπιστρέψατε, both aorist imperatives addressed to a group.',
        lines: [
          { form: 'μετανοήσατε', sound: 'me-ta-no-AY-sa-te', gloss: 'do repent', note: 'aorist imperative', href: '/lexicon/G3340' },
          { form: 'ἐπιστρέψατε', sound: 'e-pee-STREPS-a-te', gloss: 'do turn again', href: '/lexicon/G1994' },
        ],
      },
      {
        title: 'The goal clause',
        body: 'The preposition εἰς with the articular infinitive names the purpose that follows the turning.',
        lines: [
          { form: 'εἰς τὸ ἐξαλειφθῆναι', sound: 'ice to e-xa-lee-FTHAY-nahee', gloss: 'for the blotting out', note: 'article with infinitive' },
          { form: 'ὑμῶν τὰς ἁμαρτίας', sound: 'hoo-MON tas ha-mar-TEE-as', gloss: 'of your sins' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the article τό do in εἰς τὸ ἐξαλειφθῆναι?', answer: 'It turns the infinitive into a noun phrase naming the action, here the goal of the turning.' },
      { prompt: 'What two things do the imperatives call for?', answer: 'Repenting and turning again.' },
    ],
  },
  {
    slug: 'acts-3-22',
    title: 'A prophet like Moses, and every soul who will not heed',
    aim: 'Notice how ἐάν with a subjunctive verb leaves the condition open.',
    practices: ['Find the subjunctive verb that follows ἐάν.', 'Say who the prophet is compared to.'],
    passage: { reference: 'Acts 3:22–26', href: '/word/read?book=Acts&chapter=3' },
    status: 'ready',
    notes: [
      { title: 'ἐάν with the subjunctive', body: 'In ἥτις ἐὰν μὴ ἀκούσῃ the particle ἐάν is joined to an aorist subjunctive. The clause names any person who fails to heed, without pointing to one individual. Smyth describes ἐάν with the subjunctive as the ordinary form for a general or indefinite condition.' },
    ],
    steps: [
      {
        title: 'The promise quoted',
        body: 'Moses is the subject of εἶπεν, and the content follows ὅτι. Inside that clause the verb ἀναστήσει is future.',
        lines: [
          { form: 'προφήτην ὑμῖν ἀναστήσει', sound: 'pro-FAY-tayn hoo-MIN a-na-STAY-see', gloss: 'he will raise up a prophet for you' },
          { form: 'ὡς ἐμέ', sound: 'hos e-ME', gloss: 'like me' },
        ],
      },
      {
        title: 'The open condition',
        body: 'The relative clause with ἐάν and the subjunctive describes anyone at all who does not listen. The main verb ἐξολεθρευθήσεται stands outside the clause.',
        lines: [
          { form: 'ἥτις ἐὰν μὴ ἀκούσῃ', sound: 'HAY-tis e-AN may a-KOO-say', gloss: 'whoever does not heed', note: 'ἐάν with aorist subjunctive' },
          { form: 'ἐξολεθρευθήσεται', sound: 'e-xo-le-thryoo-THAY-se-tahee', gloss: 'will be utterly destroyed', href: '/lexicon/G1842' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood follows ἐάν in this verse?', answer: 'The subjunctive, here the aorist subjunctive ἀκούσῃ.' },
      { prompt: 'To whom is the coming prophet compared?', answer: 'To Moses, with the phrase ὡς ἐμέ, \'like me\'.' },
    ],
  },
  {
    slug: 'acts-4-1',
    title: 'A genitive absolute and the main verb',
    aim: 'Recognize a genitive absolute and find the main verb that it does not govern.',
    practices: ['Find the main verb in Acts 4:1.', 'Say what the genitive absolute in Acts 4:1 does.'],
    passage: { reference: 'Acts 4:1–4', href: '/word/read?book=Acts&chapter=4' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute', body: 'A participle in the genitive with a noun or pronoun also in the genitive, not tied to the main clause, is a genitive absolute. It gives the setting. The main verb stands outside it. Machen gives the basic pattern.' },
    ],
    steps: [
      {
        title: 'The setting',
        body: 'Λαλούντων δὲ αὐτῶν is a genitive absolute: the participle and pronoun are both genitive and depend on nothing in the main clause.',
        lines: [
          { form: 'Λαλούντων', sound: 'la-LOON-ton', gloss: 'while [they] were speaking', note: 'present participle, genitive plural', href: '/lexicon/G2980' },
          { form: 'αὐτῶν', sound: 'ow-TON', gloss: 'of them', note: 'genitive plural pronoun', href: '/lexicon/G846' },
        ],
      },
      {
        title: 'The main verb',
        body: 'ἐπέστησαν is the main verb. The genitive absolute does not govern it.',
        lines: [
          { form: 'ἐπέστησαν', sound: 'e-PES-tay-san', gloss: 'came upon', note: 'aorist indicative, third plural', href: '/lexicon/G2186' },
          { form: 'αὐτοῖς', sound: 'ow-TOICE', gloss: 'upon them', note: 'dative plural pronoun', href: '/lexicon/G846' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are Λαλούντων and αὐτῶν in?', answer: 'Both are genitive, forming a genitive absolute.' },
      { prompt: 'Which word is the main verb of Acts 4:1?', answer: 'ἐπέστησαν is the main verb.' },
    ],
  },
  {
    slug: 'acts-4-5',
    title: 'An infinitive after ἐγένετο',
    aim: 'See how an infinitive serves as the subject of ἐγένετο.',
    practices: ['Find the infinitive in Acts 4:5.', 'Say what the infinitive does after ἐγένετο.'],
    passage: { reference: 'Acts 4:5–12', href: '/word/read?book=Acts&chapter=4' },
    status: 'ready',
    notes: [
      { title: 'Infinitive as subject', body: 'An infinitive can serve as the subject of a verb. Here συναχθῆναι is the infinitive and ἐγένετο is the main verb. Robertson notes that the infinitive may fill the subject slot.' },
    ],
    steps: [
      {
        title: 'The main verb',
        body: 'Ἐγένετο opens the sentence and carries the main assertion.',
        lines: [
          { form: 'Ἐγένετο', sound: 'e-GHE-ne-to', gloss: 'it came to pass', note: 'aorist indicative, third singular', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'The infinitive',
        body: 'συναχθῆναι is a passive infinitive. It names what came to pass: the assembling.',
        lines: [
          { form: 'συναχθῆναι', sound: 'soo-nakh-THAY-nahee', gloss: 'to assemble', note: 'aorist passive infinitive', href: '/lexicon/G4863' },
          { form: 'τοὺς ἄρχοντας', sound: 'tooce AR-khon-tas', gloss: 'the rulers', note: 'accusative plural with article' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the infinitive in Acts 4:5?', answer: 'συναχθῆναι is the infinitive.' },
      { prompt: 'What is the main verb of Acts 4:5?', answer: 'Ἐγένετο is the main verb.' },
    ],
  },
  {
    slug: 'acts-4-13',
    title: 'A participle of seeing and the main verb',
    aim: 'Distinguish a present participle from the main verb in the same clause.',
    practices: ['Find the participle in Acts 4:13.', 'Name the main verb that the participle does not replace.'],
    passage: { reference: 'Acts 4:13–18', href: '/word/read?book=Acts&chapter=4' },
    status: 'ready',
    notes: [
      { title: 'Present participle', body: 'Θεωροῦντες is a present participle, nominative plural. It describes the ones acting, but the main verb ἐθαύμαζον carries the assertion. Burton treats such participles as attendant circumstances.' },
    ],
    steps: [
      {
        title: 'The participle',
        body: 'Θεωροῦντες agrees with the subject and gives the circumstance.',
        lines: [
          { form: 'Θεωροῦντες', sound: 'the-o-ROON-tes', gloss: 'seeing', note: 'present participle, nominative plural', href: '/lexicon/G2334' },
          { form: 'τὴν τοῦ Πέτρου παρρησίαν', sound: 'tayn too PE-troo par-ray-SEE-an', gloss: 'the boldness of Peter', note: 'accusative object of the participle' },
        ],
      },
      {
        title: 'The main verb',
        body: 'ἐθαύμαζον is the main verb. The participle does not replace it.',
        lines: [
          { form: 'ἐθαύμαζον', sound: 'e-THOW-ma-dzon', gloss: 'they were astonished', note: 'imperfect indicative, third plural', href: '/lexicon/G2296' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case and number is Θεωροῦντες?', answer: 'It is nominative plural.' },
      { prompt: 'Which word is the main verb of Acts 4:13?', answer: 'ἐθαύμαζον is the main verb.' },
    ],
  },
  {
    slug: 'acts-4-19',
    title: 'An infinitive after a verb of ability',
    aim: 'See an infinitive completing δυνάμεθα.',
    practices: ['Find the infinitive in Acts 4:20.', 'Say what the infinitive does after δυνάμεθα.'],
    passage: { reference: 'Acts 4:19–22', href: '/word/read?book=Acts&chapter=4' },
    status: 'ready',
    notes: [
      { title: 'Complementary infinitive', body: 'An infinitive can complete a verb of ability. Here λαλεῖν completes δυνάμεθα. Smyth calls this a complementary infinitive.' },
    ],
    steps: [
      {
        title: 'The verb of ability',
        body: 'δυνάμεθα is the main verb and states ability.',
        lines: [
          { form: 'δυνάμεθα', sound: 'doo-NA-me-tha', gloss: 'we are able', note: 'present indicative, first plural', href: '/lexicon/G1410' },
        ],
      },
      {
        title: 'The infinitive',
        body: 'λαλεῖν is a present infinitive. It names what we are able to do.',
        lines: [
          { form: 'λαλεῖν', sound: 'la-LIN', gloss: 'to speak', note: 'present infinitive', href: '/lexicon/G2980' },
          { form: 'ἃ εἴδαμεν', sound: 'ha EE-da-men', gloss: 'what we have seen', note: 'relative clause with aorist verb' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the infinitive in Acts 4:20?', answer: 'λαλεῖν is the infinitive.' },
      { prompt: 'What is the main verb of Acts 4:20?', answer: 'δυνάμεθα is the main verb.' },
    ],
  },
  {
    slug: 'acts-4-23',
    title: 'Aorist participles before the main verb',
    aim: 'Read aorist participles that set the scene before the main verb.',
    practices: ['Find the main verb in Acts 4:23 and name the participle that precedes it.', 'Say what the people did first and what they did next.'],
    passage: { reference: 'Acts 4:23–31', href: '/word/read?book=Acts&chapter=4' },
    status: 'ready',
    notes: [
      { title: 'Participle, then main verb', body: 'In Acts 4:23 the sentence opens with Ἀπολυθέντες, a participle meaning \'having been let go\'. The main verb comes later: ἦλθον, \'they came\'. The participle tells what happened first; the main verb tells the main action. The same shape appears in ἀκούσαντες ... ἦραν φωνὴν in 4:24: \'having heard, they lifted up their voice\'. Machen treats such aorist participles as prior action.' },
    ],
    steps: [
      {
        title: 'The opening participle',
        body: 'Ἀπολυθέντες is passive: the men did not release themselves. The main verb ἦλθον follows.',
        lines: [
          { form: 'Ἀπολυθέντες', sound: 'a-po-loo-THEN-tes', gloss: 'having been let go', note: 'aorist passive participle, nominative plural', href: '/lexicon/G630' },
          { form: 'ἦλθον', sound: 'AYL-thon', gloss: 'they came', note: 'main verb, aorist', href: '/lexicon/G2064' },
        ],
      },
      {
        title: 'Hearing, then lifting the voice',
        body: 'In 4:24 the pattern repeats: a participle of hearing, then the main verb of speaking to God.',
        lines: [
          { form: 'ἀκούσαντες', sound: 'a-KOO-san-tes', gloss: 'having heard', href: '/lexicon/G191' },
          { form: 'ἦραν φωνὴν', sound: 'AY-ran fo-NAYN', gloss: 'they lifted up their voice' },
        ],
      },
    ],
    checks: [
      { prompt: 'In Acts 4:23, which word is the main verb, and which participle comes before it?', answer: 'The main verb is ἦλθον, and the participle before it is Ἀπολυθέντες.' },
      { prompt: 'What does the participle ἀκούσαντες add in Acts 4:24?', answer: 'It tells what happened first: having heard, they then lifted their voice.' },
    ],
  },
  {
    slug: 'acts-4-32',
    title: 'Imperfect verbs of ongoing action',
    aim: 'Notice imperfect verbs that describe repeated or continuing action.',
    practices: ['Find the imperfect verbs in Acts 4:32 and 4:34.', 'Say what was happening again and again.'],
    passage: { reference: 'Acts 4:32–37', href: '/word/read?book=Acts&chapter=4' },
    status: 'ready',
    notes: [
      { title: 'The imperfect for what went on', body: 'Several verbs in this passage are imperfect: ἦν, ἔλεγεν, ἀπεδίδουν, ἔφερον, ἐτίθουν. The imperfect describes action that continued or recurred. So ἔλεγεν is \'was claiming\', not a single claim, and ἔφερον is \'they were bringing\', done over time. Robertson notes that the imperfect often pictures action in progress.' },
    ],
    steps: [
      {
        title: 'Was claiming',
        body: 'The imperfect ἔλεγεν sits beside the present infinitive εἶναι.',
        lines: [
          { form: 'ἔλεγεν', sound: 'E-le-ghen', gloss: 'was claiming', note: 'imperfect', href: '/lexicon/G3004' },
          { form: 'ἴδιον εἶναι', sound: 'EE-dee-on EE-nahee', gloss: 'to be his own' },
        ],
      },
      {
        title: 'They were bringing',
        body: 'Two imperfects in a row show repeated selling and bringing.',
        lines: [
          { form: 'ἔφερον', sound: 'E-fe-ron', gloss: 'they were bringing', href: '/lexicon/G5342' },
          { form: 'ἐτίθουν', sound: 'e-TEE-thoon', gloss: 'they were laying them', href: '/lexicon/G5087' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is ἔλεγεν in Acts 4:32 translated \'was claiming\' rather than \'claimed\'?', answer: 'It is imperfect, which pictures continuing or repeated action.' },
      { prompt: 'What do the imperfects ἔφερον and ἐτίθουν describe in Acts 4:34–35?', answer: 'Ongoing, repeated bringing and laying of the proceeds at the apostles\' feet.' },
    ],
  },
  {
    slug: 'acts-5-1',
    title: 'Infinitives after a verb of saying',
    aim: 'See how an infinitive completes the charge Peter states.',
    practices: ['Find the two infinitives in Acts 5:3.', 'Say which verb they depend on.'],
    passage: { reference: 'Acts 5:1–6', href: '/word/read?book=Acts&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'Infinitives spelling out the charge', body: 'In Acts 5:3 Peter asks why Satan filled the heart. The two infinitives ψεύσασθαί σε and νοσφίσασθαι σε state what the filling led to: to lie to the Holy Spirit and to keep back from the price. The accusative σε stands as the subject of each infinitive. Smyth describes this infinitive with an accusative subject.' },
    ],
    steps: [
      {
        title: 'To lie to the Spirit',
        body: 'The infinitive ψεύσασθαί takes σε as its subject and τὸ πνεῦμα τὸ ἅγιον as its object.',
        lines: [
          { form: 'ψεύσασθαί σε', sound: 'PSYOO-sas-thahee se', gloss: 'that you lied to', note: 'aorist middle infinitive with accusative subject' },
          { form: 'τὸ πνεῦμα τὸ ἅγιον', sound: 'to PNYOO-ma to HA-ghee-on', gloss: 'the Holy Spirit' },
        ],
      },
      {
        title: 'To keep back',
        body: 'The second infinitive is middle and means \'to keep back for oneself\'.',
        lines: [
          { form: 'νοσφίσασθαι', sound: 'no-SFEE-sas-thahee', gloss: 'to keep back', href: '/lexicon/G3557' },
          { form: 'ἀπὸ τῆς τιμῆς', sound: 'a-PO tays tee-MACE', gloss: 'from the proceeds' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb in Acts 5:3 do the infinitives depend on?', answer: 'They spell out the result of ἐπλήρωσεν, \'has filled\'.' },
      { prompt: 'What does the accusative σε do with ψεύσασθαί?', answer: 'It is the subject of the infinitive: \'that you lied\'.' },
    ],
  },
  {
    slug: 'acts-5-7',
    title: 'Genitive of time and a participle of knowing',
    aim: 'Read a time phrase in the genitive and a participle that gives the reason.',
    practices: ['Find the genitive time phrase in Acts 5:7.', 'Say what the participle εἰδυῖα tells about the wife.'],
    passage: { reference: 'Acts 5:7–11', href: '/word/read?book=Acts&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'How long, and not knowing', body: 'In Acts 5:7 the phrase ὡρῶν τριῶν is genitive and answers \'how long\': about three hours. The participle εἰδυῖα, negated by μὴ, describes the wife\'s state: \'not knowing\' what had happened. The main verb is εἰσῆλθεν, \'she came in\'. Burton notes that the genitive can mark the extent of time.' },
    ],
    steps: [
      {
        title: 'About three hours',
        body: 'The genitive phrase stands with διάστημα, an interval of time.',
        lines: [
          { form: 'ὡρῶν τριῶν', sound: 'ho-RON tree-ON', gloss: 'of three hours', note: 'genitive of time' },
          { form: 'διάστημα', sound: 'dee-AS-tay-ma', gloss: 'interval', href: '/lexicon/G1292' },
        ],
      },
      {
        title: 'Not knowing',
        body: 'The negated participle describes the wife as she came in.',
        lines: [
          { form: 'μὴ εἰδυῖα', sound: 'may ee-DWEE-a', gloss: 'not knowing', note: 'negated perfect participle' },
          { form: 'εἰσῆλθεν', sound: 'is-AYL-then', gloss: 'she came in', note: 'main verb', href: '/lexicon/G1525' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the genitive ὡρῶν τριῶν tell you in Acts 5:7?', answer: 'It gives the length of time: about three hours.' },
      { prompt: 'What does μὴ εἰδυῖα say about the wife?', answer: 'She did not know what had happened.' },
    ],
  },
  {
    slug: 'acts-5-12',
    title: 'Signs were happening by the hands of the apostles',
    aim: 'Read a plural subject with a singular verb and recognize the imperfect of γίνομαι.',
    practices: ['Find the subject of ἐγίνετο and say whether it is singular or plural.', 'Say what ἐγίνετο means here and why it is not aorist.'],
    passage: { reference: 'Acts 5:12–16', href: '/word/read?book=Acts&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'A neuter plural subject with a singular verb', body: 'In σημεῖα καὶ τέρατα πολλὰ ἐγίνετο the subject is two neuter plural nouns, yet the verb ἐγίνετο is singular. Greek often pairs a neuter plural subject with a singular verb. The form ἐγίνετο is imperfect, so it presents the signs as happening over time, not as one event.' },
    ],
    steps: [
      {
        title: 'The subject and its verb',
        body: 'The two nouns σημεῖα and τέρατα are joined by καί and share the adjective πολλά. The verb that follows is singular.',
        lines: [
          { form: 'σημεῖα', sound: 'say-MEE-a', gloss: 'signs', href: '/lexicon/G4592' },
          { form: 'τέρατα', sound: 'TE-ra-ta', gloss: 'wonders', href: '/lexicon/G5059' },
          { form: 'πολλὰ', sound: 'pol-LA', gloss: 'many', href: '/lexicon/G4183' },
        ],
      },
      {
        title: 'By whose hands',
        body: 'The phrase διὰ τῶν χειρῶν τῶν ἀποστόλων names the means. διά with the genitive marks agency or instrument.',
        lines: [
          { form: 'Διὰ', sound: 'dee-A', gloss: 'By', href: '/lexicon/G1223' },
          { form: 'τῶν χειρῶν', sound: 'ton khee-RON', gloss: 'the hands' },
          { form: 'τῶν ἀποστόλων', sound: 'ton a-po-STO-lon', gloss: 'of the apostles' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is ἐγίνετο singular when the subject has two nouns?', answer: 'The two nouns are neuter plural, and a neuter plural subject commonly takes a singular verb.' },
      { prompt: 'What does the imperfect ἐγίνετο suggest about the signs?', answer: 'It presents them as happening repeatedly or over a period, not as a single event.' },
    ],
  },
  {
    slug: 'acts-5-17',
    title: 'The high priest rose up and they were filled with jealousy',
    aim: 'Notice a passive verb and the genitive that completes it.',
    practices: ['Find the passive verb in verse 17 and name its subject.', 'Say what case ζήλου is in and what it supplies.'],
    passage: { reference: 'Acts 5:17–23', href: '/word/read?book=Acts&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'Passive verb with a genitive of content', body: 'ἐπλήσθησαν is aorist passive, third person plural: the subject is acted upon. The genitive ζήλου names what they were filled with. A passive verb of filling can take a genitive of content, and the gloss \'with jealousy\' brings that out.' },
    ],
    steps: [
      {
        title: 'Who rose up',
        body: 'The participle ἀναστάς agrees with the high priest, and the compound subject runs through the Sadducees.',
        lines: [
          { form: 'Ἀναστὰς', sound: 'a-na-STAS', gloss: 'Having risen up', href: '/lexicon/G450' },
          { form: 'ὁ ἀρχιερεὺς', sound: 'ho ar-khee-e-RYOOCE', gloss: 'the high priest' },
          { form: 'οἱ σὺν αὐτῷ', sound: 'hoy soon ow-TO', gloss: 'those with him' },
        ],
      },
      {
        title: 'Filled with what',
        body: 'The passive verb is plural, matching the whole group. The genitive that follows states the content.',
        lines: [
          { form: 'ἐπλήσθησαν', sound: 'e-PLAY-sthay-san', gloss: 'were filled', href: '/lexicon/G4130' },
          { form: 'ζήλου', sound: 'DZAY-loo', gloss: 'with jealousy', href: '/lexicon/G2205' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is ἐπλήσθησαν active or passive?', answer: 'It is passive: the group is filled rather than filling something.' },
      { prompt: 'What does the genitive ζήλου add to the verb?', answer: 'It names the content they were filled with, namely jealousy.' },
    ],
  },
  {
    slug: 'acts-5-24',
    title: 'The captain and the chief priests were perplexed',
    aim: 'Read an imperfect verb and a potential optative in the same sentence.',
    practices: ['Find the main verb of the sentence and say its tense.', 'Explain what ἂν γένοιτο expresses.'],
    passage: { reference: 'Acts 5:24–32', href: '/word/read?book=Acts&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'Imperfect and potential optative', body: 'διηπόρουν is imperfect, describing the officials\' ongoing perplexity. In the indirect question τί ἂν γένοιτο τοῦτο, the optative γένοιτο with ἄν expresses what might happen. The main verb is διηπόρουν; the question depends on it.' },
    ],
    steps: [
      {
        title: 'The main verb',
        body: 'The subject is the priest, the captain, and the chief priests together, so the verb is plural.',
        lines: [
          { form: 'ὁ στρατηγὸς', sound: 'ho stra-tay-GOS', gloss: 'the captain' },
          { form: 'οἱ ἀρχιερεῖς', sound: 'hoy ar-khee-e-RICE', gloss: 'the chief priests' },
          { form: 'διηπόρουν', sound: 'dee-ay-PO-roon', gloss: 'were perplexed', href: '/lexicon/G1280' },
        ],
      },
      {
        title: 'What might this be',
        body: 'The particle ἄν with the optative marks possibility. The question is embedded after the main verb.',
        lines: [
          { form: 'τί', sound: 'TEE', gloss: 'what', href: '/lexicon/G5101' },
          { form: 'ἂν', sound: 'AN', gloss: 'maybe', href: '/lexicon/G302' },
          { form: 'γένοιτο', sound: 'GHE-noy-to', gloss: 'would be', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of verse 24?', answer: 'διηπόρουν, the imperfect \'were perplexed\'.' },
      { prompt: 'What does ἄν with the optative γένοιτο express?', answer: 'It expresses possibility, \'what might this be\'.' },
    ],
  },
  {
    slug: 'acts-5-33',
    title: 'They were desiring to execute them',
    aim: 'Recognize two imperfect verbs and an infinitive of purpose.',
    practices: ['Find the two imperfect verbs in verse 33.', 'Say what the infinitive ἀνελεῖν depends on.'],
    passage: { reference: 'Acts 5:33–42', href: '/word/read?book=Acts&chapter=5' },
    status: 'ready',
    notes: [
      { title: 'Imperfects with an infinitive', body: 'διεπρίοντο and ἐβούλοντο are both imperfect, describing the reaction as it went on. The infinitive ἀνελεῖν completes ἐβούλοντο and states what they wanted to do. The aorist participle ἀκούσαντες gives the circumstance that set off the reaction.' },
    ],
    steps: [
      {
        title: 'The reaction',
        body: 'The participle agrees with the subject, and the two imperfect verbs follow in sequence.',
        lines: [
          { form: 'ἀκούσαντες', sound: 'a-KOO-san-tes', gloss: 'having heard', href: '/lexicon/G191' },
          { form: 'διεπρίοντο', sound: 'dee-e-PREE-on-to', gloss: 'they felt cut up', href: '/lexicon/G1282' },
          { form: 'ἐβούλοντο', sound: 'e-BOO-lon-to', gloss: 'they were desiring', href: '/lexicon/G1014' },
        ],
      },
      {
        title: 'What they wanted',
        body: 'The infinitive is aorist and names the intended act.',
        lines: [
          { form: 'ἀνελεῖν', sound: 'a-ne-LIN', gloss: 'to execute', href: '/lexicon/G337' },
          { form: 'αὐτούς', sound: 'ow-TOOCE', gloss: 'them', href: '/lexicon/G846' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which two verbs in verse 33 are imperfect?', answer: 'διεπρίοντο and ἐβούλοντο.' },
      { prompt: 'What does the infinitive ἀνελεῖν depend on?', answer: 'It depends on ἐβούλοντο and states what they were desiring to do.' },
    ],
  },
]
