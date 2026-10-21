import type { CourseLesson } from './types'

export const greekLukeMore6Lessons: CourseLesson[] = [
  {
    slug: 'luke-more6-22-1',
    title: 'The plot against Jesus',
    aim: 'Recognize the aorist subjunctive in indirect questions and purpose clauses.',
    practices: ['Find the two indirect questions with πῶς and the subjunctive verb.', 'Note how the subjunctive follows πῶς to express an open possibility.'],
    passage: { reference: 'Luke 22:1–6', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Aorist subjunctive after πῶς', body: 'The aorist subjunctive is used after πῶς to express an indirect question about possibility. It is not a main verb; the main verb is outside the clause.' },
    ],
    steps: [
      {
        title: 'Indirect question with πῶς',
        body: 'In verse 2, τὸ πῶς ἀνέλωσιν αὐτόν means \'how they might execute him.\' The subjunctive ἀνέλωσιν depends on the main verb ἐζήτουν.',
        lines: [
          { form: 'ἐζήτουν', sound: 'e-DZAY-toon', gloss: 'they were seeking', href: '/lexicon/G2212' },
          { form: 'τὸ πῶς ἀνέλωσιν', sound: 'to pos a-NE-lo-sin', gloss: 'the how they might execute', note: 'πῶς introduces an indirect question; ἀνέλωσιν is aorist subjunctive.' },
        ],
      },
      {
        title: 'Purpose with πῶς',
        body: 'In verse 4, τὸ πῶς αὐτοῖς παραδῷ αὐτόν means \'how he might betray him to them.\' Again the subjunctive παραδῷ follows πῶς and depends on the main verb συνελάλησεν.',
        lines: [
          { form: 'συνελάλησεν', sound: 'soo-ne-LA-lay-sen', gloss: 'he spoke with', href: '/lexicon/G4814' },
          { form: 'τὸ πῶς αὐτοῖς παραδῷ', sound: 'to POS ow-TOICE pa-ra-DO', gloss: 'the how he might betray to them', note: 'παραδῷ is aorist subjunctive after πῶς.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is ἀνέλωσιν in verse 2?', answer: 'It is aorist subjunctive, used in an indirect question after πῶς.' },
      { prompt: 'What is the main verb in verse 4 that the clause with παραδῷ depends on?', answer: 'συνελάλησεν, \'he spoke with.\'' },
    ],
  },
  {
    slug: 'luke-more6-22-7',
    title: 'Preparing the Passover',
    aim: 'Recognize the genitive absolute and name the main verb of its sentence.',
    practices: ['Identify the genitive absolute in verse 10.', 'Name the main verb that follows it.'],
    passage: { reference: 'Luke 22:7–13', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute', body: 'A genitive absolute consists of a participle and a noun or pronoun in the genitive, grammatically independent of the main clause. It often gives the circumstances.' },
    ],
    steps: [
      {
        title: 'Genitive absolute in verse 10',
        body: 'εἰσελθόντων ὑμῶν εἰς τὴν πόλιν is a genitive absolute: \'when you have entered the city.\' The main verb is συναντήσει.',
        lines: [
          { form: 'εἰσελθόντων ὑμῶν', sound: 'ee-sel-THON-tohn', gloss: 'when you have entered', note: 'Genitive absolute: participle and pronoun in the genitive.' },
          { form: 'συναντήσει', sound: 'soo-nan-TAY-see', gloss: 'will meet', href: '/lexicon/G4876' },
        ],
      },
      {
        title: 'The main verb after the absolute',
        body: 'The genitive absolute stands outside the main clause, so the main verb is συναντήσει, will meet. The participle does not carry the main action of the sentence.',
        lines: [
          { form: 'συναντήσει', sound: 'soo-nan-TAY-see', gloss: 'will meet', href: '/lexicon/G4876' },
        ],
      },
    ],
    checks: [
      { prompt: 'What construction is εἰσελθόντων ὑμῶν in verse 10?', answer: 'It is a genitive absolute meaning \'when you have entered.\'' },
      { prompt: 'Which word is the main verb of the sentence that begins with εἰσελθόντων ὑμῶν?', answer: 'The main verb is συναντήσει, will meet.' },
    ],
  },
  {
    slug: 'luke-more6-22-14',
    title: 'The Passover meal begins',
    aim: 'Recognize the emphatic double negative οὐ μή with the aorist subjunctive.',
    practices: ['Find the two instances of οὐ μή with a subjunctive verb.', 'Note how the double negative strengthens the denial.'],
    passage: { reference: 'Luke 22:14–18', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Emphatic denial with οὐ μή', body: 'The combination οὐ μή followed by an aorist subjunctive expresses a strong denial, often translated \'certainly not\' or \'by no means.\'' },
    ],
    steps: [
      {
        title: 'οὐ μή with aorist subjunctive',
        body: 'In verse 16, οὐ μὴ φάγω means \'I shall certainly not eat.\' The subjunctive φάγω follows the double negative οὐ μή.',
        lines: [
          { form: 'οὐ μὴ φάγω', sound: 'oo may FA-go', gloss: 'I shall certainly not eat', note: 'οὐ μή with aorist subjunctive for emphatic denial.' },
          { form: 'ἕως ὅτου πληρωθῇ', sound: 'HE-os HO-too play-ro-THAY', gloss: 'until it may be fulfilled', note: 'πληρωθῇ is aorist passive subjunctive.' },
        ],
      },
      {
        title: 'Second instance',
        body: 'In verse 18, οὐ μὴ πίω means \'I shall certainly not drink.\' Again the double negative with the aorist subjunctive πίω.',
        lines: [
          { form: 'οὐ μὴ πίω', sound: 'oo may PEE-o', gloss: 'I shall certainly not drink', note: 'οὐ μή with aorist subjunctive.' },
          { form: 'ἕως οὗ ἡ βασιλεία τοῦ θεοῦ ἔλθῃ', sound: 'HE-os hoo hay ba-see-LEE-a too the-OO EL-thay', gloss: 'until the kingdom of God may come', note: 'ἔλθῃ is aorist subjunctive after ἕως οὗ.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does οὐ μή with an aorist subjunctive express?', answer: 'It expresses a strong denial, \'certainly not.\'' },
      { prompt: 'What is the verb in the clause ἕως οὗ ἡ βασιλεία τοῦ θεοῦ ἔλθῃ?', answer: 'ἔλθῃ, aorist subjunctive meaning \'may come.\'' },
    ],
  },
  {
    slug: 'luke-more6-22-19',
    title: 'The bread and the cup',
    aim: 'Recognize the present passive participle and its attributive use.',
    practices: ['Identify the two present passive participles in verses 19 and 20.', 'Note how they describe the body and the blood.'],
    passage: { reference: 'Luke 22:19–20', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Present passive participle', body: 'The present passive participle describes an ongoing action received by the subject. It can be used attributively, as an adjective, or substantivally.' },
    ],
    steps: [
      {
        title: 'τὸ διδόμενον',
        body: 'In verse 19, τὸ σῶμά μου τὸ ὑπὲρ ὑμῶν διδόμενον means \'my body which is given for you.\' The participle διδόμενον is present passive, modifying τὸ σῶμα.',
        lines: [
          { form: 'τὸ σῶμά μου τὸ ὑπὲρ ὑμῶν διδόμενον', sound: 'to SO-ma moo to hoo-PER hoo-MON dee-DO-me-non', gloss: 'my body which is given for you', note: 'διδόμενον is present passive participle.' },
          { form: 'τοῦτο ποιεῖτε', sound: 'poy-EE-teh', gloss: 'do this' },
        ],
      },
      {
        title: 'τὸ ἐκχυννόμενον',
        body: 'In verse 20, τὸ ὑπὲρ ὑμῶν ἐκχυννόμενον means \'which is poured out for you.\' The participle ἐκχυννόμενον is present passive, modifying τὸ αἷμα.',
        lines: [
          { form: 'τὸ ὑπὲρ ὑμῶν ἐκχυννόμενον', sound: 'to hoo-PER hoo-MON ek-khoo-NNO-me-non', gloss: 'which is poured out for you', note: 'ἐκχυννόμενον is present passive participle.' },
          { form: 'ἡ καινὴ διαθήκη', sound: 'hay kahee-NAY dee-a-THAY-kay', gloss: 'the new covenant' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is διδόμενον in verse 19?', answer: 'It is a present passive participle meaning \'being given.\'' },
      { prompt: 'What does the participle ἐκχυννόμενον modify in verse 20?', answer: 'It modifies τὸ αἷμα, \'the blood,\' meaning \'which is poured out.\'' },
    ],
  },
  {
    slug: 'luke-more6-22-21',
    title: 'The betrayer\'s hand at the table',
    aim: 'Read the table scene and see how a present participle names the one who betrays.',
    practices: ['Find the participle that describes the betrayer.', 'Say what the hand is on.'],
    passage: { reference: 'Luke 22:21–23', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'A participle as a name', body: 'In τοῦ παραδιδόντος the article with a present participle points to a person: \'the one betraying.\' The participle carries the action, and the article makes it a name for someone. Machen treats this article-plus-participle pattern as a common way to describe a person by what they do.' },
    ],
    steps: [
      {
        title: 'The hand on the table',
        body: 'The phrase names a hand and a table, and the participle tells whose hand it is.',
        lines: [
          { form: 'ἡ χεὶρ τοῦ παραδιδόντος με', sound: 'hay khir too pa-ra-dee-DON-tos me', gloss: 'the hand of the one betraying Me', note: 'The article τοῦ with the participle makes it a person.' },
          { form: 'ἐπὶ τῆς τραπέζης', sound: 'e-PEE tays tra-PEDZ-ace', gloss: 'on the table' },
        ],
      },
      {
        title: 'The betrayer named again',
        body: 'The same verb returns, now as a passive form with a prepositional phrase.',
        lines: [
          { form: 'δι᾽ οὗ παραδίδοται', sound: 'dee hoo pa-ra-DEE-do-tahee', gloss: 'through whom He is betrayed', note: 'Here the verb is passive; the one acting is named with διά and the relative pronoun.' },
        ],
      },
    ],
    checks: [
      { prompt: 'In τοῦ παραδιδόντος, what does the article do?', answer: 'It turns the participle into a name for the person doing the action.' },
      { prompt: 'Who is the subject of παραδίδοται?', answer: 'The Son of Man, who is being betrayed.' },
    ],
  },
  {
    slug: 'luke-more6-22-24',
    title: 'A dispute about greatness',
    aim: 'See how a present participle with the article describes a role, and how a command is given in the third person.',
    practices: ['Find the two participles that describe people by what they do.', 'Note the third-person command γινέσθω.'],
    passage: { reference: 'Luke 22:24–27', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Participles that describe people', body: 'Forms like οἱ ἐξουσιάζοντες and ὁ διακονῶν use the article with a participle to describe a person by their activity: \'those exercising authority,\' \'the one serving.\' The participle is not the main verb; the main verbs here are κυριεύουσιν, καλοῦνται, and εἰμι.' },
    ],
    steps: [
      {
        title: 'Kings and benefactors',
        body: 'Two participles describe what rulers do and what they are called.',
        lines: [
          { form: 'οἱ ἐξουσιάζοντες αὐτῶν', sound: 'hoy ex-oo-see-ADZ-on-tes ow-TON', gloss: 'those exercising authority over them' },
          { form: 'εὐεργέται καλοῦνται', sound: 'yoo-er-GHE-tahee ka-LOON-tahee', gloss: 'are called benefactors', note: 'καλοῦνται is the main verb of this clause.' },
        ],
      },
      {
        title: 'A command in the third person',
        body: 'The command is not addressed to \'you\' but says what the greater one should become.',
        lines: [
          { form: 'ὁ μείζων ἐν ὑμῖν γινέσθω ὡς ὁ νεώτερος', sound: 'ho MEE-dzon en hoo-MIN ghee-NES-tho hos ho ne-O-te-ros', gloss: 'the greater among you should become as the younger', note: 'γινέσθω is a third-person command.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the article do in ὁ διακονῶν?', answer: 'It makes the participle a name for the one who serves.' },
      { prompt: 'Who is the command γινέσθω addressed to in sense?', answer: 'The greater one among them, in the third person.' },
    ],
  },
  {
    slug: 'luke-more6-22-28',
    title: 'Remaining with him in trials',
    aim: 'Notice a perfect participle and a purpose clause with ἵνα.',
    practices: ['Find the perfect participle that describes the disciples.', 'Read the ἵνα clause and say what it states.'],
    passage: { reference: 'Luke 22:28–30', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'A perfect participle', body: 'διαμεμενηκότες is a perfect participle: it describes a state that results from past action, \'having remained.\' With ἐστε it tells what the disciples are. Robertson notes that the perfect often stresses a continuing result.' },
    ],
    steps: [
      {
        title: 'Those who remained',
        body: 'The participle describes the disciples, and the main verb ἐστε says what they are.',
        lines: [
          { form: 'ὑμεῖς δέ ἐστε οἱ διαμεμενηκότες μετ᾽ ἐμοῦ', sound: 'hoo-MICE de ES-te hoy dee-a-me-me-nay-KO-tes met e-MOO', gloss: 'You yourselves are those having remained with Me', note: 'ἐστε is the main verb; the participle describes them.' },
          { form: 'ἐν τοῖς πειρασμοῖς μου', sound: 'en toice pee-ras-MOICE moo', gloss: 'in My trials' },
        ],
      },
      {
        title: 'A purpose clause',
        body: 'The ἵνα clause states the purpose of the appointment.',
        lines: [
          { form: 'ἵνα ἔσθητε καὶ πίνητε ἐπὶ τῆς τραπέζης μου', sound: 'HEE-na ES-thay-te kahee PEE-nay-te e-PEE tays tra-PEDZ-ace moo', gloss: 'so that you may eat and may drink at My table', note: 'The verbs inside ἵνα are subjunctive and are not the main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of participle is διαμεμενηκότες?', answer: 'A perfect participle, describing a state that results from having remained.' },
      { prompt: 'What does the ἵνα clause express here?', answer: 'The purpose of the appointment: so that they may eat and drink at His table.' },
    ],
  },
  {
    slug: 'luke-more6-22-31',
    title: 'Sifting and strengthening',
    aim: 'See a purpose ἵνα with a negative and an aorist command.',
    practices: ['Find the ἵνα clause and say what it asks.', 'Note the aorist imperative στήρισον.'],
    passage: { reference: 'Luke 22:31–34', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'ἵνα with a negative', body: 'After ἐδεήθην the ἵνα clause states what was asked: ἵνα μὴ ἐκλίπῃ ἡ πίστις σου, \'that your faith may not fail.\' The verb ἐκλίπῃ is subjunctive and sits inside the clause; ἐδεήθην is the main verb. Burton treats ἵνα after verbs of asking as stating the content of the request.' },
    ],
    steps: [
      {
        title: 'The request',
        body: 'The main verb is ἐδεήθην; the ἵνα clause tells what was asked.',
        lines: [
          { form: 'ἐγὼ δὲ ἐδεήθην περὶ σοῦ', sound: 'e-GO de e-de-AY-thayn pe-REE soo', gloss: 'but I Myself begged for you', note: 'ἐδεήθην is the main verb.' },
          { form: 'ἵνα μὴ ἐκλίπῃ ἡ πίστις σου', sound: 'HEE-na may ek-LEE-pay hay PIS-tis soo', gloss: 'that your faith may not fail' },
        ],
      },
      {
        title: 'A command to strengthen',
        body: 'The aorist imperative tells Simon what to do once he has turned back.',
        lines: [
          { form: 'στήρισον τοὺς ἀδελφούς σου', sound: 'STAY-ree-son tooce a-del-FOOCE soo', gloss: 'strengthen your brothers', note: 'στήρισον is an aorist imperative.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the sentence with ἵνα μὴ ἐκλίπῃ?', answer: 'ἐδεήθην, \'I begged.\'' },
      { prompt: 'What does the ἵνα clause state after ἐδεήθην?', answer: 'The content of the request: that Simon\'s faith may not fail.' },
    ],
  },
  {
    slug: 'luke-more6-22-35',
    title: 'A question about lacking nothing',
    aim: 'Read the question and answer in Luke 22:35 and notice the aorist verb forms.',
    practices: ['Say the question aloud with the stress on the right syllable.', 'Match each aorist form with its gloss.'],
    passage: { reference: 'Luke 22:35–38', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Aorist verbs here', body: 'The forms ἀπέστειλα, ὑστερήσατε, and εἶπαν are aorist. They report a past act as a whole. The question asks about a past mission, and the answer οὐθενός replies to it.' },
    ],
    steps: [
      {
        title: 'The question',
        body: 'Read the question as one unit. The verb ὑστερήσατε comes near the end.',
        lines: [
          { form: 'ἀπέστειλα', sound: 'a-PES-tee-la', gloss: 'I sent', href: '/lexicon/G649' },
          { form: 'ὑστερήσατε', sound: 'hoo-ste-RAY-sa-te', gloss: 'did you lack?', href: '/lexicon/G5302' },
        ],
      },
      {
        title: 'The answer',
        body: 'The disciples answer with a single negated word.',
        lines: [
          { form: 'οὐθενός', sound: 'oo-the-NOS', gloss: 'No thing', href: '/lexicon/G3762' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense are ἀπέστειλα and ὑστερήσατε?', answer: 'They are aorist, reporting the past act as a whole.' },
      { prompt: 'How do the disciples answer the question?', answer: 'With the single word οὐθενός, meaning no thing.' },
    ],
  },
  {
    slug: 'luke-more6-22-39',
    title: 'Prayer on the mount',
    aim: 'See how a participle sets the scene before the main verb in Luke 22:39–42.',
    practices: ['Read the sentence and find the main verb after the participle.', 'Say the imperative forms aloud.'],
    passage: { reference: 'Luke 22:39–42', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Participle before the main verb', body: 'In ἐξελθὼν ἐπορεύθη the participle ἐξελθών comes first and the main verb ἐπορεύθη follows. The participle describes the going out that precedes the main action. Machen treats such forms as adverbial participles.' },
    ],
    steps: [
      {
        title: 'Setting and action',
        body: 'The participle names the action that comes first; the main verb names the main action.',
        lines: [
          { form: 'ἐξελθὼν', sound: 'ex-el-THON', gloss: 'having gone forth', href: '/lexicon/G1831' },
          { form: 'ἐπορεύθη', sound: 'e-po-RYOO-thay', gloss: 'He went', href: '/lexicon/G4198' },
        ],
      },
      {
        title: 'Commands in prayer',
        body: 'The prayer uses imperative forms addressed to the Father.',
        lines: [
          { form: 'παρένεγκε', sound: 'pa-RE-neng-ke', gloss: 'do take away', href: '/lexicon/G3911' },
          { form: 'γινέσθω', sound: 'ghee-NES-tho', gloss: 'should be done', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the main verb in ἐξελθὼν ἐπορεύθη?', answer: 'ἐπορεύθη is the main verb; ἐξελθών is a participle.' },
      { prompt: 'What mood are παρένεγκε and γινέσθω?', answer: 'Both are imperative, giving a request.' },
    ],
  },
  {
    slug: 'luke-more6-22-43',
    title: 'Agony and sweat',
    aim: 'Notice how a present participle describes ongoing action in Luke 22:43–46.',
    practices: ['Find each participle and say what it describes.', 'Read the purpose clause aloud.'],
    passage: { reference: 'Luke 22:43–46', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Present participles', body: 'The forms ἐνισχύων, καταβαίνοντες, and κοιμωμένους are present participles. They describe action going on at the time of the main verb, such as the angel strengthening him while he prayed.' },
    ],
    steps: [
      {
        title: 'Ongoing action',
        body: 'Each participle adds a scene that continues alongside the main verb.',
        lines: [
          { form: 'ἐνισχύων', sound: 'e-nis-KHOO-on', gloss: 'strengthening', href: '/lexicon/G1765' },
          { form: 'κοιμωμένους', sound: 'koy-mo-ME-nooce', gloss: 'sleeping', href: '/lexicon/G2837' },
        ],
      },
      {
        title: 'Purpose with ἵνα',
        body: 'Here ἵνα introduces the aim of the command to pray.',
        lines: [
          { form: 'προσεύχεσθε', sound: 'pro-SYOO-khe-sthe', gloss: 'do pray', href: '/lexicon/G4336' },
          { form: 'ἵνα', sound: 'HEE-na', gloss: 'that', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of action do the present participles describe?', answer: 'Action going on at the same time as the main verb.' },
      { prompt: 'What does ἵνα introduce in verse 46?', answer: 'It introduces the aim of the command to pray.' },
    ],
  },
  {
    slug: 'luke-more6-22-47',
    title: 'A kiss and a sword',
    aim: 'Read the aorist narrative verbs in Luke 22:47–53 and follow the sequence of events.',
    practices: ['List the aorist verbs in order.', 'Say the question in verse 48 aloud.'],
    passage: { reference: 'Luke 22:47–53', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Aorist in narrative', body: 'Forms such as ἤγγισεν, ἐπάταξεν, ἀφεῖλεν, and ἰάσατο are aorist. In this scene they move the account forward one act at a time.' },
    ],
    steps: [
      {
        title: 'The acts in order',
        body: 'Each aorist verb reports a single completed act.',
        lines: [
          { form: 'ἤγγισεν', sound: 'AYNG-ghee-sen', gloss: 'he drew near', href: '/lexicon/G1448' },
          { form: 'ἐπάταξεν', sound: 'e-PA-ta-xen', gloss: 'struck', href: '/lexicon/G3960' },
          { form: 'ἰάσατο', sound: 'ee-A-sa-to', gloss: 'He healed', href: '/lexicon/G2390' },
        ],
      },
      {
        title: 'The question',
        body: 'The present verb παραδίδως asks about what Judas is doing.',
        lines: [
          { form: 'φιλήματι', sound: 'fee-LAY-ma-tee', gloss: 'with a kiss', href: '/lexicon/G5370' },
          { form: 'παραδίδως', sound: 'pa-ra-DEE-doce', gloss: 'are you betraying?', href: '/lexicon/G3860' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense are ἤγγισεν and ἐπάταξεν?', answer: 'They are aorist, each reporting a completed act.' },
      { prompt: 'What does the question in verse 48 ask?', answer: 'It asks whether Judas is betraying the Son of Man with a kiss.' },
    ],
  },
  {
    slug: 'luke-more6-22-54',
    title: 'Peter follows from a distance',
    aim: 'Read Luke\'s account of Peter in the courtyard and notice how a present participle describes what someone was doing.',
    practices: ['Identify the main verb in Luke 22:54 and say what the participle Συλλαβόντες adds.', 'Explain why ἠκολούθει is imperfect rather than aorist.'],
    passage: { reference: 'Luke 22:54–62', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'Participles that describe accompanying action', body: 'A present or aorist participle can describe action that goes along with the main verb. In verse 54 Συλλαβόντες means having seized, and the main verb is ἤγαγον, they led away. The participle tells how the leading happened. Machen treats such participles as adverbial, giving the circumstance of the main verb.' },
    ],
    steps: [
      {
        title: 'The main verb and its participle',
        body: 'Find the finite verb, then read the participle as the circumstance around it.',
        lines: [
          { form: 'Συλλαβόντες', sound: 'sool-la-BON-tes', gloss: 'having seized', note: 'aorist participle, nominative plural', href: '/lexicon/G4815' },
          { form: 'ἤγαγον', sound: 'AY-ga-gon', gloss: 'they led away', note: 'aorist main verb', href: '/lexicon/G71' },
          { form: 'ἠκολούθει', sound: 'ay-ko-LOO-thay-ee', gloss: 'was following', note: 'imperfect, ongoing action', href: '/lexicon/G190' },
        ],
      },
      {
        title: 'A phrase in the courtyard',
        body: 'The phrase shows where Peter sat and how far off he stayed.',
        lines: [
          { form: 'ἐν μέσῳ τῆς αὐλῆς', sound: 'en ME-so tays ow-LACE', gloss: 'in the midst of the courtyard' },
          { form: 'μακρόθεν', sound: 'ma-KRO-then', gloss: 'from a distance', href: '/lexicon/G3113' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 54, which word is the main verb, and what does Συλλαβόντες add?', answer: 'ἤγαγον is the main verb, and Συλλαβόντες tells that they had seized him first.' },
      { prompt: 'What does the imperfect ἠκολούθει suggest about Peter\'s following?', answer: 'It presents his following as ongoing, a continuing action rather than a single act.' },
    ],
  },
  {
    slug: 'luke-more6-22-63',
    title: 'Mocking and the question before the council',
    aim: 'Read the mocking and the council scene, and learn how a conditional clause with ἐάν states a possible case.',
    practices: ['Find the two ἐάν clauses in verses 67 and 68 and give the verb in each.', 'Say what οὐ μή adds to the verb that follows it.'],
    passage: { reference: 'Luke 22:63–71', href: '/word/read?book=Luke&chapter=22' },
    status: 'ready',
    notes: [
      { title: 'ἐάν with the subjunctive', body: 'The particle ἐάν introduces a condition that is presented as possible or open. Its verb stands in the subjunctive. In verse 67 ἐὰν ὑμῖν εἴπω means if I tell you, and the following οὐ μὴ πιστεύσητε states the firm result. Robertson describes ἐάν as the conditional particle used with the subjunctive.' },
    ],
    steps: [
      {
        title: 'The open condition',
        body: 'Read ἐάν, then the subjunctive verb, then the consequence.',
        lines: [
          { form: 'ἐὰν ὑμῖν εἴπω', sound: 'e-AN hoo-MIN EE-po', gloss: 'if I tell you', note: 'ἐάν with aorist subjunctive' },
          { form: 'οὐ μὴ πιστεύσητε', sound: 'oo may pis-TYOO-say-te', gloss: 'you will certainly not believe', note: 'οὐ μή with subjunctive' },
          { form: 'ἐὰν δὲ καὶ ἐρωτήσω', sound: 'e-AN de kahee e-ro-TAY-so', gloss: 'but if I also ask' },
        ],
      },
      {
        title: 'The mocking',
        body: 'Participles pile up to describe what the men were doing.',
        lines: [
          { form: 'ἐνέπαιζον', sound: 'e-NEP-ahee-dzon', gloss: 'they were mocking', note: 'imperfect, repeated action', href: '/lexicon/G1702' },
          { form: 'δέροντες', sound: 'DE-ron-tes', gloss: 'beating', href: '/lexicon/G1194' },
          { form: 'περικαλύψαντες', sound: 'pe-ree-ka-LOOPS-an-tes', gloss: 'having blindfolded', href: '/lexicon/G4028' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood follows ἐάν in verse 67, and what does the clause mean?', answer: 'The subjunctive follows, and the clause means if I tell you.' },
      { prompt: 'What force does οὐ μή give to πιστεύσητε?', answer: 'It makes the denial emphatic, you will certainly not believe.' },
    ],
  },
  {
    slug: 'luke-more6-23-1',
    title: 'Accusations before Pilate',
    aim: 'Read the charges brought before Pilate and learn how a participle in the accusative describes what the accused was doing.',
    practices: ['Find the participle that depends on εὕραμεν and say what it describes.', 'Name the infinitive after κωλύοντα and its meaning.'],
    passage: { reference: 'Luke 23:1–5', href: '/word/read?book=Luke&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'Participles after a verb of finding', body: 'After a verb like εὕραμεν, we found, a participle in the same case as the object describes the object\'s activity. In verse 2 τοῦτον εὕραμεν διαστρέφοντα means we found this man misleading. The participle agrees with τοῦτον in the accusative singular. Smyth notes that verbs of perceiving and finding take a supplementary participle.' },
    ],
    steps: [
      {
        title: 'Finding someone doing something',
        body: 'The object and the participle agree in case and number.',
        lines: [
          { form: 'τοῦτον εὕραμεν διαστρέφοντα', sound: 'TOO-ton HYOO-ra-men dee-a-STRE-fon-ta', gloss: 'we found this man misleading', note: 'participle agrees with τοῦτον' },
          { form: 'κωλύοντα φόρους Καίσαρι διδόναι', sound: 'ko-LOO-on-ta FO-rooce KAHEE-sa-ree dee-DO-nahee', gloss: 'forbidding tribute to be given to Caesar', note: 'infinitive after κωλύοντα' },
        ],
      },
      {
        title: 'Pilate\'s question',
        body: 'The question and the answer use the same verb.',
        lines: [
          { form: 'σὺ εἶ ὁ βασιλεὺς τῶν Ἰουδαίων', sound: 'soo ee ho ba-see-LYOOCE ton ee-oo-DAHEE-on', gloss: 'are you the king of the Jews' },
          { form: 'σὺ λέγεις', sound: 'soo LE-ghice', gloss: 'you say so' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 2, what does the participle διαστρέφοντα describe?', answer: 'It describes τοῦτον, the man they claim to have found misleading the nation.' },
      { prompt: 'What does Pilate say he finds in the man?', answer: 'He says he finds no guilt in this man.' },
    ],
  },
  {
    slug: 'luke-more6-23-6',
    title: 'Sent to Herod',
    aim: 'Read how Pilate sends Jesus to Herod and learn how a genitive absolute sets the time or circumstance of a sentence.',
    practices: ['Find the participle ὄντα and say what it agrees with.', 'Explain what the infinitive ἰδεῖν depends on in verse 8.'],
    passage: { reference: 'Luke 23:6–12', href: '/word/read?book=Luke&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'Participles that agree with a noun', body: 'A participle may simply describe a noun in its clause, agreeing in case, number, and gender. In verse 7 ὄντα agrees with Ἡρῴδην, describing Herod as being in Jerusalem. In verse 8 θέλων agrees with the subject Herod and states his wish. Burton treats such participles as attributive or circumstantial according to their use.' },
    ],
    steps: [
      {
        title: 'Describing Herod',
        body: 'Match the participle to the noun it describes.',
        lines: [
          { form: 'ὄντα καὶ αὐτὸν ἐν Ἱεροσολύμοις', sound: 'ON-ta kahee ow-TON en hee-e-ro-so-LOO-moice', gloss: 'he himself also being in Jerusalem', note: 'agrees with Ἡρῴδην' },
          { form: 'θέλων ἰδεῖν αὐτὸν', sound: 'THE-lon ee-DIN ow-TON', gloss: 'wishing to see him', note: 'infinitive after θέλων' },
        ],
      },
      {
        title: 'Herod\'s hope',
        body: 'The imperfect verbs show what Herod kept doing.',
        lines: [
          { form: 'ἤλπιζέν τι σημεῖον ἰδεῖν', sound: 'AYL-pee-dzen tee say-MEE-on ee-DIN', gloss: 'he was hoping to see some sign' },
          { form: 'ἐπηρώτα', sound: 'e-pay-RO-ta', gloss: 'he was questioning', note: 'imperfect', href: '/lexicon/G1905' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 7, what noun does ὄντα describe?', answer: 'It describes Herod, saying he also was in Jerusalem.' },
      { prompt: 'What was Herod hoping to see?', answer: 'He was hoping to see some sign done by Jesus.' },
    ],
  },
  {
    slug: 'luke-more6-23-13',
    title: 'A participle that sets the scene',
    aim: 'Read a circumstantial aorist participle and find the main verb it depends on.',
    practices: ['Say the participle aloud, then say the finite verb it hangs on.', 'Point out who is gathered and who speaks.'],
    passage: { reference: 'Luke 23:13–17', href: '/word/read?book=Luke&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'The participle before the main verb', body: 'In συγκαλεσάμενος τοὺς ἀρχιερεῖς the participle is aorist and agrees with Πιλᾶτος. It names an action done before the main verb εἶπεν. English often turns such a participle into a separate clause: Pilate called them together and said. Machen treats this kind of participle as adverbial, tied to the main verb.' },
    ],
    steps: [
      {
        title: 'Hear the opening participle',
        body: 'The middle form συγκαλεσάμενος means having called together. Its subject is Πιλᾶτος, and the objects are the chief priests, the rulers, and the people.',
        lines: [
          { form: 'συγκαλεσάμενος', sound: 'soong-ka-le-SAM-e-nos', gloss: 'having called together', note: 'aorist participle, nominative singular masculine', href: '/lexicon/G4779' },
          { form: 'τοὺς ἀρχιερεῖς', sound: 'toos ar-khee-REES', gloss: 'the chief priests' },
          { form: 'τὸν λαὸν', sound: 'ton la-ON', gloss: 'the people' },
        ],
      },
      {
        title: 'Find the main verb',
        body: 'The sentence\'s main verb is εἶπεν, he said. The participle does not carry the main statement; it tells what Pilate did first.',
        lines: [
          { form: 'εἶπεν', sound: 'EE-pen', gloss: 'he said', note: 'aorist indicative, third singular', href: '/lexicon/G2036' },
          { form: 'πρὸς αὐτούς', sound: 'pros ow-TOOCE', gloss: 'to them' },
          { form: 'ἀποστρέφοντα', sound: 'a-po-STRE-fon-ta', gloss: 'misleading', note: 'present participle agreeing with ἄνθρωπον', href: '/lexicon/G654' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the sentence that begins with συγκαλεσάμενος?', answer: 'The main verb is εἶπεν, he said.' },
      { prompt: 'Whom does συγκαλεσάμενος describe as acting?', answer: 'It describes Pilate, the nominative subject of the sentence.' },
    ],
  },
  {
    slug: 'luke-more6-23-18',
    title: 'Imperatives in a crowd\'s shout',
    aim: 'Recognise present imperatives in direct speech and read them as commands.',
    practices: ['Read the two imperatives aloud and give each a one-word gloss.', 'Note which forms are present and which are aorist.'],
    passage: { reference: 'Luke 23:18–25', href: '/word/read?book=Luke&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'Commands in the present tense', body: 'The crowd shouts αἶρε and ἀπόλυσον. Both are imperatives, second person singular, telling Pilate what to do. αἶρε is present, ἀπόλυσον is aorist. A present imperative often asks for an action viewed as ongoing or general; an aorist imperative views the action as a single deed. Smyth describes this contrast in aspect, not in time.' },
    ],
    steps: [
      {
        title: 'Two commands side by side',
        body: 'The shout pairs a present imperative with an aorist imperative. Both address one person, Pilate.',
        lines: [
          { form: 'αἶρε', sound: 'AHEE-re', gloss: 'do remove', note: 'present imperative, second singular', href: '/lexicon/G142' },
          { form: 'ἀπόλυσον', sound: 'a-PO-loo-son', gloss: 'do release', note: 'aorist imperative, second singular', href: '/lexicon/G630' },
          { form: 'ἡμῖν', sound: 'hay-MIN', gloss: 'to us', href: '/lexicon/G3165' },
        ],
      },
      {
        title: 'The repeated cry',
        body: 'In the next verse the crowd repeats one imperative twice for emphasis. The form σταύρου is present, second singular.',
        lines: [
          { form: 'ἐπεφώνουν', sound: 'e-pe-FO-noon', gloss: 'they were crying out', note: 'imperfect, third plural', href: '/lexicon/G2019' },
          { form: 'σταύρου', sound: 'STOW-roo', gloss: 'do crucify', note: 'present imperative, second singular', href: '/lexicon/G4717' },
          { form: 'αὐτόν', sound: 'ow-TON', gloss: 'Him', href: '/lexicon/G846' },
        ],
      },
    ],
    checks: [
      { prompt: 'What person and number are αἶρε and ἀπόλυσον?', answer: 'Both are second person singular imperatives.' },
      { prompt: 'Which of the two imperatives is aorist?', answer: 'ἀπόλυσον is aorist; αἶρε is present.' },
    ],
  },
  {
    slug: 'luke-more6-23-26',
    title: 'A relative clause about Simon',
    aim: 'See how a relative pronoun links a description to a person in the narrative.',
    practices: ['Trace what the relative pronoun τοῦ refers back to.', 'Say the clause in plain English.'],
    passage: { reference: 'Luke 23:26–31', href: '/word/read?book=Luke&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'The relative pronoun and its antecedent', body: 'In Σίμωνά τινα Κυρηναῖον τοῦ ἐρχόμενου ἀπ᾽ ἀγροῦ the genitive τοῦ is a relative form tying the description to Simon. The participle ἐρχόμενον agrees with the man being described. English smooths this as Simon, who was coming from the country. Burton notes that the relative agrees with its antecedent in gender and number but takes the case its own clause requires.' },
    ],
    steps: [
      {
        title: 'Who is coming from the country',
        body: 'The phrase identifies Simon by origin and by what he was doing. The participle ἐρχόμενον is present and describes him as he arrives.',
        lines: [
          { form: 'Σίμωνά τινα Κυρηναῖον', sound: 'SEE-mo-na TEE-na koo-ray-NAHEE-on', gloss: 'a certain Simon, a Cyrenian' },
          { form: 'ἀπ᾽ ἀγροῦ', sound: 'ap a-GROO', gloss: 'from the country' },
        ],
      },
      {
        title: 'What was laid on him',
        body: 'The main verbs are ἀπήγαγον and ἐπέθηκαν. The infinitive φέρειν tells what the cross was for.',
        lines: [
          { form: 'ἐπέθηκαν', sound: 'e-PE-thay-kan', gloss: 'they put upon', note: 'aorist, third plural', href: '/lexicon/G2007' },
          { form: 'τὸν σταυρὸν', sound: 'ton stow-RON', gloss: 'the cross' },
          { form: 'φέρειν', sound: 'FE-rin', gloss: 'to carry', note: 'present infinitive', href: '/lexicon/G5342' },
        ],
      },
    ],
    checks: [
      { prompt: 'To whom does the relative τοῦ point in this sentence?', answer: 'It points back to Simon, the Cyrenian.' },
      { prompt: 'What does the infinitive φέρειν express here?', answer: 'It tells the purpose of putting the cross on him, namely to carry it.' },
    ],
  },
  {
    slug: 'luke-more6-23-32',
    title: 'Passive forms in the crucifixion scene',
    aim: 'Read a passive verb and a passive infinitive and name who is not the actor.',
    practices: ['Say the passive forms and give an active paraphrase.', 'Note the difference between the indicative and the infinitive.'],
    passage: { reference: 'Luke 23:32–34', href: '/word/read?book=Luke&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'Passive voice without a stated agent', body: 'Ἤγοντο and ἀναιρεθῆναι are passive. The first is imperfect indicative, they were being led away; the second is an aorist passive infinitive, to be executed. No agent is named. Robertson observes that the passive may be used when the doer is left unexpressed or is obvious from the scene.' },
    ],
    steps: [
      {
        title: 'Being led away',
        body: 'The imperfect Ἤγοντο presents the leading as in progress. The subject is the other criminals, named by ἕτεροι κακοῦργοι δύο.',
        lines: [
          { form: 'Ἤγοντο', sound: 'AY-gon-to', gloss: 'they were being led away', note: 'imperfect passive, third plural', href: '/lexicon/G71' },
          { form: 'ἕτεροι κακοῦργοι δύο', sound: 'HE-te-roy ka-KOO-rgoy DOO-o', gloss: 'two other criminals' },
          { form: 'σὺν αὐτῷ', sound: 'soon ow-TO', gloss: 'with Him' },
        ],
      },
      {
        title: 'The purpose infinitive',
        body: 'The passive infinitive ἀναιρεθῆναι states the purpose of the leading away. It is aorist, viewing the execution as one event.',
        lines: [
          { form: 'ἀναιρεθῆναι', sound: 'a-nahee-re-THAY-nahee', gloss: 'to be executed', note: 'aorist passive infinitive', href: '/lexicon/G337' },
          { form: 'ἐσταύρωσαν', sound: 'e-STOW-ro-san', gloss: 'they crucified', note: 'aorist active, third plural', href: '/lexicon/G4717' },
          { form: 'τὸν καλούμενον', sound: 'ton ka-LOO-me-non', gloss: 'which is being called', note: 'present passive participle' },
        ],
      },
    ],
    checks: [
      { prompt: 'What voice and tense is Ἤγοντο?', answer: 'It is imperfect passive, meaning they were being led away.' },
      { prompt: 'What kind of form is ἀναιρεθῆναι?', answer: 'It is an aorist passive infinitive, to be executed.' },
    ],
  },
  {
    slug: 'luke-more6-23-35',
    title: 'Imperatives in the mockery',
    aim: 'Read third-person imperatives and the phrases that surround them.',
    practices: ['Find the imperative in verse 35 and say who is told to act.', 'Say what condition the rulers attach with εἰ.'],
    passage: { reference: 'Luke 23:35–38', href: '/word/read?book=Luke&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'Third-person imperative', body: 'Greek can command a third person: σωσάτω means \'let him save\' or \'he should save\'. The ending marks a command about someone else, not a command to the speaker or hearer.' },
    ],
    steps: [
      {
        title: 'The command about him',
        body: 'The rulers speak of him in the third person, so the verb carries a third-person imperative ending.',
        lines: [
          { form: 'σωσάτω', sound: 'so-SA-to', gloss: 'he should save', note: 'third-person imperative', href: '/lexicon/G4982' },
          { form: 'ἑαυτόν', sound: 'he-ow-TON', gloss: 'Himself', href: '/lexicon/G1438' },
        ],
      },
      {
        title: 'The condition',
        body: 'εἰ introduces the condition they set before the command.',
        lines: [
          { form: 'εἰ', sound: 'EE', gloss: 'if', href: '/lexicon/G1487' },
          { form: 'οὗτός', sound: 'HOO-tos', gloss: 'this', href: '/lexicon/G3778' },
          { form: 'ἐστιν', sound: 'ES-tin', gloss: 'is', href: '/lexicon/G1510' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ending of σωσάτω tell you?', answer: 'It is a third-person imperative, so it commands action about someone else, \'he should save\'.' },
      { prompt: 'What word introduces the rulers\' condition?', answer: 'εἰ, meaning \'if\'.' },
    ],
  },
  {
    slug: 'luke-more6-23-39',
    title: 'A command with a reflexive pronoun',
    aim: 'See how a second-person imperative pairs with σεαυτόν.',
    practices: ['Find the imperative in verse 39 and its object.', 'Note the difference between σεαυτόν and ἑαυτόν.'],
    passage: { reference: 'Luke 23:39–43', href: '/word/read?book=Luke&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'Reflexive pronouns', body: 'σεαυτόν points back to the person addressed, \'yourself\'. ἑαυτόν points back to the subject in the third person, \'himself\'. The first letter shows the person.' },
    ],
    steps: [
      {
        title: 'The criminal\'s demand',
        body: 'The speaker tells Jesus to act on himself, so the reflexive is second person.',
        lines: [
          { form: 'σῶσον', sound: 'SO-son', gloss: 'do save', note: 'second-person imperative', href: '/lexicon/G4982' },
          { form: 'σεαυτὸν', sound: 'se-ow-TON', gloss: 'Yourself', href: '/lexicon/G4771' },
        ],
      },
      {
        title: 'The same verb, other person',
        body: 'In the previous scene the rulers used the third person. Here the verb addresses Jesus directly.',
        lines: [
          { form: 'ἡμᾶς', sound: 'hay-MAS', gloss: 'us', href: '/lexicon/G3165' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is σεαυτόν second person here?', answer: 'Because the command is addressed to Jesus, so \'yourself\' refers to the one spoken to.' },
      { prompt: 'Which verb in verse 39 is the imperative?', answer: 'σῶσον, \'do save\'.' },
    ],
  },
  {
    slug: 'luke-more6-23-44',
    title: 'Genitive absolute and a participle of time',
    aim: 'Notice a genitive noun with a participle standing apart from the main clause.',
    practices: ['Find the noun and participle in the genitive in verse 45.', 'Say which clause is the main clause in verse 45.'],
    passage: { reference: 'Luke 23:44–49', href: '/word/read?book=Luke&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'Genitive absolute', body: 'A noun and participle in the genitive can stand outside the main clause, giving background. In verse 45 τοῦ ἡλίου ἐκλιπόντος sets the scene; the main verb is ἐσχίσθη.' },
    ],
    steps: [
      {
        title: 'The background clause',
        body: 'The sun and the participle are both genitive and are not the subject of the main verb.',
        lines: [
          { form: 'τοῦ ἡλίου', sound: 'too hay-LEE-oo', gloss: 'The sun', note: 'genitive with participle' },
          { form: 'ἐκλιπόντος', sound: 'e-klee-PON-tos', gloss: 'darkened', href: '/lexicon/G1587' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The tearing of the veil is the main statement of the verse.',
        lines: [
          { form: 'ἐσχίσθη', sound: 'es-KHEE-sthay', gloss: 'was torn', href: '/lexicon/G4977' },
          { form: 'τὸ καταπέτασμα', sound: 'to ka-ta-PE-tas-ma', gloss: 'the veil' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are τοῦ ἡλίου and ἐκλιπόντος?', answer: 'Both are genitive, forming a clause apart from the main verb.' },
      { prompt: 'Which verb is the main verb of verse 45?', answer: 'ἐσχίσθη, \'was torn\'.' },
    ],
  },
  {
    slug: 'luke-more6-23-50',
    title: 'Participles before the main verb',
    aim: 'Read aorist participles that describe action done before the main verb.',
    practices: ['Find the participle in verse 52 and the main verb that follows.', 'Say what Joseph did first and what he did next.'],
    passage: { reference: 'Luke 23:50–56', href: '/word/read?book=Luke&chapter=23' },
    status: 'ready',
    notes: [
      { title: 'Aorist participle', body: 'An aorist participle often names action that happens before the main verb. In verse 52 προσελθών comes first, then the main verb ᾐτήσατο.' },
    ],
    steps: [
      {
        title: 'Coming, then asking',
        body: 'The participle sets the earlier action; the finite verb gives the main action.',
        lines: [
          { form: 'προσελθὼν', sound: 'pros-el-THON', gloss: 'having gone', note: 'aorist participle', href: '/lexicon/G4334' },
          { form: 'ᾐτήσατο', sound: 'ay-TAY-sa-to', gloss: 'asked [for]', href: '/lexicon/G154' },
        ],
      },
      {
        title: 'Taking down, then wrapping',
        body: 'Verse 53 uses the same pattern: the participle comes before the main verbs.',
        lines: [
          { form: 'καθελὼν', sound: 'ka-the-LON', gloss: 'having taken down', href: '/lexicon/G2507' },
          { form: 'ἐνετύλιξεν', sound: 'e-ne-TOO-lix-en', gloss: 'he wrapped', href: '/lexicon/G1794' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which action comes first in verse 52, προσελθών or ᾐτήσατο?', answer: 'προσελθών, \'having gone\', names the earlier action before the main verb ᾐτήσατο.' },
      { prompt: 'What does the aorist participle καθελών describe?', answer: 'The earlier action of taking the body down, before it was wrapped.' },
    ],
  },
  {
    slug: 'luke-more6-24-1',
    title: 'The women at the tomb',
    aim: 'Learn to recognize the perfect passive participle and how it describes a state that stands when the main verb happens.',
    practices: ['Identify the perfect passive participle in a phrase.', 'Explain how the participle relates to the main verb.'],
    passage: { reference: 'Luke 24:1–8', href: '/word/read?book=Luke&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Perfect passive participle', body: 'The perfect passive participle names a completed action whose result stands when the main verb happens. In this passage, ἀποκεκυλισμένον (from ἀποκυλίω) means \'having been rolled away\' and describes the stone. Its form is accusative singular masculine, matching λίθον. The participle is passive, so the stone did not roll itself; it was rolled away by someone else.' },
    ],
    steps: [
      {
        title: 'Find the participle',
        body: 'Look at the phrase εὗρον δὲ τὸν λίθον ἀποκεκυλισμένον. The main verb is εὗρον (\'they found\'). The participle ἀποκεκυλισμένον tells what the stone was like when they found it.',
        lines: [
          { form: 'εὗρον', sound: 'HYOO-ron', gloss: 'they found', href: '/lexicon/G2147' },
          { form: 'ἀποκεκυλισμένον', sound: 'a-po-ke-koo-lis-ME-non', gloss: 'having been rolled away', note: 'perfect passive participle, accusative singular masculine', href: '/lexicon/G617' },
        ],
      },
      {
        title: 'Participles and main verbs',
        body: 'In the same verse, the participle ἀποκεκυλισμένον is not the main verb. The main verb is εὗρον. Participles like this one give background information and depend on the main verb.',
        lines: [
          { form: 'τὸν λίθον', sound: 'ton LEE-thon', gloss: 'the stone' },
          { form: 'ἀπὸ τοῦ μνημείου', sound: 'a-PO too mnay-MEE-oo', gloss: 'from the tomb' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle ἀποκεκυλισμένον describe?', answer: 'It describes the stone as having been rolled away.' },
      { prompt: 'Which word is the main verb in the clause εὗρον δὲ τὸν λίθον ἀποκεκυλισμένον?', answer: 'The main verb is εὗρον.' },
    ],
  },
  {
    slug: 'luke-more6-24-9',
    title: 'The women report to the eleven',
    aim: 'Learn to recognize the aorist active participle and how it names an action that precedes the main verb.',
    practices: ['Identify the aorist active participle in a phrase.', 'Explain how the participle relates to the main verb.'],
    passage: { reference: 'Luke 24:9–12', href: '/word/read?book=Luke&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Aorist active participle', body: 'The aorist active participle often expresses an action that happened before the main verb. In this passage, ὑποστρέψασαι (from ὑποστρέφω) means \'having returned\' and describes the women. Its form is nominative plural feminine, matching the subject. The participle is active, and its aorist form views the action as a whole.' },
    ],
    steps: [
      {
        title: 'Find the participle',
        body: 'Look at the phrase ὑποστρέψασαι ἀπὸ τοῦ μνημείου ἀπήγγειλαν. The main verb is ἀπήγγειλαν (\'they related\'). The participle ὑποστρέψασαι tells what the women did first.',
        lines: [
          { form: 'ὑποστρέψασαι', sound: 'hoo-po-STREPS-a-sahee', gloss: 'having returned', note: 'aorist active participle, nominative plural feminine', href: '/lexicon/G5290' },
          { form: 'ἀπήγγειλαν', sound: 'a-PAYNG-ghee-lan', gloss: 'they related', href: '/lexicon/G518' },
        ],
      },
      {
        title: 'Participles and main verbs',
        body: 'In the same verse, the participle ὑποστρέψασαι is not the main verb. The main verb is ἀπήγγειλαν. Participles like this one give background information and depend on the main verb.',
        lines: [
          { form: 'ἀπὸ τοῦ μνημείου', sound: 'a-PO too mnay-MEE-oo', gloss: 'from the tomb' },
          { form: 'τοῖς ἕνδεκα', sound: 'toice HEN-de-ka', gloss: 'to the eleven' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle ὑποστρέψασαι describe?', answer: 'It describes the women as having returned from the tomb.' },
      { prompt: 'Which word is the main verb in the clause ὑποστρέψασαι ἀπὸ τοῦ μνημείου ἀπήγγειλαν?', answer: 'The main verb is ἀπήγγειλαν.' },
    ],
  },
  {
    slug: 'luke-more6-24-13',
    title: 'On the road to Emmaus',
    aim: 'Learn to recognize the present participle and how it describes an ongoing action that is simultaneous with the main verb.',
    practices: ['Identify the present participle in a phrase.', 'Explain how the participle relates to the main verb.'],
    passage: { reference: 'Luke 24:13–18', href: '/word/read?book=Luke&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Present participle', body: 'The present participle often expresses an action that is simultaneous with the main verb. In this passage, πορευόμενοι (from πορεύομαι) means \'going\' or \'traveling\' and describes the two disciples. Its form is nominative plural masculine, matching the subject. The participle is present, so it views the action as ongoing.' },
    ],
    steps: [
      {
        title: 'Find the participle',
        body: 'Look at the phrase ἦσαν πορευόμενοι εἰς κώμην. The main verb is ἦσαν (\'they were\'). The participle πορευόμενοι tells what they were doing.',
        lines: [
          { form: 'ἦσαν', sound: 'AY-san', gloss: 'they were', href: '/lexicon/G1510' },
          { form: 'πορευόμενοι', sound: 'po-ryoo-O-me-noy', gloss: 'going', note: 'present middle/passive participle, nominative plural masculine', href: '/lexicon/G4198' },
        ],
      },
      {
        title: 'Participles and main verbs',
        body: 'In the same verse, the participle πορευόμενοι is not the main verb. The main verb is ἦσαν. Participles like this one give background information and depend on the main verb.',
        lines: [
          { form: 'εἰς κώμην', sound: 'ice KO-mayn', gloss: 'to a village' },
          { form: 'ἀπέχουσαν', sound: 'a-PE-khoo-san', gloss: 'being distant', note: 'present active participle, accusative singular feminine', href: '/lexicon/G568' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle πορευόμενοι describe?', answer: 'It describes the two disciples as going to a village.' },
      { prompt: 'Which word is the main verb in the clause ἦσαν πορευόμενοι εἰς κώμην?', answer: 'The main verb is ἦσαν.' },
    ],
  },
  {
    slug: 'luke-more6-24-19',
    title: 'Cleopas recounts the events',
    aim: 'Learn to recognize the present participle and how it describes an ongoing action that is simultaneous with the main verb.',
    practices: ['Identify the present participle in a phrase.', 'Explain how the participle relates to the main verb.'],
    passage: { reference: 'Luke 24:19–24', href: '/word/read?book=Luke&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Present participle', body: 'The present participle often expresses an action that is simultaneous with the main verb. In this passage, λέγουσαι (from λέγω) means \'saying\' or \'declaring\' and describes the women. Its form is nominative plural feminine, matching the subject. The participle is present, so it views the action as ongoing.' },
    ],
    steps: [
      {
        title: 'Find the participle',
        body: 'Look at the phrase ἦλθον λέγουσαι καὶ ὀπτασίαν ἀγγέλων ἑωρακέναι. The main verb is ἦλθον (\'they came\'). The participle λέγουσαι tells what they were doing as they came.',
        lines: [
          { form: 'ἦλθον', sound: 'AYL-thon', gloss: 'they came', href: '/lexicon/G2064' },
          { form: 'λέγουσαι', sound: 'LE-goo-sahee', gloss: 'declaring', note: 'present active participle, nominative plural feminine', href: '/lexicon/G3004' },
        ],
      },
      {
        title: 'Participles and main verbs',
        body: 'In the same verse, the participle λέγουσαι is not the main verb. The main verb is ἦλθον. Participles like this one give background information and depend on the main verb.',
        lines: [
          { form: 'ὀπτασίαν ἀγγέλων', sound: 'op-ta-SEE-an ang-GHE-lon', gloss: 'a vision of angels' },
          { form: 'ἑωρακέναι', sound: 'he-o-ra-KE-nahee', gloss: 'to have seen', note: 'perfect active infinitive', href: '/lexicon/G3708' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the participle λέγουσαι describe?', answer: 'It describes the women as declaring what they had seen.' },
      { prompt: 'Which word is the main verb in the clause ἦλθον λέγουσαι καὶ ὀπτασίαν ἀγγέλων ἑωρακέναι?', answer: 'The main verb is ἦλθον.' },
    ],
  },
  {
    slug: 'luke-more6-24-25',
    title: 'Slow of heart to believe',
    aim: 'Read the charge Jesus gives and the two infinitives that name what was necessary.',
    practices: ['Say the clause ὦ ἀνόητοι καὶ βραδεῖς τῇ καρδίᾳ aloud.', 'Point out the two infinitives in verse 26.'],
    passage: { reference: 'Luke 24:25–29', href: '/word/read?book=Luke&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Infinitives after ἔδει', body: 'ἔδει means \'it was necessary\'. The verbs that say what was necessary stand as infinitives: παθεῖν \'to suffer\' and εἰσελθεῖν \'to enter\'. The accusative τὸν χριστὸν is the subject of those infinitives. Machen treats the infinitive as a verbal noun, which is why it can carry its own subject in the accusative.' },
    ],
    steps: [
      {
        title: 'The rebuke',
        body: 'Jesus names two faults with two adjectives and a dative of respect.',
        lines: [
          { form: 'ὦ ἀνόητοι καὶ βραδεῖς τῇ καρδίᾳ', sound: 'oh a-NO-ay-toy kye bra-DEH-ace TAY kar-DEE-ah', gloss: 'O foolish and slow in heart', note: 'ὦ marks direct address; τῇ καρδίᾳ names the respect in which they are slow.' },
          { form: 'τοῦ πιστεύειν', sound: 'too pis-TYOO-in', gloss: 'to believe', note: 'The genitive article with the infinitive.' },
        ],
      },
      {
        title: 'What was necessary',
        body: 'ἔδει is the main verb; the two infinitives spell out its content.',
        lines: [
          { form: 'ἔδει', sound: 'E-dee', gloss: 'it was necessary', href: '/lexicon/G1163' },
          { form: 'παθεῖν τὸν χριστὸν', sound: 'pa-THIN ton khris-TON', gloss: 'for the Christ to suffer', note: 'The accusative is the subject of the infinitive.' },
          { form: 'εἰσελθεῖν εἰς τὴν δόξαν αὐτοῦ', sound: 'ee-sel-THIN ice tayn DOX-an ow-TOO', gloss: 'to enter into His glory' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word is the main verb of verse 26, and which verbs are infinitives?', answer: 'ἔδει is the main verb, and παθεῖν and εἰσελθεῖν are the infinitives that state what was necessary.' },
      { prompt: 'What does τῇ καρδίᾳ tell you about the two adjectives?', answer: 'It is a dative of respect, so the people are foolish and slow with respect to heart.' },
    ],
  },
  {
    slug: 'luke-more6-24-30',
    title: 'Known in the breaking of the bread',
    aim: 'Notice how a genitive absolute and a present participle set the scene at the table.',
    practices: ['Read verse 30 aloud and mark the three participles.', 'Say the genitive absolute phrase on its own.'],
    passage: { reference: 'Luke 24:30–32', href: '/word/read?book=Luke&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'The genitive absolute', body: 'ἐν τῷ κατακλιθῆναι αὐτὸν μετ᾽ αὐτῶν gives the time: \'during his reclining with them\'. The accusative αὐτόν is the subject of the infinitive κατακλιθῆναι, and the whole phrase is governed by ἐν τῷ. Robertson describes this articular infinitive with ἐν as a common way of expressing time.' },
    ],
    steps: [
      {
        title: 'At the table',
        body: 'Three participles hang on the main verb εὐλόγησεν.',
        lines: [
          { form: 'λαβὼν τὸν ἄρτον', sound: 'la-BON ton AR-ton', gloss: 'having taken the bread', note: 'Aorist participle, action before the main verb.' },
          { form: 'κλάσας', sound: 'KLA-sas', gloss: 'having broken [it]', href: '/lexicon/G2806' },
          { form: 'ἐπεδίδου αὐτοῖς', sound: 'e-pe-DEE-doo ow-TOICE', gloss: 'He was giving [it] to them', note: 'Imperfect: ongoing action.' },
        ],
      },
      {
        title: 'Opened eyes',
        body: 'The passive verb and the adjective carry the moment of recognition.',
        lines: [
          { form: 'διηνοίχθησαν οἱ ὀφθαλμοὶ', sound: 'dee-ay-NEEKH-thay-san hoy o-f-THAL-moy', gloss: 'the eyes were opened' },
          { form: 'ἐπέγνωσαν αὐτόν', sound: 'e-PEG-no-san ow-TON', gloss: 'they knew Him' },
          { form: 'ἄφαντος ἐγένετο ἀπ᾽ αὐτῶν', sound: 'A-fan-tos e-GHE-ne-to ap ow-TON', gloss: 'He became invisible from them' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the phrase ἐν τῷ κατακλιθῆναι αὐτὸν μετ᾽ αὐτῶν express?', answer: 'It expresses time, \'during his reclining with them\', with αὐτόν as the subject of the infinitive.' },
      { prompt: 'What tense is ἐπεδίδου, and what does that tense suggest?', answer: 'It is imperfect, so it presents the giving as ongoing rather than as a single act.' },
    ],
  },
  {
    slug: 'luke-more6-24-33',
    title: 'The Lord has risen indeed',
    aim: 'See how a participle clause and an indirect statement with ὅτι report the news.',
    practices: ['Read verse 34 aloud and find the two passive verbs.', 'Say the phrase αὐτῇ τῇ ὥρᾳ and name its case.'],
    passage: { reference: 'Luke 24:33–35', href: '/word/read?book=Luke&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Indirect statement with ὅτι', body: 'λέγοντας introduces what the eleven are saying, and ὅτι marks the content of the report: ὄντως ἠγέρθη ὁ κύριος. The verb ἠγέρθη is aorist passive in form and is used intransitively, \'has risen\', and ὁ κύριος is its subject. Burton notes that ὅτι with the indicative is the ordinary way to report a statement.' },
    ],
    steps: [
      {
        title: 'The same hour',
        body: 'A participle and a dative phrase frame the return to Jerusalem.',
        lines: [
          { form: 'ἀναστάντες', sound: 'a-nas-TAN-tes', gloss: 'having risen up', note: 'Aorist participle, action before the main verb.', href: '/lexicon/G450' },
          { form: 'αὐτῇ τῇ ὥρᾳ', sound: 'ow-TAY TAY HO-ra', gloss: 'in that same hour', note: 'Dative of time.' },
          { form: 'εὗρον ἠθροισμένους τοὺς ἕνδεκα', sound: 'HYOO-ron ay-throys-ME-nooce tooce HEN-de-ka', gloss: 'they found the eleven gathered', note: 'The perfect passive participle describes a state already reached.' },
        ],
      },
      {
        title: 'The report',
        body: 'The main verb λέγοντας governs the ὅτι clause.',
        lines: [
          { form: 'ὄντως ἠγέρθη ὁ κύριος', sound: 'ON-toce ay-GHER-thay ho KOO-ree-os', gloss: 'Indeed the Lord has risen' },
          { form: 'ὤφθη Σίμωνι', sound: 'O-fthay SEE-mo-nee', gloss: 'He has appeared to Simon', note: 'Passive verb with a dative of person.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ὅτι introduce in verse 34?', answer: 'It introduces the content of what they were saying, the statement that the Lord has risen.' },
      { prompt: 'What case is ὥρᾳ in αὐτῇ τῇ ὥρᾳ, and what does it express?', answer: 'It is dative, expressing the time at which they returned.' },
    ],
  },
  {
    slug: 'luke-more6-24-36',
    title: 'Peace to you',
    aim: 'Read the greeting and the proof of flesh and bones, and note the present tense λέγει.',
    practices: ['Read verse 36 aloud and mark the two main verbs.', 'Say the clause πνεῦμα σάρκα καὶ ὀστέα οὐκ ἔχει.'],
    passage: { reference: 'Luke 24:36–43', href: '/word/read?book=Luke&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'The historical present', body: 'Most of the narrative uses aorist verbs, but here λέγει is present: \'he says\'. A present verb inside past narration is often called the historical present, and it gives the speech a live, immediate feel. Smyth lists this use of the present in narrative.' },
    ],
    steps: [
      {
        title: 'He stood and spoke',
        body: 'A genitive absolute sets the time, then two main verbs follow.',
        lines: [
          { form: 'αὐτῶν λαλούντων', sound: 'ow-TON la-LOON-ton', gloss: 'while they were telling', note: 'Genitive absolute: a different subject from the main verb.' },
          { form: 'ἔστη ἐν μέσῳ αὐτῶν', sound: 'ES-tay en ME-so ow-TON', gloss: 'He stood in the midst of them' },
          { form: 'λέγει αὐτοῖς· εἰρήνη ὑμῖν', sound: 'LEGH-ee ow-TOYS ee-RAY-nay hoo-MIN', gloss: 'He says to them, Peace to you', note: 'Present λέγει in past narration.' },
        ],
      },
      {
        title: 'Flesh and bones',
        body: 'Jesus points to his hands and feet and names what a spirit does not have.',
        lines: [
          { form: 'ψηλαφήσατέ με', sound: 'psay-la-FAY-sa-te me', gloss: 'touch Me', note: 'Aorist imperative.' },
          { form: 'πνεῦμα σάρκα καὶ ὀστέα οὐκ ἔχει', sound: 'PNYOO-ma SAR-ka kahee os-TE-a ook EKH-ee', gloss: 'a spirit does not have flesh and bones' },
          { form: 'ἔφαγεν', sound: 'E-fa-ghen', gloss: 'He ate [it]', href: '/lexicon/G5315' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is λέγει in verse 36 worth noticing?', answer: 'It is a present verb in past narration, a historical present that makes the speech vivid.' },
      { prompt: 'What does the genitive absolute αὐτῶν λαλούντων tell you?', answer: 'It gives the time of the main action, \'while they were telling\', with a subject different from the main verb.' },
    ],
  },
  {
    slug: 'luke-more6-24-44',
    title: 'The words written about me',
    aim: 'Recognize the accusative subject of an infinitive in a necessity clause.',
    practices: ['Find the infinitive and its accusative subject in 24:46.', 'Note how δεῖ and ἔδει take an infinitive.'],
    passage: { reference: 'Luke 24:44–49', href: '/word/read?book=Luke&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Infinitive with accusative subject', body: 'When an infinitive needs a subject, Greek puts that subject in the accusative. In 24:46 the infinitive παθεῖν has τὸν χριστὸν as its subject, and ἀναστῆναι shares the same subject. The main verb is ἔδει, a form of δεῖ meaning it was necessary.' },
    ],
    steps: [
      {
        title: 'The necessity clause',
        body: 'Read the clause that begins with ἔδει. The infinitive παθεῖν is the action, and τὸν χριστὸν is the one who suffers.',
        lines: [
          { form: 'ἔδει', sound: 'E-dee', gloss: 'it was necessary', note: 'Main verb, imperfect.', href: '/lexicon/G1163' },
          { form: 'παθεῖν', sound: 'pa-THIN', gloss: 'to suffer', note: 'Infinitive.', href: '/lexicon/G3958' },
          { form: 'τὸν χριστὸν', sound: 'ton khris-TON', gloss: 'the Christ', note: 'Accusative, subject of the infinitive.' },
        ],
      },
      {
        title: 'A second infinitive',
        body: 'The same necessity covers a second action. ἀναστῆναι shares the subject τὸν χριστὸν.',
        lines: [
          { form: 'ἀναστῆναι', sound: 'a-na-STAY-nahee', gloss: 'to rise', href: '/lexicon/G450' },
          { form: 'ἐκ νεκρῶν', sound: 'ek ne-KRON', gloss: 'out from the dead' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the subject of the infinitive παθεῖν in 24:46?', answer: 'The accusative phrase τὸν χριστὸν supplies the subject.' },
      { prompt: 'Which verb is the main verb of the clause with ἔδει?', answer: 'ἔδει is the main verb, and the infinitives depend on it.' },
    ],
  },
  {
    slug: 'luke-more6-24-50',
    title: 'Lifting up his hands',
    aim: 'Recognize an aorist participle that describes an action done before the main verb.',
    practices: ['Identify the participle ἐπάρας and its main verb.', 'See how the participle agrees with its subject.'],
    passage: { reference: 'Luke 24:50–53', href: '/word/read?book=Luke&chapter=24' },
    status: 'ready',
    notes: [
      { title: 'Aorist participle before the main verb', body: 'An aorist participle often names an action that happens before the main verb. In 24:50 ἐπάρας is nominative singular masculine, agreeing with the subject of εὐλόγησεν. The lifting of the hands comes first, then the blessing.' },
    ],
    steps: [
      {
        title: 'The participle and its main verb',
        body: 'Read the clause from ἐπάρας to εὐλόγησεν. The participle is not the main verb; εὐλόγησεν is.',
        lines: [
          { form: 'ἐπάρας', sound: 'e-PA-ras', gloss: 'having lifted up', note: 'Aorist participle, nominative singular masculine.', href: '/lexicon/G1869' },
          { form: 'τὰς χεῖρας', sound: 'tas KHEE-ras', gloss: 'the hands' },
          { form: 'εὐλόγησεν', sound: 'yoo-LO-ghay-sen', gloss: 'he blessed', note: 'Main verb, aorist.', href: '/lexicon/G2127' },
        ],
      },
      {
        title: 'A second participle',
        body: 'In 24:52 προσκυνήσαντες is another aorist participle, also nominative plural, agreeing with the subject of ὑπέστρεψαν.',
        lines: [
          { form: 'προσκυνήσαντες', sound: 'pros-koo-NAY-san-tes', gloss: 'having worshiped', href: '/lexicon/G4352' },
          { form: 'ὑπέστρεψαν', sound: 'hoo-PES-treps-an', gloss: 'they returned', note: 'Main verb, aorist.', href: '/lexicon/G5290' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb of the clause containing ἐπάρας in 24:50?', answer: 'εὐλόγησεν is the main verb, and ἐπάρας is a participle.' },
      { prompt: 'With what does the participle ἐπάρας agree?', answer: 'It is nominative singular masculine, agreeing with the subject of εὐλόγησεν.' },
    ],
  },
]
